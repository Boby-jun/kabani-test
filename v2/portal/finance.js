/* Money and contracts (admin only). Costs and guides live in their own tables, never inside a trip,
   because a client can read their own trip row. Rates come from the European Central Bank through
   frankfurter.dev: only a currency code and a date are sent, no names, no amounts. */
var FIN = { guides: {}, costs: {}, items: {}, ready: false, error: '', itemsError: '' };
var FX = { latest: {}, hist: {}, date: {} };      /* CHF per 1 unit of a currency */
var FX_URL = 'https://api.frankfurter.dev/v1/';
var CURRENCIES = ['CHF', 'EUR', 'USD', 'GBP', 'KES', 'UGX', 'TZS', 'RWF', 'ZAR'];

function uid(p) { return p + '-' + Math.random().toString(36).slice(2, 9); }
function financeLoad() {
  return Promise.all([sb.from('guides').select('id,data'), sb.from('trip_costs').select('id,trip_id,data')]).then(function (rs) {
    if (rs[0].error || rs[1].error) throw (rs[0].error || rs[1].error);
    FIN.guides = {}; FIN.costs = {};
    rs[0].data.forEach(function (r) { r.data.id = r.id; FIN.guides[r.id] = r.data; });
    rs[1].data.forEach(function (r) { r.data.id = r.id; r.data.tripId = r.trip_id; costNormalize(r.data); FIN.costs[r.id] = r.data; });
    FIN.ready = true;
  }).catch(function (e) { console.error(e); FIN.error = 'The money tables are not set up in the database yet.'; });
}
/* hotels and park fees (table cost_items); loaded only by the Database page */
function itemsLoad() {
  return sb.from('cost_items').select('id,category,data').then(function (r) {
    if (r.error) { console.error(r.error); FIN.itemsError = 'Operators, hotels and park fees are not set up in the database yet.'; return; }
    FIN.items = {}; r.data.forEach(function (x) { x.data.id = x.id; x.data.category = x.category; FIN.items[x.id] = x.data; });
  });
}
function saveItem(it) { var d = clone(it); delete d.id; delete d.category; return sb.from('cost_items').upsert({ id: it.id, category: it.category, data: d }).then(function (r) { if (r.error) console.error(r.error); return !r.error; }); }
function deleteItem(id) { return sb.from('cost_items').delete().eq('id', id).then(function (r) { return !r.error; }); }
function saveGuide(g) { var c = clone(g); delete c.id; delete c.category; return sb.from('guides').upsert({ id: g.id, data: c }).then(function (r) { if (r.error) console.error(r.error); return !r.error; }); }
function deleteGuide(id) { return sb.from('guides').delete().eq('id', id).then(function (r) { return !r.error; }); }
function saveCost(c) { costSync(c); var d = clone(c); delete d.id; delete d.tripId; return sb.from('trip_costs').upsert({ id: c.id, trip_id: c.tripId, data: d }).then(function (r) { if (r.error) console.error(r.error); return !r.error; }); }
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

/* ---- supplier costs: a total paid in one or more payments (c.pays). Older costs had one payment inside the cost itself. ---- */
function costNormalize(c) {
  if (Array.isArray(c.pays)) return c;
  c.pays = [{ id: uid('p'), amount: c.amount === '' || c.amount == null ? '' : +c.amount, due: c.due || '', paid: !!c.paid, paidOn: c.paidOn || '', rate: c.rate == null ? '' : c.rate, rateManual: !!c.rateManual }];
  return c;
}
function costSync(c) {
  costNormalize(c); var ps = c.pays;
  c.paid = ps.length > 0 && ps.every(function (p) { return p.paid; });
  c.paidOn = ps.filter(function (p) { return p.paid && p.paidOn; }).map(function (p) { return p.paidOn; }).sort().pop() || '';
  c.due = ps.filter(function (p) { return !p.paid && p.due; }).map(function (p) { return p.due; }).sort()[0] || '';
}
/* What one payment is worth in CHF: a paid payment is fixed at the rate of the day; an open one follows today's rate (or a rate typed by you). */
function payChf(c, p) {
  var cur = cleanCur(c.currency), a = +p.amount || 0;
  if (cur === 'CHF') return { v: a, est: false, rate: 1 };
  var r = p.paid ? +p.rate : (p.rateManual && +p.rate ? +p.rate : FX.latest[cur]);
  if (!r) return { v: null, est: !p.paid, rate: null };
  return { v: a * r, est: !p.paid, rate: r };
}
/* A whole cost: the total agreed, what is paid, what is still to pay (in its own currency and in CHF). The part of the total
   that is not yet scheduled in a payment counts as still to pay, at today's rate. */
