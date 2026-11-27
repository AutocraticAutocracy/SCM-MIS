/* Live patchers for the report pages: each takes the approved layout and refills it from the current data (S). */
(function () {
  'use strict';
  var NAVY = '#14213D', YEL = '#F2B705', RED = '#B3261E', GRN = '#1B7F3A', GREY = '#9CA3AF', BLUE = '#3E6CA8', ORG = '#D9822B';
  var U; // utilities from app.js
  function esc(s) { return U.esc(s); }
  function sum(a, f) { var s = 0; (a || []).forEach(function (x) { s += f ? f(x) : x; }); return s; }
  function cr(v) { return '₹' + (v / 1e7).toFixed(2) + ' Cr'; }
  function L1(v) { return v ? '₹' + (v / 1e5).toFixed(1) + ' L' : '–'; }
  function L0(v) { return v ? '₹' + Math.round(v / 1e5) + ' L' : '–'; }
  function L2(v) { return v ? '₹' + (v / 1e5).toFixed(2) + ' L' : '–'; }
  function amt(v) { return Math.abs(v) >= 1e7 ? cr(v) : L1(v); }
  function pc(v, d) { return v == null || !isFinite(v) ? '–' : v.toFixed(d == null ? 1 : d) + '%'; }
  function n0(v) { return Math.round(v || 0).toLocaleString('en-IN'); }
  function chg(cur, prev) { if (!prev) return ['–', '']; var c = 100 * (cur / prev - 1); return [(c >= 0 ? '+' : '') + Math.round(c) + '%', c >= 0 ? 'up' : 'dn']; }
  function fam(s) { return String(s || '').replace(/ Family$/, '').replace(/^\(items directly in the family above\)$/, 'Direct items'); }
  function first(s) { var p = String(s || '').trim().split(/\s+/); if (!p[0]) return '(No SPOC)'; if (/^\(no/i.test(p[0])) return 'No SPOC'; return p[0].length <= 2 && p[1] ? p[0] + ' ' + p[1] : p[0]; }
  function noS(k) { return /^\(?no spoc/i.test(String(k || '')); }
  function shortV(n, k) { var s = String(n || '').replace(/[,.]?\s*(PVT\.?\s*LTD\.?|PRIVATE\s+LIMITED|LIMITED|LTD\.?|CO\.?,?\s*LTD\.?|CO\.?\s*,?\s*LTD|INDIA)\.?\s*$/i, '').replace(/[,.]?\s*(PVT\.?|PRIVATE|CO\.?)\s*$/i, '').trim(); k = k || 30; return s.length > k ? s.slice(0, k - 1) + '…' : s; }
  function rt(v) { return v >= 1000 ? n0(v) : v.toFixed(2); }
  function short(s, k) { s = String(s || ''); return s.length > k ? s.slice(0, k - 1) + '…' : s; }

  // ---------- DOM helpers ----------
  function panel(b, n) { var els = b.querySelectorAll('.ph .n'); for (var i = 0; i < els.length; i++) if (els[i].textContent.trim() === String(n)) return els[i].closest('.p'); return null; }
  function tiles(b) { var g = b.querySelector('.b > div:nth-of-type(2)'); return g ? g.querySelectorAll(':scope > .p') : []; }
  function T(b, i, val, sub, opt) { var t = tiles(b)[i]; if (t) U.setTile(t, val, sub, opt || {}); }
  function cell(c, i) { if (c && typeof c === 'object' && !Array.isArray(c)) return '<td' + (c.c ? ' class="' + c.c + '"' : '') + '>' + c.h + '</td>'; return '<td' + (i === 0 ? ' class="l"' : '') + '>' + (c == null ? '' : c) + '</td>'; }
  function rows(p, arr, tot, ti) {
    if (!p) return; var t = p.querySelectorAll('table')[ti || 0]; if (!t) return;
    var trs = t.querySelectorAll('tr'); for (var i = trs.length - 1; i >= 1; i--) trs[i].remove();
    var h = arr.map(function (r) { return '<tr>' + r.map(cell).join('') + '</tr>'; }).join('');
    if (tot) h += '<tr class="tot">' + tot.map(cell).join('') + '</tr>';
    t.insertAdjacentHTML('beforeend', h);
  }
  function setSvg(p, svg) { if (!p) return; var s = p.querySelector('svg'); if (s) s.outerHTML = svg; }
  function setSmall(p, text) { if (!p) return; var s = p.querySelector('.ph small'); if (s) s.textContent = text; }
  function note(p, html) { if (!p) return; var n = p.querySelector('.note'); if (n) n.innerHTML = html; }
  function L(c) { return { h: esc(c), c: 'l' }; }
  function W(c) { return { h: esc(c), c: 'w' }; }
  function E(c) { return { h: c, c: '' }; }
  function upd(c) { return { h: c[0], c: c[1] }; }
  function pill(k, t) { return '<span class="pill ' + k + '">' + esc(t) + '</span>'; }

  // ---------- charts ----------
  function hbar(data, opt) {
    opt = opt || {}; var n = data.length, H = 5 + 19 * n + 2, mx = Math.max.apply(null, data.map(function (d) { return d.v; }).concat([1e-9])), lw = opt.lw || 60, span = opt.span || 350;
    var s = '<svg class="chart" viewBox="0 0 480 ' + H + '" role="img" aria-label="bar chart">';
    data.forEach(function (d, i) {
      var y = 5 + 19 * i, w = span * Math.max(0, d.v) / mx;
      s += '<text x="' + (lw - 6) + '" y="' + (y + 9.9).toFixed(1) + '" text-anchor="end" font-size="10.5" font-family="Barlow">' + esc(d.l) + '</text><rect x="' + lw + '" y="' + y + '" width="' + w.toFixed(1) + '" height="13" fill="' + (d.c || NAVY) + '"/><text x="' + (lw + w + 5).toFixed(1) + '" y="' + (y + 9.9).toFixed(1) + '" font-size="10.5" font-weight="600" font-family="Barlow">' + esc(d.t) + '</text>';
    });
    return s + '</svg>';
  }
  function cols(labels, series, opt) {
    opt = opt || {}; var W = 560, H = opt.h || 140, x0 = 34, x1 = 554, y0 = H - 18, y1 = 12;
    var tots = labels.map(function (_, i) { return sum(series, function (s) { return s.v[i] || 0; }); }), mx = Math.max.apply(null, tots.concat([1e-9])) * 1.08;
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="column chart">';
    for (var g = 0; g <= 4; g++) { var y = y0 - (y0 - y1) * g / 4; s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#E5E7EB" stroke-width="1"/><text x="30" y="' + (y + 3).toFixed(1) + '" text-anchor="end" font-size="9" font-family="Barlow">' + (mx * g / 4).toFixed(opt.dec == null ? 1 : opt.dec) + '</text>'; }
    var gw = (x1 - x0) / labels.length, bw = Math.min(39, gw * 0.6);
    labels.forEach(function (l, i) {
      var cx = x0 + gw * (i + 0.5), y = y0;
      series.forEach(function (sr) { var h = (y0 - y1) * (sr.v[i] || 0) / mx; y -= h; s += '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + sr.c + '"/>'; });
      s += '<text x="' + cx.toFixed(1) + '" y="' + (y - 3).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="600" font-family="Barlow">' + esc(opt.fmt ? opt.fmt(tots[i]) : Math.round(tots[i])) + '</text><text x="' + cx.toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="9.5" font-family="Barlow">' + esc(l) + '</text>';
    });
    return s + '</svg>';
  }

  // ---------- shared calculations ----------
  function base(S) {
    var M = U.metrics(), V = (S.vendors || []).slice().sort(function (a, b) { return b.t - a.t; }), VT = sum(V, function (x) { return x.t; });
    var mlab = (S.month && S.month.labels || []).map(function (l, i) { return l.slice(0, 3) + (/part/i.test((S.month.status || [])[i] || '') ? '*' : ''); });
    var I1 = (S.xf || []).filter(function (x) { return x.lv === 'I1'; }), I1T = sum(I1, function (x) { return x.v; });
    var i1 = function (re) { return I1.filter(function (x) { return re.test(x.f1); })[0] || { v: 0, prev: 0, it: 0, pos: 0 }; };
    var spoc = {}; V.forEach(function (v) { var k = v.s || '(No SPOC)'; var o = spoc[k] = spoc[k] || { k: k, ven: 0, pos: 0, ln: 0, t: 0, dom: 0, imp: 0, jw: 0, cap: 0, nw: 0, cr: 0 }; o.ven++; o.pos += v.pos; o.ln += v.ln || 0; o.t += v.t; o.dom += v.dom; o.imp += v.imp; o.jw += v.jw; o.cap += v.cap; if (/new/i.test(v.st)) o.nw++; if (v.cd > 0) o.cr += v.t; });
    var SP = Object.keys(spoc).map(function (k) { return spoc[k]; }).sort(function (a, b) { return b.t - a.t; });
    var pr = S.price || {}, prs = {}; (pr.spoc || []).forEach(function (x) { prs[x.k] = x; });
    var reg = S.reg || {};
    var per = U.period(); var pm = per.match(/(\d+ \w{3}) – (\d+ \w{3})/); var span = pm ? pm[1] + ' – ' + pm[2] : 'period to date';
    return { M: M, V: V, VT: VT, mlab: mlab, I1: I1, I1T: I1T, i1: i1, SP: SP, prs: prs, pr: pr, reg: reg, span: span };
  }
  var BK = [['None recorded (0)', '0 / not set', -1, 0], ['1–30 days', '1–30', 0, 30], ['31–45 days', '31–45', 30, 45], ['46–60 days', '46–60', 45, 60], ['61–90 days', '61–90', 60, 90], ['Above 90 days', '90+', 90, 1e9]];
  function buckets(V) { return BK.map(function (b) { var a = V.filter(function (v) { return (v.cd || 0) > b[2] && (v.cd || 0) <= b[3]; }); return { l: b[0], s: b[1], n: a.length, v: sum(a, function (x) { return x.t; }) }; }); }

  var P = {};

  // ===== Spend by Category & Family =====
  P.pm01 = function (b, S) {
    var X = base(S), M = X.M, rm = X.i1(/raw material/i), trd = X.i1(/trading/i), rd = X.i1(/r&d/i), oth = X.i1(/charges/i), fg = X.i1(/^FG Family/i);
    var I2 = (S.xf || []).filter(function (x) { return x.lv === 'I2' && x.v > 0; }), I3 = (S.xf || []).filter(function (x) { return x.lv === 'I3' && x.v > 0; });
    var boc = I2.filter(function (x) { return /raw material/i.test(x.f1) && /bought out/i.test(x.f2); })[0] || { v: 0 };
    T(b, 0, cr(M.tot), X.span + ' · before tax', { amt: M.tot });
    T(b, 1, cr(X.I1T), 'family export base', { amt: X.I1T });
    T(b, 2, pc(100 * rm.v / X.I1T), cr(rm.v) + ' · ' + n0(rm.it) + ' items');
    T(b, 3, pc(100 * trd.v / X.I1T), cr(trd.v) + ' · ' + n0(trd.it) + ' items');
    T(b, 4, cr(rd.v), pc(100 * rd.v / X.I1T) + (rd.prev ? ' · ' + chg(rd.v, rd.prev)[0] + ' vs prev.' : ''), { amt: rd.v });
    T(b, 5, L1(oth.v), pc(100 * oth.v / X.I1T) + ' · ' + n0(oth.pos) + ' POs', { amt: oth.v });
    T(b, 6, String(I3.length), 'level-3 families with POs');
    T(b, 7, pc(rm.v ? 100 * boc.v / rm.v : 0), cr(boc.v) + ' bought-out parts');
    var code = function (f) { return /raw/i.test(f) ? '1' : /^SFG/i.test(f) ? '2' : /^FG Fam/i.test(f) ? '3' : /charges/i.test(f) ? '4' : /r&d/i.test(f) ? '5' : /trading/i.test(f) ? '6' : '–'; };
    var i1s = X.I1.slice().sort(function (a, b) { return b.v - a.v; }), prevT = sum(i1s, function (x) { return x.prev; });
    rows(panel(b, 1), i1s.map(function (x) { return [esc(fam(x.f1)), code(x.f1), L1(x.v), pc(100 * x.v / X.I1T), n0(x.pos), n0(x.ln), n0(x.ven), n0(x.it), L1(x.prev), upd(chg(x.v, x.prev))]; }), ['Total', '', L1(X.I1T), '100%', '', '', '', '', L1(prevT), upd(chg(X.I1T, prevT))]);
    var i3 = I3.filter(function (x) { return /raw material/i.test(x.f1); }).sort(function (a, b) { return b.v - a.v; }).slice(0, 16);
    rows(panel(b, 3), i3.map(function (x) { return [esc(fam(x.f3)), L1(x.v), pc(100 * x.v / X.I1T), n0(x.ln), n0(x.ven), upd(chg(x.v, x.prev))]; }));
    var i2 = I2.slice().sort(function (a, b) { return b.v - a.v; }).slice(0, 10);
    rows(panel(b, 2), i2.map(function (x) { var p1 = X.i1(new RegExp('^' + x.f1.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$')); return [esc(fam(x.f1)), L(fam(x.f2) === 'Bought Out' ? 'Bought Out (BOC)' : fam(x.f2)), L1(x.v), pc(p1.v ? 100 * x.v / p1.v : 0)]; }));
    var tmp = sum(X.I1.filter(function (x) { return /temporary|bom testing/i.test(x.f1); }), function (x) { return x.v; }), sfg = X.i1(/^SFG/i);
    var cls = [['1.13', 'Raw material', '1…', rm.v, 'FOCUS'], ['1.14', 'Semi-finished goods', '2…', sfg.v, 'FOCUS'], ['1.15', 'Finished goods', '3…', fg.v, 'FOCUS'], ['1.16', 'Services & charges', '4…', oth.v, 'Partly'], ['1.17', 'R&D', '5…', rd.v, 'FOCUS'], ['1.18', 'Trading', '6…', trd.v, 'FOCUS'], ['1.19', 'Other (temp., BOM test)', '–', tmp, 'FOCUS']];
    rows(panel(b, 4), cls.map(function (c) { return [esc(c[0]), L(c[1]), c[2], c[3] ? amt(c[3]) : 'Nil', pc(100 * c[3] / X.I1T), c[4] === 'FOCUS' ? pill('ok', 'FOCUS') : pill('warn', 'Partly')]; }));
    setSvg(panel(b, 5), hbar([['Raw material', rm.v], ['Trading', trd.v], ['R&D', rd.v], ['Charges', oth.v], ['FG', fg.v]].map(function (d, i) { return { l: d[0], v: d[1] / 1e7, t: (d[1] / 1e7).toFixed(2), c: [NAVY, YEL, BLUE, GREY, GREY][i] }; }), { lw: 80 }));
    rows(panel(b, 6), ((S.xs || {}).top || []).slice(0, 12).map(function (x) { return [esc(short(x.n, 34)), L(x.f1 === 'Raw Material' ? 'Raw material' : x.f1), L1(x.v)]; }));
  };

  // ===== Trend, Items & Purpose =====
  P.pm02 = function (b, S) {
    var X = base(S), m = S.month || { labels: [], all: [] }, xm = S.xm || {}, full = m.labels.map(function (_, i) { return !/part/i.test(m.status[i] || ''); });
    var fullV = m.all.filter(function (_, i) { return full[i]; }), avg = fullV.length ? sum(fullV) / fullV.length : 0, pk = m.all.indexOf(Math.max.apply(null, m.all.concat([0])));
    var Q = [[0, 3, 'Q1 · Apr–Jun'], [3, 6, 'Q2 · Jul–Sep'], [6, 9, 'Q3 · Oct–Dec'], [9, 12, 'Q4 · Jan–Mar']].map(function (q) { return { l: q[2], v: sum(m.all.slice(q[0], q[1])), n: m.all.slice(q[0], q[1]).length }; }).filter(function (q) { return q.n; });
    var lastQ = Q[Q.length - 1], prevQ = Q.length > 1 ? Q[Q.length - 2] : null, partQ = lastQ && (lastQ.n < 3 || /part/i.test(m.status[m.status.length - 1] || ''));
    var it = S.items || {}, pj = S.project || { rows: [] }, stock = (pj.rows.filter(function (r) { return /^inventory$/i.test(r.k); })[0] || { v: 0 }).v;
    T(b, 0, cr(avg), m.labels[0] ? m.labels[0].slice(0, 3) + '–' + (m.labels[fullV.length - 1] || '').slice(0, 3) + ' full months' : '', { amt: avg });
    T(b, 1, m.labels[pk] ? m.labels[pk].slice(0, 3) : '–', cr(m.all[pk] || 0));
    var showQ = partQ && prevQ ? prevQ : lastQ;
    T(b, 2, showQ ? cr(showQ.v) : '–', Q.filter(function (q) { return q !== showQ; }).map(function (q) { return q.l.split(' ·')[0] + ' ' + cr(q.v); }).join(' · '), { amt: showQ ? showQ.v : 0 });
    var kl = tiles(b)[2] && tiles(b)[2].querySelector('.kl span'); if (kl && showQ) kl.textContent = showQ.l;
    T(b, 3, pc(it.top20sh, 0), 'of value · ' + n0(it.top20n) + ' of ' + n0(it.received) + ' items');
    T(b, 4, pc(X.reg.repeat, 0), 'of items, 2+ invoices');
    T(b, 5, n0(it.zero), 'item codes this period');
    T(b, 6, pc(pj.total ? 100 * stock / pj.total : null), cr(stock) + ', no project / MO');
    if (S.indent) T(b, 7, pc(S.indent.emergency), 'of ' + n0(S.indent.n) + ' indents flagged');
    var cum = 0;
    rows(panel(b, 1), m.labels.map(function (l, i) { cum += m.all[i]; return [esc(X.mlab[i]), n0(m.pos[i]), n0((xm.lines || [])[i]), n0((xm.vendors || [])[i]), n0((xm.items || [])[i]), L1(m.domestic[i]), L1(m.import[i]), L1(m.jobwork[i]), L1(m.all[i]), cr(cum)]; }),
      ['FY', n0(sum(m.pos)), n0(sum(xm.lines)), n0(X.V.length), '–', L1(sum(m.domestic)), L1(sum(m.import)), L1(sum(m.jobwork)), L1(sum(m.all)), cr(sum(m.all))]);
    setSvg(panel(b, 2), cols(X.mlab, [{ v: m.domestic.map(function (v) { return v / 1e5; }), c: NAVY }, { v: m.import.map(function (v) { return v / 1e5; }), c: YEL }, { v: m.jobwork.map(function (v, i) { return (v + m.capex[i]) / 1e5; }), c: GREY }], { h: 150 }));
    var tot = sum(m.all);
    rows(panel(b, 3), Q.map(function (q, i) { return [esc(q.l + (i === Q.length - 1 && partQ ? ' (to date)' : '')), cr(q.v), pc(100 * q.v / tot), 'needs last FY']; }), ['FY to date', cr(tot), '100%', '–']);
    rows(panel(b, 4), (it.quad || []).map(function (q) { return [esc(q.k), n0(q.n), pc(it.quadT ? 100 * q.v / it.quadT : 0, 0), L(q.act === 'Contract & schedule' ? 'Rate contract & schedule' : q.act)]; }));
    rows(panel(b, 5), (it.top || []).slice(0, 2).map(function (x) { return [esc(short(x.n, 30)), L1(x.v), n0(x.q) + ' ' + esc(x.u), x.q ? L1(x.v / x.q) : '–']; }));
    var projV = sum(pj.rows.filter(function (r) { return !/^inventory$/i.test(r.k) && !/sales|consum|capex|admin|service/i.test(r.k); }), function (r) { return r.v; }), othV = pj.total - stock - projV;
    rows(panel(b, 6), [['For stock (inventory)', cr(stock), pc(100 * stock / pj.total)], ['Projects & products', cr(projV), pc(100 * projV / pj.total)], ['Other (sales, consumables, capex)', cr(othV), pc(100 * othV / pj.total)]]);
    rows(panel(b, 7), pj.rows.filter(function (r) { return !/^inventory$/i.test(r.k); }).slice(0, 8).map(function (r) { return [esc(short(r.k, 26)), L1(r.v), L1(r.pend)]; }));
  };

  // ===== Vendor Contribution & Concentration =====
  P.pm03 = function (b, S) {
    var X = base(S), V = X.V, VT = X.VT, M = X.M, top = function (n) { return VT ? 100 * sum(V.slice(0, n), function (x) { return x.t; }) / VT : 0; };
    var newV = V.filter(function (v) { return /new/i.test(v.st); }), single = V.filter(function (v) { return v.pos <= 1; }), pos = sum(V, function (v) { return v.pos; });
    T(b, 0, n0(V.length), 'distinct, period to date');
    T(b, 1, pc(top(10)), 'top 5 ' + pc(top(5)) + ' · top 20 ' + pc(top(20)));
    T(b, 2, pc(V[0] ? 100 * V[0].t / VT : 0), V[0] ? shortV(V[0].n, 16) + ' · ' + L1(V[0].t) : '');
    T(b, 3, pc(VT ? 100 * sum(newV, function (x) { return x.t; }) / VT : 0), newV.length + ' vendors · ' + cr(sum(newV, function (x) { return x.t; })));
    T(b, 4, n0(single.length), pc(100 * single.length / V.length, 0) + ' of vendors', { color: RED });
    T(b, 5, pos ? L2(VT / pos) : '–', n0(pos) + ' POs');
    T(b, 6, n0(X.reg.soleVendors), 'vendors that are the only source of 1+ item');
    T(b, 7, n0(V.filter(function (v) { return v.fam === 1; }).length), 'of ' + V.length + ' supply one family');
    var cum = 0;
    rows(panel(b, 1), V.slice(0, 20).map(function (v, i) { cum += v.t; return [String(i + 1), L(shortV(v.n, 28)), L(first(v.s)), L1(v.t), pc(100 * v.t / VT), pc(100 * cum / VT), n0(v.pos), /new/i.test(v.st) ? pill('warn', 'New') : 'Existing']; }));
    setSvg(panel(b, 2), hbar([5, 10, 20, 50].filter(function (n) { return n < V.length; }).map(function (n) { return { l: 'Top ' + n, v: top(n), t: pc(top(n)) }; }).concat([{ l: 'All ' + V.length, v: 100, t: '100.0%' }])));
    var fq = [['1 PO', 0, 1], ['2–5', 1, 5], ['6–20', 5, 20], ['More than 20', 20, 1e9]].map(function (q) { return [q[0], V.filter(function (v) { return v.pos > q[1] && v.pos <= q[2]; }).length]; });
    rows(panel(b, 3), fq.map(function (q) { return [q[0], n0(q[1]), pc(100 * q[1] / V.length, 0)]; }), ['Total', n0(V.length), '100%']);
    var m = S.month || { labels: [] }, xm = S.xm || {};
    rows(panel(b, 4), m.labels.map(function (l, i) { var nw = newV.filter(function (v) { return v.first && v.first.slice(0, 7) === mk(l); }).length; return [esc(X.mlab[i]), n0((xm.vendors || [])[i]), n0(nw), n0(m.pos[i]), m.pos[i] ? L2(m.all[i] / m.pos[i]) : '–']; }));
    var xr = S.xr || {};
    rows(panel(b, 5), (xr.venFam || []).map(function (v) { return [L(shortV(v.p, 28)), L(v.k), L0(v.v), v.fsh != null && v.fsh < 99.5 ? pc(v.fsh, 0) : '–']; }));
    rows(panel(b, 6), (xr.famDep || []).map(function (f) { return [L(f.k), L(shortV(f.p, 22)), pc(f.sh, 0)]; }));
  };
  function mk(label) { var MON = { Jan: '01', Feb: '02', Mar: '03', Apr: '04', May: '05', Jun: '06', Jul: '07', Aug: '08', Sep: '09', Oct: '10', Nov: '11', Dec: '12' }; var p = label.split('-'); return p[1] + '-' + MON[p[0]]; }

  // ===== Domestic vs Import Sourcing =====
  P.pm04 = function (b, S) {
    var X = base(S), xd = S.xd || [], tot = xd.filter(function (r) { return /^total$/i.test(r.t); })[0], rowsN = xd.filter(function (r) { return !/^total$/i.test(r.t); });
    var TT = tot ? tot.v : sum(rowsN, function (r) { return r.v; });
    var dom = rowsN.filter(function (r) { return /^domestic$/i.test(r.t); })[0] || { v: 0, ven: 0, pos: 0, avg: 0, both: 0 }, imps = rowsN.filter(function (r) { return /^import$/i.test(r.t); });
    var impV = sum(imps, function (r) { return r.v; }), impPos = sum(imps, function (r) { return r.pos; }), usd = imps.filter(function (r) { return r.cur === 'USD'; })[0];
    var impVen = X.V.filter(function (v) { return v.imp > 0; }), topImp = imps.slice().sort(function (a, b) { return b.v - a.v; })[0] || {};
    var xr = S.xr || {};
    T(b, 0, cr(dom.v), pc(100 * dom.v / TT) + ' · ' + n0(dom.ven) + ' vendors', { amt: dom.v });
    T(b, 1, cr(impV), pc(100 * impV / TT) + ' · ' + impVen.length + ' vendors · ' + imps.map(function (r) { return r.cur; }).join(' + '), { amt: impV });
    T(b, 2, impPos ? L1(impV / impPos) : '–', 'vs domestic ' + L1(dom.avg));
    T(b, 3, pc(topImp.topSh, 0), shortV(topImp.topV, 16) + ' of import value');
    T(b, 4, usd ? '₹' + usd.rate.toFixed(2) : '–', usd ? '$' + n0(usd.vc) + ' ordered' : '');
    T(b, 5, cr(xr.mrni || 0), 'MRNI register', { amt: xr.mrni || 0 });
    T(b, 6, L1(xr.cust || 0), pc(impV ? 100 * (xr.cust || 0) / impV : 0) + ' on import PO value');
    T(b, 7, n0(dom.both || xr.both), 'items from Indian and overseas vendors');
    rows(panel(b, 1), xd.filter(function (r) { return !/^total$/i.test(r.t); }).map(function (r) { return [esc(r.t + ' (' + r.cur + ')'), n0(r.pos), n0(r.ln), n0(r.ven), n0(r.it), amt(r.v), pc(100 * r.v / TT), L1(r.avg), L(shortV(r.topV, 14) + ' ' + pc(r.topSh))]; }), tot ? ['Total', n0(tot.pos), n0(tot.ln), n0(tot.ven), n0(tot.it), amt(tot.v), '100%', L1(tot.avg), ''] : null);
    var m = S.month || { labels: [], import: [] };
    setSvg(panel(b, 2), cols(X.mlab, [{ v: m.import.map(function (v) { return v / 1e5; }), c: YEL }], { h: 140 }));
    var IV = sum(impVen, function (v) { return v.imp; });
    setSmall(panel(b, 4), impVen.length + ' vendors · ₹ lakh');
    rows(panel(b, 4), impVen.slice().sort(function (a, b) { return b.imp - a.imp; }).slice(0, 10).map(function (v) { return [L(shortV(v.n, 28)), L1(v.imp), pc(100 * v.imp / IV), n0(v.pos), n0(v.it)]; }));
    setSvg(panel(b, 5), hbar((xr.impFam || []).slice(0, 4).map(function (f) { return { l: short(f.k, 14), v: f.v / 1e5, t: L1(f.v), c: YEL }; }), { lw: 90, span: 300 }));
    var bi = imps.slice().sort(function (a, b) { return b.v - a.v; })[0] || {};
    rows(panel(b, 6), [['Domestic purchase', n0(dom.both), L2(dom.bothV)], ['Import purchase', n0(bi.both || dom.both), L2(sum(imps, function (r) { return r.bothV; }))]]);
  };

  // ===== SPOC Procurement Portfolio =====
  P.pm05 = function (b, S) {
    var X = base(S), SP = X.SP.filter(function (s) { return !noS(s.k); }), noSp = X.SP.filter(function (s) { return noS(s.k); })[0], VT = X.VT;
    var by = function (f) { return SP.slice().sort(function (a, b) { return f(b) - f(a); }); };
    var impT = sum(X.SP, function (s) { return s.imp; }), impTop = by(function (s) { return s.imp; })[0] || {};
    var esc1 = (X.pr.spoc || []).filter(function (x) { return !noS(x.k); }), ex = esc1.slice().sort(function (a, b) { return b.x - a.x; })[0] || {}, ln = esc1.slice().sort(function (a, b) { return b.n - a.n; })[0] || {};
    var mv = by(function (s) { return s.ven; });
    T(b, 0, String(SP.length), noSp ? '+ ' + noSp.ven + ' vendors with no SPOC' : 'with vendors this period');
    T(b, 1, pc(SP[0] ? 100 * SP[0].t / VT : 0), SP[0] ? first(SP[0].k) + ' · ' + cr(SP[0].t) : '');
    T(b, 2, mv[0] ? String(mv[0].ven) : '–', mv[0] ? first(mv[0].k) + (mv[1] ? ' · ' + first(mv[1].k) + ' ' + mv[1].ven : '') : '');
    var mp = by(function (s) { return s.pos; })[0]; T(b, 3, mp ? n0(mp.pos) : '–', mp ? first(mp.k) + ' · ' + n0(mp.ln) + ' lines' : '');
    T(b, 4, pc(impT ? 100 * impTop.imp / impT : 0, 0), 'of imports by ' + first(impTop.k));
    T(b, 5, L1(ex.x || 0), first(ex.k) + ' · ' + n0(ex.n) + ' lines');
    T(b, 6, n0(ln.n), first(ln.k) + ' · ' + L1(ln.x || 0));
    var lakh = function (v) { return v ? '₹' + Math.round(v / 1e5) + ' L' : '–'; };
    var all = X.SP.slice(0, 10);
    rows(panel(b, 1), all.map(function (s) { var e = X.prs[s.k] || {}; return [esc(s.k), n0(s.ven), n0(s.pos), n0(s.ln), L1(s.t), pc(100 * s.t / VT), s.pos ? L1(s.t / s.pos) : '–', lakh(s.dom), lakh(s.imp), lakh(s.jw), n0(e.n), L1(e.x), n0(s.nw)]; }),
      ['Total', n0(X.V.length), n0(sum(X.SP, function (s) { return s.pos; })), n0(sum(X.SP, function (s) { return s.ln; })), L1(VT), '100%', L2(VT / Math.max(1, sum(X.SP, function (s) { return s.pos; }))), L1(sum(X.SP, function (s) { return s.dom; })), L1(impT), L1(sum(X.SP, function (s) { return s.jw; })), n0(X.pr.lines), L1(X.pr.extra), n0(X.V.filter(function (v) { return /new/i.test(v.st); }).length)]);
    var sp3 = panel(b, 3); if (sp3) { var t = sp3.querySelector('table'); if (t) { var trs = t.querySelectorAll('tr'); SP.slice(0, trs.length - 1).forEach(function (s, i) { var c = trs[i + 1].querySelector('td'); if (c) c.textContent = first(s.k); }); } }
    setSvg(panel(b, 2), hbar(X.SP.slice(0, 7).map(function (s, i) { return { l: first(s.k), v: 100 * s.t / VT, t: pc(100 * s.t / VT), c: i === 0 ? YEL : NAVY }; }), { lw: 90 }));
    rows(panel(b, 4), SP.slice(0, 4).map(function (s) { return [esc(first(s.k)), pc(s.t ? 100 * s.cr / s.t : 0, 0)]; }));
  };

  // ===== Funding of Purchases =====
  P.pm06 = function (b, S) {
    var X = base(S), V = X.V, VT = X.VT, bk = buckets(V), cr0 = V.filter(function (v) { return v.cd > 0; }), crV = sum(cr0, function (v) { return v.t; });
    var wt = crV ? sum(cr0, function (v) { return v.cd * v.t; }) / crV : 0;
    T(b, 0, n0(cr0.length), 'of ' + V.length + ' vendors (' + pc(100 * cr0.length / V.length, 0) + ')');
    T(b, 1, pc(100 * crV / VT), cr(crV) + ' of ' + cr(VT), { color: crV / VT < 0.5 ? RED : '' });
    T(b, 2, cr(VT - crV), pc(100 * (VT - crV) / VT) + ' · treated as 0 days', { amt: VT - crV });
    T(b, 3, Math.round(wt) + ' d', 'where terms are recorded');
    if (S.ap) {
      var ap = S.ap, o60 = sum(ap.ageing.filter(function (a) { return /61|over 90/i.test(a.b); }), function (a) { return a.v; }), o90 = sum(ap.ageing.filter(function (a) { return /over 90/i.test(a.b); }), function (a) { return a.v; });
      T(b, 4, cr(ap.out), 'as at ' + ap.asOf, { amt: ap.out }); T(b, 5, L2(o60), pc(ap.out ? 100 * o60 / ap.out : 0) + ' of payables'); T(b, 6, L2(o90), 'overdue / extended');
    }
    var xr = S.xr || {}, gap = sum(xr.months || [], function (m) { return m.r - m.b; });
    T(b, 7, L1(gap), 'received, not yet billed');
    rows(panel(b, 1), bk.map(function (x) { return [esc(x.l), n0(x.n), x.v ? L0(x.v) : '–', x.v ? pc(100 * x.v / VT) : '–']; }), ['Total', n0(V.length), L0(VT), '100%']);
    var SP = X.SP.filter(function (s) { return !noS(s.k); }).slice(0, 4);
    rows(panel(b, 2), SP.map(function (s) {
      var vs = V.filter(function (v) { return v.s === s.k && v.cd > 0; }), cnt = {}; vs.forEach(function (v) { cnt[v.cd] = (cnt[v.cd] || 0) + 1; });
      var mode = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; })[0];
      return [esc(first(s.k)), pc(s.t ? 100 * s.cr / s.t : 0, 0), L(mode ? 'most vendors with terms on ' + mode + ' days' : (s.imp > s.dom ? 'imports and machines, advance / LC' : 'no credit days recorded'))];
    }));
    rows(panel(b, 6), (xr.months || []).map(function (m) { return [esc(m.k.slice(0, 3)), (m.r / 1e5).toFixed(2), (m.b / 1e5).toFixed(2), { h: ((m.r - m.b) / 1e5).toFixed(2), c: m.r - m.b < 0 ? 'dn' : '' }]; }), ['Total', (sum(xr.months, function (m) { return m.r; }) / 1e5).toFixed(2), (sum(xr.months, function (m) { return m.b; }) / 1e5).toFixed(2), (gap / 1e5).toFixed(2)]);
  };

  // ===== Purchase vs Consumption =====
  P.pm07 = function (b, S) {
    var X = base(S), st = S.stock || { status: [] }, cons = (st.bom || 0) + (st.adh || 0), g = function (re) { return st.status.filter(function (x) { return re.test(x.s); })[0] || { n: 0, v: 0 }; };
    var nu = g(/not used/i), slow = g(/over 1 year/i), D = S.xdp || [], dept = {};
    D.forEach(function (r) { var o = dept[r[0]] = dept[r[0]] || { po: 0, rc: 0, bom: 0, adh: 0, c: 0 }; o.po += r[2]; o.rc += r[3]; o.bom += r[4]; o.adh += r[5]; o.c += r[6]; });
    var DL = Object.keys(dept).map(function (k) { var o = dept[k]; o.k = k; return o; }).sort(function (a, b) { return b.po - a.po; }), PT = sum(DL, function (d) { return d.po; });
    var sc = dept['Support Centers'] || { po: 0, c: 0, rc: 0 };
    T(b, 0, cr(st.rcv || 0), n0((S.items || {}).codes) + ' items', { amt: st.rcv });
    T(b, 1, cr(cons), 'BOM ' + cr(st.bom || 0) + ' · ad hoc ' + L1(st.adh || 0), { amt: cons });
    T(b, 2, cons ? (st.rcv / cons).toFixed(1) + ' : 1' : '–', 'received ÷ consumed');
    T(b, 3, cr(st.close || 0), 'closing', { amt: st.close });
    T(b, 4, cr(nu.v), n0(nu.n) + ' items · ' + pc(st.close ? 100 * nu.v / st.close : 0, 0) + ' of stock', { color: RED, amt: nu.v });
    T(b, 5, L1(slow.v), n0(slow.n) + ' items, over 1 year cover');
    T(b, 6, pc(cons ? 100 * st.adh / cons : 0), L1(st.adh || 0) + ' ad hoc');
    T(b, 7, cr(sc.po), pc(PT ? 100 * sc.po / PT : 0, 0) + ' · consumed ' + pc(sc.rc ? 100 * sc.c / sc.rc : 0, 0), { amt: sc.po });
    var ord = ['Cover under 3 months', 'Cover 3-12 months', 'Cover over 1 year', 'Not used in period', 'No stock'], ST = st.status.slice().sort(function (a, b) { var ia = ord.indexOf(a.s), ib = ord.indexOf(b.s); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
    rows(panel(b, 1), ST.map(function (x) { return [esc(x.s.replace('3-12', '3–12')), n0(x.n), L1(x.v), pc(st.close ? 100 * x.v / st.close : 0)]; }), ['Total', n0(sum(ST, function (x) { return x.n; })), L1(st.close), '100%']);
    rows(panel(b, 2), ((S.xs || {}).idle || []).map(function (x) { return [esc(short(x.n, 30)), L(x.g), L1(x.v)]; }));
    var dash = function (v) { return v ? L1(v) : '–'; };
    rows(panel(b, 3), DL.slice(0, 9).map(function (d) { var u = d.rc ? 100 * d.c / d.rc : 0; return [esc(d.k), L1(d.po), L1(d.rc), dash(d.bom), dash(d.adh), dash(d.c), { h: pc(u, 0), c: u < 25 ? 'dn' : '' }]; }),
      ['Total', L1(PT), L1(sum(DL, function (d) { return d.rc; })), L1(sum(DL, function (d) { return d.bom; })), L1(sum(DL, function (d) { return d.adh; })), L1(sum(DL, function (d) { return d.c; })), pc(100 * sum(DL, function (d) { return d.c; }) / Math.max(1, sum(DL, function (d) { return d.rc; })), 0)]);
    var topD = DL.filter(function (d) { return d.c > 0; }).sort(function (a, b) { return b.c - a.c; })[0];
    if (topD) {
      var fam2 = {}; D.filter(function (r) { return r[0] === topD.k; }).forEach(function (r) { var o = fam2[r[1]] = fam2[r[1]] || { po: 0, c: 0 }; o.po += r[2]; o.c += r[6]; });
      var FL = Object.keys(fam2).map(function (k) { return { k: k, po: fam2[k].po, c: fam2[k].c }; }).sort(function (a, b) { return b.c - a.c; }).slice(0, 8);
      var p5 = panel(b, 5); if (p5) { var ph = p5.querySelector('.ph'); if (ph && ph.childNodes[1]) ph.childNodes[1].nodeValue = topD.k + ' · consumption by family '; }
      rows(p5, FL.map(function (f) { return [esc(fam(f.k)), L1(f.po), L1(f.c), f.po ? pc(100 * f.c / f.po, 0) : '–']; }));
    }
  };

  // ===== Vendor Scorecard =====
  P.pm08 = function (b, S) {
    var X = base(S), pr = X.pr, xpr = S.xpr || {};
    if (S.eval) { var ev = S.eval, bd = {}; ev.bands.forEach(function (x) { bd[x.k] = x.n; }); T(b, 0, n0(ev.n), ev.period); T(b, 1, n0(bd['Retain & grow']), pc(ev.n ? 100 * bd['Retain & grow'] / ev.n : 0) + ' · score 80+'); T(b, 2, n0(bd['Develop']), 'score 65–79'); T(b, 3, n0((bd['Monitor'] || 0) + (bd['Corrective action'] || 0)), 'monitor or correct'); }
    if (S.ms && S.ms.otd != null) { T(b, 4, pc(S.ms.otd), S.ms.done + ' POs received · target 90%', { color: S.ms.otd < 90 ? RED : '' }); if (S.ms.lead != null) T(b, 5, S.ms.lead.toFixed(1) + ' d', 'average PO → GRN'); }
    if (S.qc) T(b, 6, pc(S.qc.rate), S.qc.grn + ' GRNs', { color: S.qc.rate > 2 ? RED : '' });
    T(b, 7, n0(xpr.vendors), n0(pr.lines) + ' like-for-like lines');
    var vx = {}; var bv = xpr.byVen || {}; Object.keys(bv).forEach(function (k) { vx[k] = { n: bv[k][0], x: bv[k][1] }; });
    var p5 = panel(b, 5); if (p5) { var t = p5.querySelector('table'); if (t) { [].slice.call(t.querySelectorAll('tr')).slice(1).forEach(function (tr) { var td = tr.querySelectorAll('td'); var nm = td[0] && td[0].textContent; var v = X.V.filter(function (x) { return U.key(x.n).indexOf(U.key(nm)) === 0; })[0]; var e = vx[U.key(v ? v.n : nm)] || {}; if (td[2]) td[2].textContent = v ? L1(v.t) : '–'; if (td[3]) td[3].textContent = n0(e.n); if (td[4]) td[4].textContent = L1(e.x || 0); }); } }
    rows(panel(b, 6), (pr.ven || []).slice(0, 6).map(function (x) { return [L(shortV(x.k, 24)), n0(x.n), L1(x.x)]; }));
    rows(panel(b, 8), X.SP.filter(function (s) { return !noS(s.k); }).slice(0, 4).map(function (s) { var e = X.prs[s.k] || {}; var o = S.ms && S.ms.spoc ? S.ms.spoc.filter(function (x) { return x.k === s.k; })[0] : null; return [esc(first(s.k)), L1(e.x || 0), '–', o ? pc(o.otd, 0) : '–', '–']; }));
  };

  // ===== Vendor & Item Development =====
  P.pm09 = function (b, S) {
    var X = base(S), V = X.V, nv = V.filter(function (v) { return /new/i.test(v.st); }), rep = nv.filter(function (v) { return v.pos > 1; }).length, m = S.month || { labels: [] };
    var byM = m.labels.map(function (l) { return nv.filter(function (v) { return v.first && v.first.slice(0, 7) === mk(l); }).length; }), fullN = m.labels.filter(function (_, i) { return !/part/i.test(m.status[i] || ''); }).length;
    var it = S.items || {}, reg = X.reg, nvT = sum(nv, function (v) { return v.t; });
    T(b, 0, n0(nv.length), 'first PO this FY'); T(b, 1, fullN ? String(Math.round(sum(byM.slice(0, fullN)) / fullN)) : '–', 'average, full months');
    T(b, 2, n0(rep), 'of ' + nv.length + ' ordered again'); T(b, 3, n0(nv.length - rep), 'single PO so far', { color: RED });
    T(b, 4, cr(nvT), pc(X.VT ? 100 * nvT / X.VT : 0) + ' of PO value', { amt: nvT }); T(b, 5, n0(it.codes), 'RM codes with stock or movement');
    T(b, 6, n0(it.dupNames), 'names shared by ' + n0(it.dupCodes) + ' codes', { color: RED }); T(b, 7, n0(reg.single), 'bought from one vendor this FY');
    rows(panel(b, 1), [['Added (first PO)', n0(nv.length), '100%'], ['Placed a repeat order', n0(rep), pc(100 * rep / Math.max(1, nv.length), 0)], ['Single PO only', n0(nv.length - rep), pc(100 * (nv.length - rep) / Math.max(1, nv.length), 0)], ['Onboarded, never ordered', S.vm ? '–' : '–', S.vm ? 'see vendor master' : 'needs master date']]);
    setSvg(panel(b, 2), cols(X.mlab, [{ v: byM, c: BLUE }], { h: 140, dec: 0 }));
    var bs = {}; nv.forEach(function (v) { bs[v.s] = (bs[v.s] || 0) + 1; }); var BS = Object.keys(bs).map(function (k) { return [k, bs[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 5);
    rows(panel(b, 3), BS.map(function (x) { return [esc(first(x[0])), n0(x[1]), pc(100 * x[1] / nv.length, 0)]; }));
    rows(panel(b, 4), nv.slice(0, 10).map(function (v) { return [L(shortV(v.n, 26)), L(first(v.s)), L1(v.t), n0(v.pos)]; }));
    rows(panel(b, 6), [['Codes with stock or movement', n0(it.codes), L('raw material')], ['Names shared by several codes', n0(it.dupNames), L(n0(it.dupCodes) + ' codes to review for duplicates')], ['Items bought from one vendor', n0(reg.single), L(cr(reg.singleV || 0) + ' bought')], ['Active codes not bought', n0(it.zero), L('this period')]]);
  };

  // ===== Credit Growth & Supply Risk =====
  P.pm10 = function (b, S) {
    var X = base(S), V = X.V, bk = buckets(V), reg = X.reg, M = X.M, xr = S.xr || {};
    T(b, 0, n0(bk[0].n), 'baseline, this upload'); T(b, 1, n0(bk[1].n), 'largest credit bucket');
    T(b, 2, n0(bk[2].n + bk[3].n + bk[4].n + bk[5].n), [bk[2].n, bk[3].n, bk[4].n, bk[5].n].join(' · '));
    if (S.vm) T(b, 3, n0(S.vm.move.improved + S.vm.move.declined), S.vm.move.improved + ' improved · ' + S.vm.move.declined + ' declined');
    T(b, 4, n0(reg.single), cr(reg.singleV || 0) + ' bought'); T(b, 5, n0(reg.crit), L1(reg.critV || 0), { color: RED });
    T(b, 6, n0(reg.three), L1(reg.threeV || 0)); T(b, 7, pc(M.top10), 'of spend');
    rows(panel(b, 3), bk.map(function (x) { return [esc(x.s), n0(x.n), x.v ? L0(x.v) : '–']; }), ['Total', n0(V.length), L0(X.VT)]);
    var other = (reg.single || 0) - (reg.crit || 0) - (reg.high || 0), otherV = (reg.singleV || 0) - (reg.critV || 0) - (reg.highV || 0);
    rows(panel(b, 4), [[{ h: pill('bad', 'Critical'), c: '' }, W('Only one vendor for a critical item'), n0(reg.crit), L1(reg.critV)], [{ h: pill('warn', 'High'), c: '' }, W('One active vendor, item ≥ ₹5 L bought'), n0(reg.high), L1(reg.highV)], [{ h: pill('warn', 'Single, other'), c: '' }, W('One vendor, lower value, not critical'), n0(other), L1(otherV)], [{ h: '<span class="pill" style="background:#E8ECF4">Medium</span>', c: '' }, W('Two active vendors'), n0(reg.two), L1(reg.twoV)], [{ h: pill('ok', 'Low'), c: '' }, W('Three or more qualified vendors'), n0(reg.three), L1(reg.threeV)]], ['', 'Total', n0(reg.items), L1(reg.value)]);
    var d = xr.dist || {}; setSvg(panel(b, 5), hbar(['1', '2', '3', '4+'].map(function (k, i) { var n = (d[k] || [0])[0]; return { l: k + (k === '1' ? ' vendor' : ' vendors'), v: n, t: n0(n) + ' items', c: i === 0 ? RED : NAVY }; }), { lw: 70 }));
    var p7 = panel(b, 7); if (p7) { var t = p7.querySelector('table'); if (t) [].slice.call(t.querySelectorAll('tr')).forEach(function (tr) { var td = tr.querySelectorAll('td'); if (td[0] && /^Active$/.test(td[0].textContent.trim()) && td[2]) td[2].textContent = n0(V.length); }); }
  };

  // ===== Delivery & Quality =====
  P.pm11 = function (b, S) {
    var X = base(S), pj = S.project || {}, xp = (S.xp || []).filter(function (r) { return r.pend > 0; }).sort(function (a, b) { return b.pend - a.pend; });
    var full = (S.xp || []).filter(function (r) { return r.mo && r.rcv <= 0.5 && r.pend > 0; }), ms = S.ms;
    if (ms && ms.otd != null) { T(b, 0, pc(ms.otd), ms.done + ' POs received', { color: ms.otd < 90 ? RED : '' }); T(b, 1, n0(ms.late), 'of ' + n0(ms.done) + ' received'); if (ms.lead != null) T(b, 2, ms.lead.toFixed(1) + ' d', 'average PO → GRN'); }
    T(b, 4, cr(pj.pend || 0), 'ordered, not received', { amt: pj.pend });
    var fl = full.slice().sort(function (a, b) { return b.pend - a.pend; });
    T(b, 5, n0(fl.length), fl.length ? L1(sum(fl, function (r) { return r.pend; })) + ' · ' + short(fl[0].k, 12) + ' ' + L1(fl[0].pend) : 'none');
    if (S.qc) T(b, 7, pc(S.qc.rate), S.qc.grn + ' GRNs');
    rows(panel(b, 3), xp.slice(0, 10).map(function (r) { var inv = /^inventory$/i.test(r.k); return [esc(inv ? 'Inventory stock' : short(r.k, 22)), L(inv ? '–' : (r.mo || '–')), L1(r.v), L1(r.pend), pc(r.v ? 100 * r.rcv / r.v : 0, 0)]; }));
  };

  // ===== Price Escalation & Savings =====
  P.pm12 = function (b, S) {
    var X = base(S), pr = X.pr, x = S.xpr || {}, reg = X.reg;
    T(b, 0, n0(x.allN), L1(x.allX) + ' as exported'); T(b, 1, L1(pr.extra), n0(pr.lines) + ' lines · ' + pc(X.VT ? 100 * pr.extra / X.VT : 0) + ' of spend', { amt: pr.extra });
    T(b, 2, L1(x.sameX), n0(x.sameN) + ' lines'); T(b, 3, pc(pr.medInc, 0), 'vs previous PO'); T(b, 4, pc(pr.medLow, 0), 'median vs lowest ever paid');
    T(b, 5, n0(pr.crit), 'rises over 15% · ' + L1(x.critX), { color: RED }); T(b, 6, n0(x.items), 'distinct item codes'); T(b, 7, L1(reg.altSave), n0(reg.altItems) + ' items, own prices', { color: GRN });
    var po = function (s) { return String(s).replace(/^(PO[DI])\/\d\d-\d\d\//, '$1/').replace(/^POI\/0*/, 'POI-'); };
    rows(panel(b, 1), (x.top || []).map(function (r) { return [esc(po(r.po)), L(shortV(r.v, 18)), L(short(r.n, 22)), rt(r.was), rt(r.now), pc(r.inc, 0), L2(r.x)]; }));
    var att = ['Normal monitoring', 'Review', 'Attention', 'High attention', 'Critical review'], lab = ['0–3%', '3–5%', '5–10%', '10–15%', 'Above 15%'];
    rows(panel(b, 2), (pr.bands || []).map(function (bd, i) { return [lab[i], L(att[i]), n0(bd.n), L1(bd.x)]; }), ['Total', '', n0(pr.lines), L1(pr.extra)]);
    setSvg(panel(b, 3), hbar((pr.fam || []).slice(0, 4).map(function (f) { return { l: short(fam(f.k), 14), v: f.x / 1e5, t: L1(f.x), c: NAVY }; }), { lw: 90, span: 300 }));
    rows(panel(b, 4), (pr.ven || []).slice(0, 8).map(function (v) { return [L(shortV(v.k, 22)), n0(v.n), L1(v.x)]; }));
    rows(panel(b, 5), (pr.spoc || []).slice().sort(function (a, b) { return b.x - a.x; }).slice(0, 5).map(function (v) { return [esc(first(v.k)), n0(v.n), L1(v.x)]; }));
    rows(panel(b, 6), [['Extra cost from rises', L1(pr.extra), pill('ok', 'FOCUS')], ['Paid above own lowest rate', L1(pr.above), pill('ok', 'FOCUS')], ['Saving at cheapest current vendor', L1(reg.altSave), pill('ok', 'FOCUS')], ['Savings from price reductions', '–', pill('bad', 'Needs data')], ['Items without competitive quotes', '–', pill('bad', 'Needs data')]]);
  };

  // ===== Purchase Planning & Control =====
  P.pm13 = function (b, S) {
    var X = base(S), pj = S.project || { rows: [] }, stock = pj.rows.filter(function (r) { return /^inventory$/i.test(r.k); })[0] || { v: 0, pend: 0 };
    var proj = pj.rows.filter(function (r) { return !/^inventory$/i.test(r.k); });
    T(b, 0, cr(pj.total || 0), 'PO value', { amt: pj.total }); T(b, 1, cr(pj.rcv || 0), pc(pj.total ? 100 * pj.rcv / pj.total : 0) + ' of PO value', { amt: pj.rcv });
    T(b, 2, cr(pj.pend || 0), 'pending delivery', { amt: pj.pend }); T(b, 3, pc(pj.pend ? 100 * stock.pend / pj.pend : 0, 0), L1(stock.pend) + ' of open value');
    var pv = sum(proj, function (r) { return r.v; }); T(b, 4, pc(pj.total ? 100 * pv / pj.total : 0), cr(pv) + ' · ' + proj.length + ' products');
    if (S.indent) T(b, 5, n0(S.indent.noPO || 0), 'indents without a PO');
    rows(panel(b, 1), proj.slice(0, 8).map(function (r) { return [esc(short(r.k, 24)), L1(r.v), L1(r.rcv), L1(r.pend), '[set]', '–']; }));
    var mo = (S.xp || []).filter(function (r) { return /^(MO|P\d)-/i.test(r.mo) && r.pend > 0; }).sort(function (a, b) { return b.pend - a.pend; }).slice(0, 8);
    rows(panel(b, 2), mo.map(function (r) { return [esc(r.mo), L(short(r.k, 18)), n0(r.pos), L1(r.v), pc(r.v ? 100 * r.rcv / r.v : 0, 0), L1(r.pend)]; }));
    var open = pj.rows.filter(function (r) { return r.pend > 0; }).slice().sort(function (a, b) { return b.pend - a.pend; }).slice(0, 6);
    setSvg(panel(b, 5), hbar(open.map(function (r, i) { return { l: short(/^inventory$/i.test(r.k) ? 'Stock' : r.k, 16), v: r.pend / 1e5, t: L1(r.pend), c: i === 0 ? YEL : NAVY }; }), { lw: 100, span: 290 }));
    var m = S.month || { labels: [], all: [] }, n = m.labels.length;
    rows(panel(b, 7), m.labels.slice(Math.max(0, n - 3)).map(function (l, i) { var k = Math.max(0, n - 3) + i; return [esc(X.mlab[k]), '[set]', L1(m.all[k])]; }));
  };

  // ===== Process Efficiency & Savings =====
  P.pm14 = function (b, S) {
    var X = base(S), reg = X.reg, ms = S.ms;
    if (ms) { if (ms.lead != null) T(b, 0, ms.lead.toFixed(1) + ' d', 'average PO → GRN'); var st = {}; (ms.steps || []).forEach(function (s) { st[s[0]] = s[1]; }); if (st['Indent → PO'] != null) T(b, 1, st['Indent → PO'].toFixed(1) + ' d', 'average'); if (st['PO → approval'] != null) T(b, 3, st['PO → approval'].toFixed(1) + ' d', 'average'); }
    if (S.indent) T(b, 4, n0(S.indent.noPO || 0), 'indents without a PO');
    T(b, 5, L1(reg.altSave), n0(reg.altItems) + ' items, own prices', { color: GRN }); T(b, 6, L1(X.pr.extra), 'like-for-like rises', { color: RED });
  };

  // ===== Procurement Risk Dashboard =====
  P.pm15 = function (b, S) {
    var X = base(S), reg = X.reg, pr = X.pr, x = S.xpr || {}, st = S.stock || { status: [] }, nu = st.status.filter(function (s) { return /not used/i.test(s.s); })[0] || { n: 0, v: 0 }, M = X.M;
    var live = 5 + (S.qc ? 1 : 0) + (S.ms ? 1 : 0) + (S.vm ? 2 : 0);
    T(b, 0, n0(reg.single), cr(reg.singleV || 0) + ' bought'); T(b, 1, n0(reg.crit), L1(reg.critV), { color: RED }); T(b, 2, cr(nu.v), n0(nu.n) + ' items', { color: RED, amt: nu.v });
    T(b, 3, n0(pr.crit), 'over 15% · ' + L1(x.critX)); T(b, 4, n0(reg.impItems), 'items'); T(b, 5, pc(M.impTop, 0), 'of import value');
    T(b, 6, live + ' of 9', (9 - live) + ' need data'); T(b, 7, pc(M.top10), 'of spend');
    var p1 = panel(b, 1); if (p1) { var t = p1.querySelector('table'); if (t) [].slice.call(t.querySelectorAll('tr')).slice(1).forEach(function (tr) { var td = tr.querySelectorAll('td'), c = td[0] && td[0].textContent.trim(); var set = function (n, v) { if (td[3]) td[3].textContent = n; if (td[4]) td[4].textContent = v; };
      if (c === '11.1') set(n0(reg.single), cr(reg.singleV || 0)); if (c === '11.2') set(n0(reg.crit), L1(reg.critV)); if (c === '11.6') set(n0(nu.n), cr(nu.v)); if (c === '11.7') set(n0(pr.crit) + ' lines', L1(x.critX)); if (c === '11.8') set(n0(reg.impItems), '–');
      if (c === '11.3' && S.qc) { set(n0((S.qc.ven || []).filter(function (v) { return v.rate > 2; }).length), L1(S.qc.rejV)); td[5].innerHTML = pill('warn', 'Watch'); }
      if (c === '11.4' && S.ms) { set(n0((S.ms.ven || []).length), '–'); td[5].innerHTML = pill('warn', 'Watch'); }
      if (c === '11.5' && S.vm) { set(n0(S.vm.move.declined), '–'); td[5].innerHTML = pill('warn', 'Watch'); }
      if (c === '11.9' && S.vm) { set(n0(S.vm.expired), '–'); td[5].innerHTML = pill(S.vm.expired ? 'bad' : 'ok', S.vm.expired ? 'Act' : 'Clear'); }
    }); }
    setSvg(panel(b, 3), hbar([['Single-source', reg.single], ['Price > 15%', pr.crit], ['Idle items', nu.n], ['Import items', reg.impItems], ['Critical', reg.crit]].map(function (d, i) { return { l: d[0], v: d[1] || 0, t: n0(d[1]), c: i === 4 ? RED : NAVY }; }), { lw: 80 }));
    rows(panel(b, 4), ((S.xs || {}).idle || []).slice(0, 5).map(function (x) { return [esc(short(x.n, 30)), L1(x.v)]; }));
    rows(panel(b, 5), (x.byItem || []).map(function (x) { return [esc(short(x.n, 30)), L1(x.x)]; }));
  };

  window.PMLIVE = { init: function (u) { U = u; }, pages: P };
})();
