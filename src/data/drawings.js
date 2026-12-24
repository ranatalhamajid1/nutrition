// Every food is drawn here from above, in a 100 x 100 box, so there are no stock photos.
function random(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
const n = (v) => Number(v.toFixed(1));

function blob(cx, cy, r, wobble, points, seed) {
  const rnd = random(seed);
  const p = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2;
    const d = r * (1 - wobble + rnd() * wobble * 2);
    return [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
  });
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(p[points - 1], p[0]);
  let d = `M${n(start[0])} ${n(start[1])}`;
  p.forEach((pt, i) => {
    const m = mid(pt, p[(i + 1) % points]);
    d += `Q${n(pt[0])} ${n(pt[1])} ${n(m[0])} ${n(m[1])}`;
  });
  return `${d}Z`;
}
function scatter(count, radius, seed, draw) {
  const rnd = random(seed);
  let out = '';
  for (let i = 0; i < count; i += 1) {
    const a = rnd() * Math.PI * 2;
    const d = Math.sqrt(rnd()) * radius;
    out += draw(n(50 + Math.cos(a) * d), n(50 + Math.sin(a) * d), rnd, i);
  }
  return out;
}
const bowl = (fill, inside) =>
  `<circle cx="50" cy="50" r="49" fill="#8E9AA3"/><circle cx="50" cy="50" r="47" fill="#DCE3E7"/><circle cx="50" cy="50" r="41" fill="#A9B4BB"/><circle cx="50" cy="51" r="39.500" fill="${fill}"/>${inside}<path d="M12 36A41 41 0 0 1 36 12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;

const roti = () =>
  `<path d="${blob(50, 50, 49, 0.02, 14, 7)}" fill="#C98F45"/><path d="${blob(50, 50, 46, 0.02, 14, 9)}" fill="#EBC27F"/>` +
  scatter(13, 37, 31, (x, y, r, i) => `<path d="${blob(x, y, 3 + r() * 5, 0.25, 7, 40 + i)}" fill="${i % 3 ? '#C98A43' : '#8A5423'}" opacity="${n(0.55 + r() * 0.35)}"/>`) +
  `<path d="M22 60Q30 78 50 80" fill="none" stroke="#F7DDAC" stroke-width="3" stroke-linecap="round"/>`;

const chawal = () =>
  `<path d="${blob(50, 50, 48, 0.06, 13, 3)}" fill="#D9D3C0"/><path d="${blob(50, 49, 45, 0.06, 13, 3)}" fill="#F6F2E6"/>` +
  scatter(74, 41, 17, (x, y, r, i) => {
    const a = Math.round(r() * 180);
    return `<rect x="${n(x - 5)}" y="${n(y - 1.6)}" width="10" height="3.200" rx="1.600" transform="rotate(${a} ${x} ${y})" fill="${i % 11 === 0 ? '#F0B429' : i % 2 ? '#fff' : '#E6DFCB'}"/>`;
  }) +
  scatter(5, 28, 5, (x, y, r) => `<rect x="${n(x - 3)}" y="${n(y - 1)}" width="6" height="2" rx="1" transform="rotate(${Math.round(r() * 180)} ${x} ${y})" fill="#6B4226"/>`);

const daal = () =>
  bowl(
    '#E7A51C',
    `<path d="${blob(46, 47, 25, 0.14, 9, 12)}" fill="#F3BE43"/>` +
      scatter(9, 27, 61, (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="4.500" ry="2" transform="rotate(${Math.round(r() * 180)} ${x} ${y})" fill="#8C4A12"/>`) +
      `<path d="M36 60Q50 50 64 62" fill="none" stroke="#B3201F" stroke-width="5" stroke-linecap="round"/><path d="M63 62l5-3" stroke="#3F6B2A" stroke-width="3" stroke-linecap="round"/>` +
      scatter(6, 24, 88, (x, y) => `<path d="M${x} ${y}q4-6 8-1q-3 6-8 1Z" fill="#3E8E41"/>`)
  );

const chana = () =>
  bowl(
    '#A9531C',
    scatter(25, 32, 44, (x, y, r, i) => `<circle cx="${x}" cy="${y}" r="5.600" fill="${i % 3 ? '#E0AE64' : '#CF9447'}"/><path d="M${n(x - 2)} ${n(y - 2.500)}q2-1.500 4 0" stroke="#F6DBA8" stroke-width="1.400" fill="none" stroke-linecap="round"/>`) +
      scatter(5, 26, 19, (x, y) => `<path d="M${x} ${y}q4-6 8-1q-3 6-8 1Z" fill="#3E8E41"/>`)
  );

