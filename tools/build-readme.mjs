// Rebuilds README.md of a local clone of the solutions repo from its data/index.json,
// using the same generator the extension uses.
// Usage: node tools/build-readme.mjs <path-to-repo> <owner> <repo> [leetcodeUser]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildReadme } from '../src/lib/readme.js';

const [dir, owner, repo, leetcodeUser = owner] = process.argv.slice(2);
if (!dir || !owner || !repo) {
  console.error('Usage: node tools/build-readme.mjs <path-to-repo> <owner> <repo> [leetcodeUser]');
  process.exit(1);
}
const index = JSON.parse(readFileSync(join(dir, 'data', 'index.json'), 'utf8'));
writeFileSync(join(dir, 'README.md'), buildReadme(index, { owner, repo, leetcodeUser }));
console.log(`README.md rebuilt from ${index.length} problems`);
