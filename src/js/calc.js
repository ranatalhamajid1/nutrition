import { $, $$, make, calm } from './dom.js';
import { CALCULATORS, calculator, check, startUnits, startValues } from '/data/calculators.js';
import { KINDS, unitOf, toBase, fromBase } from '/data/units.js';
import { canSend } from '/data/send.js';
import { Send } from './send.js';

// What you type carries over from one calculator to the next while the tab is open. It is never stored here.
const units = startUnits(), values = startValues();
const STEP = 74; // px between two numbers on the tape
let uid = 0;

export class Calc {
  constructor(root, slug) {
    this.root = root;
    this.send = 'small' in root.dataset ? null : new Send();
    this.show(slug);
  }

  show(slug) {
    this.c = calculator(slug);
    this.id = `c${uid += 1}`;
    this.form = make('form', { class: 'calc-form', novalidate: true });
    this.out = make('div', { class: 'result', 'aria-live': 'polite' });
    this.fields = this.c.fields.map((f) => this.field(f));
    this.form.append(...this.fields.map((x) => x.el));
    this.form.addEventListener('submit', (e) => e.preventDefault());
    this.root.replaceChildren(...[this.form, this.out, this.send?.el].filter(Boolean));
    this.tape = null;
    this.run();
  }

  field(f) {
    const id = `${this.id}-${f.key}`, hint = f.hint && make('small', { id: `${id}-hint`, text: f.hint });
    const error = make('p', { class: 'error', id: `${id}-error`, hidden: true });
    const box = { f, error, inputs: [] };
    const tie = (el) => { el.setAttribute('aria-describedby', [hint && `${id}-hint`, `${id}-error`].filter(Boolean).join(' ')); box.inputs.push(el); return el; };
    if (f.type === 'pick') {
      const pills = make('span', { class: 'pills' }, ...f.options.map(([v, t]) => { const r = make('input', { type: 'radio', name: id, value: v, checked: values[f.key] === v }); r.addEventListener('change', () => { values[f.key] = v; this.run(); }); return make('label', {}, r, make('span', { text: t })); }));
      box.el = make('fieldset', { class: 'f' }, make('legend', { text: f.label }), pills);
      return box;
    }
    const label = make('label', { for: id, text: f.label });
    if (f.type === 'select') {
      const s = tie(make('select', { id }));
      box.fill = () => { const list = typeof f.options === 'function' ? f.options(values) : f.options; const now = list.map(([v]) => v).join(); if (box.now === now) return; box.now = now; if (!list.some(([v]) => v === values[f.key])) values[f.key] = list[0][0]; s.replaceChildren(...list.map(([v, t]) => make('option', { value: v, text: t }))); s.value = values[f.key]; };
      box.fill();
      s.addEventListener('change', () => { values[f.key] = s.value; this.run(); });
      box.el = make('div', { class: 'f' }, label, s, hint, error);
      return box;
    }
    if (f.type === 'time') {
      const t = tie(make('input', { id, type: 'time', value: values[f.key] }));
      t.addEventListener('input', () => { values[f.key] = t.value; this.run(); });
      box.el = make('div', { class: 'f' }, label, t, hint, error);
      return box;
    }
    if (f.type === 'number') {
      const t = tie(make('input', { id, type: 'number', inputmode: 'decimal', step: f.step || 1, min: f.min, value: values[f.key] }));
      t.addEventListener('input', () => { values[f.key] = t.value === '' ? NaN : Number(t.value); this.run(); });
      if (Number.isNaN(values[f.key])) t.value = '';
      box.el = make('div', { class: 'f' }, label, make('span', { class: 'with-unit' }, t, f.unit && make('span', { class: 'unit', text: f.unit })), hint, error);
      return box;
    }
    // a measure: one or two boxes, and pills to change the unit
    const holder = make('span', { class: 'with-unit' });
    const draw = () => {
      box.inputs = [];
      const u = unitOf(f.kind, units[f.kind]), now = Number.isFinite(values[f.key]) ? fromBase(f.kind, u.id, values[f.key]) : u.parts ? ['', ''] : '';
      const read = () => { const nums = box.inputs.map((x) => (x.value === '' ? (box.inputs.length > 1 && x !== box.inputs[0] ? 0 : NaN) : Number(x.value))); values[f.key] = toBase(f.kind, u.id, u.parts ? nums : nums[0]); this.run(); };
      const input = (v, extra) => { const el = tie(make('input', { type: 'number', inputmode: 'decimal', step: 'any', min: 0, value: v, ...extra })); el.addEventListener('input', read); return el; };
      if (u.parts) holder.replaceChildren(input(now[0], { id }), make('span', { class: 'unit', text: u.parts[0] }), input(now[1], { 'aria-label': `${f.label}, ${u.parts[1] === 'in' ? 'inches' : 'pounds'}` }), make('span', { class: 'unit', text: u.parts[1] }));
      else holder.replaceChildren(input(now, { id }));
    };
    draw();
    box.draw = draw;
    const pills = make('span', { class: 'pills units', role: 'group', 'aria-label': `Unit for ${f.label.toLowerCase()}` }, ...KINDS[f.kind].units.map((u) => { const b = make('button', { type: 'button', text: u.name, 'data-unit': u.id, 'aria-pressed': String(units[f.kind] === u.id) }); b.addEventListener('click', () => { units[f.kind] = u.id; for (const o of this.fields) if (o.f.kind === f.kind) { o.draw(); $$('[data-unit]', o.el).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.unit === u.id))); } this.run(); }); return b; }));
    box.el = make('div', { class: 'f measure' }, label, holder, pills, hint, error);
    return box;
  }

  run() {
    for (const x of this.fields) { x.fill?.(); if (x.f.only) x.el.hidden = !x.f.only(values); }
    const wrong = check(this.c, values, units);
    for (const x of this.fields) { const t = wrong[x.f.key]; x.error.hidden = !t; x.error.textContent = t || ''; for (const i of x.inputs) t ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'); }
    const bad = Object.keys(wrong).length > 0;
    this.out.classList.toggle('waiting', bad);
    this.send?.update(this.c.slug, bad ? null : values, units);
    if (bad) return;
    const r = this.c.run(values, units);
    const small = 'small' in this.root.dataset;
    if (r.stop) { this.tape = null; this.out.replaceChildren(make('p', { class: 'say', text: r.stop }), this.ask()); return; }
    const parts = [make('p', { class: 'big' }, make('span', { text: r.big[0] }), make('strong', { text: r.big[1] })), make('p', { class: r.urgent ? 'say urgent' : 'say', text: r.say })];
    if (r.tape) parts.push(this.measure(r.tape)); else this.tape = null;
    if (r.parts) { const bar = make('div', { class: 'share', 'aria-hidden': 'true' }, ...r.parts.map(([name, p], i) => { const b = make('span', { class: `p${i}` }, make('b', { text: `${p}%` }), name); b.style.flexGrow = p; return b; })); parts.push(bar); }
    if (r.rows?.length) parts.push(make('table', {}, make('tbody', {}, ...r.rows.map(([k, v, w]) => make('tr', {}, make('th', { scope: 'row', text: k }), make('td', { text: v }), w && make('td', { class: 'where', text: w }))))));
    if (!small) parts.push(this.ask());
    this.out.replaceChildren(...parts);
  }

  ask() {
    const book = (cls, text) => make('a', { class: cls, href: `/book.html?about=${this.c.slug}`, text });
    if (!this.send || !canSend(this.c.slug)) return make('p', { class: 'actions' }, book('button light', 'Ask Maira about this'));
    const send = make('button', { type: 'button', class: 'button light', 'aria-controls': 'send', text: 'Send this to Maira' });
    send.addEventListener('click', () => this.send.open());
    return make('p', { class: 'actions' }, send, book('', 'Book a consultation'));
  }

  // A tailor's tape that slides under a pin.
  measure(t) {
    const step = t.step || Math.max(1, Math.round((t.max - t.min) / 12)), px = STEP / step, key = `${this.c.slug}${t.min}${t.max}${t.bands.map((b) => b[1])}`;
    if (this.tape?.key !== key) {
      const strip = make('div', { class: 'strip' });
      strip.style.width = `${(t.max - t.min) * px}px`;
      for (let v = t.min, i = 0; v <= t.max + 1e-9; v = t.min + (i += 1) * step) { const m = make('span', { class: 'mark', text: String(Number(v.toFixed(2))) }); m.style.left = `${(v - t.min) * px}px`; strip.append(m); }
      let from = t.min;
      t.bands.forEach(([name, to], i) => { const b = make('i', { class: `band b${Math.min(2, Math.abs(i - t.good))}` }, make('span', { text: name })); b.style.left = `${(from - t.min) * px}px`; b.style.width = `${(to - from) * px}px`; strip.append(b); from = to; });
      this.tape = { key, strip, el: make('div', { class: 'tape', 'aria-hidden': 'true' }, strip, make('b', { class: 'pin' })), at: null };
    }
    const x = -(Math.min(t.max, Math.max(t.min, t.at)) - t.min) * px, tape = this.tape;
    if (tape.at === null && !calm.matches) { tape.strip.style.transform = 'translateX(0px)'; requestAnimationFrame(() => requestAnimationFrame(() => { tape.strip.style.transform = `translateX(${x.toFixed(1)}px)`; })); } else tape.strip.style.transform = `translateX(${x.toFixed(1)}px)`;
    tape.at = x;
    return tape.el;
  }
}

