/* Money and contracts (admin only). Costs and guides live in their own tables, never inside a trip,
   because a client can read their own trip row. Rates come from the European Central Bank through
   frankfurter.dev: only a currency code and a date are sent, no names, no amounts. */
var FIN = { guides: {}, costs: {}, ready: false, error: '' };
var FX = { latest: {}, hist: {}, date: {} };      /* CHF per 1 unit of a currency */
var FX_URL = 'https://api.frankfurter.dev/v1/';
var CURRENCIES = ['CHF', 'EUR', 'USD', 'GBP', 'KES', 'UGX', 'TZS', 'RWF', 'ZAR'];

function uid(p) { return p + '-' + Math.random().toString(36).slice(2, 9); }
function financeLoad() {
  return Promise.all([sb.from('guides').select('id,data'), sb.from('trip_costs').select('id,trip_id,data')]).then(function (rs) {
    if (rs[0].error || rs[1].error) throw (rs[0].error || rs[1].error);
    FIN.guides = {}; FIN.costs = {};
    rs[0].data.forEach(function (r) { r.data.id = r.id; FIN.guides[r.id] = r.data; });
    rs[1].data.forEach(function (r) { r.data.id = r.id; r.data.tripId = r.trip_id; FIN.costs[r.id] = r.data; });
    FIN.ready = true;
  }).catch(function (e) { console.error(e); FIN.error = 'The money tables are not set up in the database yet.'; });
}
function saveGuide(g) { var c = clone(g); delete c.id; return sb.from('guides').upsert({ id: g.id, data: c }).then(function (r) { if (r.error) console.error(r.error); return !r.error; }); }
function deleteGuide(id) { return sb.from('guides').delete().eq('id', id).then(function (r) { return !r.error; }); }
function saveCost(c) { var d = clone(c); delete d.id; delete d.tripId; return sb.from('trip_costs').upsert({ id: c.id, trip_id: c.tripId, data: d }).then(function (r) { if (r.error) console.error(r.error); return !r.error; }); }
function deleteCost(id) { return sb.from('trip_costs').delete().eq('id', id).then(function (r) { return !r.error; }); }

/* ---- exchange rates ---- */
function cleanCur(s) { return String(s || '').trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3); }
/* Resolves to a rate (CHF per 1 unit) or null when the currency is not published by the ECB or the lookup fails. */
function fxRate(cur, iso) {
  cur = cleanCur(cur); if (cur.length !== 3) return Promise.resolve(null);
  if (cur === 'CHF') return Promise.resolve(1);
  var today = todayISO(), key = cur + '|' + (iso && iso < today ? iso : 'latest');
  if (key in FX.hist) return Promise.resolve(FX.hist[key]);
  var path = (iso && iso < today ? iso : 'latest') + '?base=' + cur + '&symbols=CHF';
  return fetch(FX_URL + path).then(function (r) { if (r.ok) return r.json(); if (r.status === 404 || r.status === 422) return {}; throw new Error('rate lookup failed'); }).then(function (j) {
    var v = j && j.rates && j.rates.CHF ? +j.rates.CHF : null; FX.hist[key] = v; if (v && j.date) FX.date[key] = j.date;
    if (v && key.slice(-6) === 'latest') FX.latest[cur] = v; return v;
  }).catch(function () { return null; });   /* a network failure is not remembered, so the next try asks again */
}
function fxDate(cur, iso) { var today = todayISO(); return FX.date[cleanCur(cur) + '|' + (iso && iso < today ? iso : 'latest')] || ''; }

/* ---- what a cost is worth in CHF: paid costs are fixed at the rate of the day; open costs follow today's rate ---- */
function costChf(c) {
  var cur = cleanCur(c.currency), a = +c.amount || 0;
  if (cur === 'CHF') return { v: a, est: false, rate: 1 };
  var r = c.paid ? +c.rate : (c.rateManual && +c.rate ? +c.rate : FX.latest[cur]);
  if (!r) return { v: null, est: !c.paid, rate: null };
  return { v: a * r, est: !c.paid, rate: r };
}
function tripCosts(tripId) { return Object.keys(FIN.costs).map(function (k) { return FIN.costs[k]; }).filter(function (c) { return c.tripId === tripId; }).sort(function (a, b) { return String(a.due || '9999').localeCompare(String(b.due || '9999')); }); }
/* Margin for one trip: the agreed client price minus all costs in CHF. */
function tripMargin(t) {
  var cs = tripCosts(t.id), cost = 0, unknown = 0, open = 0, est = false;
  cs.forEach(function (c) { var v = costChf(c); if (!c.paid) open++; if (v.v == null) unknown++; else { cost += v.v; if (v.est) est = true; } });
  var price = +t.price || 0, m = price - cost;
  return { price: price, cost: cost, margin: m, pct: price ? m / price * 100 : null, count: cs.length, open: open, unknown: unknown, est: est };
}
function grp(n) { return Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u2019'); }
function money(n, cur) { return (cur || 'CHF') + ' ' + (n < 0 && Math.round(n) !== 0 ? '\u2212' : '') + grp(n); }
function signed(n) { return (n < 0 && Math.round(n) !== 0 ? '\u2212' : '') + 'CHF ' + grp(n); }

/* ---- guide contracts: orange when renewal is within 60 days, red once expired ---- */
var RENEW_DAYS = 60;
function contractSignal(g) {
  var c = g.contract || {};
  if (c.status === 'signed' && c.expires) {
    var d = daysUntil(c.expires);
    if (d < 0) return { level: 'late', text: 'Expired ' + (-d) + (d === -1 ? ' day' : ' days') + ' ago', d: d };
    if (d <= RENEW_DAYS) return { level: 'soon', text: 'Renew in ' + d + (d === 1 ? ' day' : ' days'), d: d };
    return { level: 'ok', text: 'Valid until ' + fmt(parseISO(c.expires), { day: 'numeric', month: 'short', year: 'numeric' }), d: d };
  }
  if (c.status === 'signed') return { level: 'ok', text: 'Signed, no end date', d: 99999 };
  if (c.status === 'sent') return { level: 'wait', text: 'Sent, waiting for signature', d: 99998 };
  return { level: 'none', text: 'No contract yet', d: 99999 };
}