function costTotals(c) {
  costNormalize(c);
  var cur = cleanCur(c.currency), total = +c.amount || 0, sched = 0, paidA = 0, paidV = 0, owedV = 0, est = false, unknown = 0;
  c.pays.forEach(function (p) {
    var a = +p.amount || 0, v = payChf(c, p); sched += a; if (p.paid) paidA += a;
    if (v.v == null) { if (a) unknown++; return; }
    if (p.paid) paidV += v.v; else { owedV += v.v; if (v.est) est = true; }
  });
  var rest = Math.max(0, total - sched);
  if (rest) { var r = cur === 'CHF' ? 1 : FX.latest[cur]; if (r) { owedV += rest * r; if (cur !== 'CHF') est = true; } else unknown++; }
  var owedA = Math.max(total, sched) - paidA;
  return { cur: cur, total: Math.max(total, sched), paidA: paidA, owedA: owedA, paidV: paidV, owedV: owedV, v: paidV + owedV, est: est, unknown: unknown, rest: rest, over: Math.max(0, sched - total) };
}
function tripCosts(tripId) { return Object.keys(FIN.costs).map(function (k) { return FIN.costs[k]; }).filter(function (c) { return c.tripId === tripId; }).sort(function (a, b) { return String(a.supplier || '~').localeCompare(String(b.supplier || '~')); }); }
/* Money out for one trip: every cost in CHF, what is paid, what is still to pay, and the next payment due. */
function tripOut(t) {
  var cs = tripCosts(t.id), o = { cost: 0, paid: 0, owe: 0, count: cs.length, unknown: 0, est: false, next: null };
  cs.forEach(function (c) {
    var x = costTotals(c); o.cost += x.v; o.paid += x.paidV; o.owe += x.owedV; o.unknown += x.unknown; if (x.est) o.est = true;
    c.pays.forEach(function (p) {
      if (p.paid || !(+p.amount)) return;
      var n = { date: p.due || '', who: c.supplier || c.label || 'Supplier', amount: +p.amount, cur: cleanCur(c.currency) };
      if (!o.next || String(n.date || '9999') < String(o.next.date || '9999')) o.next = n;
    });
  });
  return o;
}
/* Money in for one trip: the instalments the client agreed to, ticked inside the trip. */
function tripIn(t) {
  var ps = t.payments || [], i = { price: +t.price || 0, recv: 0, toCome: 0, next: null };
  ps.forEach(function (p) {
    var a = +p.amount || 0; if (!a) return;
    if (p.paid) i.recv += a; else { i.toCome += a; if (!i.next || String(p.date || '9999') < String(i.next.date || '9999')) i.next = { date: p.date || '', note: p.note || 'Payment', amount: a }; }
  });
  return i;
}
/* Margin for one trip: the agreed client price minus all costs in CHF. */
function tripMargin(t) {
  var o = tripOut(t), price = +t.price || 0, m = price - o.cost;
  return { price: price, cost: o.cost, margin: m, pct: price ? m / price * 100 : null, count: o.count, paid: o.paid, owe: o.owe, unknown: o.unknown, est: o.est, next: o.next };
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
