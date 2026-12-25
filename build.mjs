import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { SITE, SERVICES } from './src/data/site.js';
import { PLANS, rupees } from './src/data/plans.js';
import { CALCULATORS, GROUPS } from './src/data/calculators.js';
import { food } from './src/data/foods.js';
import { KEEP_DAYS } from './src/data/send.js';

const out = 'dist';
const version = createHash('sha256').update(['src/css/site.css', ...readdirSync('src/js').map((f) => `src/js/${f}`), ...readdirSync('src/data').map((f) => `src/data/${f}`)].map((f) => readFileSync(f)).join('')).digest('hex').slice(0, 8);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const pic = (id, cls = '') => `<img src="/img/food/${id}.webp" alt="" width="260" height="260" loading="lazy"${cls ? ` class="${cls}"` : ''}>`;
const newTab = 'target="_blank" rel="noopener"';
const social = `<a href="${SITE.instagram}" ${newTab}>Instagram</a> <a href="${SITE.linkedin}" ${newTab}>LinkedIn</a>`;
const CSP = `default-src 'none'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; img-src 'self'; font-src 'self' https://fonts.gstatic.com; connect-src ${SITE.records}; base-uri 'none'; form-action 'none'`;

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
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:type" content="website"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE.url}/img/share.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#EFF1EA">
<link rel="icon" href="/img/mark.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Caslon+Condensed:ital,wght@0,400..700;1,400..700&amp;display=swap">
<link rel="stylesheet" href="/css/site.css?v=${version}">
<script type="module" src="/js/site.js?v=${version}"></script>
</head>
<body class="${cls}">
<a class="skip" href="#main">Skip to the page</a>
<header class="top">
  <a class="brand" href="/"><img src="/img/mark.svg" alt="" width="40" height="40"><span>${SITE.brand}<small>Dietitian ${SITE.name}</small></span></a>
  <button class="menu" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav id="nav" aria-label="Main">${link('/#help', 'Services')}${link('/plans.html', 'Plans')}${link('/calculators.html', 'Calculators')}${link('/#maira', 'About')}<a class="button" href="/book.html"${path === 'book.html' ? ' aria-current="page"' : ''}>Book a consultation</a></nav>
</header>
<main id="main">
${body}
</main>
<footer class="foot">
  <div class="foot-in">
    <div><p class="foot-name">${SITE.name}</p><p>Dietitian, ${SITE.city}. Consultations in person and online.</p><p class="social">${social}</p></div>
    <nav aria-label="Services"><ul>${SERVICES.map((s) => `<li><a href="/services/${s.slug}.html">${s.name}</a></li>`).join('')}</ul></nav>
    <p class="small">This site gives general information. It does not replace advice from your doctor. Nothing you type or build here is saved unless you send it yourself. <a href="/privacy.html">How your details are kept</a></p>
  </div>
</footer>
</body>
</html>`;
};

const planList = (open) => `<div class="plans" data-plans>
  <div class="plans-show"><div class="tiffin" data-tiffin="${PLANS.map((p) => p.box).join(',')}" aria-hidden="true"></div></div>
  <div class="plans-list">${PLANS.map((p, i) => `<details name="plan" data-plan="${i + 1}"${p.id === open ? ' open' : ''}>
    <summary><span class="plan-name">${p.name}</span><span class="plan-price">${rupees(p.price)}<small> ${p.per}</small></span></summary>
    <div class="plan-body"><p>${p.line}</p>${i ? `<p class="plan-plus">Everything in ${PLANS[i - 1].name === 'First talk' ? 'the first talk' : `${PLANS[i - 1].name === 'Condition care' ? '' : 'the '}${PLANS[i - 1].name.toLowerCase()}`}, and</p>` : ''}<ul class="ticks">${p.adds.map((x) => `<li>${x}</li>`).join('')}</ul><p><a class="button" href="/book.html?plan=${p.id}">Ask for this plan</a></p></div>
  </details>`).join('')}
  <p class="small">Prices are in Pakistani rupees. Maira confirms the price and how to pay by message before anything starts.</p></div>
