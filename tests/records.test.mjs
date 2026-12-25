import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { app } from '../server/app.mjs';
import { CALCULATORS, startUnits, startValues } from '../src/data/calculators.js';
import { canSend, contact, describe, faults, pack, unpack } from '../src/data/send.js';

const SITE = 'https://site.test', PASSWORD = 'a long test password';
let clock = Date.parse('2026-12-25T10:00:00Z'), rows = [], broken = false, logs = [];
const boom = () => { if (broken) throw new Error('secret detail 0300'); };
const store = {
  ping: async () => boom(), count: async () => { boom(); return rows.length; },
  add: async (r) => { boom(); if (!rows.some((x) => x.key === r.key)) rows.unshift({ id: (rows.length + 1).toString(16).padStart(24, '0'), ...r }); },
  list: async (b, n) => { boom(); const from = b ? rows.findIndex((r) => r.id === b) + 1 : 0; return { rows: rows.slice(from, from + n), more: rows.length > from + n }; },
  reply: async (id, v) => { const r = rows.find((x) => x.id === id); if (r) r.replied = v; return Boolean(r); },
  remove: async (id) => { const n = rows.length; rows = rows.filter((x) => x.id !== id); return rows.length < n; },
};
let server, base, bare, bareBase;
before(async () => {
  const up = (o) => new Promise((go) => { const s = app({ store, site: SITE, now: () => clock, log: (x) => logs.push(x), ...o }).listen(0, '127.0.0.1', () => go(s)); });
  server = await up({ password: PASSWORD }); base = `http://127.0.0.1:${server.address().port}`;
  bare = await up({ password: 'short' }); bareBase = `http://127.0.0.1:${bare.address().port}`;
});
after(() => { server.close(); bare.close(); server.closeAllConnections(); bare.closeAllConnections(); });
let ip = 0;
beforeEach(() => { rows = []; broken = false; logs = []; ip += 1; clock += 48 * 3600e3; });

const call = (path, { method = 'GET', body, origin, cookie, type = 'application/json', from = `10.0.0.${ip}`, at = base } = {}) => fetch(at + path, { method, redirect: 'manual', headers: { ...(body !== undefined && { 'content-type': type }), ...(origin && { origin }), ...(cookie && { cookie }), 'cf-connecting-ip': from }, body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body) });
let n = 0;
const good = (over = {}) => ({ calculator: 'bmi', ...pack('bmi', { ...startValues(), height: 165, weight: 70 }, startUnits()), key: `key-key-key-key-${n += 1}`, name: ' Ayesha  Khan ', contact: '@Ayesha.K', agree: true, website: '', ...over });
const send = (over, o) => call('/results', { method: 'POST', origin: SITE, body: good(over), ...o });
const enter = async () => (await call('/api/login', { method: 'POST', origin: base, body: { password: PASSWORD } })).headers.get('set-cookie').split(';')[0];

test('every calculator can be described, packed and read back the same', () => {
  for (const c of CALCULATORS) {
    const v = startValues(), u = { ...startUnits(), weight: 'lb', height: 'cm' };
    assert.equal(canSend(c.slug), c.slug !== 'units');
    const back = unpack(c.slug, JSON.parse(JSON.stringify(pack(c.slug, v, u))));
    assert.deepEqual(describe(c.slug, back.values, back.units), describe(c.slug, v, u), c.slug);
    assert.ok(describe(c.slug, v, u).inputs.every(([a, b]) => a && b && !/undefined|NaN/.test(b)), c.slug);
  }
  assert.equal(canSend('__proto__'), false);
});

test('ways to reach someone', () => {
  assert.deepEqual(contact('@Ayesha.K'), { kind: 'instagram', value: 'ayesha.k' });
  assert.deepEqual(contact('https://www.instagram.com/ayesha.k/?hl=en'), { kind: 'instagram', value: 'ayesha.k' });
  assert.deepEqual(contact('0300 123-4567'), { kind: 'phone', value: '03001234567' });
  assert.deepEqual(contact('+92 300 1234567'), { kind: 'phone', value: '+923001234567' });
  for (const bad of ['', '12345', '@', 'two words', 'javascript:alert(1)', '<b>', null, {}]) assert.equal(contact(bad), null, String(bad));
  assert.deepEqual(Object.keys(faults({ name: 'A', contact: '1', agree: 'yes' })), ['name', 'contact', 'agree']);
});

test('a result is kept in words worked out by the server', async () => {
  const r = await send({ result: { value: 'FAKE' }, extra: 'x' });
  assert.equal(r.status, 201); assert.equal(r.headers.get('access-control-allow-origin'), SITE);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].name, 'Ayesha Khan'); assert.equal(rows[0].result.value, '25.7'); assert.equal(rows[0].replied, false);
  assert.match(rows[0].agreed, /I agree/); assert.doesNotMatch(JSON.stringify(rows[0]), /FAKE|"extra"|10\.0\.0/);
});

test('the same send twice is kept once', async () => {
  const body = good();
  for (let i = 0; i < 2; i += 1) assert.equal((await call('/results', { method: 'POST', origin: SITE, body })).status, 201);
  assert.equal(rows.length, 1);
});

