// lantern: aged parchment, kraft envelopes, stencil capitals and typewriter text,
// with red rubber stamps. The room is dark and one lamp is lit.

const PARCHMENT = 'radial-gradient(ellipse at 14% 12%,rgba(128,78,22,.2),transparent 46%),radial-gradient(ellipse at 88% 84%,rgba(104,58,14,.24),transparent 52%),radial-gradient(ellipse at 70% 18%,rgba(150,100,40,.12),transparent 40%),linear-gradient(160deg,#ecd9ad,#dfc48f)';
const FIBRES = 'repeating-linear-gradient(97deg,rgba(84,50,16,.07) 0 .3mm,transparent .3mm 1.9mm),repeating-linear-gradient(3deg,rgba(255,240,205,.07) 0 .25mm,transparent .25mm 2.6mm)';

export default {
  id: 'lantern',
  label: 'Lantern',
  mood: 'Aged parchment, kraft envelopes, stencil capitals and red stamps.',
  fonts: ['Stardos+Stencil:wght@400;700', 'Special+Elite'],
  css: `
.theme-lantern{--ink:#2a1b0f;--muted:#6a5034;--sheet:#f4e9cc;--card:#e6cf9e;--note:#ecd9ad;--disc:#d9b981;--accent:#a3271c;--rule:rgba(66,38,10,.42);--cut:#7b6142;--tint:rgba(118,74,22,.13);
  --env:#c59c64;--env-ink:#2a1b0f;--env-line:rgba(72,40,10,.6);--seal:#9d241b;--seal-dark:#6b130d;--seal-mark:#560d08;
  --display:"Stardos Stencil","Special Elite","Courier New",monospace;--body:"Special Elite","Courier New",Courier,monospace;--mono:"Special Elite","Courier New",Courier,monospace;--stamp-rot:-3deg}
.theme-lantern .page{background:radial-gradient(ellipse at 90% 6%,rgba(180,120,40,.16),transparent 42%),radial-gradient(ellipse at 6% 96%,rgba(130,80,24,.14),transparent 45%),#f4e9cc}
.theme-lantern .card,.theme-lantern .lock-card,.theme-lantern .jig-paper{background:${PARCHMENT};box-shadow:inset 0 0 11mm rgba(98,54,14,.4),inset 0 0 1.6mm rgba(62,32,6,.5)}
.theme-lantern .stamp{font-weight:700;border-width:.7mm;outline:.25mm solid var(--accent);outline-offset:.6mm;opacity:.93}
.theme-lantern .kit-title{font-weight:700;text-transform:uppercase}
.theme-lantern h2{text-transform:uppercase;letter-spacing:.04em;color:var(--accent)}
.theme-lantern .card-copy h3,.theme-lantern .card-reveal h3{font-weight:700;text-transform:uppercase}
.theme-lantern .hint h3,.theme-lantern .finale-title,.theme-lantern .env-title{text-transform:uppercase}
.theme-lantern .env{background:${FIBRES},radial-gradient(ellipse at 30% 20%,rgba(255,225,170,.25),transparent 55%),linear-gradient(170deg,#cba36b,#b98d55);box-shadow:inset 0 0 9mm rgba(80,44,10,.38)}
.theme-lantern .env-no span{font-weight:700}
.theme-lantern .disc-letter{font-weight:700}
.theme-lantern .jig-paper{border-color:#4a2f14}
.theme-lantern .grid,.theme-lantern .count,.theme-lantern .pair{background:rgba(255,246,222,.4)}`,
};
