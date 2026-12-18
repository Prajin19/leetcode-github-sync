import { LANGUAGES, getRoutes } from './lib/routes.js';

const $ = (id) => document.getElementById(id);

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

async function render() {
  const s = await chrome.storage.local.get(['enabled', 'owner', 'repo', 'branch', 'token', 'history', 'languages', 'connection', 'routes']);
  $('enabled').checked = s.enabled !== false;
  const routes = getRoutes(s);
  const configured = routes.length && s.token;
  const connected = configured && s.connection && s.connection.ok;
  const t = $('target');
  if (!configured) {
    t.className = 'banner warn'; t.textContent = 'Not set up yet — open Settings.';
  } else if (!connected) {
    t.className = 'banner err'; t.textContent = 'Not connected — open Settings and click "Save & connect".';
  } else if (s.enabled === false) {
    t.className = 'banner warn'; t.textContent = 'Sync is off. Turn it on to push your accepted solutions.';
  } else {
    t.className = 'banner ok';
    t.replaceChildren(el('b', null, '✓ Connected — accepted solutions go to:'));
    for (const r of routes) {
      const line = el('div', null, `${(LANGUAGES[r.lang] || { label: r.lang }).label} → `);
      const a = el('a', null, `${r.owner}/${r.repo}`);
      a.href = `https://github.com/${r.owner}/${r.repo}`; a.target = '_blank'; a.rel = 'noopener';
      line.append(a, ` (${r.branch || 'main'})`);
      t.append(line);
    }
  }
  // One repository: keep the footer link; several are linked in the status box above.
  $('repoLink').style.display = configured && routes.length === 1 ? '' : 'none';
  if (configured) $('repoLink').href = `https://github.com/${routes[0].owner}/${routes[0].repo}`;

  const list = $('history');
  list.replaceChildren();
  const history = s.history || [];
  if (!history.length) list.append(el('div', 'empty', 'Nothing synced yet. Submit an accepted solution on LeetCode.'));
  for (const h of history) {
    const li = el('li', h.ok ? 'ok' : 'err');
    li.append(el('div', 't', h.repo ? `${h.label} → ${h.repo}` : h.label));
    const status = h.ok ? (h.status === 'committed' ? '✓ Pushed' : '= Already on GitHub, original kept') : '✗ ' + h.error;
    const line = el('div', 's', status);
    if (h.url) {
      const a = el('a', null, ' view commit');
      a.href = h.url; a.target = '_blank'; a.rel = 'noopener';
      line.append(a);
    }
    li.append(line, el('div', 'd', new Date(h.at).toLocaleString()));
    list.append(li);
  }
}

$('enabled').addEventListener('change', (e) => chrome.storage.local.set({ enabled: e.target.checked }));
$('options').addEventListener('click', (e) => { e.preventDefault(); chrome.runtime.openOptionsPage(); });
chrome.storage.onChanged.addListener(render);
render();
