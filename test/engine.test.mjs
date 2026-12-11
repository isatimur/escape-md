// Engine tests: validation, the solution chain, round trips of every encoder,
// rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED, TYPES } from '../skills/escape-md/scripts/lib/validate.mjs';
import { renderKit, renderPreview } from '../skills/escape-md/scripts/lib/render.mjs';
import { buildKit, pageCount } from '../skills/escape-md/scripts/lib/build.mjs';
import { wheelEncode, wheelDecode, symbolEncode, symbolDecode, makeSymbolKey, symbolAlphabet, shiftFromAnswer, digitsOf, ALPHABET } from '../skills/escape-md/scripts/lib/ciphers.mjs';
import { findWord, readMap, readCount, solveJigsaw, makeWordSearch, tokensOf } from '../skills/escape-md/scripts/lib/puzzles.mjs';
import { textDir, langDir, esc } from '../skills/escape-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/escape-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/escape-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const clone = (o) => JSON.parse(JSON.stringify(o));

const kit = {
  title: 'The Attic Key',
  story: 'A key is hidden in the attic.',
  reveal: { title: 'Found', text: 'The key was in the box.' },
  puzzles: [
    { id: 'a', type: 'number-lock', title: 'Lock', answer: '531', start: true, unlocks: 'b' },
    { id: 'b', type: 'cipher-wheel', title: 'Wheel', answer: 'OPEN THE BOX', shift: 4, unlocks: 'reveal' },
  ],
};
const errorsOf = (doc) => validate(doc).errors.join('\n');

test('there are at least five examples, every example is valid, and the themes are all used', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
  assert.deepEqual([...new Set(examples.map((f) => load(f).theme))].sort(), [...THEME_IDS].sort());
});

test('the examples use every puzzle type', () => {
  const used = new Set(examples.flatMap((f) => load(f).puzzles.map((p) => p.type)));
  for (const t of TYPES) assert.ok(used.has(t), t);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(kit).errors, []);
  assert.match(errorsOf({ ...kit, title: undefined }), /"title" is required/);
  assert.match(errorsOf({ ...kit, colour: 'red' }), /unknown field "colour"/);
  assert.match(errorsOf({ ...kit, title: 'x'.repeat(81) }), /81 characters; the limit is 80/);
  assert.match(errorsOf({ ...kit, theme: 'neon' }), /"theme" is "neon"/);
  assert.match(errorsOf({ ...kit, paper: 'a3' }), /"paper" is "a3"/);
  assert.match(errorsOf({ ...kit, lang: 'english!' }), /"lang"/);
  assert.match(errorsOf({ ...kit, minutes: 2 }), /"minutes"/);
  assert.match(errorsOf({ ...kit, reveal: undefined }), /"reveal" is required/);
  assert.match(errorsOf({ ...kit, puzzles: [] }), /at least one puzzle/);
  assert.match(errorsOf([]), /one JSON object/);
  assert.match(errorsOf(null), /one JSON object/);
  const bad = clone(kit);
  bad.puzzles[0].type = 'riddle-box';
  assert.match(errorsOf(bad), /"type" must be one of/);
});

test('validate: puzzle shapes name the field that is wrong', () => {
  const lock = clone(kit);
  lock.puzzles[0].answer = '12';
  assert.match(errorsOf(lock), /3 to 6 digits/);
  const wheel = clone(kit);
  wheel.puzzles[1].answer = 'ПРИВЕТ';
  assert.match(errorsOf(wheel), /symbol-substitution/);
  const stray = clone(kit);
  stray.puzzles[0].words = ['a', 'b', 'c'];
  assert.match(errorsOf(stray), /"words" belongs to the type "word-search"/);
  const ws = clone(kit);
  ws.puzzles[1] = { id: 'b', type: 'word-search', title: 'Search', answer: 'KEY', words: ['KEYS', 'ONE', 'TWO'], unlocks: 'reveal' };
  assert.match(errorsOf(ws), /contains the hidden word/);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...kit, tagline: '🌱'.repeat(140) }).errors, []);
  assert.equal(validate({ ...kit, tagline: '🌱'.repeat(141) }).errors.length, 1);
});

