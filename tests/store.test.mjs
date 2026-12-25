// Runs against a real MongoDB when TEST_MONGODB_URI is set, as it is on GitHub.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const uri = process.env.TEST_MONGODB_URI;
test('the database keeps, pages, marks and deletes', { skip: !uri && 'TEST_MONGODB_URI is not set' }, async () => {
  const { mongoStore } = await import('../server/store.mjs');
  const { MongoClient } = await import(new URL('../server/node_modules/mongodb/lib/index.js', import.meta.url));
  const name = `nutriverse_test_${process.pid}_${Date.now()}`, store = mongoStore(uri, name), raw = await new MongoClient(uri).connect();
  try {
    await store.ping();
    for (let i = 0; i < 5; i += 1) await store.add({ key: `k${i}`, at: new Date(), name: `n${i}`, replied: false });
    await store.add({ key: 'k4', at: new Date(), name: 'again', replied: false });
    assert.equal(await store.count(), 5);
    const one = await store.list(null, 3); assert.deepEqual(one.rows.map((r) => r.name), ['n4', 'n3', 'n2']); assert.equal(one.more, true); assert.ok(!('key' in one.rows[0]) && !('_id' in one.rows[0]));
    const two = await store.list(one.rows.at(-1).id, 3); assert.deepEqual(two.rows.map((r) => r.name), ['n1', 'n0']); assert.equal(two.more, false);
    assert.equal(await store.reply(one.rows[0].id, true), true); assert.equal((await store.list(null, 1)).rows[0].replied, true);
    assert.equal(await store.remove(one.rows[0].id), true); assert.equal(await store.remove(one.rows[0].id), false);
    const ix = await raw.db(name).collection('results').indexes(); assert.equal(ix.find((x) => x.key.at).expireAfterSeconds, 31536000); assert.ok(ix.find((x) => x.key.key).unique);
  } finally { await raw.db(name).dropDatabase(); await raw.close(); await store.close(); }
});
