/* Autocracy Purchase MIS — the three MIS reports (framework §7): Management (1), Operational (2), Strategic & Predictive (3).
   Built as boards in the approved layout, live from the current (filtered) data. Panels that need extra data switch on when it is uploaded. */
(function () {
  'use strict';
  var E = window.PMIS, H = window.PMMORE.h;
  var NAVY = '#14213D', YEL = '#F2B705', RED = '#B3261E', GRN = '#1B7F3A', GREY = '#8A8F99', BLUE = '#4A6FA5';
  var MN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var key = E.key, num = E.num;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sum(a, f) { var s = 0; (a || []).forEach(function (x) { var v = f ? f(x) : x; if (isFinite(v)) s += v; }); return s; }
  function cr(v) { return '₹' + (v / 1e7).toFixed(2) + ' Cr'; }
  function L(v) { return Math.abs(v) >= 1e7 ? cr(v) : '₹' + (v / 1e5).toFixed(1) + ' L'; }
  function rt(v) { return v == null || !isFinite(v) ? '–' : '₹' + (v < 100 ? v.toFixed(2) : Math.round(v).toLocaleString('en-IN')); }
  function n0(v) { return v == null || !isFinite(v) ? '–' : Math.round(v).toLocaleString('en-IN'); }
  function pc(v, d) { return v == null || !isFinite(v) ? '–' : v.toFixed(d || 0) + '%'; }
  function tr(s, k) { s = String(s == null ? '' : s); k = k || 30; return s.length <= k ? s : s.slice(0, k - 1) + '…'; }
  function sv(s, k) { return tr(String(s || '').replace(/[,.]?\s*(PVT\.?\s*LTD\.?|PRIVATE\s+LIMITED|LIMITED|LTD\.?|CO\.?,?\s*LTD\.?)\.?\s*$/i, '').trim(), k || 28); }
  function fam(s) { return String(s || '').replace(/\s*Family$/i, ''); }
  function first(s) { var p = String(s || '').trim().split(/\s+/); return p[0] && p[0].length <= 2 && p[1] ? p[0] + ' ' + p[1] : (p[0] || ''); }
  function pill(k, t) { return '<span class="pill ' + k + '">' + esc(t) + '</span>'; }
  function cell(x, tag) { if (x && typeof x === 'object' && x.c != null) return '<' + tag + ' class="' + x.c + '">' + x.v + '</' + tag + '>'; return '<' + tag + '>' + (x == null ? '' : x) + '</' + tag + '>'; }
  function l(v) { return { v: v, c: 'l' }; } function w(v) { return { v: v, c: 'w' }; } function e() { return { v: '·', c: 'e' }; }
  function table(h, rows, tot) {
    var s = '<table><tr>' + h.map(function (x) { return cell(x, 'th'); }).join('') + '</tr>' + rows.map(function (r) { return '<tr>' + r.map(function (x) { return cell(x, 'td'); }).join('') + '</tr>'; }).join('');
    if (tot) s += '<tr class="tot">' + tot.map(function (x) { return cell(x, 'td'); }).join('') + '</tr>';
    return s + '</table>';
  }
  function skeleton(h, n) { var rows = []; for (var i = 0; i < n; i++) rows.push(h.map(function (_, k) { return k ? e() : { v: '&nbsp;', c: 'e' }; })); return table(h, rows); }
  function kpi(label, code, v, s, color, bar) {
    return '<div class="p"><div class="k"><div class="kl"><span>' + label + '</span><span class="src">' + code + '</span></div><div class="kv"' + (color ? ' style="color:' + color + '"' : '') + '>' + v + '</div><div class="ks">' + s + '</div>' + (bar != null ? '<div class="bar"><i style="width:' + bar.toFixed(0) + '%"></i></div>' : '') + '</div></div>';
  }
  function kneed(label, code, s) { return '<div class="p" style="background:#F7F7F8;border-style:dashed"><div class="k"><div class="kl"><span>' + label + '</span><span class="src">' + code + '</span></div><div class="kv" style="font-size:18px;color:#5B6170">needs data</div><div class="ks">' + s + '</div></div></div>'; }
  function panel(n, t, sub, src, body, fld, sp) {
    return '<div class="p"><div class="ph"><span class="n' + (sp ? ' sp' : '') + '">' + n + '</span>' + t + ' <small>' + sub + '</small><span class="src">' + src + '</span></div>' + body + (fld ? '<div class="fld">' + fld + '</div>' : '') + '</div>';
  }
  function need(what, tpl) { return '<div class="need"><b>Needs data: ' + tpl + '.</b> ' + what + ' Download it on Templates and upload it on Upload &amp; data health.</div>'; }
  function hbars(data, o) {
    o = o || {}; var W = o.w || 520, lw = o.lw || 150, rh = 17, fs = 10, mx = Math.max.apply(null, data.map(function (d) { return Math.abs(d[1]); }).concat([1e-9])), Ht = data.length * rh + 4;
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="bar chart">';
    data.forEach(function (d, i) { var y = 2 + i * rh, bw = (W - lw - 125) * Math.abs(d[1]) / mx; s += '<text x="' + (lw - 5) + '" y="' + (y + 11.5) + '" text-anchor="end" font-size="' + fs + '">' + esc(tr(d[0], 28)) + '</text><rect x="' + lw + '" y="' + (y + 2) + '" width="' + bw.toFixed(1) + '" height="11" rx="2" fill="' + (d[3] || NAVY) + '"/><text x="' + (lw + bw + 4).toFixed(1) + '" y="' + (y + 11.5) + '" font-size="' + fs + '">' + esc(d[2] || L(d[1])) + '</text>'; });
    return s + '</svg>';
  }
  function cols(labels, series, o) {
    o = o || {}; var W = o.w || 640, Ht = o.h || 170, fmt = o.fmt || function (v) { return (v / 1e7).toFixed(1); }, x0 = 34, x1 = W - 6, y0 = Ht - 20, y1 = 8;
    if (!labels.length) return '<p class="ks">No data for the current filters.</p>';
    var tots = labels.map(function (_, i) { return sum(series, function (s) { return s[1][i] || 0; }); }), mx = Math.max.apply(null, tots.concat(o.line ? o.line : []).concat([1e-9])) * 1.1;
    var gw = (x1 - x0) / labels.length, s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + Ht + '" role="img" aria-label="monthly columns">';
    for (var i = 0; i < 5; i++) { var v = mx * i / 4, y = y0 - (y0 - y1) * i / 4; s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#E5E7EB"/><text x="' + (x0 - 4) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" font-size="9">' + fmt(v) + '</text>'; }
    labels.forEach(function (lb, i) {
      var cx = x0 + gw * (i + .5), bw = Math.min(34, gw * .62), y = y0;
      series.forEach(function (sr) { var hh = (y0 - y1) * (sr[1][i] || 0) / mx; y -= hh; s += '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hh.toFixed(1) + '" fill="' + sr[2] + '"/>'; });
      s += '<text x="' + cx.toFixed(1) + '" y="' + (y0 + 12) + '" text-anchor="middle" font-size="9.5">' + esc(lb) + '</text><text x="' + cx.toFixed(1) + '" y="' + (y - 3).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="600">' + fmt(tots[i]) + '</text>';
    });
    if (o.line && o.line.some(function (v) { return v; })) s += '<polyline fill="none" stroke="' + RED + '" stroke-width="1.8" stroke-dasharray="4 3" points="' + o.line.map(function (v, i) { return v ? (x0 + gw * (i + .5)).toFixed(1) + ',' + (y0 - (y0 - y1) * v / mx).toFixed(1) : null; }).filter(Boolean).join(' ') + '"/>';
    return s + '</svg>';
  }
  function legend(items) { return '<div class="lg">' + items.map(function (x) { return '<span><i class="sw" style="background:' + x[1] + '"></i>' + x[0] + '</span>'; }).join('') + '</div>'; }
  function grid(c, h, flex) { return '<div style="display:grid;grid-template-columns:' + c + ';gap:7px' + (h ? ';height:' + h + 'px;flex-shrink:0' : '') + (flex ? ';flex:1;min-height:0' : '') + '">'; }
  function col(ps) { ps = ps.slice(); ps[ps.length - 1] = ps[ps.length - 1].replace('<div class="p">', '<div class="p" style="flex:1">'); return '<div class="col">' + ps.join('') + '</div>'; }
  function board(title, sub, q, chips, body, feeds, per) {
    return '<div class="b"><div class="hd"><div><h1 class="t">' + title + '</h1><div class="st">' + sub + '</div><div class="q">' + q + '</div></div>' +
      '<div class="brand"><img src="logo.png" alt="Autocracy Machinery" style="height:38px;display:block;margin:0 0 5px auto">Filters: ' + chips.map(function (c) { return '<span class="chip">' + c + '</span>'; }).join('') + '</div></div>' +
      body + '<div class="ft"><span>' + feeds + '</span><span>' + per + '</span></div></div>';
  }

  // ---------------- shared figures ----------------
  function data(ctx) {
    var S = ctx.S, X = H.derive(ctx), Z = {};
    var V = (S.vendors || []).filter(function (v) { return v.n !== 'GRIR'; }).slice().sort(function (a, b) { return b.t - a.t; });
    Z.V = V; Z.vt = sum(V, function (v) { return v.t; }) || 1; Z.top10 = 100 * sum(V.slice(0, 10), function (v) { return v.t; }) / Z.vt;
    var sp = {}; V.forEach(function (v) { var k = v.s || '(No SPOC)'; var o = sp[k] = sp[k] || { k: k, v: 0, n: 0, imp: 0, cd0: 0 }; o.v += v.t; o.n++; o.imp += v.imp || 0; if (!(v.cd > 0)) o.cd0 += v.t; });
    Z.spoc = Object.keys(sp).map(function (k) { return sp[k]; }).sort(function (a, b) { return b.v - a.v; });
    Z.cred = [['No credit (0 d)', 0, 0], ['1–30 d', 1, 30], ['31–45 d', 31, 45], ['46–60 d', 46, 60], ['61–90 d', 61, 90], ['Over 90 d', 91, 1e9]].map(function (b) { var x = V.filter(function (v) { return (v.cd || 0) >= b[1] && (v.cd || 0) <= b[2]; }); return { l: b[0], n: x.length, v: sum(x, function (v) { return v.t; }) }; });
    Z.wcd = sum(V, function (v) { return (v.cd || 0) * v.t; }) / Z.vt; Z.creditSh = 100 * sum(V.filter(function (v) { return v.cd > 0; }), function (v) { return v.t; }) / Z.vt;
    var nv = V.filter(function (v) { return /new/i.test(v.st); }); Z.newV = nv.length; Z.newRep = nv.filter(function (v) { return v.pos > 1; }).length;
    var nm = {}; nv.forEach(function (v) { var d = E.date(v.first); if (!d) return; var m = H.mk(d); var o = nm[m] = nm[m] || { m: m, n: 0, r: 0 }; o.n++; if (v.pos > 1) o.r++; });
    Z.newByM = Object.keys(nm).sort().map(function (k) { return nm[k]; });
    var ns = {}; nv.forEach(function (v) { var k = v.s || '(No SPOC)'; var o = ns[k] = ns[k] || { k: k, n: 0, one: 0 }; o.n++; if (v.pos <= 1) o.one++; });
    Z.newBySpoc = Object.keys(ns).map(function (k) { return ns[k]; }).sort(function (a, b) { return b.n - a.n; });
    Z.zeroCred = V.filter(function (v) { return !(v.cd > 0); }).slice(0, 10);
    // risk score for top 12
    var pv = {}; ((S.price || {}).ven || []).forEach(function (x) { pv[key(x.k)] = x; });
    var byI = {}; X.pb.forEach(function (x) { (byI[x.i] = byI[x.i] || {})[x.p] = 1; });
    var soleN = {}; Object.keys(byI).forEach(function (i) { var ps = Object.keys(byI[i]); if (ps.length === 1) { var k = key(ps[0]); soleN[k] = (soleN[k] || 0) + 1; } });
    var qc = H.qcRows(ctx), ms = H.msRows(ctx).filter(function (m) { return m.grn && m.com; });
    Z.risk = V.slice(0, 12).map(function (v) {
      var k = key(v.n), shr = 100 * v.t / Z.vt, p = pv[k], sole = soleN[k] || 0;
      var sc = Math.min(25, shr * 2.5) + Math.min(25, sole / 2) + (v.cd > 0 ? 0 : 15) + (p ? Math.min(20, p.med / 3) : 0) + (v.imp > 0 ? 15 : 0);
      var q = qc.filter(function (x) { return key(x.v) === k; }), rec = sum(q, function (x) { return x.rec; }), rej = rec ? 100 * sum(q, function (x) { return x.rej; }) / rec : null;
      var m = ms.filter(function (x) { return key(x.v) === k; }), otd = m.length ? 100 * m.filter(function (x) { return x.grn <= x.com; }).length / m.length : null;
      if (rej != null) sc += Math.min(15, rej * 3); if (otd != null) sc += Math.min(15, (100 - otd) / 3);
      return { n: v.n, sh: shr, sole: sole, cd: v.cd, med: p ? p.med : null, imp: v.imp > 0, rej: rej, otd: otd, score: Math.round(Math.min(100, sc)) };
    }).sort(function (a, b) { return b.score - a.score; });
    var M = S.month || { labels: [], all: [], pos: [], rcv: [], ly: [], domestic: [], import: [], jobwork: [], capex: [] };
    Z.M = M; Z.TOT = sum(M.all); Z.POS = sum(M.pos); Z.RCV = sum(M.rcv);
    var di = S.domimp || []; Z.di = di; Z.IMP = sum(di.filter(function (r) { return r.t === 'Import'; }), function (r) { return r.v; });
    var tr0 = di.filter(function (r) { return r.t === 'Total'; })[0]; Z.DIT = tr0 ? tr0.v : sum(di, function (r) { return r.v; }) || 1; Z.IMPSH = 100 * Z.IMP / Z.DIT;
    Z.impTop = di.filter(function (r) { return r.t === 'Import'; }).sort(function (a, b) { return b.v - a.v; })[0] || { topSh: 0, topV: '' };
    var st = S.stock || { status: [], rcv: 0, bom: 0, adh: 0, close: 0 }; Z.st = st;
    Z.NU = (st.status || []).filter(function (x) { return /not used/i.test(x.s); })[0] || { n: 0, v: 0 };
    Z.OVER1 = (st.status || []).filter(function (x) { return /over 1/i.test(x.s); })[0] || { n: 0, v: 0 };
    Z.CONS = (st.bom || 0) + (st.adh || 0);
    Z.P = S.price || { bands: [], items: [], ven: [], spoc: [], fam: [], extra: 0, above: 0, crit: 0 };
    Z.R = S.reg || { alt: [], critList: [] };
    Z.qc = qc; Z.ms = H.msRows(ctx); Z.X = X;
    return Z;
  }
  function per(ctx) { return ctx.label; }

  // ================= MIS 1 · Management MIS =================
  function mis1(ctx) {
    var S = ctx.S, Z = data(ctx), M = Z.M, st = Z.st, P = Z.P, R = Z.R, NU = Z.NU, MON = M.labels.map(function (x) { return x.slice(0, 3); });
    var famI1 = ((S.fam || {}).i1 || []).slice().sort(function (a, b) { return b.v - a.v; }), famT = sum(famI1, function (x) { return x.v; }) || 1;
    var qc = Z.qc, ms = Z.ms.filter(function (m) { return m.grn && m.com; }), rec = sum(qc, function (x) { return x.rec; }), rr = rec ? 100 * sum(qc, function (x) { return x.rej; }) / rec : null, otd = ms.length ? 100 * ms.filter(function (m) { return m.grn <= m.com; }).length / ms.length : null;
    var k = grid('repeat(8,minmax(0,1fr))', 92) + [
      kpi('Total purchases', 'PO value', cr(Z.TOT), n0(Z.POS) + ' POs · before tax'),
      kpi('Received (MRN)', 'GRN value', cr(Z.RCV), pc(Z.TOT ? 100 * Z.RCV / Z.TOT : 0) + ' of PO value received'),
      kpi('Domestic : import', 'Split', (100 - Z.IMPSH).toFixed(0) + ' : ' + Z.IMPSH.toFixed(0), 'imports ' + cr(Z.IMP), null, 100 - Z.IMPSH),
      kpi('Active vendors', 'Vendors', n0(Z.V.length), Z.newV + ' new this year'),
      kpi('Top-10 vendor share', 'Concentration', pc(Z.top10), 'of PO value', Z.top10 > 50 ? RED : null),
      kpi('Credit purchases', 'Credit', pc(Z.creditSh), 'of PO value · avg ' + Z.wcd.toFixed(0) + ' days', Z.creditSh < 50 ? RED : null),
      kpi('Used vs bought', 'Consumption', pc(st.rcv ? 100 * Z.CONS / st.rcv : 0), L(Z.CONS) + ' used of ' + cr(st.rcv || 0) + ' bought'),
      kpi('Price escalation', 'Like-for-like', L(P.extra || 0), n0(P.crit) + ' lines up over 15%', RED)
    ].join('') + '</div>';
    var ser = [['Domestic', M.domestic || [], NAVY], ['Import', M.import || [], YEL], ['Job work', M.jobwork || [], GREY], ['Capex', M.capex || [], BLUE]];
    var p1 = panel(1, 'Total &amp; category-wise purchases', 'monthly PO value, ₹ Cr', 'Monthly · Family',
      cols(MON, ser, { w: 760, h: 215, line: M.ly }) + legend(ser.map(function (s) { return [s[0], s[2]]; }).concat([['Same month last year', RED]])) +
      table(['Family I1', 'PO value', 'Share', 'Previous period', 'Change'], famI1.slice(0, 6).map(function (f) { return [l(fam(f.f1)), L(f.v), pc(100 * f.v / famT), f.prev ? L(f.prev) : '–', f.prev ? pc(100 * (f.v / f.prev - 1)) : 'new']; }),
        ['Total', L(famT), '100%', L(sum(famI1, function (x) { return x.prev; })), '']),
      'Month, order type, I1, PO value, previous period · <i>Monthly Trend, Item Family-wise (family table on that export’s own period)</i>');
    var p2 = panel(2, 'Domestic vs import', 'by order type and currency', 'Dom vs Import',
      table(['Order type', 'Cur', 'PO value', 'Share', 'POs', 'Vendors', l('Largest vendor'), 'Its share'], Z.di.filter(function (r) { return r.t !== 'Total'; }).map(function (r) { return [l(r.t), r.cur, L(r.v), pc(100 * r.v / Z.DIT, 1), n0(r.pos), n0(r.ven), l(sv(r.topV, 24)), pc(r.topSh)]; })) +
      '<div class="ph" style="font-size:12.5px">Imports by item family</div>' + hbars(((S.xr || {}).impFam || []).slice(0, 7).map(function (x) { return [x.k, x.v, null, YEL]; }), { w: 560, lw: 150 }) +
      '<div class="note"><b>' + pc(Z.impTop.topSh) + ' of the largest import stream</b> goes to one vendor (' + esc(sv(Z.impTop.topV, 26)) + '). ' + n0(R.impItems) + ' items are bought only from import vendors.</div>');
    var p3 = panel(3, 'Top vendors and SPOCs', 'top 10 vendors · all SPOCs', 'Vendor Ranking',
      table(['#', l('Vendor'), 'PO value', 'Share', l('SPOC'), 'Credit'], Z.V.slice(0, 10).map(function (v, i) { return [i + 1, l(esc(sv(v.n, 30))), L(v.t), pc(100 * v.t / Z.vt, 1), l(esc(first(v.s))), v.cd ? v.cd.toFixed(0) + ' d' : '<span class="dn">0 d</span>']; })) +
      table([l('SPOC'), 'PO value', 'Share', 'Vendors', 'Import', 'No credit'], Z.spoc.slice(0, 7).map(function (s) { return [l(esc(tr(s.k, 26))), L(s.v), pc(100 * s.v / Z.vt), n0(s.n), s.imp ? L(s.imp) : '–', s.v ? pc(100 * s.cd0 / s.v) : '–']; })));
    var p4 = panel(4, 'Credit purchases &amp; consumption', 'credit terms on PO value · bought vs used', 'Vendor · Stock',
      hbars(Z.cred.map(function (c) { return [c.l, c.v, L(c.v) + ' · ' + c.n + ' vendors', /^No/.test(c.l) ? RED : NAVY]; }), { w: 560, lw: 110 }) +
      table([l('Stock status'), 'Items', 'Value'], (st.status || []).slice(0, 4).map(function (x) { return [l(x.s), n0(x.n), L(x.v)]; })) +
      '<div class="note">Bought ' + cr(st.rcv || 0) + ' · used against BOM ' + L(st.bom || 0) + ' · ad hoc ' + L(st.adh || 0) + ' · closing stock ' + cr(st.close || 0) + '.</div>');
    var p5;
    if (qc.length || ms.length) {
      var vq = H.arr(H.grp(qc, function (x) { return x.v; }), function (k_, a) { var r0 = sum(a, function (x) { return x.rec; }); return { k: k_, r: r0 ? 100 * sum(a, function (x) { return x.rej; }) / r0 : 0, n: a.length }; });
      var vm = H.arr(H.grp(ms, function (x) { return x.v; }), function (k_, a) { return { k: k_, o: 100 * a.filter(function (x) { return x.grn <= x.com; }).length / a.length, d: H.avg(a.filter(function (x) { return x.grn > x.com; }).map(function (x) { return H.days(x.com, x.grn); })), n: a.length }; });
      var names = {}; vq.forEach(function (x) { names[x.k] = names[x.k] || {}; names[x.k].r = x.r; names[x.k].g = x.n; }); vm.forEach(function (x) { names[x.k] = names[x.k] || {}; names[x.k].o = x.o; names[x.k].d = x.d; });
      var rows = Object.keys(names).map(function (k_) { var o = names[k_]; return { k: k_, r: o.r, o: o.o, d: o.d, g: o.g, bad: (o.r || 0) * 5 + (100 - (o.o == null ? 100 : o.o)) }; }).sort(function (a, b) { return b.bad - a.bad; }).slice(0, 5);
      p5 = panel(5, 'Vendor quality &amp; delivery', 'rejection and on-time delivery', 'QC · Milestones',
        grid('1fr 1fr') + (qc.length ? kpi('QC rejection', 'Quality', pc(rr, 1), 'rejected ÷ received qty', rr > 2 ? RED : GRN) : kneed('QC rejection', 'Quality', 'GRN and QC Results')) + (ms.length ? kpi('On-time delivery', 'Delivery', pc(otd), 'GRN ≤ committed date', otd < 90 ? RED : GRN) : kneed('On-time delivery', 'Delivery', 'PO Milestones')) + '</div>' +
        table([l('Vendor'), 'GRNs', 'Rejection', 'On time', 'Avg delay'], rows.map(function (x) { return [l(esc(sv(x.k, 26))), n0(x.g), pc(x.r, 1), pc(x.o), x.d != null ? x.d.toFixed(1) + ' d' : '–']; })));
    } else {
      p5 = panel(5, 'Vendor quality &amp; delivery', 'rejection and on-time delivery', 'QC · Milestones',
        grid('1fr 1fr') + kneed('QC rejection', 'Quality', 'rejected ÷ received qty') + kneed('On-time delivery', 'Delivery', 'GRN ≤ committed date') + '</div>' +
        skeleton(['Vendor', 'GRNs', 'Rejection', 'On time', 'Avg delay'], 4) + need('Shows rejection % and on-time % for the month, and the five worst vendors on each.', 'GRN and QC Results + PO Milestones'));
    }
    var p6 = panel(6, 'Price escalation', 'like-for-like rise vs last PO', 'Price Variation',
      table([l('Band'), 'Lines', 'Extra cost'], (P.bands || []).map(function (b) { return [l(b.b), n0(b.n), L(b.x)]; }), ['Total', n0(sum(P.bands, function (b) { return b.n; })), L(sum(P.bands, function (b) { return b.x; }))]) +
      table([l('Family I2'), 'Lines', 'Items', 'Median rise', 'Extra cost'], (P.fam || []).map(function (x) { return [l(fam(x.k)), n0(x.n), n0(x.it), pc(x.med), L(x.x)]; })) +
      table([l('Item'), l('Vendor'), 'Was', 'Now', 'Rise'], (P.items || []).slice(0, 6).map(function (x) { return [l(esc(tr(x.n, 22))), l(esc(sv(x.v, 18))), rt(x.was), rt(x.now), '<span class="dn">+' + x.inc.toFixed(0) + '%</span>']; })));
    var acts = [['Slow-moving stock', n0(Z.NU.n) + ' items unused all period · ' + L(Z.NU.v), 'Stores', Z.NU.v > 0 ? 'bad' : 'ok'],
      ['Single-source critical items', n0(R.crit) + ' items · ' + L(R.critV || 0), 'Purchase Head', R.crit ? 'bad' : 'ok'],
      ['Import concentration', pc(Z.impTop.topSh) + ' of the largest import stream with one vendor', 'Purchase Head', Z.impTop.topSh > 40 ? 'bad' : 'warn'],
      ['Price escalation', n0(P.crit) + ' lines over 15% · ' + L(P.extra || 0), 'SPOCs', 'warn'],
      ['Credit terms', pc(100 - Z.creditSh) + ' of PO value on 0 credit days', 'Accounts', 'warn']];
    if (rr != null) acts.push(['Vendor quality', 'rejection ' + pc(rr, 1), 'QC Head', rr > 2 ? 'bad' : 'ok']);
    if (otd != null) acts.push(['Delivery delay', pc(otd) + ' on time', 'SPOCs', otd < 90 ? 'bad' : 'ok']);
    var f0 = famI1[0], f1 = famI1[1];
    var p7 = panel('!', 'Management actions this month', 'from the alerts', 'Alerts',
      table([l('Issue'), w('Now'), l('Owner'), l('')], acts.map(function (a) { return [l(a[0]), w(a[1]), l(a[2]), l(pill(a[3], a[3] === 'bad' ? 'Act' : a[3] === 'ok' ? 'Clear' : 'Watch'))]; })) +
      '<div class="ph" style="font-size:12.5px">The five management questions</div><ul class="ins">' +
      '<li><b>Spend:</b> ' + cr(Z.TOT) + ' ordered' + (f0 && f1 ? '; ' + esc(fam(f0.f1)) + ' and ' + esc(fam(f1.f1)) + ' are ' + pc(100 * (f0.v + f1.v) / famT) + ' of family spend' : '') + '.</li>' +
      '<li><b>Efficiency:</b> ' + L(Z.NU.v) + ' of stock not used in the period; ' + pc(st.rcv ? 100 * Z.CONS / st.rcv : 0) + ' of purchases consumed.</li>' +
      '<li><b>Performance:</b> ' + (rr != null || otd != null ? 'rejection ' + pc(rr, 1) + ', on time ' + pc(otd) + '.' : 'quality and on-time figures start with the QC and Milestone files.') + '</li>' +
      '<li><b>Risk:</b> ' + n0(R.single) + ' items single-vendor; ' + pc(Z.impTop.topSh) + ' of the largest import stream with one vendor.</li>' +
      '<li><b>Savings:</b> ' + L(R.altSave || 0) + ' by moving to the cheapest current vendor; ' + L(P.above || 0) + ' paid above last PO rate.</li></ul>', null, true);
    return board('Management MIS', 'MIS 1 · Level 1 · monthly · for the MD and management · purchases, domestic vs import, vendors and SPOCs, credit and consumption, quality and delivery, price · ' + esc(per(ctx)),
      'How much did we buy, from whom, on what terms, and where did it cost us more?', ['Month', 'Quarter', 'FY', 'Order type', 'I1'],
      k + grid('1.25fr 1fr 1fr', 0, true) + col([p1, p2]) + col([p3, p6]) + col([p4, p5, p7]) + '</div>',
      'Feeds from: Monthly Trend · Item Family-wise · Domestic vs Import · Vendor Ranking · Purchased vs Consumed · Item Price Variation · QC and Milestone templates', 'Data: ' + esc(per(ctx)));
  }

  // ================= MIS 2 · Operational MIS =================
  function mis2(ctx) {
    var S = ctx.S, Z = data(ctx), st = Z.st, P = Z.P, NU = Z.NU, it = S.items || {}, ms = Z.ms, qc = Z.qc, asOf = H.msAsOf(ms);
    var dn = ms.filter(function (m) { return m.grn && m.com; }), late = dn.filter(function (m) { return m.grn > m.com; }), lead = H.avg(ms.map(function (m) { return H.days(m.pod, m.grn); }));
    var rec = sum(qc, function (x) { return x.rec; }), rr = rec ? 100 * sum(qc, function (x) { return x.rej; }) / rec : null;
    var ch = ctx.credHist || {}, snaps = Object.keys(ch).sort(), vm = H.vmLatest(H.vmRows(ctx)), im = H.imRows(ctx);
    var moves = [];
    if (snaps.length >= 2) { var a0 = ch[snaps[snaps.length - 2]], b0 = ch[snaps[snaps.length - 1]]; Object.keys(b0).forEach(function (n) { if (a0[n] != null && a0[n] !== b0[n]) moves.push({ n: n, was: a0[n], now: b0[n] }); }); }
    vm.forEach(function (x) { var pr = x.pcd != null ? x.pcd : x.hist.length > 1 ? x.hist[x.hist.length - 2].cd : null; if (pr != null && pr !== x.cd && !moves.some(function (m) { return key(m.n) === key(x.n); })) moves.push({ n: x.n, was: pr, now: x.cd }); });
    var hasMoves = snaps.length >= 2 || vm.some(function (x) { return x.pcd != null || x.hist.length > 1; });
    var sa = (ctx.D.STOCKAGE || []);
    var k = grid('repeat(8,minmax(0,1fr))', 92) + [
      ms.length ? kpi('PO → GRN lead time', '2.1', lead != null ? lead.toFixed(1) + ' d' : '–', 'average, PO date to GRN') : kneed('PO → GRN lead time', '2.1', 'PO Milestones'),
      ms.length ? kpi('On-time delivery', '2.1', pc(dn.length ? 100 * (dn.length - late.length) / dn.length : null), n0(late.length) + ' late POs', late.length ? RED : GRN) : kneed('On-time delivery', '2.1', 'PO Milestones'),
      qc.length ? kpi('Rejection rate', '2.2', pc(rr, 1), n0(qc.length) + ' GRNs', rr > 2 ? RED : GRN) : kneed('Rejection rate', '2.2', 'GRN and QC Results'),
      kpi('SPOCs', '2.3', n0(Z.spoc.filter(function (s) { return !/no spoc/i.test(s.k); }).length), Z.spoc.length ? 'top SPOC ' + pc(100 * Z.spoc[0].v / Z.vt) + ' of PO value' : ''),
      hasMoves ? kpi('Credit-term changes', '2.4', n0(moves.length), n0(moves.filter(function (m) { return m.now < m.was; }).length) + ' vendors cut terms', moves.some(function (m) { return m.now < m.was; }) ? RED : null) : kpi('Credit snapshots', '2.4', snaps.length + ' of 2', 'movement shows from the second monthly upload'),
      kpi('New vendors', '2.5', n0(Z.newV), Z.newRep + ' placed a repeat PO'),
      im.length ? kpi('New item codes', '2.6', n0(im.length), n0(im.filter(function (x) { return x.crit; }).length) + ' critical') : kneed('New item codes', '2.6', 'Item Master Additions'),
      kpi('Stock not used', '2.7', cr(NU.v), n0(NU.n) + ' items · ' + pc(st.close ? 100 * NU.v / st.close : 0) + ' of closing stock', RED)
    ].join('') + '</div>';
    var pr = (((S.project || {}).rows) || []).slice().sort(function (a, b) { return b.pend - a.pend; });
    var q1body;
    if (ms.length) {
      var vl = H.arr(H.grp(ms.filter(function (m) { return m.pod && m.grn; }), function (m) { return m.v; }), function (k_, a) { var d = a.filter(function (m) { return m.com; }), lt = d.filter(function (m) { return m.grn > m.com; }); return { k: k_, n: a.length, lt: H.avg(a.map(function (m) { return H.days(m.pod, m.grn); })), o: d.length ? 100 * (d.length - lt.length) / d.length : null, late: lt.length }; }).sort(function (a, b) { return b.late - a.late || b.lt - a.lt; });
      var od = ms.filter(function (m) { return !m.grn && m.com && m.com < asOf && !/cancel/i.test(m.st); });
      q1body = table([l('Vendor'), 'POs', 'PO → GRN', 'On time', 'Late POs'], vl.slice(0, 6).map(function (x) { return [l(esc(sv(x.k, 26))), n0(x.n), x.lt != null ? x.lt.toFixed(1) + ' d' : '–', pc(x.o), n0(x.late)]; })) +
        '<div class="note">' + n0(od.length) + ' open POs are past their committed date.</div>';
    } else q1body = skeleton(['Vendor', 'POs', 'PO → GRN', 'Committed', 'On time', 'Late POs'], 5) + need('Average days PO → GRN, on-time %, delay buckets, open POs past their committed date.', 'PO Milestones');
    var q1 = panel(1, 'PO-to-GRN lead time', 'by vendor · open POs', 'Milestones · Project', q1body +
      '<div class="ph" style="font-size:12.5px">Open PO value by project</div>' + table([l('Project'), 'PO value', 'Received', 'Pending'], pr.slice(0, 5).map(function (x) { return [l(esc(tr(x.k, 26))), L(x.v), L(x.rcv), L(x.pend)]; }), ['All projects', cr((S.project || {}).total || 0), cr((S.project || {}).rcv || 0), cr((S.project || {}).pend || 0)]));
    var q2;
    if (qc.length) {
      var vr = H.arr(H.grp(qc, function (x) { return x.v; }), function (k_, a) { var r0 = sum(a, function (x) { return x.rec; }), rj = sum(a, function (x) { return x.rej; }); return { k: k_, n: a.length, rec: r0, rej: rj, r: r0 ? 100 * rj / r0 : 0 }; }).sort(function (a, b) { return b.r - a.r || b.rej - a.rej; });
      var rs = H.arr(H.grp(qc.filter(function (x) { return x.rej > 0; }), function (x) { return x.why || 'Not stated'; }), function (k_, a) { return { k: k_, n: a.length, q: sum(a, function (x) { return x.rej; }), v: sum(a, function (x) { return x.rv; }), ven: H.arr(H.grp(a, function (x) { return x.v; }), function () { return 1; }).length }; }).sort(function (a, b) { return b.q - a.q; });
      q2 = panel(2, 'Item- and vendor-level rejection', 'rejected ÷ received qty', 'GRN · QC',
        table([l('Vendor'), 'GRNs', 'Received', 'Rejected', 'Rejection'], vr.slice(0, 8).map(function (x) { return [l(esc(sv(x.k, 26))), n0(x.n), n0(x.rec), n0(x.rej), x.r > 2 ? '<span class="dn">' + pc(x.r, 1) + '</span>' : pc(x.r, 1)]; })) +
        '<div class="ph" style="font-size:12.5px">Rejection reasons</div>' + table([l('Reason'), 'GRNs', 'Rejected qty', 'Value', 'Vendors'], rs.slice(0, 4).map(function (x) { return [l(esc(tr(x.k, 30))), n0(x.n), n0(x.q), L(x.v), n0(x.ven)]; })));
    } else q2 = panel(2, 'Item- and vendor-level rejection', 'rejected ÷ received qty', 'GRN · QC',
      skeleton(['Vendor / item', 'GRNs', 'Received', 'Rejected', 'Rejection', 'Trend'], 8) + need('Top rejecting vendors and items, reasons, and a 2-month rising-rejection flag.', 'GRN and QC Results') +
      '<div class="ph" style="font-size:12.5px">Rejection reasons · rising for 2 months</div>' + skeleton(['Reason', 'GRNs', 'Rejected qty', 'Value', 'Vendors'], 4));
    var spOt = {}; H.grp(dn, function (m) { return m.s; }).forEach(function (a, k_) { spOt[k_] = 100 * a.filter(function (m) { return m.grn <= m.com; }).length / a.length; });
    var spRj = {}; H.grp(qc, function (x) { return x.s; }).forEach(function (a, k_) { var r0 = sum(a, function (x) { return x.rec; }); spRj[k_] = r0 ? 100 * sum(a, function (x) { return x.rej; }) / r0 : 0; });
    var q3 = panel(3, 'SPOC-wise performance', 'value, escalation and coverage', 'Vendor · Price',
      table([l('SPOC'), 'PO value', 'Vendors', 'Esc. lines', 'Extra cost', 'Median rise', 'No credit', 'On time', 'Rejection'], Z.spoc.slice(0, 7).map(function (s) {
        var p = (P.spoc || []).filter(function (x) { return x.k === s.k; })[0];
        return [l(esc(tr(s.k, 22))), L(s.v), n0(s.n), p ? n0(p.n) : '–', p ? L(p.x) : '–', p ? pc(p.med) : '–', s.v ? pc(100 * s.cd0 / s.v) : '–', spOt[s.k] != null ? pc(spOt[s.k]) : e(), spRj[s.k] != null ? pc(spRj[s.k], 1) : e()];
      })) + (ms.length && qc.length ? '' : '<div class="ks">On-time and rejection columns fill once PO Milestones and QC results are uploaded.</div>'));
    var last = snaps.length >= 2 ? ch[snaps[snaps.length - 2]] : null;
    var q4 = panel(4, 'Credit movement', 'month on month', 'Credit snapshots',
      table([l('Credit days'), 'Vendors', 'PO value', 'Last month', 'Change'], Z.cred.map(function (c) {
        if (!last) return [l(c.l), n0(c.n), L(c.v), e(), e()];
        var rng = { 'No credit (0 d)': [0, 0], '1–30 d': [1, 30], '31–45 d': [31, 45], '46–60 d': [46, 60], '61–90 d': [61, 90], 'Over 90 d': [91, 1e9] }[c.l], pn = Object.keys(last).filter(function (n) { var d = last[n] || 0; return d >= rng[0] && d <= rng[1]; }).length;
        return [l(c.l), n0(c.n), L(c.v), n0(pn), (c.n - pn > 0 ? '+' : '') + (c.n - pn)];
      })) +
      (moves.length ? table([l('Vendor'), 'Was', 'Now', 'Change'], moves.slice(0, 6).map(function (m) { return [l(esc(sv(m.n, 28))), m.was + ' d', m.now + ' d', m.now < m.was ? '<span class="dn">' + (m.now - m.was) + '</span>' : '+' + (m.now - m.was)]; })) :
        '<div class="ph" style="font-size:12.5px">Largest vendors on 0 credit days (first to negotiate)</div>' + table([l('Vendor'), l('SPOC'), 'POs', 'PO value'], Z.zeroCred.slice(0, 8).map(function (v) { return [l(esc(sv(v.n, 30))), l(esc(first(v.s))), n0(v.pos), L(v.t)]; }))) +
      '<div class="note">Each Vendor Ranking upload saves that month’s credit days' + (snaps.length ? ' (' + snaps.length + ' saved so far)' : '') + '. From the second upload this shows vendors that improved or cut terms.</div>');
    var nb = Z.newByM;
    var q5 = panel(5, 'Vendor additions', 'first PO this year, by month', 'Vendor Ranking',
      cols(nb.map(function (x) { return MN[+x.m.slice(5) - 1]; }), [['Repeat PO', nb.map(function (x) { return x.r; }), NAVY], ['One PO only', nb.map(function (x) { return x.n - x.r; }), YEL]], { w: 520, h: 130, fmt: function (v) { return v.toFixed(0); } }) +
      legend([['Placed a repeat PO', NAVY], ['One PO only', YEL]]) +
      table([l('SPOC'), 'New vendors', 'One PO only'], Z.newBySpoc.slice(0, 4).map(function (x) { return [l(esc(tr(x.k, 24))), n0(x.n), n0(x.one)]; })));
    var q6;
    if (im.length) {
      var byM = H.grp(im.filter(function (x) { return x.d; }), function (x) { return H.mk(x.d); }), bought = {}; Z.X.pb.forEach(function (x) { bought[key(x.i)] = 1; });
      q6 = panel(6, 'New item-code additions', 'per month, by department', 'Item Master',
        table([l('Month'), 'New codes', 'Critical', 'Bought yet', l('Top requester')], Array.from(byM.keys()).sort().map(function (m) { var a = byM.get(m), dp = H.arr(H.grp(a, function (x) { return x.dept; }), function (k_, b) { return { k: k_, n: b.length }; }).sort(function (x, y) { return y.n - x.n; })[0]; return [l(H.mkl(m)), n0(a.length), n0(a.filter(function (x) { return x.crit; }).length), n0(a.filter(function (x) { return bought[key(x.n)]; }).length), l(esc(dp ? dp.k : ''))]; })) +
        '<div class="note">Item-master hygiene: ' + n0(it.dupNames) + ' item names used on more than one code; ' + n0(it.zero) + ' codes bought at zero value.</div>');
    } else q6 = panel(6, 'New item-code additions', 'per month, by department', 'Item Master',
      skeleton(['Month', 'New codes', 'Critical', 'Bought yet', 'Requested by'], 3) + need('New codes per month, requesting department, critical codes, and codes created but not yet bought.', 'Item Master Additions') +
      '<div class="note">Item-master hygiene today: ' + n0(it.dupNames) + ' item names used on more than one code; ' + n0(it.zero) + ' codes bought at zero value.</div>');
    var ageing = '';
    if (sa.length) {
      var rows = sa.map(function (r) { return { v: num(r['Closing Value (Rs)']), lr: E.date(r['Last Receipt Date']), as: E.date(r['As Of Date']) }; }).filter(function (x) { return x.v > 0; }), as = rows.reduce(function (m, x) { return x.as && (!m || x.as > m) ? x.as : m; }, null) || new Date();
      var bk = [['0–90 days', 0, 90], ['91–180 days', 91, 180], ['181–365 days', 181, 365], ['Over 1 year', 366, 1e9]];
      ageing = '<div class="ph" style="font-size:12.5px">Ageing by last receipt</div>' + hbars(bk.map(function (b, i) { var a = rows.filter(function (x) { var d = x.lr ? H.days(x.lr, as) : 1e9; return d >= b[1] && d <= b[2]; }); return [b[0], sum(a, function (x) { return x.v; }), null, i > 1 ? RED : NAVY]; }), { w: 520, lw: 110 });
    }
    var q7 = panel(7, 'Consumption &amp; inventory ageing', 'stock cover and idle stock', 'Purchased vs Consumed',
      hbars((st.status || []).slice(0, 5).map(function (x) { return [x.s, x.v, L(x.v) + ' · ' + n0(x.n), /not used|over 1/i.test(x.s) ? RED : NAVY]; }), { w: 520, lw: 130 }) + ageing +
      table([l('Largest idle items'), l('Group'), 'Value'], (st.idle || []).slice(0, sa.length ? 4 : 8).map(function (x) { return [l(esc(tr(x.n, 30))), l(esc(tr(x.g || '', 16))), L(x.v)]; })) +
      (sa.length ? '' : '<div class="ks">Ageing in days (0–90 / 91–180 / 181–365 / over 1 year) switches on with Stock Ageing by Warehouse.</div>'));
    return board('Operational MIS', 'MIS 2 · Level 2 · weekly / monthly · for purchase managers and department heads · lead time, rejection, SPOC performance, credit movement, vendor and item additions, consumption and ageing · ' + esc(per(ctx)),
      'Are POs arriving on time and to spec, how is each SPOC doing, and what is building up in stores?', ['Week', 'Month', 'SPOC', 'Vendor', 'Department', 'I1–I3'],
      k + grid('1fr 1fr 1fr', 0, true) + col([q1, q2]) + col([q3, q4]) + col([q5, q6, q7]) + '</div>',
      'Feeds from: Vendor Ranking · Item Price Variation · Project-wise · Purchased vs Consumed · PO Milestones · GRN and QC Results · Item Master · credit snapshots', 'Data: ' + esc(per(ctx)));
  }

  // ================= MIS 3 · Strategic & Predictive MIS =================
  function mis3(ctx) {
    var S = ctx.S, Z = data(ctx), st = Z.st, P = Z.P, R = Z.R, NU = Z.NU, dist = (S.xr || {}).dist || { '1': [0, 0], '2': [0, 0], '3': [0, 0], '4+': [0, 0] }, rk = Z.risk;
    var qt = H.qtRows(ctx), bud = ctx.D.BUDGET || [], ch = ctx.credHist || {}, snaps = Object.keys(ch).sort();
    var neg = sum(qt.filter(function (x) { return x.sel && x.q1 != null && x.q1 > x.qr; }), function (x) { return (x.q1 - x.qr) * x.q; });
    var bT = sum(bud, function (r) { return num(r['Budget (Rs)']); }), aT = sum((Z.M || {}).all || []);
    var pipe = (R.altSave || 0) + (P.above || 0) + NU.v * 0.1 + (qt.length ? neg : 0) + (bud.length && bT > aT ? bT - aT : 0);
    var k = grid('repeat(8,minmax(0,1fr))', 92) + [
      kpi('Vendors at risk', '3.1', n0(rk.filter(function (r) { return r.score >= 30; }).length), 'medium or high, of top 12 · ' + rk.filter(function (r) { return r.score >= 50; }).length + ' high', RED),
      kpi('Single-source items', '3.2', n0(R.single), cr(R.singleV || 0) + ' bought', RED),
      kpi('Critical, one vendor', '3.2', n0(R.crit), L(R.critV || 0), RED),
      kpi('Alternate-vendor saving', '3.4', L(R.altSave || 0), n0(R.altItems) + ' items with a cheaper current vendor', GRN),
      kpi('Escalation to recover', '3.5', L(P.above || 0), 'paid above previous PO rate'),
      kpi('Slow stock to release', '3.7', cr(NU.v), 'working capital tied up'),
      kpi('Credit terms set', '3.8', pc(Z.creditSh), 'avg ' + Z.wcd.toFixed(0) + ' days on PO value'),
      kpi('Savings pipeline', '3.6', cr(pipe), 'see panel 6', GRN)
    ].join('') + '</div>';
    var hasQD = rk.some(function (r) { return r.rej != null || r.otd != null; });
    var s1 = panel(1, 'Vendor risk scoring', 'top 12 vendors by value · 0–100', 'Model',
      table([l('Vendor'), 'Share', 'Sole items', 'Credit', 'Median rise', 'Import'].concat(hasQD ? ['Rejection', 'On time'] : []).concat(['Score', l('Band')]), rk.map(function (r) {
        return [l(esc(sv(r.n, 26))), pc(r.sh, 1), n0(r.sole), r.cd ? r.cd.toFixed(0) + ' d' : '<span class="dn">0 d</span>', r.med != null ? pc(r.med) : '–', r.imp ? 'Yes' : '–'].concat(hasQD ? [pc(r.rej, 1), pc(r.otd)] : []).concat(['<b>' + r.score + '</b>', l(r.score >= 50 ? pill('bad', 'High') : r.score >= 30 ? pill('warn', 'Medium') : pill('ok', 'Low'))]);
      })) + '<div class="ks">Score = spend share (25) + single-source items (25) + no credit terms (15) + price rise (20) + import (15)' + (hasQD ? ' + rejection and late delivery (up to 15 each), capped at 100.' : '. Quality and delivery join the score when QC results and PO Milestones are uploaded.') + '</div>');
    var s2 = panel(2, 'Single-source dependency', 'items by number of vendors', 'Register',
      hbars(['1', '2', '3', '4+'].map(function (k_) { return [k_ + ' vendor' + (k_ !== '1' ? 's' : ''), dist[k_][1], n0(dist[k_][0]) + ' items · ' + L(dist[k_][1]), k_ === '1' ? RED : NAVY]; }), { w: 520, lw: 80 }) +
      table([l('Critical single-source item'), l('Vendor'), 'Value'], (R.critList || []).slice(0, 5).map(function (x) { return [l(esc(tr(x.i, 28))), l(esc(sv(x.p, 20))), L(x.v)]; })));
    var s3 = panel(3, 'Vendor replacement suggestions', 'rising prices or single-source exposure', 'Price · Register',
      table([l('Vendor'), 'Esc. lines', 'Median rise', 'Extra cost', w('Suggestion')], (P.ven || []).slice().sort(function (a, b) { return b.x - a.x; }).slice(0, 6).map(function (x) { return [l(esc(sv(x.k, 24))), n0(x.n), '<span class="dn">' + x.med.toFixed(0) + '%</span>', L(x.x), w(x.med > 20 ? 'Re-quote; develop alternate' : 'Negotiate rate')]; })));
    var s4 = panel(4, 'Alternate vendor development', 'same item, cheaper current vendor', 'Register',
      table([l('Item'), l('Cheapest vendor'), 'Rate', 'Dearest rate', 'Gap', 'Saving'], (R.alt || []).slice(0, 8).map(function (x) { return [l(esc(tr(x.i, 24))), l(esc(sv(x.lo, 18))), rt(x.lr), rt(x.hr), x.gap.toFixed(0) + '%', L(x.sav)]; })) +
      '<div class="ks">' + n0(R.altItems) + ' items are bought from two or more vendors at different rates; moving each to its cheapest current vendor saves ' + L(R.altSave || 0) + '.</div>');
    var s5 = panel(5, 'Price escalation alerts', 'over 15% vs last PO', 'Price Variation',
      table([l('Item'), l('Vendor'), 'Was', 'Now', 'Rise', 'Extra'], (P.items || []).slice(0, 6).map(function (x) { return [l(esc(tr(x.n, 22))), l(esc(sv(x.v, 18))), rt(x.was), rt(x.now), '<span class="dn">+' + x.inc.toFixed(0) + '%</span>', L(x.x)]; })));
    var sav = [['Move items to the cheapest current vendor', R.altSave || 0, 'Register', 'ok'], ['Recover like-for-like price rises', P.above || 0, 'Price Variation', 'ok'], ['Release 10% of unused stock', NU.v * 0.1, 'Purchased vs Consumed', 'warn'],
      ['Negotiated savings (first vs final quote)', qt.length ? neg : null, 'Quotation Comparison', qt.length ? 'ok' : 'nd'], ['Budget saving', bud.length ? bT - aT : null, 'Purchase Budget', bud.length ? (bT >= aT ? 'ok' : 'bad') : 'nd']];
    var s6 = panel(6, 'Procurement savings opportunities', 'pipeline by lever', 'All',
      table([w('Lever'), 'Amount', l('Source'), l('')], sav.map(function (x) { return [w(x[0]), x[1] != null ? L(x[1]) : e(), l(x[2]), l(pill(x[3], x[3] === 'nd' ? 'Needs data' : x[3] === 'bad' ? 'Over budget' : 'Live'))]; })) +
      hbars(sav.filter(function (x) { return x[1] != null && x[1] > 0; }).map(function (x) { return [x[0], x[1], null, GRN]; }), { w: 520, lw: 190 }) +
      (qt.length && bud.length ? '' : '<div class="ks">Negotiated and budget savings join the pipeline when the Quotation Comparison and Purchase Budget files are uploaded.</div>'));
    var top = Z.V.slice(0, 10);
    var s7 = panel(7, 'Working-capital optimisation', 'stock and commitments', 'Stock · Project',
      hbars([['Closing stock', st.close || 0], ['Not used this period', NU.v], ['Cover over 1 year', Z.OVER1.v], ['Open PO value (to receive)', (S.project || {}).pend || 0]].map(function (x) { return [x[0], x[1], null, /Not used|over 1/.test(x[0]) ? RED : NAVY]; }), { w: 520, lw: 150 }) +
      '<div class="note">Credit days on PO value average <b>' + Z.wcd.toFixed(0) + ' days</b>; moving the top 10 vendors to 30 days would fund about ' + L(sum(top.filter(function (v) { return !v.cd; }), function (v) { return v.t; }) * 30 / 365) + ' of stock.</div>' +
      '<div class="ph" style="font-size:12.5px">Largest unused stock lines to clear first</div>' + table([l('Item'), l('Group'), 'Value'], (st.idle || []).slice(0, 10).map(function (x) { return [l(esc(tr(x.n, 36))), l(esc(tr(x.g || '', 18))), L(x.v)]; })));
    var lastC = snaps.length >= 2 ? ch[snaps[snaps.length - 2]] : null;
    var s8 = panel(8, 'Credit-negotiation effectiveness', 'terms won vs last month', 'Credit snapshots',
      table([l('Vendor'), 'PO value', 'Credit now', 'Last month', 'Change'], top.map(function (v) { var was = lastC ? lastC[v.n] : null; return [l(esc(sv(v.n, 24))), L(v.t), (v.cd ? v.cd.toFixed(0) : 0) + ' d', was != null ? was + ' d' : e(), was != null ? ((v.cd || 0) - was > 0 ? '+' : '') + ((v.cd || 0) - was) : e()]; })) +
      '<div class="ks">' + (lastC ? 'Compared with the upload of ' + snaps[snaps.length - 2] + '.' : 'Vendors improved / cut, value-weighted days gained, from the second monthly upload.') + '</div>');
    return board('Strategic &amp; Predictive MIS', 'MIS 3 · Level 3 · quarterly · for management decisions · vendor risk, single-source dependency, replacement and alternates, escalation alerts, savings, working capital, credit negotiation · ' + esc(per(ctx)),
      'Where are we exposed, which vendors should we replace or develop, and where is the money to be saved or released?', ['Quarter', 'FY', 'Vendor', 'SPOC', 'I1–I3', 'Risk band'],
      k + grid('1.15fr 1fr 1fr', 0, true) + col([s1, s7]) + col([s2, s3, s8]) + col([s4, s5, s6]) + '</div>',
      'Feeds from: Purchase Register · Vendor Ranking · Item Price Variation · Purchased vs Consumed · Project-wise · credit snapshots · Quotation and Budget templates', 'Data: ' + esc(per(ctx)));
  }

  window.PMMIS = { build: function (n, ctx) { return [null, mis1, mis2, mis3][n](ctx); } };
})();