</div>`;

const FACE = { 'weight-loss': 'salad', pcos: 'chana', diabetes: 'daal', 'womens-nutrition': 'palak', pregnancy: 'dahi', child: 'seb', sports: 'murgh', senior: 'khajoor' };
const letters = [['S', -13, 1], ['E', 7, 2], ['H', 15, 3], ['A', -9, 4], ['T', 11, 5]];
const home = `
<section class="hero">
  <div class="stage" data-hero aria-hidden="true">${letters.map(([l, turn, i]) => `<span class="big-letter l${i}" data-letter="${turn}">${l}</span>`).join('')}</div>
  <div class="hero-say">
    <h1>Ghar ka <em>khana</em></h1>
    <div class="hero-low">
      <div><p class="lead">Meal plans built on the food you already cook, from ${SITE.name}, a dietitian in ${SITE.city}.</p>
      <p class="actions"><a class="button" href="/book.html">Book a consultation</a> <a href="/plans.html">See the plans</a></p></div>
      <ul class="rows">${[['weight-loss', 'salad'], ['diabetes', 'daal'], ['pcos', 'chana'], ['pregnancy', 'dahi']].map(([slug, f]) => `<li><a href="/services/${slug}.html">${SERVICES.find((s) => s.slug === slug).name}${pic(f)}</a></li>`).join('')}</ul>
    </div>
  </div>
</section>
<section class="help" id="help">
  <h2>What do you need help with?</h2>
  <ul class="help-list">${SERVICES.map((s) => `<li><a href="/services/${s.slug}.html">${pic(FACE[s.slug])}<span><strong>${s.name}</strong>${s.line}</span></a></li>`).join('')}</ul>
</section>
<section class="table" aria-labelledby="table-h"><div class="table-in">
  <div class="table-say"><h2 id="table-h">Build your plate</h2><p class="lead">Tap a food to put it down. Drag it around, or tap it again to take it off. The ring shows how the plate is shared.</p></div>
  ${plate({ id: 'plate', start: ['roti', 'daal', 'salad', 'palak', 'dahi'] })}
</div></section>
<section class="plans-part" id="plans">
  <div class="part-head"><h2>Five plans, one tiffin</h2><p class="lead">Each plan adds a box to the one before it. Start small and add more when you need it.</p></div>
  ${planList('monthly')}
</section>
<section class="count" aria-labelledby="count-h">
  <div class="part-head"><h2 id="count-h">Work out your numbers</h2><p class="lead">${CALCULATORS.length} calculators, in feet or centimetres, kilos or pounds. Try the first one here.</p></div>
  <div class="calc" data-calc="bmi" data-small></div>
  <ul class="calc-more">${['calories', 'weight-goal', 'macros', 'protein', 'pregnancy-weight', 'hba1c', 'ramadan-water', 'units'].map((c) => `<li><a href="/calculators/${c}.html">${CALCULATORS.find((x) => x.slug === c).name}</a></li>`).join('')}<li><a class="button" href="/calculators.html">All ${CALCULATORS.length} calculators</a></li></ul>
</section>
<section class="about" id="maira">
  <div class="about-pic" aria-hidden="true"><img src="/img/tiffin/anar.webp" alt="" width="359" height="363" loading="lazy" class="a1"><img src="/img/tiffin/mint.webp" alt="" width="221" height="291" loading="lazy" class="a2"><img src="/img/tiffin/lemon.webp" alt="" width="363" height="362" loading="lazy" class="a3"></div>
  <div><h2>${SITE.name}</h2><p class="lead">Maira is a dietitian based in ${SITE.city}. She works with people who have diabetes, PCOS or weight to lose, and with mothers, children, athletes and older adults.</p><p>Her degree is in ${SITE.degree}, and she has ${SITE.experience} of experience.</p><p>She sees people in ${SITE.city} and online. Plans are written in food exchanges, a method dietitians use so that one food can be traded for another without counting every calorie.</p><p class="actions"><a class="button" href="/book.html">Book with Maira</a> ${social}</p></div>
</section>
<section class="steps" aria-labelledby="steps-h">
  <h2 id="steps-h">How a consultation goes</h2>
  <ol>
    <li><h3>Send a message</h3><p>Tell Maira what you need help with and which days suit you. You send it to her on Instagram or LinkedIn.</p></li>
    <li><h3>Talk about what you eat</h3><p>In person or on a call. Bring recent lab reports if you have them, and be honest about the biscuits.</p></li>
    <li><h3>Get your plan</h3><p>A meal plan in rotis, cups and spoons, with swaps. You check in, and it changes when your week does.</p></li>
  </ol>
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

