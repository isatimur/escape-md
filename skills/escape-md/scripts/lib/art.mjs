// Fixed drawings: icons, the wax seal, the padlock and the two wheel discs.
// Everything here is the engine's own SVG; no user text enters this file.

import { ALPHABET } from './ciphers.mjs';

const ICON_PATHS = {
  key: '<circle cx="7" cy="12" r="4"/><circle cx="7" cy="12" r="1.2"/><path d="M11 12h10M17 12v3.4M20.2 12v2.6"/>',
  star: '<path d="M12 2.5l2.9 6.2 6.6.8-4.9 4.6 1.3 6.7L12 17.5l-5.9 3.3 1.3-6.7-4.9-4.6 6.6-.8z"/>',
  moon: '<path d="M15.5 3a9 9 0 1 0 5.6 15.6A7.6 7.6 0 0 1 15.5 3z"/>',
  lantern: '<path d="M8 8.5h8v9.5H8zM9 8.5l1-3h4l1 3M10.2 5.5a1.8 1.8 0 0 1 3.6 0M7 18h10v2.2H7zM12 11.2c1.4 1.4 1.4 3 0 4-1.4-1-1.4-2.6 0-4z"/>',
  bell: '<path d="M5.5 17h13l-1.6-2.6V11a4.9 4.9 0 0 0-9.8 0v3.4zM10.4 19.4a1.6 1.6 0 0 0 3.2 0M12 3.8v2.3"/>',
  leaf: '<path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14zM5 19l9.5-9.5M9.5 14.5v-3.6M9.5 14.5h3.6"/>',
  tree: '<path d="M12 2.8l5.6 8.4h-2.8l4 6.3H5.2l4-6.3H6.4zM12 17.5v3.7"/>',
  house: '<path d="M3.5 11.2L12 4l8.5 7.2M6 9.6V20h12V9.6M10 20v-5.2h4V20"/>',
  tower: '<path d="M9 21V8.5h6V21M7.6 8.5h8.8M7.6 8.5V5h2.1v1.6h1.5V5h1.6v1.6h1.5V5h2.1v3.5M11 12.5h2v3.4h-2z"/>',
  mountain: '<path d="M2 20l7.2-12.4 3.9 6 2-3L22 20zM7.3 10.6l1.8 1.3 1.7-1.5"/>',
  boat: '<path d="M3 15.5h18l-3.2 4.7H6.2zM12 15.5V3.8l6.2 8.6H12M12 6.2l-4.4 6.2H12"/>',
  well: '<path d="M6 21v-8h12v8zM4.8 13h14.4M7.2 13V6.4h9.6V13M5.6 6.6L12 3.2l6.4 3.4M12 6.6v3.6M10.6 10.2h2.8v1.9h-2.8z"/>',
  lock: '<path d="M5 10.5h14V21H5zM8 10.5V7.4a4 4 0 0 1 8 0v3.1M12 14.4v3"/>',
  scissors: '<circle cx="6" cy="7" r="2.6"/><circle cx="6" cy="17" r="2.6"/><path d="M8.2 8.4L21 17.5M8.2 15.6L21 6.5"/>',
  compass: '<circle cx="12" cy="12" r="9.2"/><path d="M12 1.5l2.2 8.3L22.5 12l-8.3 2.2L12 22.5l-2.2-8.3L1.5 12l8.3-2.2zM12 7.5l1.2 3.3 3.3 1.2-3.3 1.2-1.2 3.3-1.2-3.3L7.5 12l3.3-1.2z"/>',
};

/** A line icon. Colour and weight come from CSS. */
export function icon(name, cls = '') {
  return `<svg class="icon icon-${name}${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name] || ICON_PATHS.star}</svg>`;
}

/** The wax seal: an uneven red disc with a ring and a key pressed into it. */
export function seal(mark = 'key') {
  const pts = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const r = 45 + 2.6 * Math.sin(i * 2.3) + 1.8 * Math.cos(i * 5.1 + 1);
    pts.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]);
  }
  let d = '';
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length];
    const mx = ((p[0] + q[0]) / 2).toFixed(1);
    const my = ((p[1] + q[1]) / 2).toFixed(1);
    d += i === 0 ? `M${mx} ${my}` : `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${mx} ${my}`;
  });
  d += `Q${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} ${((pts[0][0] + pts[1][0]) / 2).toFixed(1)} ${((pts[0][1] + pts[1][1]) / 2).toFixed(1)}Z`;
  return `<svg class="seal" viewBox="0 0 100 100" aria-hidden="true"><path class="seal-wax" d="${d}"/><ellipse class="seal-shine" cx="36" cy="30" rx="20" ry="11" transform="rotate(-28 36 30)"/><circle class="seal-ring" cx="50" cy="50" r="31"/><g class="seal-mark" transform="translate(29 29) scale(1.75)">${ICON_PATHS[mark] || ICON_PATHS.key}</g></svg>`;
}

const STEP = 360 / 26;
// The small disc is this share of the big disc, so its rim sits inside the big ring.
export const DISC_RATIO = 0.7;

/** The big disc of the cipher wheel: the plain alphabet around the rim. */
export function bigDisc() {
  let out = '<circle class="disc-edge" r="99"/><circle class="disc-line" r="73.5"/><circle class="disc-line" r="96"/>';
  for (let i = 0; i < 26; i++) {
    const a = (i * STEP).toFixed(3);
    out += `<line class="disc-tick" transform="rotate(${((i + 0.5) * STEP).toFixed(3)})" y1="-73.5" y2="-96"/>`;
    out += `<text class="disc-letter" transform="rotate(${a}) translate(0 -84.6)" text-anchor="middle" dominant-baseline="central">${ALPHABET[i]}</text>`;
  }
  out += '<circle class="disc-pin" r="1.4"/><path class="disc-cross" d="M-5 0h10M0 -5v10"/>';
  return `<svg class="disc disc-big" viewBox="-100 -100 200 200" aria-hidden="true">${out}</svg>`;
}

/** The small disc: the cipher alphabet, with the numbers 0 to 25 under the letters. */
export function smallDisc() {
  const R = 100 * DISC_RATIO;
  let out = `<circle class="disc-edge" r="${R - 0.8}"/><circle class="disc-line" r="${R - 20}"/><circle class="disc-line" r="${R - 28}"/>`;
  for (let i = 0; i < 26; i++) {
    const a = (i * STEP).toFixed(3);
    out += `<line class="disc-tick" transform="rotate(${((i + 0.5) * STEP).toFixed(3)})" y1="${-(R - 28)}" y2="${-(R - 0.8)}"/>`;
    out += `<text class="disc-letter" transform="rotate(${a}) translate(0 ${-(R - 10.4)})" text-anchor="middle" dominant-baseline="central">${ALPHABET[i]}</text>`;
    out += `<text class="disc-number" transform="rotate(${a}) translate(0 ${-(R - 24)})" text-anchor="middle" dominant-baseline="central">${i}</text>`;
  }
  out += `<g class="disc-rose" transform="translate(-26 -26) scale(2.1667)">${ICON_PATHS.compass}</g><circle class="disc-pin" r="1.4"/>`;
  return `<svg class="disc disc-small" viewBox="${-R} ${-R} ${2 * R} ${2 * R}" aria-hidden="true">${out}</svg>`;
}
