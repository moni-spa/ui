/**
 * The colors that come with the library, made with `@moni-labs/ui-theme` from its default color. In
 * `packages/core/src/styles/generated/`: `theme-default.css`, and `themes/<variant>.css` for the nine palettes. And
 * `packages/core/src/tokens/catalogue.json`, with their names.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { generateThemeCss, generateThemeTokens, THEME_VARIANTS } from '../packages/theme/src/index.ts';

const DEFAULT_SEED = '#6750A4';

const defaultOut = resolve(import.meta.dir, '../packages/core/src/styles/generated/theme-default.css');
const themesDir = resolve(import.meta.dir, '../packages/core/src/styles/generated/themes');
const catalogueOut = resolve(import.meta.dir, '../packages/core/src/tokens/catalogue.json');

await mkdir(dirname(defaultOut), { recursive: true });
await mkdir(themesDir, { recursive: true });
await mkdir(dirname(catalogueOut), { recursive: true });

const defaultCss = `/* Written by scripts/generate-themes.ts: the "expressive" palette of ${DEFAULT_SEED} */\n${generateThemeCss({
  seed: DEFAULT_SEED,
  variant: 'expressive',
  prefix: 'mn',
})}`;
await writeFile(defaultOut, defaultCss, 'utf8');

for (const variant of THEME_VARIANTS) {
  const css = `/* Written by scripts/generate-themes.ts: the "${variant}" palette of ${DEFAULT_SEED} */\n${generateThemeCss({
    seed: DEFAULT_SEED,
    variant,
    prefix: 'mn',
    selector: `:root[data-mn-theme='${variant}'], [data-mn-theme='${variant}']`,
  })}`;
  await writeFile(resolve(themesDir, `${variant}.css`), css, 'utf8');
}

const defaultTokens = generateThemeTokens({ seed: DEFAULT_SEED, variant: 'expressive' });
const catalogue = {
  prefix: 'mn',
  defaultSeed: DEFAULT_SEED,
  defaultVariant: 'expressive',
  colorRoles: Object.keys(defaultTokens.light).map((role) => `--mn-color-${role}`),
  variants: THEME_VARIANTS,
  contrastLevels: ['standard', 'medium', 'high'],
  motionSchemes: ['expressive', 'standard'],
};
await writeFile(catalogueOut, JSON.stringify(catalogue, null, 2) + '\n', 'utf8');

console.log(
  `Generated default theme (${Object.keys(defaultTokens.light).length} color roles) + ${THEME_VARIANTS.length} variant presets + catalogue.json`,
);
