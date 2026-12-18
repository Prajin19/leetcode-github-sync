import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getRoutes, langKeyFor, parseRepo, routeFor } from '../src/lib/routes.js';
import { syncSubmission } from '../src/lib/github.js';
import { buildReadme } from '../src/lib/readme.js';

test('LeetCode language names map to the language choices', () => {
  assert.equal(langKeyFor('java'), 'java');
  for (const l of ['mysql', 'mssql', 'oraclesql', 'postgresql', 'MySQL']) assert.equal(langKeyFor(l), 'sql');
  assert.equal(langKeyFor('python3'), 'python');
  assert.equal(langKeyFor('pythondata'), 'pandas');
  assert.equal(langKeyFor('golang'), 'go');
  assert.equal(langKeyFor('cobol'), null);
});

test('repository links are parsed in every common form', () => {
  const want = { owner: 'Prajin19', repo: 'sql-solutions' };
  for (const t of ['https://github.com/Prajin19/sql-solutions', 'https://github.com/Prajin19/sql-solutions/', 'github.com/Prajin19/sql-solutions.git',
    'Prajin19/sql-solutions', '  https://www.github.com/Prajin19/sql-solutions  ']) assert.deepEqual(parseRepo(t), want, t);
  for (const bad of ['', 'sql-solutions', 'https://gitlab.com/a/b', 'https://github.com/a/b/tree/main']) assert.equal(parseRepo(bad), null, bad);
});

test('settings saved before this change keep working as a Java route', () => {
  const old = { owner: 'Prajin19', repo: 'java-dsa-solutions', branch: 'main', languages: 'java' };
  assert.deepEqual(getRoutes(old), [{ lang: 'java', owner: 'Prajin19', repo: 'java-dsa-solutions', branch: 'main' }]);
  assert.deepEqual(getRoutes({}), []);
  assert.equal(getRoutes({ ...old, languages: 'java, mysql, python3' }).length, 3);
});

test('each submission is routed to its own language repository', () => {
  const routes = [
    { lang: 'java', owner: 'me', repo: 'java-sols', branch: 'main' },
    { lang: 'sql', owner: 'me', repo: 'sql-sols', branch: 'main' },
  ];
  assert.equal(routeFor(routes, 'java').repo, 'java-sols');
  assert.equal(routeFor(routes, 'mysql').repo, 'sql-sols');
  assert.equal(routeFor(routes, 'postgresql').repo, 'sql-sols');
  assert.equal(routeFor(routes, 'python3'), null, 'languages without a repository are not pushed');
});

test('a SQL submission lands in the SQL repository as Solution.sql with a SQL README', async () => {
  const pushed = {};
  let head = 'c0';
  const fetchImpl = async (url, init = {}) => {
    const u = new URL(url);
    const repo = u.pathname.split('/')[3];
    const p = u.pathname.split('/').slice(4).join('/');
    const ok = (b) => new Response(JSON.stringify(b), { status: 200 });
    if (p === 'git/ref/heads/main') return ok({ object: { sha: head } });
    if (p.startsWith('git/commits/') && init.method === 'GET') return ok({ tree: { sha: 't0' } });
    if (p.startsWith('git/trees/') && init.method === 'GET') return ok({ tree: [] });
    if (p.startsWith('contents/')) return new Response('{}', { status: 404 });
    if (p === 'git/trees') { pushed[repo] = JSON.parse(init.body).tree; return ok({ sha: 't1' }); }
    if (p === 'git/commits') return ok({ sha: 'c1' });
    if (p === 'git/refs/heads/main') { head = 'c1'; return ok({}); }
    return new Response('{}', { status: 500 });
  };
  const sub = { lang: 'mysql', id: '175', slug: 'combine-two-tables', title: 'Combine Two Tables', difficulty: 'Easy', tags: ['Database'],
    runtime: '300 ms', memory: '0B', timestamp: 1765324800, code: 'SELECT p.firstName FROM Person p;' };
  const res = await syncSubmission({ token: 't', owner: 'me', repo: 'sql-sols', branch: 'main', leetcodeUser: 'me', language: 'sql', fetchImpl }, sub);
  assert.equal(res.status, 'committed');
  assert.deepEqual(Object.keys(pushed), ['sql-sols']);
  const files = Object.fromEntries(pushed['sql-sols'].map((f) => [f.path, f.content]));
  assert.match(files['Easy/0175-combine-two-tables/Solution.sql'], /^-- 175\. Combine Two Tables\n-- Difficulty: Easy/);
  assert.match(files['README.md'], /accepted SQL solutions/);
  assert.match(files['README.md'], /Badge\/Language-SQL|badge\/Language-SQL/);
  assert.doesNotMatch(files['README.md'], /Java Toolkit/);
});

