import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { syncSubmission, checkAccess } from '../src/lib/github.js';

// A tiny in-memory GitHub that understands the endpoints the extension uses.
function fakeGitHub({ files = {}, raceOnce = false } = {}) {
  let n = 0;
  const id = () => 'sha' + ++n;
  const commits = {};
  const trees = {};
  const rootTree = id(); trees[rootTree] = { ...files };
  const root = id(); commits[root] = { tree: rootTree, parents: [], message: 'init' };
  const state = { head: root, commits, trees, calls: [], race: raceOnce, readOnly: false };
  const json = (status, body) => new Response(body == null ? null : JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

  state.fetch = async (url, init = {}) => {
    const u = new URL(url);
    const p = u.pathname.replace('/repos/me/sols', '');
    const method = init.method || 'GET';
    state.calls.push(`${method} ${p}`);
    assert.equal(init.headers.Authorization, 'Bearer t0k');
    const body = init.body ? JSON.parse(init.body) : null;
    if (method === 'GET' && p === '') return json(200, { full_name: 'me/sols', default_branch: 'main', private: false, permissions: { push: true } });
    if (method === 'GET' && p === '/git/ref/heads/main') return json(200, { object: { sha: state.head } });
    if (method === 'GET' && p.startsWith('/git/commits/')) { const c = commits[p.split('/').pop()]; return json(200, { sha: p.split('/').pop(), tree: { sha: c.tree } }); }
    if (method === 'GET' && p.startsWith('/git/trees/')) return json(200, { tree: Object.keys(trees[p.split('/').pop()] || {}).map((path) => ({ path, type: 'blob' })) });
    if (method === 'GET' && p.startsWith('/contents/')) {
      const path = decodeURIComponent(p.slice('/contents/'.length));
      const t = trees[commits[u.searchParams.get('ref')].tree];
      return path in t ? new Response(t[path], { status: 200 }) : json(404, { message: 'Not Found' });
    }
    if (method === 'POST' && p === '/git/trees') {
      const t = { ...trees[body.base_tree] };
      for (const f of body.tree) t[f.path] = f.content;
      const s = id(); trees[s] = t; return json(201, { sha: s });
    }
    if (method === 'POST' && p === '/git/blobs') {
      if (state.readOnly) return json(403, { message: 'Resource not accessible by personal access token' });
      return json(201, { sha: id() });
    }
    if (method === 'POST' && p === '/git/commits') { const s = id(); commits[s] = { tree: body.tree, parents: body.parents, message: body.message }; return json(201, { sha: s }); }
    if (method === 'PATCH' && p === '/git/refs/heads/main') {
      if (state.race) { // someone else pushed first
        state.race = false;
        const s = id(); commits[s] = { tree: commits[state.head].tree, parents: [state.head], message: 'other' }; state.head = s;
      }
      if (commits[body.sha].parents[0] !== state.head) return json(422, { message: 'Update is not a fast forward' });
      state.head = body.sha; return json(200, { object: { sha: body.sha } });
    }
    return json(500, { message: 'unexpected ' + method + ' ' + p });
  };
  state.headFiles = () => trees[commits[state.head].tree];
  state.headMessage = () => commits[state.head].message;
  return state;
}

const cfg = (gh) => ({ token: 't0k', owner: 'me', repo: 'sols', branch: 'main', leetcodeUser: 'me', fetchImpl: gh.fetch });
const twoSum = {
  submissionId: '1', lang: 'java', id: '1', slug: 'two-sum', title: 'Two Sum', difficulty: 'Easy',
  tags: ['Array', 'Hash Table'], runtime: '2 ms', memory: '44.1 MB', timestamp: 1765324800,
  code: 'class Solution {\r\n    public int[] twoSum(int[] nums, int target) { return null; }\r\n}',
};

test('a new accepted solution is committed with the file, index and README in one commit', async () => {
  const gh = fakeGitHub({ files: { 'README.md': '# old' } });
  const res = await syncSubmission(cfg(gh), twoSum, { now: new Date('2026-12-10') });
  assert.equal(res.status, 'committed');
  assert.equal(res.path, 'Easy/0001-two-sum/Solution.java');
  const f = gh.headFiles();
  assert.equal(f['Easy/0001-two-sum/Solution.java'],
    '/*\n * 1. Two Sum\n * Difficulty: Easy\n * Topics: Array, Hash Table\n * Problem: https://leetcode.com/problems/two-sum/\n' +
    ' * Accepted: 2025-12-10 | Runtime: 2 ms | Memory: 44.1 MB\n */\n\nclass Solution {\n    public int[] twoSum(int[] nums, int target) { return null; }\n}\n');
  const index = JSON.parse(f['data/index.json']);
  assert.equal(index.length, 1);
  assert.equal(index[0].slug, 'two-sum');
  assert.ok(!('code' in index[0]), 'index must not contain code');
  assert.match(f['README.md'], /Solved-1-2ea44f/);
  assert.match(f['README.md'], /\| 1 \| \[Two Sum\]\(https:\/\/leetcode.com\/problems\/two-sum\/\) \|/);
  assert.match(gh.headMessage(), /^Add 1\. Two Sum \(Easy\)/);
  assert.doesNotMatch(gh.headMessage(), /Claude|Co-Authored/i);
});

test('resubmitting a solved problem keeps the original, even with different code', async () => {
  const gh = fakeGitHub();
  await syncSubmission(cfg(gh), twoSum);
  const head = gh.head;
  const original = gh.headFiles()['Easy/0001-two-sum/Solution.java'];
  gh.calls.length = 0;
  for (const code of [twoSum.code, 'class Solution { /* faster */ }']) {
    const res = await syncSubmission(cfg(gh), { ...twoSum, submissionId: '2', code, runtime: '0 ms', timestamp: twoSum.timestamp + 999 });
    assert.equal(res.status, 'exists');
    assert.equal(res.path, 'Easy/0001-two-sum/Solution.java');
  }
  assert.equal(gh.head, head, 'no commit was made');
  assert.equal(gh.headFiles()['Easy/0001-two-sum/Solution.java'], original);
  assert.ok(!gh.calls.some((c) => c.startsWith('POST')), 'nothing was written');
});

test('a solution file that exists without an index entry is also kept', async () => {
  const gh = fakeGitHub({ files: { 'Easy/0001-two-sum/Solution.java': 'old code' } });
  const res = await syncSubmission(cfg(gh), twoSum);
  assert.equal(res.status, 'exists');
  assert.equal(gh.headFiles()['Easy/0001-two-sum/Solution.java'], 'old code');
});

test('index stays sorted and README counts every difficulty', async () => {
  const gh = fakeGitHub();
  await syncSubmission(cfg(gh), { ...twoSum, id: '42', slug: 'trapping-rain-water', title: 'Trapping Rain Water', difficulty: 'Hard' });
  await syncSubmission(cfg(gh), twoSum);
  const f = gh.headFiles();
  assert.deepEqual(JSON.parse(f['data/index.json']).map((e) => e.id), ['1', '42']);
  assert.match(f['README.md'], /Easy-1-/);
  assert.match(f['README.md'], /Hard-1-/);
  assert.ok(f['Hard/0042-trapping-rain-water/Solution.java']);
});

test('if someone pushes in between, it retries on top of the new head', async () => {
  const gh = fakeGitHub({ raceOnce: true });
  const res = await syncSubmission(cfg(gh), twoSum);
  assert.equal(res.status, 'committed');
  assert.equal(gh.calls.filter((c) => c.startsWith('PATCH')).length, 2);
  assert.ok(gh.headFiles()['Easy/0001-two-sum/Solution.java']);
});

test('checkAccess reports push access', async () => {
  const gh = fakeGitHub();
  assert.deepEqual(await checkAccess(cfg(gh)), { fullName: 'me/sols', defaultBranch: 'main', private: false });
});

test('hook.js reports Accepted checks (old and v2 endpoints) once, and ignores pending or wrong answers', async () => {
  const posted = [];
  const responses = {
    '/submissions/detail/111/check/': { state: 'PENDING' },
    '/submissions/detail/222/check/': { state: 'SUCCESS', status_msg: 'Wrong Answer', status_code: 11 },
    '/submissions/detail/333/check/': { state: 'SUCCESS', status_msg: 'Accepted', status_code: 10, lang: 'java' },
    // newer endpoint: PENDING while judging, then a result without status_msg
    '/submissions/detail/444/v2/check/': { status_code: 10, lang: 'java', run_success: true },
    '/submissions/detail/555/v2/check/': { state: 'PENDING' },
    '/submissions/detail/666/v2/check/': { status_code: 11, lang: 'java', run_success: true },
  };
  const window = {
    fetch: async (url) => new Response(JSON.stringify(responses[url] || {})),
    postMessage: (m) => posted.push(m),
  };
  class XMLHttpRequest { open() {} addEventListener() {} }
  const ctx = vm.createContext({ window, XMLHttpRequest, location: { origin: 'https://leetcode.com' }, Response, setTimeout });
  vm.runInContext(readFileSync(new URL('../src/hook.js', import.meta.url), 'utf8'), ctx);
  for (const url of [...Object.keys(responses), '/submissions/detail/333/check/']) await window.fetch(url);
  await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual(JSON.parse(JSON.stringify(posted)), [
    { source: 'lgs-hook', type: 'accepted', submissionId: '333', lang: 'java' },
    { source: 'lgs-hook', type: 'accepted', submissionId: '444', lang: 'java' },
  ]);
});

test('checkAccess fails when the token can read but not write (public repo outside the token)', async () => {
  const gh = fakeGitHub();
  gh.readOnly = true;
  await assert.rejects(checkAccess(cfg(gh)), /cannot write to me\/sols.*Repository access.*Read and write/s);
});
