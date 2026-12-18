// Isolated content script: receives "accepted" events from hook.js, looks up the
// full submission on LeetCode (same-origin, so your login is used) and hands it
// to the background worker, which commits it to GitHub.

const QUERY = `query submissionDetails($submissionId: Int!) {
  submissionDetails(submissionId: $submissionId) {
    runtimeDisplay
    memoryDisplay
    timestamp
    statusCode
    code
    lang { name }
    question { questionFrontendId title titleSlug difficulty topicTags { name } }
  }
}`;

async function fetchSubmission(submissionId) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch('/graphql/', {
      method: 'POST',
      credentials: 'include',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: QUERY, variables: { submissionId: Number(submissionId) }, operationName: 'submissionDetails' }),
    });
    if (res.ok) {
      const json = await res.json();
      const d = json && json.data && json.data.submissionDetails;
      if (d && d.code) return d;
    }
    await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
  }
  throw new Error('Could not load submission ' + submissionId + ' from LeetCode');
}

window.addEventListener('message', async (event) => {
  if (event.source !== window || event.origin !== location.origin) return;
  const msg = event.data;
  if (!msg || msg.source !== 'lgs-hook' || msg.type !== 'accepted') return;
  try {
    const d = await fetchSubmission(msg.submissionId);
    if (d.statusCode !== 10) return; // not Accepted
    const q = d.question;
    chrome.runtime.sendMessage({
      type: 'lgs-accepted',
      submission: {
        submissionId: String(msg.submissionId),
        lang: d.lang && d.lang.name,
        code: d.code,
        runtime: d.runtimeDisplay,
        memory: d.memoryDisplay,
        timestamp: Number(d.timestamp),
        id: String(q.questionFrontendId),
        slug: q.titleSlug,
        title: q.title,
        difficulty: q.difficulty,
        tags: (q.topicTags || []).map((t) => t.name),
      },
    });
  } catch (err) {
    chrome.runtime.sendMessage({ type: 'lgs-error', submissionId: String(msg.submissionId), error: String(err && err.message || err) });
  }
});

// ---- Confirmation toast shown on the LeetCode page ----
const TOAST_COLORS = {
  ok: ['#1a7f37', '#dafbe1', '#4ac26b'],
  err: ['#cf222e', '#ffebe9', '#ff8182'],
  warn: ['#7d4e00', '#fff8c5', '#d4a72c'],
  busy: ['#0969da', '#ddf4ff', '#54aeff'],
};
let toastHost = null;
let toastTimer = null;

function showToast({ kind, title, detail, url }) {
  if (!toastHost) {
    toastHost = document.createElement('div');
    toastHost.attachShadow({ mode: 'open' });
    document.documentElement.append(toastHost);
  }
  const [fg, bg, border] = TOAST_COLORS[kind] || TOAST_COLORS.busy;
  const root = toastHost.shadowRoot;
  root.replaceChildren();
  const box = document.createElement('div');
  box.setAttribute('role', 'status');
  box.style.cssText = `position:fixed;right:20px;bottom:20px;z-index:2147483647;max-width:360px;padding:12px 36px 12px 14px;
    border:1px solid ${border};border-left:5px solid ${border};border-radius:8px;background:${bg};color:${fg};
    font:13px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.18);white-space:pre-line;`;
  const head = document.createElement('div');
  head.style.cssText = 'font-weight:700;font-size:14px;margin-bottom:2px;';
  head.textContent = 'LeetCode → GitHub · ' + title;
  box.append(head);
  if (detail) {
    const d = document.createElement('div');
    d.textContent = detail;
    box.append(d);
  }
  if (url) {
    const a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = 'View commit on GitHub →';
    a.style.cssText = `display:inline-block;margin-top:6px;color:${fg};font-weight:600;`;
    box.append(a);
  }
  const close = document.createElement('button');
  close.textContent = '×';
  close.setAttribute('aria-label', 'Close');
  close.style.cssText = `position:absolute;top:6px;right:8px;border:0;background:none;color:${fg};font-size:18px;cursor:pointer;`;
  close.onclick = () => root.replaceChildren();
  box.append(close);
  root.append(box);
  clearTimeout(toastTimer);
  if (kind !== 'busy') toastTimer = setTimeout(() => root.replaceChildren(), kind === 'ok' ? 8000 : 15000);
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === 'lgs-toast') showToast(msg);
});
