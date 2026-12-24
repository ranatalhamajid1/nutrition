import { $, $$, make, animate, halt, spring, calm } from './dom.js';
import { SHUT } from './tiffin.js';

// Positions are in hundredths of the stage size, from its middle. z is how far in front a thing floats.
const TILT = -17;
const BOXES = ['t_chawal', 't_daal', 't_palak', 't_salad', 'lid'];
const FLOATS = [
  ['tomato', 33, -13, 15, 1.5, -12], ['lemon', -34, -24, 14, 1.3, 14], ['pyaz', 37, 17, 17, 1.9, 10], ['mirch', -31, 4, 20, 1.6, 38], ['anda', -35, 25, 15, 1.2, -16],
  ['kheera', 21, -35, 10.500, 0.9, 20], ['khajoor', 24, 36, 11, 1.1, -30], ['mint', -18, -40, 13, 0.8, -36], ['dhania', 40, -34, 12, 1, 34], ['roti', -20, 40, 21, 0.7, 8], ['anar', 10, 47, 12, 1.4, -8],
];

export function hero(stage) {
  const letters = $$('[data-letter]', stage);
  const pile = make('div', { class: 'pile' });
  const add = (src, cls, w, h) => { const el = make('img', { src: `/img/tiffin/${src}.webp`, alt: '', class: cls, draggable: 'false', width: w, height: h, decoding: 'async', fetchpriority: src.startsWith('t_') || src === 'lid' ? 'high' : 'auto' }); return el; };
  const boxes = BOXES.map((name, i) => { const el = add(name, 'tiffin-piece', 640, 392); el.style.zIndex = i; pile.append(el); return { el, y: i * SHUT, r: 0 }; });
  const floats = FLOATS.map(([name, x, y, size, z, r], i) => { const el = add(name, 'float', 400, 400); el.style.zIndex = z > 1.25 ? 3 : 1; return { el, tx: x, ty: y, size, z, tr: r, x: 0, y: y * 0.15, r: r - 90, s: 0.2, o: 0, wait: 0.62 + i * 0.045, phase: i * 1.7 }; });
  stage.append(...floats.map((f) => f.el), pile);
  const state = { tilt: 0, open: 0, px: 0, py: 0, mx: 0, my: 0, t: 0, scroll: 0, U: 1, seen: true };
  const swing = letters.map((el, i) => ({ el, turn: Number(el.dataset.letter), r: Number(el.dataset.letter) + (i % 2 ? 70 : -70), y: -60, wait: i * 0.07 }));

  const measure = () => { state.U = Math.min(stage.clientWidth, stage.clientHeight * 0.92) / 100; draw(); };
  const draw = () => {
    const { U, open, tilt, mx, my, t } = state;
    const size = 45 * U, gap = SHUT + open * (0.135 + state.scroll * 0.09);
    const mid = ((boxes.length - 1) * gap) / 2;
    pile.style.transform = `translate(${(mx * -5).toFixed(1)}px, ${(my * -5).toFixed(1)}px) rotate(${(tilt + mx * 1.2).toFixed(2)}deg)`;
    boxes.forEach((b, i) => {
      const bob = calm.matches ? 0 : Math.sin(t * 0.9 + i * 0.8) * 0.007 * open;
      const lift = i * gap - mid + bob + (i === boxes.length - 1 ? 0.05 * open : 0);
      b.el.style.width = `${size.toFixed(1)}px`;
      b.el.style.transform = `translate(-50%, -50%) translate(${((i - 2) * 0.012 * open * size).toFixed(1)}px, ${(-lift * size).toFixed(1)}px) rotate(${((i - 2) * 1.6 * open).toFixed(2)}deg)`;
    });
    for (const f of floats) {
      const bob = calm.matches ? 0 : Math.sin(t * 0.8 + f.phase);
      const x = f.x * U + mx * -11 * f.z, y = f.y * U + my * -11 * f.z + bob * 5 * f.z - state.scroll * 60 * f.z;
      f.el.style.width = `${(f.size * U).toFixed(1)}px`;
      f.el.style.opacity = Math.min(1, f.o).toFixed(2);
      f.el.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(f.r + bob * 2.500).toFixed(2)}deg) scale(${f.s.toFixed(3)})`;
    }
    for (const l of swing) l.el.style.transform = `translate(${(mx * 5).toFixed(1)}px, ${(l.y + my * 5 + state.scroll * 40).toFixed(1)}px) rotate(${l.r.toFixed(2)}deg)`;
  };
  const step = (dt) => {
    state.t += dt;
    const { t } = state;
    state.mx += (state.px - state.mx) * Math.min(1, dt * 4);
    state.my += (state.py - state.my) * Math.min(1, dt * 4);
    if (t > 0.35) spring(state, 'tilt', TILT, dt, 46, 8.500);
    if (t > 0.5) spring(state, 'open', 1, dt, 52, 8);
    for (const f of floats) { if (t < f.wait) continue; f.o += dt * 6; spring(f, 'x', f.tx, dt, 40, 8); spring(f, 'y', f.ty, dt, 40, 8); spring(f, 'r', f.tr, dt, 30, 7); spring(f, 's', 1, dt, 70, 11); }
    for (const l of swing) { if (t < l.wait) continue; spring(l, 'r', l.turn, dt, 34, 6); spring(l, 'y', 0, dt, 50, 10); }
    draw();
    return state.seen;
  };
  const settle = () => { Object.assign(state, { tilt: TILT, open: 1 }); for (const f of floats) Object.assign(f, { x: f.tx, y: f.ty, r: f.tr, s: 1, o: 1 }); for (const l of swing) Object.assign(l, { r: l.turn, y: 0 }); draw(); };

  measure();
  new ResizeObserver(measure).observe(stage);
  stage.classList.add('ready');
  if (calm.matches) { settle(); return; }
  const pics = [...boxes, ...floats].map((b) => b.el.decode().catch(() => {}));
  Promise.race([Promise.all(pics), new Promise((r) => setTimeout(r, 2500))]).then(() => {
    animate(step);
    new IntersectionObserver(([e]) => { state.seen = e.isIntersecting; if (state.seen) animate(step); else halt(step); }).observe(stage);
  });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; state.px = (e.clientX / innerWidth - 0.5) * 2; state.py = (e.clientY / innerHeight - 0.5) * 2; }, { passive: true });
  addEventListener('scroll', () => { state.scroll = Math.min(1, scrollY / innerHeight); }, { passive: true });
}