test('bad, unagreed, foreign and robot sends are not kept', async () => {
  assert.equal((await send({ agree: false })).status, 422);
  assert.equal((await send({ agree: 'true' })).status, 422);
  assert.equal((await send({ name: '' })).status, 422);
  assert.equal((await send({ calculator: 'units' })).status, 400);
  assert.equal((await send({ calculator: 'nope' })).status, 400);
  assert.equal((await send({ key: { $gt: '' } })).status, 400);
  assert.equal((await send({ values: { height: 165, weight: 9999 } })).status, 422);
  assert.equal((await send({ values: { height: { $gt: 1 }, weight: 70 } })).status, 422);
  assert.equal((await send({ values: null })).status, 422);
  assert.equal((await send({}, { origin: 'https://evil.test' })).status, 403);
  assert.equal((await send({}, { origin: undefined })).status, 403);
  assert.equal((await send({}, { type: 'text/plain' })).status, 415);
  assert.equal((await send({}, { body: '{' })).status, 400);
  assert.equal((await send({}, { body: '[]' })).status, 400);
  assert.equal((await send({ name: 'x'.repeat(9000) })).status, 413);
  assert.equal((await send({ website: 'http://spam' })).status, 200);
  assert.equal(rows.length, 0);
});

test('one visitor cannot flood the list', async () => {
  for (let i = 0; i < 20; i += 1) assert.equal((await send()).status, 201);
  assert.equal((await send()).status, 429);
  assert.equal((await send({}, { from: '10.9.9.9' })).status, 201);
  clock += 3601e3;
  assert.equal((await send()).status, 201);
});

test('results open only with the password', async () => {
  await send();
  for (const [path, method] of [['/api/results', 'GET'], [`/api/results/${rows[0].id}`, 'DELETE'], [`/api/results/${rows[0].id}`, 'PATCH']]) assert.equal((await call(path, { method, origin: base })).status, 401);
  assert.equal((await call('/api/login', { method: 'POST', origin: base, body: { password: 'wrong password!!' } })).status, 401);
  assert.equal((await call('/api/login', { method: 'POST', origin: base, body: { password: { $ne: 1 } } })).status, 401);
  assert.equal((await call('/api/login', { method: 'POST', origin: SITE, body: { password: PASSWORD } })).status, 403);
  const r = await call('/api/login', { method: 'POST', origin: base, body: { password: PASSWORD } });
  assert.match(r.headers.get('set-cookie'), /^__Host-maira=.*Path=\/;.*HttpOnly; Secure; SameSite=Strict$/);
  const cookie = await enter(), list = await (await call('/api/results', { cookie })).json();
  assert.equal(list.rows[0].name, 'Ayesha Khan');
  const [, until, mac] = /=(\d+)\.(.+)/.exec(cookie);
  assert.equal((await call('/api/results', { cookie: `__Host-maira=${Number(until) + 1}.${mac}` })).status, 401);
  clock += 13 * 3600e3;
  assert.equal((await call('/api/results', { cookie })).status, 401);
});

test('guessing the password is stopped', async () => {
  for (let i = 0; i < 6; i += 1) assert.equal((await call('/api/login', { method: 'POST', origin: base, body: { password: `guess number ${i}` } })).status, 401);
  assert.equal((await call('/api/login', { method: 'POST', origin: base, body: { password: PASSWORD } })).status, 429);
  clock += 901e3;
  assert.equal((await call('/api/login', { method: 'POST', origin: base, body: { password: PASSWORD } })).status, 200);
});

test('Maira can mark and delete, but only from her own page', async () => {
  await send(); const cookie = await enter(), id = rows[0].id, path = `/api/results/${id}`;
  assert.equal((await call(path, { method: 'DELETE', cookie, origin: SITE })).status, 403);
  assert.equal((await call(path, { method: 'PATCH', cookie, origin: base, body: { replied: true } })).status, 200); assert.equal(rows[0].replied, true);
  assert.equal((await call(path, { method: 'PATCH', cookie, origin: base, body: { replied: 'x' } })).status, 400);
  assert.equal((await call(path, { method: 'DELETE', cookie, origin: base })).status, 200); assert.equal(rows.length, 0);
  assert.equal((await call(path, { method: 'DELETE', cookie, origin: base })).status, 404);
  assert.equal((await call('/api/results?before=x', { cookie })).status, 400);
});

test('with no password or no database, nothing opens and nothing leaks', async () => {
  assert.equal((await call('/api/login', { method: 'POST', origin: bareBase, body: { password: 'short' }, at: bareBase })).status, 503);
  assert.deepEqual(await (await call('/health', { at: bareBase })).json(), { ready: false });
  assert.deepEqual(await (await call('/health')).json(), { ready: true });
  broken = true;
  assert.deepEqual(await (await call('/health')).json(), { ready: false });
  const r = await send(); assert.equal(r.status, 503); assert.equal(r.headers.get('access-control-allow-origin'), SITE);
  assert.doesNotMatch(await r.text() + logs.join(), /secret|0300|Ayesha/); assert.equal(logs.length, 1);
});

test('the private page is locked down', async () => {
  const r = await call('/'); assert.equal(r.status, 200);
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/); assert.equal(r.headers.get('cache-control'), 'no-store'); assert.match(r.headers.get('x-robots-tag'), /noindex/);
  assert.doesNotMatch(await r.text(), /\sstyle=|\son\w+=|<script>/);
  for (const f of ['/page.js', '/page.css', '/mark.svg', '/mukta-400.woff2']) assert.equal((await call(f)).status, 200, f);
  for (const f of ['/app.mjs', '/../package.json', '/constructor', '/.env']) assert.equal((await call(f)).status, 404, f);
  const pre = await call('/results', { method: 'OPTIONS', origin: SITE }); assert.equal(pre.status, 204); assert.equal(pre.headers.get('access-control-allow-origin'), SITE);
  assert.equal((await call('/results', { method: 'OPTIONS', origin: 'https://evil.test' })).headers.get('access-control-allow-origin'), null);
});
