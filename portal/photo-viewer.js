/* Photo viewer: a pop-up that shows an animal's photos large. Used on the client trip page (animal checklist) and on Admin > Database.
   window.photoViewer.open(photos, index, title, opener)   photos = [{file, country, credit, url}]
   Native <dialog>: Esc closes, focus stays inside, focus returns to the button that opened it. Arrow keys and swipe move between photos. */
(function () {
  var dlg, img, cap, count, prev, next, list = [], i = 0, title = '', opener = null, sx = null;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function build() {
    dlg = document.createElement('dialog'); dlg.className = 'pv'; dlg.setAttribute('aria-label', 'Photos');
    dlg.innerHTML = '<div class="pv-box"><button type="button" class="pv-x" data-pv="close" aria-label="Close photos"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
      '<div class="pv-stage"><button type="button" class="pv-nav pv-prev" data-pv="prev" aria-label="Previous photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
      '<img class="pv-img" alt="">' +
      '<button type="button" class="pv-nav pv-next" data-pv="next" aria-label="Next photo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>' +
      '<p class="pv-cap" aria-live="polite"></p></div>';
    document.body.appendChild(dlg);
    img = dlg.querySelector('.pv-img'); cap = dlg.querySelector('.pv-cap'); prev = dlg.querySelector('.pv-prev'); next = dlg.querySelector('.pv-next');
    dlg.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pv]');
      if (b) { var a = b.getAttribute('data-pv'); if (a === 'close') dlg.close(); else go(a === 'next' ? 1 : -1); return; }
      if (e.target === dlg || e.target.classList.contains('pv-box') || e.target.classList.contains('pv-stage')) dlg.close();   // click on the dark area closes
    });
    dlg.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); } });
    dlg.addEventListener('close', function () { if (opener && document.contains(opener)) opener.focus(); opener = null; });
    dlg.addEventListener('touchstart', function (e) { sx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
    dlg.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); }, { passive: true });
  }
  // no "save image" on a long press or right click, and no dragging a photo out (a deterrent only: a screenshot is always possible)
  ['contextmenu', 'dragstart'].forEach(function (ev) { document.addEventListener(ev, function (e) { if (e.target && e.target.closest && e.target.closest('.pv-img, .wl-med, .wl-photo')) e.preventDefault(); }, true); });
  function go(d) { if (list.length < 2) return; i = (i + d + list.length) % list.length; show(); }
  function credit(p) {
    var c = p.credit || 'Kabani Safaris', txt = (p.country ? esc(p.country) + ' · ' : '') + 'Photo: ';
    return txt + (p.url ? '<a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(c) + '</a>' : esc(c));
  }
  function show() {
    var p = list[i]; img.src = p.big || p.file; img.alt = title + (p.country ? ', ' + p.country : '');
    cap.innerHTML = '<b>' + esc(title) + '</b> <span class="pv-n">' + (i + 1) + ' of ' + list.length + '</span><span class="pv-c">' + credit(p) + '</span>';
    prev.hidden = next.hidden = list.length < 2;
    [1, -1].forEach(function (d) { if (list.length > 1) { var n = new Image(); n.src = (list[(i + d + list.length) % list.length].big || list[(i + d + list.length) % list.length].file); } });   // load the neighbours
  }
  window.photoViewer = {
    open: function (photos, index, name, from) {
      if (!photos || !photos.length) return; if (!dlg) build();
      list = photos; i = Math.max(0, Math.min(index || 0, photos.length - 1)); title = name || ''; opener = from || document.activeElement;
      show(); if (!dlg.open) dlg.showModal();
      dlg.querySelector('.pv-x').focus();
    }
  };
})();
