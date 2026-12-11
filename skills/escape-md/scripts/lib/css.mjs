// The layout every theme shares. Sizes are in millimetres so the print is true
// to scale; text sizes multiply by --scale, which the fit script lowers.
// A theme sets the variables on .kit and adds its own rules (themes/*.mjs).

export const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#24242a;min-height:100vh;display:flex;flex-direction:column;align-items:center;padding:24px 12px}
.kit{--ink:#1c1c1f;--muted:#5c5c63;--sheet:#fff;--card:#fff;--note:#fff;--disc:#fff;--accent:#b3261e;--rule:rgba(0,0,0,.28);--cut:#77777c;--tint:rgba(0,0,0,.05);
  --env:#e4d2b0;--env-ink:#1c1c1f;--env-line:rgba(0,0,0,.35);--seal:#a12a22;--seal-dark:#6e1611;--seal-mark:#5d0f0b;
  --display:Georgia,serif;--body:Georgia,serif;--mono:ui-monospace,Menlo,Consolas,monospace;--stamp-rot:-2deg;--radius:0mm;
  display:flex;flex-direction:column;align-items:center;gap:24px;color:var(--ink);font-family:var(--body)}
.page{position:relative;flex:none;width:var(--pw);height:var(--ph);padding:12mm;overflow:hidden;background:var(--sheet);color:var(--ink);
  font-size:calc(10.5pt * var(--scale, 1));line-height:1.42;display:flex;flex-direction:column;overflow-wrap:anywhere;
  box-shadow:0 2px 6px rgba(0,0,0,.3),0 18px 48px rgba(0,0,0,.35)}
.page-head{position:absolute;top:4.4mm;inset-inline:12mm;display:flex;justify-content:space-between;gap:6mm;font-size:6.8pt;line-height:1.2;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);white-space:nowrap}
.page-kit{overflow:hidden;text-overflow:ellipsis}
.icon{width:1.3em;height:1.3em;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;flex:none}
.stamp{display:inline-block;flex:none;font-family:var(--display);font-size:1.5em;line-height:1;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;color:var(--accent);border:.6mm solid var(--accent);padding:.34em .5em .26em;transform:rotate(var(--stamp-rot))}
.tag{display:block;font-size:.72em;line-height:1.3;text-transform:uppercase;letter-spacing:.1em;color:var(--muted)}
.lead{color:var(--muted);font-size:.92em;margin-bottom:3mm}
.no{display:inline-grid;place-items:center;flex:none;min-width:1.9em;height:1.9em;padding:0 .3em;font-family:var(--display);font-size:1em;line-height:1;background:var(--ink);color:var(--sheet)}
h2{font-family:var(--display);font-size:1.45em;line-height:1.1;margin-bottom:2.6mm}

.host-top{display:flex;align-items:center;gap:6mm;margin:1mm 0 5.5mm}
.host-only{font-size:.85em;color:var(--muted)}
.kit-title{font-family:var(--display);font-size:2.9em;line-height:1.02;text-wrap:balance}
.kit-tagline{font-size:1.15em;margin-top:2.5mm;color:var(--muted)}
.meta{list-style:none;display:flex;flex-wrap:wrap;gap:1mm 8mm;margin:4.5mm 0 5.5mm;padding:2.4mm 0;border-block:.3mm solid var(--rule);font-size:.95em}
.meta b{font-family:var(--display);font-size:1.25em}
.host-body{flex:1 1 auto;min-height:0;overflow:hidden;display:flex;flex-direction:column;gap:6mm}
.aloud{background:var(--tint);padding:4.5mm 5mm;border-inline-start:1.2mm solid var(--accent)}
.aloud-text p+p,.aloud-text p+ul,.aloud-text ul+p,.finale-text p+p,.reveal-text p+p{margin-top:.6em}
.aloud-text ul,.finale-text ul,.reveal-text ul{padding-inline-start:1.3em}
.checks{list-style:none;display:grid;gap:2.2mm}
.checks li{display:grid;grid-template-columns:auto 1fr;gap:3mm;align-items:start}
.box{width:4.2mm;height:4.2mm;border:.45mm solid var(--ink);margin-top:.12em;background:rgba(255,255,255,.4)}
.pack-table{width:100%;border-collapse:collapse;font-size:.93em}
.pack-table th,.pack-table td{text-align:start;padding:1.4mm 2.5mm;border-bottom:.25mm solid var(--rule);vertical-align:middle;font-weight:400}
.pack-table thead th{font-size:.76em;text-transform:uppercase;letter-spacing:.09em;color:var(--muted)}
.pack-table tbody th{width:11mm;padding-inline-start:0}
.links{list-style:none}
.link{display:grid;grid-template-columns:auto minmax(0,1fr) 25% 17%;gap:4mm;align-items:start;padding:2.5mm 0;border-bottom:.25mm solid var(--rule);font-size:.93em}
.link-what b{font-size:1.08em}
.link-type{margin-inline-start:2mm;font-size:.74em;text-transform:uppercase;letter-spacing:.09em;color:var(--accent);white-space:nowrap}
.link-what p{color:var(--muted);font-size:.92em;margin-top:.5mm}
.link-answer b{color:var(--accent)}
.hint-grid{display:grid;grid-template-columns:1fr 1fr;gap:4.5mm 9mm}
.hint h3{display:flex;gap:2.5mm;align-items:center;font-family:var(--display);font-size:1.08em;line-height:1.15;margin-bottom:1.6mm}
.hint ol{padding-inline-start:1.5em;font-size:.92em}
.hint li+li{margin-top:.8mm}
.hint .last{color:var(--muted)}
.hint .last b{color:var(--accent)}
.finale{border:.3mm solid var(--rule);padding:4mm 5mm}
.finale-title{font-family:var(--display);font-size:1.25em;line-height:1.15}
.finale-text{font-size:.95em;margin-top:1.5mm}

