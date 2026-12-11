// Validate a kit document. Zero dependencies: the field rules mirror
// schema/escape-md.schema.json (test/engine.test.mjs keeps the two in step),
// and the chain rules live in chain.mjs.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { charCount } from './text.mjs';
import { analyseChain } from './chain.mjs';
import { nonWheelLetters, wheelText, symbolAlphabet, lettersOf, GLYPH_COUNT } from './ciphers.mjs';
import { tokensOf, parseCoord, JIGSAW_SIZES, MAP_ICONS } from './puzzles.mjs';
import { buildKit } from './build.mjs';

export const TYPES = ['cipher-wheel', 'number-lock', 'word-search', 'map-coordinates', 'symbol-substitution', 'jigsaw-note'];
export const LIMITS = { title: 80, tagline: 140, story: 900, players: 30, ages: 20 };
export const PUZZLE_LIMITS = { title: 60, story: 280, answer: 240, hide: 100, riddle: 280 };
export const REVEAL_LIMITS = { title: 80, text: 500 };
export const MAX = { puzzles: 8, hints: 3, hint: 200, setup: 8, setupItem: 140, words: 10, word: 12, places: 6, place: 20, coded: 60, mapLetters: 16 };
export const REQUIRED = ['title', 'story', 'puzzles', 'reveal'];
export const PUZZLE_REQUIRED = ['id', 'type', 'title', 'answer'];
const FIELDS = ['$schema', 'title', 'tagline', 'story', 'players', 'minutes', 'ages', 'setup', 'puzzles', 'reveal', 'theme', 'paper', 'lang', 'seed'];
const PUZZLE_FIELDS = ['id', 'type', 'title', 'story', 'answer', 'unlocks', 'clueFrom', 'start', 'hints', 'hide', 'shift', 'riddle', 'words', 'places', 'pieces'];
const ONLY_FOR = { shift: 'cipher-wheel', riddle: 'number-lock', words: 'word-search', places: 'map-coordinates', pieces: 'jigsaw-note' };
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
const ID = /^[a-z0-9][a-z0-9-]{0,30}$/;