// Moving between calculators keeps the page, so your height and weight stay filled in.
export function calcPages(calc) {
  const title = document.title.split(' | ').pop();
  const go = (slug, push) => {
    const c = calculator(slug);
    if (!c) return;
    if (push) history.pushState({ slug }, '', `/calculators/${slug}.html`);
    document.title = `${c.name} calculator | ${title}`;
    $('[data-calc-name]').textContent = c.name;
    $('[data-calc-line]').textContent = c.line;
    $('[data-calc-source]').textContent = c.source;
    const care = $('[data-calc-care]');
    care.hidden = !c.care; care.textContent = c.care || '';
    $$('[data-calc-link]').forEach((a) => (a.pathname === `/calculators/${slug}.html` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    calc.show(slug);
  };
  const wide = matchMedia('(min-width: 901px)'), nav = $('[data-calc-nav]');
  const fit = () => { nav.open = wide.matches; };
  wide.addEventListener('change', fit); fit();
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-calc-link]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
    e.preventDefault();
    go(a.pathname.split('/').pop().replace('.html', ''), true);
    if (!wide.matches) nav.open = false;
    scrollTo({ top: 0, behavior: 'instant' });
    const h = $('[data-calc-name]'); h.tabIndex = -1; h.focus({ preventScroll: true });
  });
  addEventListener('popstate', () => go(location.pathname.split('/').pop().replace('.html', ''), false));
}
export { CALCULATORS };
