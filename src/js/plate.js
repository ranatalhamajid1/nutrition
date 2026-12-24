import { FOODS, food, nutrition, shares, advice } from '/data/foods.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const R = 100; // the plate, in its own units
const INNER = 78; // where food may sit
const HOME = { veg: [-38, -6], grain: [36, -32], protein: [36, 32], side: [-4, 54] };
const RING = [['veg', '#3F9548'], ['grain', '#F5B301'], ['protein', '#D9486E']];
const MAX = 9;
const NS = 'http://www.w3.org/2000/svg';

const make = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === 'text' ? (el.textContent = v) : el.setAttribute(k, v);
  el.append(...kids);
  return el;
};
export function picture(id) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 100 100');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(NS, 'use');
  use.setAttribute('href', `/img/food.svg#${id}`);
  svg.append(use);
  return svg;
}

export class Plate {
  constructor(root) {
    this.root = root;
    this.items = [];
    this.stage = root.querySelector('[data-stage]');
    this.ring = root.querySelector('[data-ring]');
    this.out = {
      kcal: root.querySelector('[data-kcal]'),
      macros: root.querySelector('[data-macros]'),
      advice: root.querySelector('[data-advice]'),
      list: root.querySelector('[data-list]'),
      send: root.querySelector('[data-send]'),
    };
    this.shown = 0;
    this.tick = this.tick.bind(this);
    this.buildTray(root.querySelector('[data-tray]'));
    new ResizeObserver(() => this.draw()).observe(this.stage);
  }

  buildTray(tray) {
    if (!tray) return;
    for (const f of FOODS) {
      const button = make('button', { type: 'button', class: 'tray-food', 'aria-label': `Add ${f.name}, ${f.portion}` }, picture(f.id), make('span', { text: f.name }));
      button.addEventListener('click', () => this.add(f.id, button));
      tray.append(button);
    }
  }

  ids() {
    return this.items.map((i) => i.id);
  }

  add(id, from) {
    if (this.items.length >= MAX) {
      this.out.advice.textContent = 'The plate is full. Take something off first.';
      return;
    }
    const f = food(id);
    const [hx, hy] = HOME[f.part];
    const spread = () => (Math.random() - 0.5) * 24;
    const item = { id, base: f.r, r: f.r * this.fit(f.r), part: f.part, hx, hy, x: hx + spread(), y: hy + spread(), vx: 0, vy: 0, turn: Math.random() * 60 - 30, lift: calm.matches ? 0 : 1, fall: 0 };
    const el = make('button', { type: 'button', class: 'on-plate', 'aria-label': `Take off ${f.name}` }, picture(id));
    item.el = el;
    if (from && !calm.matches) {
      const a = from.getBoundingClientRect();
      const s = this.stage.getBoundingClientRect();
      const k = (2 * R) / s.width;
      item.x = (a.left + a.width / 2 - s.left - s.width / 2) * k;
      item.y = (a.top + a.height / 2 - s.top - s.height / 2) * k;
      const far = Math.hypot(item.x, item.y);
      if (far > R * 1.5) { item.x *= (R * 1.5) / far; item.y *= (R * 1.5) / far; }
    }
    this.hold(item);
    this.stage.append(el);
    this.items.push(item);
    this.changed();
  }

  remove(item) {
    this.items = this.items.filter((i) => i !== item);
    item.el.remove();
    this.changed();
  }

  set(ids, gap = 90) {
    clearTimeout(this.timer);
    for (const i of this.items) i.el.remove();
    this.items = [];
    if (calm.matches || !gap) {
      ids.forEach((id) => this.add(id));
      return;
    }
    const next = (k) => {
      if (k >= ids.length) return;
      this.add(ids[k]);
      this.timer = setTimeout(() => next(k + 1), gap);
    };
    next(0);
  }

