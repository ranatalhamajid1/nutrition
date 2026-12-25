import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { FOODS, nutrition, shares, advice } from '../src/data/foods.js';
import { CALCULATORS, GROUPS, check, startUnits, startValues } from '../src/data/calculators.js';
import { KINDS, CONVERT, convert, toBase, fromBase } from '../src/data/units.js';
import { PLANS } from '../src/data/plans.js';
import { SERVICES } from '../src/data/site.js';
import * as F from '../src/data/formulas.js';

execFileSync('node', ['build.mjs']);
const pages = ['index.html', 'plans.html', 'calculators.html', 'book.html', 'privacy.html', '404.html', ...['services', 'calculators'].flatMap((d) => readdirSync(`dist/${d}`).map((f) => `${d}/${f}`))];
const near = (a, b, by = 0.01) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test('every food has a picture and a portion', () => {
  for (const f of FOODS) {
    assert.ok(existsSync(`src/img/food/${f.id}.webp`), f.id);
    assert.ok(f.portion);
  }
});

test('exchange sums are right', () => {
  assert.deepEqual(nutrition(['roti']), { carbs: 30, protein: 6, fat: 2, kcal: 162 });
  assert.equal(nutrition(['murgh']).kcal, 219);
  assert.equal(nutrition([]).kcal, 0);
  // the swap shown on the home page: 1 roti, two thirds of a cup of rice, 2 apples
  assert.equal(nutrition(['roti']).carbs, 30);
  assert.equal(nutrition(['chawal']).carbs * (2 / 3), 30);
  assert.equal(nutrition(['seb', 'seb']).carbs, 30);
});

test('the plate gives sensible advice', () => {
  assert.equal(shares(['dahi']), null);
  assert.match(advice([]), /empty/);
  assert.match(advice(['roti', 'daal']), /No vegetables/);
  assert.match(advice(['roti', 'salad']), /No protein/);
  assert.match(advice(['roti', 'roti', 'chawal', 'daal', 'salad']), /too much/);
  assert.match(advice(['roti', 'daal', 'salad', 'palak']), /well shared/);
});

test('formulas match worked examples', () => {
  const p = { sex: 'female', age: 30, height: 160, weight: 60, activity: 'light' };
  assert.equal(F.bmi(60, 160).toFixed(1), '23.4');
  assert.equal(F.bmr(p), 1289);
  assert.equal(F.bmr({ ...p, sex: 'male' }), 1455);
  assert.deepEqual([18.4, 18.5, 22.9, 23, 27.4, 27.5].map((v) => F.bmiBand(v, 'asian')), ['under', 'usual', 'usual', 'raised', 'raised', 'high']);
  assert.deepEqual([24.9, 25, 29.9, 30].map((v) => F.bmiBand(v, 'world')), ['usual', 'raised', 'raised', 'high']);
  near(F.averageSugar(7), 154.2); near(F.a1cMmolMol(7), 53, 0.1); near(F.a1cFrom(154.2), 7);
  assert.equal(F.ldl(200, 50, 150), 120);
  assert.ok(!(F.ldl(300, 40, 420) > 0));
  near(F.IDEAL.Devine('male', 177.8), 73, 0.1); near(F.IDEAL.Devine('female', 162.56), 54.7, 0.1);
  near(F.bodyFat({ sex: 'male', height: 178, waist: 86, neck: 38, hip: 0 }), 17.1, 1);
});

test('units go there and back', () => {
  near(toBase('height', 'ftin', [5, 6]), 167.64); near(toBase('weight', 'lb', 150), 68.04); near(toBase('weight', 'st', [10, 7]), 66.68);
  near(toBase('glucose', 'mmol', 7), 126, 0.2); near(toBase('energy', 'kj', 4184), 1000, 0.5);
  for (const [kind, k] of Object.entries(KINDS)) for (const u of k.units) for (const v of { height: [120, 160, 200], weight: [30, 64, 150], length: [10, 84, 120], energy: [800, 1800], glucose: [54, 105, 400], cholesterol: [60, 195], triglycerides: [40, 150], salt: [1, 6] }[kind]) near(toBase(kind, u.id, fromBase(kind, u.id, v)), v, v * 0.03);
  const all = Object.fromEntries(convert('Weight', 'kilogram', 1));
  near(all.pound, 2.20462, 0.0001); near(all.gram, 1000);
  for (const kind of Object.keys(CONVERT)) for (const u of Object.keys(CONVERT[kind])) near(convert(kind, u, 5).find(([x]) => x === u)[1], 5, 1e-9);
});

