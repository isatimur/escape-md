// Build a kit: run every encoder and puzzle maker on a valid document.
// The renderer draws what this returns; the tests decode it back.

import { hash } from './rng.mjs';
import { analyseChain, REVEAL } from './chain.mjs';
import { wheelEncode, keyLetter, symbolAlphabet, makeSymbolKey, symbolEncode } from './ciphers.mjs';
import { makeWordSearch, makeMap, makeCount, makeJigsaw } from './puzzles.mjs';

/**
 * Returns { puzzles, symbolKey, keyEnvelope, wheelEnvelope, envelopes }.
 * Each puzzle keeps its own fields and gains n (its envelope number),
 * targetN (the envelope its answer opens, null for the final card),
 * sourceN (the envelope of its clue) and the output of its maker.
 */
export function buildKit(doc) {
  const { info } = analyseChain(doc.puzzles);
  const base = hash(`${doc.seed ?? 0}:${doc.title}`);
  const numberOf = new Map(doc.puzzles.map((p, i) => [p.id, i + 1]));
  const symbolTexts = doc.puzzles.filter((p) => p.type === 'symbol-substitution').map((p) => p.answer);
  const symbolKey = symbolTexts.length ? makeSymbolKey(symbolAlphabet(symbolTexts), base) : null;

  const puzzles = doc.puzzles.map((p, i) => {
    const me = info.get(p.id);
    const seed = hash(`${base}:${p.id}`);
    const opener = me.opener ? doc.puzzles[numberOf.get(me.opener) - 1] : null;
    const out = {
      ...p,
      n: i + 1,
      start: me.start,
      // null: the final card. undefined: the answer is only a key for a later puzzle.
      targetN: p.unlocks === REVEAL ? null : numberOf.get(p.unlocks),
      keyFor: doc.puzzles.filter((q) => q.clueFrom === p.id).map((q) => numberOf.get(q.id)),
      sourceN: p.clueFrom === undefined ? null : numberOf.get(p.clueFrom),
      opener: opener ? { n: numberOf.get(opener.id), lock: opener.type === 'number-lock', digits: opener.answer.length } : null,
    };
    switch (p.type) {
      case 'cipher-wheel':
        out.shift = me.shift;
        out.keyKind = me.keyKind;
        out.keyLetter = keyLetter(me.shift);
        out.cipher = wheelEncode(p.answer, me.shift);
        break;
      case 'number-lock':
        out.mode = me.mode;
        if (me.mode === 'count') out.count = makeCount({ code: p.answer, seed });
        break;
      case 'word-search':
        out.search = makeWordSearch({ answer: p.answer, words: p.words, seed });
        break;
      case 'map-coordinates':
        out.map = makeMap({ answer: p.answer, places: p.places, seed });
        break;
      case 'symbol-substitution':
        out.tokens = symbolEncode(p.answer, symbolKey);
        break;
      case 'jigsaw-note':
        out.jigsaw = makeJigsaw({ pieces: p.pieces, seed });
        break;
    }
    return out;
  });

  const firstWheel = puzzles.find((p) => p.type === 'cipher-wheel');
  const firstSymbol = puzzles.find((p) => p.type === 'symbol-substitution');
  const final = puzzles.find((p) => p.targetN === null);
  return {
    puzzles,
    symbolKey,
    keyEnvelope: firstSymbol ? firstSymbol.sourceN ?? firstSymbol.n : null,
    wheelEnvelope: firstWheel ? firstWheel.n : null,
    finalLock: final && final.type === 'number-lock' ? final.answer.length : 0,
    finalFrom: final ? final.n : null,
    locks: puzzles.filter((p) => p.type === 'number-lock'),
  };
}

/** How many pages a kit prints on. The print check holds the renderer to it. */
export function pageCount(doc) {
  const n = doc.puzzles.length;
  const symbol = doc.puzzles.some((p) => p.type === 'symbol-substitution') ? 1 : 0;
  const slips = doc.puzzles.filter((p) => p.type === 'map-coordinates' && p.clueFrom !== undefined).length;
  const wheel = doc.puzzles.some((p) => p.type === 'cipher-wheel') ? 1 : 0;
  const locks = doc.puzzles.filter((p) => p.type === 'number-lock').length;
  const cards = n + symbol + slips + 1;
  return 3 + Math.ceil((n + 1) / 6) + Math.ceil(cards / 2) + wheel + Math.ceil(locks / 8);
}
