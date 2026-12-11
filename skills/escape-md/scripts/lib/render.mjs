// Render a kit to one self-contained HTML file: host guide, envelope fronts,
// clue cards, the cipher wheel and the lock code cards, one sheet per page.
// @page matches the paper. A small inline script shrinks the text of a box
// until it fits (data-fit="ok" on <html>, data-scale on each box).

import { esc, langDir, notesToHtml } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { buildKit } from './build.mjs';
import { wordsFor } from './words.mjs';
import { tokensOf, glyphSvg, coordName, MAP_COLS } from './puzzles.mjs';
import { icon, seal, bigDisc, smallDisc, DISC_RATIO } from './art.mjs';
import { BASE_CSS } from './css.mjs';

const MARGIN = 12;
const GAP = 8;

// Shrink a box's text in small steps until its body fits. Runs again after web
// fonts load and before printing. On a narrow screen the sheets zoom to fit.
const FIT_SCRIPT = `(function(){var root=document.documentElement;function over(b){return b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1}
function fit(){var bad=0;document.querySelectorAll('[data-fitbox]').forEach(function(c){var b=c.querySelector('.fit-body');if(!b)return;var s=1;c.style.setProperty('--scale','1');while(over(b)&&s>0.6){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(over(b))bad++;});root.setAttribute('data-fit',bad?'overflow':'ok');}
function zoom(){var p=document.querySelector('.page,.preview');if(!p||!document.body.hasAttribute('data-zoom'))return;document.body.style.zoom='1';var w=p.offsetWidth+24;document.body.style.zoom=matchMedia('print').matches||innerWidth>=w?'1':String(innerWidth/w);}
fit();zoom();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('resize',zoom);addEventListener('beforeprint',function(){document.body.style.zoom='1';fit();});addEventListener('afterprint',zoom);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const two = (n) => String(n).padStart(2, '0');
const mm = (n) => `${Number(n.toFixed(2))}mm`;

/** The sizes every sheet shares, from the paper. */
function sizes(paper) {
  const innerW = paper.w - 2 * MARGIN;
  const innerH = paper.h - 2 * MARGIN;
  const big = Math.min(150, (innerH - 16) * 0.584);
  return {
    cardH: (innerH - GAP) / 2,
    envH: (innerH - 2 * GAP) / 3,
    lockH: (innerH - 3 * GAP) / 4,
    big,
    small: big * DISC_RATIO,
    innerW,
  };
}

// ---- Host guide ----

function pageShell(kind, t, doc, heading, body, { fit = true, note = '' } = {}) {
  return `<section class="page page-${kind}"${fit ? ' data-fitbox' : ''}>
<header class="page-head"><span class="page-kit" dir="auto">${esc(doc.title)}</span><span class="page-what">${esc(heading)}${note ? ` · ${esc(note)}` : ''}</span></header>
${body}
</section>`;
}

function envName(t, n) {
  return n === null ? t('ending') : `${t('envelope')} ${n}`;
}

function howLine(t, p) {
  switch (p.type) {
    case 'cipher-wheel':
      return p.keyKind === 'printed' ? t('hWheel', { k: p.keyLetter }) : t('hWheelFrom', { n: p.sourceN, k: p.keyLetter });
    case 'number-lock':
      return p.mode === 'held' ? t('hHeld', { n: p.sourceN }) : p.mode === 'riddle' ? t('hRiddle') : t('hCount');
    case 'word-search':
      return t('hSearch', { r: p.search.cells[0][1] + 1, c: p.search.cells[0][0] + 1 });
    case 'map-coordinates':
      return t('hMap', { route: p.map.route.map((w) => w.join(' ')).join(' / ') });
    case 'symbol-substitution':
      return t('hSymbol');
    default:
      return t('hJigsaw', { n: p.jigsaw.order.length });
  }
}

function hostPages(doc, kit, t, paper) {
  const n = kit.puzzles.length;
  const meta = [
    doc.players ? `<li><b dir="auto">${esc(doc.players)}</b></li>` : '',
    doc.minutes ? `<li><b>${esc(doc.minutes)}</b> ${esc(t('minutes'))}</li>` : '',
    doc.ages ? `<li><b dir="auto">${esc(doc.ages)}</b></li>` : '',
    `<li><b>${n}</b> ${esc(t('puzzles'))}</li>`,
  ].join('');
  const steps = [
    t('sPrint', { paper: paper.label }),
    t('sEnvelopes', { n: n + 1 }),
    t('sCards'),
    kit.wheelEnvelope ? t('sWheel') : '',
    ...kit.puzzles.filter((p) => p.type === 'jigsaw-note').map((p) => t('sJigsaw', { n: p.n })),
    t('sPack'),
    kit.locks.length ? t('sLocks') : '',
    t('sPlace'),
  ].filter(Boolean).map((s) => `<li><span class="box"></span><span>${esc(s)}</span></li>`);
  for (const line of doc.setup || []) steps.push(`<li><span class="box"></span><span dir="auto">${esc(line)}</span></li>`);
  steps.push(`<li><span class="box"></span><span>${esc(t('sRead'))}</span></li>`);

  const first = `<div class="host-top"><span class="stamp">${esc(t('hostGuide'))}</span><p class="host-only">${esc(t('hostOnly'))}</p></div>
