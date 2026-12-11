// starship: a ship's console. Blueprint grid, wide technical capitals,
// navy access panels and one orange alert colour.

const GRID = 'linear-gradient(rgba(22,150,205,.14) .2mm,transparent .2mm) 0 0/5mm 5mm,linear-gradient(90deg,rgba(22,150,205,.14) .2mm,transparent .2mm) 0 0/5mm 5mm';

export default {
  id: 'starship',
  label: 'Starship',
  mood: 'Ship console: blueprint grid, wide capitals, navy panels, orange alerts.',
  fonts: ['Orbitron:wght@500;800', 'Exo+2:ital,wght@0,400;0,600;1,400', 'Share+Tech+Mono'],
  css: `
.theme-starship{--ink:#0b1d33;--muted:#466079;--sheet:#fff;--card:#eef7fc;--note:#eef7fc;--disc:#eef7fc;--accent:#d9481c;--rule:rgba(22,140,195,.55);--cut:#5c7890;--tint:rgba(22,150,205,.1);
  --env:#0b1d33;--env-ink:#dff6ff;--env-line:rgba(111,227,255,.55);--seal:#e4572e;--seal-dark:#a23614;--seal-mark:#6f220a;
  --display:"Orbitron","Exo 2","Trebuchet MS",sans-serif;--body:"Exo 2","Trebuchet MS","Segoe UI",sans-serif;--mono:"Share Tech Mono","Courier New",monospace;--stamp-rot:0deg}
.theme-starship .stamp{background:#0b1d33;color:#6fe3ff;border:0;border-inline-start:2mm solid #d9481c;font-size:1.12em;font-weight:800;letter-spacing:.16em;padding:.55em .8em .5em}
.theme-starship .kit-title{font-size:2.25em;font-weight:800;text-transform:uppercase;letter-spacing:.02em;line-height:1.08}
.theme-starship h2{font-size:1.05em;font-weight:800;text-transform:uppercase;letter-spacing:.14em;display:flex;align-items:center;gap:3mm}
.theme-starship h2::after{content:"";flex:1;height:.3mm;background:var(--rule)}
.theme-starship .meta{border:0;background:#0b1d33;color:#dff6ff;padding:2.6mm 4mm}
.theme-starship .meta b{color:#6fe3ff;font-weight:800;font-size:1.05em}
.theme-starship .aloud{background:${GRID},#eef7fc;border:.3mm solid var(--rule);border-inline-start:1.4mm solid #d9481c}
.theme-starship .card,.theme-starship .lock-card{background:${GRID},#eef7fc}
.theme-starship .card::before,.theme-starship .card::after,.theme-starship .lock-card::before,.theme-starship .lock-card::after{content:"";position:absolute;width:9mm;height:9mm;border:.7mm solid #0b1d33}
.theme-starship .card::before,.theme-starship .lock-card::before{top:2.4mm;inset-inline-start:2.4mm;border-inline-end:0;border-bottom:0}
.theme-starship .card::after,.theme-starship .lock-card::after{bottom:2.4mm;inset-inline-end:2.4mm;border-inline-start:0;border-top:0}
.theme-starship .card-copy h3,.theme-starship .card-reveal h3{font-size:1.32em;font-weight:800;text-transform:uppercase;letter-spacing:.03em;line-height:1.15}
.theme-starship .card-reveal h3{font-size:1.8em}
.theme-starship .card-env{font-size:.72em;font-weight:500;letter-spacing:.16em;color:var(--accent)}
.theme-starship .card-type{font-family:var(--mono);letter-spacing:.16em}
.theme-starship .card-how{font-family:var(--mono);font-size:.92em;background:rgba(11,29,51,.07);padding:1.6mm 2.2mm;border-inline-start:.8mm solid #19a9d6}
.theme-starship .env{box-shadow:inset 0 0 0 1.2mm #0b1d33,inset 0 0 0 1.5mm rgba(111,227,255,.7);background:radial-gradient(ellipse at 50% 0,rgba(40,130,190,.45),transparent 62%),#0b1d33}
.theme-starship .env-no svg{stroke:#6fe3ff}
.theme-starship .env-no span{font-weight:800;font-size:11mm;color:#fff}
.theme-starship .env-title{font-size:.86em;font-weight:800;text-transform:uppercase;letter-spacing:.1em}
.theme-starship .env-open{font-family:var(--mono);color:#6fe3ff}
.theme-starship .code-boxes i{background:rgba(111,227,255,.12)}
.theme-starship .no{font-size:.82em;font-weight:800;background:#0b1d33;color:#6fe3ff}
.theme-starship .hint h3,.theme-starship .finale-title{font-size:.9em;font-weight:800;text-transform:uppercase;letter-spacing:.06em}
.theme-starship .link-type{font-family:var(--mono)}
.theme-starship .jig-paper{border:.6mm solid #0b1d33;background:${GRID},#eef7fc}
.theme-starship .jig-paper p{font-size:1.9em;font-weight:800;text-transform:uppercase;letter-spacing:.03em}
.theme-starship .jig-mid .jig-paper p{font-size:1.4em}
.theme-starship .jig-small .jig-paper p{font-size:1.08em}
.theme-starship .disc-letter{font-weight:800;font-size:9.5px}
.theme-starship .stamp-code{font-size:1.9em}`,
};
