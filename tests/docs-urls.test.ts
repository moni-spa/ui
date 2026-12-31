import { afterAll, describe, expect, test } from 'bun:test';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { ALL_COMPONENTS, ALL_DOC_PAGES } from '../docs/src/docs/registry.ts';
import { generateDocsPages } from '../scripts/generate-docs-pages.ts';

const ROOT = resolve(import.meta.dir, '..');
// Not in `docs/`: the tests leave the project as it was
const out = mkdtempSync(join(tmpdir(), 'moni-ui-docs-'));
afterAll(() => rmSync(out, { recursive: true, force: true }));

describe('Documentation per-page static URLs & SEO', () => {
  test('generates dedicated HTML pages for every component and doc guide plus sitemap.xml', async () => {
    const pages = await generateDocsPages(ROOT, { out, site: 'https://example.com/m3e' });
    const expectedCount = 1 + ALL_COMPONENTS.length + ALL_DOC_PAGES.filter((p) => p.route !== '').length;
    expect(pages.length).toBe(expectedCount);

    // Sample component page has unique title, description, canonical, root prefix, and crawlable H1
    const buttonsPath = join(out, 'componentes/buttons/index.html');
    expect(existsSync(buttonsPath)).toBe(true);
    const buttonsHtml = readFileSync(buttonsPath, 'utf8');
    expect(buttonsHtml).toContain('data-doc-initial-route="componentes/buttons"');
    expect(buttonsHtml).toContain('data-doc-root="../../"');
    expect(buttonsHtml).toContain('<meta name="description"');
    expect(buttonsHtml).toContain('<link rel="canonical" href="https://example.com/m3e/componentes/buttons/" />');
    expect(buttonsHtml).toContain('href="../../assets/docs-shell.css"');
    expect(buttonsHtml).toContain('src="../../assets/docs.js"');
    expect(buttonsHtml).toContain('<article class="doc-ssr-fallback"><h1>');
    // Lightweight compared to inline 200 KB index.html
    expect(buttonsHtml.length).toBeLessThan(30_000);

    // Shared minified shell stylesheet exists
    expect(existsSync(join(out, 'assets/docs-shell.css'))).toBe(true);

    // Sitemap covers every component and doc route, with complete addresses
    const sitemap = readFileSync(join(out, 'sitemap.xml'), 'utf8');
    expect(sitemap).toContain('<loc>https://example.com/m3e/componentes/buttons/</loc>');
    expect(sitemap).toContain('<loc>https://example.com/m3e/componentes/data-table/</loc>');
    expect(sitemap).toContain('<loc>https://example.com/m3e/desarrollar/frameworks/</loc>');
    expect(sitemap).toContain('<loc>https://example.com/m3e/</loc>');
  });

  test('without the address of the site there is no sitemap, and a wrong one says so', async () => {
    await generateDocsPages(ROOT, { out, site: '' });
    expect(existsSync(join(out, 'sitemap.xml'))).toBe(false);
    expect(readFileSync(join(out, 'componentes/buttons/index.html'), 'utf8')).not.toContain('canonical');
    expect(generateDocsPages(ROOT, { out, site: 'example.com' })).rejects.toThrow('complete address');
  });
});
