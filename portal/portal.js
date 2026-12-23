/* Kabani Safaris portal prototype: shared data, icons and helpers. FAKE DATA ONLY. */
var ICONS = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  camera: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6"/>',
  x: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  chevron: '<path d="M6 9l6 6 6-6"/>',
  arrow: '<path d="M4.5 12h15M13.5 6l6 6-6 6"/>',
  bed: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
  meal: '<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v6a2 2 0 0 1-2 2M17 3c-2 1.5-3 4-3 7 0 1.7 1 2.5 3 2.5V21"/>',
  pin: '<path d="M12 21s6.5-5.7 6.5-11A6.5 6.5 0 0 0 5.5 10C5.5 15.3 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6.5a3 3 0 0 0 0-6h-5a3 3 0 0 1 0-6H16"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.6-3.6 3.4-5.5 7-5.5s6.4 1.9 7 5.5"/>',
  users: '<circle cx="9" cy="9" r="3"/><path d="M3.5 19c.5-3 2.7-4.7 5.5-4.7s5 1.7 5.5 4.7"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16.5 14.4c2.4.1 4 1.5 4.5 4"/>',
  chat: '<path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15a2.5 2.5 0 0 1-2-2.4z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="M4 7l8 6 8-6"/>',
  signal: '<path d="M12 19.5v.01M8.5 16a5 5 0 0 1 7 0M5.5 12.8a9.2 9.2 0 0 1 13 0M2.8 9.6a13.4 13.4 0 0 1 18.4 0"/>',
  doc: '<path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10A.5.5 0 0 1 7 20z"/><path d="M14 3.5V8h4M9.5 12.5h5M9.5 16h5"/>',
  cross: '<path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z"/>',
  bag: '<rect x="4.5" y="8" width="15" height="12" rx="2"/><path d="M9 8V6a3 3 0 0 1 6 0v2M4.5 13h15"/>',
  star: '<path d="M12 4l2.4 5 5.4.7-4 3.7 1 5.4L12 16l-4.8 2.8 1-5.4-4-3.7 5.4-.7z"/>',
  flag: '<path d="M6 21V4M6 5h11l-2 4 2 4H6"/>',
  lock: '<rect x="5" y="10.5" width="14" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  send: '<path d="M20.5 3.5L10 14M20.5 3.5L14 20.5l-4-6.5-6.5-4z"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.3 3.8 8.5S14.6 18.1 12 20.5M12 3.5C9.4 5.9 8.2 8.8 8.2 12s1.2 6.1 3.8 8.5"/>',
  google: '<path d="M19.6 12.2H12M19.8 12a7.8 7.8 0 1 1-2.3-5.5"/>',
  apple: '<path d="M12 8.2c-1.6-1.6-5.7-1-5.7 3.4 0 3.6 2.4 7.4 4.3 7.4.9 0 .9-.5 1.4-.5s.5.5 1.4.5c1.9 0 4.3-3.8 4.3-7.4 0-4.4-4.1-5-5.7-3.4z"/><path d="M12 8.2c0-1.8 1.1-3.5 2.8-4"/>',
  phone: '<path d="M6.5 4h3l1.5 4-2 1.3a10 10 0 0 0 5.7 5.7l1.3-2 4 1.5v3a2 2 0 0 1-2 2A14.5 14.5 0 0 1 4.5 6a2 2 0 0 1 2-2z"/>',
  wallet: '<rect x="3.5" y="6.5" width="17" height="12" rx="2"/><path d="M3.5 10.5h17M16.5 14.5h.01"/>',
  list: '<path d="M9.5 7h10.5M9.5 12h10.5M9.5 17h10.5M4.5 7h.01M4.5 12h.01M4.5 17h.01"/>',
  'arrow-left': '<path d="M19.5 12h-15M10.5 6l-6 6 6 6"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>'
};
function icon(name, cls) {
  return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || '') + '</svg>';
}
function paintIcons(root) {
  (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
    if (!el.querySelector('svg')) el.insertAdjacentHTML('afterbegin', icon(el.getAttribute('data-icon')));
  });
}

/* ---------------------------------------------------------------------------------
   Data layer. Trips live in the Supabase database. The database decides who may see
   what (row-level security): a client receives only their own trip, the admin all.
   Pages call portalStart() once, then use the same simple functions as the prototype.
   --------------------------------------------------------------------------------- */
var CFG = window.KABANI_PORTAL || {};
var sb = (window.supabase && CFG.supabaseUrl)
  ? window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null;
var DB = { trips: {}, todos: {}, ids: [], media: {}, email: '', admin: false };
var WEBSITE = CFG.websiteUrl || 'https://kabanisafaris.com';

function clone(o) { return JSON.parse(JSON.stringify(o)); }
function never() { return new Promise(function () {}); }
function isStoragePath(p) { return !!p && !/^(https?:|data:|blob:|\/|media\/)/.test(p); }
function mediaUrl(p) { return isStoragePath(p) ? (DB.media[p] || '') : (p || ''); }