<h1 class="kit-title" dir="auto">${esc(doc.title)}</h1>
${doc.tagline ? `<p class="kit-tagline" dir="auto">${esc(doc.tagline)}</p>` : ''}
<ul class="meta">${meta}</ul>
<div class="fit-body host-body">
<section class="aloud"><h2>${esc(t('readAloud'))}</h2><div class="aloud-text">${notesToHtml(doc.story)}</div></section>
<section class="setup"><h2>${esc(t('setup'))}</h2><ul class="checks">${steps.join('')}</ul></section>
</div>`;

  const packRows = kit.puzzles.map((p) => {
    const holds = [t(p.type === 'jigsaw-note' ? 'cPieces' : 'cCard', { n: two(p.n) })];
    if (kit.wheelEnvelope === p.n) holds.push(t('cWheel'));
    if (kit.keyEnvelope === p.n) holds.push(t('cKey'));
    for (const q of kit.puzzles) if (q.type === 'map-coordinates' && q.sourceN === p.n) holds.push(t('cRoute', { n: two(q.n) }));
    const where = p.hide ? `<span dir="auto">${esc(p.hide)}</span>` : esc(t(p.start ? 'wTable' : 'wHost'));
    return `<tr><th><span class="no">${p.n}</span></th><td>${esc(holds.join(', '))}</td><td>${where}</td></tr>`;
  });
  packRows.push(`<tr><th><span class="no">★</span></th><td>${esc(t('cReveal'))}</td><td>${esc(t('wHost'))}</td></tr>`);
  const chain = kit.puzzles.map((p) => `<li class="link">
<span class="no">${p.n}</span>
<div class="link-what"><b dir="auto">${esc(p.title)}</b><span class="link-type">${esc(t.type(p.type))}</span><p>${esc(howLine(t, p))}</p></div>
<div class="link-answer"><span class="tag">${esc(t('answer'))}</span><b dir="auto">${esc(p.answer)}</b></div>
<div class="link-opens"><span class="tag">${esc(t('opens'))}</span><b>${esc(envName(t, p.targetN))}</b></div>
</li>`).join('');
  const second = `<div class="fit-body host-body">
<section class="pack"><h2>${esc(t('pack'))}</h2>
<table class="pack-table"><thead><tr><th></th><th>${esc(t('packHolds'))}</th><th>${esc(t('packWhere'))}</th></tr></thead><tbody>${packRows.join('')}</tbody></table></section>
<section class="chain"><h2>${esc(t('chain'))}</h2><p class="lead">${esc(t('chainLead'))}</p><ol class="links">${chain}</ol></section>
</div>`;

  const hints = kit.puzzles.map((p) => `<section class="hint">
<h3><span class="no">${p.n}</span><span dir="auto">${esc(p.title)}</span></h3>
<ol>${(p.hints || []).map((h) => `<li dir="auto">${esc(h)}</li>`).join('')}<li class="last">${esc(t('lastResort'))} <b dir="auto">${esc(p.answer)}</b></li></ol>
</section>`).join('');
  const third = `<div class="fit-body host-body">
