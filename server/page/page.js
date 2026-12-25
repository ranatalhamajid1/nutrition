const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const make = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (k === 'text') el.textContent = v; else if (v === true) el.setAttribute(k, ''); else if (v !== false && v != null) el.setAttribute(k, v);
  el.append(...kids.filter(Boolean));
  return el;
};
let last = null, only = 'all';

async function ask(path, method = 'GET', body) {
  let r;
  try { r = await fetch(path, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body && JSON.stringify(body) }); } catch { throw new Error('No connection. Check your internet and try again.'); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'Something went wrong. Please try again.'), { status: r.status });
  return d;
}

const day = (d) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
const when = (iso) => {
  const d = new Date(iso), time = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Karachi', hour: 'numeric', minute: '2-digit' }).format(d);
  return `${day(d) === day(new Date()) ? 'Today' : day(d)}, ${time}`;
};

function row(r) {
  const insta = r.contact.kind === 'instagram';
  const error = make('p', { class: 'error', role: 'alert' });
  const reach = make('a', insta ? { class: 'go', href: `https://ig.me/m/${encodeURIComponent(r.contact.value)}`, target: '_blank', rel: 'noopener noreferrer', text: `Message @${r.contact.value}` } : { class: 'go', href: `tel:${r.contact.value}`, text: `Call ${r.contact.value}` });
  const done = make('button', { type: 'button' }), kill = make('button', { type: 'button', class: 'plain', text: 'Delete' });
  const state = make('span', { class: 'state' });
  const el = make('details', { 'data-id': r.id },
    make('summary', {}, make('span', { class: 'who' }, make('strong', { text: r.name }), make('span', { text: when(r.at) })), make('span', { class: 'what' }, make('span', { text: r.calculator }), make('strong', { text: r.result.value || r.result.title })), state),
    make('div', { class: 'body' },
      r.result.urgent && make('p', { class: 'urgent', text: 'This result needs quick attention.' }),
      make('p', { class: 'said', text: r.result.say }),
      make('div', { class: 'pair' },
        make('table', {}, make('caption', { text: 'What they typed' }), make('tbody', {}, ...r.inputs.map(([k, v]) => make('tr', {}, make('th', { scope: 'row', text: k }), make('td', { text: v }))))),
        r.result.rows.length && make('table', {}, make('caption', { text: 'What the calculator showed' }), make('tbody', {}, ...r.result.rows.map(([k, ...v]) => make('tr', {}, make('th', { scope: 'row', text: k }), make('td', { text: v.join('. ') })))))),
      make('p', { class: 'acts' }, reach, done, kill), error));
  const paint = () => { el.dataset.replied = r.replied; state.textContent = r.replied ? 'Replied' : 'New'; done.textContent = r.replied ? 'Mark as not replied' : 'Mark as replied'; };
  const run = async (button, job) => { button.disabled = true; error.textContent = ''; try { await job(); } catch (e) { if (e.status === 401) return door('You were signed out. Please sign in again.'); error.textContent = e.message; } finally { button.disabled = false; } };
  done.addEventListener('click', () => run(done, async () => { await ask(`/api/results/${r.id}`, 'PATCH', { replied: !r.replied }); r.replied = !r.replied; paint(); sift(el); }));
  let sure = 0;
  kill.addEventListener('click', () => {
    if (!sure) { kill.textContent = 'Press again to delete for good'; sure = setTimeout(() => { sure = 0; kill.textContent = 'Delete'; }, 5000); return; }
    clearTimeout(sure); sure = 0; kill.textContent = 'Delete';
    run(kill, async () => { await ask(`/api/results/${r.id}`, 'DELETE'); el.remove(); sift(); $('#list h1').focus(); });
  });
  paint();
  return el;
}

// A row that was just marked stays until the list is changed, so it does not vanish under the finger.
function sift(keep) {
  const rows = $$('#rows details');
  for (const d of rows) if (d !== keep) d.hidden = only === 'new' && d.dataset.replied === 'true';
  $('#none').hidden = rows.some((d) => !d.hidden);
  $('#none').textContent = rows.length ? 'You have replied to everyone shown here.' : 'Nobody has sent a result yet. New ones will show here.';
}

function door(why = '') {
  $('#wait').hidden = true; $('#list').hidden = true; $('#out').hidden = true; $('#rows').replaceChildren();
  $('#login').hidden = false; $('#login-error').textContent = why; $('#password').value = ''; $('#password').focus();
}

async function load(older) {
  $('#list-error').textContent = '';
  const button = older ? $('#more') : $('#again');
  button.disabled = true;
  try {
    const d = await ask(`/api/results${older && last ? `?before=${last}` : ''}`);
    if (!older) $('#rows').replaceChildren();
    $('#rows').append(...d.rows.map(row));
    last = d.rows.at(-1)?.id || last;
    $('#more').hidden = !d.more;
    $('#wait').hidden = true; $('#login').hidden = true; $('#list').hidden = false; $('#out').hidden = false;
    sift();
  } catch (e) {
    if (e.status === 401) return door();
    $('#wait').hidden = true; $('#login').hidden = true; $('#list').hidden = false;
    $('#list-error').textContent = e.message;
  } finally { button.disabled = false; }
}

$('#list h1').tabIndex = -1;
$('#login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = $('#login button'); button.disabled = true; $('#login-error').textContent = '';
  try { await ask('/api/login', 'POST', { password: $('#password').value }); $('#password').value = ''; await load(); $('#list h1').focus(); } catch (x) { $('#login-error').textContent = x.message; } finally { button.disabled = false; }
});
$('#out').addEventListener('click', async () => { try { await ask('/api/logout', 'POST'); door(); } catch (e) { $('#list-error').textContent = e.message; } });
$('#again').addEventListener('click', () => load());
$('#more').addEventListener('click', () => load(true));
for (const b of $$('[data-show]')) b.addEventListener('click', () => { only = b.dataset.show; $$('[data-show]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); sift(); });
load();