/* role: 'admin' (admin only) or 'any' (signed in). Resolves once the data is loaded. */
function portalStart(role) {
  if (!sb) { document.body.innerHTML = '<p style="padding:32px;font:16px system-ui">The portal is not configured yet.</p>'; return never(); }
  return sb.auth.getSession().then(function (r) {
    var s = r.data && r.data.session;
    if (!s) { location.replace('index.html'); return never(); }
    if (idleExpired()) { expireSession(); return never(); }
    markActive(); watchActivity();
    DB.email = (s.user && s.user.email) || '';
    return sb.rpc('is_admin');
  }).then(function (r) {
    DB.admin = r.data === true; setFlag();
    if (role === 'admin' && !DB.admin) { location.replace('trip.html'); return never(); }
    return Promise.all([sb.from('trips').select('id,data'), sb.from('trip_progress').select('trip_id,state')]);
  }).then(function (rs) {
    if (rs[0].error || rs[1].error) { throw (rs[0].error || rs[1].error); }
    DB.trips = {}; DB.todos = {};
    rs[0].data.forEach(function (row) { row.data.id = row.id; DB.trips[row.id] = row.data; });
    rs[1].data.forEach(function (row) { DB.todos[row.trip_id] = row.state || {}; });
    DB.ids = Object.keys(DB.trips).sort(function (a, b) {
      var A = DB.trips[a], B = DB.trips[b];
      return String(A.start || '9999').localeCompare(String(B.start || '9999')) || String(A.clientName).localeCompare(String(B.clientName));
    });
    var paths = [];
    DB.ids.forEach(function (id) { var t = DB.trips[id]; [t.hero, t.guide && t.guide.photo].forEach(function (p) { if (isStoragePath(p) && paths.indexOf(p) < 0) paths.push(p); }); });
    if (!paths.length) return;
    return sb.storage.from('trip-media').createSignedUrls(paths, 3600).then(function (r) {
      (r.data || []).forEach(function (o) { if (o.signedUrl) DB.media[o.path] = o.signedUrl; });
    });
  }).catch(function (e) {
    console.error(e);
    document.body.innerHTML = '<p style="padding:32px;font:16px system-ui">We could not load your trip. Please refresh the page, or <a href="index.html">sign in again</a>.</p>';
    return never();
  });
}
/* ---- sign-in memory: you stay signed in while you use the portal, and for 30 minutes after you last used it (30 days if you ticked "keep me signed in", admin included) ---- */
var IDLE_SHORT = 30 * 60 * 1000, IDLE_LONG = 30 * 24 * 60 * 60 * 1000, ACT_KEY = 'kabani_portal_last_active', KEEP_KEY = 'kabani_portal_keep';
/* Anyone (client or admin) who ticked "Keep me signed in on this device" stays signed in for 30 days after last use; everyone else for 30 minutes. */
function keepOn() { try { return localStorage.getItem(KEEP_KEY) === '1'; } catch (e) { return false; } }
function setKeep(on) { try { localStorage.setItem(KEEP_KEY, on ? '1' : '0'); } catch (e) {} }
function idleMs() { return keepOn() ? IDLE_LONG : IDLE_SHORT; }
function lastActive() { try { return +localStorage.getItem(ACT_KEY) || 0; } catch (e) { return 0; } }
/* A tiny flag cookie (no personal data: just "client" or "admin") lets kabanisafaris.com show "My trip" instead of "Client Login" while you are signed in. It lasts as long as the idle window and is removed on sign out. */
function setFlag() {
  try {
    var h = location.hostname, dom = /(^|\.)kabanisafaris\.com$/.test(h) ? '; Domain=.kabanisafaris.com' : '';
    document.cookie = 'kb_portal=' + (DB.admin ? 'admin' : 'client') + '; Max-Age=' + (idleMs() / 1000) + '; Path=/' + dom + '; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
  } catch (e) {}
}
function clearFlag() {
  try {
    var h = location.hostname, dom = /(^|\.)kabanisafaris\.com$/.test(h) ? '; Domain=.kabanisafaris.com' : '';
    document.cookie = 'kb_portal=; Max-Age=0; Path=/' + dom + '; SameSite=Lax';
  } catch (e) {}
}
function markActive() { try { localStorage.setItem(ACT_KEY, String(Date.now())); } catch (e) {} if (DB.email) setFlag(); }
function idleExpired() { var t = lastActive(); return !t || (Date.now() - t) > idleMs(); }
function expireSession() {
  return sb.auth.signOut().catch(function () {}).then(function () { try { localStorage.removeItem(ACT_KEY); } catch (e) {} clearFlag(); location.replace('index.html?expired=1'); });
}
function watchActivity() {
  var last = 0;
  function bump() { var n = Date.now(); if (n - last > 15000) { last = n; markActive(); } }
  ['click', 'keydown', 'scroll', 'touchstart', 'mousemove'].forEach(function (ev) { window.addEventListener(ev, bump, { passive: true }); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') { if (idleExpired()) expireSession(); else bump(); }
  });
  setInterval(function () { if (idleExpired()) expireSession(); }, 30000);
}
function signOut() { return sb.auth.signOut().catch(function () {}).then(function () { try { localStorage.removeItem(ACT_KEY); localStorage.removeItem(KEEP_KEY); localStorage.removeItem('kabani_portal_role'); } catch (e) {} clearFlag(); location.href = 'index.html?out=1'; }); }
function bindSignOut() {
  [].forEach.call(document.querySelectorAll('[data-signout]'), function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); if (confirm(t('Sign out? You will need a new code to come back.'))) signOut(); });
  });
}

