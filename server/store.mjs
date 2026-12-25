import { MongoClient, ObjectId } from 'mongodb';
import { KEEP_DAYS } from '../src/data/send.js';

const out = ({ _id, key, ...r }) => ({ id: String(_id), ...r });

// Connects on first use and tries again later if the database was away.
export function mongoStore(uri, name = 'nutriverse') {
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 });
  let ready;
  const table = () => (ready ||= (async () => {
    await client.connect();
    const t = client.db(name).collection('results');
    await t.createIndex({ at: 1 }, { expireAfterSeconds: KEEP_DAYS * 86400 });
    await t.createIndex({ key: 1 }, { unique: true });
    return t;
  })().catch((e) => { ready = undefined; throw e; }));
  return {
    async ping() { await (await table()).estimatedDocumentCount(); },
    async count() { return (await table()).estimatedDocumentCount(); },
    // The same send arriving twice is kept once.
    async add(record) { await (await table()).updateOne({ key: record.key }, { $setOnInsert: record }, { upsert: true }); },
    async list(before, size) {
      const where = before ? { _id: { $lt: new ObjectId(before) } } : {};
      const rows = await (await table()).find(where).sort({ _id: -1 }).limit(size + 1).toArray();
      return { rows: rows.slice(0, size).map(out), more: rows.length > size };
    },
    async reply(id, replied) { return (await (await table()).updateOne({ _id: new ObjectId(id) }, { $set: { replied } })).matchedCount === 1; },
    async remove(id) { return (await (await table()).deleteOne({ _id: new ObjectId(id) })).deletedCount === 1; },
    close: () => client.close(),
  };
}
