// The puzzle makers. Each maker has a solver, and the tests run both:
// what the players read off the page is exactly the answer the host wrote.
// Every maker takes a seed, so a reprint matches the copy already cut out.

import { rng, shuffle, pick } from './rng.mjs';
import { ALPHABET } from './ciphers.mjs';

const TOKEN = /\p{L}\p{M}*|\p{N}/gu;

/** The letters and digits of a text, upper case, in order. A letter keeps its marks. */
export const tokensOf = (text) => String(text ?? '').toUpperCase().match(TOKEN) || [];

/** Filler letters for a grid: A to Z for Latin text, the letters in use otherwise. */
function fillerAlphabet(tokens) {
  const letters = [...new Set(tokens.filter((t) => /\p{L}/u.test(t)))];
  return letters.length && letters.every((ch) => ALPHABET.includes(ch)) ? [...ALPHABET] : letters.length ? letters : [...ALPHABET];
}

// ---- Word search ----

// Words are placed reading forwards (easy to spot for children).
const PLACE_DIRS = [[1, 0], [0, 1], [1, 1], [1, -1]];
// The solver looks in all eight directions, so a hidden word is unique both ways.
const ALL_DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];

/** Every place a word sits in a grid. Returns a list of cell lists [[x, y], ...]. */
export function findWord(grid, word) {
  const letters = Array.isArray(word) ? word : tokensOf(word);
  const size = grid.length;
  const seen = new Set();
  const found = [];
  if (!letters.length) return found;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      for (const [dx, dy] of ALL_DIRS) {
        const cells = [];
        for (let i = 0; i < letters.length; i++) {
          const cx = x + dx * i;
          const cy = y + dy * i;
          if (cx < 0 || cy < 0 || cx >= size || cy >= size || grid[cy][cx] !== letters[i]) break;
          cells.push([cx, cy]);
        }
        if (cells.length !== letters.length) continue;
        const key = cells.map((c) => c.join(',')).sort().join(' ');
        if (!seen.has(key)) {
          seen.add(key);
          found.push(cells);
        }
      }
    }
  }
  return found;
}

/**
 * Build a word search. The listed words are in the grid, and the answer hides
 * there exactly once. Returns { size, grid, cells } where cells are the answer's.
 */
