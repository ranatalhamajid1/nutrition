import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { SITE, SERVICES } from './src/data/site.js';
import { sprite, cloth, border, mark } from './src/data/drawings.js';
import { food } from './src/data/foods.js';

const out = 'dist';
const version = createHash('sha256').update(['src/css/site.css', 'src/js/plate.js', 'src/js/site.js'].map((f) => readFileSync(f)).join('')).digest('hex').slice(0, 8);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const pic = (id, cls = '') => `<svg viewBox="0 0 100 100" aria-hidden="true"${cls ? ` class="${cls}"` : ''}><use href="/img/food.svg#${id}"/></svg>`;
const whatsapp = (text) => `${SITE.whatsapp}?text=${encodeURIComponent(text)}`;
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'";

const plate = ({ tray = true, start, id, example = '' }) => `
<div class="plate" data-plate data-start="${start.join(',')}"${example ? ` data-example="${esc(example)}"` : ''} id="${id}">
  <div class="plate-body">
    <svg class="plate-ring" data-ring viewBox="-110 -110 220 220" aria-hidden="true">
      <circle r="105" class="ring-back" pathLength="100"/>
      <circle r="105" data-part="veg" pathLength="100"/><circle r="105" data-part="grain" pathLength="100"/><circle r="105" data-part="protein" pathLength="100"/>
    </svg>
    <div class="plate-china" data-stage></div>
  </div>
  <div class="plate-read">
    <p class="kcal"><strong data-kcal>0</strong> kcal, roughly</p>
    <p data-macros></p>
    <p class="advice" data-advice aria-live="polite"></p>
    <p class="hidden" data-list aria-live="polite"></p>
    <ul class="key"><li class="k-veg">Vegetables</li><li class="k-grain">Roti and rice</li><li class="k-protein">Protein</li></ul>
  </div>
  ${tray ? `<div class="tray" data-tray role="group" aria-label="Foods to add"></div>` : ''}
</div>`;

const page = ({ path, title, description, body, cls = '', index = true }) => {
  const url = `${SITE.url}${path === 'index.html' ? '/' : `/${path}`}`;
  const link = (href, text) => `<a href="${href}"${`/${path}` === href ? ' aria-current="page"' : ''}>${text}</a>`;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${index ? `<link rel="canonical" href="${url}">` : '<meta name="robots" content="noindex">'}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE.url}/img/share.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#A80F3C">
<link rel="icon" href="/img/mark.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/rozha-one-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/site.css?v=${version}">
<script type="module" src="/js/site.js?v=${version}"></script>
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to the page</a>
<header class="top">
  <a class="brand" href="/"><img src="/img/mark.svg" alt="" width="40" height="40"><span>${SITE.brand}<small>Dietitian ${SITE.name}</small></span></a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" aria-label="Main">${link('/#help', 'What she helps with')}${link('/calculators.html', 'Calculators')}${link('/#maira', 'About')}<a class="button" href="/book.html"${path === 'book.html' ? ' aria-current="page"' : ''}>Book a consultation</a></nav>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="foot-in">
    <div><p class="foot-name">${SITE.name}</p><p>Dietitian, ${SITE.city}. Consultations in person and online.</p><p><a href="${whatsapp('Assalam-o-alaikum Maira, I would like to book a consultation.')}" target="_blank" rel="noopener">WhatsApp ${SITE.phone}</a></p></div>
    <nav aria-label="Services"><ul>${SERVICES.map((s) => `<li><a href="/services/${s.slug}.html">${s.name}</a></li>`).join('')}</ul></nav>
    <p class="small">This site gives general information. It does not replace advice from your doctor. Nothing you type or build here is saved or sent until you send it yourself on WhatsApp.</p>
  </div>
</footer>
</body>
</html>`;
};

const home = `
<section class="cloth hero">
  <div class="hero-in">
    <div class="hero-text">
      <h1>Your own food, in the right amounts</h1>
      <p class="lead">${SITE.name} is a dietitian in ${SITE.city}. She plans meals around roti, daal and sabzi, so the plan works at your own table.</p>
      <p class="actions"><a class="button light" href="/book.html">Book a consultation</a> <a class="plain" href="#plate">Build your plate</a></p>
    </div>
    ${plate({ id: 'plate', start: ['roti', 'daal', 'salad', 'palak', 'dahi'] })}
  </div>
