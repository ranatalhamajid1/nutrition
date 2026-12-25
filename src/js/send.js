import { make } from './dom.js';
import { SITE } from '/data/site.js';
import { CONSENT, canSend, contact, describe, faults, pack, showContact } from '/data/send.js';

const post = (body) => fetch(`${SITE.records}/results`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(100000), credentials: 'omit' });

// Opens under a result. Nothing leaves the page until the visitor ticks the box and presses send.
export class Send {
  constructor() {
    const box = (key, label, hint, extra) => {
      const id = `send-${key}`, input = make('input', { id, name: key, 'aria-describedby': `${hint ? `${id}-hint ` : ''}${id}-error`, ...extra }), error = make('p', { class: 'error', id: `${id}-error`, hidden: true });
      return { input, error, el: make('div', { class: 'field' }, make('label', { for: id, text: label }), input, hint && make('small', { id: `${id}-hint`, text: hint }), error) };
    };
    this.f = {
      name: box('name', 'Your name', '', { type: 'text', autocomplete: 'name', maxlength: 60 }),
      contact: box('contact', 'Instagram name or phone number', 'So Maira can reach you. For example @ayesha.k or 0300 1234567.', { type: 'text', autocapitalize: 'none', autocomplete: 'off', spellcheck: 'false', maxlength: 80 }),
    };
    const tick = make('input', { id: 'send-agree', type: 'checkbox', 'aria-describedby': 'send-agree-error' }), tickError = make('p', { class: 'error', id: 'send-agree-error', hidden: true });
    this.f.agree = { input: tick, error: tickError, el: make('div', { class: 'agree' }, tick, make('label', { for: 'send-agree', text: CONSENT }), tickError) };
    this.trap = make('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-label': 'Leave this empty' });
    this.what = make('dl', { class: 'going' });
    this.note = make('p', { class: 'send-note', role: 'status' });
    this.button = make('button', { class: 'button', type: 'submit', text: 'Send to Maira' });
    this.form = make('form', { novalidate: true, class: 'send-form' },
      make('div', { class: 'send-what' }, make('h2', { text: 'Send this to Maira', tabindex: '-1' }), make('p', { text: 'This is what she will get:' }), this.what),
      make('div', { class: 'send-who' }, this.f.name.el, this.f.contact.el, this.f.agree.el, make('div', { class: 'trap', 'aria-hidden': 'true' }, this.trap), this.button, make('p', { class: 'small' }, make('a', { href: '/privacy.html', text: 'How your details are kept' })), this.note));
    this.done = make('div', { class: 'send-done', tabindex: '-1', hidden: true });
    this.el = make('div', { class: 'send-box', id: 'send', hidden: true }, this.form, this.done);
    this.form.addEventListener('submit', (e) => { e.preventDefault(); this.go(); });
    for (const x of Object.values(this.f)) x.input.addEventListener('input', () => this.say(x, ''));
  }

  say(x, text) {
    x.error.textContent = text; x.error.hidden = !text;
    if (text) x.input.setAttribute('aria-invalid', 'true'); else x.input.removeAttribute('aria-invalid');
  }

  // The calculator calls this each time its numbers change.
  update(slug, values, units) {
    if (this.busy) return;
    const now = canSend(slug) && values && describe(slug, values, units);
    const text = JSON.stringify(now);
    if (text === this.text) return;
    this.text = text; this.now = now;
    this.sending = now && { calculator: slug, ...pack(slug, values, units), key: crypto.randomUUID() };
    this.done.hidden = true; this.form.hidden = false; this.note.textContent = '';
    if (!canSend(slug)) { this.el.hidden = true; return; }
    this.button.disabled = !now;
    if (!now) { this.note.textContent = 'Some numbers above need fixing first.'; return; }
    const line = (k, v) => make('div', {}, make('dt', { text: k }), make('dd', { text: v }));
    this.what.replaceChildren(line('Calculator', now.name), ...now.inputs.map(([k, v]) => line(k, v)), line(now.result.title, now.result.value || now.result.say));
  }

  open() {
    this.el.hidden = false;
    fetch(`${SITE.records}/health`, { credentials: 'omit' }).catch(() => {}); // the free server sleeps, so wake it while the form is filled in
    this.el.scrollIntoView({ block: 'nearest' });
    (this.done.hidden ? this.form.querySelector('h2') : this.done).focus({ preventScroll: true });
  }

  async go() {
    if (this.busy || !this.sending) return;
    const given = { name: this.f.name.input.value, contact: this.f.contact.input.value, agree: this.f.agree.input.checked };
    const wrong = faults(given);
    for (const [k, x] of Object.entries(this.f)) this.say(x, wrong[k] || '');
    const first = Object.keys(this.f).find((k) => wrong[k]);
    if (first) { this.f[first].input.focus(); return; }
    this.busy = true; this.button.disabled = true; this.button.textContent = 'Sending'; this.note.textContent = '';
    const slow = setTimeout(() => { this.note.textContent = 'Still sending. The first one of the day can take a minute.'; }, 5000);
    const was = this.now;
    let error = '';
    try {
      const r = await post({ ...this.sending, ...given, website: this.trap.value });
      if (!r.ok) error = (await r.json().catch(() => ({}))).error || 'It was not sent. Please try again in a minute.';
    } catch { error = 'It was not sent. Check your internet and press send again.'; }
    clearTimeout(slow);
    this.busy = false; this.button.disabled = false; this.button.textContent = 'Send to Maira';
    if (error) { this.note.replaceChildren(`${error} You can also `, make('a', { href: SITE.instagramChat, target: '_blank', rel: 'noopener', text: 'message her on Instagram' }), '.'); return; }
    this.note.textContent = '';
    this.done.replaceChildren(make('h2', { text: 'Sent to Maira' }), make('p', { text: `She can now see your ${was.name} result and will reach you at ${showContact(contact(given.contact))}.` }), was.result.urgent && make('p', { class: 'send-now', text: 'Do not wait for her reply. Do what your result says now.' }) || '', make('p', { class: 'small' }, make('a', { href: '/privacy.html', text: 'How to have it deleted' })));
    this.form.hidden = true; this.done.hidden = false; this.done.focus({ preventScroll: true }); this.el.scrollIntoView({ block: 'nearest' });
  }
}
