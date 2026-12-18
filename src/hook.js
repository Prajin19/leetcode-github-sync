// Runs in the page's own JavaScript world so it can see LeetCode's network calls.
// When a submission check comes back "Accepted", it tells content.js the submission id.
(() => {
  if (window.__lgsHooked) return;
  window.__lgsHooked = true;

  // Matches both /submissions/detail/<id>/check/ and the newer /submissions/detail/<id>/v2/check/
  const CHECK_RE = /\/submissions\/detail\/(\d+)\/(?:v\d+\/)?check\/?/;
  const reported = new Set();

  function inspect(url, data) {
    const m = CHECK_RE.exec(url || '');
    if (!m || !data) return;
    if (data.state && data.state !== 'SUCCESS') return; // still judging
    // status_code 10 is LeetCode's code for Accepted
    if (data.status_msg !== 'Accepted' && Number(data.status_code) !== 10) return;
    const id = m[1];
    if (reported.has(id)) return;
    reported.add(id);
    window.postMessage({ source: 'lgs-hook', type: 'accepted', submissionId: id, lang: data.lang || null }, location.origin);
  }

  const origFetch = window.fetch;
  window.fetch = async function (input, init) {
    const res = await origFetch.apply(this, arguments);
    try {
      const url = typeof input === 'string' ? input : input && input.url;
      if (CHECK_RE.test(url || '')) res.clone().json().then((d) => inspect(url, d)).catch(() => {});
    } catch (_) { /* never break the page */ }
    return res;
  };

  const origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    if (CHECK_RE.test(String(url))) {
      this.addEventListener('load', () => {
        try {
          const d = this.responseType === 'json' ? this.response : JSON.parse(this.responseText);
          inspect(String(url), d);
        } catch (_) { /* ignore */ }
      });
    }
    return origOpen.apply(this, arguments);
  };
})();