<section class="hints"><h2>${esc(t('hints'))}</h2><p class="lead">${esc(t('hintsLead'))}</p><div class="hint-grid">${hints}</div></section>
<section class="finale"><h2>${esc(t('ending'))}</h2><p class="finale-title" dir="auto">${esc(doc.reveal.title)}</p><div class="finale-text">${notesToHtml(doc.reveal.text)}</div></section>
</div>`;
  return [first, second, third].map((body, i) => pageShell('host', t, doc, t('hostGuide'), body, { note: `${i + 1} / 3` }));
}

// ---- Envelope fronts ----

function codeBoxes(count) {
  return `<span class="code-boxes" aria-hidden="true">${'<i></i>'.repeat(count)}</span>`;
}

function envelope(t, { no, title, open, boxes, kitTitle }) {
  return `<div class="env">
<svg class="env-flap" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0L50 60L100 0"/></svg>
<div class="env-no"><svg viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true"><path d="M16 3H84L97 16V64L84 77H16L3 64V16Z"/><path d="M19 9H81L91 19V61L81 71H19L9 61V19Z"/></svg><span>${esc(no)}</span></div>
<div class="env-seal">${seal(no === '★' ? 'star' : 'key')}</div>
<div class="env-text"><b class="env-title" dir="auto">${esc(title)}</b><span class="env-open">${esc(open)}${boxes ? codeBoxes(boxes) : ''}</span></div>
<span class="env-kit" dir="auto">${esc(kitTitle)}</span>
</div>`;
}

function envelopeList(doc, kit, t) {
  const list = kit.puzzles.map((p) => envelope(t, {
    no: String(p.n),
    title: p.title,
    open: p.start ? t('openFirst') : p.opener.lock ? t('lockedCode', { n: p.opener.digits }) : t('lockedAnswer', { n: p.opener.n }),
    boxes: !p.start && p.opener.lock ? p.opener.digits : 0,
    kitTitle: doc.title,
  }));
  list.push(envelope(t, {
    no: '★',
    title: t('ending'),
    open: kit.finalLock ? t('lockedCode', { n: kit.finalLock }) : t('lockedAnswer', { n: kit.finalFrom }),
    boxes: kit.finalLock,
    kitTitle: doc.title,
  }));
  return list;
}

// ---- Clue cards ----

function message(cells, total, longest) {
  const size = longest <= 9 && total <= 22 ? 'big' : longest <= 11 && total <= 40 ? 'mid' : 'small';
  return `<div class="msg msg-${size}" dir="auto">${cells}</div>`;
}

/** A coded message: each sign sits over a blank for the decoded letter. */
function cipherMessage(text) {
  const words = text.split(/\s+/).filter(Boolean);
  const html = words.map((w) => `<span class="word">${[...w].map((ch) => (/[A-Z]/.test(ch) ? `<span class="cell"><b>${ch}</b><i></i></span>` : `<span class="cell punct"><b>${esc(ch)}</b></span>`)).join('')}</span>`).join('');
  return message(html, text.replace(/\s/g, '').length, Math.max(...words.map((w) => w.length)));
}

function symbolMessage(tokens) {
  const words = [[]];
  for (const tk of tokens) {
    if (tk.g === undefined && /\s/.test(tk.ch)) words.push([]);
    else words[words.length - 1].push(tk);
  }
  const real = words.filter((w) => w.length);
  const html = real.map((w) => `<span class="word">${w.map((tk) => (tk.g === undefined ? `<span class="cell punct"><b>${esc(tk.ch)}</b></span>` : `<span class="cell"><b>${glyphSvg(tk.g)}</b><i></i></span>`)).join('')}</span>`).join('');
  return message(html, real.reduce((n, w) => n + w.length, 0), Math.max(...real.map((w) => w.length)));
}

function nextLine(t, p) {
  const lock = p.type === 'number-lock';
  if (p.targetN === null) return t(lock ? 'nFinalCode' : 'nFinal');
  return t(lock ? 'nCode' : 'nHost', { n: p.targetN });
}

function cardHead(t, stamp, type, env) {
  return `<header class="card-head"><span class="stamp">${esc(stamp)}</span><span class="card-type">${esc(type)}</span><span class="card-env">${esc(env)}</span></header>`;
}

function copy(t, p, how, extra = '', own = false) {
  return `<div class="card-copy">
