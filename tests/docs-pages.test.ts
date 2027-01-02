import { describe, expect, test } from 'bun:test';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  formatSnippetForPrefix,
  highlightCode,
} from '../docs/src/docs/highlight.ts';
import { componentCatalog, componentMenu, isComponentGroup } from '../docs/src/docs/component-order.ts';
import { ACTIONS_COMM_COMPONENTS } from '../docs/src/docs/components-actions-comm.ts';
import { CONTAINMENT_NAV_COMPONENTS } from '../docs/src/docs/components-containment-nav.ts';
import { SELECTION_INPUT_COMPONENTS } from '../docs/src/docs/components-selection-inputs.ts';
import { getLang, setLang, t, translateCategory, translateTab } from '../docs/src/docs/i18n.ts';
import { localizeComponentDef } from '../docs/src/docs/i18n-content.ts';
import { HERO_ART, MEDIA, PHOTO_MEDIA } from '../docs/src/docs/media.ts';
import { coverPlays, hasGuide, OFFICIAL_GUIDES, officialCover } from '../docs/src/docs/official/index.ts';
import {
  ALL_COMPONENTS,
  ALL_DOC_PAGES,
  PRIMARY_SECTIONS,
  resolveRoute,
} from '../docs/src/docs/registry.ts';
import { renderComponentPage, renderComponentsOverview, showcaseCard } from '../docs/src/docs/templates.ts';
import { COMPONENT_TABS, type DocsContext } from '../docs/src/docs/types.ts';
import { ADVANCED_STORIES } from '../docs/src/workbench/stories-advanced.ts';
import { CORE_STORIES } from '../docs/src/workbench/stories-core.ts';
import { GROUPS, hasLabel, storyLine, storyName } from '../docs/src/workbench/words.ts';

const noopCtx: DocsContext = {
  getCodePrefix: () => 'mn',
  setCodePrefix: () => {},
  navigate: () => {},
  refreshCodeBlocks: () => {},
  openThemeStudio: () => {},
  openSearch: () => {},
  getEffectiveScheme: () => 'light',
};