function tripIds() { return DB.ids.slice(); }
function tripId() {
  var p = new URLSearchParams(location.search).get('trip');
  if (p && DB.trips[p]) return p;
  return DB.ids[0] || null;
}
/* Languages Rafael ticks per trip (trip.languages holds names). English is always offered; the portal can show
   a trip in a language only if its own wording exists, which is French and Spanish for now. */
var LANG_CODES = { French: 'fr', Spanish: 'es' };
function tripLangCodes(trip) {
  var out = ['en']; (trip.languages || []).forEach(function (n) { var c = LANG_CODES[n]; if (c && out.indexOf(c) < 0) out.push(c); }); return out;
}
/* A trip can carry its own translations in trip.i18n.fr / trip.i18n.es (same shape as the trip, only the text
   fields that differ). The client page shows them when the visitor chose that language; anything missing
   stays as written. The admin always works on the original English text. */
function overlay(base, tr) {
  if (tr == null) return base;
  if (Array.isArray(base) && Array.isArray(tr)) return base.map(function (x, i) { return overlay(x, tr[i]); });
  if (base && typeof base === 'object' && tr && typeof tr === 'object' && !Array.isArray(tr)) {
    Object.keys(tr).forEach(function (k) { base[k] = overlay(base[k], tr[k]); });
    return base;
  }
  return (typeof base === 'string' && typeof tr === 'string' && tr) ? tr : base;
}
function localizeTrip(trip) {
  var x = window.LANG && window.LANG !== 'en' && trip.i18n && trip.i18n[window.LANG];
  return x ? overlay(trip, clone(x)) : trip;
}
function loadTripById(id) { return DB.trips[id] ? localizeTrip(applyRules(clone(DB.trips[id]))) : null; }
function loadTodoById(id) { return clone(DB.todos[id] || {}); }
function loadTrip() { var id = tripId(); return id ? loadTripById(id) : null; }
function loadTodo() { var id = tripId(); return id ? loadTodoById(id) : {}; }
/* Saves return a promise that resolves to true or false. The screen already shows the new state. */
function saveTrip(t) {
  var copy = applyRules(clone(t));
  DB.trips[copy.id] = copy; if (DB.ids.indexOf(copy.id) < 0) DB.ids.push(copy.id);
  return sb.from('trips').upsert({ id: copy.id, client_email: String(copy.email || '').trim().toLowerCase(), data: copy }).then(function (r) { if (r.error) console.error(r.error); return !r.error; });
}
function saveTodo(s, id) {
  id = id || tripId(); if (!id) return Promise.resolve(false);
  DB.todos[id] = clone(s);
  return sb.from('trip_progress').upsert({ trip_id: id, state: s }).then(function (r) { if (r.error) console.error(r.error); return !r.error; });
}
function refreshProgress(id) {
  return sb.from('trip_progress').select('state').eq('trip_id', id).maybeSingle().then(function (r) { if (r.data) DB.todos[id] = r.data.state || {}; });
}
function deleteTrip(id) {
  return sb.from('trips').delete().eq('id', id).then(function (r) { if (!r.error) { delete DB.trips[id]; delete DB.todos[id]; DB.ids = DB.ids.filter(function (x) { return x !== id; }); } return !r.error; });
}

/* Trip reference code, e.g. KB-0001-UG-IND: KB + running number + country + first 3 letters of the client's first name.
   The number never changes. The guide sees the same code ending in the guide's name letters, e.g. KB-0001-UG-KEN. */
