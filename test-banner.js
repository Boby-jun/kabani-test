(function () {
  var b = document.createElement('div');
  var real = false; try { real = localStorage.getItem('kabani_real') === '1'; } catch (e) {}
  b.textContent = real ? 'TEST SITE \u00b7 test database \u00b7 nothing here is real' : 'TEST SITE \u00b7 demo data in your browser \u00b7 nothing here is real';
  b.setAttribute('style', 'position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:2147483647;background:#2D2D2D;color:#fff;font:600 12px/1 system-ui,sans-serif;letter-spacing:.06em;padding:7px 12px;border-radius:2px;opacity:.88;pointer-events:none');
  b.setAttribute('aria-hidden', 'true');
  (document.body || document.documentElement).appendChild(b);
  /* a visible way out of "view as guide" mode (it sticks in this browser until switched off) */
  var g = ''; try { g = localStorage.getItem('kabani_demo_guide') || ''; } catch (e) {}
  if (g && !real) {
    var a = document.createElement('a');
    a.href = location.pathname + '?as-guide=0';
    a.textContent = 'Viewing the test site as guide ' + g + '. Switch back to the admin view';
    a.setAttribute('style', 'position:fixed;right:10px;top:10px;z-index:2147483647;background:#E2B04A;color:#1A3344;font:600 13px/1.2 system-ui,sans-serif;padding:9px 12px;border:2px solid #1A3344;text-decoration:underline;max-width:calc(100vw - 20px)');
    (document.body || document.documentElement).appendChild(a);
  }
})();
