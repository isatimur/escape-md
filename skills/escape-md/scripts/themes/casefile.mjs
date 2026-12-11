// casefile: a detective's evidence folder. Manila cards, black label bars,
// condensed capitals, typewriter text and yellow hazard tape.

const TAPE = 'repeating-linear-gradient(135deg,#f5c400 0 3mm,#111 3mm 6mm)';

export default {
  id: 'casefile',
  label: 'Case file',
  mood: 'Evidence folder: manila cards, black label bars and hazard tape.',
  fonts: ['Oswald:wght@500;700', 'Courier+Prime:ital,wght@0,400;0,700;1,400'],
  css: `
.theme-casefile{--ink:#121212;--muted:#56544c;--sheet:#fff;--card:#f3e6bb;--note:#fffdf2;--disc:#f3e6bb;--accent:#1c3f94;--rule:rgba(18,18,18,.35);--cut:#6f6f6f;--tint:#fff6cf;
  --env:#f6f4ee;--env-ink:#121212;--env-line:rgba(18,18,18,.22);--seal:#1c3f94;--seal-dark:#112a66;--seal-mark:#0b1c47;
  --display:"Oswald","Arial Narrow",Impact,sans-serif;--body:"Courier Prime","Courier New",Courier,monospace;--mono:"Courier Prime","Courier New",Courier,monospace;--stamp-rot:0deg}
.theme-casefile .stamp{background:#121212;color:#fff;border:0;font-weight:700;letter-spacing:.1em;padding:.36em .7em .34em;border-inline-start:2.2mm solid #f5c400}
.theme-casefile .kit-title{font-weight:700;text-transform:uppercase;letter-spacing:.005em;padding-bottom:3mm;border-bottom:1.6mm solid #121212}
.theme-casefile h2{font-weight:700;text-transform:uppercase;letter-spacing:.06em}
.theme-casefile h2::before{content:"";display:inline-block;width:3.2mm;height:3.2mm;margin-inline-end:2.2mm;background:#f5c400;outline:.4mm solid #121212}
.theme-casefile .meta{border-block:0;background:#121212;color:#fff;padding:2.4mm 4mm}
.theme-casefile .aloud{border-inline-start:0;border:.4mm solid #121212;box-shadow:1.2mm 1.2mm 0 #f5c400}
.theme-casefile .card,.theme-casefile .lock-card{padding-top:10.5mm;background:linear-gradient(#f7ecc8,#eedfae)}
.theme-casefile .card::before,.theme-casefile .lock-card::before{content:"";position:absolute;inset:0 0 auto 0;height:3.4mm;background:${TAPE}}
.theme-casefile .card-copy h3,.theme-casefile .card-reveal h3{font-weight:700;text-transform:uppercase;letter-spacing:.01em}
.theme-casefile .card-env{background:#121212;color:#f5c400;padding:.3em .7em;font-weight:500}
.theme-casefile .card-how{border-inline-start:.9mm solid #121212;padding-inline-start:2.6mm}
.theme-casefile .env{border:1.4mm solid #121212;box-shadow:inset 0 0 0 .9mm #f6f4ee,inset 0 0 0 1.3mm #121212}
.theme-casefile .env::after{content:"";position:absolute;inset:auto 0 0 0;height:3mm;background:${TAPE}}
.theme-casefile .env-no svg{fill:#121212;stroke:#121212}
.theme-casefile .env-no span{color:#f5c400;font-weight:700}
.theme-casefile .env-title{font-weight:700;text-transform:uppercase;letter-spacing:.04em}
.theme-casefile .env-text{bottom:5.6mm}
.theme-casefile .hint h3,.theme-casefile .finale-title{font-weight:700;text-transform:uppercase}
.theme-casefile .no{background:#121212;color:#f5c400;font-weight:700}
.theme-casefile .link-answer b{background:#f5c400;color:#121212;padding:0 .3em}
.theme-casefile .jig-paper{border:.8mm solid #121212;background:repeating-linear-gradient(#fffdf2 0 7.6mm,rgba(28,63,148,.22) 7.6mm 7.9mm)}
.theme-casefile .disc-letter{font-weight:700}`,
};