const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!isObject(doc)) return { errors: ['the file must hold one JSON object'], warnings };

  const text = (obj, key, max, where, required) => {
    const v = obj[key];
    if (v === undefined) {
      if (required) errors.push(`${where}"${key}" is required and must be non-empty text`);
      return false;
    }
    if (typeof v !== 'string' || (required && v.trim() === '')) {
      errors.push(`${where}"${key}" ${required ? 'is required and must be non-empty text' : 'must be text'}`);
      return false;
    }
    if (max && charCount(v) > max) {
      errors.push(`${where}"${key}" has ${charCount(v)} characters; the limit is ${max}`);
      return false;
    }
    return true;
  };

  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  text(doc, 'title', LIMITS.title, '', true);
  text(doc, 'story', LIMITS.story, '', true);
  for (const key of ['tagline', 'players', 'ages']) text(doc, key, LIMITS[key], '', false);
  for (const key of ['$schema', 'theme', 'paper', 'lang']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  if (doc.minutes !== undefined && !(Number.isInteger(doc.minutes) && doc.minutes >= 5 && doc.minutes <= 240)) {
    errors.push('"minutes" must be a whole number from 5 to 240');
  }
  if (doc.seed !== undefined && !(Number.isInteger(doc.seed) && doc.seed >= 0 && doc.seed <= 999999)) {
    errors.push('"seed" must be a whole number from 0 to 999999');
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);

  if (doc.setup !== undefined) {
    if (!Array.isArray(doc.setup) || doc.setup.length > MAX.setup) errors.push(`"setup" must be a list of at most ${MAX.setup} extra checklist lines`);
    else doc.setup.forEach((line, i) => {
      if (!isText(line) || charCount(line) > MAX.setupItem) errors.push(`"setup" line ${i + 1} must be text of at most ${MAX.setupItem} characters`);
    });
  }

  if (!isObject(doc.reveal)) errors.push('"reveal" is required: an object with "title" and "text" for the final card');
  else {
    for (const key of Object.keys(doc.reveal)) if (!(key in REVEAL_LIMITS)) errors.push(`reveal: unknown field "${key}" (allowed: title, text)`);
    text(doc.reveal, 'title', REVEAL_LIMITS.title, 'reveal: ', true);
    text(doc.reveal, 'text', REVEAL_LIMITS.text, 'reveal: ', true);
  }

  if (!Array.isArray(doc.puzzles) || doc.puzzles.length < 1) {
    errors.push('"puzzles" is required: a list of at least one puzzle');
    return { errors, warnings };
  }
  if (doc.puzzles.length > MAX.puzzles) errors.push(`"puzzles" has ${doc.puzzles.length} puzzles; the limit is ${MAX.puzzles}`);

  let shaped = true;
  doc.puzzles.forEach((p, i) => {
    const before = errors.length;
    const where = `puzzle ${i + 1}${isObject(p) && typeof p.id === 'string' ? ` ("${p.id}")` : ''}: `;
    if (!isObject(p)) {
      errors.push(`${where}must be an object`);
      shaped = false;
      return;
    }
    for (const key of Object.keys(p)) {
      if (!PUZZLE_FIELDS.includes(key)) errors.push(`${where}unknown field "${key}" (allowed: ${PUZZLE_FIELDS.join(', ')})`);
      else if (ONLY_FOR[key] && TYPES.includes(p.type) && p.type !== ONLY_FOR[key]) errors.push(`${where}"${key}" belongs to the type "${ONLY_FOR[key]}"; remove it from a "${p.type}" puzzle`);
    }
    if (typeof p.id !== 'string' || !ID.test(p.id)) errors.push(`${where}"id" is required: lower-case letters, digits and hyphens, such as "wheel-1"`);
    if (!TYPES.includes(p.type)) errors.push(`${where}"type" must be one of: ${TYPES.join(', ')}`);
    text(p, 'title', PUZZLE_LIMITS.title, where, true);
    text(p, 'story', PUZZLE_LIMITS.story, where, false);
    text(p, 'hide', PUZZLE_LIMITS.hide, where, false);
    text(p, 'riddle', PUZZLE_LIMITS.riddle, where, false);
    if (p.unlocks !== undefined && (typeof p.unlocks !== 'string' || p.unlocks === '')) errors.push(`${where}"unlocks" must be the id of the puzzle this answer opens, or "reveal" for the final card`);
    if (p.clueFrom !== undefined && (typeof p.clueFrom !== 'string' || p.clueFrom === '')) errors.push(`${where}"clueFrom" must be the id of an earlier puzzle`);
    if (p.start !== undefined && typeof p.start !== 'boolean') errors.push(`${where}"start" must be true or false`);
    if (p.hints !== undefined) {
      if (!Array.isArray(p.hints) || p.hints.length > MAX.hints) errors.push(`${where}"hints" must be a list of at most ${MAX.hints} hints`);
      else p.hints.forEach((h, k) => {
        if (!isText(h) || charCount(h) > MAX.hint) errors.push(`${where}hint ${k + 1} must be text of at most ${MAX.hint} characters`);
      });
    }
    if (text(p, 'answer', PUZZLE_LIMITS.answer, where, true) && TYPES.includes(p.type)) checkType(p, where, errors);
    if (errors.length > before) shaped = false;
  });
  if (!shaped) return { errors, warnings };

  const symbolTexts = doc.puzzles.filter((p) => p.type === 'symbol-substitution').map((p) => p.answer);
  const symbols = symbolAlphabet(symbolTexts);
  if (symbols.length > GLYPH_COUNT) errors.push(`the symbol puzzles use ${symbols.length} different letters; the symbol code has ${GLYPH_COUNT} symbols`);

  const chain = analyseChain(doc.puzzles);
  errors.push(...chain.errors);
  warnings.push(...chain.warnings);
  for (const p of doc.puzzles) {
    if (!p.hints || !p.hints.length) warnings.push(`puzzle "${p.id}" has no hints; the host guide will only offer the answer`);
  }
  if (!errors.length) {
    try {
      buildKit(doc);
    } catch (e) {
      errors.push(e.message);
    }
  }
  return { errors, warnings };
}