const murgh = () =>
  `<path d="M66 66L88 88" stroke="#B9AE98" stroke-width="13" stroke-linecap="round"/><path d="M66 66L88 88" stroke="#F4ECDA" stroke-width="9" stroke-linecap="round"/><circle cx="86" cy="93" r="6" fill="#F4ECDA"/><circle cx="93" cy="86" r="6" fill="#F4ECDA"/>` +
  `<path d="M12 40C8 16 36 2 56 12C78 22 84 48 74 68C68 80 52 78 40 72C24 66 14 56 12 40Z" fill="#8F3411"/><path d="M16 38C14 18 38 7 55 16C74 26 78 48 69 63C62 73 50 70 40 65C26 59 18 50 16 38Z" fill="#C65A1B"/>` +
  `<path d="M26 30L44 58M38 22L58 54M52 20L68 46" stroke="#7A2A0C" stroke-width="4.500" stroke-linecap="round"/><path d="M22 34Q26 22 38 18" fill="none" stroke="#F09A54" stroke-width="4" stroke-linecap="round"/>`;

const kabab = () =>
  [0, 1]
    .map((i) => {
      const y = 33 + i * 34;
      return `<g transform="rotate(-24 50 50)"><rect x="2" y="${y - 13}" width="96" height="27" rx="13" fill="#5C2409"/><rect x="4" y="${y - 12}" width="92" height="22" rx="11" fill="#94401A"/>${[18, 34, 50, 66, 82].map((x) => `<path d="M${x} ${y - 10}q-5 9 0 18" stroke="#5C2409" stroke-width="3.500" fill="none"/>`).join('')}<path d="M14 ${y - 7}H60" stroke="#C8713C" stroke-width="3" stroke-linecap="round"/></g>`;
    })
    .join('');

const anda = () =>
  `<g transform="rotate(-18 50 50)"><ellipse cx="29" cy="50" rx="27" ry="37" fill="#D5DADC"/><ellipse cx="28" cy="49" rx="25" ry="35" fill="#fff"/><circle cx="28" cy="54" r="15" fill="#E79A12"/><circle cx="27" cy="53" r="12" fill="#F9BE2E"/><ellipse cx="73" cy="50" rx="26" ry="37" fill="#D5DADC"/><ellipse cx="72" cy="49" rx="24" ry="35" fill="#fff"/><circle cx="72" cy="54" r="15" fill="#E79A12"/><circle cx="71" cy="53" r="12" fill="#F9BE2E"/><path d="M22 46l4 3M66 48l4-2M75 58l3 2" stroke="#7A2A0C" stroke-width="2" stroke-linecap="round"/></g>`;

const palak = () =>
  `<path d="${blob(50, 50, 48, 0.09, 12, 23)}" fill="#1E4F27"/>` +
  scatter(26, 35, 72, (x, y, r, i) => `<path d="M${x} ${y}c7-12 19-8 18 2c-2 10-13 10-18-2Z" transform="rotate(${Math.round(r() * 360)} ${x} ${y})" fill="${['#2F7D3B', '#3F9548', '#256B33'][i % 3]}" stroke="#1E4F27" stroke-width="1"/>`) +
  scatter(5, 26, 13, (x, y) => `<rect x="${n(x - 5)}" y="${n(y - 4)}" width="10" height="8" rx="2" fill="#FFF6E0"/>`);

