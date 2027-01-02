/**
 * Every class, `data-mn-*` attribute and `--mn-*` variable of the stylesheets is explained in the docs, or is
 * something that the library writes by itself. The docs, their search and the editors read them from the same lists.
 */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { CSS_CLASSES, CSS_VARIABLES } from '../docs/src/docs/css-names.ts';
import names from '../docs/src/docs/css-names.json';
import { documentedNames, readCssNames } from '../scripts/css-names.ts';
import { readElementSpecs } from '../scripts/element-specs.ts';
import { generateMetadata } from '../scripts/generate-metadata.ts';

const ROOT = resolve(import.meta.dir, '..');

/** What the behaviors write by themselves. Nobody has to write it, and it can change in any version. */
const INTERNAL = {
  classes: [
    'command-empty command-group-label command-header command-input command-item command-list command-palette-dialog',
    'data-table-check-cell data-table-count data-table-empty table-sort',
    'date-picker-cell date-picker-header date-picker-list date-picker-option date-picker-week date-picker-weekdays date-picker-year date-picker-years',
    'dial-face dial-hand dial-num dial-numbers dial-pivot dial-selector',
    'field-resize-handle field-supporting-text otp-input-cell overflow-trigger',
    'paginator-controls paginator-pages progress-buffer progress-value pull-to-refresh-indicator',
    'scroll-field-input scroll-field-list scroll-field-row scrollbar-thumb scrollbar-track',
    'seekbar-buffer seekbar-handle seekbar-remaining seekbar-svg seekbar-time seekbar-track-wrap',
    'select-arrow sheet-handle-button sheet-side-handle slide-group-nav',
    'slider-active slider-bubble slider-handle slider-inactive slider-rail slider-segment slider-thumb slider-ticks slider-track',
    'time-picker-box time-picker-header time-picker-input-row time-picker-period',
  ],
  attributes: [
    'active compressed dismissed editing enhanced file-empty file-enhanced filled icon inactive mode-toggle morph nav outside overlap',
    'part placed pointer-focus range reordering rippling running scrolled seeking settling stop submenu-open superseded view visible',
  ],
};
const list = (lines: readonly string[]) => lines.flatMap((line) => line.split(' ')).sort();