describe('Pages of the docs', () => {
  test('PRIMARY_SECTIONS uses consistent desktop & mobile labels (no Código/UI mismatch)', () => {
    const dev = PRIMARY_SECTIONS.find((s) => s.id === 'desarrollar')!;
    const comp = PRIMARY_SECTIONS.find((s) => s.id === 'componentes')!;
    expect(dev.shortLabel).toBe('Desarrollar');
    expect(comp.shortLabel).toBe('Componentes');
  });

  test('Component lists follow the order of the m3.material.io menu, with the mn-only ones last', () => {
    const menu = componentMenu(ALL_COMPONENTS).map((entry) =>
      isComponentGroup(entry) ? `${entry.id}: ${entry.components.map((c) => c.slug).join(' ')}` : entry.slug,
    );
    expect(menu).toEqual([
      'app-bars',
      'badges',
      'buttons: button-groups buttons extended-fabs fab-menu fabs icon-buttons split-buttons',
      'cards',
      'carousel',
      'checkbox',
      'chips',
      'date-time-pickers',
      'dialogs',
      'accordion-divider',
      'lists',
      'progress-indicators',
      'menus',
      'navigation: navigation-bar navigation-drawer',
      'search',
      'sheets',
      'sliders',
      'snackbar',
      'switch',
      'tabs',
      'text-fields',
      'toolbars',
      'tooltips',
      'extras: avatar-callout navigation-extras combobox command-palette data-table layout-containers select otp-input',
    ]);
    expect(componentCatalog(ALL_COMPONENTS).map((g) => g.id)).toEqual(['buttons', 'navigation', 'other', 'extras']);

    // Every documented component has a place in the menu.
    const documented = [...ACTIONS_COMM_COMPONENTS, ...CONTAINMENT_NAV_COMPONENTS, ...SELECTION_INPUT_COMPONENTS];
    expect(ALL_COMPONENTS.map((c) => c.slug).sort()).toEqual(documented.map((c) => c.slug).sort());
  });

  test('Catalog includes 38 unique non-redundant components with complete specs.states', () => {
    expect(ALL_COMPONENTS.length).toBe(38);
    const slugs = new Set(ALL_COMPONENTS.map((c) => c.slug));
    expect(slugs.size).toBe(38);

    for (const slug of [
      'buttons',
      'icon-buttons',
      'button-groups',
      'split-buttons',
      'fabs',
      'extended-fabs',
      'fab-menu',
      'progress-indicators',
      'dialogs',
      'menus',
      'layout-containers',
      'navigation-bar',
      'navigation-drawer',
      'navigation-extras',
      'checkbox',
      'date-time-pickers',
      'text-fields',
    ]) {
      expect(slugs.has(slug)).toBe(true);
    }

    const missingStates = ALL_COMPONENTS.filter((c) => !c.specs.states?.length).map((c) => c.slug);
    expect(missingStates).toEqual([]);
  });

  test('All new guides, QA Tools hub, Product Demos, and States Gallery resolve cleanly', () => {
    const routes = [
      'empezar/por-que-moni-ui',
      'empezar/soporte-faq',
      'empezar/changelog-roadmap',
      'empezar/creditos-privacidad',
      'desarrollar/frameworks',
      'desarrollar/ssr-seguridad',
      'desarrollar/eventos-overlays',
      'desarrollar/tailwind',
      'desarrollar/rendimiento',
      'desarrollar/herramientas',
      'desarrollar/demos',
      'desarrollar/galeria-estados',
    ];
    for (const route of routes) {
      const resolved = resolveRoute(`#/${route}`);
      expect(resolved.kind).toBe('doc');
      if (resolved.kind === 'doc') {
        expect(resolved.page.route).toBe(route);
        const html = resolved.page.render(noopCtx);
        expect(html.length).toBeGreaterThan(500);
        // Must not contain relative repo paths in rendered snippets
        expect(html).not.toContain('../packages/');
        expect(html).not.toContain('./packages/');
      }
    }
  });

  test('Syntax highlighter escapes XSS, emits tokens, rewrites @layer prefixes, and generates 5 framework snippets', () => {
    const xss = highlightCode('<script>alert("x")</script>', 'HTML');
    expect(xss).not.toContain('<script>');
    expect(xss).toContain('&lt;');
    expect(xss).toContain('hl-tag');

    const cssRewritten = formatSnippetForPrefix(
      '@layer mn.reset, mn.tokens;\n.mn-button { color: var(--mn-color-primary); }',
      'acme',
      'CSS',
    );
    expect(cssRewritten).toContain('@layer acme.reset, acme.tokens;');
    expect(cssRewritten).toContain('.acme-button');
    expect(cssRewritten).toContain('--acme-color-primary');
  });

  test('i18n ES/EN switches labels cleanly and renders localized component tabs & catalog', () => {
    setLang('en');
    expect(getLang()).toBe('en');
    expect(translateTab('resumen')).toBe('Overview');
    expect(translateTab('especificaciones')).toBe('Specs');
    expect(translateCategory('Acciones')).toBe('Actions');
    expect(t('code.copied')).toBe('Copied');

    const lists = ALL_COMPONENTS.find((c) => c.slug === 'lists')!;
    const enHtml = renderComponentPage(lists, 'desarrollo', noopCtx);
    expect(enHtml).toContain('Overview');
    expect(enHtml).toContain('Known issues');
    expect(enHtml).toContain('Open in Workbench');

    const catHtml = renderComponentsOverview(ALL_COMPONENTS);
    expect(catHtml).toContain('data-doc-catalog-search');
    expect(catHtml).toContain('38 of 38 components');

    setLang('es');
    expect(translateTab('resumen')).toBe('Resumen');
    expect(t('code.copied')).toBe('Copiado');
  });

  test('The code samples of the English version have no Spanish left', () => {
    // Letters and words that only Spanish has. People keep their names.
    const spanish = /[áéíóúñ¿¡]|\b(los|las|una|del|con|para|por|que|sin|cada|abrir|cerrar|guardar|borrar|cancelar|aceptar|enviar|buscar|nombre|correo|lista|ajustes|inicio|nuev[oa]|texto|valor|grupo|hora|fecha|precio|ciudad|contenido|archivo|siguiente|anterior|mostrar|ocultar)\b/i;
    const names = /Ana López|Tomás Vega|Nora Díaz|Marta Gómez/g;
    const left = ALL_COMPONENTS.flatMap((def) => {
      const { usageTabs, examples = [] } = localizeComponentDef(def, 'en').develop;
      return [...usageTabs, ...examples].flatMap(({ code }) =>
        code.split('\n').filter((line) => spanish.test(line.replace(names, ''))).map((line) => `${def.slug}: ${line.trim()}`),
      );
    });
    expect(left).toEqual([]);
  });

  test('No doc pages embed relative ../packages/ or ./packages/ snippet paths', () => {
    for (const p of ALL_DOC_PAGES) {
      const html = p.render(noopCtx);
      expect(html).not.toContain('../packages/');
      expect(html).not.toContain('./packages/');
    }
  });
});

