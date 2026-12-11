// manor: a country-house mystery. Ivory cards in double gold frames, high
// contrast italics, book serif text and bottle-green envelopes.

const FRAME = 'inset 0 0 0 1.6mm #fbf7ec,inset 0 0 0 1.9mm #8c6a1f,inset 0 0 0 2.8mm #fbf7ec,inset 0 0 0 3mm #8c6a1f';

export default {
  id: 'manor',
  label: 'Manor',
  mood: 'Country-house mystery: ivory and gold frames, italic serifs, green envelopes.',
  fonts: ['Playfair+Display:ital,wght@0,700;0,900;1,700', 'EB+Garamond:ital,wght@0,400;0,600;1,400'],
  css: `
.theme-manor{--ink:#1d2b22;--muted:#586659;--sheet:#f8f3e6;--card:#fbf7ec;--note:#fbf7ec;--disc:#fbf7ec;--accent:#8c6a1f;--rule:rgba(140,106,31,.6);--cut:#7b7462;--tint:rgba(140,106,31,.1);
  --env:#1f3d2f;--env-ink:#f1e3b8;--env-line:rgba(241,227,184,.42);--seal:#b28b2f;--seal-dark:#7c5e16;--seal-mark:#55400b;
  --display:"Playfair Display","Bodoni MT",Didot,Georgia,serif;--body:"EB Garamond",Garamond,"Hoefler Text",Georgia,serif;--mono:"Playfair Display",Georgia,serif;--stamp-rot:0deg}
.theme-manor .page{font-size:calc(11.6pt * var(--scale, 1));line-height:1.36}
.theme-manor .card{font-size:calc(11.6pt * var(--scale, 1));line-height:1.34}
.theme-manor .stamp{border:0;border-block:.35mm solid var(--accent);font-style:italic;font-weight:700;text-transform:none;letter-spacing:.01em;font-size:1.5em;padding:.2em .1em .24em;color:var(--ink)}
.theme-manor .host-top{flex-direction:column;align-items:center;gap:2mm;text-align:center}
.theme-manor .kit-title{font-weight:900;text-align:center;font-size:2.7em}
.theme-manor .kit-tagline{text-align:center;font-style:italic}
.theme-manor .meta{justify-content:center;border-block:.3mm solid var(--accent);box-shadow:0 -.9mm 0 -.6mm var(--accent),0 .9mm 0 -.6mm var(--accent)}
.theme-manor .meta b{font-style:italic;font-weight:700}
.theme-manor h2{font-style:italic;font-weight:700;font-size:1.4em;display:flex;align-items:center;gap:3mm}
.theme-manor h2::before,.theme-manor h2::after{content:"";flex:1;height:.3mm;background:var(--rule)}
.theme-manor .aloud{background:none;border:0;border-block:.3mm solid var(--rule);padding:3.5mm 9mm;text-align:center;font-style:italic;font-size:1.06em}
.theme-manor .card,.theme-manor .lock-card{box-shadow:${FRAME};padding:9mm 10mm 8mm}
.theme-manor .card-head{justify-content:center}
.theme-manor .card-env{margin-inline-start:0;font-style:italic;font-weight:700;text-transform:none;letter-spacing:0;font-size:1.05em;color:var(--accent)}
.theme-manor .card-type{order:-1;font-variant:small-caps;text-transform:lowercase;letter-spacing:.14em;font-size:.95em}
.theme-manor .card-copy h3{font-style:italic;font-weight:700;font-size:1.7em}
.theme-manor .card-reveal h3{font-weight:900}
.theme-manor .card-how{font-size:1em}
.theme-manor .card-story{font-style:italic}
.theme-manor .env{box-shadow:inset 0 0 0 2mm #1f3d2f,inset 0 0 0 2.3mm #c9a54c,inset 0 0 0 3.1mm #1f3d2f,inset 0 0 0 3.3mm #c9a54c;background:radial-gradient(ellipse at 50% 30%,#2b5240,#1a3327)}
.theme-manor .env-no svg{stroke:#c9a54c}
.theme-manor .env-no span{font-style:italic;font-weight:700;font-size:12mm}
.theme-manor .env-title{font-style:italic;font-weight:700;font-size:1.2em}
.theme-manor .env-text{bottom:5.6mm}
.theme-manor .env-kit{top:5mm;inset-inline-start:6mm}
.theme-manor .no{background:none;color:var(--ink);border:.4mm solid var(--accent);border-radius:50%;font-style:italic;font-weight:700}
.theme-manor .hint h3,.theme-manor .finale-title{font-style:italic;font-weight:700}
.theme-manor .finale{border:0;border-block:.3mm solid var(--rule);text-align:center}
.theme-manor .jig-paper{border:0;box-shadow:${FRAME}}
.theme-manor .jig-paper p{font-style:italic;font-weight:700}
.theme-manor .disc-letter{font-weight:900;font-size:11px}
.theme-manor .disc-number{font-family:"EB Garamond",Georgia,serif;font-size:5.2px}
.theme-manor .cell b,.theme-manor .grid td,.theme-manor .map-grid td,.theme-manor .pair i{font-weight:700}
.theme-manor .wordlist{font-weight:700;font-size:.8em}
.theme-manor .stamp-code{font-size:2.3em}`,
};
