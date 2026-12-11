// What `npm run print-check` prints. The kit (skill-kit) does the rest:
// it opens each case in Chromium, prints it to PDF, and checks the page count and the text scale.
// Every example x theme x paper must print on exactly the pages pageCount() predicts.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderKit } from '../skills/escape-md/scripts/lib/render.mjs';
import { validate } from '../skills/escape-md/scripts/lib/validate.mjs';
import { pageCount } from '../skills/escape-md/scripts/lib/build.mjs';
import { PAPER_IDS } from '../skills/escape-md/scripts/lib/papers.mjs';
import { THEME_IDS } from '../skills/escape-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function* cases() {
  const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
  for (const file of examples) {
    const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
    const { errors } = validate(doc);
    if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
    for (const theme of THEME_IDS) {
      for (const paper of PAPER_IDS) {
        yield { name: `${path.basename(file, '.json')}-${theme}-${paper}`, html: renderKit(doc, { theme, paper }), pages: pageCount(doc) };
      }
    }
  }
}

// Below this the fit script has shrunk the text too far to read.
export const minScale = 0.7;