const salad = () => {
  const cucumber = (x, y, r = 15) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#2F7D3B"/><circle cx="${x}" cy="${y}" r="${r - 2}" fill="#DDF0BC"/>${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="${x}" cy="${y - r / 2.4}" rx="1.200" ry="2.800" transform="rotate(${a} ${x} ${y})" fill="#9CC66B"/>`).join('')}`;
  const tomato = (x, y) =>
    `<circle cx="${x}" cy="${y}" r="14" fill="#C4221C"/><circle cx="${x}" cy="${y}" r="11.500" fill="#EE5A43"/>${[0, 90, 180, 270].map((a) => `<path d="M${x} ${y - 9}q4 4 0 7q-4-3 0-7Z" transform="rotate(${a + 45} ${x} ${y})" fill="#FBC1A2"/>`).join('')}`;
  const onion = (x, y) => [11, 7.5, 4].map((r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#9B3A83" stroke-width="2"/>`).join('');
  return `<path d="${blob(50, 50, 47, 0.1, 15, 51)}" fill="#6DB33F"/><path d="${blob(50, 50, 38, 0.12, 13, 52)}" fill="#9BD05E"/>${cucumber(30, 30)}${tomato(66, 28)}${cucumber(72, 60)}${tomato(35, 66)}${onion(52, 48)}${cucumber(54, 80, 12)}<path d="M80 80l10 8" stroke="#F5B301" stroke-width="5" stroke-linecap="round"/>`;
};

const dahi = () =>
  bowl('#FBFBF6', `<path d="M26 50a24 24 0 1 1 24 24a17 17 0 1 1 14-26" fill="none" stroke="#DCDDD2" stroke-width="4" stroke-linecap="round"/>${scatter(12, 26, 27, (x, y) => `<circle cx="${x}" cy="${y}" r="1.500" fill="#8A5A2B"/>`)}<path d="M58 66c5-7 12-4 11 1c-2 6-8 5-11-1Z" fill="#3E8E41"/>`);

const seb = () =>
  `<path d="M50 14C74 2 98 22 94 52C90 82 68 100 50 92C32 100 10 82 6 52C2 22 26 2 50 14Z" fill="#8F1029"/><path d="M49 17C70 7 92 24 88 51C84 77 66 92 50 86C35 92 16 76 12 51C8 25 30 8 49 17Z" fill="#CF1F3D"/><path d="M22 34Q26 22 38 20" fill="none" stroke="#F58CA0" stroke-width="5" stroke-linecap="round"/><path d="M50 26q-1-12 4-18" fill="none" stroke="#5B3414" stroke-width="5" stroke-linecap="round"/><path d="M54 16q14-14 26-4q-12 12-26 4Z" fill="#4B9A3C"/><ellipse cx="50" cy="26" rx="13" ry="5" fill="#8F1029"/>`;

const khajoor = () =>
  [[30, 32, -30], [64, 38, 25], [46, 72, -8]]
    .map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="27" ry="16" fill="#3E1A0C"/><ellipse cx="${x - 1}" cy="${y - 1}" rx="24" ry="13" fill="#6B2F14"/><path d="M${x - 17} ${y - 3}q17-8 32 0M${x - 15} ${y + 4}q15 6 28 1" fill="none" stroke="#3E1A0C" stroke-width="2"/><path d="M${x - 14} ${y - 7}q8-4 15-3" stroke="#B0683B" stroke-width="3" fill="none" stroke-linecap="round"/></g>`)
    .join('');

export const DRAWINGS = { roti, chawal, daal, chana, murgh, kabab, anda, palak, salad, dahi, seb, khajoor };

export const sprite = () =>
  `<svg xmlns="http://www.w3.org/2000/svg">${Object.entries(DRAWINGS)
    .map(([id, draw]) => `<symbol id="${id}" viewBox="0 0 100 100">${draw()}</symbol>`)
    .join('')}</svg>`;

// A pomegranate, block printed. It is the mark of the site and the pattern on the cloth.
export const ANAR =
  'M50 24C46 18 40 14 36 5C42 9 45 9 46 3C48 8 52 8 54 3C55 9 58 9 64 5C60 14 54 18 50 24ZM50 27C76 25 90 42 88 61C86 82 69 96 50 96C31 96 14 82 12 61C10 42 24 25 50 27ZM50 37C44 46 44 58 50 66C56 58 56 46 50 37ZM34 44C30 53 32 64 40 70C43 61 41 50 34 44ZM66 44C59 50 57 61 60 70C68 64 70 53 66 44ZM50 72C46 77 46 83 50 88C54 83 54 77 50 72ZM29 71C30 78 35 83 41 85C41 79 36 73 29 71ZM71 71C64 73 59 79 59 85C65 83 70 78 71 71Z';
const LEAF = 'M0 0C10-16 28-14 34 0C28 14 10 16 0 0ZM6 0H27';
const print = (x, y, s, fill, turn = 0) => `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${s}) translate(-50 -50)" d="${ANAR}" fill="${fill}" fill-rule="evenodd"/>`;
const leaf = (x, y, a, fill, s = 1) => `<path transform="translate(${x} ${y}) rotate(${a}) scale(${s})" d="${LEAF}" fill="${fill}" fill-rule="evenodd"/>`;

export const cloth = () => {
  const c = '#C22350';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" viewBox="0 0 220 220">${print(55, 55, 0.62, c)}${print(165, 165, 0.62, c, 180)}${[45, 135, 225, 315].map((a) => leaf(165, 55, a, c, 0.8) + leaf(55, 165, a, c, 0.8)).join('')}<circle cx="165" cy="55" r="5" fill="${c}"/><circle cx="55" cy="165" r="5" fill="${c}"/>${[0, 110].flatMap((x) => [0, 110].map((y) => `<circle cx="${x}" cy="${y}" r="3.500" fill="${c}"/><circle cx="${x + 110}" cy="${y + 110}" r="3.500" fill="${c}"/>`)).join('')}</svg>`;
};
export const border = () => {
  const y = '#F5B301';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="96" viewBox="0 0 120 96"><rect width="120" height="96" fill="#7E0A2E"/><rect y="6" width="120" height="4" fill="${y}"/><rect y="86" width="120" height="4" fill="${y}"/>${print(30, 49, 0.52, y)}${leaf(90, 48, 0, '#F7B9C8', 0.7)}${leaf(90, 48, 180, '#F7B9C8', 0.7)}${leaf(90, 48, 90, '#F7B9C8', 0.7)}${leaf(90, 48, 270, '#F7B9C8', 0.7)}${[0, 60, 120].map((x) => `<path d="M${x} 16l5 6l-5 6l-5-6ZM${x} 68l5 6l-5 6l-5-6Z" fill="#fff"/>`).join('')}</svg>`;
};
export const mark = () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${ANAR}" fill="#A80F3C" fill-rule="evenodd"/></svg>`;