export function makeWordSearch({ answer, words, seed }) {
  const hidden = tokensOf(answer);
  const listed = words.map(tokensOf);
  const all = [hidden, ...listed].sort((a, b) => b.length - a.length);
  const longest = all[0].length;
  const letters = all.reduce((n, w) => n + w.length, 0);
  const size = Math.min(14, Math.max(9, longest + 1, Math.ceil(Math.sqrt(letters * 1.9))));
  const alphabet = fillerAlphabet(all.flat());
  for (let attempt = 0; attempt < 300; attempt++) {
    const r = rng(seed + attempt * 7919);
    const grid = Array.from({ length: size }, () => Array(size).fill(null));
    let ok = true;
    for (const word of all) {
      let placed = false;
      for (let t = 0; t < 400 && !placed; t++) {
        const [dx, dy] = PLACE_DIRS[pick(r, PLACE_DIRS.length)];
        const x = pick(r, size);
        const y = pick(r, size);
        const ex = x + dx * (word.length - 1);
        const ey = y + dy * (word.length - 1);
        if (ex < 0 || ey < 0 || ex >= size || ey >= size) continue;
        let fits = true;
        for (let i = 0; i < word.length && fits; i++) {
          const c = grid[y + dy * i][x + dx * i];
          fits = c === null || c === word[i];
        }
        if (!fits) continue;
        for (let i = 0; i < word.length; i++) grid[y + dy * i][x + dx * i] = word[i];
        placed = true;
      }
      if (!placed) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    for (const row of grid) for (let x = 0; x < size; x++) if (row[x] === null) row[x] = alphabet[pick(r, alphabet.length)];
    const hits = findWord(grid, hidden);
    if (hits.length !== 1) continue;
    if (!listed.every((w) => findWord(grid, w).length >= 1)) continue;
    return { size, grid, cells: hits[0] };
  }
  throw new Error('cannot build the word search; use fewer or shorter words');
}

// ---- Map coordinates ----

export const MAP_COLS = 'ABCDEFGH';
export const MAP_ROWS = 6;
export const MAP_ICONS = ['tree', 'house', 'tower', 'mountain', 'boat', 'well'];
const COORD = /^([A-H])([1-6])$/;

/** "c4" to { x: 2, y: 3 }, or null when it is not a square on the map. */
export function parseCoord(text) {
  const m = String(text ?? '').trim().toUpperCase().match(COORD);
  return m ? { x: MAP_COLS.indexOf(m[1]), y: Number(m[2]) - 1 } : null;
}

export const coordName = (x, y) => `${MAP_COLS[x]}${y + 1}`;

/**
 * Build a map grid. Each square holds a letter; the route lists the squares
 * that spell the answer, one list per word. Landmarks take a square each.
 */
export function makeMap({ answer, places = [], seed }) {
  const r = rng(seed);
  const cols = MAP_COLS.length;
  const grid = Array.from({ length: MAP_ROWS }, () => Array(cols).fill(null));
  const marks = places.map((p, i) => ({ ...parseCoord(p.at), name: p.name, icon: MAP_ICONS.includes(p.icon) ? p.icon : MAP_ICONS[i % MAP_ICONS.length] }));
  const taken = new Set(marks.map((m) => `${m.x},${m.y}`));
  const free = [];
  for (let y = 0; y < MAP_ROWS; y++) for (let x = 0; x < cols; x++) if (!taken.has(`${x},${y}`)) free.push([x, y]);
  const spots = shuffle(free, r);
  const words = String(answer ?? '').split(/\s+/).map(tokensOf).filter((w) => w.length);
  const count = words.reduce((n, w) => n + w.length, 0);
  if (count > spots.length) throw new Error(`the map has ${spots.length} free squares; the answer has ${count} letters`);
  let next = 0;
  const route = words.map((word) => word.map((ch) => {
    const [x, y] = spots[next++];
    grid[y][x] = ch;
    return coordName(x, y);
  }));
  const alphabet = fillerAlphabet(words.flat());
  for (; next < spots.length; next++) {
    const [x, y] = spots[next];
    grid[y][x] = alphabet[pick(r, alphabet.length)];
  }
  return { grid, route, marks };
}

/** Follow a route on a map grid. Returns the words joined by spaces. */
export function readMap(grid, route) {
  return route.map((word) => word.map((c) => {
    const p = parseCoord(c);
    return grid[p.y][p.x];
  }).join('')).join(' ');
}

// ---- Count the pictures (number lock) ----

export const COUNT_ICONS = ['key', 'star', 'moon', 'lantern', 'bell', 'leaf'];
const COUNT_COLS = 9;
const COUNT_ROWS = 6;

/**
 * Build a picture where the number of each icon is one digit of the code.
 * Returns { kinds, items } with items placed on a 9 by 6 grid.
 */
export function makeCount({ code, seed }) {
  const digits = [...String(code)].map(Number);
  const r = rng(seed);
  const kinds = digits.map((_, i) => COUNT_ICONS[i]);
  const slots = shuffle(Array.from({ length: COUNT_COLS * COUNT_ROWS }, (_, i) => i), r);
  const items = [];
  digits.forEach((d, i) => {
    for (let k = 0; k < d; k++) {
      const slot = slots[items.length];
      items.push({ kind: kinds[i], x: slot % COUNT_COLS, y: Math.floor(slot / COUNT_COLS), turn: Math.round((r() - 0.5) * 50), dx: Math.round((r() - 0.5) * 30), dy: Math.round((r() - 0.5) * 30) });
    }
  });
  return { kinds, items, cols: COUNT_COLS, rows: COUNT_ROWS };
}

/** Count the icons back into the code. */
export const readCount = ({ kinds, items }) => kinds.map((k) => items.filter((it) => it.kind === k).length).join('');

// ---- Cut-up note (jigsaw) ----

const JIGSAW_GRIDS = { 6: [3, 2], 9: [3, 3], 12: [4, 3] };
export const JIGSAW_SIZES = Object.keys(JIGSAW_GRIDS).map(Number);

/**
 * Mix the pieces of a note. order[i] is the piece printed in slot i.
 * The order is never the solved order.
 */
export function makeJigsaw({ pieces = 9, seed }) {
  const [cols, rows] = JIGSAW_GRIDS[pieces] || JIGSAW_GRIDS[9];
  const solved = Array.from({ length: cols * rows }, (_, i) => i);
  let order = solved;
  for (let attempt = 0; attempt < 20 && order.every((p, i) => p === i); attempt++) order = shuffle(solved, rng(seed + attempt));
  return { cols, rows, order };
}

/** Put the pieces back: the slot that holds each piece, in piece order. */
export function solveJigsaw(order) {
  const slots = [];
  order.forEach((piece, slot) => {
    slots[piece] = slot;
  });
  return slots;
}

// ---- Symbols ----

// A symbol is three or four strokes on a 3 by 3 lattice of points. No two
// symbols match, also not when mirrored or turned upside down.
const POINTS = 9;
const SEGMENTS = [];
for (let y = 0; y < 3; y++) {
  for (let x = 0; x < 3; x++) {
    const p = y * 3 + x;
    if (x < 2) SEGMENTS.push([p, p + 1]);
    if (y < 2) SEGMENTS.push([p, p + 3]);
    if (x < 2 && y < 2) SEGMENTS.push([p, p + 4], [p + 1, p + 3]);
  }
}
const segKey = (segs) => segs.map(([a, b]) => (a < b ? `${a}-${b}` : `${b}-${a}`)).sort().join(' ');
const mapSegs = (segs, f) => segs.map(([a, b]) => [f(a), f(b)]);
const MIRROR_X = (p) => Math.floor(p / 3) * 3 + (2 - (p % 3));
const MIRROR_Y = (p) => (2 - Math.floor(p / 3)) * 3 + (p % 3);
const TURN = (p) => POINTS - 1 - p;

function connected(segs) {
  const group = new Map();
  const find = (p) => (group.get(p) === p ? p : find(group.get(p)));
  for (const [a, b] of segs) for (const p of [a, b]) if (!group.has(p)) group.set(p, p);
  for (const [a, b] of segs) group.set(find(a), find(b));
  return new Set([...group.keys()].map(find)).size === 1;
}

function makeGlyphs(count) {
  const r = rng(40);
  const used = new Set();
  const out = [];
  while (out.length < count) {
    const segs = shuffle(SEGMENTS, r).slice(0, 3 + pick(r, 2));
    if (!connected(segs)) continue;
    const xs = segs.flat().map((p) => p % 3);
    const ys = segs.flat().map((p) => Math.floor(p / 3));
    if (Math.max(...xs) - Math.min(...xs) < 2 && Math.max(...ys) - Math.min(...ys) < 2) continue;
    const keys = [segs, mapSegs(segs, MIRROR_X), mapSegs(segs, MIRROR_Y), mapSegs(segs, TURN)].map(segKey);
    if (keys.some((k) => used.has(k))) continue;
    for (const k of keys) used.add(k);
    out.push(segs);
  }
  return out;
}

export const GLYPHS = makeGlyphs(40);

/** The SVG for a symbol. It holds no user text. */
export function glyphSvg(index) {
  const lines = GLYPHS[index].map(([a, b]) => `<line x1="${(a % 3) * 10}" y1="${Math.floor(a / 3) * 10}" x2="${(b % 3) * 10}" y2="${Math.floor(b / 3) * 10}"/>`).join('');
  return `<svg class="glyph" viewBox="-3 -3 26 26" aria-hidden="true">${lines}</svg>`;
}
