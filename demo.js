/* The two demo forms (website design; control-plane §17.12 and §17.13): what
 * brought the visitor, why the server sent them back, and the number typed
 * before a press on LinkedIn, Google or Microsoft. Nothing typed leaves the
 * page before a press. */
(function () {
  'use strict';
  var query = new URLSearchParams(location.search);
  var campaign = query.get('utm_campaign') || '';
  document.querySelectorAll('form').forEach(function (form) {
    if (form.dataset.tagged !== '1') return;
    if (query.get('split') === '1') form.elements.split.value = '1';
    if (/^[a-z0-9-]{1,40}$/.test(campaign)) form.elements.campaign.value = campaign;
  });

  // The number typed so far waits in this tab while the visitor is at the
  // provider: thanks.js sends it, or it comes back into its field here. So
  // does the press itself: a provider that stops somebody on its own page
  // never sends them back, and they come back alone (#817).
  var phone = document.querySelector('input[name=phone]');
  function kept(use) { // private browsing may refuse the storage
    try { return use(sessionStorage); } catch (e) { return null; }
  }
  if (phone) {
    window.addEventListener('pageshow', function () { // on every load, and back from the page cache
      var saved = kept(function (s) { return JSON.parse(s.getItem('demo-phone')); });
      var pressed = kept(function (s) { return s.getItem('demo-pressed'); });
      kept(function (s) { s.removeItem('demo-phone'); s.removeItem('demo-pressed'); });
      if (saved && Date.now() - saved.at < 600000 && !phone.value) phone.value = saved.phone;
      if (pressed !== '1' || query.get('error') !== null) return;
      say('provider');
      phone.focus();
    });
    phone.form.addEventListener('submit', function () { kept(function (s) { s.removeItem('demo-pressed'); }); });
    document.querySelectorAll('form.provider').forEach(function (form) {
      form.addEventListener('submit', function () {
        var typed = phone.value.trim();
        kept(function (s) { s.setItem('demo-pressed', '1'); });
        if (typed) kept(function (s) { s.setItem('demo-phone', JSON.stringify({ phone: typed, at: Date.now() })); });
      });
    });
  }

  // Before it opens, the short form sends only for whoever has the test link:
  // the page holds the SHA-256 of the link's fragment.
  var closed = document.getElementById('closed');
  function open() {
    closed.hidden = true;
    document.querySelectorAll('button[disabled]').forEach(function (b) { b.disabled = false; });
  }
  if (closed) {
    if (kept(function (s) { return s.getItem('demo-test'); }) === '1') open();
    else if (location.hash.length > 1 && window.crypto && crypto.subtle) {
      crypto.subtle.digest('SHA-256', new TextEncoder().encode(location.hash.slice(1))).then(function (sum) {
        var hex = Array.prototype.map.call(new Uint8Array(sum), function (b) { return (b + 256).toString(16).slice(1); }).join('');
        if (hex !== closed.dataset.test) return;
        kept(function (s) { s.setItem('demo-test', '1'); }); // a refusal comes back without the fragment
        open();
      });
    }
  }

  // The server's code is looked up in this page's own messages and shown as
  // text; an unknown one shows the general message.
  var codes = ['invalid', 'limited', 'failed', 'cancelled', 'no_email', 'provider'];
  function say(code) {
    var box = document.getElementById('form-error');
    if (!box) return;
    var text = codes.indexOf(code) !== -1 && box.dataset[code] || box.dataset.general;
    if (!text) return; // a missing message shows nothing, never "undefined"
    box.textContent = text;
    box.hidden = false;
  }
  if (query.get('error') !== null) say(query.get('error'));
})();
