/* Field Notes: share button. One dialog with Copy link, WhatsApp, Facebook, LinkedIn, X, Email, the phone's own share sheet,
   and an Instagram Story image (Instagram has no "share this link" address, so we make a picture the reader can post).
   No tracking, no third-party scripts: the buttons are plain links to each network's own share page. */
(function () {
  var btns = document.querySelectorAll('.share-btn');
  if (!btns.length) return;

  var L = {
    en: { share: 'Share this story', title: 'Share this story', close: 'Close', copy: 'Copy link', copied: 'Link copied', more: 'More options', ig: 'Instagram story', email: 'Email',
          igTitle: 'Instagram story', igHelp: 'Instagram does not accept a link from a website, so here is a picture of this story. Post it in your Story, then add the Link sticker and paste the link (copy it below).',
          save: 'Save image', send: 'Share image', back: 'Back', tag: 'Field Notes', read: 'Read the story', making: 'Making your picture…', mail: 'I thought you would like this story' },
    fr: { share: 'Partager cet article', title: 'Partager cet article', close: 'Fermer', copy: 'Copier le lien', copied: 'Lien copié', more: 'Plus d’options', ig: 'Story Instagram', email: 'E-mail',
          igTitle: 'Story Instagram', igHelp: 'Instagram n’accepte pas de lien depuis un site web : voici donc une image de cet article. Publiez-la en Story, puis ajoutez le sticker Lien et collez l’adresse (à copier ci-dessous).',
          save: 'Enregistrer l’image', send: 'Partager l’image', back: 'Retour', tag: 'Field Notes', read: 'Lire l’article', making: 'Création de l’image…', mail: 'Je pense que cet article va vous plaire' },
    es: { share: 'Compartir este artículo', title: 'Compartir este artículo', close: 'Cerrar', copy: 'Copiar enlace', copied: 'Enlace copiado', more: 'Más opciones', ig: 'Historia de Instagram', email: 'Correo',
          igTitle: 'Historia de Instagram', igHelp: 'Instagram no acepta un enlace desde una web, así que aquí tienes una imagen de este artículo. Publícala en tu Historia, añade la pegatina de Enlace y pega la dirección (cópiala abajo).',
          save: 'Guardar imagen', send: 'Compartir imagen', back: 'Volver', tag: 'Field Notes', read: 'Leer el artículo', making: 'Creando tu imagen…', mail: 'Creo que te gustará este artículo' }
  };
  var lang = (document.documentElement.lang || 'en').slice(0, 2); var T = L[lang] || L.en;

  function meta(p) { var m = document.querySelector('meta[property="' + p + '"]'); return m ? m.content : ''; }
  var url = (document.querySelector('link[rel=canonical]') || {}).href || meta('og:url') || location.href.split('#')[0];
  var title = meta('og:title').replace(/\s+[—-]\s+Kabani Safaris$/, '') || document.title;
  var text = meta('og:description');
  var ic = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var icons = {
    share: ic('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>'),
    link: ic('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
    wa: ic('<path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 18.7z"/><path d="M9 9.5c.3 2.3 2.2 4.2 4.5 4.5l1.2-1.2-1.8-1-.8.6c-.8-.4-1.5-1.1-1.9-1.9l.6-.8-1-1.8z"/>'),
    fb: ic('<path d="M14 8h2.5V4.5H14c-2 0-3.5 1.5-3.5 3.5v2H8V13.5h2.5V20H14v-6.5h2.5L17 10h-3V8.3c0-.2.1-.3.3-.3z"/>'),
    li: ic('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 11v5M8 8v.01M12 16v-5M12 13c0-1.5 1-2 2-2s2 .6 2 2v3"/>'),
    x: ic('<path d="M5 5l14 14M19 5L5 19"/>'),
    mail: ic('<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="M4 8l8 6 8-6"/>'),
    ig: ic('<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6"/>'),
    more: ic('<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>'),
    close: ic('<path d="M6 6l12 12M18 6L6 18"/>')
  };
  btns.forEach(function (b) { b.innerHTML = icons.share + '<span>' + T.share + '</span>'; });

  var eu = encodeURIComponent(url), et = encodeURIComponent(title);
  var nets = [
    ['wa', 'WhatsApp', 'https://wa.me/?text=' + et + '%20' + eu],
    ['fb', 'Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + eu],
    ['li', 'LinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + eu],
    ['x', 'X', 'https://twitter.com/intent/tweet?url=' + eu + '&text=' + et],
    ['mail', T.email, 'mailto:?subject=' + et + '&body=' + encodeURIComponent(T.mail + '\n\n' + title + '\n' + url)]
  ];

  var dlg = document.createElement('dialog'); dlg.className = 'share-dlg'; dlg.setAttribute('aria-labelledby', 'share-h');
  var canNative = !!navigator.share;
  dlg.innerHTML =
    '<div class="share-pane" data-pane="menu"><div class="share-top"><h2 id="share-h">' + T.title + '</h2><button class="share-x" type="button" aria-label="' + T.close + '">' + icons.close + '</button></div>' +
    '<p class="share-t">' + title.replace(/</g, '&lt;') + '</p>' +
    '<div class="share-grid">' +
      '<button type="button" class="share-opt" data-act="copy">' + icons.link + '<span>' + T.copy + '</span></button>' +
      nets.map(function (n) { return '<a class="share-opt" target="_blank" rel="noopener noreferrer" href="' + n[2] + '">' + icons[n[0]] + '<span>' + n[1] + '</span></a>'; }).join('') +
      '<button type="button" class="share-opt" data-act="ig">' + icons.ig + '<span>' + T.ig + '</span></button>' +
      (canNative ? '<button type="button" class="share-opt" data-act="native">' + icons.more + '<span>' + T.more + '</span></button>' : '') +
    '</div></div>' +
    '<div class="share-pane" data-pane="ig" hidden><div class="share-top"><h2>' + T.igTitle + '</h2><button class="share-x" type="button" aria-label="' + T.close + '">' + icons.close + '</button></div>' +
    '<p class="share-help">' + T.igHelp + '</p>' +
    '<div class="share-card"><p class="share-making">' + T.making + '</p><img alt="" hidden /></div>' +
    '<div class="share-acts"><button type="button" class="btn" data-act="igsend" hidden>' + T.send + '</button><a class="btn" data-act="igsave" download="kabani-safaris-field-notes.png" hidden>' + T.save + '</a>' +
    '<button type="button" class="btn bone" data-act="copy">' + T.copy + '</button><button type="button" class="btn quiet" data-act="back">' + T.back + '</button></div></div>' +
    '<p class="share-live" role="status" aria-live="polite"></p>';
  document.body.appendChild(dlg);

  var live = dlg.querySelector('.share-live');
  function say(msg) { live.textContent = msg; setTimeout(function () { if (live.textContent === msg) live.textContent = ''; }, 2200); }
  function pane(n) { dlg.querySelectorAll('.share-pane').forEach(function (p) { p.hidden = p.dataset.pane !== n; }); }
  function copy() {
    var done = function () { say(T.copied); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, fallback); else fallback();
    function fallback() { var t = document.createElement('textarea'); t.value = url; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) {} t.remove(); }
  }

  // ---- Instagram story picture (1080 x 1920), drawn in the browser from the article's own photo ----
  var igBlob = null, igUrl = '';
  function wrap(ctx, str, maxW) {
    var words = str.split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur); return lines;
  }
  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function makeCard() {
    if (igBlob) return Promise.resolve();
    var img = document.querySelector('figure.hero img'); if (!img) return Promise.reject();
    var heading = (document.querySelector('h1') || {}).textContent || title;
    return Promise.all([document.fonts.load('64px "Dela Gothic One"'), document.fonts.load('600 40px "Red Hat Text"'), new Promise(function (res, rej) {
      var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = img.currentSrc || img.src; })])
    .then(function (r) {
      var p = r[2], W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
      x.fillStyle = '#17110b'; x.fillRect(0, 0, W, H);
      var ph = 1260, s = Math.max(W / p.naturalWidth, ph / p.naturalHeight), dw = p.naturalWidth * s, dh = p.naturalHeight * s;
      x.drawImage(p, (W - dw) / 2, (ph - dh) / 2, dw, dh);
      var g = x.createLinearGradient(0, ph - 520, 0, ph + 40); g.addColorStop(0, 'rgba(23,17,11,0)'); g.addColorStop(1, '#17110b'); x.fillStyle = g; x.fillRect(0, ph - 520, W, 560);
      x.fillStyle = '#ffb520'; rr(x, 72, 96, 330, 72, 36); x.fill();
      x.fillStyle = '#17110b'; x.font = '600 36px "Red Hat Text", sans-serif'; x.textBaseline = 'middle'; x.fillText(T.tag, 72 + 40, 96 + 37);
      x.fillStyle = '#f3ead9'; x.textBaseline = 'alphabetic'; var size = 84, lines;
      for (; size >= 52; size -= 4) { x.font = '400 ' + size + 'px "Dela Gothic One", "Arial Black", sans-serif'; lines = wrap(x, heading.trim(), W - 144); if (lines.length <= 3) break; }
      var y = 1330; lines.forEach(function (l) { x.fillText(l, 72, y); y += size * 1.18; });
      x.fillStyle = '#ffb520'; rr(x, 72, 1690, 420, 96, 48); x.fill();
      x.fillStyle = '#17110b'; x.font = '600 40px "Red Hat Text", sans-serif'; x.textBaseline = 'middle'; x.fillText(T.read, 72 + 44, 1690 + 50);
      x.fillStyle = 'rgba(243,234,217,.8)'; x.font = '500 38px "Red Hat Text", sans-serif'; x.fillText('kabanisafaris.com', 72 + 420 + 40, 1690 + 50);
      return new Promise(function (res) { c.toBlob(function (b) { igBlob = b; igUrl = URL.createObjectURL(b); res(); }, 'image/png'); });
    });
  }
  function showIg() {
    pane('ig');
    var im = dlg.querySelector('.share-card img'), mk = dlg.querySelector('.share-making'), save = dlg.querySelector('[data-act=igsave]'), send = dlg.querySelector('[data-act=igsend]');
    makeCard().then(function () {
      im.src = igUrl; im.hidden = false; mk.hidden = true; save.href = igUrl; save.hidden = false;
      var f = new File([igBlob], 'kabani-safaris-field-notes.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) { send.hidden = false; send.onclick = function () { navigator.share({ files: [f] }).catch(function () {}); }; save.hidden = true; }
    }, function () { mk.textContent = '…'; });
  }

  dlg.addEventListener('click', function (e) {
    if (e.target === dlg) return dlg.close();
    var t = e.target.closest('[data-act], .share-x'); if (!t) return;
    if (t.classList.contains('share-x')) return dlg.close();
    var a = t.dataset.act;
    if (a === 'copy') copy();
    else if (a === 'ig') showIg();
    else if (a === 'back') pane('menu');
    else if (a === 'native') navigator.share({ title: title, text: text, url: url }).catch(function () {});
  });
  var opener = null;
  btns.forEach(function (b) { b.addEventListener('click', function () { opener = b; pane('menu'); dlg.showModal(); }); });
  dlg.addEventListener('close', function () { if (opener) opener.focus(); });
})();