const say = (r) => JSON.stringify(r);
test('every calculator answers in every unit, at every end and for every choice', () => {
  assert.equal(new Set(CALCULATORS.map((c) => c.slug)).size, CALCULATORS.length);
  for (const c of CALCULATORS) {
    assert.ok(GROUPS.includes(c.group) && c.source && c.line, c.slug);
    const tries = [startValues()];
    for (const f of c.fields) {
      if (f.min !== undefined) tries.push({ ...startValues(), [f.key]: f.min }, { ...startValues(), [f.key]: f.max });
      if (Array.isArray(f.options)) f.options.forEach(([v]) => tries.push({ ...startValues(), [f.key]: v }));
    }
    for (const v of tries) {
      assert.deepEqual(check(c, v, startUnits()), {}, c.slug);
      for (let i = 0; i < 4; i += 1) {
        const units = Object.fromEntries(Object.entries(KINDS).map(([k, x]) => [k, x.units[i % x.units.length].id]));
        const r = c.run(v, units);
        assert.ok(r.stop || (r.big[1] && r.say), c.slug);
        assert.doesNotMatch(say(r), /NaN|undefined|Infinity|null|: ?-\d/, `${c.slug} ${say(v)}`);
        if (r.tape) assert.ok(r.tape.bands.at(-1)[1] === r.tape.max && r.tape.bands.every(([, to], n, all) => !n || to > all[n - 1][1]), c.slug);
      }
    }
  }
});

test('calculators refuse unsafe answers', () => {
  const run = (slug, over) => CALCULATORS.find((c) => c.slug === slug).run({ ...startValues(), ...over }, startUnits());
  assert.match(run('weight-goal', { height: 170, weight: 60, goal: 48 }).stop, /under the usual range/);
  assert.match(run('weight-goal', { height: 150, weight: 50, goal: 45, activity: 'low', pace: '0.75' }).stop, /too little/);
  assert.match(say(run('calories', { height: 170, weight: 50 })), /not advised/);
  assert.ok(run('blood-sugar', { glucose: 60 }).urgent); assert.match(run('blood-sugar', { glucose: 60 }).say, /Low/);
  assert.ok(run('child-arm', { arm: 11.4 }).urgent);
  assert.ok(Object.keys(check(CALCULATORS[0], { ...startValues(), height: NaN }, startUnits())).includes('height'));
});

test('contact goes to Instagram and LinkedIn only', () => {
  for (const page of pages) {
    const html = readFileSync(`dist/${page}`, 'utf8');
    assert.doesNotMatch(html, /whatsapp|wa\.me|6474183|tel:/i, page);
    assert.ok(html.includes('https://www.instagram.com/dietitian_maira_/') && html.includes('https://www.linkedin.com/in/maira-majid-2b8652400'), page);
  }
  assert.match(readFileSync('dist/book.html', 'utf8'), /https:\/\/ig\.me\/m\/dietitian_maira_/);
  for (const d of ['js', 'data']) for (const f of readdirSync(`dist/${d}`)) assert.doesNotMatch(readFileSync(`dist/${d}/${f}`, 'utf8'), /whatsapp|wa\.me|6474183/i, f);
});

test('five plans, each costing more and adding something', () => {
  assert.equal(PLANS.length, 5);
  PLANS.forEach((p, i) => { assert.ok(p.adds.length && existsSync(`src/img/tiffin/${p.box}.webp`)); if (i) assert.ok(p.price > PLANS[i - 1].price); });
  assert.equal(PLANS[4].price / 3, 5500);
  assert.ok(PLANS[4].adds.join().includes('5,500'));
});

test('every link and file on every page exists', () => {
  for (const page of pages) {
    const html = readFileSync(`dist/${page}`, 'utf8');
    for (const [, url] of html.matchAll(/(?:href|src)="(\/[^/"][^"]*|\/)"/g)) {
      const [path, hash] = url.split('?')[0].split('#');
      const file = `dist${path === '/' ? '/index.html' : path}`;
      assert.ok(existsSync(file), `${page} links to ${url}`);
      if (hash && file.endsWith('.html')) assert.ok(readFileSync(file, 'utf8').includes(`id="${hash}"`), `${page}: no #${hash}`);
    }
  }
});

test('pages work under the strict content policy, and only a chosen send leaves them', () => {
  for (const page of pages) {
    const html = readFileSync(`dist/${page}`, 'utf8');
    assert.match(html, /Content-Security-Policy/);
    assert.doesNotMatch(html, /\son\w+=|\sstyle=|<style|javascript:/i, page);
    assert.equal((html.match(/<h1/g) || []).length, 1, page);
  }
  for (const f of readdirSync('dist/js')) {
    const code = readFileSync(`dist/js/${f}`, 'utf8');
    assert.doesNotMatch(code, /localStorage|sessionStorage|innerHTML|document\.cookie|sendBeacon|XMLHttpRequest/, f);
    if (f !== 'send.js') assert.doesNotMatch(code, /fetch\(/, f);
  }
  assert.match(readFileSync('dist/privacy.html', 'utf8'), /One year/);
  assert.equal(SERVICES.length, 8);
});
