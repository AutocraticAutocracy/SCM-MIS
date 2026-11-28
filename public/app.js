/* Autocracy Purchase MIS — dashboard / reporter shell (stage 1) */
(function () {
  'use strict';
  var E = window.PMIS;
  var NAVY = '#14213D', YEL = '#F2B705', RED = '#B3261E', GREY = '#8A8F99';

  // ---------------- pages ----------------
  var SECTIONS = ['Overview', 'Purchase MIS Reports', 'Explore', 'Purchase Analysis', 'Vendors & SPOC', 'Credit & Consumption', 'Vendor Performance', 'Price & Control', 'Risk', 'Stores & Logistics', 'Admin'];
  var PAGES = [
    { id: 'home', file: 'PM00', sec: 0, hc: 'Dashboard', t: 'Management Dashboard', live: true },
    { id: 'mis1', mis: 1, sec: 1, t: 'Management MIS', src: ['MONTH', 'FAMILY', 'DOMIMP', 'VENDOR', 'STOCK', 'PRICE', 'REGISTER', 'QC', 'MILESTONE'] },
    { id: 'mis2', mis: 2, sec: 1, t: 'Operational MIS', src: ['VENDOR', 'PRICE', 'PROJECT', 'STOCK', 'MILESTONE', 'QC', 'IMASTER', 'VMASTER', 'STOCKAGE'] },
    { id: 'mis3', mis: 3, sec: 1, t: 'Strategic & Predictive MIS', src: ['REGISTER', 'VENDOR', 'PRICE', 'STOCK', 'PROJECT', 'QUOTE', 'BUDGET', 'QC', 'MILESTONE'] },
    { id: 'explore', sec: 2, x: true, t: 'Drill-down Explorer', src: ['REGISTER', 'MILESTONE', 'QC'] },
    { id: 'trends', sec: 2, x: true, t: 'Trends & Year-on-Year', src: ['REGISTER', 'MONTH', 'FAMILY', 'PRICEHIST'] },
    { id: 'pm01', file: 'PM01', sec: 3, hc: 'H01', t: 'Spend by Category & Family' },
    { id: 'pm02', file: 'PM02', sec: 3, hc: 'H01', t: 'Trend, Items & Purpose' },
    { id: 'pa3', sec: 3, x: true, hc: 'H01', t: 'Items, Demand & Planning Mix', src: ['REGISTER', 'IMASTER', 'INDENT'] },
    { id: 'pm03', file: 'PM03', sec: 4, hc: 'H02', t: 'Vendor Contribution & Concentration' },
    { id: 'pm04', file: 'PM04', sec: 4, hc: 'H02', t: 'Domestic vs Import Sourcing' },
    { id: 'pm05', file: 'PM05', sec: 4, hc: 'H02', t: 'SPOC Procurement Portfolio' },
    { id: 'vs4', sec: 4, x: true, hc: 'H02', t: 'SPOC Detail, Countries & Imports', src: ['REGISTER', 'VENDOR', 'QC', 'MILESTONE', 'VMASTER', 'INDENT'] },
    { id: 'pm06', file: 'PM06', sec: 5, hc: 'H03', t: 'Funding of Purchases' },
    { id: 'pm07', file: 'PM07', sec: 5, hc: 'H03', t: 'Purchase vs Consumption' },
    { id: 'cc3', sec: 5, x: true, hc: 'H03', t: 'Payables, Credit Use & Stock Ageing', src: ['PAYABLES', 'VMASTER', 'VENDOR', 'STOCKAGE', 'ISSUES', 'INDENT'] },
    { id: 'pm08', file: 'PM08', sec: 6, hc: 'H04', t: 'Vendor Scorecard' },
    { id: 'vp5', sec: 6, x: true, hc: 'H04', t: 'Quality, Delivery & Computed Scorecard', src: ['QC', 'MILESTONE', 'QUOTE', 'PRICE', 'VENDOR', 'EVAL'] },
    { id: 'pm09', file: 'PM09', sec: 6, hc: 'H05', t: 'Vendor & Item Development' },
    { id: 'pm10', file: 'PM10', sec: 6, hc: 'H06', t: 'Credit Growth & Supply Risk' },
    { id: 'vp6', sec: 6, x: true, hc: 'H05', t: 'Vendor Onboarding & Credit Movement', src: ['VENDOR', 'VMASTER', 'IMASTER'] },
    { id: 'pm11', file: 'PM11', sec: 6, hc: 'H07', t: 'Delivery & Quality' },
    { id: 'pm12', file: 'PM12', sec: 7, hc: 'H08', t: 'Price Escalation & Savings' },
    { id: 'pc4', sec: 7, x: true, hc: 'H08', t: 'Price History, Reductions & Quotations', src: ['REGISTER', 'PRICEHIST', 'QUOTE'] },
    { id: 'pm13', file: 'PM13', sec: 7, hc: 'H09', t: 'Purchase Planning & Control' },
    { id: 'pc5', sec: 7, x: true, hc: 'H09', t: 'Indents, Approvals, PO Ageing & Budget', src: ['INDENT', 'MILESTONE', 'PROJECT', 'BUDGET', 'MONTH'] },
    { id: 'pm14', file: 'PM14', sec: 7, hc: 'H10', t: 'Process Efficiency & Savings' },
    { id: 'pc6', sec: 7, x: true, hc: 'H10', t: 'Cycle Time, Savings & Freight', src: ['MILESTONE', 'QUOTE', 'REGISTER', 'PRICEHIST', 'BUDGET', 'EXPENSE'] },
    { id: 'pm15', file: 'PM15', sec: 8, hc: 'H11', t: 'Procurement Risk Dashboard' },
    { id: 'rk2', sec: 8, x: true, hc: 'H11', t: 'Risks, KPIs & Alerts – Full Register', src: ['VENDOR', 'DOMIMP', 'PRICE', 'STOCK', 'REGISTER', 'QC', 'MILESTONE', 'VMASTER'] },
    { id: 'st1', sec: 9, x: true, hc: 'H12', t: 'Stock by Warehouse, Receipts & Issues', src: ['STOCKAGE', 'ISSUES', 'REGISTER', 'STOCK'] },
    { id: 'st2', sec: 9, x: true, hc: 'H12', t: 'Logistics & Operations Expenses', src: ['REGISTER', 'EXPENSE'] },
    { id: 'upload', sec: 10, t: 'Upload & data health', tool: true },
    { id: 'templates', sec: 10, t: 'Templates', tool: true },
    { id: 'catalogue', file: 'PM16', sec: 10, hc: '', t: 'Report Catalogue & Data Readiness', stage: 4 }
  ];
  var byId = {}; PAGES.forEach(function (p) { byId[p.id] = p; });

  // ---------------- state ----------------
  var CANEDIT = null, S = null, META = { label: 'Loading…', id: null, seed: true }, DB = null, DL = null, CANWRITE = false, PENDING = null;
  var SNAP = null, SH = null, MAPS = null, OPTS = null, FLT = null, FULLD = null, SRC = null;
  var F = (function () { try { var o = JSON.parse(sessionStorage.getItem('pmis.f') || '{}'); if (o.from) o.from = new Date(o.from); if (o.to) o.to = new Date(o.to); return o; } catch (e) { return {}; } })();
  var boardCache = {};

  // ---------------- format ----------------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function sum(a, f) { var s = 0; (a || []).forEach(function (x) { s += f ? f(x) : x; }); return s; }
  function cr(v) { return '₹' + (v / 1e7).toFixed(2) + ' Cr'; }
  function lk(v) { return '₹' + (v / 1e5).toFixed(1) + ' L'; }
  function amt(v) { return Math.abs(v) >= 1e7 ? cr(v) : lk(v); }
  function pct(v, d) { return (v == null || !isFinite(v) ? '—' : v.toFixed(d == null ? 0 : d) + '%'); }
  function n0(v) { return Math.round(v).toLocaleString('en-IN'); }
  function inrFull(v) { var neg = v < 0; v = Math.abs(Math.round(v)); var s = String(v), last = s.slice(-3), rest = s.slice(0, -3); if (rest) last = ',' + last; rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ','); return (neg ? '-' : '') + '₹' + rest + last; }
  var ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  var TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  function w2(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
  function w3(n) { var h = Math.floor(n / 100), r = n % 100; return (h ? ONES[h] + ' hundred' + (r ? ' ' : '') : '') + (r ? w2(r) : ''); }
  function words(v) {
    v = Math.round(Math.abs(v)); if (!v) return 'zero rupees';
    var parts = [], cr_ = Math.floor(v / 1e7), l = Math.floor(v / 1e5) % 100, t = Math.floor(v / 1e3) % 100, r = v % 1000;
    if (cr_) parts.push((cr_ >= 1000 ? words(cr_).replace(' rupees', '') : w3(cr_)) + ' crore');
    if (l) parts.push(w2(l) + ' lakh'); if (t) parts.push(w2(t) + ' thousand'); if (r) parts.push(w3(r));
    var s = parts.join(' ') + ' rupees'; return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function toast(msg, ms) { var t = document.getElementById('toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toast._t); toast._t = setTimeout(function () { t.style.display = 'none'; }, ms || 4500); }

  function periodOf(src) {
    var p = src && src.period || ''; var m = p.match(/(\d{2})\/(\d{2})\/(\d{4})\s*to\s*(\d{2})\/(\d{2})\/(\d{4})/);
    if (!m) return p || '';
    var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var y1 = +m[3], fy = (+m[2] >= 4 ? y1 : y1 - 1);
    if (!(+m[1] === 1 && +m[2] === 4)) return (+m[1]) + ' ' + MON[+m[2] - 1] + ' ' + m[3] + ' – ' + (+m[4]) + ' ' + MON[+m[5] - 1] + ' ' + m[6];
    return 'FY ' + fy + '-' + String(fy + 1).slice(2) + ', ' + (+m[1]) + ' ' + MON[+m[2] - 1] + ' – ' + (+m[4]) + ' ' + MON[+m[5] - 1] + ' ' + m[6];
  }
  function mainPeriod() { if (F.from || F.to) return fDate(F.from) + ' – ' + fDate(F.to) + ' (filtered)'; var s = S && S.sources || {}; return periodOf(s.MONTH || s.VENDOR || s.PROJECT || s.STOCK || {}); }
  var MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fDate(d) { return d ? d.getDate() + ' ' + MONS[d.getMonth()] + ' ' + d.getFullYear() : '…'; }

  // ---------------- nav & routing ----------------
  function navOpen() { try { return JSON.parse(localStorage.getItem('pmis.nav') || '{}'); } catch (e) { return {}; } }
  function buildNav() {
    var open = navOpen(), cur = (location.hash || '#home').slice(1);
    var h = '<div class="nhead"><div class="nlogo"><img src="logo.png" alt="Autocracy Machinery"></div><div class="nsub">Purchase MIS dashboard</div></div>';
    SECTIONS.forEach(function (sec, i) {
      var pages = PAGES.filter(function (p) { return p.sec === i; }); if (!pages.length) return;
      var admin = sec === 'Admin', here = pages.some(function (p) { return p.id === cur; });
      h += '<details data-sec="' + i + '"' + (here || open[i] || (open[i] === undefined && i === 0) ? ' open' : '') + (admin ? ' class="adm"' : '') + '><summary>' + (admin ? '<span>Admin</span>' : '<span><span class="num">' + (i + 1) + '</span>' + esc(sec) + '</span>') + '<span class="car">▾</span></summary><div class="items">';
      pages.forEach(function (p) { h += '<a href="#' + p.id + '" data-id="' + p.id + '">' + esc(p.t) + '</a>'; });
      h += '</div></details>';
    });
    h += '<p class="nfoot">Click a section to open or close it. The section you are in stays open.</p>';
    if (API && ROLE) h += '<div class="nfoot" style="border-top:1px solid #2E3B4D">Signed in as ' + (ROLE === 'admin' ? 'admin' : 'team member') + '<br><button class="btn o" id="signOut" style="margin-top:8px;padding:4px 12px;font-size:13px">Sign out</button></div>';
    var nav = document.getElementById('nav'); nav.innerHTML = h;
    var so = nav.querySelector('#signOut'); if (so) so.onclick = function () { call('logout', { method: 'POST' }).catch(function () { }).then(function () { location.reload(); }); };
    nav.querySelectorAll('details').forEach(function (d) { d.addEventListener('toggle', function () { var o = navOpen(); o[d.getAttribute('data-sec')] = d.open; try { localStorage.setItem('pmis.nav', JSON.stringify(o)); } catch (e) { } }); });
  }
  function route() {
    var id = (location.hash || '#home').slice(1); if (!byId[id]) id = 'home';
    document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-id') === id); });
    var p = byId[id]; document.getElementById('pageTitle').textContent = p.t;
    var dd = document.querySelector('#nav details[data-sec="' + p.sec + '"]'); if (dd && !dd.open) dd.open = true;
    var v = document.getElementById('view'); v.innerHTML = '';
    if (!S && !p.tool) { v.innerHTML = '<div class="banner info">Loading the latest data…</div>'; return; }
    if (id === 'upload') return renderUpload(v);
    if (id === 'templates') return renderTemplates(v);
    if (p.x) { renderX(v, p); document.getElementById('main').scrollTop = 0; return; }
    renderBoard(v, p);
    document.getElementById('main').scrollTop = 0;
  }

  // ---------------- boards ----------------
  function getBoard(file) {
    if (boardCache[file]) return Promise.resolve(boardCache[file]);
    return fetch(API ? API + '?op=board&id=' + file : 'boards/' + file + '.html', { credentials: 'same-origin' }).then(function (r) { if (!r.ok) throw new Error('board'); return r.text(); }).then(function (t) { boardCache[file] = t; return t; });
  }
  function fit(wrap) {
    var b = wrap.querySelector('.pmr'); if (!b) return; var w = wrap.clientWidth, s = Math.min(1.25, w / 1600);
    b.style.transform = 'scale(' + s + ')'; wrap.style.height = Math.round(1100 * s) + 'px';
  }
  function renderBoard(v, p) {
    if (S && S.empty && p.id !== 'catalogue') { v.innerHTML = '<div class="card" style="max-width:720px;margin:6vh auto;padding:26px"><h2 class="sec" style="margin-top:0">No data loaded yet</h2><p class="lead" style="margin:0 0 14px">The report pages fill in once the FOCUS exports are uploaded. ' + (CANWRITE ? 'Upload the nine FOCUS exports on the Upload & data health page; you can download the formats from Templates.' : 'Ask the admin to upload the FOCUS exports.') + '</p>' + (CANWRITE ? '<a class="btn y" href="#upload" style="text-decoration:none;display:inline-block">Upload data</a>' : '') + '</div>'; return; }
    var top = document.createElement('div'); v.appendChild(top);
    var miss = p.hc ? E.TEMPLATES.filter(function (t) { return t.kind === 'focus' && t.heads.indexOf(p.hc) >= 0 && !(S.have && S.have[t.id]); }).map(function (t) { return t.name; }) : [];
    if (miss.length) top.innerHTML = '<div class="banner warn">Some figures on this page need ' + esc(miss.join(', ')) + '. Upload it on the Upload & data health page.</div>';
    top.insertAdjacentHTML('beforeend', filterNote(p.src ? p.src : p.hc ? E.TEMPLATES.filter(function (t) { return t.heads.indexOf(p.hc) >= 0; }).map(function (t) { return t.id; }) : Object.keys(S.have || {})));
    var wrap = document.createElement('div'); wrap.className = 'bwrap'; v.appendChild(wrap);
    (p.mis ? new Promise(function (ok) { ok(PMMIS.build(p.mis, makeCtx(v, p))); }) : getBoard(p.file)).then(function (html) {
      var b = document.createElement('div'); b.className = 'pmr'; b.innerHTML = html; wrap.appendChild(b);
      var stl = b.querySelector('.st'); if (stl) stl.textContent = stl.textContent.replace(/^PM \d\d\s*·\s*/, '').replace(/^Head \d\d(-[A-Z])?\s*·\s*/, '').replace(/reports? [0-9A-Z.–\-]+\s*·\s*/, '');
      var ttl = b.querySelector('h1.t'); if (ttl) ttl.textContent = p.t;
      cleanCodes(b);
      try {
        if (p.id === 'home') liveHome(b);
        else if (!p.mis && window.PMLIVE && PMLIVE.pages[p.id]) PMLIVE.pages[p.id](b, S);
      } catch (err) { if (window.console) console.error(err); top.innerHTML = '<div class="banner warn">Some panels on this page could not be refreshed from the current data and show the 20 Nov figures.</div>'; }
      var per = mainPeriod();
      if (p.id !== 'catalogue') {
        if (stl && per) stl.textContent = stl.textContent.replace(/(FY \d{4}-\d{2}(,| to)?\s*)?(\d+ \w{3} – )?\d+ Nov( \d{4})?(\s*\(.*?\))?$/, per);
        var fts = b.querySelectorAll('.ft span'); if (fts.length > 1 && p.id !== 'home') fts[fts.length - 1].textContent = 'Data: ' + META.label + (per ? ' · ' + per : '');
      }
      fit(wrap);
    }).catch(function (err) { if (window.console) console.error(err); wrap.innerHTML = '<div class="banner warn" style="margin:12px">This page could not be loaded. Reload to try again.</div>'; wrap.style.height = 'auto'; });
  }
  window.addEventListener('resize', function () { document.querySelectorAll('.bwrap').forEach(fit); });

  function cleanCodes(root) {
    var byFile = {}; PAGES.forEach(function (q) { if (q.file) byFile[q.file.slice(2)] = q; });
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(function (n) {
      var t = n.nodeValue; if (!/PM ?\d\d/.test(t)) return;
      n.nodeValue = t.replace(/PM ?(\d\d)\s*[–-]\s*(\d\d)/g, function (m, a, b) { if (a === '00') return 'all report pages'; var q = byFile[a]; return q ? SECTIONS[q.sec] : m; })
        .replace(/PM ?(\d\d)/g, function (m, a) { var q = byFile[a]; return q ? q.t : m; });
    });
  }
  function missingFor(hc) {
    var out = [];
    E.TEMPLATES.forEach(function (t) { if (t.heads.indexOf(hc) >= 0 && !(S.have && S.have[t.id])) out.push(t.name); });
    return out;
  }


  // ---------------- filters ----------------
  function byTpl(sheets) { var o = {}; (sheets || []).forEach(function (s) { if (s.tpl) o[s.tpl.id] = (o[s.tpl.id] || []).concat(s.rows); }); return o; }
  function srcOf(sheets) { var o = {}; (sheets || []).forEach(function (s) { if (!s.tpl) return; var x = o[s.tpl.id]; o[s.tpl.id] = { file: x ? x.file : s.file, period: s.period, rows: (x ? x.rows : 0) + s.rows.length, warnings: s.warnings || [] }; }); return o; }
  function rebuild() {
    if (!SH) return;
    var r = E.filter(SH, F, MAPS); FLT = r;
    var s2 = E.build(r.sheets); s2.D = byTpl(r.sheets); s2.sources = SRC; s2.have = {}; Object.keys(FULLD).forEach(function (k) { s2.have[k] = true; }); s2.credHist = SNAP.credHist || {};
    S = s2;
  }
  function filterNote(ids) {
    if (!FLT || !FLT.active || !FLT.active.length) return '';
    var nm = function (id) { var t = E.TEMPLATES.filter(function (x) { return x.id === id; })[0]; return t ? t.name.replace(/^Purchase Summary – /, '') : id; };
    var by = {}; ids.forEach(function (id) { (FLT.skipped[id] || []).forEach(function (f) { (by[f] = by[f] || []).push(nm(id)); }); });
    var keys = Object.keys(by); if (!keys.length) return '<div class="banner ok" style="padding:7px 12px">Filters apply to every panel on this page.</div>';
    return '<div class="banner info" style="padding:7px 12px">Filters are on. ' + keys.map(function (f) { return 'Not split by ' + esc(E.FNAMES[f]) + ' in FOCUS, so shown in full: ' + esc(by[f].join(', ')) + '.'; }).join(' ') + '</div>';
  }
  function fyOf(d) { return d.getMonth() >= 3 ? d.getFullYear() : d.getFullYear() - 1; }
  function periodOpts() {
    var o = [['all', 'All data']]; if (!OPTS || !OPTS.min) return o;
    var mn = OPTS.min, mx = OPTS.max, y;
    for (y = fyOf(mn); y <= fyOf(mx); y++) o.push(['fy:' + y, 'FY ' + y + '-' + String(y + 1).slice(2)]);
    for (y = fyOf(mn); y <= fyOf(mx); y++) for (var q = 1; q <= 4; q++) { var a = new Date(y, 3 + (q - 1) * 3, 1), b = new Date(y, 6 + (q - 1) * 3, 0); if (b < mn || a > mx) continue; o.push(['q:' + y + ':' + q, 'Q' + q + ' FY' + String(y).slice(2) + '-' + String(y + 1).slice(2) + ' (' + MONS[a.getMonth()] + '–' + MONS[b.getMonth()] + ')']); }
    for (var d = new Date(mn.getFullYear(), mn.getMonth(), 1); d <= mx; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) o.push(['m:' + d.getFullYear() + ':' + d.getMonth(), MONS[d.getMonth()] + ' ' + d.getFullYear()]);
    var w = new Date(mx.getFullYear(), mx.getMonth(), mx.getDate()); w.setDate(w.getDate() - ((w.getDay() + 6) % 7));
    for (var i = 0; i < 12; i++) { var ws = new Date(w.getFullYear(), w.getMonth(), w.getDate() - 7 * i); if (ws < mn) break; o.push(['w:' + ws.getFullYear() + ':' + ws.getMonth() + ':' + ws.getDate(), 'Week of ' + ws.getDate() + ' ' + MONS[ws.getMonth()] + ' ' + ws.getFullYear()]); }
    o.push(['custom', 'Custom dates…']); return o;
  }
  function periodRange(k) {
    var p = k.split(':');
    if (p[0] === 'fy') return [new Date(+p[1], 3, 1), new Date(+p[1] + 1, 2, 31)];
    if (p[0] === 'q') { var y = +p[1], q = +p[2]; return [new Date(y, 3 + (q - 1) * 3, 1), new Date(y, 6 + (q - 1) * 3, 0)]; }
    if (p[0] === 'm') return [new Date(+p[1], +p[2], 1), new Date(+p[1], +p[2] + 1, 0)];
    if (p[0] === 'w') { var a = new Date(+p[1], +p[2], +p[3]); return [a, new Date(+p[1], +p[2], +p[3] + 6)]; }
    return [null, null];
  }
  function isoD(d) { return d ? d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2) : ''; }
  function buildFilterBar() {
    var el = document.getElementById('fbar'); if (!el) return;
    if (!SH) { el.innerHTML = S && !S.empty ? '<span class="muted" style="font-size:13px">Filters need the data saved in the new format: upload the FOCUS exports once more on Upload & data health.</span>' : ''; return; }
    var sel = function (id, label, list, cur) { return '<label class="fl"><span>' + label + '</span><select id="' + id + '"><option value="">All</option>' + list.map(function (x) { return '<option' + (x === cur ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></label>'; };
    var po = periodOpts(), pk = F.pk || 'all';
    var h = '<label class="fl"><span>Period</span><select id="fPer">' + po.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === pk ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>';
    if (pk === 'custom') h += '<label class="fl"><span>From</span><input type="date" id="fFrom" value="' + isoD(F.from) + '"></label><label class="fl"><span>To</span><input type="date" id="fTo" value="' + isoD(F.to) + '"></label>';
    h += sel('fSpoc', 'SPOC', OPTS.spoc, F.spoc) + '<label class="fl"><span>Vendor</span><input id="fVen" list="fVenL" placeholder="All" value="' + esc(F.ven || '') + '"><datalist id="fVenL">' + OPTS.ven.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist></label>' +
      sel('fOt', 'Order type', OPTS.ot, F.ot) + sel('fF1', 'Family I1', OPTS.f1, F.f1) + sel('fDept', 'Department', OPTS.dept, F.dept) + sel('fProj', 'Project', OPTS.proj, F.proj);
    var on = E.filter ? (F.from || F.to || F.spoc || F.ven || F.ot || F.f1 || F.dept || F.proj) : false;
    h += '<button class="btn o" id="fClr"' + (on ? '' : ' disabled') + ' style="padding:5px 12px;font-size:13px">Clear filters</button>';
    el.innerHTML = h;
    var apply = function () { try { sessionStorage.setItem('pmis.f', JSON.stringify(F)); } catch (e) { } rebuild(); buildFilterBar(); route(); };
    el.querySelector('#fPer').onchange = function (e) { var k = e.target.value; F.pk = k; if (k === 'custom') { F.from = F.from || OPTS.min; F.to = F.to || OPTS.max; } else { var r = periodRange(k); F.from = r[0]; F.to = r[1]; } apply(); };
    var ff = el.querySelector('#fFrom'), ft = el.querySelector('#fTo');
    if (ff) ff.onchange = function () { F.from = ff.value ? new Date(ff.value + 'T00:00:00') : null; apply(); };
    if (ft) ft.onchange = function () { F.to = ft.value ? new Date(ft.value + 'T00:00:00') : null; apply(); };
    [['fSpoc', 'spoc'], ['fOt', 'ot'], ['fF1', 'f1'], ['fDept', 'dept'], ['fProj', 'proj']].forEach(function (x) { el.querySelector('#' + x[0]).onchange = function (e) { F[x[1]] = e.target.value || ''; apply(); }; });
    el.querySelector('#fVen').onchange = function (e) { var v = e.target.value.trim(); if (v && OPTS.ven.indexOf(v) < 0) { var m = OPTS.ven.filter(function (x) { return x.toLowerCase().indexOf(v.toLowerCase()) >= 0; })[0]; if (m) v = m; else { toast('No vendor matches “' + v + '”.'); e.target.value = F.ven || ''; return; } } F.ven = v; apply(); };
    el.querySelector('#fClr').onclick = function () { F = {}; apply(); };
  }

  // ---------------- native report pages ----------------
  function renderX(v, p) {
    if (S && S.empty) { v.innerHTML = '<div class="card" style="max-width:720px;margin:6vh auto;padding:26px"><h2 class="sec" style="margin-top:0">No data loaded yet</h2><p class="lead" style="margin:0">Upload the FOCUS exports on the Upload & data health page.</p></div>'; return; }
    var top = document.createElement('div'); v.appendChild(top);
    if (!SH) top.innerHTML = '<div class="banner warn">This saved upload is in the earlier format, so this page and the filters cannot read it. Upload the FOCUS exports once more to switch them on.</div>';
    top.insertAdjacentHTML('beforeend', filterNote(p.src || []));
    var ctx = makeCtx(v, p);
    try { PMMORE.pages[p.id](v, ctx); } catch (err) { if (window.console) console.error(err); v.insertAdjacentHTML('beforeend', '<div class="banner warn">This page could not be built from the current data (' + esc(String(err && err.message || err)) + ').</div>'); }
  }
  function makeCtx(v, p) {
    return { S: S, D: S.D || {}, M: MAPS || { spoc: {}, item: {}, code: {}, grp: {}, country: {}, vname: {} }, credHist: S.credHist || {}, label: META.label + (mainPeriod() ? ' · ' + mainPeriod() : ''), metrics: metrics,
      has: function (id) { return !!(FULLD && FULLD[id] && FULLD[id].length); },
      rerender: function () { var m = document.getElementById('main'), sc = m.scrollTop; v.innerHTML = ''; renderX(v, p); m.scrollTop = sc; } };
  }

  // ---------------- PM 00 live ----------------
  function pill(kind, text) { var c = { act: 'bad', rev: 'warn', need: 'bad', ok: 'ok', q1: '' }[kind]; return '<span class="pill ' + c + '"' + (kind === 'q1' ? ' style="background:#E8ECF4"' : '') + (kind === 'need' ? ' style="background:#F9E1DE"' : '') + '>' + esc(text) + '</span>'; }
  function setTile(tile, val, sub, opt) {
    opt = opt || {}; var kv = tile.querySelector('.kv'), ks = tile.querySelector('.ks');
    kv.textContent = val; kv.style.color = opt.color || ''; if (opt.amt != null) kv.setAttribute('data-amt', opt.amt); else kv.removeAttribute('data-amt');
    if (ks) ks.textContent = sub;
    var bar = tile.querySelector('.bar i'); if (bar && opt.bar != null) bar.style.width = Math.max(0, Math.min(100, opt.bar)) + '%';
  }
  function chartSVG(labels, a, b) {
    var W = 560, H = 168, x0 = 34, x1 = 554, y0 = 150, y1 = 12, mx = Math.max.apply(null, a.concat(b).concat([1])) * 1.12;
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="PO value and received by month, rupees lakh">';
    for (var i = 0; i <= 4; i++) { var y = y0 - (y0 - y1) * i / 4; s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#E5E7EB"/><text x="30" y="' + (y + 3).toFixed(1) + '" text-anchor="end" font-size="9" font-family="Barlow">' + (mx * i / 4).toFixed(1) + '</text>'; }
    var n = labels.length, gw = (x1 - x0) / Math.max(n, 1), bw = Math.min(25.4, gw * 0.39);
    labels.forEach(function (l, i) {
      var cx = x0 + gw * (i + 0.5);
      [[a[i], NAVY, cx - bw], [b[i], YEL, cx]].forEach(function (z) {
        var h = (y0 - y1) * (z[0] || 0) / mx, y = y0 - h;
        s += '<rect x="' + z[2].toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + z[1] + '"/><text x="' + (z[2] + bw / 2).toFixed(1) + '" y="' + (y - 2).toFixed(1) + '" text-anchor="middle" font-size="8.5" font-family="Barlow">' + Math.round(z[0] || 0) + '</text>';
      });
      s += '<text x="' + cx.toFixed(1) + '" y="163" text-anchor="middle" font-size="9.5" font-family="Barlow">' + esc(l) + '</text>';
    });
    return s + '</svg>';
  }
  function rebuildRows(table, rows) { var trs = table.querySelectorAll('tr'); for (var i = trs.length - 1; i >= 1; i--) trs[i].remove(); var h = ''; rows.forEach(function (r) { h += '<tr>' + r.map(function (c, k) { return '<td' + (r.cls && r.cls[k] ? ' class="' + r.cls[k] + '"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }); table.insertAdjacentHTML('beforeend', h); }

  function metrics() {
    var M = {}, m = S.month || {};
    M.tot = sum(m.all); M.pos = sum(m.pos);
    var di = S.domimp || [], imp = sum(di.filter(function (r) { return /^import$/i.test(r.t); }), function (r) { return r.v; }), totRow = di.filter(function (r) { return /^total$/i.test(r.t); })[0];
    M.diTot = totRow ? totRow.v : sum(di.filter(function (r) { return !/^total$/i.test(r.t); }), function (r) { return r.v; });
    M.imp = imp; M.dom = M.diTot - imp; M.impSh = M.diTot ? 100 * imp / M.diTot : 0;
    var impRows = di.filter(function (r) { return /^import$/i.test(r.t); }).sort(function (a, b) { return b.v - a.v; }); M.impTop = impRows.length ? impRows[0].topSh : null; M.impTopV = impRows.length ? impRows[0].topV : '';
    var V = S.vendors || []; M.ven = V.length; M.vt = sum(V, function (x) { return x.t; });
    M.newV = V.filter(function (x) { return /new/i.test(x.st); }); M.newRepeat = M.newV.filter(function (x) { return x.pos > 1; }).length;
    M.credit = M.vt ? 100 * sum(V.filter(function (x) { return x.cd > 0; }), function (x) { return x.t; }) / M.vt : null;
    var sv = V.slice().sort(function (a, b) { return b.t - a.t; }); M.top10 = M.vt ? 100 * sum(sv.slice(0, 10), function (x) { return x.t; }) / M.vt : null;
    var P = S.project || {}; M.pend = P.pend || 0; M.pendSh = P.total ? 100 * P.pend / P.total : null;
    var st = S.stock || {}, nu = (st.status || []).filter(function (x) { return /not used/i.test(x.s); })[0] || { v: 0, n: 0 };
    M.nuV = nu.v; M.nuN = nu.n; M.nuSh = st.close ? 100 * nu.v / st.close : null; M.rcv = st.rcv || 0; M.cons = (st.bom || 0) + (st.adh || 0);
    var f = S.fam && S.fam.i1 || [], ft = sum(f, function (x) { return x.v; });
    var fv = function (re) { return ft ? 100 * sum(f.filter(function (x) { return re.test(x.f1); }), function (x) { return x.v; }) / ft : null; };
    M.rmSh = fv(/raw material/i); M.trSh = fv(/trading/i);
    return M;
  }

  function liveHome(b) {
    var M = metrics(), per = mainPeriod();
    var st = b.querySelector('.st'); if (st) st.textContent = 'Landing page and priority alerts · ' + (per || 'current upload');
    var ft = b.querySelectorAll('.ft span'); if (ft[1]) ft[1].textContent = 'Data: ' + META.label + (per ? ' · ' + per : '');
    var tiles = b.querySelector('.b > div:nth-of-type(2)').querySelectorAll(':scope > .p');
    var q = S.qc, ms = S.ms;
    if (tiles.length >= 8) {
      setTile(tiles[0], S.month ? cr(M.tot) : '—', S.month ? n0(M.pos) + ' POs · before tax' : 'Needs Monthly Trend export', { amt: M.tot });
      setTile(tiles[1], S.domimp ? Math.round(100 - M.impSh) + ' : ' + Math.round(M.impSh) : '—', S.domimp ? cr(M.dom) + ' · ' + cr(M.imp) : 'Needs Domestic vs Import export', { bar: 100 - M.impSh });
      setTile(tiles[2], S.vendors ? n0(M.ven) : '—', S.vendors ? M.newV.length + ' added this year' : 'Needs Vendor Ranking export');
      setTile(tiles[3], pct(M.credit), 'spend with credit days set', { color: M.credit != null && M.credit < 50 ? RED : '' });
      setTile(tiles[4], q ? pct(q.rate, 1) : 'n/a', q ? q.grn + ' GRNs · rework ' + pct(q.rework, 1) : 'QC qty not in FOCUS', { color: q ? (q.rate > 2 ? RED : '') : GREY });
      setTile(tiles[5], ms && ms.lead != null ? ms.lead.toFixed(1) + ' d' : '7.5 d', ms && ms.lead != null ? 'PO → GRN, ' + ms.done + ' POs' : 'PO → GRN, Q1 report');
      setTile(tiles[6], S.project ? cr(M.pend) : '—', S.project ? pct(M.pendSh) + ' of PO value' : 'Needs Project-wise export', { amt: M.pend });
      setTile(tiles[7], S.stock ? cr(M.nuV) : '—', S.stock ? n0(M.nuN) + ' items · ' + pct(M.nuSh) + ' of RM stock' : 'Needs Purchased vs Consumed export', { color: M.nuV > 0 ? RED : '', amt: M.nuV });
    }
    var svg = b.querySelector('svg.chart');
    if (svg && S.month) {
      var lab = S.month.labels.map(function (l, i) { return l.slice(0, 3) + (/part/i.test(S.month.status[i] || '') ? '*' : ''); });
      svg.outerHTML = chartSVG(lab, S.month.all.map(function (v) { return v / 1e5; }), S.month.rcv.map(function (v) { return v / 1e5; }));
    }
    var tables = b.querySelectorAll('table');
    var reg = S.reg || {}, pr = S.price || {};
    // 3 · five questions
    if (tables[0]) rebuildRows(tables[0], [
      ['Spend', 'Where is our money going?', esc((M.rmSh != null ? Math.round(M.rmSh) + '% raw material, ' + Math.round(M.trSh) + '% trading machines; ' : '') + 'top 10 vendors take ' + pct(M.top10) + '.')],
      ['Efficiency', 'Are we buying and using efficiently?', esc('RM received ' + cr(M.rcv) + ' vs ' + cr(M.cons) + ' consumed; ' + cr(M.nuV) + ' unused all year.')],
      ['Performance', 'Are vendors and SPOCs performing?', esc(ms && ms.otd != null ? Math.round(ms.otd) + '% on time (' + ms.done + ' POs)' + (q ? '; rejection ' + pct(q.rate, 1) + '.' : '; quality can’t be scored until QC is captured.') : '71% on time in Q1; quality can’t be scored until QC is captured.')],
      ['Risk', 'Where are we dependent or exposed?', esc((reg.crit || 0) + ' critical single-source items' + (M.impTop != null ? '; one supplier holds ' + Math.round(M.impTop) + '% of imports.' : '.'))],
      ['Savings', 'Where can we save?', esc(lk(pr.extra || 0) + ' like-for-like escalation; ' + lk(reg.altSave || 0) + ' by moving to our cheapest current vendor.')]
    ].map(function (r) { r.cls = ['l', 'w', 'w']; return r; }));
    // 2 · alerts
    var sev = function (k) { return { act: pill('act', 'Act now'), rev: pill('rev', 'Review'), need: pill('need', 'Needs data'), ok: pill('ok', 'Clear') }[k]; };
    var worstSpoc = ms && ms.spoc && ms.spoc.length ? ms.spoc[0] : null;
    var al = [
      ['Slow-moving stock', 'RM unused beyond the period', S.stock ? cr(M.nuV) + ' · ' + n0(M.nuN) + ' items' : 'no stock data', S.stock ? (M.nuV > 0 ? 'act' : 'ok') : 'need', 'Stores + Purchase Head', '90-day use-first / liquidation list'],
      ['Vendor dependency', 'Critical item with one qualified vendor', S.reg ? (reg.crit || 0) + ' items · ' + lk(reg.critV || 0) : 'no register', S.reg ? (reg.crit ? 'act' : 'ok') : 'need', 'Purchase Head', 'Develop second source'],
      ['Purchase concentration', 'One vendor > 40% of a sourcing stream', M.impTop != null ? Math.round(M.impTop) + '% of imports, 1 vendor' : 'no import data', M.impTop != null ? (M.impTop > 40 ? 'act' : 'ok') : 'need', 'SPOC', 'Alternate import / domestic source'],
      ['Price escalation', 'Rate above last PO beyond band', S.price ? n0(pr.crit || 0) + ' lines > 15%' : 'no price data', S.price ? (pr.crit ? 'rev' : 'ok') : 'need', 'SPOC concerned', 'Justify or renegotiate'],
      ['Delivery delay', 'Receipt after promised date', ms && ms.otd != null ? pct(ms.otd, 1) + ' on time' : '71.4% on time, Q1', ms && ms.otd != null ? (ms.otd < 90 ? 'rev' : 'ok') : 'rev', 'SPOC concerned', 'Expedite; vendor watch'],
      ['New vendor inactivity', 'Onboarded, no repeat order', S.vendors ? (M.newV.length - M.newRepeat) + ' of ' + M.newV.length + ' new vendors' : 'no vendor data', S.vendors ? 'rev' : 'need', 'Purchase Head', 'Use or deactivate'],
      ['Vendor quality', 'Rejection up 2 months running', q ? pct(q.rate, 1) + ' rejection' : 'no QC data', q ? (q.rate > 2 ? 'act' : 'ok') : 'need', 'QC Head', q ? 'Vendor corrective action' : 'Capture accepted / rejected qty'],
      ['Credit deterioration', 'Vendor cuts agreed credit days', S.vm ? S.vm.move.declined + ' vendors reduced' : 'no history', S.vm ? (S.vm.move.declined ? 'rev' : 'ok') : 'need', 'Accounts (AP)', S.vm ? 'Renegotiate terms' : 'Save monthly credit snapshot'],
      ['SPOC performance', 'Unusual rise in price / rejection exposure', worstSpoc ? worstSpoc.k + ' · ' + pct(worstSpoc.otd) + ' on time' : 'SPOC not on PO line', worstSpoc ? 'rev' : 'need', 'Purchase Head', worstSpoc ? 'Review SPOC portfolio' : 'Store SPOC per PO line']
    ];
    if (tables[1]) rebuildRows(tables[1], al.map(function (a) { var r = [esc(a[0]), esc(a[1]), esc(a[2]), sev(a[3]), esc(a[4]), esc(a[5])]; r.cls = ['l', 'w', '', 'c', 'l', 'w']; return r; }));
    // 4 · reporting heads
    var live = al.filter(function (a) { return a[3] !== 'need'; }).length;
    var ev = S.eval;
    var heads = [
      ['Purchase Analysis', 'Where is the money going?', S.month ? cr(M.tot) + ' ordered' : '—', 'f', 'pm01'],
      ['Vendors & SPOC', 'From whom and by whom?', 'Top 10 = ' + pct(M.top10, 1), 'f', 'pm03'],
      ['Credit & Consumption', 'Funded how, used how?', M.cons ? 'RM bought ' + (M.rcv / M.cons).toFixed(1) + '× used' : '—', S.ap ? 'f' : 'p', 'pm06'],
      ['Vendor Scorecard', 'Which vendors perform?', ev ? ev.bands[0].n + ' of ' + ev.n + ' retain & grow' : '47 of 63 approved', ev ? 'f' : 'q', 'pm08'],
      ['Vendor & Item Development', 'Is the base growing well?', M.newRepeat + ' of ' + M.newV.length + ' repeat', S.im ? 'f' : 'p', 'pm09'],
      ['Credit Growth & Supply Risk', 'Better terms, less dependency?', n0(reg.single || 0) + ' single-source', S.vm ? 'f' : 'p', 'pm10'],
      ['Delivery & Quality', 'On time and to spec?', ms && ms.late != null ? ms.late + ' late POs' : '162 late POs, Q1', ms ? 'f' : 'q', 'pm11'],
      ['Price Escalation & Savings', 'Where are costs rising?', lk(pr.extra || 0) + ' extra', 'f', 'pm12'],
      ['Purchase Planning & Control', 'Is buying under control?', cr(M.pend) + ' open', S.indent ? 'f' : 'p', 'pm13'],
      ['Process Efficiency & Savings', 'How fast, how much saved?', lk(reg.altSave || 0) + ' saving found', ms ? 'f' : 'p', 'pm14'],
      ['Procurement Risk', 'Where are we exposed?', live + ' of 9 risks live', 'p', 'pm15']
    ];
    var dp = { f: '<span class="pill ok">FOCUS</span>', p: '<span class="pill warn">Partly</span>', q: '<span class="pill" style="background:#E8ECF4">Q1 report</span>' };
    if (tables[2]) {
      var hr = tables[2].querySelector('tr'); if (hr) hr.innerHTML = '<th class="l">Page</th><th class="l">Question</th><th>Headline</th><th class="c">Data</th>';
      rebuildRows(tables[2], heads.map(function (h) { var r = ['<a href="#' + h[4] + '" style="color:#14213D;font-weight:600;text-decoration:none">' + esc(h[0]) + '</a>', esc(h[1]), esc(h[2]), dp[h[3]]]; r.cls = ['w', 'w', '', 'c']; return r; }));
      var ph = tables[2].closest('.p').querySelector('.ph'); if (ph) ph.innerHTML = '<span class="n">4</span>Report pages <small>click to open</small><span class="src">Index</span>';
    }
  }

  // number reader
  document.addEventListener('click', function (e) {
    var r = document.getElementById('reader'), t = e.target.closest('[data-amt]');
    if (!t) { r.style.display = 'none'; return; }
    var v = +t.getAttribute('data-amt'); if (!isFinite(v)) return;
    r.innerHTML = '<b>' + esc(inrFull(v)) + '</b><br>' + esc(cr(v) + ' · ' + lk(v)) + '<br><span style="color:#C9D0DF">' + esc(words(v)) + '</span>';
    r.style.display = 'block'; var bx = t.getBoundingClientRect(); r.style.left = Math.min(window.innerWidth - 440, bx.left) + 'px'; r.style.top = (bx.bottom + 8) + 'px';
  });

  // ---------------- server (Vercel) store ----------------
  var API = window.API || null, ROLE = null;
  function call(op, o) {
    o = o || {};
    return fetch(API + '?op=' + op + (o.q || ''), { method: o.method || 'GET', headers: o.headers, body: o.body, credentials: 'same-origin', cache: 'no-store' }).then(function (r) {
      if (r.status === 401 && op !== 'login' && op !== 'session') { showAuth('login', 'Your sign-in has expired. Please sign in again.'); throw new Error('signed_out'); }
      return r;
    });
  }
  function gz(str) { if (!window.CompressionStream) return Promise.resolve(new Blob([str])); return new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).blob(); }
  function gunzip(buf) { var u = new Uint8Array(buf); if (u[0] === 0x1f && u[1] === 0x8b && window.DecompressionStream) return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); return Promise.resolve(new TextDecoder().decode(buf)); }
  var INDEX = { snapshots: [], current: null }, DIAG = null;
  function emptyS() { return { v: 1, have: {}, sources: {}, empty: true }; }
  function showAuth(kind, msg) {
    document.getElementById('app').classList.add('locked');
    var body;
    if (kind === 'login') body = '<form id="loginForm"><label for="pw" style="display:block;font-size:13px;color:#4B5563;margin-bottom:4px">Password</label><input type="password" id="pw" autocomplete="current-password" required style="width:100%;height:42px;border:1px solid #DADDE3;border-radius:6px;padding:0 10px;font:inherit"><button class="btn" id="pwBtn" type="submit" style="width:100%;height:42px;margin-top:12px">Sign in</button><p id="pwMsg" class="muted" style="margin:10px 0 0;min-height:1.4em" role="alert">' + esc(msg || '') + '</p></form><p class="muted" style="margin:6px 0 0;font-size:13.5px">Use the team password to view, or the admin password to upload data.</p>';
    else if (kind === 'setup') body = '<div class="banner warn">The passwords are not set up yet. In Vercel, open this project, go to Settings → Environment Variables, add TEAM_PASSWORD and ADMIN_PASSWORD, and redeploy.</div>';
    else if (kind === 'same') body = '<div class="banner warn">TEAM_PASSWORD and ADMIN_PASSWORD are the same. Give them different values in Vercel and redeploy.</div>';
    else body = '<div class="banner warn">The dashboard server did not answer. Check the connection and reload the page.</div>';
    document.getElementById('view').innerHTML = '<div style="max-width:380px;margin:9vh auto 0"><div class="card" style="padding:26px 24px"><div style="display:inline-block;background:#fff;border-radius:6px;padding:6px 10px;margin-bottom:14px;border:1px solid #E5E7EB"><img src="logo.png" alt="Autocracy Machinery" style="height:40px;display:block"></div><h1 style="font-family:Barlow Condensed,Arial,sans-serif;font-size:26px;margin:0 0 14px;color:#14213D">Purchase MIS dashboard</h1>' + body + '</div></div>';
    var f = document.getElementById('loginForm');
    if (f) { document.getElementById('pw').focus(); f.addEventListener('submit', function (e) {
      e.preventDefault(); var btn = document.getElementById('pwBtn'), m = document.getElementById('pwMsg'); btn.disabled = true; m.textContent = 'Checking…';
      call('login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: document.getElementById('pw').value }) }).then(function (r) {
        if (r.status === 200) { location.reload(); return; }
        m.textContent = r.status === 401 ? 'That password is not right.' : 'Sign-in is not available right now.'; btn.disabled = false;
      }).catch(function () { m.textContent = 'The server did not answer. Try again.'; btn.disabled = false; });
    }); }
  }
  function serverStart() {
    return fetch(API + '?op=session', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) {
      if (r.status === 503) return r.json().catch(function () { return {}; }).then(function (j) { showAuth(j.error === 'same_passwords' ? 'same' : 'setup'); });
      if (r.status !== 200) { showAuth(r.status === 401 ? 'login' : 'down'); return; }
      return r.json().then(function (j) {
        ROLE = j.role; CANWRITE = ROLE === 'admin'; buildNav();
        if (ROLE === 'admin') call('diag').then(function (r) { return r.json(); }).then(function (d) { DIAG = d; var el = document.getElementById('diag'); if (el) el.innerHTML = diagText(); }).catch(function () { });
        return call('state').then(function (r2) { return r2.json(); }).then(function (st) {
          INDEX = st.index || INDEX;
          if (!INDEX.current) { setS(emptyS(), { label: 'No data yet', seed: false, id: null }); return; }
          return serverLoad(INDEX.current);
        });
      });
    }).catch(function (e) { if (String(e && e.message) !== 'signed_out') showAuth('down'); });
  }
  function serverLoad(id) {
    var meta = (INDEX.snapshots || []).filter(function (x) { return x.id === id; })[0] || {};
    return call('snapshot', { q: '&id=' + encodeURIComponent(id) }).then(function (r) { if (!r.ok) throw new Error('missing'); return r.arrayBuffer(); }).then(gunzip)
      .then(function (t) { setS(JSON.parse(t), { label: meta.label || 'Saved upload', seed: false, id: id, savedAt: meta.savedAt }); })
      .catch(function (e) { if (String(e && e.message) !== 'signed_out') { setS(emptyS(), { label: 'No data yet', seed: false, id: null }); toast('The stored data could not be loaded.', 7000); } });
  }

  // ---------------- data loading / saving ----------------
  function setS(s, meta) {
    META = meta;
    if (s && s.raw) { SNAP = s; SH = E.unpack(s.raw); MAPS = E.maps(SH); OPTS = E.options(SH); FULLD = byTpl(SH); SRC = srcOf(SH); rebuild(); }
    else { SNAP = null; SH = null; MAPS = null; OPTS = null; FLT = null; FULLD = {}; SRC = null; S = s; S.D = {}; }
    buildFilterBar();
    document.getElementById('asof').innerHTML = 'Data: <b>' + esc(meta.label) + '</b>';
    var n = 0, f = 0; E.TEMPLATES.forEach(function (t) { if (t.kind === 'focus') { f++; if (S.have && S.have[t.id]) n++; } });
    var x = 0, xt = 0; E.TEMPLATES.forEach(function (t) { if (t.kind === 'extra') { xt++; if (S.have && S.have[t.id]) x++; } });
    document.getElementById('srcs').innerHTML = 'FOCUS files <b>' + n + '/' + f + '</b> · additional data <b>' + x + '/' + xt + '</b>';
    route();
  }
  function loadSeed(note) {
    return fetch('seed.txt').then(function (r) { if (!r.ok) throw new Error('seed'); return r.text(); }).then(function (t) { t = t.trim(); return t.charAt(0) === '{' ? t : gunzip(unb64(t)); }).then(function (t) { return JSON.parse(t); }).then(function (s) { setS(s, { label: 'FOCUS exports to 20 Nov 2026 (starting data)', seed: true, id: null }); if (note) toast(note, 7000); });
  }
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('timeout')); }, ms); })]); }
  function b64(buf) { var u = new Uint8Array(buf), out = '', k = 0x8000; for (var i = 0; i < u.length; i += k) out += String.fromCharCode.apply(null, u.subarray(i, i + k)); return btoa(out); }
  function unb64(str) { var bin = atob(str), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
  function dbPack(json) { return gz(json).then(function (bl) { return bl.arrayBuffer(); }).then(function (buf) { var u = new Uint8Array(buf), zipped = u[0] === 0x1f && u[1] === 0x8b; var t = zipped ? b64(buf) : json, parts = []; for (var i = 0; i < t.length; i += 60000) parts.push(t.slice(i, i + 60000)); return { enc: zipped ? 'gz64' : 'raw', parts: parts }; }); }
  function dbRead(id, d) {
    if (d.json) return Promise.resolve(JSON.parse(d.json));
    var ps = []; for (var i = 0; i < (d.n || 0); i++) ps.push(DB.doc('snapshots/' + id + '/parts/p' + i).get());
    return Promise.all(ps).then(function (docs) { var t = docs.map(function (x) { if (!x.exists) throw new Error('part missing'); return x.data().d; }).join(''); return d.enc === 'gz64' ? gunzip(unb64(t)) : t; }).then(function (t) { return JSON.parse(t); });
  }
  function loadCurrent() {
    if (!DB) return loadSeed();
    return withTimeout(DB.doc('state/current').get(), 10000).then(function (cur) {
      if (!cur.exists) return loadSeed();
      var id = cur.data().id;
      return withTimeout(DB.doc('snapshots/' + id).get(), 10000).then(function (sn) {
        if (!sn.exists) return loadSeed('The saved data could not be found; showing the starting data.');
        var d = sn.data(); return dbRead(id, d).then(function (s2) { setS(s2, { label: d.label, seed: false, id: id, savedAt: d.savedAt }); });
      });
    }).catch(function () { return loadSeed('Saved data could not be reached; showing the starting data.'); });
  }
  var KEYS = { MONTH: ['month', 'xm'], DOMIMP: ['domimp', 'xd'], VENDOR: ['vendors'], FAMILY: ['fam', 'xf'], PROJECT: ['project', 'xp'], DEPT: ['dept', 'xdp'], STOCK: ['items', 'stock', 'xs'], PRICE: ['price', 'xpr'], REGISTER: ['reg', 'heat', 'xr'], QC: ['qc'], MILESTONE: ['ms'], PAYABLES: ['ap'], VMASTER: ['vm'], INDENT: ['indent'], IMASTER: ['im'], EVAL: ['eval'] };
  function merge(old, nw) {
    var out = JSON.parse(JSON.stringify(old || {})); out.sources = out.sources || {}; out.have = out.have || {};
    Object.keys(nw.have || {}).forEach(function (id) { (KEYS[id] || []).forEach(function (k) { if (nw[k] !== undefined) out[k] = nw[k]; else delete out[k]; }); out.sources[id] = nw.sources[id]; out.have[id] = true; });
    out.builtAt = nw.builtAt; out.v = nw.v; return out;
  }

  function makeSnap(sheets) {
    var raw = E.pack(sheets, SNAP ? SNAP.raw : {}), ch = JSON.parse(JSON.stringify(SNAP && SNAP.credHist || {}));
    sheets.filter(function (x) { return x.tpl && x.tpl.id === 'VENDOR'; }).forEach(function (x) {
      var m = String(x.period || '').match(/to\s*(\d{2})\/(\d{2})\/(\d{4})/), d = m ? m[3] + '-' + m[2] + '-' + m[1] : isoD(new Date()), o = {};
      x.rows.forEach(function (r) { var n = String(r['Vendor Name'] || '').trim(); if (n && n !== 'GRIR') o[n] = E.num(r['Credit Days (master)']); });
      ch[d] = o;
    });
    var ks = Object.keys(ch).sort(); while (ks.length > 24) delete ch[ks.shift()];
    return { v: 2, raw: raw, credHist: ch, builtAt: new Date().toISOString() };
  }
  function labelFor(s) {
    var d = new Date(); var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var per = periodOf((s.sources || {}).MONTH || (s.sources || {}).VENDOR || {}); var m = per.match(/– (\d+ \w+ \d{4})/);
    return 'Upload of ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear() + (m ? ' · data to ' + m[1] : '');
  }

  // ---------------- upload page ----------------
  function healthTable(s) {
    var h = '<table class="t"><tr><th>Template</th><th>Type</th><th>Status</th><th>File</th><th>Period</th><th style="text-align:right">Rows</th><th>Checks</th></tr>';
    E.TEMPLATES.forEach(function (t) {
      var src = s && s.sources && s.sources[t.id], ok = s && s.have && s.have[t.id];
      var w = src && src.warnings && src.warnings.length ? src.warnings.map(esc).join('<br>') : (ok ? 'Columns match the template' : '');
      h += '<tr><td><b>' + esc(t.name) + '</b></td><td><span class="kind ' + (t.kind === 'focus' ? 'k-focus' : 'k-extra') + '" style="margin:0">' + (t.kind === 'focus' ? 'FOCUS export' : 'Additional data') + '</span></td><td class="' + (ok ? 'st-ok' : (t.kind === 'focus' ? 'st-bad' : 'muted')) + '">' + (ok ? 'Loaded' : (t.kind === 'focus' ? 'Missing' : 'Not loaded')) + '</td><td>' + esc(src ? src.file.replace(/^[0-9a-f]{8}-/, '') : '—') + '</td><td>' + esc(src ? periodOf(src) || src.period : '—') + '</td><td style="text-align:right">' + (src ? n0(src.rows) : '—') + '</td><td class="' + (src && src.warnings && src.warnings.length ? 'st-warn' : 'muted') + '">' + w + '</td></tr>';
    });
    return h + '</table>';
  }
  function renderUpload(v) {
    var canSave = (!!DB || !!API) && CANWRITE;
    v.innerHTML = '<h2 class="sec">Upload & data health</h2><p class="lead">Drop the FOCUS exports here exactly as FOCUS gives them (or a filled template from the Templates page). Each file is recognised by its column headings, so file names do not matter. You can upload one file or all of them; anything you don’t upload keeps its current figures.</p>' +
      '<div class="drop" id="drop"><b style="font-size:17px">Drop Excel files here</b><br><span class="muted">or click to choose · .xlsx / .xls · several at once</span><input type="file" id="fi" multiple accept=".xlsx,.xls,.csv" style="display:none"></div>' +
      '<div class="banner info" id="diag" style="margin-top:12px;font-size:13.5px">' + diagText() + '</div><div id="review" style="margin-top:14px"></div>' +
      '<h2 class="sec" style="margin-top:22px">Data now in use</h2><p class="lead">' + esc(META.label) + (META.savedAt ? ' · saved ' + esc(new Date(META.savedAt).toLocaleString('en-IN')) : '') + '</p><div class="card">' + healthTable(S) + '</div>' +
      '<h2 class="sec" style="margin-top:22px">Upload history</h2><div class="card" id="hist"><span class="muted">' + (DB || API ? 'Loading…' : 'History is kept when the page is opened on claude.ai.') + '</span></div>' +
      (canSave ? '' : '<p class="muted" style="margin-top:10px">' + (API ? 'You are signed in with the team password, which can view only. Sign in with the admin password to save uploads for everyone.' : DB ? 'You can view your own upload; only editors of this page can save it for everyone.' : '') + '</p>');
    var drop = v.querySelector('#drop'), fi = v.querySelector('#fi');
    setTimeout(showReview, 0);
    drop.onclick = function () { fi.click(); };
    drop.ondragover = function (e) { e.preventDefault(); drop.classList.add('hov'); };
    drop.ondragleave = function () { drop.classList.remove('hov'); };
    drop.ondrop = function (e) { e.preventDefault(); drop.classList.remove('hov'); readFiles(e.dataTransfer.files); };
    fi.onchange = function () { readFiles(fi.files); fi.value = ''; };
    if (API) {
      var el0 = v.querySelector('#hist'), sn = INDEX.snapshots || [];
      if (!sn.length) el0.innerHTML = '<span class="muted">No uploads saved yet. Sign in as admin and upload the FOCUS exports above.</span>';
      else {
        var h0 = '<table class="t"><tr><th>Saved</th><th>Label</th><th>Files in this upload</th><th></th></tr>';
        sn.slice(0, 30).forEach(function (x) { h0 += '<tr><td>' + esc(new Date(x.savedAt).toLocaleString('en-IN')) + '</td><td>' + esc(x.label) + '</td><td>' + esc((x.files || []).join(', ')) + '</td><td>' + (META.id === x.id ? '<b>In use</b>' : (canSave ? '<button class="btn o" data-use="' + esc(x.id) + '">Use this</button>' : '')) + '</td></tr>'; });
        el0.innerHTML = h0 + '</table>';
        el0.querySelectorAll('[data-use]').forEach(function (b) { b.onclick = function () { useSnapshot(b.getAttribute('data-use')); }; });
      }
    }
    if (DB) DB.collection('snapmeta').orderBy('savedAt', 'desc').limit(20).get().then(function (q) {
      var el = v.querySelector('#hist'); if (!el) return;
      if (q.empty) { el.innerHTML = '<span class="muted">No uploads saved yet. The page is showing the starting data (FOCUS exports to 20 Nov 2026).</span>'; return; }
      var h = '<table class="t"><tr><th>Saved</th><th>Label</th><th>Files in this upload</th><th></th></tr>';
      q.docs.forEach(function (d) { var x = d.data(); h += '<tr><td>' + esc(new Date(x.savedAt).toLocaleString('en-IN')) + '</td><td>' + esc(x.label) + '</td><td>' + esc((x.files || []).join(', ')) + '</td><td>' + (META.id === d.id ? '<b>In use</b>' : (canSave ? '<button class="btn o" data-use="' + esc(d.id) + '">Use this</button>' : '')) + '</td></tr>'; });
      el.innerHTML = h + '</table>';
      el.querySelectorAll('[data-use]').forEach(function (b) { b.onclick = function () { useSnapshot(b.getAttribute('data-use')); }; });
    }).catch(function () { var el = v.querySelector('#hist'); if (el) el.innerHTML = '<span class="muted">History could not be read just now.</span>'; });
  }
  function diagText() {
    var x = window.XLSX ? '<span class="st-ok">ready</span>' : '<span class="st-bad">not loaded – reload the page</span>';
    var st = API ? (!ROLE ? '<span class="st-bad">not signed in</span>' : !DIAG ? 'checking…' : DIAG.write && DIAG.read ? '<span class="st-ok">private Blob store connected and writable</span>' : !DIAG.storeToken ? '<span class="st-bad">no Blob store connected to this project (Vercel → Storage → connect a Private Blob store, then redeploy)</span>' : '<span class="st-bad">Blob store refused: ' + esc(DIAG.detail || 'unknown') + '</span>') : DB ? '<span class="st-ok">shared storage connected</span>' : '<span class="st-bad">shared storage not available in this view – open the page on claude.ai</span>';
    var acc = API ? (ROLE === 'admin' ? 'admin (can save)' : 'team (view only)') : DB ? (CANEDIT ? 'owner / editor (can save)' : 'can try to save') : 'view only';
    return '<b>Status</b> · Excel reader: ' + x + ' · Storage: ' + st + ' · Access: ' + esc(acc);
  }
  function readFiles(list) {
    var files = Array.prototype.slice.call(list || []); if (!files.length) return;
    var rv = document.getElementById('review'); rv.innerHTML = '<div class="banner info">Reading ' + files.length + ' file(s)…</div>';
    Promise.all(files.map(function (f) { return f.arrayBuffer().then(function (buf) { try { return E.readWorkbook(buf, f.name); } catch (err) { return [{ file: f.name, tpl: null, rows: [], warnings: ['Could not be read as an Excel file (' + String(err && err.message || err) + ').'] }]; } }); }))
      .then(function (res) {
        var sheets = [].concat.apply([], res);
        PENDING = sheets.filter(function (s) { return s.tpl && s.rows.length; });
        var h = '<div class="card"><h3 style="margin:0 0 8px;font-family:Barlow Condensed,Arial,sans-serif;font-size:22px">Check before applying</h3><table class="t"><tr><th>File / sheet</th><th>Recognised as</th><th>Period</th><th style="text-align:right">Rows</th><th>Checks</th></tr>';
        sheets.forEach(function (s) { h += '<tr><td>' + esc(s.file) + '</td><td class="' + (s.tpl ? 'st-ok' : 'st-bad') + '">' + esc(s.tpl ? s.tpl.name : 'Not recognised') + '</td><td>' + esc(periodOf(s) || s.period || '—') + '</td><td style="text-align:right">' + n0(s.rows.length) + '</td><td class="' + (s.warnings.length ? 'st-warn' : 'st-ok') + '">' + (s.warnings.length ? s.warnings.map(esc).join('<br>') : 'OK') + '</td></tr>'; });
        h += '</table>';
        var ids = {}; PENDING.forEach(function (s) { ids[s.tpl.id] = 1; });
        if (ids.REGISTER && !ids.STOCK) h += '<div class="banner warn" style="margin-top:10px">Purchase Register uploaded without Purchased vs Consumed: critical single-source items need both. Add that export to the same upload for the risk figures.</div>';
        if (PENDING.length && !SNAP && S && !S.empty) h += '<div class="banner warn" style="margin-top:10px">The data now in use is in the earlier format. Upload <b>all</b> the FOCUS exports together this time; files left out will show as missing.</div>';
        if (!PENDING.length) h += '<div class="banner warn" style="margin-top:10px">Nothing to apply. Check that the files are the FOCUS exports or filled templates.</div>';
        else h += '<div class="row" style="margin-top:12px"><button class="btn y" id="apply">' + ((DB || API) && CANWRITE ? 'Save as current data for everyone' : 'Apply for me (not saved)') + '</button>' + ((DB || API) && CANWRITE ? '<button class="btn o" id="preview">Preview only</button>' : '') + '<span class="muted">Files not in this upload keep their current figures.</span></div>';
        REVIEW = h + '</div>'; showReview();
      });
  }
  var REVIEW = '';
  function showReview() {
    var rv = document.getElementById('review'); if (!rv || !REVIEW) return;
    rv.innerHTML = REVIEW.replace(/(id="apply">)[^<]*/, '$1' + ((DB || API) && CANWRITE ? 'Save as current data for everyone' : 'Apply for me (not saved)'));
    var ap = document.getElementById('apply'), pv = document.getElementById('preview');
    if (ap) ap.onclick = function () { applyPending((DB || API) && CANWRITE); };
    if (pv) pv.onclick = function () { applyPending(false); };
  }
  function applyPending(save) {
    if (!PENDING || !PENDING.length) return;
    REVIEW = '';
    var merged = makeSnap(PENDING), label = labelFor({ sources: srcOf(E.unpack(merged.raw)) });
    var files = PENDING.map(function (s) { return s.tpl.name; }).filter(function (x, i, a) { return a.indexOf(x) === i; });
    if (!save) { setS(merged, { label: label + ' (preview, not saved)', seed: false, id: null }); toast('Applied for you only. Reload to go back to the saved data.'); location.hash = '#home'; return; }
    if (API) {
      var btn1 = document.getElementById('apply'); if (btn1) { btn1.disabled = true; btn1.textContent = 'Saving…'; }
      gz(JSON.stringify(merged)).then(function (body) {
        var meta = btoa(unescape(encodeURIComponent(JSON.stringify({ label: label, files: files }))));
        return call('snapshot', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'x-meta': meta }, body: body });
      }).then(function (r) { if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error('server ' + r.status + ' ' + (j.error || '') + (j.detail ? ': ' + j.detail : '')); }); return r.json(); })
        .then(function (j) { INDEX = j.index; setS(merged, { label: label, seed: false, id: j.id, savedAt: new Date().toISOString() }); toast('Saved. Everyone now sees this data.'); location.hash = '#home'; })
        .catch(function (e) { if (btn1) { btn1.disabled = false; btn1.textContent = 'Save as current data for everyone'; } if (String(e && e.message) !== 'signed_out') { toast('Could not save. The data was not changed.', 8000); var rv = document.getElementById('review'); if (rv) rv.insertAdjacentHTML('afterbegin', '<div class="banner warn">Saving failed: <b>' + esc(String(e && e.message || 'error')) + '</b>. Please send this line to Claude.</div>'); } });
      return;
    }
    var id = 's' + Date.now(), savedAt = new Date().toISOString(), json = JSON.stringify(merged);
    if (json.length > 5000000) { toast('This upload is too large to save in one record. Please tell Claude so the store can be split.', 8000); return; }
    var btn = document.getElementById('apply'); if (btn) { btn.disabled = true; btn.textContent = 'Saving…'; }
    var pk;
    dbPack(json).then(function (p) { pk = p; return DB.doc('snapshots/' + id).set({ label: label, savedAt: savedAt, enc: p.enc, n: p.parts.length }); })
      .then(function () { return pk.parts.reduce(function (pr, part, i) { return pr.then(function () { return DB.doc('snapshots/' + id + '/parts/p' + i).set({ d: part }); }); }, Promise.resolve()); })
      .then(function () { return DB.doc('snapmeta/' + id).set({ label: label, savedAt: savedAt, files: files }); })
      .then(function () { return DB.doc('state/current').set({ id: id, savedAt: savedAt }); })
      .then(function () { setS(merged, { label: label, seed: false, id: id, savedAt: savedAt }); toast('Saved. Everyone now sees this data.'); location.hash = '#home'; })
      .catch(function (e) { if (btn) { btn.disabled = false; btn.textContent = 'Save as current data for everyone'; } var why = (e && (e.code || e.message)) || 'error'; toast('Could not save (' + why + '). The data was not changed.', 10000); var rv = document.getElementById('review'); if (rv) rv.insertAdjacentHTML('afterbegin', '<div class="banner warn">Saving failed: <b>' + esc(String(why)) + '</b>' + (e && e.message && e.code ? ' – ' + esc(e.message) : '') + '. Please send this line to Claude.</div>'); });
  }
  function useSnapshot(id) {
    if (API) { call('use', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: id }) }).then(function (r) { return r.json(); }).then(function (j) { INDEX = j.index || INDEX; return serverLoad(id); }).then(function () { toast('Switched to the selected upload.'); }).catch(function () { toast('Could not switch just now.'); }); return; }
    DB.doc('snapshots/' + id).get().then(function (sn) {
      if (!sn.exists) { toast('That upload is no longer stored.'); return; }
      var d = sn.data(); return dbRead(id, d).then(function (s2) { return DB.doc('state/current').set({ id: id, savedAt: new Date().toISOString() }).then(function () { return s2; }); }).then(function (s2) { setS(s2, { label: d.label, seed: false, id: id, savedAt: d.savedAt }); toast('Switched to: ' + d.label); });
    }).catch(function () { toast('Could not switch just now.'); });
  }

  // ---------------- templates ----------------
  function pagesFor(t) { var out = []; PAGES.forEach(function (p) { if (!p.tool && p.hc && t.heads.indexOf(p.hc) >= 0) out.push(p.t); }); return out; }
  function sheetFor(t) {
    var hdr = t.cols.map(function (c) { return c[0]; });
    var ex = t.cols.map(function (c) { var v = c[3]; if (v === '' || v == null) return ''; return c[1] === 'n' ? +v : v; });
    var today = new Date(), dd = ('0' + today.getDate()).slice(-2) + '/' + ('0' + (today.getMonth() + 1)).slice(-2) + '/' + today.getFullYear();
    var fy = today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;
    var aoa = [['Autocracy Machinery Pvt Ltd'], [t.name], [], ['[Current Financial Year 01/04/' + fy + ' to ' + dd + ']'], [], hdr, ex];
    var ws = XLSX.utils.aoa_to_sheet(aoa); ws['!cols'] = hdr.map(function (h) { return { wch: Math.max(12, Math.min(34, h.length + 3)) }; });
    return ws;
  }
  function guideFor(ts) {
    var aoa = [['How to fill these templates'], [],
      ['1. Keep the six top rows and the heading row exactly as they are. The page recognises each sheet by its headings.'],
      ['2. Replace the example row (row 7) with your data: one row per record. Do not add a total row.'],
      ['3. Dates as DD/MM/YYYY. Amounts in rupees as plain numbers, no commas or ₹. Leave a cell blank when there is no value.'],
      ['4. Change the period line (row 4) to the dates your data covers.'],
      ['5. Upload the file on the Upload & data health page. You can upload one template or several at once.'], [],
      ['Template', 'Column', 'Required', 'Type', 'Example', 'Notes']];
    ts.forEach(function (t) { t.cols.forEach(function (c) { aoa.push([t.name, c[0], c[2] ? 'Yes' : 'Optional', { n: 'Number', t: 'Text', d: 'Date DD/MM/YYYY' }[c[1]], c[3] || '', c[4] || '']); }); });
    var ws = XLSX.utils.aoa_to_sheet(aoa); ws['!cols'] = [{ wch: 36 }, { wch: 34 }, { wch: 10 }, { wch: 16 }, { wch: 30 }, { wch: 60 }]; return ws;
  }
  function saveBook(ts, filename) {
    if (!DL && !API) { toast('Downloads are not available in this view. Open the page on claude.ai to download templates.', 7000); return; }
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, guideFor(ts), 'How to fill');
    ts.forEach(function (t) { XLSX.utils.book_append_sheet(wb, sheetFor(t), t.file.replace(/_/g, ' ').slice(0, 31)); });
    var out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    if (API) { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })); a.download = filename; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000); toast('Template downloaded: ' + filename); return; }
    DL.save({ filename: filename, data: new Uint8Array(out) }).then(function () { toast('Template saved: ' + filename); }).catch(function (e) { if (e && e.code !== 'declined') toast('Download failed (' + (e.code || 'error') + ').'); });
  }
  function renderTemplates(v) {
    var F = E.TEMPLATES.filter(function (t) { return t.kind === 'focus'; }), X = E.TEMPLATES.filter(function (t) { return t.kind === 'extra'; });
    var card = function (t) {
      var req = t.cols.filter(function (c) { return c[2]; }).map(function (c) { return c[0]; }), opt = t.cols.filter(function (c) { return !c[2]; }).map(function (c) { return c[0]; });
      return '<div class="card tplc"><h3>' + esc(t.name) + '<span class="kind ' + (t.kind === 'focus' ? 'k-focus' : 'k-extra') + '">' + (t.kind === 'focus' ? 'FOCUS export' : 'Additional data') + '</span></h3>' +
        '<div class="meta">Feeds ' + esc(pagesFor(t).join(', ') || '—') + ' · ' + t.cols.length + ' columns, ' + req.length + ' required · ' + (S && S.have && S.have[t.id] ? '<span class="st-ok">loaded</span>' : '<span class="' + (t.kind === 'focus' ? 'st-bad' : 'muted') + '">not loaded</span>') + '</div>' +
        '<div class="cols"><b>Required:</b> ' + esc(req.join(' · ')) + (opt.length ? '<br><b>Optional:</b> ' + esc(opt.join(' · ')) : '') + '</div>' +
        '<button class="btn" data-tpl="' + t.id + '">Download template (.xlsx)</button></div>';
    };
    v.innerHTML = '<h2 class="sec">Templates</h2><p class="lead">The FOCUS exports are the main entry: their templates use exactly the same layout and column headings, so a team member can fill one by hand or paste FOCUS data into it. Every template carries a filled example row and a “How to fill” sheet listing each column, whether it is required, and its format.</p>' +
      '<div class="row" style="margin-bottom:14px"><button class="btn y" id="allF">Download all ' + F.length + ' FOCUS formats in one workbook</button>' + (X.length ? '<button class="btn o" id="allX">Download the ' + X.length + ' additional-data templates</button>' : '') + (DL || API ? '' : '<span class="muted">Downloads work when the page is opened on claude.ai.</span>') + '</div>' +
      '<h2 class="sec" style="font-size:21px">FOCUS export formats</h2><div class="grid g2">' + F.map(card).join('') + '</div>' +
      (X.length ? '<h2 class="sec" style="font-size:21px;margin-top:20px">Additional data for the panels marked “Needs data”</h2><p class="lead">FOCUS does not export these yet, or exports them in a form the MIS cannot read. Each one switches on specific panels (listed on its card). Fill them from FOCUS screens, the QC register, accounts or stores, and upload them with the FOCUS files or on their own.</p><div class="grid g2">' + X.map(card).join('') + '</div>' : '');
    v.querySelectorAll('[data-tpl]').forEach(function (b) { b.onclick = function () { var t = E.TEMPLATES.filter(function (x) { return x.id === b.getAttribute('data-tpl'); })[0]; saveBook([t], 'Template - ' + t.name.replace(/[–\/]/g, '-') + '.xlsx'); }; });
    v.querySelector('#allF').onclick = function () { saveBook(F, 'Purchase MIS - FOCUS export templates.xlsx'); };
    var ax = v.querySelector('#allX'); if (ax) ax.onclick = function () { saveBook(X, 'Purchase MIS - additional data templates.xlsx'); };
  }

  // ---------------- live page utilities ----------------
  if (window.PMLIVE) PMLIVE.init({ esc: esc, metrics: metrics, setTile: setTile, period: mainPeriod, key: function (x) { return String(x == null ? '' : x).toLowerCase().replace(/[^a-z0-9]/g, ''); } });

  // ---------------- start ----------------
  buildNav();
  window.addEventListener('hashchange', route);
  document.getElementById('goUpload').onclick = function () { location.hash = '#upload'; };
  route();
  var cl = window.claude;
  if (API) serverStart();
  else if (cl && cl.use) {
    cl.use('downloads').then(function (d) { DL = d; if ((location.hash || '') === '#templates') route(); });
    Promise.all([cl.use('db'), cl.use('user')]).then(function (r) {
      DB = r[0]; var u = r[1];
      var canP = u && u.canEdit ? Promise.resolve(u.canEdit()).catch(function () { return false; }) : Promise.resolve(false);
      return canP.then(function (c) { CANEDIT = !!c; CANWRITE = !!DB; return loadCurrent(); });
    }).catch(function () { loadSeed(); });
  } else loadSeed();
})();