test('chain: a dead end, a missing opener, a cycle and a double opener are caught', () => {
  const dead = clone(kit);
  delete dead.puzzles[0].unlocks;
  assert.match(errorsOf(dead), /dead end/);

  const lost = clone(kit);
  lost.puzzles[0].unlocks = 'reveal';
  assert.match(errorsOf(lost), /no puzzle unlocks "b", so the players never reach it/);

  const noFinal = clone(kit);
  noFinal.puzzles[1].unlocks = 'a';
  assert.match(errorsOf(noFinal), /no puzzle unlocks the final card|cycle|before it/);

  const cycle = clone(kit);
  cycle.puzzles = [
    { id: 'a', type: 'number-lock', title: 'A', answer: '111', start: true, unlocks: 'b', clueFrom: 'c' },
    { id: 'b', type: 'cipher-wheel', title: 'B', answer: 'HELLO', shift: 3, unlocks: 'c' },
    { id: 'c', type: 'number-lock', title: 'C', answer: '222', unlocks: 'reveal', clueFrom: 'b' },
  ];
  assert.match(errorsOf(cycle), /cycle|comes after it/);

  const two = clone(kit);
  two.puzzles.push({ id: 'c', type: 'number-lock', title: 'C', answer: '123', start: true, unlocks: 'b' });
  assert.match(errorsOf(two), /both unlock "b"/);

  const same = clone(kit);
  same.puzzles[1].id = 'a';
  assert.match(errorsOf(same), /share the id/);
  const self = clone(kit);
  self.puzzles[0].unlocks = 'a';
  assert.match(errorsOf(self), /unlocks itself/);
});

test('chain: a code must come from what the players hold', () => {
  const doc = clone(kit);
  doc.puzzles = [
    { id: 'a', type: 'word-search', title: 'A', answer: 'SEVEN', words: ['ONE', 'TWO', 'SUN'], start: true, unlocks: 'b' },
    { id: 'b', type: 'number-lock', title: 'B', answer: '555', clueFrom: 'a', unlocks: 'reveal' },
  ];
  assert.match(errorsOf(doc), /code 555, but the players hold the answer of "a"/);
  doc.puzzles[1].answer = '7';
  assert.match(errorsOf(doc), /3 to 6 digits/);

  const wheel = clone(kit);
  wheel.puzzles[1] = { id: 'b', type: 'cipher-wheel', title: 'B', answer: 'HELLO', clueFrom: 'a', unlocks: 'reveal' };
  wheel.puzzles[0] = { id: 'a', type: 'number-lock', title: 'A', answer: '999', start: true, unlocks: 'b' };
  assert.match(errorsOf(wheel), /not on the wheel/);
  wheel.puzzles[0].answer = '007';
  assert.deepEqual(validate(wheel).errors, []);
  assert.equal(buildKit(wheel).puzzles[1].shift, 7);
});

test('a wheel without a key is rejected', () => {
  const doc = clone(kit);
  delete doc.puzzles[1].shift;
  assert.match(errorsOf(doc), /no wheel key/);
});

test('round trip: the wheel decodes to the answer for every shift', () => {
  const plain = 'THE QUICK BROWN FOX, JUMPS OVER 13 LAZY DOGS!';
  for (let shift = 1; shift <= 25; shift++) {
    const cipher = wheelEncode(plain, shift);
    assert.notEqual(cipher, plain);
    assert.equal(wheelDecode(cipher, shift), plain);
  }
  assert.equal(wheelDecode(wheelEncode('café', 3), 3), 'CAFE');
  assert.equal(wheelEncode('ABC', 3), 'DEF');
  assert.equal(shiftFromAnswer('DOG'), 3);
  assert.equal(shiftFromAnswer('12'), 12);
  assert.equal(digitsOf('seven four two'), '742');
});

test('round trip: the symbol code decodes to the answer', () => {
  const texts = ['OPEN THE HATCH', 'SEVEN FOUR TWO'];
  const key = makeSymbolKey(symbolAlphabet(texts), 99);
  assert.equal(new Set(key.values()).size, key.size, 'one symbol per letter');
  for (const t of texts) assert.equal(symbolDecode(symbolEncode(t, key), key), t);
  const ru = ['ТРЕТЬЯ ПОЛКА'];
  const ruKey = makeSymbolKey(symbolAlphabet(ru), 5);
  assert.equal(symbolDecode(symbolEncode(ru[0], ruKey), ruKey), ru[0]);
});

test('round trip: every built puzzle of every example decodes to its answer', () => {
  for (const f of examples) {
    const doc = load(f);
    const built = buildKit(doc);
    for (const p of built.puzzles) {
      const where = `${f}/${p.id}`;
      if (p.type === 'cipher-wheel') assert.equal(wheelDecode(p.cipher, p.shift), wheelEncodeNormal(p.answer), where);
      if (p.type === 'symbol-substitution') assert.equal(symbolDecode(p.tokens, built.symbolKey), p.answer.toUpperCase(), where);
      if (p.type === 'map-coordinates') assert.equal(readMap(p.map.grid, p.map.route), p.answer.toUpperCase().split(/\s+/).join(' '), where);
      if (p.type === 'number-lock' && p.mode === 'count') assert.equal(readCount(p.count), p.answer, where);
      if (p.type === 'word-search') {
        const { grid, cells } = p.search;
        assert.equal(findWord(grid, p.answer).length, 1, `${where}: the answer hides once`);
        assert.equal(cells.map(([x, y]) => grid[y][x]).join(''), tokensOf(p.answer).join(''), where);
        for (const w of p.words) assert.ok(findWord(grid, w).length >= 1, `${where}: ${w}`);
      }
      if (p.type === 'jigsaw-note') {
        const slots = solveJigsaw(p.jigsaw.order);
        assert.equal(slots.length, p.jigsaw.cols * p.jigsaw.rows, where);
        assert.deepEqual([...p.jigsaw.order].sort((a, b) => a - b), slots.map((_, i) => i), where);
        assert.ok(p.jigsaw.order.some((v, i) => v !== i), `${where}: the pieces are mixed`);
      }
    }
  }
});

