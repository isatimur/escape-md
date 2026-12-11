// storybook: for younger players. Round letters, round corners, sunny yellow
// envelopes, teal frames and coral labels.

const DOTS = 'radial-gradient(rgba(255,196,60,.42) .7mm,transparent .8mm) 0 0/8mm 8mm,radial-gradient(rgba(42,161,152,.2) .5mm,transparent .6mm) 4mm 4mm/8mm 8mm';

export default {
  id: 'storybook',
  label: 'Storybook',
  mood: 'For younger players: round letters, sunny envelopes, teal and coral.',
  fonts: ['Fredoka:wght@500;700', 'Nunito:ital,wght@0,400;0,700;0,800;1,400'],
  css: `
.theme-storybook{--ink:#22324b;--muted:#586a86;--sheet:#fffdf5;--card:#fff;--note:#fff8dc;--disc:#fff8dc;--accent:#e4503c;--rule:rgba(34,50,75,.26);--cut:#7d8aa0;--tint:#e4f5f2;--radius:6mm;
  --env:#ffd45c;--env-ink:#22324b;--env-line:rgba(34,50,75,.3);--seal:#2aa198;--seal-dark:#1b7a73;--seal-mark:#0f4f4a;
  --display:"Fredoka","Nunito","Trebuchet MS",sans-serif;--body:"Nunito","Trebuchet MS","Segoe UI",sans-serif;--mono:"Fredoka","Nunito","Trebuchet MS",sans-serif;--stamp-rot:-2deg}
.theme-storybook .stamp{background:#e4503c;color:#fff;border:0;border-radius:99mm;font-weight:700;letter-spacing:.04em;padding:.42em .9em .4em;box-shadow:.8mm .8mm 0 #22324b}
.theme-storybook .kit-title{font-weight:700;color:#1b7a73}
.theme-storybook h2{font-weight:700;color:#1b7a73}
.theme-storybook .meta{border:0;background:#ffd45c;border-radius:99mm;padding:2.4mm 6mm}
.theme-storybook .meta b{font-weight:700}
.theme-storybook .aloud{border:0;border-radius:5mm;background:#e4f5f2;box-shadow:inset 0 0 0 .8mm #2aa198}
.theme-storybook .box,.theme-storybook .code-boxes i,.theme-storybook .count-order i{border-radius:1.2mm}
.theme-storybook .card,.theme-storybook .lock-card{background:${DOTS},#fff;box-shadow:inset 0 0 0 1.5mm #2aa198,inset 0 0 0 2.4mm #fff}
.theme-storybook .card-copy h3,.theme-storybook .card-reveal h3{font-weight:700;color:#1b7a73}
.theme-storybook .card-env{background:#ffd45c;border-radius:99mm;padding:.3em .9em;font-weight:500;text-transform:none;letter-spacing:.01em}
.theme-storybook .card-type{font-weight:800;color:#e4503c}
.theme-storybook .card-how{background:#fff;border-radius:3mm;padding:2mm 3mm;box-shadow:0 0 0 .4mm var(--rule)}
.theme-storybook .card-main>.card-how{align-self:center}
.theme-storybook .env{border-radius:5mm;background:radial-gradient(ellipse at 50% 0,#ffe89c,transparent 60%),#ffd45c;box-shadow:inset 0 0 0 1.4mm #fff,inset 0 0 0 2mm #e4503c}
.theme-storybook .env-no svg{display:none}
.theme-storybook .env-no{width:19mm;height:19mm;margin-left:-9.5mm;border-radius:50%;background:#fff;box-shadow:0 0 0 1.1mm #e4503c}
.theme-storybook .env-no span{font-weight:700;font-size:12mm;color:#e4503c}
.theme-storybook .env-title{font-weight:700}
.theme-storybook .env-kit{top:4.4mm;inset-inline-start:5.4mm}
.theme-storybook .no{border-radius:50%;background:#2aa198;color:#fff;font-weight:700}
.theme-storybook .hint h3,.theme-storybook .finale-title{font-weight:700}
.theme-storybook .finale{border-radius:5mm;border:.8mm dashed #e4503c}
.theme-storybook .grid,.theme-storybook .count{border-radius:3mm;border:.8mm solid #2aa198;background:#fff}
.theme-storybook .grid td{border-color:rgba(42,161,152,.35)}
.theme-storybook .wordlist li,.theme-storybook .route-word b,.theme-storybook .pair{border-radius:1.6mm;background:#fff}
.theme-storybook .wordlist li{border-color:#2aa198;font-weight:500}
.theme-storybook .pair{overflow:hidden}
.theme-storybook .jig-paper{border:1.4mm solid #2aa198;background:${DOTS},#fff8dc}
.theme-storybook .jig-paper p{font-weight:700;color:#22324b}
.theme-storybook .disc-letter{font-weight:700}
.theme-storybook .cell b,.theme-storybook .map-grid td{font-weight:500}`,
};
