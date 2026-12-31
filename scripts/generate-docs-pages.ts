/**
 * Generates dedicated crawlable HTML pages for every documentation guide and component route
 * (`docs/componentes/<slug>/index.html`, `docs/desarrollar/<slug>/index.html`, etc.) plus
 * a shared minified `docs/assets/docs-shell.css`. With the address of the site in `DOCS_SITE`
 * (`DOCS_SITE=https://example.com/m3e/ bun run build`) it also writes `docs/sitemap.xml` and canonical links:
 * both need complete addresses, so without it there is no sitemap.
 *
 * Keeps 100% compatibility with `#/` hash URLs while giving search engines and direct links
 * unique URLs, `<title>`, `<meta name="description">`, Open Graph tags, and semantic HTML content.
 */
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { transform } from 'lightningcss';
import { COMPONENT_EN_OVERLAYS } from '../docs/src/docs/i18n-content.ts';
import { ALL_COMPONENTS, ALL_DOC_PAGES } from '../docs/src/docs/registry.ts';
import { escapeHtml } from '../docs/src/docs/templates.ts';
import { hasText } from './docs-text.ts';

export interface GeneratedDocRoute {
  route: string;
  title: string;
  description: string;
  file: string;
}

export interface DocsPagesOptions {
  /** Where the site will be. By default, `DOCS_SITE`. */
  site?: string;
  /** Folder to write to. By default, `docs`. */
  out?: string;
}

/** `https://example.com/m3e` → `https://example.com/m3e/` */
function siteUrl(site: string | undefined): string {
  if (!site) return '';
  const url = URL.canParse(site) ? new URL(site) : null;
  if (!url || !/^https?:$/.test(url.protocol)) throw new Error(`DOCS_SITE must be a complete address, like https://example.com/docs/. Got "${site}"`);
  return `${url.origin}${url.pathname.replace(/\/*$/, '/')}`;
}

const GENERATED_SECTIONS = ['empezar', 'desarrollar', 'estilos', 'componentes'] as const;

