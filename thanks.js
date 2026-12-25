/* The thank-you page (control-plane §17.13, "What is still missing"). After
 * the short form it asks for a name and an email; after a provider it shows
 * what we received and asks for the number, or sends the one that was typed
 * before the press. Everything asked is optional: the request is in. */
(function () {
  'use strict';
  var query = new URLSearchParams(location.search);
  var ask = query.get('ask');
  try { sessionStorage.removeItem('demo-pressed'); } catch (e) { /* private browsing */ }
  if (ask !== 'details' && ask !== 'phone') return;
  var el = function (id) { return document.getElementById(id); };
  var form = el('ask-' + ask);
  el('more').hidden = false;

  var code = query.get('error');
  if (code !== null) {
    var box = el('form-error');
    box.textContent = (code === 'invalid' || code === 'failed') && box.dataset[code] || box.dataset.general;
    box.hidden = false;
  }
  if (ask === 'details') {
    el('thanks-title').textContent = el('thanks-title').dataset.call;
    form.hidden = false;
    return;
  }

  var saved = null;
  try {
    saved = JSON.parse(sessionStorage.getItem('demo-phone'));
    sessionStorage.removeItem('demo-phone');
  } catch (e) { /* private browsing */ }
  var number = saved && Date.now() - saved.at < 600000 ? String(saved.phone) : '';

  function received() { // {name, email}, both empty once nothing can be added
    return fetch(form.action, { credentials: 'include' }).then(function (r) {
      if (!r.ok) throw new Error('not read');
      return r.json();
    });
  }
  function askForIt() {
    form.elements.phone.value = number;
    form.hidden = false;
  }
  received().then(function (sent) {
    if (!sent.email) { form.hidden = false; return; }
    el('received-name').textContent = sent.name;
    el('received-email').textContent = sent.email;
    el('received').hidden = false;
    if (!number || code !== null) { askForIt(); return; }
    // By fetch, so that the page goes on showing the name and the email. The
    // answer cannot be read across sites: the number has arrived when the
    // request takes nothing more.
    return fetch(form.action, { method: 'POST', mode: 'no-cors', credentials: 'include',
      body: new URLSearchParams({ lang: form.elements.lang.value, ask: 'phone', phone: number }) })
      .then(received).then(function (left) {
        if (left.email) { askForIt(); return; }
        el('received-phone').querySelector('strong').textContent = number;
        el('received-phone').hidden = false;
        el('thanks-title').textContent = el('thanks-title').dataset.call;
      });
  }).catch(askForIt);
})();