describe('Workbench & Capture M3E design-system harmony', () => {
  const readRepoFile = (relPath: string) =>
    readFileSync(resolve(import.meta.dir, '..', relPath), 'utf8');

  test('docs/workbench.html loads Moni UI, Plus Jakarta Sans, viewport-fit=cover, and preserves isolate chrome-hiding rules', () => {
    const html = readRepoFile('docs/workbench.html');
    expect(html).toContain('./assets/moni-ui.min.css');
    expect(html).toContain('Plus Jakarta Sans');
    expect(html).toContain('viewport-fit=cover');
    expect(html).toMatch(/html\[data-wb-isolate=['"]true['"]\]\s*\.wb-sidebar/);
    expect(html).toMatch(/html\[data-wb-isolate=['"]true['"]\]\s*\.wb-topbar/);
    expect(html).toMatch(/html\[data-wb-isolate=['"]true['"]\]\s*\.wb-knobs-bar/);
    expect(html).toMatch(/html\[data-wb-isolate=['"]true['"]\]\s*\.wb-log-bar/);
    expect(html).toMatch(/html\[data-wb-isolate=['"]true['"]\]\s*\.wb-log-bar[\s\S]*?\{[^}]*display:\s*none\s*!important/);
  });

  test('docs/capture.html loads Moni UI, Plus Jakarta Sans, viewport-fit=cover, and harmonizes preview HUD tokens', () => {
    const html = readRepoFile('docs/capture.html');
    expect(html).toContain('./assets/moni-ui.min.css');
    expect(html).toContain('Plus Jakarta Sans');
    expect(html).toContain('viewport-fit=cover');
    expect(html).toContain('JetBrains+Mono');
    expect(html).toMatch(/--mn-font-brand:\s*'Plus Jakarta Sans'/);
    expect(html).toMatch(/--mn-font-plain:\s*'Plus Jakarta Sans'/);
    expect(html).toMatch(/\.cap-preview-hud\s*\{[^}]*var\(--mn-elevation-3\)/);
    expect(html).toMatch(/\.cap-preview-hud\s*\{[^}]*var\(--mn-font-plain\)/);
    expect(html).toMatch(/\.cap-hud-btn\[aria-pressed=['"]true['"]\]\s*\{[^}]*--mn-color-secondary-container/);

    const src = readRepoFile('docs/src/capture/capture.ts');
    expect(src).toMatch(/if\s*\(\s*previewMode\s*&&\s*!rawSeedParam\s*\)/);
    expect(src).toContain('moni-ui-docs-theme-v2');
    expect(src).toContain('./workbench.html');
    expect(src).not.toContain('./lab.html');
  });

  test('docs/src/workbench/app.ts reads moni-ui-docs-theme-v2 while respecting URL params', () => {
    const src = readRepoFile('docs/src/workbench/app.ts');
    expect(src).toContain('moni-ui-docs-theme-v2');
    expect(src).toMatch(/params\.get\(['"]seed['"]\)/);
  });

  test('Integrated Docs route for Workbench resolves cleanly including aliases and query params', () => {
    const wbRoutes = ['#/desarrollar/workbench', '#/desarrollar/workbench?comp=button', '#/workbench'];
    for (const raw of wbRoutes) {
      const resolved = resolveRoute(raw);
      expect(resolved.kind).toBe('doc');
      expect(resolved.canonicalRoute).toBe('desarrollar/workbench');
      if (resolved.kind === 'doc') {
        expect(resolved.page.route).toBe('desarrollar/workbench');
      }
    }

    for (const raw of ['#/desarrollar/lab', '#/lab']) {
      const resolved = resolveRoute(raw);
      expect(resolved.canonicalRoute).not.toBe('desarrollar/lab');
    }
  });

  test('The Workbench is made with the components of the library', () => {
    const combined = ['docs/workbench.html', 'docs/src/workbench/app.ts', 'docs/src/workbench/controls.ts'].map(readRepoFile).join('\n');
    for (const token of ['enhanceAll', 'showSnackbar', 'mn-toolbar', 'mn-search-bar', 'mn-button-group', 'mn-chip-set', 'mn-field', 'mn-slider', 'mn-switch']) {
      expect(combined).toContain(token);
    }
  });

  test('The Workbench says the name, the line and the options of each piece in both languages', () => {
    const stories = [...CORE_STORIES, ...ADVANCED_STORIES];
    const names = (lang: 'es' | 'en') => {
      setLang(lang);
      return stories.map((story) => [storyName(story), storyLine(story)]);
    };
    try {
      const [es, en] = [names('es'), names('en')];
      stories.forEach((story, i) => {
        // The one of its story is only what shows when there is none
        expect(es[i]![1], story.id).not.toBe(story.description);
        expect(en[i]![1], story.id).not.toBe(es[i]![1]!);
        expect(GROUPS.some((group) => group.id === story.category), story.id).toBe(true);
        for (const knob of story.knobs ?? []) expect(hasLabel(knob.label), `${story.id}: ${knob.label}`).toBe(true);
      });
      expect(new Set(es.map(([name]) => name)).size).toBe(stories.length);
    } finally {
      setLang('es');
    }
  });
});

describe('Visual-narrative templates (showcaseCard, guidelines & anatomy)', () => {
  test('showcaseCard() renders dotted stage, numbered legend, and prefix rewrite for HTML snippets', () => {
    const html = showcaseCard({
      id: 'html-btn-demo',
      title: 'Botón con leyenda',
      lang: 'HTML',
      preview: '<button class="mn-button" data-mn-variant="filled">Guardar</button>',
      code: '<button class="mn-button" data-mn-variant="filled">Guardar</button>',
      prefix: 'acme',
      legend: [
        { num: 1, label: 'Contenedor', detail: 'Radio completo' },
        { num: 2, label: 'Etiqueta', detail: 'Acción principal' },
      ],
    });

    expect(html).toContain('doc-stage--dotted');
    expect(html).toContain('doc-showcase-legend');
    expect(html).toContain('doc-marker');
    expect(html).toContain('Contenedor');
    expect(html).toContain('acme-button');
    expect(html).toContain('data-acme-variant');
    expect(html).not.toContain('class=&quot;mn-button&quot;');
  });

  test('renderComponentPage() renders doc-guidelines-grid and doc-anatomy-card for buttons and dialogs', () => {
    setLang('es');
    const buttonsDoc = ALL_COMPONENTS.find((c) => c.slug === 'buttons')!;
    const dialogsDoc = ALL_COMPONENTS.find((c) => c.slug === 'dialogs')!;

    for (const doc of [buttonsDoc, dialogsDoc]) {
      const overviewHtml = renderComponentPage(doc, 'resumen', noopCtx);
      expect(overviewHtml).toContain('doc-guidelines-grid');
      expect(overviewHtml).toContain('doc-guideline-card--do');
      expect(overviewHtml).toContain('doc-guideline-card--dont');

      const specsHtml = renderComponentPage(doc, 'especificaciones', noopCtx);
      expect(specsHtml).toContain('doc-anatomy-card');
      expect(specsHtml).toContain('doc-anatomy-stage');
    }

    expect(renderComponentPage(buttonsDoc, 'resumen', noopCtx)).toContain('doc-guideline-card--caution');
  });
});

describe('Art direction & media coherence (PHOTO_MEDIA vs HERO_ART & mobile WC filter)', () => {
  test('All 26 media files (18 PHOTO_MEDIA + 8 HERO_ART) exist in docs/media/ and are > 1 KB', () => {
    const photoEntries = Object.entries(PHOTO_MEDIA);
    const heroEntries = Object.entries(HERO_ART);
    const allEntries = Object.entries(MEDIA);

    expect(photoEntries.length).toBe(18);
    expect(heroEntries.length).toBe(8);
    expect(allEntries.length).toBe(26);

    const docsRoot = resolve(import.meta.dir, '../docs');
    for (const [key, relPath] of allEntries) {
      expect(relPath.startsWith('./media/')).toBe(true);
      const absPath = resolve(docsRoot, relPath);
      expect(existsSync(absPath)).toBe(true);
      const size = statSync(absPath).size;
      expect(size, `${key} (${relPath}) should be > 1 KB`).toBeGreaterThan(1024);
    }
  });

  test('No section hero nor component hero (.doc-hero-photo-bg) references PHOTO_MEDIA (HERO_ART only)', () => {
    setLang('es');
    const photoSrcs = new Set<string>(Object.values(PHOTO_MEDIA));
    const heroSrcs = new Set<string>(Object.values(HERO_ART));
    const heroBgRe = /<div\b[^>]*class="[^"]*\bdoc-hero-photo-bg\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi;
    const imgSrcRe = /<img\b[^>]*\bsrc="([^"]+)"/gi;

    const assertHeroesOnlyUseHeroArt = (label: string, html: string) => {
      const blocks = html.match(heroBgRe) ?? [];
      for (const block of blocks) {
        let match: RegExpExecArray | null;
        imgSrcRe.lastIndex = 0;
        let foundImg = false;
        while ((match = imgSrcRe.exec(block)) !== null) {
          foundImg = true;
          const src = match[1]!;
          expect(photoSrcs.has(src), `${label} hero must not use PHOTO_MEDIA (${src})`).toBe(false);
          expect(heroSrcs.has(src), `${label} hero must use HERO_ART (${src})`).toBe(true);
        }
        expect(foundImg, `${label} .doc-hero-photo-bg must contain an <img>`).toBe(true);
      }
      return blocks.length;
    };

    let totalHeroBlocks = 0;
    let liveCovers = 0;
    let totalLiveCoverTabs = 0;

    // 1. All doc pages (Home, Empezar, Desarrollar, Estilos, Demos...)
    for (const page of ALL_DOC_PAGES) {
      totalHeroBlocks += assertHeroesOnlyUseHeroArt(`doc:${page.route || 'home'}`, page.render(noopCtx));
    }

    // 2. Components catalog overview now uses live interactive M3E specimens (.doc-hero-live), NOT a generic photo
    const catalogHtml = renderComponentsOverview(ALL_COMPONENTS);
    const catalogBlocks = assertHeroesOnlyUseHeroArt('catalog:componentes', catalogHtml);
    expect(catalogBlocks).toBe(0);
    expect(catalogHtml).not.toContain('doc-hero-photo-bg');
    expect(catalogHtml).toContain('doc-hero-live');
    for (const cls of ['.mn-button', '.mn-switch', '.mn-chip', '.mn-fab', '.mn-button-group']) {
      expect(catalogHtml, `catalog hero should render ${cls}`).toContain(cls.slice(1));
    }

    // 3. All components keep the exact same full hero across every tab
    for (const comp of ALL_COMPONENTS) {
      const cover = officialCover(comp.slug);
      const plays = Boolean(cover && coverPlays(comp.slug));
      const tabs = COMPONENT_TABS.filter((tabDef) => tabDef.id !== 'guia' || hasGuide(comp.slug));
      if (cover) liveCovers += 1;

      for (const tabDef of tabs) {
        const html = renderComponentPage(comp, tabDef.id, noopCtx);
        const label = `comp:${comp.slug}:${tabDef.id}`;
        const blocks = assertHeroesOnlyUseHeroArt(label, html);
        const navIdx = html.indexOf('<nav class="doc-comp-tabs"');
        expect(navIdx, `${label} should render component tabs nav`).toBeGreaterThan(0);
        const heroHtml = html.slice(0, navIdx);
        expect(heroHtml, `${label} should render hero header`).toContain('<header class="doc-m3-hero doc-m3-hero--comp" data-doc-hero>');

        expect(heroHtml, `${label} must render .doc-m3-comp-art`).toContain('class="doc-m3-comp-art"');
        expect(heroHtml, `${label} must render scheme toggle`).toContain('data-doc-stage-scheme');
        for (const forbidden of [
          'doc-m3-hero--compact',
          'doc-m3-hero-art--compact',
          'doc-hero-compact-pill',
          'doc-hero-compact-module',
          'doc-hero-photo-bg--compact',
        ]) {
          expect(html, `${label} must not render ${forbidden}`).not.toContain(forbidden);
        }

        const heroPhotoBlocks = heroHtml.match(heroBgRe) ?? [];
        if (cover) {
          expect(heroHtml, `${label} should render its live cover`).toContain('class="of-cover"');
          expect(heroPhotoBlocks.length, `${label} should not mix the cover with a photo`).toBe(0);
          if (plays) {
            expect(heroHtml, `${label} should render motion button for animated cover`).toContain('data-of-motion');
          }
          totalLiveCoverTabs += 1;
        } else {
          expect(heroPhotoBlocks.length, `${label} should render framed hero backdrop`).toBeGreaterThanOrEqual(1);
          expect(heroHtml, `${label} should use framed backdrop variant`).toContain('doc-hero-photo-bg--framed');
        }
        totalHeroBlocks += blocks;
      }
    }

    expect(liveCovers).toBe(OFFICIAL_GUIDES.length);
    expect(totalHeroBlocks).toBeGreaterThanOrEqual((ALL_COMPONENTS.length - liveCovers) * 4);
    expect(totalHeroBlocks + totalLiveCoverTabs).toBeGreaterThanOrEqual(ALL_COMPONENTS.length * 4);
  });

  test('docs/index.html has no dead compact component hero CSS rules', () => {
    const indexHtml = readFileSync(resolve(import.meta.dir, '../docs/index.html'), 'utf8');
    for (const deadSelector of [
      'doc-m3-hero--compact',
      'doc-m3-hero-art--compact',
      'doc-hero-compact-pill',
      'doc-hero-compact-module',
      'doc-hero-photo-bg--compact',
    ]) {
      expect(indexHtml, `docs/index.html should not contain dead selector .${deadSelector}`).not.toContain(deadSelector);
    }
  });

  test('every page of “Get started” and “Develop” has a cover with a picture of its own', () => {
    setLang('es');
    const pictures = new Map<string, string>();
    for (const page of ALL_DOC_PAGES.filter((one) => ['empezar', 'desarrollar'].includes(one.section) && one.route !== 'desarrollar/workbench')) {
      const cover = page.render(noopCtx).match(/<header class="doc-m3-hero guide-cover" data-doc-hero>[\s\S]*?<\/header>/)?.[0];
      expect(cover, `#/${page.route} should have a cover`).toBeDefined();
      const picture = cover!.match(/<div class="guide-scene-art">[\s\S]*/)?.[0] ?? '';
      expect(picture.length, `#/${page.route} should have a picture`).toBeGreaterThan(200);
      expect(pictures.get(picture), `#/${page.route} repeats the picture of another page`).toBeUndefined();
      pictures.set(picture, page.route);
    }
    expect(pictures.size).toBe(28);
  });

  test('Core section pages render live M3E hero specimens (.doc-hero-live), and the page of the navigation bar its official cover', () => {
    setLang('es');
    const liveHeroRoutes = [
      'estilos',
      'estilos/color',
      'estilos/tipografia',
      'estilos/formas',
      'estilos/movimiento',
    ] as const;

    for (const route of liveHeroRoutes) {
      const resolved = resolveRoute(`#/${route}`);
      expect(resolved.kind, `Route #/${route} should resolve as doc page`).toBe('doc');
      if (resolved.kind === 'doc') {
        const html = resolved.page.render(noopCtx);
        expect(html, `Route #/${route} should render .doc-hero-live`).toContain('doc-hero-live');
        expect(html, `Route #/${route} should not render generic .doc-hero-photo-bg`).not.toContain('doc-hero-photo-bg');
      }
    }

    const navBarDoc = ALL_COMPONENTS.find((c) => c.slug === 'navigation-bar')!;
    expect(navBarDoc).toBeDefined();

    const navOverviewHtml = renderComponentPage(navBarDoc, 'resumen', noopCtx);
    const heroHeaderMatch = navOverviewHtml.match(/<header\b[^>]*data-doc-hero[^>]*>[\s\S]*?<\/header>/i);
    expect(heroHeaderMatch, 'navigation-bar overview should render hero header').not.toBeNull();
    expect(heroHeaderMatch![0]).toContain('class="of-cover"');
    expect(heroHeaderMatch![0]).toMatch(/<nav\b[^>]*mn-nav-bar/);
    expect(heroHeaderMatch![0]).not.toContain('doc-mini-footer');
  });

  test('Horizontal chip scroll bars (.doc-cat-pills, .doc-chip-scroll) and zoom-proof cropped hero bleeds (data-doc-hero-bleed) are wired cleanly', () => {
    const indexHtml = readFileSync(resolve(import.meta.dir, '../docs/index.html'), 'utf8');

    // .doc-cat-pills and .doc-chip-scroll share single-row horizontal scroll rules
    expect(indexHtml).toMatch(
      /\.doc-cat-pills,\s*\.doc-chip-scroll\s*\{[^}]*flex-wrap:\s*nowrap;[^}]*overflow-x:\s*auto;/,
    );
    expect(indexHtml).toMatch(
      /\.doc-m3-comp-inner:has\(>\s*\[data-doc-hero-bleed=['"]top['"]\]\)/,
    );
    expect(indexHtml).toMatch(
      /\.doc-m3-comp-inner:has\(>\s*\[data-doc-hero-bleed=['"]bottom['"]\]\)/,
    );

    // The covers crop their device against the edge of the stage, which clips it
    setLang('es');
    for (const slug of ['navigation-bar', 'fabs', 'extended-fabs', 'fab-menu', 'toolbars', 'app-bars', 'navigation-drawer', 'tabs']) {
      const comp = ALL_COMPONENTS.find((c) => c.slug === slug)!;
      expect(comp, `Component ${slug} should exist`).toBeDefined();
      expect(renderComponentPage(comp, 'resumen', noopCtx), `${slug} cover should show a cropped device`).toMatch(/class="of-device[^"]*" data-at="(top|bottom|mid|full)"/);
    }
    expect(indexHtml).toMatch(/\.of-scene,\s*\.of-cover\s*\{[^}]*overflow:\s*clip;/);
  });
});