function buildFallbackHtml(
  title: string,
  description: string,
  relRoot: string,
  bullets: readonly string[] = [],
  links: readonly { href: string; label: string }[] = [],
): string {
  const listHtml = bullets.length
    ? `<ul>${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
    : '';
  const linksHtml = links.length
    ? `<nav aria-label="Related documentation"><ul>${links
        .map((l) => `<li><a href="${escapeHtml(relRoot + l.href)}">${escapeHtml(l.label)}</a></li>`)
        .join('')}</ul></nav>`
    : '';
  return `<article class="doc-ssr-fallback"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(description)}</p>${listHtml}${linksHtml}</article>`;
}

export async function generateDocsPages(
  root = resolve(import.meta.dir, '..'),
  options: DocsPagesOptions = {},
): Promise<GeneratedDocRoute[]> {
  const docsDir = options.out ?? resolve(root, 'docs');
  const assetsDir = resolve(docsDir, 'assets');
  const site = siteUrl(options.site ?? process.env.DOCS_SITE);
  const indexHtml = await readFile(resolve(root, 'docs/index.html'), 'utf8');

  // Extract the shared inline shell stylesheet once into docs/assets/docs-shell.css
  const styleMatch = /<style>([\s\S]*?)<\/style>/i.exec(indexHtml);
  let shellTemplate = indexHtml;
  if (styleMatch) {
    const minified = transform({
      filename: resolve(assetsDir, 'docs-shell.css'),
      code: Buffer.from(styleMatch[1]!),
      minify: true,
    });
    await mkdir(assetsDir, { recursive: true });
    await writeFile(resolve(assetsDir, 'docs-shell.css'), minified.code);
    shellTemplate = indexHtml.replace(
      styleMatch[0],
      '<link rel="stylesheet" href="./assets/docs-shell.css" />',
    );
  }

  // Clean previously generated section folders before regenerating
  for (const section of GENERATED_SECTIONS) {
    await rm(resolve(docsDir, section), { recursive: true, force: true });
  }

  const routes: Array<{
    route: string;
    title: string;
    description: string;
    bullets: string[];
    links: Array<{ href: string; label: string }>;
  }> = [];

  // Components overview
  routes.push({
    route: 'componentes',
    title: 'Componentes',
    description: `Catálogo completo de los ${ALL_COMPONENTS.length} componentes Material Design 3 Expressive en CSS, Web Components, React y Vue.`,
    bullets: ALL_COMPONENTS.slice(0, 12).map((c) => `${c.title} — ${c.summary}`),
    links: ALL_COMPONENTS.map((c) => ({ href: `componentes/${c.slug}/`, label: c.title })),
  });

  // Every component page
  for (const comp of ALL_COMPONENTS) {
    const enTitle = COMPONENT_EN_OVERLAYS[comp.slug]?.title;
    routes.push({
      route: `componentes/${comp.slug}`,
      title: enTitle && enTitle !== comp.title ? `${comp.title} (${enTitle})` : comp.title,
      description: comp.summary,
      bullets: comp.overview.highlights.slice(0, 6),
      links: [
        { href: 'componentes/', label: 'Todos los componentes' },
        ...ALL_COMPONENTS.filter((other) => other.category === comp.category && other.slug !== comp.slug)
          .slice(0, 6)
          .map((other) => ({ href: `componentes/${other.slug}/`, label: other.title })),
      ],
    });
  }

  // Every documentation guide page (skip empty home route, which is docs/index.html)
  for (const page of ALL_DOC_PAGES) {
    if (!page.route) continue;
    routes.push({
      route: page.route,
      title: page.title,
      description: page.summary,
      bullets: page.keywords.slice(0, 6),
      links: ALL_DOC_PAGES.filter((other) => other.section === page.section && other.route && other.route !== page.route)
        .slice(0, 6)
        .map((other) => ({ href: `${other.route}/`, label: other.title })),
    });
  }

  const generated: GeneratedDocRoute[] = [];

  for (const item of routes) {
    const depth = item.route.split('/').length;
    const relRoot = '../'.repeat(depth);
    const fullTitle = `${item.title} · Moni UI docs`;
    const metaTags = [
      `<title>${escapeHtml(fullTitle)}</title>`,
      `    <meta name="description" content="${escapeHtml(item.description)}" />`,
      `    <meta property="og:title" content="${escapeHtml(fullTitle)}" />`,
      `    <meta property="og:description" content="${escapeHtml(item.description)}" />`,
      `    <meta property="og:type" content="article" />`,
      ...(site
        ? [
            `    <meta property="og:url" content="${escapeHtml(`${site}${item.route}/`)}" />`,
            `    <link rel="canonical" href="${escapeHtml(`${site}${item.route}/`)}" />`,
          ]
        : []),
      // The same as text, for assistants: `docs-text.ts` writes it
      ...(hasText(item.route) ? [`    <link rel="alternate" type="text/markdown" href="index.md" />`] : []),
    ].join('\n');

    const fallback = buildFallbackHtml(item.title, item.description, relRoot, item.bullets, item.links);

    let html = shellTemplate
      .replace(
        /<html\b([^>]*)>/i,
        `<html$1 data-doc-initial-route="${escapeHtml(item.route)}" data-doc-root="${relRoot}">`,
      )
      .replace(/<title>[\s\S]*?<\/title>/i, metaTags)
      .replace(/(href|src)="\.\/(assets\/|llms\.txt")/g, `$1="${relRoot}$2`)
      .replace(
        '<main id="doc-view" class="doc-main" tabindex="-1"></main>',
        `<main id="doc-view" class="doc-main" tabindex="-1">${fallback}</main>`,
      );

    const outPath = resolve(docsDir, item.route, 'index.html');
    await mkdir(dirname(outPath), { recursive: true });
    await writeFile(outPath, html, 'utf8');
    generated.push({ route: item.route, title: item.title, description: item.description, file: outPath });
  }

  const sitemapFile = resolve(docsDir, 'sitemap.xml');
  if (!site) {
    await rm(sitemapFile, { force: true });
    return generated;
  }

  // Home, all guides, all components, tools, and demos
  const staticExtras = ['lab.html', 'workbench.html', 'demo-inbox.html', 'demo-player.html', 'demo-settings.html'];
  const urls = [
    '',
    ...generated.map((g) => `${g.route}/`),
    ...staticExtras,
  ];
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${escapeHtml(site + u)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n');
  await writeFile(sitemapFile, sitemap, 'utf8');

  return generated;
}

if (import.meta.main) {
  const pages = await generateDocsPages();
  console.log(`Generated ${pages.length} doc pages${process.env.DOCS_SITE ? ' and docs/sitemap.xml' : ' (no sitemap: DOCS_SITE is not set)'}`);
}
