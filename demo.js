/* The demo form's refusal message (website design, demo request v2).
 * The server sends the visitor back with ?error=<code>; the code is looked
 * up in this page's own messages and shown as text. An unknown code shows
 * the general message; nothing from the address is ever shown. */
(function () {
  'use strict';
  var codes = ['invalid', 'limited', 'failed'];
  var code = new URLSearchParams(location.search).get('error');
  if (code === null) return;
  var box = document.getElementById('form-error');
  if (!box) return;
  var key = codes.indexOf(code) !== -1 ? code : 'general';
  var text = box.dataset[key];
  if (!text) return; // a missing message shows nothing, never "undefined"
  box.textContent = text;
  box.hidden = false;
})();
