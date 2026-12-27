// Shared by every page: menu, sticky header, entrances, portal link.
(function () {
  var root = document.documentElement, body = document.body;
  var burger = document.querySelector('.burger'), menu = document.getElementById('site-menu');
  function setMenu(open) {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.textContent = open ? burger.dataset.close : burger.dataset.open;
  }
  burger.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('menu-open')) { setMenu(false); burger.focus(); } });
  window.matchMedia('(min-width: 1081px)').addEventListener('change', function () { setMenu(false); });

  function stick() { root.classList.toggle('stuck', window.scrollY > window.innerHeight * 0.7); }
  window.addEventListener('scroll', stick, { passive: true }); stick();

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.r, .zoom').forEach(function (el) { io.observe(el); });

  var m = document.cookie.match(/(?:^|; )kb_portal=(client|admin)/);
  if (m) document.querySelectorAll('a.nav-login').forEach(function (a) {
    var admin = m[1] === 'admin';
    a.href = 'https://boby-jun.github.io/kabani-test/v2/portal/' + (admin ? 'dashboard.html' : 'trip.html');
    a.lastChild.nodeValue = admin ? 'Admin' : 'My trip';
  });
})();