<h3 dir="auto">${esc(p.title)}</h3>
${p.story ? `<p class="card-story" dir="auto">${esc(p.story)}</p>` : ''}
<p class="card-how${own ? ' riddle' : ''}"${own ? ' dir="auto"' : ''}>${esc(how)}</p>
${extra}
<p class="card-next">${icon('key')}<span>${esc(nextLine(t, p))}</span></p>
</div>`;
}

function blanks(count) {
  return `<span class="blanks" aria-hidden="true">${'<i></i>'.repeat(count)}</span>`;
}

function searchArt(p) {
  const { size, grid } = p.search;
  const rows = grid.map((row) => `<tr>${row.map((ch) => `<td>${esc(ch)}</td>`).join('')}</tr>`).join('');
  return `<table class="grid" style="--n:${size}" dir="ltr"><tbody>${rows}</tbody></table>`;
}

function mapArt(p) {
  const { grid, marks } = p.map;
  const at = new Map(marks.map((m) => [`${m.x},${m.y}`, m]));
  let rows = `<tr><th>${icon('compass')}</th>${[...MAP_COLS].map((c) => `<th>${c}</th>`).join('')}</tr>`;
  grid.forEach((row, y) => {
    rows += `<tr><th>${y + 1}</th>${row.map((ch, x) => {
      const m = at.get(`${x},${y}`);
      return m ? `<td class="mark">${icon(m.icon)}</td>` : `<td>${esc(ch)}</td>`;
    }).join('')}</tr>`;
  });
  const legend = marks.length ? `<ul class="legend">${marks.map((m) => `<li>${icon(m.icon)}<span dir="auto">${esc(m.name)}</span><b>${coordName(m.x, m.y)}</b></li>`).join('')}</ul>` : '';
  return `<div class="map"><table class="map-grid" dir="ltr"><tbody>${rows}</tbody></table></div>${legend}`;
}

function routeChips(t, route) {
  return `<div class="route"><span class="tag">${esc(t('route'))}</span>${route.map((w) => `<span class="route-word">${w.map((c) => `<b>${c}</b>`).join('')}</span>`).join('')}</div>`;
}

function countArt(p) {
  const { kinds, items, cols, rows } = p.count;
  const dots = items.map((it) => `<span style="left:${((it.x + 0.5) / cols * 100 + it.dx / cols * 0.5).toFixed(2)}%;top:${((it.y + 0.5) / rows * 100 + it.dy / rows * 0.5).toFixed(2)}%;transform:translate(-50%,-50%) rotate(${it.turn}deg)">${icon(it.kind)}</span>`).join('');
  return `<div class="count">${dots}</div><div class="count-order" dir="ltr">${kinds.map((k) => `<span>${icon(k)}<i></i></span>`).join('')}</div>`;
}

function lockArt(digits) {
  return `<div class="lock-art">${icon('lock')}${codeBoxes(digits)}</div>`;
}

function puzzleCard(doc, kit, t, p) {
  const head = cardHead(t, `${t('clue')} ${two(p.n)}`, t.type(p.type), `${t('envelope')} ${p.n}`);
  const answer = `<p class="card-answer"><span class="tag">${esc(t('answer'))}</span><span class="line"></span></p>`;
  let body;
  switch (p.type) {
    case 'cipher-wheel': {
      const how = p.keyKind === 'printed' ? t('iWheel', { k: p.keyLetter }) : t(p.keyKind === 'number' ? 'iWheelNumber' : 'iWheelWord', { n: p.sourceN });
      body = `${copy(t, p, how)}<div class="card-art">${cipherMessage(p.cipher)}</div>`;
      break;
    }
    case 'number-lock': {
      if (p.mode === 'count') body = `${copy(t, p, t('iCount'))}<div class="card-art">${countArt(p)}</div>`;
      else if (p.mode === 'held') body = `${copy(t, p, t('iHeld', { n: p.sourceN }))}<div class="card-art">${lockArt(p.answer.length)}</div>`;
      else body = `${copy(t, p, p.riddle, '', true)}<div class="card-art">${lockArt(p.answer.length)}</div>`;
      break;
    }
    case 'word-search': {
      const list = `<ul class="wordlist">${p.words.map((w) => `<li dir="auto">${esc(w.trim().toUpperCase())}</li>`).join('')}</ul>${answer.replace('<span class="line"></span>', blanks(tokensOf(p.answer).length))}`;
      body = `${copy(t, p, t('iSearch', { n: tokensOf(p.answer).length }), list)}<div class="card-art">${searchArt(p)}</div>`;
      break;
    }
    case 'map-coordinates': {
      const own = p.sourceN === null;
      body = `${copy(t, p, own ? t('iMap') : t('iMapFrom', { n: p.sourceN }), `${own ? routeChips(t, p.map.route) : ''}${answer}`)}<div class="card-art">${mapArt(p)}</div>`;
      break;
    }
    case 'symbol-substitution':
      body = `${copy(t, p, t('iSymbol'))}<div class="card-art">${symbolMessage(p.tokens)}</div>`;
      break;
    default: {
      const { cols, rows, order } = p.jigsaw;
      const len = [...p.answer].length;
      const size = len <= 60 ? 'big' : len <= 130 ? 'mid' : 'small';
      const note = `<div class="jig-paper"><span class="jig-mark">${icon('compass')}</span><p dir="auto">${esc(p.answer)}</p><span class="jig-sign" dir="auto">${esc(p.title)}</span></div>`;
      const pieces = order.map((piece, slot) => {
        const x = piece % cols;
        const y = Math.floor(piece / cols);
        return `<div class="piece"><div class="jig-note${slot === 0 ? ' fit-body' : ''}" style="left:${-x * 100}%;top:${-y * 100}%">${note}</div></div>`;
      }).join('');
      return `<article class="cutup jig-${size}" data-fitbox>