const yes = '<span class="yes">Yes</span>', no = '<span class="no">No</span>';
const compare = [['Talk with Maira', yes, yes, yes, yes, yes], ['Meal plan', no, '14 days', 'Whole month', 'Whole month, renewed every 2 weeks', '3 months, renewed every 2 weeks'], ['Check-ins', no, 'One', 'Every week', 'Every week', 'Every week'], ['Questions by message', no, no, yes, yes, yes], ['Lab reports read', no, no, no, yes, yes], ['Ramadan, weddings, travel', no, no, no, no, yes]];
const plansPage = `
<section class="page-head"><h1>Five plans, <em>one tiffin</em></h1><p class="lead">Each plan adds a box to the one before it. Open one to see what goes in.</p></section>
<section class="plans-part">${planList('first-talk')}</section>
<section class="compare" aria-labelledby="compare-h"><h2 id="compare-h">Side by side</h2>
  <div class="scroll" tabindex="0" role="region" aria-labelledby="compare-h"><table><thead><tr><th scope="col"><span class="hidden">What you get</span></th>${PLANS.map((p) => `<th scope="col">${p.name}<small>${rupees(p.price)} ${p.per}</small></th>`).join('')}</tr></thead><tbody>${compare.map(([h, ...c]) => `<tr><th scope="row">${h}</th>${c.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>
<section class="faq"><h2>About the plans</h2>${[
  ['Which one should I pick?', 'If you are not sure, start with the first talk. Maira will tell you if you need more, and if you do not.'],
  ['Can I move to a bigger plan later?', 'Yes. Send Maira a message and she will work out the change with you.'],
  ['I have diabetes, PCOS or I am pregnant.', 'Choose condition care or three months, so that your reports and medicine times are part of the plan. Keep seeing your doctor.'],
].map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</section>`;

const list = (xs) => `<ul class="ticks">${xs.map((x) => `<li>${x}</li>`).join('')}</ul>`;
const TOOLS = { 'weight-loss': ['weight-goal', 'calories', 'bmi', 'waist'], pcos: ['waist', 'glycemic-load', 'calories', 'fibre'], diabetes: ['hba1c', 'blood-sugar', 'glycemic-load', 'waist'], 'womens-nutrition': ['nutrients', 'protein', 'caffeine', 'body-fat'], pregnancy: ['pregnancy-weight', 'pregnancy-calories', 'caffeine', 'nutrients'], child: ['child-calories', 'child-arm', 'units', 'water'], sports: ['macros', 'protein', 'exercise', 'water'], senior: ['protein', 'nutrients', 'cholesterol', 'salt'] };
const service = (s, i) => {
  const next = SERVICES[(i + 1) % SERVICES.length];
  const say = s.name === 'PCOS' ? 'PCOS' : s.name.toLowerCase();
  const tools = (TOOLS[s.slug] || []).map((c) => CALCULATORS.find((x) => x.slug === c));
  return `
<section class="table service-top"><div class="table-in"><div class="table-say"><p class="back"><a href="/#help">All services</a></p><h1>${s.name}</h1><p class="lead">${s.line}</p><p class="actions"><a class="button light" href="/book.html?for=${s.slug}">Book a consultation</a></p></div>${plate({ id: 'plate', start: s.plate, example: `An example plate for ${say}. Add or take off food to see what changes.` })}</div></section>
<section class="service-text">
  <p class="plate-note"><strong>About this plate.</strong> ${s.plateNote} It is an example. Yours will depend on you.</p>
  <p class="intro">${s.intro}</p>
  <div class="two"><div><h2>What Maira looks at</h2>${list(s.looks)}</div><div><h2>What your plan has</h2>${list(s.plan)}</div></div>
  <div class="tools"><h2>Calculators for this</h2><ul class="help-list">${tools.map((c) => `<li><a href="/calculators/${c.slug}.html"><span><strong>${c.name}</strong>${c.line}</span></a></li>`).join('')}</ul></div>
  <p class="care"><strong>Please note.</strong> ${s.care}</p>
  <p class="actions"><a class="button" href="/book.html?for=${s.slug}">Book for ${say}</a> <a href="/plans.html">See the plans</a> <a href="/services/${next.slug}.html">Next: ${next.name}</a></p>
</section>`;
};

const field = (id, label, extra, hint = '') => `<div class="field"><label for="${id}">${label}</label><input id="${id}" name="${id}" ${extra}>${hint ? `<small>${hint}</small>` : ''}<p class="error" id="${id}-error" hidden></p></div>`;
const calcIndex = `
<section class="page-head"><h1>Work out <em>your numbers</em></h1><p class="lead">${CALCULATORS.length} calculators in metric and imperial units. The sums happen on your own phone or computer. Nothing is saved unless you choose to send a result to Maira.</p>
  <div class="find"><label for="find">Find a calculator</label><input id="find" type="search" placeholder="sugar, weight, pregnancy" autocomplete="off"></div></section>
<section class="calc-index" data-index>${GROUPS.map((g) => `<div data-group><h2>${g}</h2><ul class="help-list">${CALCULATORS.filter((c) => c.group === g).map((c) => `<li><a href="/calculators/${c.slug}.html"><span><strong>${c.name}</strong>${c.line}</span></a></li>`).join('')}</ul></div>`).join('')}<p data-none hidden>Nothing by that name. Try a shorter word.</p></section>`;
const calcPage = (c) => `
<section class="calc-page">
  <nav class="calc-nav" aria-label="Calculators"><details data-calc-nav><summary>All calculators</summary>${GROUPS.map((g) => `<h2>${g}</h2><ul>${CALCULATORS.filter((x) => x.group === g).map((x) => `<li><a data-calc-link href="/calculators/${x.slug}.html"${x === c ? ' aria-current="page"' : ''}>${x.name}</a></li>`).join('')}</ul>`).join('')}</details></nav>
  <div class="calc-main"><h1 data-calc-name>${c.name}</h1><p class="lead" data-calc-line>${c.line}</p>
    <div class="calc" data-calc="${c.slug}"><noscript><p>This calculator needs JavaScript to run.</p></noscript></div>
    <div class="calc-foot"><p data-calc-care${c.care ? '' : ' hidden'}>${c.care || ''}</p><p class="small"><strong>Where this comes from.</strong> <span data-calc-source>${c.source}</span></p></div></div>
</section>`;

const book = `
<section class="page-head"><h1>Book a <em>consultation</em></h1><p class="lead">Fill this in and your message is written for you. Send it to Maira on Instagram or LinkedIn, and she replies there to agree a time.</p></section>
<section class="tool book">
  <form id="book" novalidate>
    ${field('name', 'Your name', 'type="text" autocomplete="name" maxlength="60" required')}
    <div class="field"><label for="for">What do you need help with?</label><select id="for" name="for">${SERVICES.map((s) => `<option value="${s.slug}">${s.name}</option>`).join('')}<option value="other">Something else</option></select></div>
    <div class="field"><label for="plan">Which plan?</label><select id="plan" name="plan"><option value="">Not sure yet</option>${PLANS.map((p) => `<option value="${p.id}">${p.name}, ${rupees(p.price)} ${p.per}</option>`).join('')}</select></div>
    <fieldset class="pick"><legend>How would you like to meet?</legend><label><input type="radio" name="how" value="online" checked> Online</label><label><input type="radio" name="how" value="in person in ${SITE.city}"> In person, ${SITE.city}</label></fieldset>
    <fieldset class="pick days"><legend>Days that suit you</legend>${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => `<label><input type="checkbox" name="day" value="${d}"> ${d}</label>`).join('')}</fieldset>
    <div class="field"><label for="note">Anything she should know? (optional)</label><textarea id="note" name="note" rows="4" maxlength="500"></textarea><small>Leave out private medical details here. You can share them when you talk.</small></div>
  </form>
  <div class="bubble-side"><h2>Your message</h2><p class="bubble" id="preview" aria-live="polite"></p><div class="send"><a class="button" data-send="Instagram" href="${SITE.instagramChat}" ${newTab}>Copy and open Instagram</a><a class="button line" data-send="LinkedIn" href="${SITE.linkedin}" ${newTab}>Copy and open LinkedIn</a></div><p class="sent" id="sent" role="status"></p><p class="small">The button copies your message. Paste it in the chat and press send. This site keeps no copy.</p></div>
</section>`;

const privacy = `
<section class="page-head"><h1>How your details <em>are kept</em></h1><p class="lead">You can use every page and calculator without giving your name. Nothing is saved unless you press “Send to Maira”.</p></section>
<section class="plain-text">
  <h2>What is saved when you send</h2>${list(['Your name', 'Your Instagram name or phone number', 'The numbers you typed in that calculator, and its result', 'The day and time, and that you agreed'])}
  <h2>What it is for</h2><p>Maira uses it to talk to you about your numbers. It is not used for adverts.</p>
  <h2>Who can see it</h2><p>Maira, on a private page behind a password. The person who looks after this website can also reach the records, only to keep them working. They are held by two hosting companies, Render and MongoDB Atlas, on servers that may be outside Pakistan.</p>
  <h2>How long it is kept</h2><p>${KEEP_DAYS === 365 ? 'One year' : `${KEEP_DAYS} days`}. After that it is deleted by itself.</p>
  <h2>How to have it deleted sooner</h2><p>Message Maira on <a href="${SITE.instagramChat}" ${newTab}>Instagram</a> or <a href="${SITE.linkedin}" ${newTab}>LinkedIn</a> with the name and contact you sent. You can also ask her what she has about you, or ask her to correct it.</p>
  <h2>Children</h2><p>If the numbers belong to a child, a parent or guardian should send them.</p>
  <h2>Other things to know</h2><p>This site sets no cookies and has no adverts or visitor counters. The headline font comes from Google, so Google sees that your browser asked for it. Booking messages go through Instagram or LinkedIn, under their own rules.</p>
</section>`;

const missing = `<section class="page-head lost"><h1>This tiffin is <em>empty</em></h1><p class="lead">There is no page at this address.</p><p class="actions"><a class="button" href="/">Go to the home page</a></p><img src="/img/tiffin/lid.webp" alt="" width="640" height="392"></section>`;

await rm(out, { recursive: true, force: true });
await mkdir(`${out}/services`, { recursive: true });
await mkdir(`${out}/calculators`, { recursive: true });
await Promise.all([cp('src/css', `${out}/css`, { recursive: true }), cp('src/js', `${out}/js`, { recursive: true }), cp('src/fonts', `${out}/fonts`, { recursive: true }), cp('src/img', `${out}/img`, { recursive: true })]);
await cp('src/data', `${out}/data`, { recursive: true });

for (const s of SERVICES) s.plate.forEach((id) => { if (!food(id)) throw new Error(`${s.slug}: no food called ${id}`); });
const pages = [
  { path: 'index.html', title: `${SITE.name}, dietitian in ${SITE.city} | ${SITE.brand}`, description: `Meal plans around roti, daal and sabzi from dietitian ${SITE.name}, ${SITE.city}. Build a plate, check your numbers and book a consultation.`, body: home, cls: 'home' },
  { path: 'plans.html', title: `Diet plans and prices | ${SITE.brand}`, description: `Five diet plans from dietitian ${SITE.name}, from ${rupees(PLANS[0].price)}. See what each one has.`, body: plansPage },
  { path: 'calculators.html', title: `${CALCULATORS.length} nutrition calculators in kg, lb, feet and cm | ${SITE.brand}`, description: 'BMI with South Asian ranges, calories, macros, protein, body fat, pregnancy, blood sugar, HbA1c and a unit converter.', body: calcIndex },
  ...CALCULATORS.map((c) => ({ path: `calculators/${c.slug}.html`, title: `${c.name} calculator | ${SITE.brand}`, description: c.line, body: calcPage(c) })),
  { path: 'book.html', title: `Book a consultation with ${SITE.name} | ${SITE.brand}`, description: `Book dietitian ${SITE.name} online or in ${SITE.city}, on Instagram or LinkedIn.`, body: book },
  { path: 'privacy.html', title: `How your details are kept | ${SITE.brand}`, description: 'What is saved when you send a calculator result to Maira, who sees it and how to have it deleted.', body: privacy },
  { path: '404.html', title: `Page not found | ${SITE.brand}`, description: 'There is no page here.', body: missing, index: false },
  ...SERVICES.map((s, i) => ({ path: `services/${s.slug}.html`, title: `${s.name}: dietitian in ${SITE.city} | ${SITE.brand}`, description: s.line, body: service(s, i) })),
];
await Promise.all(pages.map((p) => writeFile(`${out}/${p.path}`, page(p))));
await writeFile(`${out}/robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE.url}/sitemap.xml\n`);
await writeFile(`${out}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.filter((p) => p.index !== false).map((p) => `<url><loc>${SITE.url}/${p.path === 'index.html' ? '' : p.path}</loc></url>`).join('')}</urlset>`);
console.log(`Built ${pages.length} pages in ${out}/`);
