// Commits one accepted submission to GitHub: the solution file, data/index.json
// and the regenerated README, all in a single commit.
import { entryFromFile, extFor, fileFor, indexEntry, isSolutionPath, solutionSource, sortIndex } from './format.js';
import { buildReadme } from './readme.js';

const API = 'https://api.github.com';
const INDEX_PATH = 'data/index.json';

export class GitHubError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function makeClient({ token, owner, repo, fetchImpl = fetch }) {
  const base = `${API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  async function call(method, path, body, accept = 'application/vnd.github+json') {
    const res = await fetchImpl(path.startsWith('http') ? path : base + path, {
      method,
      cache: 'no-store',
      headers: {
        Accept: accept,
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': '2022-11-28',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 404 && method === 'GET') return null;
    if (!res.ok) {
      let msg = res.statusText;
      try { msg = (await res.json()).message || msg; } catch (_) { /* ignore */ }
      if (res.status === 403 && /not accessible by (personal access|integration)/i.test(msg)) {
        throw new GitHubError(403, `The token cannot write to ${owner}/${repo}. On GitHub, edit the token: add ${repo} under "Repository access" and set Contents to "Read and write".`);
      }
      if (res.status === 409 && /empty/i.test(msg)) {
        throw new GitHubError(409, `${owner}/${repo} is empty. Add a README to it on GitHub first, so it has a branch to push to.`);
      }
      throw new GitHubError(res.status, `GitHub ${method} ${path}: ${res.status} ${msg}`);
    }
    if (accept.includes('raw')) return res.text();
    return res.status === 204 ? null : res.json();
  }
  const raw = (path, ref) => call('GET', `/contents/${path.split('/').map(encodeURIComponent).join('/')}?ref=${ref}`, null, 'application/vnd.github.raw+json');
  return { call, raw, base };
}

export async function checkAccess(cfg) {
  const gh = makeClient(cfg);
  const info = await gh.call('GET', '');
  if (!info) throw new GitHubError(404, `Repository ${cfg.owner}/${cfg.repo} not found, or the token cannot see it.`);
  if (info.permissions && info.permissions.push === false) throw new GitHubError(403, 'The token can read this repository but cannot push to it.');
  // Reading a public repository works with any token, so also prove the token can write:
  // an unreferenced empty blob changes nothing visible in the repository.
  await gh.call('POST', '/git/blobs', { content: '', encoding: 'utf-8' });
  return { fullName: info.full_name, defaultBranch: info.default_branch, private: info.private };
}

/** Index entries for the solution files already in a repository that has no data/index.json. */
export async function indexFromExistingFiles(gh, treeSha, ref, lang) {
  const tree = await gh.call('GET', `/git/trees/${treeSha}?recursive=1`);
  const ext = extFor(lang);
  const paths = ((tree && tree.tree) || []).filter((t) => t.type === 'blob' && isSolutionPath(t.path, ext)).map((t) => t.path);
  const entries = [];
  for (const path of paths) {
    const e = entryFromFile(path, await gh.raw(path, ref), lang);
    if (e) entries.push(e);
  }
  return entries;
}

/**
 * @returns {Promise<{status:'committed'|'exists', path:string, commitUrl?:string, message?:string}>}
 */
export async function syncSubmission(cfg, sub, { now = new Date() } = {}) {
  const gh = makeClient(cfg);
  const branch = cfg.branch || 'main';
  const entry = indexEntry(sub);
  const path = fileFor(entry);
  const source = solutionSource(entry, sub.code);

  for (let attempt = 0; ; attempt++) {
    const ref = await gh.call('GET', `/git/ref/heads/${encodeURIComponent(branch)}`);
    if (!ref) throw new GitHubError(404, `Branch "${branch}" not found in ${cfg.owner}/${cfg.repo}.`);
    const headSha = ref.object.sha;
    const head = await gh.call('GET', `/git/commits/${headSha}`);

    // A problem that is already in the repository is never overwritten:
    // the first accepted solution is kept, whatever is submitted later.
    const indexText = await gh.raw(INDEX_PATH, headSha);
    // No index yet but solutions already in the repo: list them first, so they are not dropped from the README.
    const index = indexText ? JSON.parse(indexText) : await indexFromExistingFiles(gh, head.tree.sha, headSha, entry.lang);
    const known = index.find((e) => e.slug === entry.slug && (e.lang || 'java') === entry.lang);
    if (known) return { status: 'exists', path: known.file || fileFor(known) };
    if ((await gh.raw(path, headSha)) !== null) return { status: 'exists', path };

    index.push(entry);
    const sorted = sortIndex(index);

    const readme = buildReadme(sorted, { owner: cfg.owner, repo: cfg.repo, leetcodeUser: cfg.leetcodeUser || cfg.owner, now, language: cfg.language });
    const tree = await gh.call('POST', '/git/trees', {
      base_tree: head.tree.sha,
      tree: [
        { path, mode: '100644', type: 'blob', content: source },
        { path: INDEX_PATH, mode: '100644', type: 'blob', content: JSON.stringify(sorted, null, 2) + '\n' },
        { path: 'README.md', mode: '100644', type: 'blob', content: readme },
      ],
    });
    const message = `Add ${entry.id}. ${entry.title} (${entry.difficulty})\n\nRuntime: ${entry.runtime} | Memory: ${entry.memory}\nhttps://leetcode.com/problems/${entry.slug}/`;
    const commit = await gh.call('POST', '/git/commits', { message, tree: tree.sha, parents: [headSha] });
    try {
      await gh.call('PATCH', `/git/refs/heads/${encodeURIComponent(branch)}`, { sha: commit.sha, force: false });
    } catch (err) {
      // Someone else pushed in between: start again from the new head.
      if (err.status === 422 && attempt < 2) continue;
      throw err;
    }
    return { status: 'committed', path, message: message.split('\n')[0], commitUrl: `https://github.com/${cfg.owner}/${cfg.repo}/commit/${commit.sha}` };
  }
}