var COUNTRIES = [['Uganda', 'UG'], ['Kenya', 'KE'], ['Tanzania', 'TZ'], ['Rwanda', 'RW'], ['Burundi', 'BI'], ['Mozambique', 'MZ'], ['Ethiopia', 'ET']];
function allTrips() { return (typeof DB !== 'undefined' && DB.trips) || {}; }
function guessCountries(t) {
  function find(txt) { txt = String(txt || '').toLowerCase(); return COUNTRIES.map(function (c) { return c[0]; }).filter(function (n) { return txt.indexOf(n.toLowerCase()) >= 0; }); }
  var f = find(t.title); if (f.length) return f;
  return find([t.subtitle].concat((t.days || []).map(function (d) { return [d.place, d.title, d.desc].join(' '); })).join(' '));
}
function countryCode(t) {
  var l = Array.isArray(t.countryList) ? t.countryList : guessCountries(t);
  if (!l.length) return 'XX'; if (l.length > 1) return 'MC';
  var c = COUNTRIES.filter(function (x) { return x[0] === l[0]; })[0]; return c ? c[1] : 'XX';
}
function nameLetters(s) { return (String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z]/g, '').toUpperCase() + 'XXX').slice(0, 3); }
function normCode(c) { return String(c || '').toUpperCase().replace(/\s+/g, '').replace(/[^A-Z0-9-]/g, ''); }
function codeNumber(code) { var m = /^KB-(\d+)/.exec(normCode(code)); return m ? ('0000' + m[1]).slice(-4) : ''; }
function nextCodeNumber(excludeId) {
  var mx = 0, T = allTrips(); Object.keys(T).forEach(function (k) { if (k === excludeId) return; var n = codeNumber(T[k].code); if (n) mx = Math.max(mx, +n); });
  return ('0000' + (mx + 1)).slice(-4);
}
function makeCode(t) { return 'KB-' + (codeNumber(t.code) || nextCodeNumber(t.id)) + '-' + countryCode(t) + '-' + nameLetters(t.firstName || t.clientName); }
/* a code is taken when another trip has the same running number (or, for a hand-made code, the same text) */
function codeTaken(code, id) {
  var n = codeNumber(code), c = normCode(code), T = allTrips();
  return Object.keys(T).some(function (k) { return k !== id && (n ? codeNumber(T[k].code) === n : normCode(T[k].code) === c); });
}
/* find a trip from a full code, a guide-side code, "KB-0001" or just "0001" */
function tripByCode(input) {
  var T = allTrips(), c = normCode(input), m = /^(?:KB-)?(\d{1,4})(?:-|$)/.exec(c), n = m ? ('0000' + m[1]).slice(-4) : '';
  var k = Object.keys(T).filter(function (x) { return n ? codeNumber(T[x].code) === n : (c && normCode(T[x].code) === c); })[0];
  return k ? T[k] : null;
}
/* the code as the guide sees it: same number and country, ending in the guide's name letters */
function guideCode(t) {
  var g = t.guide || {}, nm = String(g.name || '').trim().split(/\s+/)[0];
  if (!t.code || !nm) return '';
  return normCode(t.code).replace(/-[A-Z0-9]+$/, '-' + nameLetters(nm));
}
/* A new, mostly empty trip with the standard checklist, included and excluded lists. */
function newTrip(o) {
  var slug = String(o.clientName || 'trip').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'trip';
  var id = slug + '-' + Math.random().toString(36).slice(2, 6);
  var t = clone(TRIP_TEMPLATE);
  t.id = id; t.clientName = o.clientName; t.firstName = String(o.clientName || '').split(/\s|&/)[0];
  t.email = String(o.email || '').trim().toLowerCase(); t.title = o.title; t.start = o.start || '';
  if (String(o.clientName || '').trim()) t.code = makeCode(t);
  return applyRules(t);
}
/* What the client tells their guide (stored in the client's own progress record as __info; the guide reads it). Practical things only: no medical history. */
var CLIENT_INFO = [
  { k: 'diet', g: 'About you', person: true, label: 'Dietary requirements', ph: 'Vegetarian, halal, no pork, no fish…' },
  { k: 'allergies', g: 'About you', person: true, label: 'Food allergies', ph: 'Peanuts, shellfish… or none' },
  { k: 'needs', g: 'About you', person: true, area: true, label: 'Special needs', ph: 'Step-free access, does not like the sun, extra time… (no medical details, please)' },
  { k: 'languages', g: 'About you', person: true, multi: true, label: 'Languages spoken' },
  { k: 'arrival', g: 'Your flights', label: 'Arrival flight', ph: 'Airline, flight number, date and time. For example KQ 412, 1 March, 08:40' },
  { k: 'departure', g: 'Your flights', label: 'Departure flight', ph: 'Airline, flight number, date and time' },
  { k: 'notes', g: 'Preferences', label: 'Preferences during the trip', ph: 'Early starts or slow mornings, a relaxed pace, photography stops, a favourite animal…', area: true },
  { k: 'interests', g: 'Preferences', label: 'What you love most', ph: 'Birds, big cats, photography, culture…' },
  { k: 'occasion', g: 'Preferences', label: 'A celebration on this trip?', ph: 'A birthday, an anniversary…' },
  { k: 'whatsapp', g: 'Reaching you', label: 'Best number for WhatsApp', ph: '+41 79 000 00 00', contact: true }
];
var CLIENT_LANGS = ['English', 'French', 'Spanish', 'Italian', 'German', 'Portuguese', 'Dutch', 'Swedish', 'Danish', 'Norwegian', 'Polish', 'Russian', 'Arabic', 'Mandarin', 'Japanese', 'Hindi', 'Swahili'];
/* the answers that belong to ONE person: a group fills them in once per traveller (info.people), a single traveller once (flat keys) */
var PERSON_KEYS = ['diet', 'allergies', 'needs', 'languages'];
/* phone numbers: a country-code picker (search a country) and the number; stored together as "+41 798948664" so the guide sees one number */
var COUNTRY_DIAL = 'AF93 AL355 DZ213 AD376 AO244 AG1268 AR54 AM374 AU61 AT43 AZ994 BS1242 BH973 BD880 BB1246 BY375 BE32 BZ501 BJ229 BT975 BO591 BA387 BW267 BR55 BN673 BG359 BF226 BI257 CV238 KH855 CM237 CA1 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CR506 CI225 HR385 CU53 CY357 CZ420 DK45 DJ253 DM1767 DO1809 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FJ679 FI358 FR33 GA241 GM220 GE995 DE49 GH233 GR30 GD1473 GT502 GN224 GW245 GY592 HT509 HN504 HU36 IS354 IN91 ID62 IR98 IQ964 IE353 IL972 IT39 JM1876 JP81 JO962 KZ7 KE254 KI686 KP850 KR82 XK383 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MR222 MU230 MX52 FM691 MD373 MC377 MN976 ME382 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NZ64 NI505 NE227 NG234 MK389 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1787 QA974 RO40 RU7 RW250 KN1869 LC1758 VC1784 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SK421 SI386 SB677 SO252 ZA27 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TO676 TT1868 TN216 TR90 TM993 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA379 VE58 VN84 YE967 ZM260 ZW263 HK852 MO853 GL299 FO298 GI350 RE262 JE44 GG44 IM44'.split(' ').map(function (x) { return { iso: x.slice(0, 2), dial: x.slice(2) }; });
var CALL_CODES = (function () { var seen = {}; COUNTRY_DIAL.forEach(function (c) { seen[c.dial] = 1; }); return Object.keys(seen); })();
function countryName(iso) { try { var dn = new Intl.DisplayNames([window.LANG || 'en'], { type: 'region' }); return dn.of(iso) || iso; } catch (e) { return iso; } }
function phoneParts(v) {
  var x = String(v || '').replace(/[\s().-]/g, '');
  if (/^00/.test(x)) x = '+' + x.slice(2);
  if (x.charAt(0) !== '+') return { cc: '', num: String(v || '').trim() };
  var d = x.slice(1), best = '';
  CALL_CODES.forEach(function (c) { if (d.indexOf(c) === 0 && c.length > best.length) best = c; });
  return best ? { cc: '+' + best, num: d.slice(best.length) } : { cc: '', num: x };
}
function phoneJoin(cc, num) {
  var c = String(cc || '').replace(/\D/g, ''), n = String(num || '').trim();
  return n ? (c ? '+' + c + ' ' : '') + n : '';
}
function phoneFieldHtml(id, value, numPh, extra) {
  var p = phoneParts(value);
  return '<div class="phone-pair"><div class="pp-code"><input type="hidden" id="' + id + '-cc" value="' + esc(p.cc) + '"><button type="button" class="pp-btn" data-pp aria-haspopup="listbox" aria-expanded="false" aria-label="' + esc(t('Country code')) + '"><span data-pp-t>' + esc(p.cc || '+') + '</span><i class="db-chev" aria-hidden="true"></i></button><div class="pp-pop" hidden></div></div><input id="' + id + '" class="pp-num" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="' + esc(numPh || '79 000 00 00') + '" value="' + esc(p.num) + '"' + (extra || '') + '></div>';
}
(function () {
  function closeAll(except) { [].forEach.call(document.querySelectorAll('.pp-btn[aria-expanded="true"]'), function (b) { if (b !== except) { b.setAttribute('aria-expanded', 'false'); b.nextElementSibling.hidden = true; } }); }
  function fill(pop, q) {
    var list = pop.querySelector('.pp-list'), cur = pop.parentNode.querySelector('input[type=hidden]').value.replace('+', ''), words = String(q || '').toLowerCase().replace('+', '').trim();
    var rows = pop._rows.filter(function (r) { return !words || r.name.toLowerCase().indexOf(words) >= 0 || r.dial.indexOf(words) === 0 || r.iso.toLowerCase() === words; });
    if (words) rows = rows.slice().sort(function (a, b) { return (b.name.toLowerCase().indexOf(words) === 0) - (a.name.toLowerCase().indexOf(words) === 0); });
    list.innerHTML = rows.length ? rows.map(function (r) { return '<button type="button" role="option" class="pp-opt' + (r.dial === cur ? ' on' : '') + '" data-dial="' + r.dial + '"><span>' + esc(r.name) + '</span><b>+' + r.dial + '</b></button>'; }).join('') : '<p class="pp-none">' + esc(t('No country found')) + '</p>';
  }
  function open(btn) {
    var pop = btn.nextElementSibling;
    if (!pop._rows) {
      pop._rows = COUNTRY_DIAL.map(function (c) { return { iso: c.iso, dial: c.dial, name: countryName(c.iso) }; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
      pop.innerHTML = '<input type="search" class="pp-q" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="' + esc(t('Search a country or code')) + '" aria-label="' + esc(t('Search a country or code')) + '"><div class="pp-list" role="listbox"></div>';
    }
    closeAll(btn); fill(pop, ''); pop.querySelector('.pp-q').value = '';
    btn.setAttribute('aria-expanded', 'true'); pop.hidden = false;
    var on = pop.querySelector('.pp-opt.on'); if (on) pop.querySelector('.pp-list').scrollTop = Math.max(0, on.offsetTop - 80);
    pop.querySelector('.pp-q').focus({ preventScroll: true });
  }
  function pick(opt) {
    var box = opt.closest('.pp-code'), hid = box.querySelector('input[type=hidden]'), btn = box.querySelector('.pp-btn');
    hid.value = '+' + opt.getAttribute('data-dial'); btn.querySelector('[data-pp-t]').textContent = hid.value;
    btn.setAttribute('aria-expanded', 'false'); btn.nextElementSibling.hidden = true; btn.focus();
    hid.dispatchEvent(new Event('input', { bubbles: true }));
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.pp-btn'); if (b) { if (b.getAttribute('aria-expanded') === 'true') closeAll(); else open(b); return; }
    var o = e.target.closest('.pp-opt'); if (o) { pick(o); return; }
    if (!e.target.closest('.pp-pop')) closeAll();
  });
  document.addEventListener('input', function (e) { if (e.target.classList && e.target.classList.contains('pp-q')) fill(e.target.closest('.pp-pop'), e.target.value); });
  document.addEventListener('keydown', function (e) {
    var pop = e.target.closest && e.target.closest('.pp-pop'); if (!pop) return;
    var opts = [].slice.call(pop.querySelectorAll('.pp-opt')), i = opts.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); var b = pop.previousElementSibling; closeAll(); b.focus(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); (opts[i + 1] || opts[0] || pop).focus && (opts[i + 1] || opts[0]).focus(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (i > 0) opts[i - 1].focus(); else pop.querySelector('.pp-q').focus(); }
    else if (e.key === 'Enter' && e.target.classList.contains('pp-q')) { e.preventDefault(); if (opts[0]) pick(opts[0]); }
  });
})();
/* the shared (not per-person) fields */
function clientInfoShared() { return CLIENT_INFO.filter(function (f) { return !f.person; }); }
/* a group = the admin set 2+ travellers, or the client added people */
function isGroupTrip(trip, info) { return (+(trip && trip.travellers) || 1) > 1 || !!(info && info.people && info.people.length > 1); }

