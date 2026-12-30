/* Admin > Database > "Animal checklist" card.
   Lists every animal Kabani knows (animals/status.json, built by tools/animal-status.py from the animal-images folders) next to its row in the
   animal_checklist table, so Rafael can see at a glance which animals have a photo on the card, which have photos waiting, and which have none.
   For an animal that is in the table he can switch it on for clients, set how easy it is to see, the countries and the parks, and save.
   Saves by itself (one animal at a time); it does not use the page's "Save changes" bar. */
(function () {
  var host = document.getElementById('animals-admin'); if (!host) return;
  var ALLC = ['Rwanda', 'Uganda', 'Kenya', 'Tanzania', 'Burundi', 'DR Congo', 'Ethiopia', 'Mozambique', 'Malawi', 'Zambia', 'Zimbabwe', 'Botswana', 'Namibia', 'South Africa'];
  var RARE = ['', 'Common', 'Uncommon', 'Lucky find'];
  var ICON = { cats: 'spot', big: 'elephant', grazers: 'antelope', hunters: 'dog', primates: 'monkey', small: 'spot', water: 'hippo', birds: 'bird', coast: 'spot', other: 'spot' };
  var ROWS = {}, LIST = [], PARKS = [], REMOVED = [], error = '', ready = false, LOGID = 'removed-animal-photos';
  var st = { open: false, filter: 'all', q: '', item: {}, msg: {}, logmsg: '' };

  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function wired(a) { var r = ROWS[a.id]; return r && Array.isArray(r.photos) ? r.photos : []; }
  function state(a) { return wired(a).length ? 'on' : (a.own || a.web) ? 'ready' : 'none'; }
  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  /* ---------- data ---------- */
  function start() {
    var info = window.wildlifeInfo ? window.wildlifeInfo() : { parks: [] }; PARKS = info.parks;
    Promise.all([
      fetch('animals/status.json?v=' + Date.now()).then(function (r) { return r.json(); }).catch(function () { return { animals: [] }; }),
      Promise.resolve(sb.from('animal_checklist').select('*').order('sort', { ascending: true })).then(function (r) { return r || {}; }, function (e) { return { error: e }; }),
      Promise.resolve(sb.from('admin_settings').select('id,data').eq('id', LOGID)).then(function (r) { return r || {}; }, function () { return {}; })
    ]).then(function (res) {
      REMOVED = res[2] && !res[2].error && res[2].data && res[2].data[0] && res[2].data[0].data && res[2].data[0].data.items || [];
      LIST = (res[0].animals || []).slice();
      if (res[1].error) error = 'The animal table is not in this database yet.'; else (res[1].data || []).forEach(function (r) { ROWS[r.id] = r; });
      var known = {}; LIST.forEach(function (a) { known[a.id] = 1; });
      Object.keys(ROWS).forEach(function (id) { if (!known[id]) { var r = ROWS[id]; LIST.push({ id: id, name: r.name, folder: r.group_folder || '', group: r.grp, grp: r.grp, own: 0, web: 0, webSrc: [] }); } });
      ready = true; paint();
    });
  }

  /* ---------- counts and filters ---------- */
  function filters() {
    var n = { all: LIST.length, use: 0, db: 0, nodb: 0, off: 0, none: 0 };
    LIST.forEach(function (a) { var r = ROWS[a.id]; if (r) { n.db++; if (r.in_use) n.use++; } else n.nodb++; if (state(a) !== 'on') n.off++; if (state(a) === 'none') n.none++; });
    return [['all', 'All animals', n.all], ['use', 'In use for clients', n.use], ['db', 'In the database', n.db], ['nodb', 'Not in the database yet', n.nodb], ['off', 'No photo on the card yet', n.off], ['none', 'No image anywhere', n.none]];
  }
  function pass(a) {
    var r = ROWS[a.id], f = st.filter;
    if (f === 'use' && !(r && r.in_use)) return false;
    if (f === 'db' && !r) return false;
    if (f === 'nodb' && r) return false;
    if (f === 'off' && state(a) === 'on') return false;
    if (f === 'none' && state(a) !== 'none') return false;
    if (st.q) { var q = norm(st.q); if (norm(a.name).indexOf(q) < 0 && norm(a.group).indexOf(q) < 0 && a.id.indexOf(q) < 0) return false; }
    return true;
  }

  /* ---------- rows ---------- */
  function thumb(a) {
    var p = wired(a)[0];
    return p ? '<img class="an-th" src="' + esc(p.file) + '" alt="" width="48" height="48" loading="lazy" decoding="async">' : '<span class="an-th an-th-empty" aria-hidden="true">' + esc(String(a.name).charAt(0)) + '</span>';
  }
  function chip(a) {
    var s = state(a);
    var r = ROWS[a.id]; return s === 'on' ? (r && r.in_use ? '<span class="chip ok">On the card</span>' : '<span class="chip soon">Photos linked, not in use</span>') : s === 'ready' ? '<span class="chip soon">Photos ready</span>' : '<span class="chip late">No image</span>';
  }
  function sub(a) {
    var r = ROWS[a.id], bits = [a.group];
    if (r) bits.push(r.in_use ? 'In use for clients' : 'Not in use yet'); else bits.push('Not in the database yet');
    return bits.join(' · ');
  }
  function sum(a) {
    var w = wired(a).length, bits = [];
    if (w) bits.push(plural(w, 'photo', 'photos') + ' linked');
    if (a.own) bits.push(plural(a.own, 'photo of yours', 'photos of yours') + ' in the folder');
    if (a.web) bits.push(plural(a.web, 'web photo', 'web photos') + ' in the folder');
    return bits.length ? bits.join(' · ') : 'No photo yet';
  }
  function item(a) {
    var open = !!st.item[a.id], pid = 'an-p-' + a.id;
    return '<li class="db-item an-item' + (open ? ' open' : '') + '" data-id="' + esc(a.id) + '"><div class="db-row"><button type="button" class="db-toggle" data-an-tog aria-expanded="' + open + '" aria-controls="' + esc(pid) + '"><span class="db-chev" aria-hidden="true"></span>' + thumb(a) +
      '<span class="db-name"><b>' + esc(a.name) + '</b><small>' + esc(sub(a)) + '</small><span class="db-sum">' + esc(sum(a)) + '</span></span></button><span class="db-chip">' + chip(a) + '</span></div>' +
      '<div class="db-panel" id="' + esc(pid) + '"' + (open ? '' : ' hidden') + '>' + (open ? panel(a) : '') + '</div></li>';
  }

  /* ---------- the open panel ---------- */
  function chips(name, label, list, on, attr) {
    return '<fieldset class="an-chips"><legend>' + label + '</legend>' + list.map(function (c) {
      return '<label class="an-chk"><input type="checkbox" ' + attr + '="' + esc(c[0]) + '"' + (on.indexOf(c[0]) >= 0 ? ' checked' : '') + '><span>' + esc(c[1]) + '</span></label>';
    }).join('') + '</fieldset>';
  }
  function panel(a) {
    var r = ROWS[a.id], w = wired(a);
    var facts = '<dl class="db-dl"><div><dt>Group</dt><dd>' + esc(a.group) + '</dd></div><div><dt>Your photos in the folder</dt><dd>' + (a.own ? a.own : 'None') + '</dd></div>' +
      '<div><dt>Web photos in the folder</dt><dd>' + (a.web ? a.web + (a.webSrc && a.webSrc.length ? ' (' + esc(a.webSrc.join(', ')) + '), colour preset applied' : '') : 'None') + '</dd></div>' +
      '<div><dt>Photos linked to this animal</dt><dd>' + (w.length ? w.length : 'None') + '</dd></div></dl>';
    var photos = w.length ? '<p class="hint an-order-hint">The first photo is the one on the card. Drag a photo to a new place, or use <b>Make first</b>. With the keyboard, press Alt and an arrow key on a photo.</p><div class="an-photos">' + w.map(function (p, k) { return '<figure class="an-fig' + (k === 0 ? ' first' : '') + '" draggable="true" data-k="' + k + '"><button type="button" class="an-ph" data-an-zoom="' + k + '" aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight" aria-label="' + esc('See photo ' + (k + 1) + ' of ' + w.length + ' larger: ' + a.name + (k === 0 ? '. This is the card photo.' : '') + '. Alt plus arrow keys move it.') + '"><img src="' + esc(p.file) + '"' + (p.fx != null ? ' style="object-position:' + Math.round(p.fx * 100) + '% ' + Math.round(p.fy * 100) + '%"' : '') +  ' alt="" width="96" height="96" loading="lazy" decoding="async" draggable="false"></button>' + (k === 0 ? '<span class="an-first">Card photo</span>' : '<button type="button" class="an-mk" data-an-first="' + k + '" aria-label="' + esc('Make photo ' + (k + 1) + ' the first photo of ' + a.name) + '">Make first</button>') + '<button type="button" class="an-del" data-an-del="' + k + '" aria-label="' + esc('Delete photo ' + (k + 1) + ' of ' + w.length + ' from ' + a.name) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button><figcaption>' + esc(p.country || (p.credit && p.credit !== 'Kabani Safaris' ? 'Web' : 'Any country')) + '</figcaption></figure>'; }).join('') + '</div>' : '';
    if (!r) {
      return facts + '<p class="hint">This animal is in your folders but the checklist does not know it yet. Add it, then give it its countries and parks and switch it on.</p>' +
        '<div class="row"><button type="button" class="btn green small" data-an-add>Add to the database</button></div><p class="an-msg" aria-live="polite">' + esc(st.msg[a.id] || '') + '</p>';
    }
    var cs = ALLC.slice(); (r.countries || []).forEach(function (c) { if (cs.indexOf(c) < 0) cs.push(c); });
    var rare = [1, 2, 3].map(function (n) { return '<option value="' + n + '"' + (+r.rarity === n ? ' selected' : '') + '>' + RARE[n] + '</option>'; }).join('');

    return facts + photos +
      '<div class="an-form"><label class="an-use"><input type="checkbox" data-an-use' + (r.in_use ? ' checked' : '') + '><span>Show this animal to clients</span></label>' +
      '<p class="hint an-use-hint">When this is ticked, every client whose trip visits one of the countries below sees this animal in their animal checklist, in the category <b>' + esc(a.group || 'of its folder') + '</b>. Untick it to hide the animal from all clients.</p>' +
      '<div class="field an-rare"><label for="an-r-' + esc(a.id) + '">How easy it is to see</label><select id="an-r-' + esc(a.id) + '" data-an-rare>' + rare + '</select></div>' +
      chips('co', 'Countries where it lives (clients visiting any of these see it)', cs.map(function (c) { return [c, c]; }), r.countries || [], 'data-an-co') +
      '<p class="hint">Tick every country where the animal lives. Parks are not needed: the animal appears in all parks of those countries. For a country with no park list yet (for example Namibia) clients get one list for the whole country.</p>' +
      '<div class="row"><button type="button" class="btn green small" data-an-save>Save this animal</button></div><p class="an-msg" aria-live="polite">' + esc(st.msg[a.id] || '') + '</p></div>';
  }

  /* ---------- paint ---------- */
  function counts() { var n = LIST.filter(pass).length; return n === LIST.length ? plural(n, 'animal', 'animals') : plural(n, 'animal', 'animals') + ' shown of ' + LIST.length; }
  function paint() {
    if (!ready) return;
    var fs = filters(), use = fs[1][2], head = LIST.length + ' animals · ' + use + ' in use';
    var shown = LIST.filter(pass);
    var tools = '<p class="hint" style="margin-top:14px">Every animal in your picture folders, with its photos. Open an animal to see its details. Animals in the database can be switched on for clients, with their countries and parks. Your own photos and the web photos are both filed in the animal folders, ready to go on the card.</p>' +
      '<div class="an-tools" role="group" aria-label="Show">' + fs.map(function (f) { return '<button type="button" class="an-f" data-an-f="' + f[0] + '" aria-pressed="' + (st.filter === f[0]) + '">' + esc(f[1]) + '<b>' + f[2] + '</b></button>'; }).join('') + '</div>' +
      '<div class="an-tools"><label class="an-sr" for="an-q">Search an animal</label><input id="an-q" class="an-q" type="search" data-an-q autocomplete="off" placeholder="Search an animal or a group" value="' + esc(st.q) + '"><span class="an-count" aria-live="polite">' + esc(counts()) + '</span></div>';
    var rem = REMOVED.length ? '<details class="an-removed"><summary>Deleted from the database, still in your folders (' + REMOVED.length + ')</summary><p class="hint">These photos no longer show on any card. Their files are still in your animal-images folders. Copy this list and send it to Claude, who deletes them from the folders too. Then clear the list.</p>' +
      '<ul>' + REMOVED.map(function (x) { return '<li><b>' + esc(x.name || x.animal) + '</b> · ' + esc(x.src || x.file) + '</li>'; }).join('') + '</ul>' +
      '<div class="row"><button type="button" class="btn small ghost" data-an-copy>Copy the list</button><button type="button" class="btn small ghost" data-an-clearlog>Clear the list</button></div><p class="an-msg" aria-live="polite">' + esc(st.logmsg || '') + '</p></details>' : '';
    var body = error ? '<p class="empty-note">' + esc(error) + '</p>' : tools + rem + (shown.length ? '<ul class="an-list">' + shown.map(item).join('') + '</ul>' : '<p class="empty-note">No animal matches. Try another filter.</p>');
    host.innerHTML = '<section class="card db-sec" data-an><button type="button" class="db-sec-h" data-an-sec aria-expanded="' + st.open + '" aria-controls="an-body"><span class="db-chev" aria-hidden="true"></span><span class="db-title">Animal checklist</span><span class="db-count">' + esc(head) + '</span></button>' +
      '<div class="db-sec-b" id="an-body"' + (st.open ? '' : ' hidden') + '>' + (st.open ? body : '') + '</div></section>';
  }
  function repaintKeep(focusSel) {
    var y = window.scrollY, q = host.querySelector('[data-an-q]'), caret = q && document.activeElement === q ? q.selectionStart : null;
    paint(); window.scrollTo(0, y);
    var f = focusSel && host.querySelector(focusSel); if (f) { if (f.hasAttribute('data-an-tog')) { f.classList.add('an-quiet'); f.addEventListener('blur', function () { f.classList.remove('an-quiet'); }, { once: true }); } f.focus(); if (caret != null && f.setSelectionRange) try { f.setSelectionRange(caret, caret); } catch (e) {} }
  }

  /* ---------- delete a photo (always asks first) ---------- */
  var dlg = null, dlgDone = null;
  function ask(o, done) {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'an-dlg'; dlg.setAttribute('aria-labelledby', 'an-dlg-t');
      dlg.innerHTML = '<div class="an-dlg-img"></div><h3 id="an-dlg-t"></h3><p class="an-dlg-p"></p><div class="an-dlg-b"><button type="button" class="btn ghost" data-dlg="no">Cancel</button><button type="button" class="btn an-danger" data-dlg="yes"></button></div><p class="an-dlg-k">Press Enter to confirm, Esc to cancel.</p>';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', function (e) {
        var b = e.target.closest('[data-dlg]'); if (!b) { if (e.target === dlg) dlg.close('no'); return; }
        var yes = b.getAttribute('data-dlg') === 'yes'; var cb = dlgDone; dlgDone = null; dlg.close(yes ? 'yes' : 'no'); if (yes && cb) cb();
      });
      dlg.addEventListener('close', function () { dlgDone = null; if (dlg._opener && document.contains(dlg._opener)) dlg._opener.focus(); });
    }
    dlg.querySelector('#an-dlg-t').textContent = o.title; dlg.querySelector('.an-dlg-p').innerHTML = o.text;
    dlg.querySelector('.an-dlg-img').innerHTML = o.img ? '<img src="' + esc(o.img) + '" alt="">' : '';
    dlg.querySelector('[data-dlg=yes]').textContent = o.yes; dlgDone = done; dlg._opener = o.opener; dlg.showModal(); dlg.querySelector('[data-dlg=yes]').focus();   // Enter confirms, Esc cancels
  }
  function logRemoved(a, p) {
    var item = { animal: a.id, name: a.name, file: p.file, big: p.big || null, src: p.src || null, country: p.country || '', credit: p.credit || '', at: new Date().toISOString() };
    return Promise.resolve(sb.from('admin_settings').select('id,data').eq('id', LOGID)).then(function (r) {
      if (r && r.error) throw r.error;
      var items = r && r.data && r.data[0] && r.data[0].data && r.data[0].data.items || []; items.push(item);
      return Promise.resolve(sb.from('admin_settings').upsert({ id: LOGID, data: { items: items } })).then(function (w) { if (w && w.error) throw w.error; REMOVED = items; });
    });
  }
  // put photo number `from` at place `to` (0 = the first, which is the photo on the card) and save the new order
  function movePhoto(a, from, to, focusNew) {
    var cur = wired(a).slice(); if (from === to || from < 0 || from >= cur.length || to < 0 || to >= cur.length) return;
    var it = cur.splice(from, 1)[0]; cur.splice(to, 0, it);
    Promise.resolve(sb.from('animal_checklist').update({ photos: cur }).eq('id', a.id)).then(function (r) {
      if (r && r.error) { st.msg[a.id] = 'Could not save the new order: ' + (r.error.message || 'try again.'); }
      else { ROWS[a.id].photos = cur; st.msg[a.id] = to === 0 ? 'This is now the first photo, the one on the card.' : 'New order saved.'; if (typeof toast === 'function') toast(to === 0 ? 'First photo changed for ' + a.name + '.' : 'Photo order saved.'); }
      repaintKeep(focusNew ? '.an-item[data-id="' + a.id + '"] [data-an-zoom="' + to + '"]' : null);
    });
  }
  function deletePhoto(a, k, opener) {
    var list = wired(a).slice(), p = list[k]; if (!p) return;
    ask({ title: 'Delete this photo?', img: p.file, opener: opener, yes: 'Delete photo',
      text: 'It will be removed from <b>' + esc(a.name) + '</b> in the database, so it no longer shows on its card.' + (p.credit && p.credit !== 'Kabani Safaris' ? ' (Web photo: ' + esc(p.credit.split(',')[0]) + '.)' : '') + ' The file stays in your folder until it is deleted there too; it goes on the list below.' }, function () {
      var cur = wired(a).slice(), at = -1; cur.forEach(function (x, i) { if (x.file === p.file) at = i; }); if (at < 0) return;
      cur.splice(at, 1);
      Promise.resolve(sb.from('animal_checklist').update({ photos: cur }).eq('id', a.id)).then(function (r) {
        if (r && r.error) { st.msg[a.id] = 'Could not delete the photo: ' + (r.error.message || 'try again.'); repaintKeep('.an-item[data-id="' + a.id + '"] [data-an-tog]'); return; }
        ROWS[a.id].photos = cur;
        logRemoved(a, p).then(function () { st.msg[a.id] = 'Photo deleted.'; }, function () { st.msg[a.id] = 'Photo deleted, but it could not be added to the list of files to remove from your folders.'; }).then(function () {
          if (typeof toast === 'function') toast('Photo deleted from ' + a.name + '.');
          repaintKeep('.an-item[data-id="' + a.id + '"] [data-an-tog]');
        });
      });
    });
  }

  /* ---------- events ---------- */
  function byId(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return null; }
  host.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-an-sec]'))) { st.open = !st.open; repaintKeep('[data-an-sec]'); return; }
    if ((t = e.target.closest('[data-an-f]'))) { st.filter = t.getAttribute('data-an-f'); repaintKeep('[data-an-f="' + st.filter + '"]'); return; }
    if ((t = e.target.closest('[data-an-del]'))) { var da = byId(t.closest('.an-item').getAttribute('data-id')); if (da) deletePhoto(da, +t.getAttribute('data-an-del'), t); return; }
    if (e.target.closest('[data-an-copy]')) {
      var txt = REMOVED.map(function (x) { return (x.name || x.animal) + ' | ' + (x.src || x.file); }).join('\n');
      var ok = function () { st.logmsg = 'List copied.'; repaintKeep('[data-an-copy]'); }, no = function () { st.logmsg = 'Could not copy. Select the list and copy it by hand.'; repaintKeep('[data-an-copy]'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, no); else no(); return;
    }
    if ((t = e.target.closest('[data-an-clearlog]'))) {
      ask({ title: 'Clear the list?', opener: t, yes: 'Clear the list', text: 'Only do this once the files are deleted from your folders. The photos are not affected.' }, function () {
        Promise.resolve(sb.from('admin_settings').upsert({ id: LOGID, data: { items: [] } })).then(function (w) { if (w && w.error) { st.logmsg = 'Could not clear the list.'; } else { REMOVED = []; st.logmsg = ''; } repaintKeep('[data-an-sec]'); });
      }); return;
    }
    if ((t = e.target.closest('[data-an-zoom]'))) { var za = byId(t.closest('.an-item').getAttribute('data-id')); if (za && window.photoViewer) window.photoViewer.open(wired(za), +t.getAttribute('data-an-zoom'), za.name, t); return; }
    if ((t = e.target.closest('[data-an-tog]'))) { var id = t.closest('.an-item').getAttribute('data-id'); st.item[id] = !st.item[id]; repaintKeep('.an-item[data-id="' + id + '"] [data-an-tog]'); return; }
    var li = e.target.closest('.an-item'); if (!li) return; var aid = li.getAttribute('data-id'), a = byId(aid); if (!a) return;
    if (e.target.closest('[data-an-add]')) {
      var row = { id: a.id, name: a.name, grp: a.grp || 'other', group_folder: a.folder || null, rarity: 1, icon: ICON[a.grp] || 'spot', countries: [], parks: [], photos: [], in_use: false, sort: 1000 + LIST.indexOf(a) };
      Promise.resolve(sb.from('animal_checklist').insert(row)).then(function (r) {
        if (r && r.error) { st.msg[aid] = 'Could not add it: ' + (r.error.message || 'try again.'); } else { ROWS[aid] = row; st.msg[aid] = 'Added. Now choose its countries and parks.'; }
        repaintKeep('.an-item[data-id="' + aid + '"] [data-an-tog]');
      });
      return;
    }
    if (e.target.closest('[data-an-save]')) {
      var p = li.querySelector('.db-panel');
      var vals = function (attr) { return [].map.call(p.querySelectorAll('[' + attr + ']:checked'), function (i) { return i.getAttribute(attr); }); };
      var upd = { in_use: p.querySelector('[data-an-use]').checked, rarity: +p.querySelector('[data-an-rare]').value, countries: vals('data-an-co') };
      Promise.resolve(sb.from('animal_checklist').update(upd).eq('id', aid)).then(function (r) {
        if (r && r.error) { st.msg[aid] = 'Could not save: ' + (r.error.message || 'try again.'); } else {
          Object.assign(ROWS[aid], upd);
          st.msg[aid] = upd.in_use && !upd.countries.length ? 'Saved, but no country is ticked, so no client will see it yet.' : 'Saved.';
          if (typeof toast === 'function') toast('Saved ' + a.name + '.');
        }
        repaintKeep('.an-item[data-id="' + aid + '"] [data-an-save]');
      });
    }
  });
  host.addEventListener('input', function (e) { if (e.target.matches('[data-an-q]')) { st.q = e.target.value; repaintKeep('[data-an-q]'); } });
  host.addEventListener('change', function (e) {
  });

  // "Make first" button
  host.addEventListener('click', function (e) {
    var b = e.target.closest('[data-an-first]'); if (!b) return;
    var a = byId(b.closest('.an-item').getAttribute('data-id')); if (a) movePhoto(a, +b.getAttribute('data-an-first'), 0, false);
  });
  // keyboard: Alt + arrow on a photo moves it one place
  host.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('[data-an-zoom]'); if (!b || !e.altKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault(); var a = byId(b.closest('.an-item').getAttribute('data-id')), k = +b.getAttribute('data-an-zoom'); if (a) movePhoto(a, k, k + (e.key === 'ArrowLeft' ? -1 : 1), true);
  });
  // drag and drop (mouse): drop a photo on another one to put it in that place
  var dragFrom = null, dragAnimal = null;
  function clearOver() { [].forEach.call(host.querySelectorAll('.an-over,.an-dragging'), function (f) { f.classList.remove('an-over', 'an-dragging'); }); }
  host.addEventListener('dragstart', function (e) {
    var f = e.target.closest && e.target.closest('.an-fig'); if (!f) return;
    dragFrom = +f.getAttribute('data-k'); dragAnimal = f.closest('.an-item').getAttribute('data-id'); f.classList.add('an-dragging');
    e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', 'photo'); } catch (x) {}
  });
  host.addEventListener('dragover', function (e) {
    var f = e.target.closest && e.target.closest('.an-fig'); if (!f || dragFrom == null || f.closest('.an-item').getAttribute('data-id') !== dragAnimal) return;
    e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (!f.classList.contains('an-over')) { clearOver(); f.classList.add('an-over'); }
  });
  host.addEventListener('drop', function (e) {
    var f = e.target.closest && e.target.closest('.an-fig'); if (!f || dragFrom == null || f.closest('.an-item').getAttribute('data-id') !== dragAnimal) return;
    e.preventDefault(); var to = +f.getAttribute('data-k'), from = dragFrom, a = byId(dragAnimal); clearOver(); dragFrom = null; if (a) movePhoto(a, from, to, false);
  });
  host.addEventListener('dragend', function () { clearOver(); dragFrom = null; });

  window.AnimalsAdmin = { start: start };
})();
