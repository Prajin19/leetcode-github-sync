import { checkAccess } from './lib/github.js';
import { LANGUAGES, getRoutes, parseRepo } from './lib/routes.js';

const DEFAULTS = { enabled: true, owner: '', repo: '', branch: 'main', token: '', leetcodeUser: '', languages: 'java', routes: null };
const $ = (id) => document.getElementById(id);
const key = (r) => `${r.owner}/${r.repo}`.toLowerCase();

// Big status banner at the top of the page.
function banner(kind, title, detail = '') {
  const b = $('banner');
  b.className = 'banner ' + kind;
  b.replaceChildren();
  const t = document.createElement('b');
  t.textContent = title;
  b.append(t);
  for (const line of [].concat(detail).filter(Boolean)) {
    const d = document.createElement('div');
    d.textContent = line;
    b.append(d);
  }
  b.hidden = false;
}
const unsaved = () => banner('warn', 'Unsaved changes', 'Click "Save & connect" to apply them.');

// ---- language → repository rows ----
function addRow(route = { lang: '', owner: '', repo: '', branch: 'main' }) {
  const row = document.createElement('div');
  row.className = 'route';

  const langBox = document.createElement('div');
  const langLabel = document.createElement('label');
  langLabel.textContent = 'Language';
  const select = document.createElement('select');
  select.className = 'lang';
  select.append(new Option('Choose…', ''));
  for (const [k, v] of Object.entries(LANGUAGES)) select.append(new Option(v.label, k));
  select.value = route.lang || '';
  langBox.append(langLabel, select);

  const repoBox = document.createElement('div');
  const repoLabel = document.createElement('label');
  repoLabel.textContent = 'GitHub repository link';
  const repo = document.createElement('input');
  repo.type = 'text';
  repo.className = 'repo';
  repo.placeholder = 'https://github.com/you/sql-solutions';
  repo.value = route.owner && route.repo ? `https://github.com/${route.owner}/${route.repo}` : '';
  repoBox.append(repoLabel, repo);

  const branchBox = document.createElement('div');
  const branchLabel = document.createElement('label');
  branchLabel.textContent = 'Branch';
  const branch = document.createElement('input');
  branch.type = 'text';
  branch.className = 'branch';
  branch.placeholder = 'main';
  branch.value = route.branch || 'main';
  branchBox.append(branchLabel, branch);

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'remove';
  remove.title = 'Remove this language';
  remove.setAttribute('aria-label', 'Remove this language');
  remove.textContent = '×';
  remove.onclick = () => { row.remove(); if (!$('routes').children.length) addRow(); unsaved(); };

  for (const el of [select, repo, branch]) el.addEventListener('input', unsaved);
  row.append(langBox, repoBox, branchBox, remove);
  $('routes').append(row);
}

/** Reads the rows; returns { routes } or { error }. Empty rows are ignored. */
function readRoutes() {
  const routes = [];
  for (const row of $('routes').children) {
    const lang = row.querySelector('.lang').value;
    const link = row.querySelector('.repo').value.trim();
    if (!lang && !link) continue;
    if (!lang) return { error: `Choose a language for ${link}.` };
    const label = LANGUAGES[lang].label;
    if (!link) return { error: `Add a repository link for ${label}.` };
    const parsed = parseRepo(link);
    if (!parsed) return { error: `"${link}" is not a GitHub repository link. Use https://github.com/owner/repo.` };
    if (routes.some((r) => r.lang === lang)) return { error: `${label} is listed twice. Each language can go to one repository.` };
    routes.push({ lang, ...parsed, branch: row.querySelector('.branch').value.trim() || 'main' });
  }
  if (!routes.length) return { error: 'Add at least one language and its repository.' };
  return { routes };
}

function describe(r) {
  return `${LANGUAGES[r.lang].label} → ${r.owner}/${r.repo} (${r.branch || 'main'})`;
}

function showStored(conn, s, routes) {
  const ok = conn && conn.ok && Array.isArray(conn.repos) && routes.length &&
    routes.every((r) => conn.repos.map((x) => x.toLowerCase()).includes(key(r)));
  if (ok) {
    banner('ok', `✓ Connected to ${conn.repos.length === 1 ? conn.repos[0] : conn.repos.length + ' repositories'}`, [
      'Saved and ready. Accepted solutions will be pushed like this:',
      ...routes.map((r) => '• ' + describe(r)),
      `Last checked ${new Date(conn.at).toLocaleString()}.` + (s.enabled ? '' : ' Sync is currently switched off.'),
    ]);
  } else if (routes.length || s.token) {
    banner('warn', 'Not connected yet', 'Click "Save & connect" to check your details.');
  } else {
    banner('warn', 'Set up your repositories', 'Add a language and its repository below, then click "Save & connect".');
  }
}

async function load() {
  const s = { ...DEFAULTS, ...(await chrome.storage.local.get(Object.keys(DEFAULTS))) };
  let { connection } = await chrome.storage.local.get('connection');
  const routes = getRoutes(s);
  // Connections saved before multiple repositories existed recorded one fullName.
  if (connection && connection.ok && !connection.repos && connection.fullName) connection = { ...connection, repos: [connection.fullName] };
  $('enabled').checked = s.enabled;
  $('leetcodeUser').value = s.leetcodeUser || '';
  $('token').value = s.token || '';
  $('routes').replaceChildren();
  (routes.length ? routes : [{ lang: 'java', owner: '', repo: '', branch: 'main' }]).forEach((r) => addRow(r));
  showStored(connection, s, routes);
}

async function saveAndConnect() {
  const { routes, error } = readRoutes();
  if (error) return banner('err', 'Check your languages', error);
  const token = $('token').value.trim();
  if (!token) return banner('err', 'Missing token', 'Paste a GitHub token with access to every repository above.');
  const v = { enabled: $('enabled').checked, leetcodeUser: $('leetcodeUser').value.trim(), token, routes };
  $('save').disabled = true;
  banner('busy', 'Connecting to GitHub…');
  const repos = [];
  const failures = [];
  for (const r of routes) {
    if (repos.some((x) => x.toLowerCase() === key(r))) continue;
    try {
      repos.push((await checkAccess({ token, owner: r.owner, repo: r.repo })).fullName);
    } catch (err) {
      failures.push(`${r.owner}/${r.repo}: ${err.message}`);
    }
  }
  try {
    if (failures.length) {
      await chrome.storage.local.set({ connection: { ok: false, error: failures.join('\n'), at: Date.now() } });
      return banner('err', '✗ Could not connect — nothing was saved', failures);
    }
    // The first route is also kept in the old single-repository fields.
    const first = routes[0];
    const connection = { ok: true, repos, fullName: repos[0], at: Date.now() };
    await chrome.storage.local.set({
      ...v, connection, owner: first.owner, repo: first.repo, branch: first.branch,
      languages: routes.flatMap((r) => LANGUAGES[r.lang].leetcode).join(','),
    });
    showStored(connection, v, routes);
  } finally {
    $('save').disabled = false;
  }
}

$('save').addEventListener('click', saveAndConnect);
$('addRoute').addEventListener('click', () => { addRow(); unsaved(); });
// Switching sync on/off takes effect immediately.
$('enabled').addEventListener('change', async (e) => {
  await chrome.storage.local.set({ enabled: e.target.checked });
  load();
});
for (const id of ['leetcodeUser', 'token']) $(id).addEventListener('input', unsaved);

load();
