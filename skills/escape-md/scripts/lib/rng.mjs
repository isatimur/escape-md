// A small seeded random source. The same kit JSON always gives the same puzzles,
// so a reprint matches the copy the host already cut out.

/** FNV-1a hash of a string, as an unsigned 32-bit number. */
export function hash(text) {
  let h = 2166136261;
  for (const ch of String(text)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** mulberry32: returns a function that gives numbers in [0, 1). */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A whole number in [0, n). */
export const pick = (r, n) => Math.floor(r() * n);

/** A shuffled copy (Fisher-Yates). */
export function shuffle(list, r) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = pick(r, i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
