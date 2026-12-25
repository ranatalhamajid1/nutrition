// Shared by the page and the records server, so both agree on what is sent and what counts as a way to reach someone.
import { CALCULATORS, calculator, check, startUnits, startValues } from './calculators.js';
import { KINDS, say } from './units.js';

export const CONSENT = 'I agree that Maira can see and keep my name, contact, numbers and result, to talk to me about them. If they belong to a child, I am the parent or guardian.';
export const KEEP_DAYS = 365;
// The unit converter says nothing about a person.
export const canSend = (slug) => slug !== 'units' && CALCULATORS.some((c) => c.slug === slug);

const optionsOf = (f, v) => (typeof f.options === 'function' ? f.options(v) : f.options);
const asked = (c, v) => c.fields.filter((f) => !f.only || f.only(v));

// What was typed and what it gave, in words. Numbers that do not fit give null.
export function describe(slug, values, units) {
  const c = calculator(slug);
  if (!c || Object.keys(check(c, values, units)).length) return null;
  const inputs = asked(c, values).map((f) => {
    const v = values[f.key];
    if (f.type === 'measure') return [f.label, say(f.kind, units[f.kind], v)];
    if (f.options) return [f.label, optionsOf(f, values).find(([id]) => id === v)[1]];
    return [f.label, `${v}${f.unit ? ` ${f.unit}` : ''}`];
  });
  const r = c.run(values, units);
  const result = r.stop ? { title: 'No result', value: '', say: r.stop, urgent: false, rows: [] }
    : { title: r.big[0], value: r.big[1], say: r.say, urgent: Boolean(r.urgent), rows: (r.rows || []).map((row) => row.filter(Boolean).map(String)) };
  return { slug, name: c.name, inputs, result };
}

// Only the answers this calculator asks for leave the page.
export function pack(slug, values, units) {
  const c = calculator(slug), fields = asked(c, values);
  return { values: Object.fromEntries(fields.map((f) => [f.key, values[f.key]])), units: Object.fromEntries(Object.keys(KINDS).map((k) => [k, units[k]])) };
}

// Turns what arrived back into values the calculator can trust, or null.
export function unpack(slug, sent) {
  const c = calculator(slug);
  if (!c || typeof sent?.values !== 'object' || !sent.values) return null;
  const values = startValues(), units = startUnits();
  for (const [kind, k] of Object.entries(KINDS)) if (k.units.some((u) => u.id === sent.units?.[kind])) units[kind] = sent.units[kind];
  for (const f of c.fields) {
    if (!Object.hasOwn(sent.values, f.key)) continue;
    const v = sent.values[f.key];
    if (f.options ? !optionsOf(f, values).some(([id]) => id === v) : typeof v !== (f.type === 'time' ? 'string' : 'number')) return null;
    values[f.key] = v;
  }
  return asked(c, values).every((f) => Object.hasOwn(sent.values, f.key)) ? { values, units } : null;
}

export const cleanName = (s) => String(s ?? '').replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim();

// An Instagram name or a phone number with all its digits.
export function contact(s) {
  const t = cleanName(s).replace(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/([\w.]+).*$/i, '$1');
  if (/^[+\d][\d\s()-]*$/.test(t)) { const digits = t.replace(/\D/g, ''); return digits.length >= 10 && digits.length <= 15 ? { kind: 'phone', value: `${t.startsWith('+') ? '+' : ''}${digits}` } : null; }
  const m = /^@?([\w.]{1,30})$/.exec(t);
  return m && /[a-z]/i.test(m[1]) ? { kind: 'instagram', value: m[1].toLowerCase() } : null;
}
export const showContact = (c) => (c.kind === 'instagram' ? `@${c.value}` : c.value);

export function faults({ name, contact: way, agree }) {
  const out = {}, n = cleanName(name);
  if (n.length < 2 || n.length > 60) out.name = 'Please write your name.';
  if (!contact(way)) out.contact = 'Write your Instagram name, like @name, or a phone number with all its digits.';
  if (agree !== true) out.agree = 'Please tick this, or Maira cannot keep your result.';
  return out;
}
