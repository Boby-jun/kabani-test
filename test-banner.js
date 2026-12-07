(function () {
  var b = document.createElement('div');
  b.textContent = 'TEST SITE \u00b7 fake data \u00b7 nothing here is real';
  b.setAttribute('style', 'position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:2147483647;background:#2D2D2D;color:#fff;font:600 12px/1 system-ui,sans-serif;letter-spacing:.06em;padding:7px 12px;border-radius:2px;opacity:.88;pointer-events:none');
  b.setAttribute('aria-hidden', 'true');
  (document.body || document.documentElement).appendChild(b);
})();