function wheelEncodeNormal(text) {
  return wheelDecode(wheelEncode(text, 0), 0);
}

test('every code and key is derivable from what the players hold at that point', () => {
  for (const f of examples) {
    const doc = load(f);
    const byId = new Map(doc.puzzles.map((p) => [p.id, p]));
    const built = buildKit(doc);
    for (const p of built.puzzles) {
      if (!p.clueFrom) continue;
      const src = byId.get(p.clueFrom);
      assert.ok(doc.puzzles.indexOf(src) < doc.puzzles.indexOf(doc.puzzles.find((q) => q.id === p.id)), `${f}/${p.id}: the clue comes from an earlier puzzle`);
      if (p.type === 'number-lock') assert.equal(digitsOf(src.answer), p.answer);
      if (p.type === 'cipher-wheel') assert.equal(p.shift, shiftFromAnswer(src.answer));
    }
  }
});

test('word search: the same seed gives the same grid, other seeds differ', () => {
  const args = { answer: 'BEACON', words: ['GULL', 'ROPE', 'SHELL'], seed: 3 };
  assert.deepEqual(makeWordSearch(args), makeWordSearch(args));
  assert.notDeepEqual(makeWordSearch(args).grid, makeWordSearch({ ...args, seed: 4 }).grid);
  assert.ok(ALPHABET.length === 26);
});

test('the page count matches what the renderer builds', () => {
  for (const f of examples) {
    const doc = load(f);
    const pages = (renderKit(doc).match(/<section class="page /g) || []).length;
    assert.equal(pages, pageCount(doc), f);
  }
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/escape-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/escape-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/escape-md.schema.json to skills/escape-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  assert.deepEqual(schema.properties.puzzles.items.properties.type.enum, TYPES);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
});

test('render: the right page size, theme CSS, fit script, one envelope per puzzle', () => {
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderKit(kit, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
      assert.match(html, /<title>The Attic Key/);
      assert.equal((html.match(/<div class="env">/g) || []).length, 3, 'two puzzles and the final card');
    }
  }
});

test('render: options override the document; unknown theme throws', () => {
  assert.match(renderKit({ ...kit, theme: 'manor' }), /kit theme-manor/);
  assert.match(renderKit({ ...kit, theme: 'manor' }, { theme: 'starship' }), /kit theme-starship/);
  assert.throws(() => renderKit(kit, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderKit(kit, { paper: 'a3' }), /unknown paper/);
  assert.doesNotMatch(renderKit(kit, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderKit(kit), /fonts\.googleapis/);
});

test('the host guide holds the solution chain, hints and the answers', () => {
  const html = renderKit(load('lighthouse-lamp.json'));
  assert.match(html, /LOOK IN THE LOGBOOK/);
  assert.match(html, /BEACON/);
  assert.match(html, /742/);
});

test('preview: one sheet per theme, with labels', () => {
  const html = renderPreview(kit, { themes: THEME_IDS });
  assert.equal((html.match(/<figure class="preview">/g) || []).length, THEME_IDS.length);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal((renderPreview(kit, { themes: ['manor'] }).match(/<figure/g) || []).length, 1);
  assert.equal((renderPreview(kit).match(/<figure/g) || []).length, 3);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(textDir('123'), 'auto');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const ar = {
    title: 'لغز الكنز',
    story: 'اختفى الكنز من المنزل.',
    lang: 'ar',
    reveal: { title: 'وجدتم الكنز', text: 'الكنز تحت السرير.' },
    puzzles: [{ id: 'a', type: 'symbol-substitution', title: 'الرموز', answer: 'تحت السرير', start: true, unlocks: 'reveal' }],
  };
  assert.deepEqual(validate(ar).errors, []);
  const html = renderKit(ar);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /لغز الكنز/);
  assert.match(html, /الرموز/);
  const ru = renderKit(load('tayna-biblioteki.json'));
  assert.match(ru, /<html lang="ru"/);
  assert.match(ru, /Тайна старой библиотеки/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length >= 1);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
  assert.equal(new Set(Object.values(THEMES).map((t) => t.fonts.join())).size, THEME_IDS.length, 'each theme has its own fonts');
});