<p class="jig-host">${icon('scissors')}<span>${esc(`${t('clue')} ${two(p.n)} · ${t.type(p.type)} · ${t('iJigsaw', { n: p.n })}`)}</span></p>
<div class="jig" style="--cols:${cols};--rows:${rows}">${pieces}</div>
</article>`;
    }
  }
  return `<article class="card card-${p.type}" data-fitbox>${head}<div class="card-main fit-body">${body}</div></article>`;
}

function keyCard(kit, t) {
  const pairs = [...kit.symbolKey].map(([ch, g]) => `<span class="pair"><b>${glyphSvg(g)}</b><i>${esc(ch)}</i></span>`).join('');
  return `<article class="card card-key" data-fitbox>${cardHead(t, t('symbolKey'), t.type('symbol-substitution'), `${t('envelope')} ${kit.keyEnvelope}`)}
<div class="card-main fit-body"><p class="card-how">${esc(t('iKey'))}</p><div class="pairs">${pairs}</div></div></article>`;
}

function slipCard(t, p) {
  return `<article class="card card-slip" data-fitbox>${cardHead(t, t('routeSlip'), t.type('map-coordinates'), `${t('envelope')} ${p.sourceN}`)}
<div class="card-main fit-body">${routeChips(t, p.map.route)}<p class="card-how">${esc(t('iSlip'))}</p>${icon('compass', 'slip-rose')}</div></article>`;
}

function revealCard(doc, t) {
  return `<article class="card card-reveal" data-fitbox>${cardHead(t, t('ending'), '', `${t('envelope')} ★`)}
<div class="card-main fit-body"><div class="reveal-in">${icon('star', 'reveal-star')}<h3 dir="auto">${esc(doc.reveal.title)}</h3><div class="reveal-text">${notesToHtml(doc.reveal.text)}</div></div></div></article>`;
}

function cardList(doc, kit, t) {
  const cards = [];
  for (const p of kit.puzzles) {
    cards.push(puzzleCard(doc, kit, t, p));
    if (kit.symbolKey && kit.keyEnvelope === p.n) cards.push(keyCard(kit, t));
    for (const q of kit.puzzles) if (q.type === 'map-coordinates' && q.sourceN === p.n) cards.push(slipCard(t, q));
  }
  cards.push(revealCard(doc, t));
  return cards;
}

// ---- Wheel and lock codes ----

function wheelPage(doc, kit, t) {
  const steps = t.list('wheelSteps').map((s) => `<li>${esc(s.replace('{n}', kit.wheelEnvelope))}</li>`).join('');
  const body = `<div class="wheel">
