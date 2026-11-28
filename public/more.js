/* Autocracy Purchase MIS — additional report pages (filters, drill-down, and every framework gap).
   Each page reads the filtered rows (ctx.D) and shows "Needs data" panels until the template behind them is uploaded. */
(function () {
  'use strict';
  var E = window.PMIS, U = null, P = {};
  var NAVY = '#14213D', YEL = '#F2B705', RED = '#B3261E', GREEN = '#1B7F3A', GREY = '#8A8F99', BLUE = '#4A6FA5', SER = ['#14213D', '#F2B705', '#4A6FA5', '#B3261E', '#1B7F3A', '#8A5A00', '#7C4D9E', '#2A9D8F', '#8A8F99', '#E07A2E'];
  var num = E.num, date = E.date, txt = E.txt, key = E.key, fam = E.fam;
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // ---------- format ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sum(a, f) { var s = 0; (a || []).forEach(function (x) { var v = f ? f(x) : x; if (isFinite(v)) s += v; }); return s; }
  function n0(v) { return v == null || !isFinite(v) ? '–' : Math.round(v).toLocaleString('en-IN'); }
  function amt(v) { if (v == null || !isFinite(v)) return '–'; var a = Math.abs(v); return a >= 1e7 ? '₹' + (v / 1e7).toFixed(2) + ' Cr' : a >= 1e5 ? '₹' + (v / 1e5).toFixed(1) + ' L' : '₹' + n0(v); }
  function pc(v, d) { return v == null || !isFinite(v) ? '–' : v.toFixed(d == null ? 1 : d) + '%'; }
  function dd(v) { return v == null || !isFinite(v) ? '–' : v.toFixed(1) + ' d'; }
  function rate(v) { return v == null || !isFinite(v) ? '–' : v >= 1000 ? '₹' + n0(v) : '₹' + v.toFixed(2); }
  function short(s, k) { s = String(s || ''); k = k || 34; return s.length > k ? s.slice(0, k - 1) + '…' : s; }
  function shortV(n, k) { return short(String(n || '').replace(/[,.]?\s*(PVT\.?\s*LTD\.?|PRIVATE\s+LIMITED|LIMITED|LTD\.?|CO\.?,?\s*LTD\.?)\.?\s*$/i, '').trim(), k || 30); }
  function dstr(d) { return d ? d.getDate() + ' ' + MON[d.getMonth()] + ' ' + String(d.getFullYear()).slice(2) : '–'; }
  function mk(d) { return d.getFullYear() + '-' + (d.getMonth() < 9 ? '0' : '') + (d.getMonth() + 1); }
  function mkl(k) { var p = k.split('-'); return MON[+p[1] - 1] + ' ' + p[0].slice(2); }
  function days(a, b) { return a && b ? (b - a) / 864e5 : null; }
  function avg(a) { a = a.filter(function (x) { return x != null && isFinite(x); }); return a.length ? sum(a) / a.length : null; }
  function grp(a, kf) { var m = new Map(); a.forEach(function (x) { var k = kf(x); if (k == null) return; if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return m; }
  function arr(m, f) { var o = []; m.forEach(function (v, k) { o.push(f(k, v)); }); return o; }
  function fy(d) { return d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1; }
  function yes(v) { return /^y/i.test(txt(v)); }

  // ---------- building blocks ----------
  function tiles(list) {
    return '<div class="xt">' + list.map(function (t) {
      return '<div class="xk' + (t.need ? ' nd' : '') + '"><div class="xl">' + esc(t.l) + '</div><div class="xv"' + (t.color ? ' style="color:' + t.color + '"' : '') + (t.amt != null ? ' data-amt="' + t.amt + '"' : '') + '>' + esc(t.v) + '</div><div class="xs">' + esc(t.s || '') + '</div></div>';
    }).join('') + '</div>';
  }
  var NEED = {};
  function needBox(ids, what) {
    var names = ids.map(function (id) { var t = E.TEMPLATES.filter(function (x) { return x.id === id; })[0]; return t ? t.name : id; });
    return '<div class="xneed"><b>Needs data: ' + esc(names.join(' + ')) + '</b><br>' + esc(what || '') + '<br><a href="#templates">Download the template</a>, fill it and upload it on <a href="#upload">Upload & data health</a>. This panel then fills in by itself.</div>';
  }
  // panel: {t, sub, src, need:[ids], what, body (fn or html), wide}
  function panel(ctx, o) {
    var miss = (o.need || []).filter(function (id) { return !ctx.has(id); });
    var anyOk = o.any && o.any.some(function (id) { return ctx.has(id); });
    var body;
    if (miss.length && !anyOk) body = needBox(o.any || miss, o.what);
    else { try { body = typeof o.body === 'function' ? o.body() : o.body; } catch (e) { if (window.console) console.error(e); body = '<div class="xneed">This panel could not be built from the current data.</div>'; } }
    var src = o.src || (o.need || o.any || []).map(function (id) { var t = E.TEMPLATES.filter(function (x) { return x.id === id; })[0]; return t ? t.name.replace(/^Purchase Summary – /, '') : id; }).join(' · ');
    return '<section class="xp' + (o.wide ? ' w' : '') + '"><div class="xh"><span class="xn">' + (o.n || '') + '</span><span class="xtt">' + esc(o.t) + (o.sub ? ' <small>' + esc(o.sub) + '</small>' : '') + '</span>' + (src ? '<span class="xsrc">' + esc(src) + '</span>' : '') + '</div>' + body + '</section>';
  }
  // table: cols [{h, a:'r'|'l'}], rows [[cells]] (cells are html strings), opt {tot, click:[keys], max}
  function table(cols, rows, opt) {
    opt = opt || {};
    if (!rows.length) return '<p class="muted" style="margin:6px 0">No rows for the current filters.</p>';
    var h = '<div class="xtw"><table class="xtb"><tr>' + cols.map(function (c) { return '<th' + (c.a === 'l' ? ' class="l"' : '') + '>' + esc(c.h) + '</th>'; }).join('') + '</tr>';
    rows.slice(0, opt.max || 400).forEach(function (r, i) {
      h += '<tr' + (opt.click ? ' class="ck" data-k="' + esc(opt.click[i]) + '"' : '') + '>' + r.map(function (c, k) { return '<td' + (cols[k] && cols[k].a === 'l' ? ' class="l"' : '') + '>' + (c == null ? '' : c) + '</td>'; }).join('') + '</tr>';
    });
    if (opt.tot) h += '<tr class="tot">' + opt.tot.map(function (c, k) { return '<td' + (cols[k] && cols[k].a === 'l' ? ' class="l"' : '') + '>' + (c == null ? '' : c) + '</td>'; }).join('') + '</tr>';
    h += '</table></div>';
    if (rows.length > (opt.max || 400)) h += '<p class="muted" style="margin:4px 0 0;font-size:12px">Showing ' + (opt.max || 400) + ' of ' + rows.length + ' rows.</p>';
    return h;
  }
  function L(s, k) { return esc(k ? short(s, k) : s); }
  function bar(v, mx, c) { return '<span class="xbar"><i style="width:' + Math.max(0, Math.min(100, mx ? 100 * v / mx : 0)).toFixed(1) + '%;background:' + (c || YEL) + '"></i></span>'; }
  function pill(k, t) { return '<span class="xpl ' + k + '">' + esc(t) + '</span>'; }
  function hbar(data, opt) {
    opt = opt || {}; if (!data.length) return '<p class="muted">No data for the current filters.</p>';
    var W = 560, lw = opt.lw || 170, rh = 20, H = data.length * rh + 6, mx = Math.max.apply(null, data.map(function (d) { return Math.abs(d.v); }).concat([1e-9]));
    var s = '<svg class="xc" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.label || 'bar chart') + '">';
    data.forEach(function (d, i) { var y = 3 + i * rh, w = (W - lw - 80) * Math.abs(d.v) / mx; s += '<text x="' + (lw - 6) + '" y="' + (y + 13) + '" text-anchor="end" font-size="11">' + esc(short(d.l, 30)) + '</text><rect x="' + lw + '" y="' + (y + 3) + '" width="' + w.toFixed(1) + '" height="13" rx="2" fill="' + (d.c || NAVY) + '"/><text x="' + (lw + w + 5).toFixed(1) + '" y="' + (y + 13) + '" font-size="11">' + esc(d.t) + '</text>'; });
    return s + '</svg>';
  }
  function lineChart(labels, series, opt) {
    opt = opt || {}; if (!labels.length) return '<p class="muted">No data for the current filters.</p>';
    var W = 760, H = opt.h || 230, x0 = 52, x1 = W - 12, y0 = H - 40, y1 = 12, all = [];
    series.forEach(function (s) { s.v.forEach(function (v) { if (v != null && isFinite(v)) all.push(v); }); });
    var mx = Math.max.apply(null, all.concat([1e-9])) * 1.08, mn = opt.zero === false ? Math.min.apply(null, all) * 0.95 : 0; if (mx <= mn) mx = mn + 1;
    var X = function (i) { return labels.length < 2 ? (x0 + x1) / 2 : x0 + (x1 - x0) * i / (labels.length - 1); }, Y = function (v) { return y0 - (y0 - y1) * (v - mn) / (mx - mn); };
    var s = '<svg class="xc" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.label || 'trend') + '">';
    for (var i = 0; i <= 4; i++) { var v = mn + (mx - mn) * i / 4, y = Y(v); s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#E5E7EB"/><text x="' + (x0 - 5) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" font-size="10">' + esc(opt.fmt ? opt.fmt(v) : n0(v)) + '</text>'; }
    var step = Math.ceil(labels.length / 14);
    labels.forEach(function (l, i) { if (i % step === 0 || i === labels.length - 1) s += '<text x="' + X(i).toFixed(1) + '" y="' + (y0 + 15) + '" text-anchor="middle" font-size="10">' + esc(l) + '</text>'; });
    series.forEach(function (sr, k) {
      var c = sr.c || SER[k % SER.length], pts = []; sr.v.forEach(function (v, i) { if (v != null && isFinite(v)) pts.push([X(i), Y(v)]); });
      if (pts.length > 1) s += '<polyline fill="none" stroke="' + c + '" stroke-width="2.2"' + (sr.dash ? ' stroke-dasharray="5 4"' : '') + ' points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>';
      pts.forEach(function (p) { s += '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.8" fill="' + c + '"/>'; });
    });
    s += '</svg>';
    if (series.length > 1 || opt.legend) s += '<div class="xlg">' + series.map(function (sr, k) { return '<span><i style="background:' + (sr.c || SER[k % SER.length]) + '"></i>' + esc(short(sr.n, 34)) + '</span>'; }).join('') + '</div>';
    return s;
  }
  function cols(labels, series, opt) {
    opt = opt || {}; if (!labels.length) return '<p class="muted">No data for the current filters.</p>';
    var W = 760, H = opt.h || 220, x0 = 52, x1 = W - 10, y0 = H - 40, y1 = 12;
    var tots = labels.map(function (_, i) { return opt.group ? Math.max.apply(null, series.map(function (s) { return s.v[i] || 0; })) : sum(series, function (s) { return s.v[i] || 0; }); }), mx = Math.max.apply(null, tots.concat([1e-9])) * 1.1;
    var gw = (x1 - x0) / labels.length, s = '<svg class="xc" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(opt.label || 'columns') + '">';
    for (var i = 0; i <= 4; i++) { var y = y0 - (y0 - y1) * i / 4; s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#E5E7EB"/><text x="' + (x0 - 5) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" font-size="10">' + esc(opt.fmt ? opt.fmt(mx * i / 4) : n0(mx * i / 4)) + '</text>'; }
    var step = Math.ceil(labels.length / 16);
    labels.forEach(function (l, i) {
      var cx = x0 + gw * (i + 0.5), bw = Math.min(30, gw * 0.7);
      if (opt.group) { var bw2 = bw / series.length; series.forEach(function (sr, k) { var h = (y0 - y1) * (sr.v[i] || 0) / mx; s += '<rect x="' + (cx - bw / 2 + k * bw2).toFixed(1) + '" y="' + (y0 - h).toFixed(1) + '" width="' + (bw2 - 1).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + (sr.c || SER[k]) + '"/>'; }); }
      else { var y = y0; series.forEach(function (sr, k) { var h = (y0 - y1) * (sr.v[i] || 0) / mx; y -= h; s += '<rect x="' + (cx - bw / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + (sr.c || SER[k]) + '"/>'; }); }
      if (i % step === 0) s += '<text x="' + cx.toFixed(1) + '" y="' + (y0 + 15) + '" text-anchor="middle" font-size="10">' + esc(l) + '</text>';
    });
    s += '</svg>';
    if (series.length > 1) s += '<div class="xlg">' + series.map(function (sr, k) { return '<span><i style="background:' + (sr.c || SER[k]) + '"></i>' + esc(sr.n) + '</span>'; }).join('') + '</div>';
    return s;
  }
  function page(v, ctx, o) {
    var h = '<div class="xpage"><div class="xhd"><div><h1>' + esc(o.t) + '</h1><div class="xq">' + esc(o.q || '') + '</div></div><div class="xbr">' + esc(ctx.label) + '</div></div>';
    if (o.tiles) h += tiles(o.tiles);
    h += '<div class="xg">' + o.panels.map(function (p, i) { p.n = p.n || i + 1; return panel(ctx, p); }).join('') + '</div></div>';
    v.insertAdjacentHTML('beforeend', h);
  }

  // ---------- derived data shared by pages ----------
  function derive(ctx) {
    if (ctx._x) return ctx._x;
    var D = ctx.D, M = ctx.M, X = {};
    var spocOf = function (p) { return M.spoc[key(p)] || '(No SPOC on vendor)'; };
    X.spocOf = spocOf;
    X.reg = (D.REGISTER || []).map(function (r) {
      var vt = txt(r['Voucher']).split(':')[0].trim(), i = txt(r['Item']), it = E.itemOf(M, i) || {}, g = num(r['Gross#2'] != null ? r['Gross#2'] : r['Gross']), q = num(r['Quantity']);
      return { d: date(r['Date']), vt: vt, ty: E.regType(r) || 'Other', p: txt(r['Party']), i: i, q: q, g: g, rt: q > 0 ? g / q : null, bill: txt(r['BillNo']), vno: txt(r['Voucher']).split(':').slice(1).join(':').trim(),
        f1: it.f1 || 'Not mapped', f2: it.f2 || (it.f1 ? it.f1 + ' – other' : 'Not mapped'), g3: it.g || 'Not mapped', i4: it.i4 || '', c: it.c || '' };
    });
    var chargeRe = /charge|freight|packing|custom|exw|transport|courier|loading|unloading|clearing|rental|insurance|service/i;
    X.pb = X.reg.filter(function (x) { return (x.vt === 'PVD' || x.vt === 'PVI') && x.i && x.p && x.p !== 'GRIR'; });
    X.goods = X.pb.filter(function (x) { return !chargeRe.test(x.i); });
    X.charges = X.reg.filter(function (x) { return x.i && chargeRe.test(x.i) && x.p !== 'GRIR'; });
    X.mrn = X.reg.filter(function (x) { return x.vt === 'MRND' || x.vt === 'MRNI'; });
    X.pb.forEach(function (x) { x.s = spocOf(x.p); });
    X.vendors = (D.VENDOR || []).filter(function (r) { var n = txt(r['Vendor Name']); return n && n !== 'GRIR'; }).map(function (r) { return { n: txt(r['Vendor Name']), s: txt(r['SPOC']) || '(No SPOC)', t: num(r['Total PO Value before tax (Rs)']), dom: num(r['Domestic (Rs)']), imp: num(r['Import (Rs)']), cd: num(r['Credit Days (master)']), first: date(r['First PO Date']), st: txt(r['Vendor Status']), pos: num(r['POs']) }; });
    X.vByKey = {}; X.vendors.forEach(function (v) { X.vByKey[key(v.n)] = v; });
    ctx._x = X; return X;
  }
  // registers of the optional data, normalised
  function qcRows(ctx) { var M = ctx.M; return (ctx.D.QC || []).map(function (r) { var it = E.itemOf(M, r['Item Name'], r['Item Code']) || {}; return { grn: txt(r['GRN No']), d: date(r['GRN Date']), po: txt(r['PO No']), v: txt(r['Vendor Name']), s: txt(r['SPOC']) || M.spoc[key(r['Vendor Name'])] || '(No SPOC)', i: txt(r['Item Name']) || txt(r['Item Code']), c: txt(r['Item Code']), rec: num(r['Received Qty']), acc: num(r['Accepted Qty']), rej: num(r['Rejected Qty']), rw: num(r['Rework Qty']), rv: num(r['Rejected Value (Rs)']), why: txt(r['Rejection Reason']), clr: date(r['QC Cleared Date']), f1: it.f1 || 'Not mapped' }; }); }
  function msRows(ctx) { var M = ctx.M; return (ctx.D.MILESTONE || []).map(function (r) { return { po: txt(r['PO No']), v: txt(r['Vendor Name']), s: txt(r['SPOC']) || M.spoc[key(r['Vendor Name'])] || '(No SPOC)', c: txt(r['Item Code']), ind: date(r['Indent Date']), indNo: txt(r['Indent No']), pod: date(r['PO Date']), apd: date(r['Approval Date']), ack: date(r['Acknowledged Date']), com: date(r['Committed Delivery Date']), dis: date(r['Dispatch Date']), grn: date(r['GRN Date']), qc: date(r['QC Cleared Date']), st: txt(r['Status']), ot: txt(r['Order Type']), val: num(r['PO Value (Rs)']), why: txt(r['Cancelled Reason']) }; }); }
  function msAsOf(ms) { var m = null; ms.forEach(function (x) { [x.grn, x.pod, x.dis, x.apd].forEach(function (d) { if (d && (!m || d > m)) m = d; }); }); return m || new Date(); }
  function indRows(ctx) { return (ctx.D.INDENT || []).map(function (r) { return { no: txt(r['Indent No']), d: date(r['Indent Date']), rd: txt(r['Raising Department']) || 'Not set', cd: txt(r['Consuming Department']) || 'Not set', c: txt(r['Item Code']), i: txt(r['Item Name']), q: num(r['Indent Qty']), aq: num(r['Approved Qty']), p: txt(r['Purpose']) || 'Not set', mo: txt(r['Project / MO']), e: yes(r['Emergency (Y/N)']), po: txt(r['PO No']), st: txt(r['Status']), req: date(r['Required By Date']), val: num(r['Estimated Value (Rs)']) }; }); }
  function apRows(ctx) { return (ctx.D.PAYABLES || []).map(function (r) { return { v: txt(r['Vendor Name']), no: txt(r['Invoice No']), inv: date(r['Invoice Date']), due: date(r['Invoice Due Date']), amt: num(r['Invoice Amount (Rs)']), paid: num(r['Paid Amount (Rs)']), pd: date(r['Payment Date']), asOf: date(r['As Of Date']) }; }); }
  function vmRows(ctx) { return (ctx.D.VMASTER || []).map(function (r) { return { n: txt(r['Vendor Name']), c: txt(r['Country']) || 'Not set', st: txt(r['Approval Status']) || 'Not set', ad: date(r['Approval Date']), exp: date(r['Approval Valid Until']), cd: num(r['Credit Days Agreed']), pcd: r['Previous Credit Days'] == null || r['Previous Credit Days'] === '' ? null : num(r['Previous Credit Days']), eff: date(r['Credit Days Effective From']), crit: yes(r['Critical Vendor (Y/N)']), cr: date(r['Vendor Created Date']), dept: txt(r['Requested By Department']) || 'Not set', dev: txt(r['Developed For Item Code']) }; }); }
  function vmLatest(vm) { var g = grp(vm, function (x) { return key(x.n); }), out = []; g.forEach(function (a) { a.sort(function (x, y) { return (x.eff || 0) - (y.eff || 0); }); var l = a[a.length - 1]; l.hist = a; out.push(l); }); return out; }
  function imRows(ctx) { return (ctx.D.IMASTER || []).map(function (r) { return { c: txt(r['Item Code']), n: txt(r['Item Name']), i4: txt(r['Family I4']), d: date(r['Item Created Date']), by: txt(r['Created By']), dept: txt(r['Requesting Department']) || 'Not set', crit: yes(r['Critical Item (Y/N)']), lt: num(r['Standard Lead Time (days)']) }; }); }
  function phRows(ctx) { var M = ctx.M; return (ctx.D.PRICEHIST || []).map(function (r) { var it = E.itemOf(M, r['Item Name'], r['Item Code']) || {}; return { po: txt(r['PO No']), d: date(r['PO Date']), v: txt(r['Vendor']), s: txt(r['SPOC']) || M.spoc[key(r['Vendor'])] || '(No SPOC)', c: txt(r['Item Code']), i: txt(r['Item Name']), f1: fam(r['Family I1']) || it.f1 || 'Not mapped', u: txt(r['Unit']), q: num(r['Quantity']), rt: num(r['Rate (Rs)']) }; }).filter(function (x) { return x.d && x.rt > 0; }); }
  function qtRows(ctx) { return (ctx.D.QUOTE || []).map(function (r) { return { rfq: txt(r['RFQ No']), d: date(r['RFQ Date']), c: txt(r['Item Code']), i: txt(r['Item Name']), v: txt(r['Vendor Name']), s: txt(r['SPOC']), q: num(r['Quantity']), q1: r['First Quoted Rate (Rs)'] == null || r['First Quoted Rate (Rs)'] === '' ? null : num(r['First Quoted Rate (Rs)']), qr: num(r['Quoted Rate (Rs)']), sel: yes(r['Selected (Y/N)']), po: txt(r['PO No']), por: r['PO Rate (Rs)'] == null || r['PO Rate (Rs)'] === '' ? null : num(r['PO Rate (Rs)']) }; }); }
  function rfqs(qt) { return arr(grp(qt, function (x) { return x.rfq + '|' + (x.c || key(x.i)); }), function (k, a) { var lo = a.reduce(function (m, x) { return x.qr > 0 && (!m || x.qr < m.qr) ? x : m; }, null), sel = a.filter(function (x) { return x.sel; })[0] || null; return { k: k, rfq: a[0].rfq, i: a[0].i, d: a[0].d, n: a.length, lo: lo, sel: sel, all: a }; }); }
  // rate changes between consecutive purchases of the same item (PO rate history when loaded, else purchase bills)
  function rateChanges(ctx) {
    var ph = phRows(ctx), src = ph.length ? 'PO Rate History' : 'Purchase Register (bill rates)', L = [];
    var lines = ph.length ? ph.map(function (x) { return { d: x.d, i: x.i || x.c, k: x.c || key(x.i), v: x.v, q: x.q, rt: x.rt, f1: x.f1 }; })
      : derive(ctx).goods.filter(function (x) { return x.q > 0 && x.rt > 0 && x.d; }).map(function (x) { return { d: x.d, i: x.i, k: key(x.i), v: x.p, q: x.q, rt: x.rt, f1: x.f1 }; });
    grp(lines, function (x) { return x.k; }).forEach(function (a) {
      a.sort(function (x, y) { return x.d - y.d; });
      for (var j = 1; j < a.length; j++) { var p = a[j - 1], c = a[j]; if (+p.d === +c.d && p.v === c.v) continue; var ch = 100 * (c.rt / p.rt - 1); if (!isFinite(ch) || Math.abs(ch) < 0.5 || Math.abs(ch) > 300) continue; L.push({ d: c.d, i: c.i, k: c.k, v: c.v, pv: p.v, was: p.rt, now: c.rt, ch: ch, q: c.q, x: (c.rt - p.rt) * c.q, f1: c.f1 }); }
    });
    return { src: src, lines: lines, ch: L };
  }

  // ======================================================================
  // EXPLORE: drill-down
  // ======================================================================
  var DR = { by: 'family', path: [] };
  var DIMS = {
    f1: ['Family I1', function (x) { return fam(x.f1); }], f2: ['Family I2', function (x) { return fam(x.f2); }], g3: ['Family I3 / group', function (x) { return fam(x.g3); }], i4: ['Family I4', function (x) { return x.i4 || '(no I4 set)'; }],
    i: ['Item', function (x) { return x.i; }], p: ['Vendor', function (x) { return x.p; }], s: ['SPOC', function (x) { return x.s; }], ty: ['Order type', function (x) { return x.ty; }]
  };
  var PATHS = { family: ['f1', 'f2', 'g3', 'i4', 'i', 'p'], vendor: ['p', 'f1', 'i'], spoc: ['s', 'p', 'i'], type: ['ty', 'f1', 'p', 'i'] };
  P.explore = function (v, ctx) {
    var X = derive(ctx), base = X.pb;
    var seq = PATHS[DR.by].slice(); if (seq.indexOf('i4') >= 0 && !base.some(function (x) { return x.i4; })) seq.splice(seq.indexOf('i4'), 1);
    var rows = base; DR.path = DR.path.slice(0, seq.length);
    DR.path.forEach(function (val, i) { var f = DIMS[seq[i]][1]; rows = rows.filter(function (x) { return f(x) === val; }); });
    var lvl = DR.path.length, done = lvl >= seq.length, tot = sum(rows, function (x) { return x.g; });
    var crumbs = '<a href="#" data-lv="0">Company</a>' + DR.path.map(function (p, i) { return ' › <a href="#" data-lv="' + (i + 1) + '">' + esc(short(p, 40)) + '</a>'; }).join('');
    var h = '<div class="xpage"><div class="xhd"><div><h1>Drill-down Explorer</h1><div class="xq">Company → I1 → I2 → I3 → I4 → item → vendor → bill, GRN and QC. Click any row to go one level down.</div></div><div class="xbr">' + esc(ctx.label) + '</div></div>';
    h += '<div class="xbar2"><span>Start from</span>' + [['family', 'Item family'], ['vendor', 'Vendor'], ['spoc', 'SPOC'], ['type', 'Order type']].map(function (o) { return '<button class="btn ' + (DR.by === o[0] ? '' : 'o') + '" data-by="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '<span class="muted" style="margin-left:auto">Purchase bills (PVD, PVI) from the Purchase Register; filters above apply.</span></div>';
    h += '<div class="xcr">' + crumbs + '</div>';
    h += tiles([{ l: 'Value at this level', v: amt(tot), s: 'before tax', amt: tot }, { l: 'Bill lines', v: n0(rows.length), s: n0(new Set(rows.map(function (x) { return x.vno; })).size) + ' bills' }, { l: 'Vendors', v: n0(new Set(rows.map(function (x) { return x.p; })).size), s: 'billing parties' }, { l: 'Items', v: n0(new Set(rows.map(function (x) { return x.i; })).size), s: 'item names' }]);
    if (!done) {
      var dim = seq[lvl], f = DIMS[dim][1], g = arr(grp(rows, f), function (k, a) { var q = sum(a, function (x) { return x.q; }), val = sum(a, function (x) { return x.g; }); return { k: k, v: val, n: a.length, ven: new Set(a.map(function (x) { return x.p; })).size, it: new Set(a.map(function (x) { return x.i; })).size, imp: sum(a.filter(function (x) { return x.ty === 'Import'; }), function (x) { return x.g; }), q: q, last: a.reduce(function (m, x) { return x.d && (!m || x.d > m) ? x.d : m; }, null) }; }).sort(function (a, b) { return b.v - a.v; });
      var mx = g.length ? g[0].v : 0, isItem = dim === 'i';
      var cs = [{ h: DIMS[dim][0], a: 'l' }, { h: 'Value' }, { h: 'Share' }, { h: '' , a: 'l' }, { h: 'Lines' }, { h: 'Vendors' }, { h: isItem ? 'Qty' : 'Items' }, { h: isItem ? 'Avg rate' : 'Import share' }, { h: 'Last bill' }];
      h += panel(ctx, { t: 'By ' + DIMS[dim][0].toLowerCase(), sub: g.length + ' rows · click to drill', src: 'Purchase Register', wide: true, body: table(cs, g.map(function (x) { return [L(x.k, 60), amt(x.v), pc(tot ? 100 * x.v / tot : 0), bar(x.v, mx), n0(x.n), n0(x.ven), isItem ? n0(x.q) : n0(x.it), isItem ? rate(x.q ? x.v / x.q : null) : pc(x.v ? 100 * x.imp / x.v : 0, 0), dstr(x.last)]; }), { click: g.map(function (x) { return x.k; }), tot: ['Total', amt(tot), '100%', '', n0(rows.length), '', '', '', ''], max: 300 }) });
    } else {
      var bills = rows.slice().sort(function (a, b) { return (b.d || 0) - (a.d || 0); });
      h += panel(ctx, { t: 'Bills', sub: bills.length + ' lines', src: 'Purchase Register', wide: true, body: table([{ h: 'Date', a: 'l' }, { h: 'Voucher', a: 'l' }, { h: 'Bill no', a: 'l' }, { h: 'Vendor', a: 'l' }, { h: 'Item', a: 'l' }, { h: 'Qty' }, { h: 'Rate' }, { h: 'Value' }], bills.map(function (x) { return [dstr(x.d), L(x.vt + ' ' + x.vno), L(x.bill), L(x.p, 34), L(x.i, 40), n0(x.q), rate(x.rt), amt(x.g)]; })) });
      var it0 = rows[0] || {}, vk = key(it0.p), ik = key(it0.i), code = it0.c;
      h += panel(ctx, { t: 'PO → GRN → QC for this item and vendor', any: ['MILESTONE', 'QC'], what: 'Shows each PO with its committed date, GRN date, days late and QC accepted / rejected quantity.', wide: true, body: function () {
        var ms = msRows(ctx).filter(function (x) { return key(x.v) === vk && (!code || !x.c || x.c === code); }), qc = qcRows(ctx).filter(function (x) { return key(x.v) === vk && (key(x.i) === ik || (code && x.c === code)); });
        var byPo = grp(qc, function (x) { return x.po; });
        var pos = ms.map(function (m) { var q = byPo.get(m.po) || []; return [L(m.po), dstr(m.pod), dstr(m.com), dstr(m.grn), m.grn && m.com ? n0(Math.max(0, days(m.com, m.grn))) : '–', n0(sum(q, function (x) { return x.acc; })), n0(sum(q, function (x) { return x.rej; })), L(m.st || (m.grn ? 'Received' : 'Open'))]; });
        qc.filter(function (x) { return !ms.some(function (m) { return m.po === x.po; }); }).forEach(function (x) { pos.push([L(x.po), '–', '–', dstr(x.d), '–', n0(x.acc), n0(x.rej), L(x.why || 'GRN')]); });
        return table([{ h: 'PO', a: 'l' }, { h: 'PO date' }, { h: 'Committed' }, { h: 'GRN' }, { h: 'Days late' }, { h: 'Accepted' }, { h: 'Rejected' }, { h: 'Status', a: 'l' }], pos);
      } });
    }
    h += '</div>';
    v.insertAdjacentHTML('beforeend', h);
    v.querySelectorAll('[data-by]').forEach(function (b) { b.onclick = function () { DR.by = b.getAttribute('data-by'); DR.path = []; ctx.rerender(); }; });
    v.querySelectorAll('.xcr a').forEach(function (a) { a.onclick = function (e) { e.preventDefault(); DR.path = DR.path.slice(0, +a.getAttribute('data-lv')); ctx.rerender(); }; });
    v.querySelectorAll('tr.ck').forEach(function (tr) { tr.onclick = function () { DR.path.push(tr.getAttribute('data-k')); ctx.rerender(); }; });
  };

  // ======================================================================
  // EXPLORE: trends & year-on-year
  // ======================================================================
  var TR = { dim: 'p', meas: 'v', item: '' };
  P.trends = function (v, ctx) {
    var X = derive(ctx), pb = X.pb.filter(function (x) { return x.d; });
    var months = Array.from(new Set(pb.map(function (x) { return mk(x.d); }))).sort();
    var dimF = DIMS[TR.dim][1], tops = arr(grp(pb, dimF), function (k, a) { return { k: k, v: sum(a, function (x) { return x.g; }) }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 8);
    var meas = function (a) { return TR.meas === 'v' ? sum(a, function (x) { return x.g; }) : TR.meas === 'n' ? a.length : new Set(a.map(function (x) { return x.vno; })).size; };
    var series = tops.map(function (t) { var a = pb.filter(function (x) { return dimF(x) === t.k; }), g = grp(a, function (x) { return mk(x.d); }); return { n: t.k, v: months.map(function (m) { return g.has(m) ? meas(g.get(m)) : 0; }) }; });
    var fmt = TR.meas === 'v' ? function (x) { return (x / 1e5).toFixed(0) + 'L'; } : n0;
    var sel = function (id, opts, cur) { return '<select id="' + id + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === cur ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; };
    var itemsAll = arr(grp(X.goods.filter(function (x) { return x.q > 0 && x.d; }), function (x) { return x.i; }), function (k, a) { return { k: k, n: a.length, v: sum(a, function (x) { return x.g; }) }; }).filter(function (x) { return x.n >= 2; }).sort(function (a, b) { return b.v - a.v; });
    if (!TR.item || !itemsAll.some(function (x) { return x.k === TR.item; })) TR.item = itemsAll.length ? itemsAll[0].k : '';
    var ctl = '<div class="xbar2"><span>Show</span>' + sel('trDim', [['p', 'Top vendors'], ['s', 'SPOCs'], ['f1', 'Family I1'], ['ty', 'Order type']], TR.dim) + sel('trMeas', [['v', 'Value (₹ lakh)'], ['n', 'Bill lines'], ['b', 'Bills']], TR.meas) + '</div>';
    // FY comparison from Monthly Trend
    var S = ctx.S, mt = S.month || null;
    var weeks = (function () { var g = grp(pb, function (x) { var d = new Date(x.d); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }); return arr(g, function (k, a) { return { k: k, v: sum(a, function (x) { return x.g; }) }; }).sort(function (a, b) { return a.k < b.k ? -1 : 1; }).slice(-26); })();
    page(v, ctx, { t: 'Trends & Year-on-Year', q: 'How is spend moving by month and week, by vendor and SPOC, and against last year?', panels: [
      { t: 'Monthly trend by ' + DIMS[TR.dim][0].toLowerCase(), sub: 'top 8 by value', src: 'Purchase Register', wide: true, body: ctl + lineChart(months.map(mkl), series, { fmt: fmt, label: 'monthly trend' }) + table([{ h: DIMS[TR.dim][0], a: 'l' }].concat(months.map(function (m) { return { h: mkl(m) }; })).concat([{ h: 'Total' }]), series.map(function (s) { return [L(s.n, 34)].concat(s.v.map(function (x) { return TR.meas === 'v' ? (x ? (x / 1e5).toFixed(1) : '–') : n0(x); })).concat([TR.meas === 'v' ? (sum(s.v) / 1e5).toFixed(1) : n0(sum(s.v))]); })) + (TR.meas === 'v' ? '<p class="muted" style="font-size:12px;margin:4px 0 0">Values in ₹ lakh, before tax.</p>' : '') },
      { t: 'This year vs last year', sub: 'PO value by month', need: ['MONTH'], src: 'Monthly Trend', body: function () {
        var lab = mt.labels.map(function (l) { return l.slice(0, 3); }), ly = mt.ly || [];
        var tot = sum(mt.all), lyt = sum(ly);
        return lineChart(lab, [{ n: 'This year', v: mt.all.map(function (x) { return x / 1e5; }), c: NAVY }, { n: 'Same month last year', v: ly.map(function (x) { return x ? x / 1e5 : null; }), c: YEL, dash: true }], { fmt: function (x) { return x.toFixed(0) + 'L'; }, legend: true, h: 200 }) +
          table([{ h: 'Month', a: 'l' }, { h: 'This year' }, { h: 'Last year' }, { h: 'Change' }], lab.map(function (l, i) { var a = mt.all[i], b = ly[i]; return [esc(mt.labels[i]), amt(a), b ? amt(b) : '–', b ? pc(100 * (a / b - 1), 0) : '–']; }), { tot: ['Total', amt(tot), lyt ? amt(lyt) : '–', lyt ? pc(100 * (tot / lyt - 1), 0) : '–'] }) + '<p class="muted" style="font-size:12px;margin:4px 0 0">Last year is worked back from FOCUS’s “Change vs Same Month Last Year %”.</p>';
      } },
      { t: 'Family I1: this period vs previous', need: ['FAMILY'], src: 'Item Family-wise', body: function () {
        var I1 = (S.xf || []).filter(function (x) { return x.lv === 'I1'; }).sort(function (a, b) { return b.v - a.v; });
        return table([{ h: 'Family I1', a: 'l' }, { h: 'This period' }, { h: 'Previous' }, { h: 'Change' }], I1.map(function (x) { return [L(fam(x.f1)), amt(x.v), amt(x.prev), x.prev ? pc(100 * (x.v / x.prev - 1), 0) : 'new']; }), { tot: ['Total', amt(sum(I1, function (x) { return x.v; })), amt(sum(I1, function (x) { return x.prev; })), ''] });
      } },
      { t: 'Weekly purchase bills', sub: 'last 26 weeks, ₹ lakh', src: 'Purchase Register', body: cols(weeks.map(function (w) { var p = w.k.split('-'); return +p[2] + ' ' + MON[+p[1] - 1]; }), [{ n: 'Value', v: weeks.map(function (w) { return w.v / 1e5; }), c: NAVY }], { fmt: function (x) { return x.toFixed(0); }, h: 200 }) },
      { t: 'Item price trend', sub: 'monthly average rate', src: 'Purchase Register' + (ctx.has('PRICEHIST') ? ' · PO Rate History' : ''), body: function () {
        var opts = itemsAll.slice(0, 400).map(function (x) { return '<option value="' + esc(x.k) + '"' + (x.k === TR.item ? ' selected' : '') + '>' + esc(short(x.k, 60)) + '</option>'; }).join('');
        var a = X.goods.filter(function (x) { return x.i === TR.item && x.q > 0 && x.d; }), g = grp(a, function (x) { return mk(x.d); }), ms = Array.from(g.keys()).sort();
        var ph = phRows(ctx).filter(function (x) { return key(x.i) === key(TR.item); }), gp = grp(ph, function (x) { return mk(x.d); });
        var all = Array.from(new Set(ms.concat(Array.from(gp.keys())))).sort();
        var sr = [{ n: 'Bill rate', v: all.map(function (m) { var b = g.get(m); return b ? sum(b, function (x) { return x.g; }) / sum(b, function (x) { return x.q; }) : null; }), c: NAVY }];
        if (ph.length) sr.push({ n: 'PO rate', v: all.map(function (m) { var b = gp.get(m); return b ? sum(b, function (x) { return x.rt * x.q; }) / Math.max(1e-9, sum(b, function (x) { return x.q; })) : null; }), c: YEL });
        return '<div class="xbar2"><select id="trItem" style="max-width:100%">' + opts + '</select></div>' + lineChart(all.map(mkl), sr, { fmt: function (x) { return x >= 1000 ? n0(x) : x.toFixed(1); }, zero: false, h: 200, legend: true }) +
          table([{ h: 'Date', a: 'l' }, { h: 'Vendor', a: 'l' }, { h: 'Qty' }, { h: 'Rate' }, { h: 'Value' }], a.sort(function (x, y) { return y.d - x.d; }).map(function (x) { return [dstr(x.d), L(x.p, 34), n0(x.q), rate(x.rt), amt(x.g)]; }), { max: 12 });
      } }
    ] });
    var d1 = v.querySelector('#trDim'), d2 = v.querySelector('#trMeas'), d3 = v.querySelector('#trItem');
    if (d1) d1.onchange = function () { TR.dim = d1.value; ctx.rerender(); };
    if (d2) d2.onchange = function () { TR.meas = d2.value; ctx.rerender(); };
    if (d3) d3.onchange = function () { TR.item = d3.value; ctx.rerender(); };
  };

  window.PMMORE = { pages: P, h: { esc: esc, sum: sum, n0: n0, amt: amt, pc: pc, dd: dd, rate: rate, short: short, shortV: shortV, dstr: dstr, mk: mk, mkl: mkl, days: days, avg: avg, grp: grp, arr: arr, fy: fy, yes: yes, tiles: tiles, panel: panel, table: table, L: L, bar: bar, pill: pill, hbar: hbar, lineChart: lineChart, cols: cols, page: page, needBox: needBox,
    derive: derive, qcRows: qcRows, msRows: msRows, msAsOf: msAsOf, indRows: indRows, apRows: apRows, vmRows: vmRows, vmLatest: vmLatest, imRows: imRows, phRows: phRows, qtRows: qtRows, rfqs: rfqs, rateChanges: rateChanges, C: { NAVY: NAVY, YEL: YEL, RED: RED, GREEN: GREEN, GREY: GREY, BLUE: BLUE, SER: SER } } };
})();