var TRIP_TEMPLATE = {
  clientName: '', firstName: '', email: '', title: '', subtitle: 'Your private safari, day by day.', start: '', countries: 1, price: 0,
  guide: { name: '', base: '', bio: '', languages: [] },
  days: [{ place: '', title: 'Day 1', desc: '', stay: '', meals: '' }],
  included: ['Your guide for the whole journey', 'Accommodation as listed in the itinerary', 'All park and conservation fees', 'Airport pickups and transfers'],
  excluded: ['International flights', 'Travel and medical insurance (mandatory)', 'Personal expenses, drinks and tips'],
  payments: [
    { id: 1, amount: 0, date: '', note: 'Deposit', paid: false },
    { id: 2, amount: 0, date: '', note: 'Final balance', paid: false }
  ],
  bookings: [],
  checklist: [
    { group: 'Documents', key: 'docs', icon: 'doc', items: [
      { id: 'd1', title: 'Passport', detail: 'Valid for at least 6 months after you return.', due: 60 },
      { id: 'd3', title: 'Travel insurance', detail: 'Mandatory. Check it covers medical care and trip cancellation.', due: 30 },
      { id: 'd4', title: 'International flights', detail: 'Not included in the package.', due: 45 }
    ] },
    { group: 'Health', key: 'health', icon: 'cross', items: [
      { id: 'h1', title: 'Vaccinations and malaria advice', detail: 'Check with your travel clinic about 6 weeks before departure.', due: 42 },
      { id: 'h2', title: 'Personal medication', detail: 'Bring enough for the whole trip, plus a few spare days.' }
    ] },
    { group: 'Packing', key: 'packing', icon: 'bag', items: [
      { id: 'p1', title: 'Clothing', detail: 'Neutral colours for game drives and a warm layer for early mornings.' },
      { id: 'p3', title: 'Small US dollar notes', detail: 'Handy for tips and small purchases.', due: 7 }
    ] }
  ],
  contact: { whatsapp: '+41 78 611 23 30', email: 'reservations@kabanisafaris.com' }
};

