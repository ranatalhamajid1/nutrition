import { app } from './app.mjs';
import { mongoStore } from './store.mjs';

const { MONGODB_URI, MAIRA_PASSWORD, SITE_ORIGIN = 'https://nutriverse-maira.onrender.com', PORT = 4322 } = process.env;
const away = async () => { throw new Error('no database'); };
let store = { ping: away, count: away, add: away, list: away, reply: away, remove: away };
// A wrong address must not print itself, because it holds a password.
if (MONGODB_URI) try { store = mongoStore(MONGODB_URI.trim()); } catch { console.error('MONGODB_URI is not a database address.'); } else console.error('MONGODB_URI is not set.');
if (!MAIRA_PASSWORD || MAIRA_PASSWORD.length < 12) console.error('MAIRA_PASSWORD is not set, or is shorter than 12 characters.');
store.ping().then(() => console.log('Database reached.'), (e) => console.error(`Database not reached: ${e.name}`));
app({ store, password: MAIRA_PASSWORD, site: SITE_ORIGIN }).listen(PORT, '0.0.0.0', () => console.log(`Listening on ${PORT}`));
