import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { FOODS, nutrition, shares, advice } from '../src/data/foods.js';
import { DRAWINGS } from '../src/data/drawings.js';
import { SERVICES } from '../src/data/site.js';
import * as F from '../src/data/formulas.js';

execFileSync('node', ['build.mjs']);
const pages = ['index.html', 'calculators.html', 'book.html', '404.html', ...readdirSync('dist/services').map((f) => `services/${f}`)];

test('every food has a drawing and a portion', () => {
  for (const f of FOODS) {
    assert.ok(DRAWINGS[f.id], f.id);
    assert.ok(f.portion);
    assert.doesNotMatch(DRAWINGS[f.id](), /NaN|undefined/);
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

test('calculators match worked examples', () => {
  const p = { sex: 'female', age: 30, height: 160, weight: 60, activity: 'light' };
  assert.equal(F.bmi(60, 160).toFixed(1), '23.4');
  assert.equal(F.bmr(p), 1289);
  assert.equal(F.bmr({ ...p, sex: 'male' }), 1455);
  assert.deepEqual([18.4, 18.5, 22.9, 23, 27.4, 27.5].map((v) => F.bmiBand(v).id), ['under', 'usual', 'usual', 'raised', 'raised', 'high']);
  assert.deepEqual(Object.keys(F.problems({ age: 12, height: 160, weight: Number.NaN })), ['age', 'weight']);
});

test('every link and file on every page exists', () => {
  for (const page of pages) {
    const html = readFileSync(`dist/${page}`, 'utf8');
    for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const [path, hash] = url.split('?')[0].split('#');
      const file = `dist${path === '/' ? '/index.html' : path}`;
      assert.ok(existsSync(file), `${page} links to ${url}`);
      if (hash && file.endsWith('.html')) assert.ok(readFileSync(file, 'utf8').includes(`id="${hash}"`), `${page}: no #${hash}`);
    }
  }
});

test('pages work under the strict content policy and keep no data', () => {
  for (const page of pages) {
    const html = readFileSync(`dist/${page}`, 'utf8');
    assert.match(html, /Content-Security-Policy/);
    assert.doesNotMatch(html, /\son\w+=|\sstyle=|<style|javascript:/i, page);
    assert.equal((html.match(/<h1/g) || []).length, 1, page);
  }
  const code = readdirSync('dist/js').map((f) => readFileSync(`dist/js/${f}`, 'utf8')).join('');
  assert.doesNotMatch(code, /localStorage|sessionStorage|fetch\(|innerHTML|document\.cookie/);
  assert.equal(SERVICES.length, 8);
});
