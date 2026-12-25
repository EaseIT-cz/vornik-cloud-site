/* Opens one of the two demo forms, with even odds (website design, "Two
 * versions of the demo form"). Nothing is stored and nothing is sent: the
 * version and the campaign's tag go on in the address. Until the short form
 * is open, everyone gets the long one, and nothing is carried on. */
(function () {
  'use strict';
  if (document.currentScript.dataset.open !== '1') { location.replace('../'); return; }
  var campaign = new URLSearchParams(location.search).get('utm_campaign');
  location.replace((Math.random() < 0.5 ? '../' : '../b/') + '?split=1' +
    (/^[a-z0-9-]{1,40}$/.test(campaign || '') ? '&utm_campaign=' + campaign : ''));
})();
