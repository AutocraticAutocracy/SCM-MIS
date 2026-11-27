// Autocracy Purchase MIS dashboard: the one server function.
// It checks the password, serves the report layouts, and reads and writes the shared data
// in a PRIVATE Vercel Blob store.
// Settings (Vercel > Project > Settings > Environment Variables):
//   TEAM_PASSWORD   lets people view the dashboard
//   ADMIN_PASSWORD  lets you upload the FOCUS exports (also views)
import { put, get, del } from '@vercel/blob';
import crypto from 'node:crypto';
import { BOARDS } from '../lib/boards.js';

const COOKIE = 'pm_session';
const DAYS = 30;
const INDEX = 'pm/index.json';
const snapPath = (id) => 'pm/snap/' + id + '.gz';

function secret() {
  return crypto.createHash('sha256').update('pm|' + (process.env.TEAM_PASSWORD || '') + '|' + (process.env.ADMIN_PASSWORD || '')).digest();
}
function sign(text) { return crypto.createHmac('sha256', secret()).update(text).digest('base64url'); }
function same(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest(), y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}
function readSession(req) {
  const raw = (req.headers.cookie || '').split(';').map((s) => s.trim()).find((s) => s.startsWith(COOKIE + '='));
  if (!raw) return null;
  const [role, exp, sig] = raw.slice(COOKIE.length + 1).split('.');
  if (!role || !exp || !sig || !same(sig, sign(role + '.' + exp))) return null;
  if (Date.now() > Number(exp) || (role !== 'admin' && role !== 'viewer')) return null;
  return { role };
}
function cookie(value, maxAge) { return COOKIE + '=' + value + '; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=' + maxAge; }
function send(res, status, body, headers) {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'no-store');
  Object.entries(headers || {}).forEach(([k, v]) => res.setHeader(k, v));
  if (Buffer.isBuffer(body)) { if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/octet-stream'); res.end(body); }
  else if (typeof body === 'string') { if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'text/plain; charset=utf-8'); res.end(body); }
  else { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(body)); }
}
async function rawBody(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body);
  if (req.body && typeof req.body === 'object') return Buffer.from(JSON.stringify(req.body));
  const chunks = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > 4 * 1024 * 1024) throw new Error('too_large'); chunks.push(c); }
  return Buffer.concat(chunks);
}
async function jsonBody(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  try { return JSON.parse((await rawBody(req)).toString('utf8') || '{}'); } catch (e) { return {}; }
}
async function readBlob(path) {
  try {
    const r = await get(path, { access: 'private', useCache: false });
    if (!r || !r.stream || (r.statusCode && r.statusCode >= 300)) return null;
    return Buffer.from(await new Response(r.stream).arrayBuffer());
  } catch (e) { if (/not.?found|404/i.test(String((e && (e.name + ' ' + e.message)) || e))) return null; throw e; }
}
async function readJson(path, fallback) { const b = await readBlob(path); if (!b) return fallback; try { return JSON.parse(b.toString('utf8')); } catch (e) { return fallback; } }
async function writeJson(path, obj) { await put(path, JSON.stringify(obj), { access: 'private', allowOverwrite: true, contentType: 'application/json' }); }
const cleanId = (s) => String(s || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 40);
const clean = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').slice(0, n);

