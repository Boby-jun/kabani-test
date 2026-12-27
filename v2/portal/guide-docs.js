/* Guide agreements. Kabani Safaris shares a file, the guide downloads it, signs it and uploads the signed copy.
   Kabani Safaris reads the returned copy in a pop-up and approves it; both versions stay on file.
   Files sit in a private bucket ('guide-docs') and the database decides who may see or add what
   (supabase/guide-documents.sql). Used by guides.html (admin) and guide.html (the guide). */
var GuideDocs = (function () {
  var BUCKET = 'guide-docs', MAX_MB = 10;
  var TYPES = { pdf: 'application/pdf', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', doc: 'application/msword', jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', heic: 'image/heic' };
  var ACCEPT = Object.keys(TYPES).map(function (x) { return '.' + x; }).join(',');
  var docs = [], A = null;   /* A: the hooks the Database page gives us */

  /* ---------- small helpers ---------- */
  function ext(name) { var m = /\.([a-z0-9]+)$/i.exec(name || ''); return m ? m[1].toLowerCase() : ''; }
  function problem(file) {
    if (!TYPES[ext(file.name)]) return file.name + ': use a PDF, a Word file or a photo (JPG, PNG, HEIC).';
    if (!file.size) return file.name + ': the file is empty.';
    if (file.size > MAX_MB * 1024 * 1024) return file.name + ': the file is bigger than ' + MAX_MB + ' MB.';
    return '';
  }
  /* storage keys must be plain characters; the original name is kept in the database for display */
  function safeName(name) {
    var x = ext(name), base = name.slice(0, name.length - x.length - 1).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
    return (base || 'file') + '.' + x;
  }
  function newId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, function () { return (Math.random() * 16 | 0).toString(16); });
  }
  function day(iso) { return iso ? fmt(new Date(iso), { day: 'numeric', month: 'long', year: 'numeric' }) : ''; }
  function stamp(iso) { return iso ? day(iso) + ', ' + new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : ''; }
  function of(d, kind) { return d.files.filter(function (f) { return f.kind === kind; }); }
  /* the newest file Kabani Safaris attached for the guide to read and sign (null if none) */
  function attachedFile(d) { var o = of(d, 'original'); return o.length ? o[o.length - 1] : null; }
  /* one small line: is a document attached, and when was it last uploaded */
  function statusLine(d) {
    var o = d ? attachedFile(d) : null;
    return '<p class="gd-status' + (o ? ' on' : '') + '">' + (o ? 'Document attached · last uploaded ' + esc(stamp(o.uploaded_at)) : 'No document attached') + '</p>';
  }
  function findDoc(id) { return docs.filter(function (d) { return d.id === id; })[0]; }
  function findFile(id) { var out = null; docs.forEach(function (d) { d.files.forEach(function (f) { if (String(f.id) === id) out = f; }); }); return out; }

  function picture(f) { return /^(jpg|jpeg|png|heic)$/.test(ext(f.name)); }
  function viewable(f) { return ext(f.name) === 'pdf' || picture(f); }
  /* returned copies still to be checked: signed uploads newer than the last one approved */
  function pending(d) {
    var signed = of(d, 'signed'), ok = signed.filter(function (f) { return f.approved_at; }), last = ok.length ? String(ok[ok.length - 1].uploaded_at) : '';
    return signed.filter(function (f) { return !f.approved_at && String(f.uploaded_at) > last; });
  }

  /* ---------- data ---------- */
  function load() {
    return Promise.all([
      sb.from('guide_documents').select('*'),
      sb.from('guide_document_files').select('id,document_id,kind,path,name,uploaded_by,uploaded_at,approved_at')
    ]).then(function (rs) {
      if (rs[0].error || rs[1].error) throw (rs[0].error || rs[1].error);
      docs = (rs[0].data || []).map(function (d) {
        d.files = (rs[1].data || []).filter(function (f) { return f.document_id === d.id; }).sort(function (a, b) { return String(a.uploaded_at).localeCompare(String(b.uploaded_at)); });
        return d;
      }).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    });
  }
  function addOne(docId, kind, file) {
    var path = docId + '/' + kind + '/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + '-' + safeName(file.name);
    return sb.storage.from(BUCKET).upload(path, file, { contentType: TYPES[ext(file.name)], upsert: false }).then(function (r) {
      if (r.error) throw r.error;
      return sb.from('guide_document_files').insert({ document_id: docId, kind: kind, path: path, name: file.name }).then(function (r2) { if (r2.error) throw r2.error; });
    });
  }
  function addAll(docId, kind, files) { return files.reduce(function (p, f) { return p.then(function () { return addOne(docId, kind, f); }); }, Promise.resolve()); }
  function download(file) {
    if (!file) return;
    sb.storage.from(BUCKET).createSignedUrl(file.path, 300, { download: file.name }).then(function (r) {
      var url = r.data && r.data.signedUrl;
      if (!url) { toast('Could not open the file. Please try again.'); return; }
      var a = document.createElement('a'); a.href = url; a.download = file.name; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
    });
  }
  /* checks the chosen files, uploads them, then calls done() with the list already reloaded */
  function takeFiles(input, msg, docId, kind, done) {
    var files = [].slice.call(input.files), bad = files.map(problem).filter(Boolean)[0];
    if (!files.length) return;
    if (bad) { msg.textContent = bad; input.value = ''; return; }
    msg.textContent = 'Uploading…'; input.disabled = true;
    addAll(docId, kind, files).then(load).then(done).catch(function (e) {
      console.error(e); msg.textContent = 'Could not upload. Check your connection and try again.'; input.disabled = false; input.value = '';
    });
  }
  function fileRow(f, sub, view) {
    var verb = view && viewable(f) ? 'View' : 'Download';
    return '<li><span><b>' + esc(f.name) + '</b><small>' + esc(sub) + '</small></span><button type="button" class="btn ghost small" data-gdx-' + (verb === 'View' ? 'view' : 'get') + '="' + esc(f.id) + '" aria-label="' + verb + ' ' + esc(f.name) + '">' + verb + '</button></li>';
  }
  function picker(label, cls, attrs) {
    return '<label class="btn small gd-pick ' + cls + '">' + esc(label) + '<input type="file" multiple accept="' + ACCEPT + '" ' + attrs + '></label>';
  }

  /* ---------- the guide's view ---------- */
  function guideCard(d, me) {
    var latest = {}; of(d, 'original').forEach(function (f) { latest[ext(f.name)] = f; });   /* a newer version replaces the older one of the same type */
    var originals = Object.keys(latest).sort(function (a) { return a === 'pdf' ? -1 : 1; }).map(function (x) { return latest[x]; });
    var signed = of(d, 'signed'), last = signed[signed.length - 1];
    var none = !originals.length && !signed.length;
    var get = '<div class="row">' + originals.map(function (f, i) {
      var x = ext(f.name), label = x === 'pdf' ? 'Download PDF' : (x === 'docx' || x === 'doc') ? 'Download Word version' : 'Download';
      return '<button type="button" class="btn small' + (i || last ? ' ghost' : '') + '" data-gdx-get="' + esc(f.id) + '">' + icon('doc') + label + '</button>';
    }).join('') + '</div>';
    var rows = signed.slice().reverse().map(function (f) { return fileRow(f, (f.uploaded_by === me ? 'Sent by you' : 'Added by Kabani Safaris') + ' · ' + stamp(f.uploaded_at)); }).join('');
    var send = picker(last ? 'Upload a new version' : 'Choose the signed file', last ? 'ghost' : 'green', 'data-gdx-signed="' + esc(d.id) + '"') + '<span class="gd-msg" role="status"></span>';
    return '<div class="card gd-card"><div class="gd-head"><h3>' + esc(d.title) + '</h3><span class="chip ' + (last ? 'ok">Signed copy received' : none ? 'wait">No document yet' : 'wait">Waiting for your signature') + '</span></div>' + statusLine(d) +
      (none ? '<p class="gd-done">Kabani Safaris has not attached the agreement yet. It will appear here, and we will let you know by email.</p>'
      : last
        ? '<p class="gd-done">We received your signed copy on ' + esc(day(last.uploaded_at)) + '.</p><ul class="gd-files">' + rows + '</ul>' + get + '<div class="gd-again">' + send + '</div>'
        : '<ol class="gd-steps"><li><b>Download the agreement</b>' + get + '</li>' +
          '<li><b>Read it and sign it</b><span>Print it and sign by hand, or sign on your phone or computer. If you need to fill in or change something, use the Word version and tell us what you changed.</span></li>' +
          '<li><b>Upload the signed copy</b><span>PDF, Word or clear photos of every page, up to ' + MAX_MB + ' MB each.</span>' + send + '</li></ol>') +
      '</div>';
  }
  /* el: where to draw. opts.guideId limits the list (admin preview); a real guide is limited by the database. */
  function mountGuide(el, opts) {
    var mine = function () { return opts.guideId ? docs.filter(function (d) { return d.guide_id === opts.guideId; }) : docs; };
    function paint() {
      var list = mine();
      el.innerHTML = list.length
        ? '<section id="agreement"><div class="sec-head"><h2>Your agreement</h2><p class="lede">Download it, sign it, then upload the signed copy here. Only you and Kabani Safaris can see it.</p></div>' + list.map(function (d) { return guideCard(d, opts.me); }).join('') + '</section>'
        : (opts.empty || '');
      if (opts.onPaint) opts.onPaint(list.length);
    }
    el.addEventListener('click', function (e) { var b = e.target.closest('[data-gdx-get]'); if (b) download(findFile(b.getAttribute('data-gdx-get'))); });
    el.addEventListener('change', function (e) {
      var input = e.target.closest('[data-gdx-signed]'); if (!input) return;
      takeFiles(input, input.closest('.gd-card').querySelector('.gd-msg'), input.getAttribute('data-gdx-signed'), 'signed', function () { paint(); toast('Signed copy received. Thank you.'); });
    });
    return load().then(paint).catch(function (e) { console.error(e); });   /* not set up in this database: show nothing */
  }

  /* ---------- the pop-up: look at a file, and approve a returned copy ---------- */
  var V = null, turn = 0, links = [];   /* the dialog, which opening this is, and the file copies held in memory */
  /* a copy held in the browser, so it can be shown on the page instead of being downloaded */
  function copyOf(f) {
    return sb.storage.from(BUCKET).createSignedUrl(f.path, 300).then(function (r) {
      var url = r.data && r.data.signedUrl; if (!url) throw new Error('no link for ' + f.path);
      return fetch(url);
    }).then(function (res) { if (!res.ok) throw new Error('HTTP ' + res.status); return res.blob(); })
      .then(function (b) { var u = URL.createObjectURL(new Blob([b], { type: TYPES[ext(f.name)] })); links.push(u); return u; });
  }
  function viewer() {
    if (V) return V;
    V = document.createElement('dialog'); V.className = 'dlg gd-view'; V.setAttribute('aria-labelledby', 'gdv-title');
    V.innerHTML = '<div class="gd-view-head"><div><h3 id="gdv-title"></h3><p></p></div><button type="button" class="btn ghost small" data-gdv="close">Close</button></div>' +
      '<div class="gd-view-body"></div>' +
      '<div class="gd-view-foot"><p class="gd-view-note" role="status"></p><button type="button" class="btn green" data-gdv="ok">Approve as signed copy</button></div>';
    document.body.appendChild(V);
    V.addEventListener('close', function () {
      turn++; links.forEach(function (u) { URL.revokeObjectURL(u); }); links = [];
      V.querySelector('.gd-view-body').innerHTML = ''; document.documentElement.classList.remove('gd-lock');
    });
    V.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.getAttribute('data-gdv') === 'close') V.close();
      else if (b.getAttribute('data-gdv') === 'ok') approve();
      else if (b.hasAttribute('data-gdx-get')) download(findFile(b.getAttribute('data-gdx-get')));
    });
    return V;
  }
  /* files: what to show. check: they are returned copies waiting for approval */
  function show(d, files, check) {
    var v = viewer(), g = A.get(d.guide_id), body = v.querySelector('.gd-view-body'), note = v.querySelector('.gd-view-note'), ok = v.querySelector('[data-gdv="ok"]');
    var mine = ++turn, newest = files[files.length - 1];
    v.setAttribute('data-doc', d.id);
    /* sent together with the newest upload: shown first and ticked; older attempts follow, unticked */
    var together = function (f) { return Date.parse(newest.uploaded_at) - Date.parse(f.uploaded_at) < 30 * 60000; };
    if (check) files = files.filter(together).concat(files.filter(function (f) { return !together(f); }));
    v.querySelector('h3').textContent = d.title;
    v.querySelector('.gd-view-head p').textContent = (g ? g.name : d.guide_email) + ' · ' +
      (check ? 'returned ' + stamp(newest.uploaded_at) : newest.kind !== 'signed' ? 'added to their portal' : newest.approved_at ? 'approved ' + day(newest.approved_at) : 'earlier upload, not used');
    body.innerHTML = files.map(function (f) {
      var tick = check && files.length > 1 ? '<label class="gd-tick"><input type="checkbox" data-gdv-file="' + esc(f.id) + '"' + (together(f) ? ' checked' : '') + '>Part of the signed copy</label>' : '';
      return '<div class="gd-page" data-file="' + esc(f.id) + '"><div class="gd-page-head"><b>' + esc(f.name) + '</b>' + tick +
        '<button type="button" class="btn ghost small" data-gdx-get="' + esc(f.id) + '" aria-label="Download ' + esc(f.name) + '">Download</button></div><div class="gd-sheet"><p>Opening…</p></div></div>';
    }).join('');
    note.textContent = check ? 'Read every page and check nothing was changed.' : '';
    ok.hidden = !check; ok.disabled = true;
    document.documentElement.classList.add('gd-lock');
    v.showModal(); v.querySelector('[data-gdv="close"]').focus(); body.scrollTop = 0;
    Promise.all(files.map(function (f) {
      var sheet = body.querySelector('[data-file="' + f.id + '"] .gd-sheet');
      if (!viewable(f)) { sheet.innerHTML = '<p>Word files cannot be shown here. Download it to read it.</p>'; return null; }
      return copyOf(f).then(function (url) {
        if (mine !== turn) return;   /* closed in the meantime */
        sheet.innerHTML = picture(f) ? '<img src="' + url + '" alt="' + esc(f.name) + '">' : '<iframe src="' + url + '#navpanes=0&view=FitH" title="' + esc(f.name) + '"></iframe><a href="' + url + '" target="_blank" rel="noopener">Open in a new tab</a>';
        var img = sheet.querySelector('img'); if (img) img.onerror = function () { sheet.innerHTML = '<p>This browser cannot show this photo. Download it to look.</p>'; };
      }).catch(function (e) { sheet.innerHTML = '<p>Could not open this file.</p>'; throw e; });
    })).then(function () { if (mine === turn && check) ok.disabled = false; })
      .catch(function (e) { console.error(e); if (mine === turn) note.textContent = 'Could not open the file. Close this and try again.'; });
  }
  function look(fileId) {
    var f = findFile(fileId), d = f && findDoc(f.document_id); if (!d) return;
    var waiting = pending(d);
    if (A.get(d.guide_id) && waiting.indexOf(f) >= 0) show(d, waiting, true); else show(d, [f], false);
  }
  function approve() {
    var d = findDoc(V.getAttribute('data-doc')), note = V.querySelector('.gd-view-note'), ok = V.querySelector('[data-gdv="ok"]');
    if (ok.hidden || !d || !pending(d).length) return;   /* only a returned copy that is still waiting can be approved */
    var ticks = [].slice.call(V.querySelectorAll('[data-gdv-file]'));
    var ids = ticks.length ? ticks.filter(function (t) { return t.checked; }).map(function (t) { return t.getAttribute('data-gdv-file'); }) : [V.querySelector('.gd-page').getAttribute('data-file')];
    if (!ids.length) { note.textContent = 'Tick the files that make up the signed copy.'; return; }
    if (A.isDirty(d.guide_id)) { note.textContent = 'Close this and save your changes first (button at the bottom of the page).'; return; }
    var files = ids.map(findFile), when = new Date().toISOString();
    ok.disabled = true; note.textContent = 'Saving…';
    files.reduce(function (p, f) {
      return p.then(function () { return sb.from('guide_document_files').update({ approved_at: when }).eq('id', f.id).then(function (r) { if (r.error) throw r.error; }); });
    }, Promise.resolve()).then(load).then(function () {
      V.close();
      A.setContract(d.guide_id, { status: 'signed', signed: files.map(function (f) { return String(f.uploaded_at); }).sort().pop().slice(0, 10) });
      toast('Approved. The signed copy is on file. Add an end date with Edit.');
    }).catch(function (e) { console.error(e); ok.disabled = false; note.textContent = 'Could not approve it. Check your connection and try again.'; });
  }

  /* ---------- the admin's view, inside a guide card of the Database page ---------- */
  function mail(g) { var e = String((g.contact || {}).email || '').trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : (g.id ? 'guide-' + String(g.id).toLowerCase() + '@guides.kabanisafaris.com' : ''); }
  function realMail(e) { return !!e && !/@guides\.kabanisafaris\.com$/.test(e); }
  function shownAs(e) { return /@guides\.kabanisafaris\.com$/.test(e) ? 'a card with no email yet' : e; }
  function toCheck(g) { return docs.some(function (d) { return d.guide_id === g.id && pending(d).length; }); }
  function adminDoc(d, g) {
    var signed = of(d, 'signed'), waiting = pending(d), email = g ? mail(g) : '';
    var chip = !signed.length ? '<span class="chip wait">Waiting for signature</span>' : waiting.length ? '<span class="chip soon">Signed copy to check</span>' : '<span class="chip ok">Signed copy on file</span>';
    var rows = d.files.slice().reverse().map(function (f) {
      var what = f.kind !== 'signed' ? 'Added to their portal · ' + f.uploaded_by + ' · ' + stamp(f.uploaded_at)
        : f.approved_at ? 'Signed copy · approved ' + day(f.approved_at)
        : (waiting.indexOf(f) >= 0 ? 'Returned, to check · ' : 'Earlier upload, not used · ') + stamp(f.uploaded_at);
      return fileRow(f, what, true);
    }).join('');
    return '<div class="gd-doc"><div class="gd-head"><b>' + esc(d.title) + '</b>' + chip + '</div>' +
      statusLine(d) + '<p class="hint">Shared with ' + esc(shownAs(d.guide_email)) + ' on ' + esc(day(d.created_at)) + '.' + (d.notified_at ? ' Emailed to them on ' + esc(day(d.notified_at)) + '.' : '') + '</p>' +
      (email && email !== d.guide_email ? '<p class="hint">This card now has ' + esc(shownAs(email)) + '. <button type="button" class="btn ghost small" data-gdx-email="' + esc(g.id) + '">Move their access to it</button></p>' : '') +
      '<ul class="gd-files">' + rows + '</ul>' +
      '<div class="row">' + (waiting.length && g ? '<button type="button" class="btn green small" data-gdx-review="' + esc(d.id) + '">Review signed copy</button>' : '') +
      (g ? picker('Add a new version to sign', 'ghost', 'data-gdx-add="original" data-doc="' + esc(d.id) + '"') + picker('File a signed copy', 'ghost', 'data-gdx-add="signed" data-doc="' + esc(d.id) + '"') : '') +
      (!signed.length && realMail(email || d.guide_email) ? '<button type="button" class="btn ghost small" data-gdx-notify="' + esc(d.id) + '">' + (d.notified_at ? 'Email the guide again' : 'Email the guide') + '</button>' : '') +
      (!signed.length ? '<button type="button" class="btn ghost small" data-gdx-del="' + esc(d.id) + '">Remove</button>' : '') +
      '</div><span class="gd-msg" role="status"></span></div>';
  }
  function shareForm(g, email, another) {
    var x = 'gd' + String(g.id).replace(/[^a-z0-9]/gi, '');
    var form = '<div class="gd-new"><div class="form-grid"><div class="field"><label for="' + x + 't">Title</label><input id="' + x + 't" data-gdx-title autocomplete="off" value="Field Partner Agreement"></div>' +
      '<div class="field"><label for="' + x + 'f">Files to sign (PDF, Word)</label><input id="' + x + 'f" type="file" multiple accept="' + ACCEPT + '" data-gdx-files></div></div>' +
      (realMail(email) ? '<label class="gd-notify"><input type="checkbox" data-gdx-notify-box checked> <span>Email ' + esc(g.first || g.name || 'the guide') + ' a button to their portal (“Your agreement is ready for signature”)</span></label>' : '') +
      '<button type="button" class="btn green small" data-gdx-share="' + esc(g.id) + '">Share with ' + esc(g.first || g.name || 'the guide') + '</button><span class="gd-msg" role="status"></span>' +
      '<p class="hint">It appears on their portal straight away. ' + (realMail(email) ? 'They sign in with ' + esc(email) + ' and a one-time code.' : 'Add their email to this card first: guides sign in with it.') + ' Sign your side first, so the copy they return is complete. The file stays here for you, with View and Download, even after they sign.</p></div>';
    return another ? '<details class="gd-more"><summary>Share another document</summary>' + form + '</details>' : form;
  }
  function adminBox(g) {
    var head = '<p class="gd-label">Agreement files</p>';
    if (A.state === 'loading') return head + '<p class="hint">Loading…</p>';
    if (A.state === 'off') return head + '<p class="hint">File sharing is not set up in this database yet.</p>';
    var mine = docs.filter(function (d) { return d.guide_id === g.id; }), email = mail(g);
    return head + (mine.length ? '' : statusLine(null)) + mine.map(function (d) { return adminDoc(d, g); }).join('') +
      (email ? shareForm(g, email, mine.length) : '<p class="hint">Add their email first (Edit, then Email). They sign in with it to see the file.</p>');
  }
  function paintAdmin() {
    if (!A) return;
    var root = A.root;
    [].forEach.call(root.querySelectorAll('[data-gd]'), function (box) { var g = A.get(box.getAttribute('data-gd')); if (g) box.innerHTML = adminBox(g); });
    if (A.state !== 'ready') return;
    var waiting = 0;
    [].forEach.call(root.querySelectorAll('.db-item[data-kind="guide"]'), function (item) {
      var g = A.get(item.getAttribute('data-id')), chip = item.querySelector('.db-chip');
      if (g && chip) {
        var latest = null; docs.forEach(function (d) { if (d.guide_id === g.id) { var o = attachedFile(d); if (o && (!latest || String(o.uploaded_at) > String(latest.uploaded_at))) latest = o; } });
        var old = chip.querySelector('.gd-mini'); if (old) old.remove();
        chip.insertAdjacentHTML('beforeend', '<span class="gd-mini' + (latest ? ' on' : '') + '">' + (latest ? 'Document attached · ' + esc(fmt(new Date(latest.uploaded_at), { day: 'numeric', month: 'short' })) : 'No document') + '</span>');
      }
      if (!g || !toCheck(g)) return;
      waiting++;
      if (chip && !chip.querySelector('.gd-flag')) chip.insertAdjacentHTML('beforeend', '<span class="chip soon gd-flag">Signed copy in</span>');
    });
    var sec = root.querySelector('.db-sec[data-kind="guide"]');
    if (!sec) return;
    var count = sec.querySelector('.db-count');
    if (waiting && count && !count.querySelector('.gd-flag')) count.insertAdjacentHTML('beforeend', '<span class="gd-flag"> · ' + waiting + (waiting === 1 ? ' signed copy' : ' signed copies') + ' to check</span>');
    /* documents of guides removed from the Database stay on record */
    var body = sec.querySelector('.db-sec-b'), old = body.querySelector('.gd-orphans'), orphans = docs.filter(function (d) { return !A.get(d.guide_id); });
    if (old) old.remove();
    if (orphans.length) body.insertAdjacentHTML('beforeend', '<div class="gd-orphans gd-box"><p class="gd-label">Files of guides no longer in the list</p>' + orphans.map(function (d) { return adminDoc(d, null); }).join('') + '</div>');
  }
  function refresh(message) { return load().then(function () { paintAdmin(); if (message) toast(message); }); }
  function mustSave(id, msg) {
    if (!A.isDirty(id)) return false;
    var text = 'Save your changes first (button at the bottom of the page).';
    if (msg) msg.textContent = text; else toast(text);
    return true;
  }
  /* emails the guide the "ready for signature" button; resolves to a sentence for the screen */
  function notify(docId, g) {
    return sb.rpc('notify_guide_contract', { p_document_id: docId }).then(function (r) {
      if (r.error) throw r.error;
      var s = r.data || {};
      if (s.status === 'queued') return { ok: true, text: 'Email sent to ' + s.to + '.' };
      if (s.status === 'no_email') return { ok: false, text: 'This card has no email, so nothing was sent. Send them the link yourself.' };
      return { ok: false, text: 'The email was not sent.' };
    }).catch(function (e) { console.error(e); return { ok: false, text: 'Could not send the email. Use “Email the guide” on the document to try again.' }; });
  }
  function share(btn) {
    var id = btn.getAttribute('data-gdx-share'), g = A.get(id), form = btn.closest('.gd-new'), msg = form.querySelector('.gd-msg');
    var title = form.querySelector('[data-gdx-title]').value.trim(), files = [].slice.call(form.querySelector('[data-gdx-files]').files);
    if (mustSave(id, msg)) return;
    if (!title) { msg.textContent = 'Give the document a title.'; return; }
    if (!files.length) { msg.textContent = 'Choose the file to sign first.'; return; }
    var bad = files.map(problem).filter(Boolean)[0]; if (bad) { msg.textContent = bad; return; }
    var docId = newId(), tell = !!form.querySelector('[data-gdx-notify-box]:checked'); btn.disabled = true; msg.textContent = 'Uploading…';
    sb.from('guide_documents').insert({ id: docId, guide_id: id, guide_email: mail(g), title: title }).then(function (r) {
      if (r.error) throw r.error;
      return addAll(docId, 'original', files).catch(function (e) {   /* half an upload is worse than none: take it back */
        return sb.from('guide_documents').delete().eq('id', docId).then(function () { throw e; });
      });
    }).then(load).then(function () {
      var st = (g.contract || {}).status;
      return (tell ? notify(docId, g) : Promise.resolve(null)).then(function (n) {
        return load().then(function () {
          if (!st || st === 'none') A.setContract(id, { status: 'sent' }); else paintAdmin();
          toast(n ? 'Shared. ' + n.text : 'Shared. It is on their portal; send them the link.');
        });
      });
    }).catch(function (e) { console.error(e); btn.disabled = false; msg.textContent = 'Could not share the file. Check your connection and try again.'; });
  }
  function removeDoc(d) {
    if (!confirm('Remove "' + d.title + '" and its files? This cannot be undone.')) return;
    var paths = d.files.map(function (f) { return f.path; });
    (paths.length ? sb.storage.from(BUCKET).remove(paths) : Promise.resolve({})).then(function (r) {
      if (r.error) throw r.error;
      return sb.from('guide_documents').delete().eq('id', d.id);
    }).then(function (r) { if (r.error) throw r.error; return refresh('Removed.'); }).catch(function (e) { console.error(e); toast('Could not remove it. Please try again.'); });
  }
  function initAdmin(hooks) {
    A = hooks; A.state = 'loading';
    A.root.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-gdx-get')) download(findFile(b.getAttribute('data-gdx-get')));
      else if (b.hasAttribute('data-gdx-share')) share(b);
      else if (b.hasAttribute('data-gdx-del')) removeDoc(findDoc(b.getAttribute('data-gdx-del')));
      else if (b.hasAttribute('data-gdx-notify')) {
        var nd = findDoc(b.getAttribute('data-gdx-notify')), nm = b.closest('.gd-doc').querySelector('.gd-msg'); b.disabled = true; nm.textContent = 'Sending…';
        notify(nd.id, A.get(nd.guide_id)).then(function (n) { return load().then(function () { paintAdmin(); toast(n.text); }); });
      }
      else if (b.hasAttribute('data-gdx-email')) {
        var id = b.getAttribute('data-gdx-email'); if (mustSave(id)) return;
        sb.from('guide_documents').update({ guide_email: mail(A.get(id)) }).eq('guide_id', id).then(function (r) {
          if (r.error) { console.error(r.error); toast('Could not move the access. Please try again.'); return; }
          refresh('Access moved to the new email.');
        });
      } else if (b.hasAttribute('data-gdx-view')) look(b.getAttribute('data-gdx-view'));
      else if (b.hasAttribute('data-gdx-review')) { var d = findDoc(b.getAttribute('data-gdx-review')); show(d, pending(d), true); }
    });
    A.root.addEventListener('change', function (e) {
      var input = e.target.closest('[data-gdx-add]'); if (!input) return;
      takeFiles(input, input.closest('.gd-doc').querySelector('.gd-msg'), input.getAttribute('data-doc'), input.getAttribute('data-gdx-add'), function () { paintAdmin(); toast('File added.'); });
    });
    load().then(function () { A.state = 'ready'; paintAdmin(); }, function (e) { console.error(e); A.state = 'off'; paintAdmin(); });
  }

  return { mountGuide: mountGuide, initAdmin: initAdmin, paintAdmin: paintAdmin };
})();
