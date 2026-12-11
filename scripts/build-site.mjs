// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme
//   site/shots/<theme>.jpg                 the clue-card page of each theme's own example
//   site/shots/prop-*.png                  real envelopes, cards and the assembled cipher wheel (lantern)
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderKit } from '../skills/escape-md/scripts/lib/render.mjs';
import { validate } from '../skills/escape-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/escape-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/escape-md/';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const pages = [];
const own = {};
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  own[doc.theme] = name;
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderKit(doc, { theme }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  await withBrowser(async ({ page, open }) => {
    // One theme gallery shot each: the first page of clue cards of the theme's own example.
    for (const theme of THEME_IDS) {
      await open(path.join(exDir, `${own[theme]}-${theme}.html`));
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      if (fit !== 'ok') throw new Error(`${own[theme]}-${theme}: the text does not fit the page`);
      const target = path.join(shotDir, `${theme}.jpg`);
      // Skip a page that opens with a cut-up note: its pieces crop badly.
      const handle = await page.evaluateHandle(() => [...document.querySelectorAll('.page-cards')].find((p) => !p.querySelector('.cutup')) || document.querySelector('.page-cards'));
      await handle.asElement().screenshot({ path: target, type: 'jpeg', quality: 88 });
      console.log(`shot site/shots/${theme}.jpg`);
    }

    // Props for the hero: real envelopes, cards and the wheel, on a transparent ground.
    await open(path.join(exDir, 'lighthouse-lamp-lantern.html'));
    await page.addStyleTag({ content: 'html,body,.kit,.page{background:none!important}.page-head{display:none!important}' });
    const prop = async (selector, index, name) => {
      const el = (await page.$$(selector))[index];
      if (!el) throw new Error(`no ${selector} number ${index}`);
      await el.screenshot({ path: path.join(shotDir, `prop-${name}.png`), omitBackground: true });
      console.log(`shot site/shots/prop-${name}.png`);
    };
    for (let i = 0; i < 4; i++) await prop('.env', i, `env-${i + 1}`);
    await prop('.env', 5, 'env-final');
    await prop('.card', 0, 'card-map');
    await prop('.card', 2, 'card-words');
    await prop('.card', 3, 'card-symbols');
    await page.evaluate(() => {
      const big = document.querySelector('.wheel-big svg').cloneNode(true);
      const small = document.querySelector('.wheel-small svg').cloneNode(true);
      const box = document.createElement('div');
      box.id = 'assembled';
      box.style.cssText = 'position:relative;width:640px;height:640px;margin:0;';
      big.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
      small.style.cssText = 'position:absolute;left:15%;top:15%;width:70%;height:70%;transform:rotate(-38deg);';
      const pin = document.createElement('div');
      pin.style.cssText = 'position:absolute;left:50%;top:50%;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff3c4,#d9a441 45%,#6e4a12);box-shadow:0 2px 5px rgba(0,0,0,.55)';
      box.append(big, small, pin);
      document.querySelectorAll('.page').forEach((p) => { p.style.display = 'none'; });
      document.querySelector('.kit').append(box);
    });
    await (await page.$('#assembled')).screenshot({ path: path.join(shotDir, 'prop-wheel.png'), omitBackground: true });
    console.log('shot site/shots/prop-wheel.png');
  }, { viewport: { width: 900, height: 1200 }, deviceScaleFactor: 1.5 });
}