const read = async (folder: string, ending: string, skip = '\0') => {
  const files = (await readdir(resolve(ROOT, folder), { recursive: true })).filter((name) => name.endsWith(ending) && !name.includes(skip));
  return (await Promise.all(files.map((name) => readFile(resolve(ROOT, folder, name), 'utf8')))).join('\n');
};
const css = (await read('packages/core/src/styles', '.css', 'themes')).replace(/\/\*[\s\S]*?\*\//g, '');
const inCss = (pattern: RegExp) => [...new Set(Array.from(css.matchAll(pattern), ([, name]) => name!))].sort();

const ROWS = documentedNames();
const EXPLAINED = new Set([...ROWS.map(({ name }) => name), ...CSS_CLASSES.flatMap(({ rows }) => rows.flatMap((row) => row.names)), ...CSS_VARIABLES.map(({ name }) => name)]);

describe('Names of the stylesheets', () => {
  test('the docs explain every one that a page can write', () => {
    expect(inCss(/\.mn-([\w-]+)/g).filter((name) => !EXPLAINED.has(`.mn-${name}`))).toEqual(list(INTERNAL.classes));
    expect(inCss(/data-mn-([\w-]+)/g).filter((name) => !EXPLAINED.has(`data-mn-${name}`))).toEqual(list(INTERNAL.attributes));
    expect(inCss(/--mn-([\w-]+)/g).filter((name) => !EXPLAINED.has(`--mn-${name}`))).toEqual([]);
  });

  test('what nobody has to write is written by the code', async () => {
    const code = (await Promise.all(['core', 'elements'].map((name) => read(`packages/${name}/src`, '.ts')))).join('\n');
    const isWritten = (name: string) => new RegExp(`['"\`\\s]${name}['"\`\\s]`).test(code);
    expect([...list(INTERNAL.classes), ...list(INTERNAL.attributes)].filter((name) => !isWritten(name))).toEqual([]);
  });

  test('the docs explain nothing that is not there', async () => {
    const known = new Set([...inCss(/(\.mn-[\w-]+)/g), ...inCss(/(data-mn-[\w-]+)/g), ...inCss(/(--mn-[\w-]+)/g)]);
    const code = (await Promise.all(['core', 'elements', 'theme'].map((name) => read(`packages/${name}/src`, '.ts')))).join('\n');
    const camel = (name: string) => name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
    // An option is read by its name in JavaScript: `selectionRequired`
    const isRead = (name: string) => new RegExp(`['"\`]${name}['"\`]|\\b${camel(name)}\\b`).test(code);
    const lost = [...EXPLAINED].filter((name) => /^(?:\.|data-|--)mn-/.test(name) && !known.has(name) && !isRead(name.replace(/^(?:\.|data-|--)mn-/, '')));
    expect(lost).toEqual([]);
  });

  test('the lists that the docs draw say what the stylesheets say', async () => {
    const now = await readCssNames(ROOT);
    for (const kind of ['classes', 'utilities', 'variables'] as const) expect(names[kind] as unknown, `run "bun scripts/css-names.ts" (${kind})`).toEqual(now[kind]);
    expect(CSS_VARIABLES.map(({ name }) => name).sort()).toEqual(now.variables.map(([name]) => `--mn-${name}`).sort());
    // Each utility class is in one group, and only in one
    const grouped = CSS_CLASSES.flatMap(({ rows }) => rows.flatMap((row) => row.names));
    expect(grouped.filter((name, i) => grouped.indexOf(name) !== i)).toEqual([]);
    expect([...now.classes, ...now.utilities].filter(([name]) => !grouped.includes(`.mn-${name}`)).map(([name]) => name)).toEqual([]);
  });
});

describe('Data for the editors', () => {
  let folder = '';
  beforeAll(async () => {
    folder = await mkdtemp(join(tmpdir(), 'mn-editors-'));
    for (const prefix of ['mn', 'acme']) {
      await generateMetadata({ prefix, coreDist: join(folder, prefix, 'core'), elementsDist: join(folder, prefix, 'elements') });
    }
  }, 60_000);
  afterAll(() => rm(folder, { recursive: true, force: true }));
  const json = async (path: string) => JSON.parse(await readFile(join(folder, path), 'utf8'));

  test('every tag, with its attributes and its events', async () => {
    const keys = (await readElementSpecs(ROOT)).map(({ key }) => key).sort();
    for (const prefix of ['mn', 'acme']) {
      const { modules } = await json(`${prefix}/elements/custom-elements.json`);
      const tags = modules.flatMap((one: { declarations: { tagName: string }[] }) => one.declarations.map(({ tagName }) => tagName)).sort();
      expect(tags).toEqual(keys.map((key) => `${prefix}-${key}`));
      const data = await json(`${prefix}/elements/html-custom-data.json`);
      expect(data.tags.map(({ name }: { name: string }) => name).sort()).toEqual(tags);
      const slider = modules.flatMap((one: { declarations: object[] }) => one.declarations).find(({ tagName }: { tagName: string }) => tagName === `${prefix}-slider`);
      expect(slider.attributes.find(({ name }: { name: string }) => name === 'value-start').fieldName).toBe('valueStart');
      expect(slider.events.map(({ name }: { name: string }) => name).sort()).toEqual(['change', 'input']);
    }
  });

  test('classes, attributes and variables, with the prefix of the build', async () => {
    const { properties } = await json('mn/core/css-custom-data.json');
    expect(properties.map(({ name }: { name: string }) => name).sort()).toEqual(CSS_VARIABLES.map(({ name }) => name).sort());
    const { globalAttributes } = await json('mn/core/html-custom-data.json');
    const said = new Set(globalAttributes.map(({ name }: { name: string }) => name));
    expect(inCss(/(data-mn-[\w-]+)/g).filter((name) => EXPLAINED.has(name) && !said.has(name))).toEqual([]);
    for (const file of ['core/css-custom-data.json', 'core/html-custom-data.json', 'core/web-types.json', 'elements/custom-elements.json', 'elements/html-custom-data.json', 'elements/web-types.json']) {
      const text = await readFile(join(folder, 'acme', file), 'utf8');
      // The names of the packages are what they are, and so is the one of the classes in JavaScript
      expect([file, text.match(/.{0,30}(?<![@\w/-])mn-.{0,30}/)?.[0]]).toEqual([file, undefined]);
    }
  });
});
