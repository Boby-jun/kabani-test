/* Trip calculator and contact form for the home page (prototype, SAMPLE numbers: see SAMPLE_MODE below). */
(function () {
    var SAMPLE_MODE = true, BOOK_URL = '', WA = 'https://wa.me/41786112330';
    var FX = { USD: 1, CHF: 0.89, EUR: 0.93 };                           // per 1 USD (sample)
    var MARGIN = 0.25, LOW = 0.9, HIGH = 1.15;                          // sample margin and range spread
    var HIGH_MONTHS = [6, 7, 8, 9, 10, 12, 1, 2];                        // sample, from the draft seasons
    var COUNTRY = { Kenya: 1, Tanzania: 1.15, Uganda: 0.95, Rwanda: 1.25, Burundi: 0.8, Mozambique: 1, Ethiopia: 0.8, Botswana: 1.6, Namibia: 1.1, 'South Africa': 1.05 };
    var VEHICLE = [300, 360], PARKS = [55, 95], MEALS = [30, 40];        // USD: vehicle+guide per day (6 people), per person per day
    var LODGE = { essential: [85, 130], comfortable: [150, 250], premium: [330, 600] };   // USD per person per night, sharing
    var EXP = { 'Wildlife Safari': 1, 'Adventure Safari': 1.08, 'Agro-Tourism Safari': 0.95, 'Coastline': 1.12, 'Not sure yet': 1 };
    // Months with a lot of rain ("green season") per country, from NASA POWER long-term monthly climate averages (rain of 3 mm/day or more),
    // for a representative safari area of each country. A friendly note only: no country is ever hidden or ruled out because of weather.
    var GREEN = { Kenya: [1,3,4,5,11,12], Tanzania: [1,3,4,11,12], Uganda: [3,4,5,9,10,11,12], Rwanda: [1,2,3,4,5,8,9,10,11,12], Burundi: [1,2,3,4,5,9,10,11,12], Mozambique: [1,2,3,12], Namibia: [1,2], Botswana: [1,2,12], 'South Africa': [1,12], Ethiopia: [4,6,7,8,9] };
    var OPEN = ['Kenya', 'Tanzania', 'Uganda', 'Rwanda', 'Burundi', 'Mozambique', 'Namibia'];   // countries open for journeys on the website
    function seasonNote(country, m) {
      if (!country || !m || !GREEN[country]) return '';
      return GREEN[country].indexOf(m) >= 0 ? ['green season', 'Lush landscapes and fewer visitors, with the odd shower.'] : ['dry season', 'The classic time for clear wildlife viewing.'];
    }
    // Fun comparisons, rough figures (USD). DRAFT: Rafael to approve.
    var ITEMS = [
      { usd: 6,   one: 'cup of Kenyan coffee in a Geneva cafe', many: 'cups of Kenyan coffee in a Geneva cafe', punch: 'A lot of coffee, and a very short safari.' },
      { usd: 130, one: 'full tank of diesel for the Land Cruiser', many: 'full tanks of diesel for the Land Cruiser', punch: 'It gets us out of the car park, and not much further than the first giraffe.' },
      { usd: 250, one: 'safari tyre', many: 'safari tyres', punch: 'The car it goes on, the fuel, the guide and a bed are all sold separately.' },
      { usd: 800, one: 'gorilla permit', many: 'gorilla permits', punch: 'One unforgettable hour with the gorillas. The road to get there is extra.' }
    ];
    var last = null;
    var $ = function (id) { return document.getElementById(id); };
    var q = $('calc-q'), r = $('calc-r'), form = $('contact-form');
    function val(name) { var e = document.querySelector('input[name="' + name + '"]:checked'); return e ? e.value : ''; }
    function vals(name) { return [].map.call(document.querySelectorAll('input[name="' + name + '"]:checked'), function (e) { return e.value; }); }
    function money(usd, cur) { var v = usd * FX[cur]; return cur + ' ' + (Math.round(v / 50) * 50).toLocaleString('en-US'); }
    function seasonHigh(m) { return HIGH_MONTHS.indexOf(m) >= 0; }
    function perPerson(c) {            // cost USD per person for the whole trip, before margin
      var m = c.country ? COUNTRY[c.country] : 1, hi = c.month ? seasonHigh(c.month) : null, k = hi === null ? 0.5 : (hi ? 1 : 0);
      var at = function (p) { return (p[0] + (p[1] - p[0]) * k); };
      var cars = Math.ceil(c.n / 6), nights = Math.max(1, c.d - 1);
      var lodge = at(LODGE[c.style]) * (c.n === 1 ? 1.5 : 1) * nights;
      var perDay = (at(VEHICLE) * cars / c.n) + at(PARKS) + at(MEALS);
      var ex = c.exp.reduce(function (a, k) { return a + EXP[k]; }, 0) / c.exp.length;
      return (lodge + perDay * c.d) * m * ex * (1 + MARGIN);
    }
    function readC() { return { n: +$('calc-n').value || 2, d: +$('calc-d').value || 7, country: ($('calc-country').value === 'any' ? '' : $('calc-country').value), month: +$('calc-month').value || 0, style: val('calc_style') || 'comfortable', exp: vals('calc_exp').length ? vals('calc_exp') : ['Not sure yet'], from: $('calc-from').value.trim() }; }
    function range(c) { var p = perPerson(c); return { lo: p * LOW, hi: p * HIGH }; }
    function fmt(n) { return n.toLocaleString('en-US'); }
    function esc(t) { return String(t).replace(/[&<>"']/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]; }); }
    function jokeFor(c, rg, budgetUsd) {
      var totLo = rg.lo * c.n, totHi = rg.hi * c.n, ratio = budgetUsd / totLo;
      if (budgetUsd / totHi >= 2.5) return { t: 'That is a generous budget. At this level the question stops being "can we?" and becomes "where do we put the extras?". Let’s talk: I would love to design something special for you.' };
      if (ratio >= 0.9) return { t: 'Good news: your budget fits, and there is room to upgrade a few things you will remember.' };
      if (ratio >= 0.6) return { t: 'You are close. Same trip in the Essential style, or a day or two shorter, and we are very likely there.' };
      var it = ITEMS[0]; ITEMS.forEach(function (x) { if (x.usd <= budgetUsd) it = x; });
      var n = Math.floor(budgetUsd / it.usd);
      if (ratio >= 0.25) return { t: 'That is a brave budget, and I like brave. It does not quite stretch to this trip, but it is not far off the honest range below. Shorter, simpler, or a different month can close the gap.' };
      var count = n >= 2 ? ('about ' + fmt(n) + ' ' + it.many) : n === 1 ? ('one ' + it.one) : 'a very nice look at a safari tyre';
      return { t: 'With that budget I can pay for ' + count + '. ' + it.punch + ' Here is the honest range for the trip you described.' };
    }
    // ---- Photo slideshow: shows photos for the country and experiences the visitor chose ----
    // Photos live in 01 Marketing & Communications/Images/<experience>/<country>/ and are prepared by tools/build-calc-photos.py (manifest.json).
    var PHOTOS = null, EXPKEY = { 'Wildlife Safari': 'Wildlife', 'Adventure Safari': 'Adventure', 'Agro-Tourism Safari': 'Agro-tourism', 'Coastline': 'Coastline' };
    var ss = { list: [], i: 0, timer: null, playing: true, hover: false };
    function loadPhotos(cb) {
      if (PHOTOS) return cb();
      fetch('images/calc/manifest.json').then(function (r) { return r.json(); }).then(function (j) { PHOTOS = j; cb(); }).catch(function () { PHOTOS = []; cb(); });
    }
    function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
    function weave(photos) {           // alternate between experiences, then between countries, so a mix never runs in blocks
      var by = {}; photos.forEach(function (p) { (by[p.e] = by[p.e] || []).push(p); });
      var groups = Object.keys(by).map(function (k) { return shuffle(by[k]); }), out = [];
      while (out.length < photos.length) groups.forEach(function (g) { if (g.length) out.push(g.shift()); });
      return out;
    }
    function pickPhotos(c) {
      var all = ['Wildlife', 'Adventure', 'Agro-tourism', 'Coastline'], es = c.exp.indexOf('Not sure yet') >= 0 ? all : c.exp.map(function (k) { return EXPKEY[k]; });
      var inE = PHOTOS.filter(function (p) { return es.indexOf(p.e) >= 0; });
      if (!c.country) return weave(inE).slice(0, 8);             // no country yet: a mix from every country
      var list = weave(inE.filter(function (p) { return p.c === c.country; }));
      if (list.length < 2) list = list.concat(weave(inE.filter(function (p) { return p.c !== c.country; })).slice(0, 4 - list.length));    // almost empty folder: top up with the same experience from other countries
      if (list.length < 2) list = list.concat(weave(PHOTOS.filter(function (p) { return p.c === c.country && es.indexOf(p.e) < 0; })).slice(0, 4 - list.length));    // still nothing: other experiences from this country
      return list.slice(0, 8);
    }
    function ssStop() { if (ss.timer) { clearInterval(ss.timer); ss.timer = null; } }
    function ssGo(n, user) {
      var imgs = $('r-show-vp').children; if (!imgs.length) return;
      ss.i = (n + imgs.length) % imgs.length;
      [].forEach.call(imgs, function (im, k) { im.classList.toggle('on', k === ss.i); im.setAttribute('aria-hidden', k === ss.i ? 'false' : 'true'); });
      var nx = imgs[(ss.i + 1) % imgs.length]; if (nx && !nx.getAttribute('src')) nx.setAttribute('src', nx.getAttribute('data-src'));
      var p = ss.list[ss.i]; $('r-show-cap').textContent = p.cap + ' · ' + p.c; $('ss-n').textContent = (ss.i + 1) + ' / ' + imgs.length;
    }
    function ssTick() { ssStop(); if (ss.playing && !ss.hover && ss.list.length > 1) ss.timer = setInterval(function () { ssGo(ss.i + 1); }, 4500); }
    function ssBuild(c) {
      ssStop(); var box = $('r-show'), vp = $('r-show-vp'); ss.list = PHOTOS && PHOTOS.length ? pickPhotos(c) : [];
      if (!ss.list.length) { box.hidden = true; vp.innerHTML = ''; return; }
      vp.innerHTML = ss.list.map(function (p, k) { return '<img alt="' + esc(p.cap + ', ' + p.c) + '" data-src="' + esc(p.src) + '"' + (k === 0 ? ' src="' + esc(p.src) + '"' : '') + ' decoding="async">'; }).join('');
      var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      ss.playing = !reduce; setPlayIcon(); $('r-show-ctl').hidden = ss.list.length < 2; box.hidden = false; ssGo(0); ssTick();
    }
    function setPlayIcon() {
      var b = $('ss-play'); b.setAttribute('aria-label', ss.playing ? 'Pause the slideshow' : 'Play the slideshow');
      b.innerHTML = ss.playing ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 6v12M15 6v12"/></svg>' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8 5.5v13l10-6.5z"/></svg>';
    }
    $('ss-prev').addEventListener('click', function () { ssGo(ss.i - 1); ssTick(); });
    $('ss-next').addEventListener('click', function () { ssGo(ss.i + 1); ssTick(); });
    $('ss-play').addEventListener('click', function () { ss.playing = !ss.playing; setPlayIcon(); ssTick(); });
    var vpEl = $('r-show-vp'), sx = null;
    vpEl.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    vpEl.addEventListener('pointerup', function (e) { if (sx === null) return; var d = e.clientX - sx; sx = null; if (Math.abs(d) > 40) { ssGo(ss.i + (d < 0 ? 1 : -1)); ssTick(); } });
    $('r-show').addEventListener('mouseenter', function () { ss.hover = true; ssTick(); });
    $('r-show').addEventListener('mouseleave', function () { ss.hover = false; ssTick(); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) ssStop(); else if (!r.hidden) ssTick(); });
    function show(which) {
      if (which !== 'r') ssStop();
      q.hidden = which !== 'q'; r.hidden = which !== 'r'; form.hidden = which !== 'form';
      var el = which === 'q' ? $('calc-h') : which === 'r' ? $('r-h') : form.querySelector('input'); if (el) { try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } }
      (which === 'q' ? q : which === 'r' ? r : form).scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function summary(call) {
      if (!last) return '';
      var c = last.c, s = [c.country || 'Country not decided', c.month ? last.monthName : 'month not decided', c.d + ' days', c.n + (c.n === 1 ? ' traveller' : ' travellers'), c.style, c.exp.join(' + ')].concat(c.from ? ['flying from ' + c.from] : []).join(', ');
      return 'Estimate: ' + s + '. Range: ' + last.totTxt + ' in total (' + last.ppTxt + ' per person).' + (last.budgetTxt ? ' My budget: ' + last.budgetTxt + '.' : '') + (call ? ' I would like a call.' : '');
    }
    function toForm(call) {
      var box = $('form-sum'), hid = $('estimate_summary'), cc = $('call_requested');
      if (last) { box.hidden = false; box.innerHTML = '<b>Your estimate</b><br>' + summary(call).replace('Estimate: ', ''); hid.value = summary(call); }
      cc.value = call ? 'yes' : '';
      var sel = $('experience_type'); if (last && sel) { var ev = last.c.exp.join(' + '), ex = [].filter.call(sel.options, function (o) { return o.text === ev; })[0]; if (!ex) { ex = new Option(ev, ev); sel.add(ex); } sel.value = ex.value; }
      show('form');
    }
    function go() {
            var cur = val('calc_cur') || 'CHF', budget = $('calc-budget').classList.contains('touched') ? +$('calc-budget').value : null;
      var c = readC();
      var cmp = !c.country, rows = [], rg, rgJoke;
      if (cmp) {
        rows = OPEN.map(function (k) { var x = {}; for (var p in c) x[p] = c[p]; x.country = k; var y = range(x); return { k: k, lo: y.lo, hi: y.hi }; }).sort(function (a, b) { return a.lo - b.lo; });
        rg = { lo: rows[0].lo, hi: rows.reduce(function (m, x) { return Math.max(m, x.hi); }, 0) }; rgJoke = { lo: rows[0].lo, hi: rows[0].hi };
      } else { rg = rgJoke = range(c); }
      var cur$ = function (usd) { return money(usd, cur); };
      var totLo = rg.lo * c.n, totHi = rg.hi * c.n;
      var months = ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      last = { c: c, cur: cur, monthName: months[c.month], ppTxt: cur$(rg.lo) + ' to ' + cur$(rg.hi).replace(cur + ' ', ''), totTxt: cur$(totLo) + ' to ' + cur$(totHi).replace(cur + ' ', ''), budgetTxt: '' };
      $('r-pp').textContent = last.ppTxt;
      $('r-total').textContent = c.n === 1 ? '' : 'For ' + c.n + ' travellers: ' + last.totTxt;
      $('r-pp-l').textContent = cmp ? 'per person, depending on the country' : 'per person';
      $('r-sub').textContent = [c.country || 'Country open', c.month ? months[c.month] : 'month open', c.d + ' days', c.style].join(' · ') + (c.month && c.country ? (seasonHigh(c.month) ? ' · high season' : ' · low season') : '');
      var j = $('r-joke');
      if (budget !== null && budget > 0) {
        var totalBudget = budget * c.n, budgetUsd = totalBudget / FX[cur];
        last.budgetTxt = cur + '\u00a0' + fmt(budget) + ' per person' + (c.n > 1 ? ' (' + cur + '\u00a0' + fmt(totalBudget) + ' for ' + c.n + ')' : '');
        $('r-joke-t').textContent = jokeFor(c, rgJoke, budgetUsd).t; j.hidden = false;
      } else j.hidden = true;
      var now = new Date(), yr = now.getFullYear() + (c.month && c.month < now.getMonth() + 1 ? 1 : 0),
        fq = 'Flights to ' + (c.country || 'East Africa') + (c.from ? ' from ' + c.from : '') + (c.month ? ' in ' + months[c.month] + ' ' + yr : '');
      $('r-fl').innerHTML = 'International flights are not included. <a href="https://www.google.com/travel/flights?q=' + encodeURIComponent(fq) + '" target="_blank" rel="noopener">Check flight prices' + (c.from ? ' from ' + esc(c.from) : '') + ' on Google Flights<span class="sr-only"> (opens in a new tab)</span> &#8599;</a>';
      var se = $('r-season'), sn = seasonNote(c.country, c.month);
      se.hidden = !sn; se.textContent = sn ? months[c.month] + ' in ' + c.country + ' is ' + sn[0] + '. ' + sn[1] : '';
      var box = $('r-cmp'); box.hidden = !cmp;
      if (cmp) $('r-cmp-l').innerHTML = rows.map(function (x) {
        var sn2 = seasonNote(x.k, c.month), note = sn2 ? sn2[0].charAt(0).toUpperCase() + sn2[0].slice(1) + '. ' + sn2[1] : '', bu = budget === null ? 0 : budget / FX[cur], fits = bu && x.lo <= bu ? (x.hi <= bu ? 'Fits your budget.' : 'Could fit your budget.') : '';
        return '<li><button type="button" class="calc-cmp-row" data-pick="' + x.k + '"><span><b>' + x.k + '</b>' + (note || fits ? '<small>' + [note, fits].filter(Boolean).join(' ') + '</small>' : '') + '</span><span class="p">' + cur$(x.lo) + ' to ' + cur$(x.hi).replace(cur + '\u00a0', '') + '</span></button></li>';
      }).join('');
      loadPhotos(function () { ssBuild(c); });
      $('r-sample').hidden = !SAMPLE_MODE;
      var call = $('r-call'); if (BOOK_URL) { call.href = BOOK_URL; call.target = '_blank'; call.rel = 'noopener'; call.removeAttribute('data-show'); }
      $('r-wa').href = WA + '?text=' + encodeURIComponent('Hello Rafael, I used the trip calculator on your website. ' + summary(false));
      show('r');
    }
    document.addEventListener('click', function (e) {
      var pk = e.target.closest('[data-pick]');
      if (pk) { $('calc-country').value = pk.getAttribute('data-pick'); go(); return; }
      var s = e.target.closest('[data-show]');
      if (s) { e.preventDefault(); var w = s.getAttribute('data-show'); if (w === 'form') toForm(!!s.getAttribute('data-call')); else show(w); }
    });
    $('calc-go').addEventListener('click', go);
    var bs = $('calc-budget'), bv = $('calc-bv'), bc = $('calc-clear');
    // The bar starts at a typical budget for the answers given so far, so showing a number never changes the layout.
    // It only counts as the visitor's own budget once they move it.
    function suggestBudget() {
      var c = readC(), cur = val('calc_cur') || 'CHF', mid = 0;
      if (c.country) { var r1 = range(c); mid = (r1.lo + r1.hi) / 2; }
      else { OPEN.forEach(function (k) { var x = {}; for (var p in c) x[p] = c[p]; x.country = k; var r2 = range(x); mid += (r2.lo + r2.hi) / 2 / OPEN.length; }); }
      return Math.min(+bs.max, Math.max(+bs.min, Math.round(mid * FX[cur] / 250) * 250));
    }
    function paintBudget() {
      var min = +bs.min, max = +bs.max, cur = val('calc_cur') || 'CHF', touched = bs.classList.contains('touched');
      if (!touched) bs.value = suggestBudget();
      bs.style.setProperty('--fill', ((+bs.value - min) / (max - min) * 100) + '%');
      bv.textContent = (touched ? 'Your budget: ' : 'Suggested: ') + cur + '\u00a0' + fmt(+bs.value); bv.classList.toggle('set', touched);
      bc.style.visibility = touched ? 'visible' : 'hidden'; bc.disabled = !touched;
      $('calc-min').textContent = fmt(min); $('calc-max').textContent = fmt(max);
    }
    bs.addEventListener('input', function () { bs.classList.add('touched'); paintBudget(); });
    bc.addEventListener('click', function () { bs.classList.remove('touched'); paintBudget(); bs.focus(); });
    q.addEventListener('change', paintBudget);
    paintBudget();
    // Progressive form: the first four answers (where, when, travellers, days) unlock the rest
    var more = $('calc-more'), FIRST = ['calc-country', 'calc-month', 'calc-n', 'calc-d'];
    function checkMore() {
      if (!more.hidden) return;
      if (FIRST.every(function (id) { return $(id).value !== ''; })) { more.hidden = false; paintBudget(); }
    }
    q.addEventListener('change', checkMore);
    // Experience: "Not sure yet" and the specific choices exclude each other
    [].forEach.call(document.querySelectorAll('input[name="calc_exp"]'), function (i) {
      i.addEventListener('change', function () {
        var all = [].slice.call(document.querySelectorAll('input[name="calc_exp"]')), ns = all[all.length - 1];
        if (i === ns && ns.checked) all.forEach(function (o) { if (o !== ns) o.checked = false; });
        else if (i.checked) ns.checked = false;
        if (!all.some(function (o) { return o.checked; })) ns.checked = true;
      });
    });
    var back = document.createElement('button'); back.type = 'button'; back.className = 'calc-back'; back.textContent = '← Back to the estimate'; 
    form.insertBefore(back, form.firstChild); back.addEventListener('click', function () { show(last ? 'r' : 'q'); });
    form.addEventListener('submit', function () { /* keep estimate fields; reset happens after a successful send */ }, true);
  })();

(function () {
document.getElementById('contact-form').addEventListener('submit', async function(e) {
      e.preventDefault();
      const form = e.target, err = document.getElementById('form-error');
      err.style.display = 'none';
      const btn = form.querySelector('.submit'), label = btn.innerHTML;
      btn.disabled = true; btn.textContent = 'Sending…';
      try {
        const res = await fetch('https://formspree.io/f/xaewjgdg', { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } });
        if (res.ok) { form.reset(); document.getElementById('success-overlay').classList.add('visible'); }
        else err.style.display = 'block';
      } catch { err.style.display = 'block'; }
      btn.disabled = false; btn.innerHTML = label;
    });
})();
