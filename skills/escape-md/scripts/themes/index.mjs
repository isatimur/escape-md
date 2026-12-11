// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import lantern from './lantern.mjs';
import casefile from './casefile.mjs';
import starship from './starship.mjs';
import storybook from './storybook.mjs';
import manor from './manor.mjs';

export const THEMES = Object.fromEntries([lantern, casefile, starship, storybook, manor].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'lantern';
