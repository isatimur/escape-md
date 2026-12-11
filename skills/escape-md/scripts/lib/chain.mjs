// The solution chain. A kit is playable when the players can reach every
// puzzle, nothing waits on itself, and every key and code comes from
// something the players hold at that point.

import { digitsOf, shiftFromAnswer, keyLetter } from './ciphers.mjs';

export const REVEAL = 'reveal';

/**
 * Check the chain of a list of well-formed puzzles.
 * Returns { errors, warnings, info } where info maps a puzzle id to
 * { n, start, opener, shift, keyKind, mode } (what the renderer needs).
 */
export function analyseChain(puzzles) {
  const errors = [];
  const warnings = [];
  const info = new Map();
  const byId = new Map();
  const index = new Map();
  puzzles.forEach((p, i) => {
    if (byId.has(p.id)) errors.push(`two puzzles share the id "${p.id}"; give each puzzle its own id`);
    byId.set(p.id, p);
    index.set(p.id, i);
    info.set(p.id, { n: i + 1, start: i === 0 || p.start === true, opener: null });
  });
  if (byId.has(REVEAL)) errors.push(`"${REVEAL}" is the name of the final card; give the puzzle another id`);
  if (errors.length) return { errors, warnings, info };

  // References.
  for (const p of puzzles) {
    if (p.unlocks === undefined) {
      if (!puzzles.some((q) => q.clueFrom === p.id)) errors.push(`puzzle "${p.id}" is a dead end: its answer opens nothing. Set "unlocks" to a later puzzle or "${REVEAL}", or name it in the "clueFrom" of a later puzzle`);
    } else if (p.unlocks === p.id) errors.push(`puzzle "${p.id}" unlocks itself; set "unlocks" to a later puzzle or "${REVEAL}"`);
    else if (p.unlocks !== REVEAL && !byId.has(p.unlocks)) errors.push(`puzzle "${p.id}" unlocks "${p.unlocks}", which is not a puzzle id; use a puzzle id or "${REVEAL}"`);
    if (p.clueFrom !== undefined) {
      if (p.clueFrom === p.id) errors.push(`puzzle "${p.id}" takes its clue from itself; name an earlier puzzle in "clueFrom"`);
      else if (!byId.has(p.clueFrom)) errors.push(`puzzle "${p.id}" takes its clue from "${p.clueFrom}", which is not a puzzle id`);
    }
  }
  if (errors.length) return { errors, warnings, info };

  // What each puzzle waits for: the puzzle that opens its envelope, and its clue.
  const needs = new Map(puzzles.map((p) => [p.id, new Set()]));
  for (const p of puzzles) {
    if (p.unlocks !== undefined && p.unlocks !== REVEAL) {
      needs.get(p.unlocks).add(p.id);
      const target = info.get(p.unlocks);
      if (target.opener) errors.push(`puzzles "${target.opener}" and "${p.id}" both unlock "${p.unlocks}"; one envelope opens one way`);
      else target.opener = p.id;
    }
    if (p.clueFrom !== undefined) needs.get(p.id).add(p.clueFrom);
  }

  // Cycles.
  const state = new Map();
  const stack = [];
  let cycle = null;
  const visit = (id) => {
    if (cycle) return;
    state.set(id, 1);
    stack.push(id);
    for (const dep of needs.get(id)) {
      if (state.get(dep) === 1) cycle = [...stack.slice(stack.indexOf(dep)), dep];
      else if (!state.has(dep)) visit(dep);
      if (cycle) return;
    }
    stack.pop();
    state.set(id, 2);
  };
  for (const p of puzzles) if (!state.has(p.id)) visit(p.id);
  if (cycle) {
    errors.push(`the chain has a cycle: ${cycle.map((id) => `"${id}"`).join(' waits for ')}. Break it: no puzzle may need its own answer`);
    return { errors, warnings, info };
  }

  // Order: the envelopes are numbered in play order.
  for (const p of puzzles) {
    if (p.unlocks !== undefined && p.unlocks !== REVEAL && index.get(p.unlocks) < index.get(p.id)) {
      errors.push(`puzzle "${p.id}" unlocks "${p.unlocks}", which comes before it; list the puzzles in play order`);
    }
    if (p.clueFrom !== undefined && index.get(p.clueFrom) > index.get(p.id)) {
      errors.push(`puzzle "${p.id}" takes its clue from "${p.clueFrom}", which comes after it; "clueFrom" must name an earlier puzzle`);
    }
  }

  // Reachability: play the kit.
  for (const p of puzzles) {
    const me = info.get(p.id);
    if (me.start && me.opener) errors.push(`puzzle "${p.id}" is on the table at the start, and "${me.opener}" unlocks it too; remove one of the two`);
    if (!me.start && !me.opener) {
      errors.push(`no puzzle unlocks "${p.id}", so the players never reach it. Set "unlocks": "${p.id}" on the puzzle before it, or "start": true to put it on the table at the start`);
    }
  }
  const solved = new Set();
  for (let changed = true; changed; ) {
    changed = false;
    for (const p of puzzles) {
      const me = info.get(p.id);
      if (solved.has(p.id)) continue;
      const open = me.start || (me.opener && solved.has(me.opener));
      if (open && (p.clueFrom === undefined || solved.has(p.clueFrom))) {
        solved.add(p.id);
        changed = true;
      }
    }
  }
  for (const p of puzzles) {
    const me = info.get(p.id);
    if (!solved.has(p.id) && (me.start || me.opener)) {
      const wait = [...needs.get(p.id)].filter((id) => !solved.has(id));
      errors.push(`the players cannot solve "${p.id}": it waits for ${wait.map((id) => `"${id}"`).join(' and ')}, which they never solve`);
    }
  }
  const finals = puzzles.filter((p) => p.unlocks === REVEAL);
  if (!finals.length) errors.push(`no puzzle unlocks the final card; set "unlocks": "${REVEAL}" on the last puzzle`);
  if (finals.length > 1) errors.push(`${finals.map((p) => `"${p.id}"`).join(' and ')} all unlock the final card; only the last puzzle may do so`);

  // Keys and codes: each one comes from something the players hold.
  for (const p of puzzles) {
    const me = info.get(p.id);
    const src = p.clueFrom === undefined ? null : byId.get(p.clueFrom);
    if (p.type === 'cipher-wheel') {
      if (src) {
        const digits = digitsOf(src.answer);
        const raw = shiftFromAnswer(src.answer);
        if (raw === null) {
          errors.push(`puzzle "${p.id}" takes its wheel key from "${src.id}", but that answer ("${src.answer}") has no letter and no number`);
        } else if (digits && (raw < 1 || raw > 25)) {
          errors.push(`puzzle "${p.id}" takes its wheel key from "${src.id}", but ${raw} is not on the wheel; the key number must be 1 to 25. Use a word answer, or set "shift" and remove "clueFrom"`);
        } else if (raw % 26 === 0) {
          errors.push(`puzzle "${p.id}" takes its wheel key from "${src.id}", but that answer starts with A, which leaves the message as it is; change the answer or set "shift" and remove "clueFrom"`);
        } else if (p.shift !== undefined && p.shift !== raw) {
          errors.push(`puzzle "${p.id}" has "shift": ${p.shift}, but the answer of "${src.id}" sets the wheel to ${digits ? raw : `${keyLetter(raw)} (${raw})`}. Remove "shift" or change the answer`);
        } else {
          me.shift = raw;
          me.keyKind = digits ? 'number' : 'word';
        }
      } else if (p.shift === undefined) {
        errors.push(`puzzle "${p.id}" has no wheel key. Set "shift" (1 to 25) to print the key on the card, or "clueFrom" to take it from an earlier answer`);
      } else {
        me.shift = p.shift;
        me.keyKind = 'printed';
      }
    }
    if (p.type === 'number-lock') {
      if (src) {
        const held = digitsOf(src.answer);
        if (held !== p.answer) {
          errors.push(`puzzle "${p.id}" has the code ${p.answer}, but the players hold the answer of "${src.id}" ("${src.answer}"), which gives ${held ? `the number ${held}` : 'no number'}. Make the two match, or remove "clueFrom" to print a counting picture`);
        }
        me.mode = 'held';
      } else if (p.riddle) {
        me.mode = 'riddle';
        warnings.push(`puzzle "${p.id}": the engine cannot check a riddle. Solve it yourself and make sure it gives ${p.answer}`);
      } else {
        me.mode = 'count';
      }
    }
  }
  return { errors, warnings, info };
}