/* checklist text that follows the payments, e.g. the balance reminder */
function itemDetail(trip, i) {
  if (i.dynamic === 'balance') {
    var left = Math.max(0, trip.price - paidSum(trip)), last = trip.payments[trip.payments.length - 1];
    return left === 0 ? t('Fully paid. Thank you!') : t('{amount} due by {date}, {n} days before departure. Contact Rafael to pay.', { amount: chf(left), date: fmt(parseISO(last.date), { day: 'numeric', month: 'long', year: 'numeric' }), n: finalDays(trip) });
  }
  return t(i.detail);
}

function chf(n) { return 'CHF ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '’'); }
function parseISO(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function addDays(iso, n) { var d = parseISO(iso); d.setDate(d.getDate() + n); return d; }
function fmt(d, o) { return d.toLocaleDateString(window.LOCALE || 'en-GB', o || { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function toISO(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function todayISO() { return toISO(new Date()); }
function todayDate() { return parseISO(todayISO()); }
function daysUntil(iso) { return Math.round((parseISO(iso) - todayDate()) / 86400000); }

/* ---- payment rules: the last payment is the final balance. Its date and amount fill themselves in. ---- */
function finalDays(t) { return (t.finalDueDays == null || t.finalDueDays === '' || isNaN(+t.finalDueDays)) ? 14 : +t.finalDueDays; }
function finalWarn(t) { var w = (t.finalWarnDays == null || t.finalWarnDays === '' || isNaN(+t.finalWarnDays)) ? 20 : +t.finalWarnDays; return Math.max(w, finalDays(t)); }
function applyRules(t) {
  if (!t.payments) t.payments = [];
  while (t.payments.length < 2) t.payments.push({ id: Date.now() + t.payments.length, amount: 0, date: '', note: 'Final balance', paid: false });
  var last = t.payments[t.payments.length - 1], others = 0;
  t.payments.slice(0, -1).forEach(function (p) { others += +p.amount || 0; });
  last.amount = Math.max(0, (+t.price || 0) - others);
  if (t.start) last.date = toISO(addDays(t.start, -finalDays(t)));
  return t;
}

/* ---- signals: orange when a deadline is close, red once it has passed ---- */
function sig(t, deadline, warnFrom) {
  if (!t.start || daysUntil(t.start) < 0) return null;
  var now = todayDate(), d = Math.round((deadline - now) / 86400000);
  if (d < 0) return { level: 'late', days: -d };
  if (now >= warnFrom) return { level: 'soon', days: d };
  return null;
}
function sigText(s) {
  if (s.level === 'late') return tn(s.days, '{n} day overdue', '{n} days overdue');
  return s.days === 0 ? t('Due today') : tn(s.days, 'Due in {n} day', 'Due in {n} days');
}
function sigChip(s) { return '<span class="chip ' + s.level + '"><i class="dot"></i>' + sigText(s) + '</span>'; }
function paySignal(t, i) {
  var p = t.payments[i]; if (!p || p.paid || !p.date) return null;
  var last = i === t.payments.length - 1;
  return sig(t, parseISO(p.date), last ? addDays(t.start, -finalWarn(t)) : addDays(p.date, -7));
}
/* a checklist item can carry a rule: it must be ticked N days before departure */
function itemRule(t, it) {
  if (it.due == null || it.due === '' || isNaN(+it.due) || !t.start) return null;
  var due = +it.due, warn = (it.warn == null || it.warn === '' || isNaN(+it.warn)) ? due + 7 : Math.max(+it.warn, due);
  return { due: due, warn: warn, deadline: addDays(t.start, -due), from: addDays(t.start, -warn) };
}
function itemSignal(t, todo, it) {
  if (it.dynamic === 'balance') { if (paidSum(t) >= t.price) return null; return paySignal(t, t.payments.length - 1); }
  if (todo[it.id]) return null;
  var r = itemRule(t, it); return r ? sig(t, r.deadline, r.from) : null;
}
/* everything that needs the client's attention right now, most urgent first */
function alerts(trip, todo) {
  var out = [];
  trip.payments.forEach(function (p, i) { var s = paySignal(trip, i); if (s) out.push({ s: s, where: 'pricing', ref: 'pay:' + i, label: t(p.note) + ', ' + chf(p.amount) }); });
  trip.checklist.forEach(function (g) { g.items.forEach(function (it) { if (it.dynamic) return; var s = itemSignal(trip, todo, it); if (s) out.push({ s: s, where: 'trip', ref: 'item:' + it.id, label: t(it.title) }); }); });
  return out.sort(function (a, b) {
    var la = a.s.level === 'late', lb = b.s.level === 'late';
    if (la !== lb) return la ? -1 : 1;
    return la ? b.s.days - a.s.days : a.s.days - b.s.days;
  });
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

function paidSum(t) { return t.payments.reduce(function (s, p) { return s + (p.paid ? +p.amount : 0); }, 0); }
function todoStats(t, todo) {
  var total = 0, done = 0;
  t.checklist.forEach(function (g) { g.items.forEach(function (i) { total++; if (todo[i.id]) done++; }); });
  return { total: total, done: done };
}
/* The guide's to-do list. Due dates follow the trip: "days" counts from the first day ('start') or the last day ('end'),
   so the dates move by themselves when the departure moves. A trip with a guide gets this list automatically until Rafael edits it. */
var GUIDE_TASKS_DEFAULT = [
  { id: 'd1', title: 'Read the itinerary and the client\'s departure details (flights, food, special needs, preferences)', rel: { ref: 'start', days: -35 } },
  { id: 'd2', title: 'Check the dietary needs and allergies with every lodge and camp', rel: { ref: 'start', days: -21 } },
  { id: 'd3', title: 'Confirm the park permits and entry times', rel: { ref: 'start', days: -14 } },
  { id: 'd4', title: 'Check the vehicle: service, tyres, spare wheel, fuel, first-aid kit, water, charging cables', rel: { ref: 'start', days: -7 } },
  { id: 'd5', title: 'Prepare cash or mobile money for small expenses, if you think it might be useful', rel: { ref: 'start', days: -7 } },
  { id: 'd6', title: 'Contact the client: say hello, confirm the pickup place and time, check their flight, and share the weather and road conditions for the first days', rel: { ref: 'start', days: -4 } },
  { id: 'd7', title: 'Tell Kabani Safaris straight away about any change, delay or problem', rel: { ref: 'start', days: 0 } },
  { id: 'd8', title: 'Send the photos to the client', rel: { ref: 'end', days: 2 } },
  { id: 'd9', title: 'Post the photos and tag Kabani Safaris', rel: { ref: 'end', days: 3 } },
  { id: 'd10', title: 'Send Kabani Safaris your receipts and final expenses', rel: { ref: 'end', days: 3 } },
  { id: 'd11', title: 'Note what could be improved for the next group', rel: { ref: 'end', days: 3 } }
];
function guideTasksOf(t) { return Array.isArray(t.guideTasks) ? t.guideTasks : (t.guide && (t.guide.guideId || t.guide.name) ? GUIDE_TASKS_DEFAULT : []); }
function tripEndISO(t) { return t.start && t.days && t.days.length ? toISO(addDays(t.start, t.days.length - 1)) : t.start || ''; }
function taskDue(t, k) {
  if (k.rel && t.start) { var base = k.rel.ref === 'end' ? tripEndISO(t) : t.start; return toISO(addDays(base, k.rel.days)); }
  return k.due || '';
}
function taskWhen(k) {
  if (!k.rel) return '';
  var n = Math.abs(k.rel.days), e = k.rel.ref === 'end';
  if (!e && k.rel.days === 0) return 'on the first day';
  return n + (n === 1 ? ' day ' : ' days ') + (e ? 'after the trip' : k.rel.days < 0 ? 'before departure' : 'after departure');
}
/* which part of the trip a task belongs to */
function taskPhase(t, k) {
  if (k.rel) return k.rel.ref === 'end' ? 'after' : k.rel.days >= 0 ? 'during' : 'before';
  var d = k.due; if (!d || !t.start) return 'before';
  return d < t.start ? 'before' : d <= tripEndISO(t) ? 'during' : 'after';
}
/* a booking counts as confirmed when Kabani Safaris confirmed it OR the tour guide ticked it in the guide portal (kept in the client's progress record as __bk) */
function bookingKey(b) { return String(b.id || b.name || ''); }
function guideTick(b, todo) { return !!(todo && todo.__bk && todo.__bk[bookingKey(b)]); }
function bookingOk(b, todo) { return b.status === 'confirmed' || guideTick(b, todo); }
function readiness(t, todo) {
  var pay = t.price ? Math.min(1, paidSum(t) / t.price) : 0;
  var bk = t.bookings.length ? t.bookings.filter(function (b) { return bookingOk(b, todo); }).length / t.bookings.length : 0;
  var ts = todoStats(t, todo), td = ts.total ? ts.done / ts.total : 0;
  return { pay: pay, book: bk, todo: td, total: Math.round(((pay + bk + td) / 3) * 100) };
}
/* One colour per topic. Red, orange and yellow stay reserved for deadline signals. */
var TOPICS = [{ k: 'pay', label: 'Payments', icon: 'wallet' }, { k: 'book', label: 'Bookings', icon: 'bed' }, { k: 'todo', label: 'Checklist', icon: 'list' }];
function topicBars(r, withLabels) {
  return '<div class="tb' + (withLabels ? ' lab' : '') + '" role="group" aria-label="' + t('Readiness by topic') + '">' + TOPICS.map(function (tp) {
    var p = Math.round(r[tp.k] * 100), lb = t(tp.label);
    return '<div class="tb-row t-' + tp.k + '" title="' + lb + ' ' + p + '%"><span class="tb-ic">' + icon(tp.icon) + '</span>' + (withLabels ? '<span class="tb-l">' + lb + '</span>' : '<span class="sr">' + lb + '</span>') +
      '<span class="tb-bar"><i style="width:' + p + '%"></i></span><span class="tb-p">' + p + '%</span></div>';
  }).join('') + '</div>';
}
function stamps(trip, todo) {
  var r = readiness(trip, todo);
  var docs = trip.checklist.filter(function (g) { return g.key === 'docs'; })[0];
  var docsDone = docs ? docs.items.every(function (i) { return todo[i.id]; }) : false;
  var stays = trip.bookings.filter(function (b) { return b.kind === 'stay'; });
  return [
    { key: 'deposit', icon: 'star', label: t('Deposit paid'), on: paidSum(trip) > 0 },
    { key: 'stays', icon: 'bed', label: t('Stays confirmed'), on: stays.length > 0 && stays.every(function (b) { return bookingOk(b, todo); }) },
    { key: 'docs', icon: 'doc', label: t('Documents ready'), on: docsDone },
    { key: 'ready', icon: 'flag', label: t('Ready to go'), on: r.total === 100 }
  ];
}

function toast(msg) {
  var el = document.getElementById('toast');
  if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove('show'); }, 3200);
}

function initMenu() {
  var b = document.querySelector('.menu-toggle'), s = document.querySelector('.sidebar'), bd = document.querySelector('.sidebar-backdrop'), c = document.querySelector('.sidebar-close');
  if (!b || !s || !bd || !c) return;
  function set(o) { s.classList.toggle('open', o); bd.classList.toggle('show', o); b.setAttribute('aria-expanded', o ? 'true' : 'false'); document.body.classList.toggle('menu-open', o); }
  b.addEventListener('click', function () { set(true); });
  c.addEventListener('click', function () { set(false); });
  bd.addEventListener('click', function () { set(false); });
  s.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 768) set(false); });
}
document.addEventListener('DOMContentLoaded', function () { paintIcons(); initMenu(); });
