import { syncSubmission } from './lib/github.js';
import { getRoutes, routeFor } from './lib/routes.js';

const DEFAULTS = { enabled: true, owner: '', repo: '', branch: 'main', token: '', leetcodeUser: '', languages: 'java', routes: null };
const MAX_HISTORY = 25;

export async function getSettings() {
  return { ...DEFAULTS, ...(await chrome.storage.local.get(Object.keys(DEFAULTS))) };
}

async function record(item) {
  const { history = [] } = await chrome.storage.local.get('history');
  history.unshift({ at: Date.now(), ...item });
  await chrome.storage.local.set({ history: history.slice(0, MAX_HISTORY) });
}

function badge(text, color) {
  chrome.action.setBadgeText({ text });
  chrome.action.setBadgeBackgroundColor({ color });
  if (text) setTimeout(() => chrome.action.setBadgeText({ text: '' }), 15000);
}

// Confirmation on the LeetCode page the submission came from.
function toast(tabId, kind, title, detail = '', url = '') {
  if (tabId == null) return;
  chrome.tabs.sendMessage(tabId, { type: 'lgs-toast', kind, title, detail, url }).catch(() => {});
}

// Desktop notification; clicking it opens the commit (or the settings page on errors).
const notificationLinks = new Map();
function notify(title, message, url) {
  chrome.notifications.create({ type: 'basic', iconUrl: chrome.runtime.getURL('icons/icon128.png'), title, message, priority: 1 }, (id) => {
    if (id && url) notificationLinks.set(id, url);
  });
}
chrome.notifications.onClicked.addListener((id) => {
  const url = notificationLinks.get(id);
  if (url === 'options') chrome.runtime.openOptionsPage();
  else if (url) chrome.tabs.create({ url });
  chrome.notifications.clear(id);
});

// One sync at a time, so two quick submissions never race each other.
let queue = Promise.resolve();
const seen = new Set();

async function handleAccepted(sub, tabId) {
  const s = await getSettings();
  const label = `${sub.id}. ${sub.title}`;
  const routes = getRoutes(s);
  const route = routeFor(routes, sub.lang);
  if (routes.length && !route) return; // language not synced: stay quiet
  if (!s.enabled) {
    toast(tabId, 'warn', 'Not pushed to GitHub', 'Sync is switched off in the extension.');
    return;
  }
  if (!s.token || !route) {
    const error = 'Not set up yet: open the extension settings and click "Save & connect".';
    await record({ ok: false, label, error });
    badge('!', '#d93025');
    toast(tabId, 'err', 'Not pushed to GitHub', error);
    notify('LeetCode → GitHub: not set up', error, 'options');
    return;
  }
  // Same settings as before, pointed at this language's repository.
  const cfg = { ...s, owner: route.owner, repo: route.repo, branch: route.branch || 'main', language: route.lang };
  badge('…', '#5382a1');
  toast(tabId, 'busy', `Pushing ${label} to GitHub…`);
  try {
    const res = await syncSubmission(cfg, sub);
    await record({ ok: true, label, repo: `${cfg.owner}/${cfg.repo}`, status: res.status, url: res.commitUrl, path: res.path });
    if (res.status === 'committed') {
      badge('✓', '#2ea44f');
      toast(tabId, 'ok', `✓ Pushed to ${cfg.owner}/${cfg.repo}`, `${res.message}\n${res.path}`, res.commitUrl);
      notify(`✓ Pushed ${label}`, `${res.message} → ${cfg.owner}/${cfg.repo}`, res.commitUrl);
    } else {
      badge('=', '#2ea44f');
      toast(tabId, 'ok', '✓ Already on GitHub', `${label} is already in ${cfg.owner}/${cfg.repo}. Your original solution was kept; this one was not pushed.`);
    }
  } catch (err) {
    const error = String(err && err.message || err);
    await record({ ok: false, label, error });
    badge('!', '#d93025');
    toast(tabId, 'err', `✗ Could not push ${label}`, error);
    notify(`✗ Could not push ${label}`, error, 'options');
  }
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  const tabId = sender.tab && sender.tab.id;
  if (msg && msg.type === 'lgs-accepted' && msg.submission) {
    if (seen.has(msg.submission.submissionId)) return;
    seen.add(msg.submission.submissionId);
    queue = queue.then(() => handleAccepted(msg.submission, tabId)).catch(() => {});
  } else if (msg && msg.type === 'lgs-error') {
    record({ ok: false, label: `Submission ${msg.submissionId}`, error: msg.error });
    badge('!', '#d93025');
    toast(tabId, 'err', '✗ Could not read the submission from LeetCode', msg.error);
  }
});

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason === 'install') chrome.runtime.openOptionsPage();
});
