export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const calm = matchMedia('(prefers-reduced-motion: reduce)');
export const make = (tag, attrs = {}, ...kids) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v == null) continue;
    if (k === 'text') el.textContent = v; else if (v === true) el.setAttribute(k, ''); else el.setAttribute(k, v);
  }
  el.append(...kids.filter(Boolean));
  return el;
};
export const picture = (src, size) => make('img', { src, alt: '', width: size, height: size, draggable: 'false', decoding: 'async' });
// One loop for everything that moves. It sleeps when nothing is moving or on screen.
const running = new Set();
let frame = 0, last = 0;
const turn = (now) => {
  const dt = Math.min(0.034, (now - last) / 1000 || 0.016);
  last = now;
  for (const step of running) if (step(dt, now / 1000) === false) running.delete(step);
  frame = running.size ? requestAnimationFrame(turn) : 0;
};
export const animate = (step) => { running.add(step); if (!frame) { last = performance.now(); frame = requestAnimationFrame(turn); } };
export const halt = (step) => running.delete(step);
export const spring = (s, key, to, dt, k = 90, c = 13) => {
  const v = `${key}V`;
  s[v] = (s[v] || 0) + ((to - s[key]) * k - (s[v] || 0) * c) * dt;
  s[key] += s[v] * dt;
};