<figure class="wheel-big">${bigDisc()}</figure>
<div class="wheel-row"><figure class="wheel-small">${smallDisc()}</figure>
<div class="wheel-how"><span class="stamp">${esc(t('wheel'))}</span><ol>${steps}</ol><p class="wheel-cut">${icon('scissors')}<span>${esc(t('cut'))}</span></p></div></div>
</div>`;
  return pageShell('wheel', t, doc, t('wheel'), body, { fit: false });
}

function lockCard(t, p) {
  return `<div class="lock-card"><span class="lock-kicker">${esc(`${t('clue')} ${two(p.n)}`)} · <span dir="auto">${esc(p.title)}</span></span>
<span class="stamp stamp-code">${esc(t('code'))} <span dir="ltr">${esc(p.answer)}</span></span>
<span class="lock-what">${icon('lock')}${esc(p.targetN === null ? t('locksFinal') : t('locks', { n: p.targetN }))}</span></div>`;
}

const chunk = (list, n) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));

function kitPages(doc, theme, paper) {
  const kit = buildKit(doc);
  const t = wordsFor(doc.lang);
  const pages = hostPages(doc, kit, t, paper);
  for (const group of chunk(envelopeList(doc, kit, t), 6)) {
    pages.push(pageShell('envelopes', t, doc, t('envelopes'), `<div class="env-grid">${group.join('')}</div>`, { fit: false, note: t('cut') }));
  }
  for (const group of chunk(cardList(doc, kit, t), 2)) {
    pages.push(pageShell('cards', t, doc, t('cards'), `<div class="card-stack">${group.join('')}</div>`, { fit: false, note: t('cut') }));
  }
  if (kit.wheelEnvelope) pages.push(wheelPage(doc, kit, t));
  for (const group of chunk(kit.locks.map((p) => lockCard(t, p)), 8)) {
    pages.push(pageShell('locks', t, doc, t('lockCards'), `<p class="lead lock-lead">${esc(t('lockLead'))}</p><div class="lock-grid">${group.join('')}</div>`, { fit: false }));
  }
  return { pages, kit, t };
}

function sizeVars(paper) {
  const s = sizes(paper);
  return `--pw:${paper.w}mm;--ph:${paper.h}mm;--card-h:${mm(s.cardH)};--env-h:${mm(s.envH)};--lock-h:${mm(s.lockH)};--disc-big:${mm(s.big)};--disc-small:${mm(s.small)}`;
}

function page({ doc, themes, paper, body, webfonts, zoom }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
:root{${sizeVars(paper)}}
${BASE_CSS}
${themes.map((th) => th.css).join('\n')}
</style>
</head>
<body${zoom ? ' data-zoom' : ''}>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

/** Render the whole kit, print-ready. Options override the document's theme and paper. */
export function renderKit(doc, { theme, paper, webfonts = true } = {}) {
  const th = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const { pages } = kitPages(doc, th, p);
  return page({ doc, themes: [th], paper: p, body: `<main class="kit theme-${th.id}">\n${pages.join('\n')}\n</main>`, webfonts, zoom: true });
}

/** The themes a preview shows when none are named: the kit's own theme and the next two. */
export function previewThemes(doc, count = 3) {
  const start = Math.max(0, THEME_IDS.indexOf(doc.theme || DEFAULT_THEME));
  return Array.from({ length: Math.min(count, THEME_IDS.length) }, (_, i) => THEME_IDS[(start + i) % THEME_IDS.length]);
}

/** Render the first envelope and the first two cards in several themes, side by side, for the user to pick one. */
export function renderPreview(doc, { themes, paper, webfonts = true } = {}) {
  const list = (themes || previewThemes(doc)).map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const kit = buildKit(doc);
  const t = wordsFor(doc.lang);
  const env = envelopeList(doc, kit, t)[0];
  const cards = cardList(doc, kit, t).slice(0, 2).join('');
  const body = list
    .map((th) => `<figure class="preview"><div class="kit theme-${th.id}"><div class="preview-sheet"><div class="preview-env">${env}</div><div class="card-stack">${cards}</div></div></div><figcaption>${esc(th.id)} <span>· ${esc(th.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body: `<div class="previews">${body}</div>`, webfonts, zoom: false });
}
