import { Plate } from './plate.js';
import { $, $$, calm } from './dom.js';
import { hero } from './hero.js';
import { Tiffin } from './tiffin.js';
import { Calc, calcPages, CALCULATORS } from './calc.js';

const menu = $('.menu');
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
});
$('#nav')?.addEventListener('click', (e) => { if (e.target.closest('a') && menu.getAttribute('aria-expanded') === 'true') menu.click(); });

// The plate fills itself once, when it is first seen.
for (const root of document.querySelectorAll('[data-plate]')) {
  const plate = new Plate(root);
  const start = root.dataset.start.split(',');
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    setTimeout(() => plate.set(start, 170), calm.matches ? 0 : 650);
  });
  seen.observe($('[data-stage]', root));
}

const stage = $('[data-hero]');
if (stage) hero(stage);

// Opening a plan stacks its boxes on the tiffin.
for (const root of $$('[data-plans]')) {
  const holder = $('[data-tiffin]', root), plans = $$('[data-plan]', root);
  const tiffin = new Tiffin(holder, holder.dataset.tiffin.split(','));
  const count = () => Number((plans.find((d) => d.open) || plans[0]).dataset.plan);
  let ready = false;
  plans.forEach((d) => d.addEventListener('toggle', () => { if (ready && plans.some((x) => x.open)) tiffin.show(count()); }));
  new ResizeObserver(() => ready && tiffin.draw()).observe(holder);
  const seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; seen.disconnect(); ready = true; tiffin.show(count()); }, { threshold: 0.25 });
  tiffin.pieces.forEach((p) => { p.y = 1.6; });
  tiffin.draw();
  seen.observe(holder);
}

for (const root of $$('[data-calc]')) {
  const calc = new Calc(root, root.dataset.calc);
  if ($('[data-calc-nav]')) calcPages(calc);
}
const find = $('#find');
find?.addEventListener('input', () => {
  const words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
  let any = false;
  for (const g of $$('[data-group]')) {
    let here = 0;
    for (const li of $$('li', g)) { li.hidden = !words.every((w) => `${li.textContent} ${$('h2', g).textContent}`.toLowerCase().includes(w)); here += !li.hidden; }
    g.hidden = !here; any ||= here > 0;
  }
  $('[data-none]').hidden = any;
});

const book = $('#book');
if (book) {
  const q = new URLSearchParams(location.search);
  const choice = $('#for');
  if ([...choice.options].some((o) => o.value === q.get('for'))) choice.value = q.get('for');
  if ([...$('#plan').options].some((o) => o.value === q.get('plan'))) $('#plan').value = q.get('plan');
  const used = CALCULATORS.find((c) => c.slug === q.get('about'));
  if (used) { $('#note').value = `I used the ${used.name} calculator and would like to go through my numbers.`; choice.value = 'other'; }
  const text = () => {
    const d = new FormData(book);
    const name = d.get('name').trim(), days = d.getAll('day'), note = d.get('note').trim();
    const what = d.get('for') === 'other' ? (used ? 'my numbers' : 'something else') : choice.selectedOptions[0].textContent;
    return [`Assalam-o-alaikum Maira, ${name ? `I am ${name}. ` : ''}I would like to book a consultation.`, `Help with: ${what}`, d.get('plan') ? `Plan: ${$('#plan').selectedOptions[0].textContent}` : '', `Meeting: ${d.get('how')}`, days.length ? `Days: ${days.join(', ')}` : '', note].filter(Boolean).join('\n');
  };
  const show = () => {
    $('#preview').textContent = text();
    $('#sent').textContent = '';
    if ($('#name').value.trim()) { $('#name-error').hidden = true; $('#name').removeAttribute('aria-invalid'); }
  };
  book.addEventListener('input', show);
  book.addEventListener('submit', (e) => { e.preventDefault(); $('[data-send]').click(); });
  // Neither app lets a site fill in a message, so it is copied before the chat opens.
  const copy = () => {
    const put = (e) => { e.clipboardData.setData('text/plain', text()); e.preventDefault(); };
    getSelection().selectAllChildren($('#preview'));
    document.addEventListener('copy', put);
    const done = document.execCommand('copy');
    document.removeEventListener('copy', put);
    if (done) getSelection().removeAllRanges();
    return done;
  };
  for (const button of $$('[data-send]')) button.addEventListener('click', (e) => {
    if ($('#name').value.trim()) {
      const where = button.dataset.send;
      $('#sent').textContent = copy() ? `Copied. Paste it in Maira's ${where} chat and press send.` : `Your message is selected above. Copy it, then paste it in Maira's ${where} chat.`;
      return;
    }
    e.preventDefault();
    const err = $('#name-error');
    err.textContent = 'Please write your name so Maira knows who is asking.';
    err.hidden = false;
    $('#name').setAttribute('aria-invalid', 'true');
    $('#name').setAttribute('aria-describedby', 'name-error');
    $('#name').focus();
  });
  show();
}
