// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, in every theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderKit, renderPreview } from '../skills/escape-md/scripts/lib/render.mjs';
import { validate } from '../skills/escape-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/escape-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/escape-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '<b onmouseover=alert(1)>bold</b>',
  '&lt;script&gt; already escaped &amp; stays text',
  '<script>1</script>',
  '"><img onerror=1>',
];

/** A valid kit with the hostile text in one spot. */
function kitWith(field, text) {
  const doc = {
    title: 'T',
    tagline: 'tag',
    story: 'S',
    players: 'P',
    ages: 'A',
    setup: ['one'],
    reveal: { title: 'R', text: 'R' },
    puzzles: [
      { id: 'a', type: 'word-search', title: 'W', story: 'x', answer: 'KEY', words: ['ONE', 'TWO', 'SUN'], hints: ['h'], hide: 'under the mat', start: true, unlocks: 'b' },
      { id: 'b', type: 'map-coordinates', title: 'M', answer: 'OAK', places: [{ name: 'Mill', at: 'B2' }], unlocks: 'c' },
      { id: 'c', type: 'jigsaw-note', title: 'J', answer: 'LOOK UP', unlocks: 'reveal' },
    ],
  };
  const [scope, key] = field.split('.');
  if (scope === 'doc') doc[key] = text;
  else if (scope === 'reveal') doc.reveal[key] = text;
  else if (scope === 'setup') doc.setup = [text];
  else if (scope === 'place') doc.puzzles[1].places[0].name = text;
  else if (scope === 'words') doc.puzzles[0].words = [...doc.puzzles[0].words];
  else if (scope === 'p') doc.puzzles[2][key] = text;
  else if (scope === 'h') doc.puzzles[0].hints = [text];
  else if (scope === 'hide') doc.puzzles[0].hide = text;
  return doc;
}
const FIELDS = ['doc.title', 'doc.tagline', 'doc.story', 'doc.players', 'doc.ages', 'reveal.title', 'reveal.text', 'setup.0', 'place.name', 'p.title', 'p.story', 'p.answer', 'h.0', 'hide.0'];

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, '""'), /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
  }
  assert.doesNotMatch(html, /<(img|iframe)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<[^>]*javascript:/i, `${label}: javascript: URL in a tag`);
  assert.doesNotMatch(html, /<svg[^>]*onload/i, `${label}: svg onload`);
}

test('attack strings in every text field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const field of FIELDS) {
      const doc = kitWith(field, attack);
      const { errors } = validate(doc);
      // A hostile answer may fail the type rules; then there is nothing to render.
      if (errors.length) {
        assert.ok(errors.every((e) => /the limit is|answer|place|letters|symbol/.test(e)), `${field}: ${errors.join('; ')}`);
        continue;
      }
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) assertSafe(renderKit(doc, { theme, paper }), `${field}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('attack strings reach the page as text', () => {
  const html = renderKit(kitWith('doc.title', ATTACKS[0]));
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
});

test('the lang attribute cannot break out of its quotes', () => {
  const doc = kitWith('doc.title', 'T');
  doc.lang = 'en" onload="alert(1)';
  assert.match(validate(doc).errors.join(), /"lang"/);
  const html = renderKit(doc);
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('preview escapes too', () => {
  const doc = kitWith('doc.title', ATTACKS[0]);
  doc.puzzles[0].title = ATTACKS[1];
  assertSafe(renderPreview(doc), 'preview');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '- ', 'مرحبا', 'שלום', '種', '🌱', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261211;
  const CASES = 120;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const doc = kitWith('doc.title', text(10));
    doc.story = text(30);
    doc.tagline = text(8);
    doc.reveal = { title: text(6), text: text(20) };
    doc.puzzles[0].title = text(6);
    doc.puzzles[0].story = text(20);
    doc.puzzles[0].hints = [text(10)];
    doc.puzzles[2].title = text(6);
    doc.puzzles[2].answer = text(8) + 'A';
    doc.setup = [text(8)];
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      const { errors } = validate(doc);
      if (errors.length) continue;
      assertSafe(renderKit(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, doc ${JSON.stringify(doc)})`;
      throw e;
    }
  }
});
