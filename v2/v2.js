/* Jumps between the experience panels. On a wide screen the panels are "sticky" and stack on top of each other,
   so the browser's own anchor jump can misjudge where a stuck panel really is (going back up). We work the
   position out from the panel heights instead, which never changes while they stack. */
(function () {
  var ways = [].slice.call(document.querySelectorAll('.way'));
  var intro = document.querySelector('.ways');
  if (!ways.length || !intro) return;
  var wide = window.matchMedia('(min-width: 900px)');

  function topOf(i) {
    var y = intro.getBoundingClientRect().bottom + window.scrollY;
    for (var k = 0; k < i; k++) y += ways[k].offsetHeight;
    return y;
  }
  function go(id) {
    var i = ways.findIndex(function (w) { return w.id === id; });
    if (i < 0) return false;
    var nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 72;
    /* wide: the panel's own padding clears the header. Narrow: the header floats over the page, so leave room. */
    window.scrollTo({ top: Math.max(0, topOf(i) - (wide.matches ? 0 : nav)) });
    history.replaceState(null, '', '#' + id);
    var h = ways[i].querySelector('h3');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    return true;
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (go(a.getAttribute('href').slice(1))) e.preventDefault();
  });
})();