</section>
<section class="help" id="help">
  <h2>What do you need help with?</h2>
  <ul class="katoris">${SERVICES.map((s) => `<li><a href="/services/${s.slug}.html"><span class="mini">${s.plate.slice(0, 4).map((f, i) => pic(f, `m${i}`)).join('')}</span><strong>${s.name}</strong><span>${s.line}</span></a></li>`).join('')}</ul>
</section>
<section class="steps" aria-labelledby="steps-h">
  <h2 id="steps-h">How a consultation goes</h2>
  <div class="thread" data-thread>
    <svg viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true"><defs><mask id="sewn" maskUnits="userSpaceOnUse" x="-20" y="0" width="1040" height="220"><path data-reveal d="M-10 60C120 -20 220 160 340 90S560 20 670 100S880 190 1010 70" pathLength="1"/></mask></defs><path class="stitch" mask="url(#sewn)" d="M-10 60C120 -20 220 160 340 90S560 20 670 100S880 190 1010 70"/></svg>
    <ol>
      <li><h3>Send a message</h3><p>Tell Maira what you need help with and which days suit you. It goes straight to her WhatsApp.</p></li>
      <li><h3>Talk about what you eat</h3><p>In person or on a call. Bring recent lab reports if you have them, and be honest about the biscuits.</p></li>
      <li><h3>Get your plan</h3><p>A meal plan in rotis, cups and spoons, with swaps. You check in, and it changes when your week does.</p></li>
    </ol>
  </div>
</section>
<section class="count">
  <div><h2>Work out your numbers</h2><p>Healthy weight for your height, daily energy and water. The weight ranges are the ones for South Asian adults, which are lower than the usual chart.</p><p><a class="button" href="/calculators.html">Open the calculators</a></p></div>
  <ul class="swap" aria-label="Foods with about the same carbohydrate">
    <li>${pic('roti')}<span>1 medium roti</span></li><li class="eq" aria-hidden="true">=</li>
    <li>${pic('chawal')}<span>two thirds of a cup of rice</span></li><li class="eq" aria-hidden="true">=</li>
    <li>${pic('seb')}${pic('seb')}<span>2 small apples</span></li>
    <li class="swap-note">Each has about 30 g of carbohydrate, or two exchanges.</li>
  </ul>
</section>
<section class="about" id="maira">
  <div class="about-mark"><img src="/img/mark.svg" alt="" width="260" height="260" loading="lazy"></div>
  <div><h2>${SITE.name}</h2><p class="lead">Maira is a dietitian based in ${SITE.city}. She works with people who have diabetes, PCOS or weight to lose, and with mothers, children, athletes and older adults.</p><p>Her degree is in ${SITE.degree}, and she has ${SITE.experience} of experience.</p><p>She sees people in ${SITE.city} and online. Plans are written in food exchanges, a method dietitians use so that one food can be traded for another without counting every calorie.</p><p><a class="button" href="/book.html">Book with Maira</a></p></div>
</section>
<section class="faq">
  <h2>Before you book</h2>
  ${[
    ['Can I do it online?', `Yes. Consultations are held online or in person in ${SITE.city}. You can say which you prefer when you book.`],
    ['Do I have to stop eating roti or rice?', 'Usually not. Most plans change how much you eat and what you eat with it.'],
    ['What should I bring?', 'Recent lab reports, a list of your medicines, and a rough idea of what you ate over the last three days.'],
    ['I have diabetes or a kidney condition. Is this safe for me?', 'Tell Maira about it in your first message, and keep seeing your doctor. A meal plan works alongside your treatment and never replaces it.'],
  ].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}
</section>`;

const list = (xs) => `<ul class="ticks">${xs.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const service = (s, i) => {
  const next = SERVICES[(i + 1) % SERVICES.length];
  return `
<section class="cloth service-top"><div class="hero-in"><div class="hero-text"><p class="back"><a href="/#help">All services</a></p><h1>${s.name}</h1><p class="lead">${s.line}</p><p class="actions"><a class="button light" href="/book.html?for=${s.slug}">Book a consultation</a></p></div>${plate({ id: 'plate', start: s.plate, example: `An example plate for ${s.name === 'PCOS' ? 'PCOS' : s.name.toLowerCase()}. Add or take off food to see what changes.` })}</div></section>
<section class="service-text">
  <p class="plate-note"><strong>About this plate.</strong> ${s.plateNote} It is an example. Yours will depend on you.</p>
  <p class="intro">${s.intro}</p>
  <div class="two"><div><h2>What Maira looks at</h2>${list(s.looks)}</div><div><h2>What your plan has</h2>${list(s.plan)}</div></div>
  <p class="care"><strong>Please note.</strong> ${s.care}</p>
  <p class="next"><a class="button" href="/book.html?for=${s.slug}">Book for ${s.name === 'PCOS' ? 'PCOS' : s.name.toLowerCase()}</a> <a href="/services/${next.slug}.html">Next: ${next.name}</a></p>
</section>`;
};

const field = (id, label, extra, hint = '') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" ${extra}>${hint ? `<small>${hint}</small>` : ''}<p class="error" id="${id}-error" hidden></p></div>`;
const calculators = `
<section class="tool-head"><h1>Work out your numbers</h1><p class="lead">For adults who are not pregnant. The sums happen on your own phone or computer and are not saved.</p></section>
<section class="tool">
  <form id="calc" novalidate>
    <fieldset class="pick"><legend>Sex</legend><label><input type="radio" name="sex" value="female" checked> Female</label><label><input type="radio" name="sex" value="male"> Male</label></fieldset>
    ${field('age', 'Age', 'type="number" inputmode="numeric" min="18" max="100" value="30"')}
    ${field('height', 'Height in cm', 'type="number" inputmode="decimal" min="120" max="220" step="0.1" value="160"', '5 feet 3 inches is 160 cm')}
    ${field('weight', 'Weight in kg', 'type="number" inputmode="decimal" min="30" max="250" step="0.1" value="60"')}
    <div class="field"><label for="activity">How active are you?</label><select id="activity" name="activity"><option value="low">Mostly sitting</option><option value="light" selected>Light exercise, 1 to 3 days a week</option><option value="moderate">Exercise 3 to 5 days a week</option><option value="high">Hard exercise most days</option></select></div>
  </form>
  <div class="results" id="results" aria-live="polite">
    <div class="tape"><p class="big"><span>BMI</span> <strong data-out="bmi">0</strong></p><p data-out="band"></p>
      <div class="ruler" data-ruler aria-hidden="true"><div class="ruler-strip"></div><i class="ruler-pin"></i></div></div>
    <dl><div><dt>Usual weight for your height</dt><dd data-out="range"></dd></div><div><dt>Energy to stay at this weight</dt><dd data-out="energy"></dd></div><div><dt>Energy at complete rest</dt><dd data-out="rest"></dd></div><div><dt>Water, including food and chai</dt><dd data-out="water"></dd></div></dl>
    <p class="small">BMI cannot tell muscle from fat, and these are averages. Do not cut your food based on them alone.</p>
    <p><a class="button" data-out="send" href="/book.html">Ask Maira about these</a></p>
  </div>
</section>
<section class="how"><h2>Where the numbers come from</h2><p>Energy uses the Mifflin-St Jeor equation times an activity factor. Weight ranges use the World Health Organization's 2004 cut-offs for Asian adults: 18.5 to 22.9 is usual, 23 and over is raised, 27.5 and over is high. Water is about 33 ml for each kilogram.</p></section>`;

const book = `
<section class="tool-head"><h1>Book a consultation</h1><p class="lead">Fill this in and WhatsApp opens with your message ready. Maira replies there to agree a time.</p></section>
<section class="tool book">
  <form id="book" novalidate>
    ${field('name', 'Your name', 'type="text" autocomplete="name" maxlength="60" required')}
    <div class="field"><label for="for">What do you need help with?</label><select id="for" name="for">${SERVICES.map((s) => `<option value="${s.slug}">${s.name}</option>`).join('')}<option value="other">Something else</option></select></div>
    <fieldset class="pick"><legend>How would you like to meet?</legend><label><input type="radio" name="how" value="online" checked> Online</label><label><input type="radio" name="how" value="in person in ${SITE.city}"> In person, ${SITE.city}</label></fieldset>
    <fieldset class="pick days"><legend>Days that suit you</legend>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<label><input type="checkbox" name="day" value="${d}"> ${d}</label>`).join('')}</fieldset>
    <div class="field"><label for="note">Anything she should know? (optional)</label><textarea id="note" name="note" rows="4" maxlength="500"></textarea><small>Leave out private medical details here. You can share them when you talk.</small></div>
  </form>
  <div class="bubble-side"><h2>Your message</h2><p class="bubble" id="preview" aria-live="polite"></p><p><a class="button" id="send" href="${SITE.whatsapp}" target="_blank" rel="noopener">Open WhatsApp</a></p><p class="small">You press send in WhatsApp yourself. This site keeps no copy.</p></div>
