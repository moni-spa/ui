/** The docs as text, for assistants: beside the pages of the site and inside `@moni-labs/ui`. */
import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import { mkdtemp, readdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { ELEMENT_KEYS } from '../packages/elements/src/index.ts';
import { hasText, writeDocsText } from '../scripts/docs-text.ts';
import { ALL_COMPONENTS, ALL_DOC_PAGES } from '../docs/src/docs/registry.ts';

let folder = '';
beforeAll(async () => {
  folder = await mkdtemp(join(tmpdir(), 'moni-ui-docs-'));
  await writeDocsText(join(folder, 'package'));
  await writeDocsText(join(folder, 'site'), { site: true });
});
afterAll(() => rm(folder, { recursive: true, force: true }));

const textsOf = async (kind: 'package' | 'site') => {
  const root = join(folder, kind);
  const names = (await readdir(root, { recursive: true })).filter((name) => /\.(?:md|txt)$/.test(name));
  return Promise.all(names.map(async (name) => ({ name: name.replaceAll('\\', '/'), path: join(root, name), text: await readFile(join(root, name), 'utf8') })));
};
/** Without the samples of code and the names of the code. */
const prose = (text: string) => text.replace(/^ *```[\s\S]*?^ *```/gm, '').replace(/`[^`\n]*`/g, '');
/** The Spanish texts of the library are in a table of the English version too. */
const withoutTables = (text: string) => text.replace(/^ *\|.*$/gm, '');

describe('Docs as text', () => {
  test('every page that says something has its file, and the index names it', async () => {
    const pages = ALL_COMPONENTS.length + ALL_DOC_PAGES.filter((page) => hasText(page.route)).length;
    for (const kind of ['package', 'site'] as const) {
      const files = await textsOf(kind);
      const index = files.find(({ name }) => name === 'llms.txt')!.text;
      expect(files.filter(({ name }) => name.endsWith('.md')).length).toBe(pages);
      expect(index.match(/^- \[/gm)!.length).toBe(pages + (kind === 'site' ? 1 : 0));
    }
  });

  test('its links lead to files that exist, and nothing of the page is left in it', async () => {
    for (const kind of ['package', 'site'] as const) {
      for (const { name, path, text } of await textsOf(kind)) {
        const links = [...prose(text).matchAll(/\]\(([^)\s]+)\)/g)].map(([, href]) => href!);
        if (name !== 'llms-full.txt') {
          expect(links.filter((href) => !/^https?:/.test(href) && !existsSync(resolve(dirname(path), href))), name).toEqual([]);
        }
        expect(links.filter((href) => href.startsWith('#')), name).toEqual([]);
        expect(prose(text), name).not.toMatch(/<\/?(?:div|span|button|section|p|a)\b|&(?:lt|gt|amp|quot);|undefined|\[object|\u0002/);
      }
    }
  });

  test('it is in English, and names every tag', async () => {
    const full = (await textsOf('site')).find(({ name }) => name === 'llms-full.txt')!.text;
    expect(withoutTables(prose(full))).not.toMatch(/[¿¡ñ]|\b(?:los|las|una|para|cuando|también|puedes|desde|cada)\b/i);
    expect(ELEMENT_KEYS.filter((key) => !full.includes(`\`<mn-${key}>\``))).toEqual([]);
  });
});
