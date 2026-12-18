// Shared by the extension and the Node tools, so files always look the same.

const EXT = {
  java: 'java', cpp: 'cpp', c: 'c', python: 'py', python3: 'py', javascript: 'js', typescript: 'ts',
  csharp: 'cs', golang: 'go', kotlin: 'kt', rust: 'rs', swift: 'swift', scala: 'scala', ruby: 'rb',
  php: 'php', dart: 'dart', mysql: 'sql', mssql: 'sql', oraclesql: 'sql', postgresql: 'sql',
};

export function extFor(lang) {
  return EXT[(lang || 'java').toLowerCase()] || 'txt';
}

export function padId(id) {
  return /^\d+$/.test(String(id)) ? String(id).padStart(4, '0') : String(id).replace(/[^\w.-]+/g, '-');
}

export function folderFor(entry) {
  return `${entry.difficulty}/${padId(entry.id)}-${entry.slug}`;
}

export function fileFor(entry) {
  return `${folderFor(entry)}/Solution.${extFor(entry.lang)}`;
}

export function isoDate(timestamp) {
  return new Date(Number(timestamp) * 1000).toISOString().slice(0, 10);
}

// Comment header + code, exactly like the files already in the repo.
export function solutionSource(entry, code) {
  const tags = entry.tags && entry.tags.length ? entry.tags.join(', ') : '-';
  const ext = extFor(entry.lang);
  const lines = [
    `${entry.id}. ${entry.title}`,
    `Difficulty: ${entry.difficulty}`,
    `Topics: ${tags}`,
    `Problem: https://leetcode.com/problems/${entry.slug}/`,
    `Accepted: ${isoDate(entry.timestamp)} | Runtime: ${entry.runtime} | Memory: ${entry.memory}`,
  ];
  let header;
  if (ext === 'py' || ext === 'rb') header = lines.map((l) => `# ${l}`).join('\n') + '\n\n';
  else if (ext === 'sql') header = lines.map((l) => `-- ${l}`).join('\n') + '\n\n';
  else header = '/*\n' + lines.map((l) => ` * ${l}`).join('\n') + '\n */\n\n';
  const body = String(code).replace(/\r\n/g, '\n').replace(/^\n+|\n+$/g, '') + '\n';
  return header + body;
}

// Keep only what the README needs (no code) in data/index.json.
export function indexEntry(sub) {
  return {
    id: String(sub.id),
    slug: sub.slug,
    title: sub.title,
    difficulty: sub.difficulty,
    tags: sub.tags || [],
    lang: (sub.lang || 'java').toLowerCase(),
    runtime: sub.runtime,
    memory: sub.memory,
    timestamp: Number(sub.timestamp),
  };
}

export function sortIndex(index) {
  const num = (e) => (/^\d+$/.test(e.id) ? Number(e.id) : Number.MAX_SAFE_INTEGER);
  return [...index].sort((a, b) => num(a) - num(b) || a.id.localeCompare(b.id));
}

// ---- Reading solutions that are already in a repository ----

// "<Difficulty>/<id>-<slug>.<ext>" or "<Difficulty>/<id>-<slug>/Solution.<ext>"
const SOLUTION_PATH = /^(Easy|Medium|Hard)\/(\d+)-([a-z0-9-]+)(?:\/Solution)?\.(\w+)$/;

export function isSolutionPath(path, ext) {
  const m = SOLUTION_PATH.exec(path);
  return !!m && m[4] === ext;
}

/**
 * Builds an index entry from a solution file already in the repository, using its
 * path and, where present, its header comment (title, difficulty, topics, runtime, memory, date).
 */
export function entryFromFile(path, text, lang) {
  const m = SOLUTION_PATH.exec(path);
  if (!m) return null;
  const header = {};
  let title = null;
  for (const raw of String(text || '').replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.replace(/^\s*(?:--|#|\/\*|\*\/|\*|\/\/)\s?/, '').trim();
    if (!/^(--|#|\/\*|\*|\/\/)/.test(raw.trim()) && raw.trim()) break; // header ends at the first code line
    const t = /^(\d+)\.\s+(.+)$/.exec(line);
    if (t && !title) { title = t[2]; continue; }
    const kv = /^(Difficulty|Topics|Accepted):\s*(.*)$/.exec(line);
    if (kv) header[kv[1]] = kv[2];
  }
  const acc = header.Accepted || '';
  const date = /(\d{4}-\d{2}-\d{2})/.exec(acc);
  const runtime = /Runtime:\s*([^|]+)/.exec(acc);
  const memory = /Memory:\s*([^|]+)/.exec(acc);
  const slug = m[3];
  return {
    id: String(Number(m[2])),
    slug,
    title: title || slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
    difficulty: m[1],
    tags: header.Topics && header.Topics !== '-' ? header.Topics.split(',').map((s) => s.trim()).filter(Boolean) : [],
    lang,
    runtime: runtime ? runtime[1].trim() : '',
    memory: memory ? memory[1].trim() : '',
    timestamp: date ? Date.parse(date[1] + 'T00:00:00Z') / 1000 : 0,
    file: path,
  };
}
