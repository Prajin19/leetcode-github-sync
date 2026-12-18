// Rebuilds data/index.json and README.md of a solutions repository from the solution
// files in it (as the extension does for a repo without an index), filling in missing
// topics from LeetCode's public problem data. Makes one commit.
// Usage: GITHUB_TOKEN=... node tools/rebuild-index.mjs <owner> <repo> <language> [leetcodeUser] [--dry-run]
import { makeClient, indexFromExistingFiles } from '../src/lib/github.js';
import { sortIndex } from '../src/lib/format.js';
import { buildReadme } from '../src/lib/readme.js';
import { LANGUAGES } from '../src/lib/routes.js';

const args = process.argv.slice(2).filter((a) => a !== '--dry-run');
const dryRun = process.argv.includes('--dry-run');
const [owner, repo, language, leetcodeUser = owner] = args;
const token = process.env.GITHUB_TOKEN;
if (!owner || !repo || !LANGUAGES[language] || !token) {
  console.error('Usage: GITHUB_TOKEN=... node tools/rebuild-index.mjs <owner> <repo> <language> [leetcodeUser] [--dry-run]');
  process.exit(1);
}

const gh = makeClient({ token, owner, repo });
const ref = await gh.call('GET', '/git/ref/heads/main');
const headSha = ref.object.sha;
const head = await gh.call('GET', `/git/commits/${headSha}`);

// Start from the files; keep anything the existing index knows better (e.g. topics, memory).
const old = JSON.parse((await gh.raw('data/index.json', headSha)) || '[]');
const lang = LANGUAGES[language].leetcode[0];
const fromFiles = await indexFromExistingFiles(gh, head.tree.sha, headSha, lang);
const index = fromFiles.map((e) => {
  const known = old.find((o) => o.slug === e.slug);
  return known ? { ...e, ...known, file: e.file } : e;
});

for (const e of index) {
  if (e.tags && e.tags.length) continue;
  const res = await fetch('https://leetcode.com/graphql/', {
    method: 'POST',
    headers: { 'content-type': 'application/json', referer: 'https://leetcode.com/' },
    body: JSON.stringify({ query: `{ question(titleSlug: ${JSON.stringify(e.slug)}) { topicTags { name } } }` }),
  });
  const q = res.ok ? (await res.json()).data?.question : null;
  e.tags = q ? q.topicTags.map((t) => t.name) : [];
  await new Promise((r) => setTimeout(r, 300));
}

const sorted = sortIndex(index);
const readme = buildReadme(sorted, { owner, repo, leetcodeUser, language });
const count = (d) => sorted.filter((e) => e.difficulty === d).length;
console.log(`${sorted.length} problems (Easy ${count('Easy')}, Medium ${count('Medium')}, Hard ${count('Hard')})`);
if (dryRun) { console.log('dry run: nothing committed'); process.exit(0); }

const tree = await gh.call('POST', '/git/trees', {
  base_tree: head.tree.sha,
  tree: [
    { path: 'data/index.json', mode: '100644', type: 'blob', content: JSON.stringify(sorted, null, 2) + '\n' },
    { path: 'README.md', mode: '100644', type: 'blob', content: readme },
  ],
});
const commit = await gh.call('POST', '/git/commits', {
  message: `Rebuild problem index and README from all ${sorted.length} solutions`,
  tree: tree.sha,
  parents: [headSha],
});
await gh.call('PATCH', '/git/refs/heads/main', { sha: commit.sha, force: false });
console.log(`committed https://github.com/${owner}/${repo}/commit/${commit.sha}`);
