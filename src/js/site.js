import { Plate } from './plate.js';
import * as F from '/data/formulas.js';

const $ = (s, el = document) => el.querySelector(s);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const WHATSAPP = 'https://wa.me/923068888847';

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

// The running stitch is sewn as you scroll past it.
const thread = $('[data-thread]');
if (thread) {
  const line = $('[data-reveal]', thread);
  const sew = () => {
    const b = thread.getBoundingClientRect();
    const p = calm.matches ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.92 - b.top) / (innerHeight * 0.55)));
    line.style.strokeDashoffset = 1 - p;
    [...thread.querySelectorAll('li')].forEach((li, i) => li.classList.toggle('sewn', p > 0.12 + i * 0.3));
  };
  sew();
  addEventListener('scroll', sew, { passive: true });
  addEventListener('resize', sew);
}

const calc = $('#calc');
if (calc) {
  const out = (k) => $(`[data-out="${k}"]`);
  const run = () => {
    const d = new FormData(calc);
    const p = { sex: d.get('sex'), activity: d.get('activity'), age: Number(d.get('age')), height: Number(d.get('height')), weight: Number(d.get('weight')) };
    const wrong = F.problems(p);
    for (const key of Object.keys(F.LIMITS)) {
      const e = $(`#${key}-error`), input = $(`#${key}`);
      e.hidden = !wrong[key];
      e.textContent = wrong[key] || '';
      input.toggleAttribute('aria-invalid', Boolean(wrong[key]));
      if (wrong[key]) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', e.id); } else input.removeAttribute('aria-describedby');
    }
    const ok = !Object.keys(wrong).length;
    $('#results').classList.toggle('waiting', !ok);
    if (!ok) return;
    const v = F.bmi(p.weight, p.height), band = F.bmiBand(v), [lo, hi] = F.weightRange(p.height);
    const round = (n, to) => (Math.round(n / to) * to).toLocaleString('en');
    out('bmi').textContent = v.toFixed(1);
    out('band').textContent = band.text;
    out('range').textContent = `${Math.round(lo)} to ${Math.round(hi)} kg`;
    out('energy').textContent = `about ${round(F.dailyEnergy(p), 50)} kcal a day`;
    out('rest').textContent = `about ${round(F.bmr(p), 50)} kcal a day`;
    out('water').textContent = `about ${F.water(p.weight).toFixed(1)} litres a day`;
    out('send').href = `/book.html?note=${encodeURIComponent('I used the calculators and would like to go through my numbers.')}`;
    // 12 to 42 on the tape, 30 px for each step
    $('[data-ruler]').style.setProperty('--at', `${-(Math.min(42, Math.max(12, v)) - 12) * 30}px`);
  };
  calc.addEventListener('input', run);
  calc.addEventListener('submit', (e) => e.preventDefault());
  run();
}

const book = $('#book');
if (book) {
  const q = new URLSearchParams(location.search);
  const choice = $('#for');
  if ([...choice.options].some((o) => o.value === q.get('for'))) choice.value = q.get('for');
  if (q.get('note')) $('#note').value = q.get('note').slice(0, 500);
  const text = () => {
    const d = new FormData(book);
    const name = d.get('name').trim(), days = d.getAll('day'), note = d.get('note').trim();
    const what = d.get('for') === 'other' ? 'something else' : choice.selectedOptions[0].textContent;
    return [`Assalam-o-alaikum Maira, ${name ? `I am ${name}. ` : ''}I would like to book a consultation.`, `Help with: ${what}`, `Meeting: ${d.get('how')}`, days.length ? `Days: ${days.join(', ')}` : '', note].filter(Boolean).join('\n');
  };
  const show = () => {
    $('#preview').textContent = text();
    $('#send').href = `${WHATSAPP}?text=${encodeURIComponent(text())}`;
    if ($('#name').value.trim()) { $('#name-error').hidden = true; $('#name').removeAttribute('aria-invalid'); }
  };
  book.addEventListener('input', show);
  book.addEventListener('submit', (e) => { e.preventDefault(); $('#send').click(); });
  $('#send').addEventListener('click', (e) => {
    if ($('#name').value.trim()) return;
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