test('the Java README is unchanged by the language option', () => {
  const idx = [{ id: '1', slug: 'two-sum', title: 'Two Sum', difficulty: 'Easy', tags: ['Array'], lang: 'java', runtime: '1 ms', memory: '1 MB', timestamp: 1 }];
  const opts = { owner: 'me', repo: 'r', leetcodeUser: 'me', now: new Date('2026-12-10') };
  const a = buildReadme(idx, opts);
  assert.equal(a, buildReadme(idx, { ...opts, language: 'java' }));
  assert.match(a, /Java Toolkit/);
  assert.match(a, /text=Java%20DSA%20Solutions/);
});

test('a repo with solutions but no data/index.json keeps all of them in the README (SQL repo bug)', async () => {
  const files = {
    'README.md': '# my hand-written readme',
    'Easy/0175-combine-two-tables.sql': '-- 175. Combine Two Tables\n-- Difficulty: Easy\n-- Problem: https://leetcode.com/problems/combine-two-tables/\n-- Accepted: 2026-10-28 | Runtime: 529 ms\n\nSELECT 1;\n',
    'Hard/0185-department-top-three-salaries.sql': '-- 185. Department Top Three Salaries\n-- Difficulty: Hard\n-- Problem: https://leetcode.com/problems/department-top-three-salaries/\n-- Accepted: 2026-12-10 | Runtime: 938 ms\n\nWITH t AS (SELECT 1) SELECT * FROM t;\n',
    'Medium/0176-second-highest-salary.sql': '-- 176. Second Highest Salary\n-- Difficulty: Medium\n\nSELECT 2;\n',
    'notes/ignore-me.sql': 'SELECT 0;',
  };
  let pushed = null;
  const ok = (b) => new Response(JSON.stringify(b), { status: 200 });
  const fetchImpl = async (url, init = {}) => {
    const u = new URL(url);
    const p = u.pathname.split('/').slice(4).join('/');
    if (p === 'git/ref/heads/main') return ok({ object: { sha: 'c0' } });
    if (p === 'git/commits/c0') return ok({ tree: { sha: 't0' } });
    if (p === 'git/trees/t0') return ok({ tree: Object.keys(files).map((path) => ({ path, type: 'blob' })) });
    if (p.startsWith('contents/')) {
      const path = decodeURIComponent(p.slice('contents/'.length));
      return path in files ? new Response(files[path], { status: 200 }) : new Response('{}', { status: 404 });
    }
    if (p === 'git/trees') { pushed = Object.fromEntries(JSON.parse(init.body).tree.map((f) => [f.path, f.content])); return ok({ sha: 't1' }); }
    if (p === 'git/commits') return ok({ sha: 'c1' });
    if (p === 'git/refs/heads/main') return ok({});
    return new Response('{}', { status: 500 });
  };
  const cfg = { token: 't', owner: 'me', repo: 'sql', branch: 'main', leetcodeUser: 'me', language: 'sql', fetchImpl };
  const sub = { lang: 'mysql', id: '183', slug: 'customers-who-never-order', title: 'Customers Who Never Order', difficulty: 'Easy',
    tags: ['Database'], runtime: '400 ms', memory: '0B', timestamp: 1765324800, code: 'SELECT name AS Customers FROM Customers;' };

  assert.equal((await syncSubmission(cfg, sub)).status, 'committed');
  const index = JSON.parse(pushed['data/index.json']);
  assert.deepEqual(index.map((e) => e.id), ['175', '176', '183', '185']);
  const e175 = index[0];
  assert.equal(e175.title, 'Combine Two Tables');
  assert.equal(e175.runtime, '529 ms');
  assert.equal(e175.file, 'Easy/0175-combine-two-tables.sql');
  assert.match(pushed['README.md'], /Solved-4-/);
  assert.match(pushed['README.md'], /Easy-2-.*\n.*Medium-1-.*\n.*Hard-1-/);
  assert.match(pushed['README.md'], /\[SQL\]\(Easy\/0175-combine-two-tables\.sql\)/, 'links to where the file really is');
  assert.match(pushed['README.md'], /\[SQL\]\(Easy\/0183-customers-who-never-order\/Solution\.sql\)/);
  assert.ok(!('Easy/0175-combine-two-tables/Solution.sql' in pushed), 'existing files are not copied or moved');

  // Resubmitting a problem that already exists as a flat file is kept, not duplicated.
  files['data/index.json'] = pushed['data/index.json'];
  pushed = null;
  const again = await syncSubmission(cfg, { ...sub, id: '175', slug: 'combine-two-tables', title: 'Combine Two Tables' });
  assert.deepEqual(again, { status: 'exists', path: 'Easy/0175-combine-two-tables.sql' });
  assert.equal(pushed, null);
});
