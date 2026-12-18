// Which GitHub repository each language's accepted solutions go to.
// A route is { lang: <key of LANGUAGES>, owner, repo, branch }.

// LeetCode reports these names in `lang`; one choice can cover several (e.g. all SQL dialects).
export const LANGUAGES = {
  java: { label: 'Java', leetcode: ['java'] },
  python: { label: 'Python', leetcode: ['python3', 'python'] },
  sql: { label: 'SQL', leetcode: ['mysql', 'mssql', 'oraclesql', 'postgresql'] },
  pandas: { label: 'Pandas', leetcode: ['pythondata'] },
  cpp: { label: 'C++', leetcode: ['cpp'] },
  c: { label: 'C', leetcode: ['c'] },
  javascript: { label: 'JavaScript', leetcode: ['javascript'] },
  typescript: { label: 'TypeScript', leetcode: ['typescript'] },
  csharp: { label: 'C#', leetcode: ['csharp'] },
  go: { label: 'Go', leetcode: ['golang'] },
  kotlin: { label: 'Kotlin', leetcode: ['kotlin'] },
  rust: { label: 'Rust', leetcode: ['rust'] },
  swift: { label: 'Swift', leetcode: ['swift'] },
  scala: { label: 'Scala', leetcode: ['scala'] },
  ruby: { label: 'Ruby', leetcode: ['ruby'] },
  php: { label: 'PHP', leetcode: ['php'] },
  dart: { label: 'Dart', leetcode: ['dart'] },
  bash: { label: 'Bash', leetcode: ['bash'] },
};

/** The language choice that covers a LeetCode `lang` name, e.g. "mysql" → "sql". */
export function langKeyFor(leetcodeLang) {
  const l = String(leetcodeLang || '').toLowerCase();
  if (LANGUAGES[l]) return l;
  return Object.keys(LANGUAGES).find((k) => LANGUAGES[k].leetcode.includes(l)) || null;
}

/** Accepts "https://github.com/owner/repo", "github.com/owner/repo(.git)" or "owner/repo". */
export function parseRepo(text) {
  const t = String(text || '').trim().replace(/^https?:\/\//i, '').replace(/^(www\.)?github\.com\//i, '').replace(/\.git$/i, '').replace(/\/+$/, '');
  const m = /^([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)$/.exec(t);
  return m ? { owner: m[1], repo: m[2] } : null;
}

export function repoUrl(route) {
  return `https://github.com/${route.owner}/${route.repo}`;
}

/**
 * Routes from stored settings. Settings saved before routes existed
 * (owner/repo/branch/languages) become one route per language, all to that repo.
 */
export function getRoutes(settings) {
  if (Array.isArray(settings.routes)) return settings.routes;
  if (!settings.owner || !settings.repo) return [];
  const keys = [...new Set(String(settings.languages || 'java').split(',').map((l) => langKeyFor(l.trim())).filter(Boolean))];
  return (keys.length ? keys : ['java']).map((lang) => ({ lang, owner: settings.owner, repo: settings.repo, branch: settings.branch || 'main' }));
}

/** The route for a submission's LeetCode language, or null if that language isn't synced. */
export function routeFor(routes, leetcodeLang) {
  const key = langKeyFor(leetcodeLang);
  return (key && routes.find((r) => r.lang === key)) || null;
}
