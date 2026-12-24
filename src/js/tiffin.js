import { make, animate, halt, spring, calm } from './dom.js';

// A stack of boxes. Heights are shares of the box width, measured from the 3D pictures.
export const SHUT = 0.236, LID = 0.25;
export class Tiffin {
  constructor(root, boxes) {
    this.root = root;
    this.count = boxes.length;
    this.pieces = [...boxes, 'lid'].map((name, i) => {
      const el = make('img', { src: `/img/tiffin/${name}.webp`, alt: '', class: 'tiffin-piece', draggable: 'false', width: 640, height: 392 });
      el.style.zIndex = i;
      root.append(el);
      return { el, y: 0, x: 0, r: 0, o: 0, lid: name === 'lid' };
    });
    this.step = this.step.bind(this);
  }

  show(count) {
    this.count = count;
    this.quiet = 0;
    if (calm.matches) { for (const p of this.pieces) Object.assign(p, this.target(this.pieces.indexOf(p))); this.draw(); return; }
    animate(this.step);
  }

  // Boxes in the plan sit slightly apart; the rest wait above, out of sight.
  target(i) {
    const n = this.count, gap = 0.31;
    const base = -((n - 1) * gap + 0.36) / 2;
    if (this.pieces[i].lid) return { y: base + n * gap + 0.13, x: 0.05, r: 5, o: 1 };
    return i < n ? { y: base + i * gap, x: 0, r: 0, o: 1 } : { y: base + i * gap + 0.75, x: i % 2 ? 0.2 : -0.2, r: i % 2 ? 16 : -16, o: 0 };
  }

  step(dt) {
    let busy = 0;
    this.pieces.forEach((p, i) => {
      const t = this.target(i), k = 120 - i * 9;
      for (const key of ['y', 'x', 'r']) { spring(p, key, t[key], dt, k, 14); busy = Math.max(busy, Math.abs(p[`${key}V`]) * (key === 'r' ? 0.02 : 1), Math.abs(t[key] - p[key]) * (key === 'r' ? 0.02 : 1)); }
      p.o += (t.o - p.o) * Math.min(1, dt * 11);
    });
    this.draw();
    this.quiet = busy < 0.002 ? this.quiet + 1 : 0;
    if (this.quiet > 12) { halt(this.step); return false; }
    return true;
  }

  draw() {
    const w = this.root.clientWidth;
    const size = Math.min(w, this.root.clientHeight / (0.36 + 5 * 0.31 + 0.3));
    for (const p of this.pieces) {
      p.el.style.width = `${size.toFixed(1)}px`;
      p.el.style.opacity = p.o.toFixed(3);
      p.el.style.transform = `translate(-50%, -50%) translate(${(p.x * size).toFixed(1)}px, ${(-p.y * size).toFixed(1)}px) rotate(${p.r.toFixed(2)}deg)`;
    }
  }
}