.env-grid{display:grid;grid-template-columns:1fr 1fr;gap:8mm;align-content:start}
.env{position:relative;height:var(--env-h);background:var(--env);color:var(--env-ink);outline:.25mm dashed var(--cut);overflow:hidden;font-size:10pt;line-height:1.3}
.env-flap{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:var(--env-line);stroke-width:1.3px;vector-effect:non-scaling-stroke}
.env-flap path{vector-effect:non-scaling-stroke}
.env-no{position:absolute;top:6%;left:50%;width:23mm;height:18.4mm;margin-left:-11.5mm;display:grid;place-items:center}
.env-no svg{position:absolute;inset:0;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.4px}
.env-no svg path{vector-effect:non-scaling-stroke}
.env-no span{position:relative;font-family:var(--display);font-size:13mm;line-height:1}
.env-seal{position:absolute;top:53%;left:50%;width:19mm;height:19mm;margin:-9.5mm 0 0 -9.5mm}
.seal{display:block;width:100%;height:100%;filter:drop-shadow(0 .5mm .6mm rgba(0,0,0,.35))}
.seal-wax{fill:var(--seal)}
.seal-shine{fill:#fff;opacity:.16}
.seal-ring{fill:none;stroke:var(--seal-dark);stroke-width:2.2}
.seal-mark{fill:none;stroke:var(--seal-mark);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.env-text{position:absolute;bottom:3.6mm;inset-inline:5mm;display:flex;flex-direction:column;align-items:center;gap:.6mm;text-align:center}
.env-title{font-family:var(--display);font-size:1.15em;line-height:1.15}
.env-open{font-size:.84em}
.env-kit{position:absolute;top:2.6mm;inset-inline-start:3.2mm;max-width:30%;font-size:5.6pt;line-height:1.25;letter-spacing:.08em;text-transform:uppercase;opacity:.7}
.code-boxes{display:flex;justify-content:center;gap:1.4mm;margin-top:1.4mm}
.code-boxes i{width:6.4mm;height:8mm;border:.45mm solid currentColor;background:rgba(255,255,255,.4)}

.card-stack{display:grid;gap:8mm}
.card,.cutup{position:relative;height:var(--card-h);color:var(--ink);font-family:var(--body);font-size:calc(10.5pt * var(--scale, 1));line-height:1.4;overflow:hidden;display:flex;flex-direction:column;overflow-wrap:anywhere}
.card{background:var(--card);outline:.25mm dashed var(--cut);padding:7mm 8mm;gap:3.5mm;border-radius:var(--radius)}
.card-head{flex:none;display:flex;align-items:center;gap:5mm;font-size:10.5pt}
.card-type{font-size:.76em;text-transform:uppercase;letter-spacing:.12em;color:var(--muted)}
.card-env{margin-inline-start:auto;font-family:var(--display);font-size:.95em;letter-spacing:.06em;text-transform:uppercase;white-space:nowrap}
.card-main{flex:1 1 auto;min-height:0;overflow:hidden;display:grid;grid-template-columns:minmax(0,1fr) 86mm;gap:6mm}
.card-copy{display:flex;flex-direction:column;gap:2.2mm;min-width:0}
.card-copy h3{font-family:var(--display);font-size:1.75em;line-height:1.05;text-wrap:balance}
.card-how{font-size:.95em}
.card-next{margin-top:auto;display:flex;gap:2mm;align-items:center;font-size:.85em;line-height:1.3;color:var(--muted);border-top:.25mm solid var(--rule);padding-top:1.8mm}
.card-art{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.5mm}
.card-answer{display:flex;align-items:flex-end;gap:2.5mm}
.card-answer .line{flex:1;height:1.6em;border-bottom:.3mm solid var(--ink)}
.blanks{display:inline-flex;gap:1mm}
.blanks i{width:1.2em;height:1.5em;border-bottom:.35mm solid var(--ink)}

.msg{display:flex;flex-wrap:wrap;gap:.9em 1.1em;justify-content:center;align-content:center;width:100%;font-family:var(--mono)}
.msg-big{--cell:2.1em}
.msg-mid{--cell:1.75em}
.msg-small{--cell:1.42em}
.word{display:inline-flex;gap:.1em}
.cell{display:inline-flex;flex-direction:column;align-items:center;width:var(--cell)}
.cell b{display:grid;place-items:center;height:1.25em;font-size:calc(var(--cell) * .78);line-height:1;font-weight:700}
.cell i{width:86%;height:calc(var(--cell) * .8);border-bottom:.3mm solid var(--ink)}
.cell.punct{width:calc(var(--cell) * .45)}
.glyph{display:block;width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}

.grid{width:84mm;height:84mm;border-collapse:collapse;table-layout:fixed;font-family:var(--mono);border:.5mm solid var(--ink);background:rgba(255,255,255,.35)}
.grid td{padding:0;text-align:center;vertical-align:middle;font-size:calc(84mm / var(--n) * .6);line-height:1;font-weight:700;border:.15mm solid var(--rule)}
.wordlist{list-style:none;display:flex;flex-wrap:wrap;gap:1.2mm 1.5mm;font-family:var(--mono);font-size:.84em;line-height:1.25}
.wordlist li{border:.25mm solid var(--ink);padding:.12em .45em;letter-spacing:.06em}

.map-grid{border-collapse:collapse;table-layout:fixed;font-family:var(--mono)}
.map-grid td,.map-grid th{width:9.4mm;height:9.4mm;padding:0;text-align:center;vertical-align:middle;line-height:1}
.map-grid th{font-family:var(--display);font-size:9.5pt;font-weight:700;color:var(--accent)}
.map-grid tr:first-child th{height:6mm}
.map-grid th:first-child{width:6mm}
.map-grid .icon{display:block;margin:auto}
.map-grid th .icon{width:5mm;height:5mm}
.map-grid td{border:.2mm dashed var(--rule);font-size:13pt;font-weight:700;background:rgba(255,255,255,.3)}
.map-grid td.mark{background:var(--tint);color:var(--accent)}
.map-grid td.mark .icon{width:7mm;height:7mm}
.map-grid tr:nth-child(2) td{border-top:.5mm solid var(--ink)}
.map-grid tr:last-child td{border-bottom:.5mm solid var(--ink)}
.map-grid td:nth-child(2){border-inline-start:.5mm solid var(--ink)}
.map-grid td:last-child{border-inline-end:.5mm solid var(--ink)}
.legend{list-style:none;display:flex;flex-wrap:wrap;justify-content:center;gap:.8mm 4mm;font-size:8.5pt;line-height:1.3}
.legend li{display:flex;gap:1.2mm;align-items:center}
.legend b{color:var(--accent)}
.route{display:flex;flex-wrap:wrap;gap:1.6mm 3.2mm;align-items:center;font-family:var(--mono);direction:ltr}
.route .tag{width:100%}
.route-word{display:inline-flex;gap:.8mm}
.route-word b{border:.3mm solid var(--ink);padding:.12em .34em;font-size:.95em;line-height:1.2;background:rgba(255,255,255,.4)}

.count{position:relative;width:86mm;height:56mm;border:.4mm solid var(--ink);background:rgba(255,255,255,.3);overflow:hidden}
.count span{position:absolute;display:block}
.count .icon{display:block;width:7.4mm;height:7.4mm}
.count-order{display:flex;flex-wrap:wrap;gap:2mm 4mm;justify-content:center}
.count-order span{display:inline-flex;align-items:center;gap:1.2mm}
.count-order .icon{width:7mm;height:7mm}
.count-order i{width:6.4mm;height:8mm;border:.45mm solid var(--ink);background:rgba(255,255,255,.4)}
.lock-art{display:flex;flex-direction:column;align-items:center;gap:3mm}
.lock-art .icon{width:36mm;height:36mm;stroke-width:1.1}

.cutup{gap:2mm}
.jig-host{flex:none;display:flex;gap:2mm;align-items:center;font-size:7.5pt;line-height:1.2;color:var(--muted)}
.jig{flex:1 1 auto;min-height:0;display:grid;grid-template-columns:repeat(var(--cols),1fr);grid-template-rows:repeat(var(--rows),1fr);gap:3mm}
.piece{position:relative;overflow:hidden;outline:.25mm dashed var(--cut)}
.jig-note{position:absolute;width:calc(var(--cols) * 100%);height:calc(var(--rows) * 100%);overflow:hidden}
.jig-paper{position:absolute;inset:0;background:var(--note);border:1.3mm double var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:3mm;padding:7mm 10mm;text-align:center}
.jig-paper p{font-family:var(--display);font-size:2.6em;line-height:1.22}
.jig-mid .jig-paper p{font-size:1.9em}
.jig-small .jig-paper p{font-size:1.4em}
.jig-mark .icon{display:block;width:11mm;height:11mm;color:var(--accent);stroke-width:1.1}
.jig-sign{font-size:.9em;color:var(--muted)}

.card-key .card-main,.card-slip .card-main,.card-reveal .card-main{display:flex;flex-direction:column;gap:4mm}
.pairs{flex:1;display:flex;flex-wrap:wrap;gap:2mm;justify-content:center;align-content:center}
.pair{display:inline-flex;flex-direction:column;align-items:center;width:10.6mm;border:.3mm solid var(--ink);background:rgba(255,255,255,.35)}
.pair b{display:grid;place-items:center;width:100%;height:10mm;font-size:7.6mm}
.pair i{width:100%;border-top:.3mm solid var(--ink);font-style:normal;font-family:var(--mono);font-weight:700;font-size:12pt;line-height:1.45;text-align:center}
.card-slip .route{flex:1;justify-content:center;align-content:center;font-size:1.7em}
.card-slip .route .tag{text-align:center;font-size:.42em}
.card-slip .card-how{text-align:center}
.slip-rose{position:absolute;inset-inline-end:8mm;bottom:8mm;width:24mm;height:24mm;stroke-width:.8;opacity:.28}
.reveal-in{margin:auto;max-width:150mm;display:flex;flex-direction:column;align-items:center;gap:3mm;text-align:center}
.reveal-star{width:13mm;height:13mm;color:var(--accent);stroke-width:1.1}
.card-reveal h3{font-family:var(--display);font-size:2.4em;line-height:1.05;text-wrap:balance}
.reveal-text{font-size:1.15em}

.wheel{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding-top:4mm}
.wheel figure{line-height:0}
.wheel-big .disc{width:var(--disc-big);height:var(--disc-big)}
.wheel-small .disc{width:var(--disc-small);height:var(--disc-small)}
.wheel-row{display:flex;align-items:center;gap:8mm;width:100%}
.wheel-how{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:4.5mm}
.wheel-how ol{padding-inline-start:1.4em;display:grid;gap:1.5mm}
.wheel-cut{display:flex;gap:2mm;align-items:center;color:var(--muted);font-size:.9em}
.disc-edge{fill:var(--disc);stroke:var(--cut);stroke-width:.5;stroke-dasharray:2 1.5}
.disc-line{fill:none;stroke:var(--ink);stroke-width:.5}
.disc-tick{stroke:var(--ink);stroke-width:.3}
.disc-letter{font-family:var(--display);font-size:11.5px;font-weight:700;fill:var(--ink)}
.disc-number{font-family:var(--mono);font-size:4.6px;fill:var(--muted)}
.disc-pin{fill:var(--ink)}
.disc-cross{stroke:var(--ink);stroke-width:.4}
.disc-rose{fill:none;stroke:var(--accent);stroke-width:.45;stroke-linejoin:round}

.lock-grid{display:grid;grid-template-columns:1fr 1fr;gap:8mm;align-content:start}
.lock-card{height:calc(var(--lock-h) - 3mm);background:var(--card);outline:.25mm dashed var(--cut);border-radius:var(--radius);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3.5mm;padding:4mm;text-align:center;font-size:9.5pt;line-height:1.3}
.stamp-code{font-size:2.5em}
.lock-what{display:flex;gap:1.5mm;align-items:center;color:var(--muted)}

.previews{display:flex;flex-wrap:wrap;gap:32px;justify-content:center;align-items:flex-start}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview .kit{display:block;zoom:.5}
.preview-sheet{width:calc(var(--pw) - 8mm);display:grid;gap:8mm;padding:8mm;background:var(--sheet)}
.preview-env{width:52%;margin:0 auto}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#ececf0}
.preview figcaption span{color:#a3a3ad;font-weight:400}
@media print{
  html,body{width:var(--pw);background:none}
  body{display:block;min-height:0;padding:0}
  .kit{display:block}
  .page{box-shadow:none;break-after:page;break-inside:avoid}
  .page:last-child{break-after:auto}
}`;
