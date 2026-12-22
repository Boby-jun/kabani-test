/* Guide agreements. Kabani Safaris shares a file, the guide downloads it, signs it and uploads the signed copy.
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
  function findDoc(id) { return docs.filter(function (d) { return d.id === id; })[0]; }
  function findFile(id) { var out = null; docs.forEach(function (d) { d.files.forEach(function (f) { if (String(f.id) === id) out = f; }); }); return out; }

  /* ---------- data ---------- */
  function load() {
    return Promise.all([
      sb.from('guide_documents').select('id,guide_id,guide_email,title,created_at'),
      sb.from('guide_document_files').select('id,document_id,kind,path,name,uploaded_by,uploaded_at')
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
  function fileRow(f, sub) {
    return '<li><span><b>' + esc(f.name) + '</b><small>' + esc(sub) + '</small></span><button type="button" class="btn ghost small" data-gdx-get="' + esc(f.id) + '" aria-label="Download ' + esc(f.name) + '">Download</button></li>';
  }
  function picker(label, cls, attrs) {
    return '<label class="btn small gd-pick ' + cls + '">' + esc(label) + '<input type="file" multiple accept="' + ACCEPT + '" ' + attrs + '></label>';
  }

  /* ---------- the guide's view ---------- */
  function guideCard(d, me) {
    var latest = {}; of(d, 'original').forEach(function (f) { latest[ext(f.name)] = f; });   /* a newer version replaces the older one of the same type */
    var originals = Object.keys(latest).sort(function (a) { return a === 'pdf' ? -1 : 1; }).map(function (x) { return latest[x]; });
    var signed = of(d, 'signed'), last = signed[signed.length - 1];
    var get = '<div class="row">' + originals.map(function (f, i) {
      var x = ext(f.name), label = x === 'pdf' ? 'Download PDF' : (x === 'docx' || x === 'doc') ? 'Download Word version' : 'Download';
      return '<button type="button" class="btn small' + (i || last ? ' ghost' : '') + '" data-gdx-get="' + esc(f.id) + '">' + icon('doc') + label + '</button>';
    }).join('') + '</div>';
    var rows = signed.slice().reverse().map(function (f) { return fileRow(f, (f.uploaded_by === me ? 'Sent by you' : 'Added by Kabani Safaris') + ' · ' + stamp(f.uploaded_at)); }).join('');
    var send = picker(last ? 'Upload a new version' : 'Choose the signed file', last ? 'ghost' : 'green', 'data-gdx-signed="' + esc(d.id) + '"') + '<span class="gd-msg" role="status"></span>';
    return '<div class="card gd-card"><div class="gd-head"><h3>' + esc(d.title) + '</h3><span class="chip ' + (last ? 'ok">Signed copy received' : 'wait">Waiting for your signature') + '</span></div>' +
      (last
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

  /* ---------- the admin's view, inside a guide card of the Database page ---------- */
  function mail(g) { var e = String((g.contact || {}).email || '').trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : ''; }
  function isSigned(g) { return (g.contract || {}).status === 'signed'; }
  function toCheck(g) { return !isSigned(g) && docs.some(function (d) { return d.guide_id === g.id && of(d, 'signed').length; }); }
  function adminDoc(d, g) {
    var signed = of(d, 'signed'), check = signed.length && g && !isSigned(g), email = g ? mail(g) : '';
    var chip = !signed.length ? '<span class="chip wait">Waiting for signature</span>' : check ? '<span class="chip soon">Signed copy to check</span>' : '<span class="chip ok">Signed copy on file</span>';
    var rows = d.files.slice().reverse().map(function (f) { return fileRow(f, (f.kind === 'signed' ? 'Signed copy' : 'To sign') + ' · ' + f.uploaded_by + ' · ' + stamp(f.uploaded_at)); }).join('');
    return '<div class="gd-doc"><div class="gd-head"><b>' + esc(d.title) + '</b>' + chip + '</div>' +
      '<p class="hint">Shared with ' + esc(d.guide_email) + ' on ' + esc(day(d.created_at)) + '.</p>' +
      (email && email !== d.guide_email ? '<p class="hint">This card now has ' + esc(email) + '. <button type="button" class="btn ghost small" data-gdx-email="' + esc(g.id) + '">Move their access to it</button></p>' : '') +
      '<ul class="gd-files">' + rows + '</ul>' +
      (check ? '<p class="hint">Read the signed copy before you mark it as signed: the Word version can be changed.</p>' : '') +
      '<div class="row">' + (check ? '<button type="button" class="btn green small" data-gdx-ok="' + esc(d.id) + '">Mark contract as signed</button>' : '') +
      (g ? picker('Add a new version to sign', 'ghost', 'data-gdx-add="original" data-doc="' + esc(d.id) + '"') + picker('File a signed copy', 'ghost', 'data-gdx-add="signed" data-doc="' + esc(d.id) + '"') : '') +
      (!signed.length ? '<button type="button" class="btn ghost small" data-gdx-del="' + esc(d.id) + '">Remove</button>' : '') +
      '</div><span class="gd-msg" role="status"></span></div>';
  }
  function shareForm(g, email, another) {
    var x = 'gd' + String(g.id).replace(/[^a-z0-9]/gi, '');
    var form = '<div class="gd-new"><div class="form-grid"><div class="field"><label for="' + x + 't">Title</label><input id="' + x + 't" data-gdx-title autocomplete="off" value="Field Partner Agreement"></div>' +
      '<div class="field"><label for="' + x + 'f">Files to sign (PDF, Word)</label><input id="' + x + 'f" type="file" multiple accept="' + ACCEPT + '" data-gdx-files></div></div>' +
      '<button type="button" class="btn green small" data-gdx-share="' + esc(g.id) + '">Share with ' + esc(g.first || g.name || 'the guide') + '</button><span class="gd-msg" role="status"></span>' +
      '<p class="hint">They see it after signing in to the portal with ' + esc(email) + '. No email is sent for you, so send them the link. Sign your side first, so the copy they return is complete.</p></div>';
    return another ? '<details class="gd-more"><summary>Share another document</summary>' + form + '</details>' : form;
  }
  function adminBox(g) {
    var head = '<p class="gd-label">Agreement files</p>';
    if (A.state === 'loading') return head + '<p class="hint">Loading…</p>';
    if (A.state === 'off') return head + '<p class="hint">File sharing is not set up in this database yet.</p>';
    var mine = docs.filter(function (d) { return d.guide_id === g.id; }), email = mail(g);
    return head + mine.map(function (d) { return adminDoc(d, g); }).join('') +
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
  function share(btn) {
    var id = btn.getAttribute('data-gdx-share'), g = A.get(id), form = btn.closest('.gd-new'), msg = form.querySelector('.gd-msg');
    var title = form.querySelector('[data-gdx-title]').value.trim(), files = [].slice.call(form.querySelector('[data-gdx-files]').files);
    if (mustSave(id, msg)) return;
    if (!title) { msg.textContent = 'Give the document a title.'; return; }
    if (!files.length) { msg.textContent = 'Choose the file to sign first.'; return; }
    var bad = files.map(problem).filter(Boolean)[0]; if (bad) { msg.textContent = bad; return; }
    var docId = newId(); btn.disabled = true; msg.textContent = 'Uploading…';
    sb.from('guide_documents').insert({ id: docId, guide_id: id, guide_email: mail(g), title: title }).then(function (r) {
      if (r.error) throw r.error;
      return addAll(docId, 'original', files).catch(function (e) {   /* half an upload is worse than none: take it back */
        return sb.from('guide_documents').delete().eq('id', docId).then(function () { throw e; });
      });
    }).then(load).then(function () {
      var st = (g.contract || {}).status;
      if (!st || st === 'none') A.setContract(id, { status: 'sent' }); else paintAdmin();
      toast('Shared. Now send them the link to the portal.');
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
      else if (b.hasAttribute('data-gdx-email')) {
        var id = b.getAttribute('data-gdx-email'); if (mustSave(id)) return;
        sb.from('guide_documents').update({ guide_email: mail(A.get(id)) }).eq('guide_id', id).then(function (r) {
          if (r.error) { console.error(r.error); toast('Could not move the access. Please try again.'); return; }
          refresh('Access moved to the new email.');
        });
      } else if (b.hasAttribute('data-gdx-ok')) {
        var d = findDoc(b.getAttribute('data-gdx-ok')), signed = of(d, 'signed'); if (mustSave(d.guide_id)) return;
        A.setContract(d.guide_id, { status: 'signed', signed: signed[signed.length - 1].uploaded_at.slice(0, 10) });
        toast('Marked as signed. Check the date and add an end date with Edit.');
      }
    });
    A.root.addEventListener('change', function (e) {
      var input = e.target.closest('[data-gdx-add]'); if (!input) return;
      takeFiles(input, input.closest('.gd-doc').querySelector('.gd-msg'), input.getAttribute('data-doc'), input.getAttribute('data-gdx-add'), function () { paintAdmin(); toast('File added.'); });
    });
    load().then(function () { A.state = 'ready'; paintAdmin(); }, function (e) { console.error(e); A.state = 'off'; paintAdmin(); });
  }

  return { mountGuide: mountGuide, initAdmin: initAdmin, paintAdmin: paintAdmin };
})();
