// The encoders. Each one has a decoder, and the tests prove the round trip:
// what the players decode is exactly what the host wrote.

import { rng, shuffle } from './rng.mjs';

export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** Text as the wheel sees it: upper case, accents removed (É becomes E). */
export function wheelText(text) {
  return String(text ?? '').normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
}

/** Letters the 26-letter wheel cannot carry (Cyrillic, Arabic, CJK and so on). */
export function nonWheelLetters(text) {
  return [...new Set(wheelText(text).match(/\p{L}/gu) || [])].filter((ch) => !ALPHABET.includes(ch));
}

function rotate(text, shift) {
  const s = ((shift % 26) + 26) % 26;
  let out = '';
  for (const ch of text) {
    const i = ALPHABET.indexOf(ch);
    out += i === -1 ? ch : ALPHABET[(i + s) % 26];
  }
  return out;
}

/** Plain text to cipher text. Outer ring is plain, inner ring is cipher. */
export const wheelEncode = (plain, shift) => rotate(wheelText(plain), shift);

/** Cipher text back to plain text. */
export const wheelDecode = (cipher, shift) => rotate(String(cipher), -shift);

/** The inner-ring letter that sits under the outer A for a shift. */
export const keyLetter = (shift) => ALPHABET[((shift % 26) + 26) % 26];

const NUMBER_WORDS = ['ZERO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE'];

/**
 * The digits an answer carries. "739" and "Code 739" give "739";
 * "seven three nine" gives "739" too. No digits and no number words give "".
 */
export function digitsOf(answer) {
  const text = String(answer ?? '');
  const digits = text.match(/[0-9]/g);
  if (digits) return digits.join('');
  return wheelText(text)
    .split(/[^A-Z]+/)
    .map((w) => NUMBER_WORDS.indexOf(w))
    .filter((i) => i !== -1)
    .join('');
}

/**
 * The wheel shift an earlier answer sets. A number is the shift itself;
 * a word sets the shift with its first letter (D means 3). Null when neither.
 */
export function shiftFromAnswer(answer) {
  const digits = digitsOf(answer);
  if (digits) return Number(digits);
  const first = wheelText(answer).match(/[A-Z]/);
  return first ? ALPHABET.indexOf(first[0]) : null;
}

// ---- Symbol substitution ----

export const GLYPH_COUNT = 40;
const LETTER = /\p{L}\p{M}*/gu;

/** Text as the symbol code sees it: upper case, one entry per letter. */
export const symbolText = (text) => String(text ?? '').toUpperCase();

/** The letters in a text, in order. A letter keeps its combining marks. */
export const lettersOf = (text) => symbolText(text).match(LETTER) || [];

/**
 * The alphabet a kit's symbol key covers. Latin text gets the whole A to Z,
 * so the key gives nothing away. Other scripts get the letters in use.
 */
export function symbolAlphabet(texts) {
  const used = [...new Set(texts.flatMap(lettersOf))].sort();
  return used.every((ch) => ALPHABET.includes(ch)) ? [...ALPHABET] : used;
}

/** Give each letter its own glyph number. Returns a Map letter -> glyph. */
export function makeSymbolKey(letters, seed) {
  if (letters.length > GLYPH_COUNT) throw new Error(`the symbol code has ${GLYPH_COUNT} symbols; the text uses ${letters.length} different letters`);
  const glyphs = shuffle(Array.from({ length: GLYPH_COUNT }, (_, i) => i), rng(seed));
  return new Map(letters.map((ch, i) => [ch, glyphs[i]]));
}

/** Text to tokens: { g: glyph } for a letter, { ch } for anything else. */
export function symbolEncode(text, key) {
  const out = [];
  const src = symbolText(text);
  let last = 0;
  for (const m of src.matchAll(LETTER)) {
    for (const ch of src.slice(last, m.index)) out.push({ ch });
    if (!key.has(m[0])) throw new Error(`the symbol key has no symbol for "${m[0]}"`);
    out.push({ g: key.get(m[0]) });
    last = m.index + m[0].length;
  }
  for (const ch of src.slice(last)) out.push({ ch });
  return out;
}

/** Tokens back to text. */
export function symbolDecode(tokens, key) {
  const back = new Map([...key].map(([ch, g]) => [g, ch]));
  return tokens.map((t) => (t.g === undefined ? t.ch : back.get(t.g))).join('');
}