  // Drag to move, tap or press Enter to take off.
  hold(item) {
    const { el } = item;
    let start = null;
    el.addEventListener('pointerdown', (e) => {
      start = { x: e.clientX, y: e.clientY, moved: false };
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!start) return;
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) start.moved = true;
      if (!start.moved) return;
      const s = this.stage.getBoundingClientRect();
      const k = (2 * R) / s.width;
      item.held = true;
      item.x = (e.clientX - s.left - s.width / 2) * k;
      item.y = (e.clientY - s.top - s.height / 2) * k;
      this.wake();
    });
    const drop = () => {
      if (!start) return;
      const moved = start.moved;
      start = null;
      if (moved) {
        item.held = false;
        item.skip = true;
        if (Math.hypot(item.x, item.y) > R + 12) this.remove(item);
        else { item.hx = item.x; item.hy = item.y; this.wake(); }
      }
    };
    el.addEventListener('pointerup', drop);
    el.addEventListener('pointercancel', drop);
    el.addEventListener('click', () => {
      if (item.skip) { item.skip = false; return; }
      const next = item.el.nextElementSibling || item.el.previousElementSibling;
      this.remove(item);
      if (next?.classList.contains('on-plate')) next.focus({ preventScroll: true });
    });
  }

  wake() {
    if (calm.matches) {
      for (let i = 0; i < 240; i += 1) this.step(1 / 60);
      this.draw();
      return;
    }
    this.still = 0;
    if (!this.frame) { this.last = performance.now(); this.frame = requestAnimationFrame(this.tick); }
  }

  tick(now) {
    const dt = Math.min(0.032, (now - this.last) / 1000);
    this.last = now;
    const speed = this.step(dt);
    this.draw();
    this.still = speed < 0.6 ? this.still + 1 : 0;
    this.frame = this.still < 20 ? requestAnimationFrame(this.tick) : null;
  }

  // Food is drawn as large as the plate allows, and shrinks a little as it fills up.
  fit(extra = 0) {
    const area = this.items.reduce((sum, i) => sum + i.base ** 2, extra ** 2);
    return area ? Math.min(1.5, Math.sqrt((0.6 * INNER ** 2) / area)) : 1.5;
  }

  step(dt) {
    const all = this.items;
    let speed = 0;
    const size = this.fit();
    for (const i of all) {
      const gap = i.base * size - i.r;
      if (Math.abs(gap) > 0.05) { i.r += gap * Math.min(1, dt * 8); speed = 5; }
    }
    for (const i of all) {
      if (i.lift > 0) {
        i.fall += 9 * dt;
        i.lift -= i.fall * dt * 1.4;
        speed = 5;
        if (i.lift <= 0) {
          i.lift = 0;
          i.press = 1;
          for (const o of all) { // the landing nudges what is already there
            if (o === i || o.lift > 0) continue;
            const dx = o.x - i.x, dy = o.y - i.y, d = Math.hypot(dx, dy) || 1;
            if (d < 70) { o.vx += (dx / d) * (70 - d) * 1.6; o.vy += (dy / d) * (70 - d) * 1.6; }
          }
        }
      }
      i.press = Math.max(0, (i.press || 0) - dt * 4);
      if (i.held) continue;
      i.vx += (i.hx - i.x) * 9 * dt;
      i.vy += (i.hy - i.y) * 9 * dt;
      const drag = Math.exp(-5 * dt);
      i.vx *= drag; i.vy *= drag;
      i.x += i.vx * dt; i.y += i.vy * dt;
      i.turn += i.vx * dt * 0.4;
    }
    for (let pass = 0; pass < 4; pass += 1) {
      for (let a = 0; a < all.length; a += 1) {
        for (let b = a + 1; b < all.length; b += 1) {
          const p = all[a], q = all[b];
          if (p.lift > 0.25 || q.lift > 0.25) continue;
          let dx = q.x - p.x, dy = q.y - p.y;
          let d = Math.hypot(dx, dy);
          if (!d) { dx = 0.1; dy = 0.1; d = 0.14; }
          const over = (p.r + q.r) * 0.96 - d;
          if (over <= 0) continue;
          const push = over * 0.5;
          const kp = p.held ? 0 : q.held ? 2 : 1, kq = q.held ? 0 : p.held ? 2 : 1;
          p.x -= (dx / d) * push * kp; p.y -= (dy / d) * push * kp;
          q.x += (dx / d) * push * kq; q.y += (dy / d) * push * kq;
        }
      }
      for (const i of all) {
        if (i.held || i.lift > 0.25) continue;
        const d = Math.hypot(i.x, i.y), max = INNER - i.r * 0.86;
        if (d > max) { i.x *= max / d; i.y *= max / d; }
      }
    }
    for (const i of all) speed = Math.max(speed, i.held ? 5 : Math.hypot(i.vx, i.vy) * 0.25, i.press ? 5 : 0);
    return speed;
  }

  draw() {
    const w = this.stage.clientWidth;
    if (!w) return;
    const k = w / (2 * R);
    for (const i of this.items) {
      const size = i.r * 2 * k;
      const lift = Math.max(0, i.lift);
      const scale = (1 + lift * 0.55) * (1 - Math.sin((i.press || 0) * Math.PI) * 0.09);
      i.el.style.width = i.el.style.height = `${size.toFixed(1)}px`;
      i.el.style.transform = `translate(${(w / 2 + i.x * k - size / 2).toFixed(1)}px, ${(w / 2 + i.y * k - size / 2).toFixed(1)}px) rotate(${i.turn.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      i.el.style.zIndex = lift > 0 || i.held ? 5 : 1;
      i.el.style.setProperty('--drop', `${(2 + lift * 16 + (i.held ? 8 : 0)).toFixed(1)}px`);
    }
  }

  changed() {
    const ids = this.ids();
    const total = nutrition(ids);
    const kcal = Math.round(total.kcal / 5) * 5;
    this.count(kcal);
    if (this.out.macros) this.out.macros.textContent = ids.length ? `Carbohydrate ${Math.round(total.carbs)} g, protein ${Math.round(total.protein)} g, fat ${Math.round(total.fat)} g` : 'Tap a food to put it on the plate.';
    const example = this.root.dataset.example && [...ids].sort().join() === this.root.dataset.start.split(',').sort().join();
    if (this.out.advice) this.out.advice.textContent = example ? this.root.dataset.example : advice(ids);
    if (this.out.list) this.out.list.textContent = ids.length ? `On the plate: ${ids.map((i) => food(i).name).join(', ')}.` : '';
    if (this.out.send) {
      const text = `Assalam-o-alaikum Maira, this is what my plate looks like: ${ids.map((i) => `${food(i).name} (${food(i).portion})`).join(', ')}. I would like to book a consultation.`;
      this.out.send.href = `${this.out.send.dataset.send}?text=${encodeURIComponent(ids.length ? text : 'Assalam-o-alaikum Maira, I would like to book a consultation.')}`;
    }
    this.arcs(shares(ids));
    this.wake();
  }

  count(to) {
    const el = this.out.kcal;
    if (!el) return;
    cancelAnimationFrame(this.counting);
    if (calm.matches) { this.shown = to; el.textContent = to; return; }
    const from = this.shown, t0 = performance.now();
    const go = (now) => {
      const p = Math.min(1, (now - t0) / 420), e = 1 - (1 - p) ** 3;
      this.shown = from + (to - from) * e;
      el.textContent = Math.round(this.shown);
      if (p < 1) this.counting = requestAnimationFrame(go);
    };
    this.counting = requestAnimationFrame(go);
  }

  arcs(s) {
    if (!this.ring) return;
    let from = 0;
    for (const [part] of RING) {
      const el = this.ring.querySelector(`[data-part="${part}"]`);
      const share = s ? s[part] * 100 : 0;
      el.style.strokeDasharray = `${Math.max(0, share - (share ? 1.4 : 0))} 100`;
      el.style.strokeDashoffset = `${-from}`;
      from += share;
    }
  }
}