</section>`;

const missing = `<section class="cloth lost"><div class="hero-in"><div class="hero-text"><h1>This plate is empty</h1><p class="lead">There is no page at this address.</p><p class="actions"><a class="button light" href="/">Go to the home page</a></p></div><div class="empty-plate" aria-hidden="true"></div></div></section>`;

await rm(out, { recursive: true, force: true });
await mkdir(`${out}/services`, { recursive: true });
await mkdir(`${out}/data`, { recursive: true });
await Promise.all([cp('src/css', `${out}/css`, { recursive: true }), cp('src/js', `${out}/js`, { recursive: true }), cp('src/fonts', `${out}/fonts`, { recursive: true }), cp('src/img', `${out}/img`, { recursive: true })]);
await Promise.all([cp('src/data/foods.js', `${out}/data/foods.js`), cp('src/data/formulas.js', `${out}/data/formulas.js`)]);
await Promise.all(Object.entries({ food: sprite(), cloth: cloth(), border: border(), mark: mark() }).map(([k, v]) => writeFile(`${out}/img/${k}.svg`, v)));

for (const s of SERVICES) s.plate.forEach((id) => { if (!food(id)) throw new Error(`${s.slug}: no food called ${id}`); });
const pages = [
  { path: 'index.html', title: `${SITE.name}, dietitian in ${SITE.city} | ${SITE.brand}`, description: `Meal plans around roti, daal and sabzi from dietitian ${SITE.name}, ${SITE.city}. Build a plate, check your numbers and book on WhatsApp.`, body: home, cls: 'home' },
  { path: 'calculators.html', title: `Healthy weight, energy and water calculators | ${SITE.brand}`, description: 'BMI with South Asian ranges, daily energy and water, worked out on your own device.', body: calculators },
  { path: 'book.html', title: `Book a consultation with ${SITE.name} | ${SITE.brand}`, description: `Book dietitian ${SITE.name} online or in ${SITE.city} through WhatsApp.`, body: book },
  { path: '404.html', title: `Page not found | ${SITE.brand}`, description: 'There is no page here.', body: missing, index: false },
  ...SERVICES.map((s, i) => ({ path: `services/${s.slug}.html`, title: `${s.name}: dietitian in ${SITE.city} | ${SITE.brand}`, description: s.line, body: service(s, i) })),
];
await Promise.all(pages.map((p) => writeFile(`${out}/${p.path}`, page(p))));
await writeFile(`${out}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
await writeFile(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.filter((p) => p.index !== false).map((p) => `<url><loc>${SITE.url}/${p.path === 'index.html' ? '' : p.path}</loc></url>`).join('')}</urlset>`);
console.log(`Built ${pages.length} pages in ${out}/`);