/** The rules for one puzzle type: the shape of its answer and its own fields. */
function checkType(p, where, errors) {
  const words = p.answer.trim().split(/\s+/);
  const coded = (name) => {
    if (charCount(p.answer) > MAX.coded) errors.push(`${where}the answer has ${charCount(p.answer)} characters; a ${name} message holds at most ${MAX.coded}`);
    const long = words.find((w) => charCount(w) > 14);
    if (long) errors.push(`${where}the word "${long}" is too long for the card; keep each word to 14 characters`);
  };
  switch (p.type) {
    case 'cipher-wheel': {
      coded('cipher wheel');
      const odd = nonWheelLetters(p.answer);
      if (odd.length) errors.push(`${where}the wheel has the letters A to Z only; it cannot carry ${odd.join(' ')}. Use the type "symbol-substitution" for this text`);
      else if (!/[A-Z]/.test(wheelText(p.answer))) errors.push(`${where}the answer needs at least one letter from A to Z`);
      if (p.shift !== undefined && !(Number.isInteger(p.shift) && p.shift >= 1 && p.shift <= 25)) errors.push(`${where}"shift" must be a whole number from 1 to 25`);
      break;
    }
    case 'number-lock':
      if (!/^[0-9]{3,6}$/.test(p.answer)) errors.push(`${where}the answer of a number lock is its code: 3 to 6 digits, such as "739"`);
      break;
    case 'word-search': {
      const hidden = tokensOf(p.answer);
      if (/[^\p{L}\p{M}]/u.test(p.answer.trim())) errors.push(`${where}the answer of a word search is one word, letters only`);
      else if (hidden.length < 3 || hidden.length > MAX.word) errors.push(`${where}the hidden word needs 3 to ${MAX.word} letters; it has ${hidden.length}`);
      if (!Array.isArray(p.words) || p.words.length < 3 || p.words.length > MAX.words) {
        errors.push(`${where}"words" is required: a list of 3 to ${MAX.words} words for the players to find`);
        break;
      }
      const seen = new Set();
      const key = hidden.join('');
      const back = [...hidden].reverse().join('');
      p.words.forEach((w, k) => {
        if (typeof w !== 'string' || /[^\p{L}\p{M}]/u.test(w.trim()) || tokensOf(w).length < 2 || tokensOf(w).length > MAX.word) {
          errors.push(`${where}word ${k + 1} must be one word of 2 to ${MAX.word} letters`);
          return;
        }
        const t = tokensOf(w).join('');
        if (seen.has(t)) errors.push(`${where}the word "${w}" is listed twice`);
        seen.add(t);
        if (key && (t.includes(key) || t.includes(back))) errors.push(`${where}the listed word "${w}" contains the hidden word; the hidden word must stay off the list`);
      });
      break;
    }
    case 'map-coordinates': {
      const letters = tokensOf(p.answer);
      if (letters.length < 2 || letters.length > MAX.mapLetters) errors.push(`${where}a map answer needs 2 to ${MAX.mapLetters} letters or digits; it has ${letters.length}`);
      if (p.places === undefined) break;
      if (!Array.isArray(p.places) || p.places.length > MAX.places) {
        errors.push(`${where}"places" must be a list of at most ${MAX.places} landmarks`);
        break;
      }
      const at = new Set();
      p.places.forEach((pl, k) => {
        const w = `${where}place ${k + 1} `;
        if (!isObject(pl)) return void errors.push(`${w}must be an object with "name" and "at"`);
        for (const key of Object.keys(pl)) if (!['name', 'at', 'icon'].includes(key)) errors.push(`${w}has the unknown field "${key}" (allowed: name, at, icon)`);
        if (!isText(pl.name) || charCount(pl.name) > MAX.place) errors.push(`${w}needs a "name" of at most ${MAX.place} characters`);
        const c = parseCoord(pl.at);
        if (!c) errors.push(`${w}needs "at": a square from A1 to H6`);
        else if (at.has(`${c.x},${c.y}`)) errors.push(`${w}shares the square ${String(pl.at).toUpperCase()} with another place`);
        else at.add(`${c.x},${c.y}`);
        if (pl.icon !== undefined && !MAP_ICONS.includes(pl.icon)) errors.push(`${w}has the icon "${pl.icon}"; use one of: ${MAP_ICONS.join(', ')}`);
      });
      break;
    }
    case 'symbol-substitution':
      coded('symbol');
      if (!lettersOf(p.answer).length) errors.push(`${where}the answer needs at least one letter`);
      break;
    case 'jigsaw-note':
      if (p.pieces !== undefined && !JIGSAW_SIZES.includes(p.pieces)) errors.push(`${where}"pieces" must be one of: ${JIGSAW_SIZES.join(', ')}`);
      break;
  }
}
