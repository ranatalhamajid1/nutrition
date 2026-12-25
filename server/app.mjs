import { createServer } from 'node:http';
import { createHmac, randomBytes, scrypt, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { promisify } from 'node:util';
import { CONSENT, canSend, cleanName, contact, describe, faults, unpack } from '../src/data/send.js';

const slow = promisify(scrypt);
const HOUR = 3600e3, SESSION = 12 * HOUR, BODY = 8 * 1024, MOST = 20000, PAGE = 30;
const file = (path, type) => ({ body: readFileSync(new URL(path, import.meta.url)), type });
const FILES = {
  '/': file('./page/index.html', 'text/html; charset=utf-8'),
  '/page.js': file('./page/page.js', 'text/javascript; charset=utf-8'),
  '/page.css': file('./page/page.css', 'text/css; charset=utf-8'),
  '/mark.svg': file('../src/img/mark.svg', 'image/svg+xml'),
  ...Object.fromEntries([400, 700].map((w) => [`/mukta-${w}.woff2`, file(`../src/fonts/mukta-latin-${w}-normal.woff2`, 'font/woff2')])),
};
const HEADERS = {
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer', 'x-robots-tag': 'noindex, nofollow', 'cache-control': 'no-store',
  'strict-transport-security': 'max-age=31536000', 'cross-origin-opener-policy': 'same-origin',
};

// So many tries for each visitor in a stretch of time.
function limiter(most, span, now) {
  const seen = new Map();
  const fresh = (id) => { const x = seen.get(id); if (x && now() < x.until) return x; seen.delete(id); return null; };
  return {
    full: (id) => (fresh(id)?.n || 0) >= most,
    add(id) {
      const x = fresh(id);
      if (x) { x.n += 1; return; }
      if (seen.size > 5000) for (const k of [...seen.keys()]) fresh(k);
      if (seen.size > 5000) seen.delete(seen.keys().next().value);
      seen.set(id, { n: 1, until: now() + span });
    },
    clear: (id) => seen.delete(id),
  };
}

export function app({ store, password = '', site, now = Date.now, log = console.error }) {
  const open = password.length >= 12;
  const salt = 'nutriverse-records';
  const secret = scryptSync(open ? password : randomBytes(32), salt, 32);
  const sign = (text) => createHmac('sha256', secret).update(`session.${text}`).digest('base64url');
  const sends = limiter(20, HOUR, now), everyone = limiter(400, 24 * HOUR, now), logins = limiter(6, HOUR / 4, now);

  const signedIn = (req) => {
    const m = /(?:^|;\s*)__Host-maira=(\d{13})\.([\w-]{43})(?:;|$)/.exec(req.headers.cookie || '');
    return Boolean(open && m && Number(m[1]) > now() && timingSafeEqual(Buffer.from(m[2]), Buffer.from(sign(m[1]))));
  };
  const cookie = (value, age) => `__Host-maira=${value}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;
  // Cloudflare sits in front of Render and sets this header itself.
  const who = (req) => req.headers['cf-connecting-ip'] || req.socket.remoteAddress || '';

  async function read(req) {
    if (!/^application\/json\b/.test(req.headers['content-type'] || '')) throw Object.assign(new Error('not json'), { status: 415 });
    let size = 0; const parts = [];
    for await (const part of req) { size += part.length; if (size > BODY) throw Object.assign(new Error('too big'), { status: 413 }); parts.push(part); }
    let data;
    try { data = JSON.parse(Buffer.concat(parts).toString('utf8')); } catch { /* handled below */ }
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Object.assign(new Error('bad json'), { status: 400 });
    return data;
  }

  async function take(req) { // a visitor sends a result
    const id = who(req);
    if (sends.full(id) || everyone.full('all')) return [429, { error: 'Too many results were sent just now. Please try again in an hour.' }];
    const d = await read(req);
    if (d.website) return [200, { ok: true }]; // only robots fill the hidden box
    if (typeof d.key !== 'string' || !/^[\w-]{16,64}$/.test(d.key) || typeof d.calculator !== 'string' || !canSend(d.calculator)) return [400, { error: 'Something is missing. Please reload the page and try again.' }];
    const wrong = faults(d);
    if (Object.keys(wrong).length) return [422, { error: Object.values(wrong)[0], fields: wrong }];
    const given = unpack(d.calculator, d), told = given && describe(d.calculator, given.values, given.units);
    if (!told) return [422, { error: 'Those numbers do not fit this calculator. Please check them and try again.' }];
    sends.add(id); everyone.add('all');
    if (await store.count() >= MOST) return [503, { error: 'The list is full. Please message Maira on Instagram.' }];
    await store.add({ key: d.key, at: new Date(now()), name: cleanName(d.name), contact: contact(d.contact), calculator: told.name, slug: told.slug, inputs: told.inputs, result: told.result, agreed: CONSENT, replied: false });
    return [201, { ok: true }];
  }

  async function login(req) {
    if (!open) return [503, { error: 'No password has been set for this page yet.' }];
    const id = who(req);
    if (logins.full(id)) return [429, { error: 'Too many tries. Please wait 15 minutes.' }];
    const { password: given } = await read(req);
    logins.add(id);
    if (typeof given !== 'string' || !timingSafeEqual(await slow(given, salt, 32), secret)) return [401, { error: 'That password is not right.' }];
    logins.clear(id);
    const until = String(now() + SESSION);
    return [200, { ok: true }, { 'set-cookie': cookie(`${until}.${sign(until)}`, SESSION / 1000) }];
  }

  async function handle(req) {
    const url = new URL(req.url, 'http://x'), path = url.pathname, how = req.method, from = req.headers.origin;
    if (path === '/health' || path === '/results') {
      const cors = from === site ? { 'access-control-allow-origin': site, vary: 'Origin' } : { vary: 'Origin' };
      if (how === 'OPTIONS') return [204, null, { ...cors, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' }];
      if (path === '/health' && (how === 'GET' || how === 'HEAD')) {
        const ready = open && await store.ping().then(() => true, () => false);
        return [200, { ready }, cors];
      }
      if (path === '/results' && how === 'POST') {
        if (from !== site) return [403, { error: 'Not allowed from here.' }, cors];
        const [status, body] = await take(req).catch((e) => { if (e.status) return [e.status, { error: 'That could not be read. Please reload the page and try again.' }]; throw e; });
        return [status, body, cors];
      }
      return [405, { error: 'Not allowed.' }, cors];
    }
    if (path.startsWith('/api/')) {
      // Changes only come from this page itself.
      if (how !== 'GET' && from !== `https://${req.headers.host}` && from !== `http://${req.headers.host}`) return [403, { error: 'Not allowed from here.' }];
      if (path === '/api/login' && how === 'POST') return login(req);
      if (path === '/api/logout' && how === 'POST') return [200, { ok: true }, { 'set-cookie': cookie('', 0) }];
      if (!signedIn(req)) return [401, { error: 'Please sign in.' }];
      if (path === '/api/results' && how === 'GET') {
        const before = url.searchParams.get('before');
        if (before && !/^[0-9a-f]{24}$/.test(before)) return [400, { error: 'Bad page.' }];
        return [200, await store.list(before, PAGE)];
      }
      const one = /^\/api\/results\/([0-9a-f]{24})$/.exec(path);
      if (one && how === 'DELETE') return await store.remove(one[1]) ? [200, { ok: true }] : [404, { error: 'That result is already gone.' }];
      if (one && how === 'PATCH') { const { replied } = await read(req); if (typeof replied !== 'boolean') return [400, { error: 'Bad request.' }]; return await store.reply(one[1], replied) ? [200, { ok: true }] : [404, { error: 'That result is already gone.' }]; }
      return [404, { error: 'Nothing here.' }];
    }
    if (path === '/robots.txt') return [200, 'User-agent: *\nDisallow: /\n', { 'content-type': 'text/plain' }];
    if (Object.hasOwn(FILES, path) && (how === 'GET' || how === 'HEAD')) return [200, FILES[path].body, { 'content-type': FILES[path].type }];
    return [404, 'Nothing here.', { 'content-type': 'text/plain' }];
  }

  const server = createServer(async (req, res) => {
    let status, body, extra = {};
    try { [status, body, extra = {}] = await handle(req); } catch (e) {
      // Never log what a visitor sent.
      if (!e.status) log(`${req.method} ${String(req.url).split('?')[0]} failed: ${e.name} ${e.code || ''}`);
      status = e.status || 503; body = { error: 'The records are not reachable right now. Please try again in a minute.' };
      if (req.headers.origin === site) extra = { 'access-control-allow-origin': site, vary: 'Origin' };
    }
    const raw = typeof body === 'string' || Buffer.isBuffer(body);
    res.writeHead(status, { ...HEADERS, ...(body === null || raw ? {} : { 'content-type': 'application/json; charset=utf-8' }), ...(req.complete ? {} : { connection: 'close' }), ...extra });
    res.end(body === null || req.method === 'HEAD' ? undefined : raw ? body : JSON.stringify(body));
  });
  server.requestTimeout = 20000; server.headersTimeout = 10000;
  return server;
}