export default async function handler(req, res) {
  try {
    const url = new URL(req.url, 'http://x'), op = url.searchParams.get('op') || '', method = req.method || 'GET';
    if (!process.env.TEAM_PASSWORD || !process.env.ADMIN_PASSWORD) return send(res, 503, { error: 'not_configured' });
    if (process.env.TEAM_PASSWORD === process.env.ADMIN_PASSWORD) return send(res, 503, { error: 'same_passwords' });

    if (op === 'login' && method === 'POST') {
      const { password } = await jsonBody(req);
      const role = same(password || '', process.env.ADMIN_PASSWORD) ? 'admin' : same(password || '', process.env.TEAM_PASSWORD) ? 'viewer' : null;
      if (!role) { await new Promise((r) => setTimeout(r, 700)); return send(res, 401, { error: 'wrong_password' }); }
      const exp = Date.now() + DAYS * 86400000, body = role + '.' + exp;
      return send(res, 200, { role }, { 'Set-Cookie': cookie(body + '.' + sign(body), DAYS * 86400) });
    }
    if (op === 'logout' && method === 'POST') return send(res, 200, { ok: true }, { 'Set-Cookie': cookie('x', 0) });

    const session = readSession(req);
    if (!session) return send(res, 401, { error: 'signed_out' });
    const admin = session.role === 'admin';

    if (op === 'session') return send(res, 200, { role: session.role });
    if (op === 'board' && method === 'GET') {
      const b = BOARDS[String(url.searchParams.get('id') || '')];
      return b ? send(res, 200, b, { 'Content-Type': 'text/html; charset=utf-8' }) : send(res, 404, { error: 'not_found' });
    }
    if (op === 'state' && method === 'GET') return send(res, 200, { role: session.role, index: await readJson(INDEX, { snapshots: [], current: null }) });
    if (op === 'snapshot' && method === 'GET') {
      const b = await readBlob(snapPath(cleanId(url.searchParams.get('id'))));
      return b ? send(res, 200, b, { 'Content-Type': 'application/octet-stream' }) : send(res, 404, { error: 'not_found' });
    }
    if (!admin) return send(res, 403, { error: 'admin_only' });

    if (op === 'diag' && method === 'GET') {
      const out = { storeToken: !!process.env.BLOB_READ_WRITE_TOKEN, write: false, read: false, detail: '' };
      try { await writeJson('pm/diag.json', { at: Date.now() }); out.write = true; const r = await readJson('pm/diag.json', null); out.read = !!(r && r.at); }
      catch (e) { out.detail = String((e && e.message) || e).slice(0, 300); }
      return send(res, 200, out);
    }

    if (op === 'snapshot' && method === 'POST') {
      const body = await rawBody(req);
      if (!body.length) return send(res, 400, { error: 'empty' });
      let meta = {}; try { meta = JSON.parse(Buffer.from(String(req.headers['x-meta'] || ''), 'base64').toString('utf8') || '{}'); } catch (e) { }
      const id = 's' + Date.now();
      await put(snapPath(id), body, { access: 'private', contentType: 'application/octet-stream' });
      const index = await readJson(INDEX, { snapshots: [], current: null });
      index.snapshots.unshift({ id, savedAt: new Date().toISOString(), label: clean(meta.label, 120), files: (Array.isArray(meta.files) ? meta.files : []).slice(0, 20).map((f) => clean(f, 80)), bytes: body.length });
      index.current = id;
      await writeJson(INDEX, index);
      return send(res, 200, { id, index });
    }
    if (op === 'use' && method === 'POST') {
      const { id } = await jsonBody(req), sid = cleanId(id);
      const index = await readJson(INDEX, { snapshots: [], current: null });
      if (!index.snapshots.some((s) => s.id === sid)) return send(res, 404, { error: 'not_found' });
      index.current = sid; await writeJson(INDEX, index);
      return send(res, 200, { index });
    }
    if (op === 'remove' && method === 'POST') {
      const { id } = await jsonBody(req), sid = cleanId(id);
      const index = await readJson(INDEX, { snapshots: [], current: null });
      if (sid === index.current) return send(res, 400, { error: 'current' });
      index.snapshots = index.snapshots.filter((s) => s.id !== sid);
      await writeJson(INDEX, index);
      try { await del(snapPath(sid)); } catch (e) { }
      return send(res, 200, { index });
    }
    return send(res, 404, { error: 'unknown' });
  } catch (e) {
    const msg = String((e && e.message) || e);
    return send(res, msg === 'too_large' ? 413 : 500, { error: msg === 'too_large' ? 'too_large' : 'server_error', detail: msg.slice(0, 300) });
  }
}
