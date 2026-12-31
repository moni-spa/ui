import { describe, expect, test } from 'bun:test';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { listRegisteredIcons } from '../packages/core/src/icons/index.ts';
import { ELEMENT_KEYS } from '../packages/elements/src/index.ts';
import { extractSeedFromRgba } from '../packages/theme/src/index.ts';
import api from '../docs/src/docs/api.json';
import { decimal, SIZES } from '../docs/src/docs/facts.ts';
import { COMPONENT_EN_OVERLAYS } from '../docs/src/docs/i18n-content.ts';
import { setLang } from '../docs/src/docs/i18n.ts';
import { renderStandaloneDemo, type StandaloneDemoId } from '../docs/src/docs/pages-demos.ts';
import {
  ALL_COMPONENTS,
  ALL_DOC_PAGES,
  getPrevNext,
  resolveRoute,
} from '../docs/src/docs/registry.ts';
import { getSearchIndex } from '../docs/src/docs/search-index.ts';
import { renderComponentPage } from '../docs/src/docs/templates.ts';
import { COMPONENT_TABS, type DocsContext } from '../docs/src/docs/types.ts';
import { ADVANCED_STORIES } from '../docs/src/workbench/stories-advanced.ts';
import { CORE_STORIES } from '../docs/src/workbench/stories-core.ts';
import { SCENE_STORIES } from '../docs/src/workbench/stories-scenes.ts';

const ROOT_DIR = resolve(import.meta.dir, '..');

function makeCtx(lang: 'es' | 'en'): DocsContext {
  return {
    getCodePrefix: () => 'mn',
    setCodePrefix: () => {},
    navigate: () => {},
    refreshCodeBlocks: () => {},
    openThemeStudio: () => {},
    openSearch: () => {},
    getEffectiveScheme: () => 'light',
    getLang: () => lang,
    setLang: () => {},
  };
}

function readRepoFile(relPath: string): string {
  return readFileSync(resolve(ROOT_DIR, relPath), 'utf8');
}

function stripNonEditorialText(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<pre[\s\S]*?<\/pre>/gi, ' ')
    .replace(/<code[\s\S]*?<\/code>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function solidRgbaBuffer(hex: string, pixelCount = 64): Uint8ClampedArray {
  const clean = hex.replace('#', '');
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  const buf = new Uint8ClampedArray(pixelCount * 4);
  for (let i = 0; i < pixelCount; i += 1) {
    const offset = i * 4;
    buf[offset] = r;
    buf[offset + 1] = g;
    buf[offset + 2] = b;
    buf[offset + 3] = 255;
  }
  return buf;
}

function collectFilesRecursive(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectFilesRecursive(full));
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

describe('The docs say the same in both languages', () => {
  test('every import path and every stylesheet is explained in both languages', () => {
    for (const lang of ['es', 'en'] as const) {
      const page = resolveRoute('#/desarrollar/api');
      const html = page.kind === 'doc' ? page.page.render(makeCtx(lang)) : '';
      for (const path of Object.keys(api)) expect(html, path).toContain(path);
    }

    const sheets = readdirSync(join(ROOT_DIR, 'packages/core/src/styles/components')).map((name) => `components/${name.replace('.css', '.min.css')}`);
    const measured = SIZES.css.map(({ file }) => file).filter((name) => name.startsWith('components/'));
    expect(measured.sort()).toEqual(sheets.sort());
  });

  test('All 38 components have exact 1-to-1 ES/EN array lengths and all DocPages have EN metadata', () => {
    expect(ALL_COMPONENTS.length).toBe(38);

    const mismatches: string[] = [];
    for (const comp of ALL_COMPONENTS) {
      const ov = COMPONENT_EN_OVERLAYS[comp.slug];
      if (!ov) {
        mismatches.push(`${comp.slug}: missing COMPONENT_EN_OVERLAYS entry`);
        continue;
      }
      if (!ov.title?.trim()) mismatches.push(`${comp.slug}: missing title`);
      if (!ov.summary?.trim()) mismatches.push(`${comp.slug}: missing summary`);

      const checks: ReadonlyArray<readonly [section: string, baseLen: number, enLen: number]> = [
        ['overview.highlights', comp.overview.highlights.length, ov.overview.highlights.length],
        ['overview.examples', comp.overview.examples.length, ov.overview.examples.length],
        ['overview.guidelines', comp.overview.guidelines?.length ?? 0, ov.overview.guidelines?.length ?? 0],
        ['develop.examples', comp.develop.examples?.length ?? 0, ov.develop.examples?.length ?? 0],
        ['develop.attributes', comp.develop.attributes.length, ov.develop.attributes.length],
        ['develop.jsApi', comp.develop.jsApi?.length ?? 0, ov.develop.jsApi?.length ?? 0],
        ['develop.events', comp.develop.events?.length ?? 0, ov.develop.events?.length ?? 0],
        ['develop.notes', comp.develop.notes?.length ?? 0, ov.develop.notes?.length ?? 0],
        ['specs.anatomy.parts', comp.specs.anatomy?.parts.length ?? 0, ov.specs.anatomy?.parts?.length ?? 0],
        ['specs.measurements', comp.specs.measurements.length, ov.specs.measurements.length],
        ['specs.tokens', comp.specs.tokens.length, ov.specs.tokens.length],
        ['specs.states', comp.specs.states?.length ?? 0, ov.specs.states?.length ?? 0],
        ['accessibility.keyboard', comp.accessibility.keyboard.length, ov.accessibility.keyboard.length],
        ['accessibility.focus', comp.accessibility.focus.length, ov.accessibility.focus.length],
        ['accessibility.aria', comp.accessibility.aria.length, ov.accessibility.aria.length],
        ['accessibility.touchAndContrast', comp.accessibility.touchAndContrast.length, ov.accessibility.touchAndContrast.length],
        ['accessibility.verified', comp.accessibility.verified.length, ov.accessibility.verified.length],
        ['accessibility.considerations', comp.accessibility.considerations?.length ?? 0, ov.accessibility.considerations?.length ?? 0],
        ['knownIssues', comp.knownIssues?.length ?? 0, ov.knownIssues?.length ?? 0],
      ];

      for (const [section, baseLen, enLen] of checks) {
        if (baseLen !== enLen) {
          mismatches.push(`${comp.slug}.${section}: es=${baseLen} vs en=${enLen}`);
        }
      }

      const sharedExLen = Math.min(comp.overview.examples.length, ov.overview.examples.length);
      for (let i = 0; i < sharedExLen; i += 1) {
        const baseLegendLen = comp.overview.examples[i]?.legend?.length ?? 0;
        const enLegendLen = ov.overview.examples[i]?.legend?.length ?? 0;
        if (baseLegendLen !== enLegendLen) {
          mismatches.push(`${comp.slug}.overview.examples[${i}].legend: es=${baseLegendLen} vs en=${enLegendLen}`);
        }
      }
    }
    expect(mismatches).toEqual([]);

    const missingPageMeta = ALL_DOC_PAGES.filter((p) => !p.titleEn?.trim() || !p.summaryEn?.trim()).map(
      (p) => p.route || '<home>',
    );
    expect(missingPageMeta).toEqual([]);
  });

  test('EN render of every DocPage and every tab of all 38 components has zero leaked Spanish editorial phrases', () => {
    const spanishLeakRe =
      /\b(Librería|Especificaciones|Accesibilidad|Desarrollar|Empezar|Problemas conocidos|Variantes de énfasis|Tamaños|Botones|Tarjetas|Diálogos|Bandeja de correo|Reproductor multimedia|Galería visual|Herramientas QA|Configuración|Instalación|Primeros pasos|Arquitectura|Integración|Rendimiento|Migración|Servidor MCP)\b/i;

    const leaks: string[] = [];
    const enCtx = makeCtx('en');

    setLang('en');
    try {
      for (const page of ALL_DOC_PAGES) {
        const html = page.render(enCtx);
        const text = stripNonEditorialText(html);
        const match = spanishLeakRe.exec(text);
        if (match) {
          leaks.push(`page:${page.route || '<home>'} -> "${match[0]}"`);
        }
      }

      for (const comp of ALL_COMPONENTS) {
        for (const tab of COMPONENT_TABS) {
          const html = renderComponentPage(comp, tab.id, enCtx);
          const text = stripNonEditorialText(html);
          const match = spanishLeakRe.exec(text);
          if (match) {
            leaks.push(`comp:${comp.slug}/${tab.id} -> "${match[0]}"`);
          }
        }
      }

      // Localized search index & pager labels in EN
      const enSearch = getSearchIndex('en');
      const buttonsEntry = enSearch.find((e) => e.route === 'componentes/buttons' && e.kind === 'component');
      expect(buttonsEntry).toBeDefined();
      expect(buttonsEntry?.section).toBe('Components');
      expect(buttonsEntry?.group).toBe('Actions');
      expect(buttonsEntry?.title).toBe('Buttons');

      const migracionEntry = enSearch.find((e) => e.route === 'empezar/migracion' && e.kind === 'page');
      expect(migracionEntry).toBeDefined();
      expect(migracionEntry?.section).toBe('Get started');

      const pager = getPrevNext('componentes/buttons', 'en');
      expect(pager.next).not.toBeNull();
      expect(pager.next?.label).toBe('Buttons · Guidelines');
      expect(pager.next?.meta).toBe('Components');
      expect(pager.prev).not.toBeNull();
      expect(pager.prev?.label).toBe('Button groups · Accessibility');
      expect(getPrevNext('componentes', 'en').next?.label).toBe('App bars');
    } finally {
      setLang('es');
    }

    expect(leaks).toEqual([]);
  });

  test('Unified components resolve cleanly, keep real Web Component tags only, and legacy/unified aliases map cleanly', () => {
    const validElementTags = new Set<string>(ELEMENT_KEYS.map((k) => `mn-${k}`));
    const unifiedCanonicalSlugs = [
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
    ];

    for (const slug of unifiedCanonicalSlugs) {
      const resolved = resolveRoute(`#/componentes/${slug}`);
      expect(resolved.kind).toBe('component');
      if (resolved.kind === 'component') {
        expect(resolved.component.slug).toBe(slug);
        expect(resolved.canonicalRoute).toBe(`componentes/${slug}`);
        expect(resolved.component.specs.states?.length ?? 0).toBeGreaterThan(0);
      }
    }

    // Ensure no component invents a fake Web Component tag outside ELEMENT_KEYS
    for (const comp of ALL_COMPONENTS) {
      for (const elTag of comp.elements ?? []) {
        expect(validElementTags.has(elTag)).toBe(true);
      }
    }

    const expectedAliases: Readonly<Record<string, string>> = {
      dropdown: 'componentes/menus',
      'context-menu': 'componentes/menus',
      'componentes/icon-button': 'componentes/icon-buttons',
      'componentes/icon-buttons': 'componentes/icon-buttons',
      'componentes/split-button': 'componentes/split-buttons',
      'componentes/split-buttons': 'componentes/split-buttons',
      'componentes/extended-fab': 'componentes/extended-fabs',
      'componentes/segmented-buttons': 'componentes/button-groups',
      'componentes/loading-indicator': 'componentes/progress-indicators',
      'componentes/navigation-rail': 'componentes/navigation-bar',
      'componentes/context-menu': 'componentes/menus',
      'componentes/morph-modal': 'componentes/dialogs',
      'componentes/morph-modal/desarrollo': 'componentes/dialogs/desarrollo',
      'componentes/content-pane': 'componentes/layout-containers',
      'componentes/stepper': 'componentes/navigation-extras',
      'componentes/toc': 'componentes/navigation-extras',
      'componentes/nav-menu': 'componentes/navigation-drawer',
      'componentes/radio': 'componentes/checkbox',
      'componentes/date-input': 'componentes/date-time-pickers',
      'componentes/date-field': 'componentes/date-time-pickers',
      'componentes/select': 'componentes/select',
      'componentes/number-field': 'componentes/text-fields',
      'componentes/file-field': 'componentes/text-fields',
      'componentes/color-field': 'componentes/text-fields',
      'componentes/form-field': 'componentes/text-fields',
      'componentes/autofill': 'componentes/text-fields',
      'componentes/textarea': 'componentes/text-fields',
      'componentes/typography': 'estilos/tipografia',
      'componentes/ripple': 'estilos/elevacion',
      'componentes/shape': 'estilos/formas',
      'componentes/icon': 'estilos/iconos',
      autocomplete: 'componentes/combobox',
      datepicker: 'componentes/date-time-pickers',
      timepicker: 'componentes/date-time-pickers',
      'scroll-fields': 'componentes/date-time-pickers',
      mcp: 'desarrollar/mcp',
      upgrading: 'empezar/migracion',
      migration: 'empezar/migracion',
    };
    for (const [alias, canonical] of Object.entries(expectedAliases)) {
      const resolved = resolveRoute(`#/${alias}`);
      expect(resolved.canonicalRoute).toBe(canonical);
    }
  });

  test('the guides are written in both languages, with the weights of the last build', () => {
    for (const lang of ['es', 'en'] as const) {
      setLang(lang);
      try {
        const ctx = makeCtx(lang);

        for (const route of ['desarrollar/mcp', 'empezar/migracion']) {
          const resolved = resolveRoute(`#/${route}`);
          expect(resolved.kind).toBe('doc');
          if (resolved.kind === 'doc') {
            const html = resolved.page.render(ctx);
            expect(html.length).toBeGreaterThan(1000);
          }
        }

        // Every weight comes from the last build
        const weighed = [
          ['desarrollar/estilos-css', SIZES.css.filter(({ id }) => id !== 'css-shapes')],
          ['desarrollar/rendimiento', [...SIZES.start, ...SIZES.js]],
        ] as const;
        for (const [route, rows] of weighed) {
          const resolved = resolveRoute(`#/${route}`);
          const html = resolved.kind === 'doc' ? resolved.page.render(ctx) : '';
          for (const { id, brotli } of rows) expect(html, `${route}: ${id}`).toContain(`${decimal(brotli, lang === 'en')} KB`);
        }
      } finally {
        setLang('es');
      }
    }
  });

  test('QA Workbench defines 52/52 stories with interactive knobs and renderInteractive()', () => {
    const allStories = [...SCENE_STORIES, ...CORE_STORIES, ...ADVANCED_STORIES];
    expect(allStories.length).toBe(52);

    const missingKnobs = allStories.filter((s) => !s.knobs?.length).map((s) => s.id);
    const missingRender = allStories
      .filter((s) => typeof s.renderInteractive !== 'function')
      .map((s) => s.id);

    expect(missingKnobs).toEqual([]);
    expect(missingRender).toEqual([]);
  });

  test('Theme Studio image seed extraction works deterministically and DOM hooks are wired', () => {
    const hexRe = /^#[0-9a-f]{6}$/i;
    for (const inputHex of ['#005AC1', '#2E6C00', '#B3261E']) {
      const buf = solidRgbaBuffer(inputHex);
      const seedA = extractSeedFromRgba(buf);
      const seedB = extractSeedFromRgba(buf);
      expect(seedA).toMatch(hexRe);
      expect(seedA).toBe(seedB);
    }

    const indexHtml = readRepoFile('docs/index.html');
    const appTs = readRepoFile('docs/src/app.ts');
    for (const id of [
      'st-image-input',
      'st-image-dropzone',
      'st-image-thumb',
      'st-image-apply',
      'st-image-status',
    ]) {
      expect(indexHtml).toContain(`id="${id}"`);
      expect(appTs).toContain(id);
    }
    expect(indexHtml).toContain('extractSeedFromImage');
    expect(appTs).toContain('extractSeedFromImage');
  });

  test('Standalone demo pages exist, load demo-standalone.js, render in ES/EN, and >=28 icons are registered', () => {
    const demos: readonly StandaloneDemoId[] = ['inbox', 'settings', 'player'];
    for (const id of demos) {
      const rel = `docs/demo-${id}.html`;
      expect(existsSync(resolve(ROOT_DIR, rel))).toBe(true);
      const html = readRepoFile(rel);
      expect(html).toContain('viewport-fit=cover');
      expect(html).toContain('./assets/demo-standalone.js');

      const esMarkup = renderStandaloneDemo(id, 'es', 'mn');
      const enMarkup = renderStandaloneDemo(id, 'en', 'mn');
      expect(esMarkup.length).toBeGreaterThan(300);
      expect(enMarkup.length).toBeGreaterThan(300);
      expect(esMarkup).not.toBe(enMarkup);
    }

    expect(listRegisteredIcons().length).toBeGreaterThanOrEqual(28);
  });

  test('All components ship guidelines, anatomy, accessibility considerations, and captureSpecimen (layout-containers explicit)', () => {
    const templatesSrc = readRepoFile('docs/src/docs/templates.ts');
    const fallbackBlockMatch = /const\s+FALLBACK_TOOLS_MAP[\s\S]*?=\s*\{([\s\S]*?)\};/.exec(templatesSrc);
    expect(fallbackBlockMatch).not.toBeNull();
    const fallbackBlock = fallbackBlockMatch?.[1] ?? '';
    const fallbackSpecimens = new Set<string>();
    const entryRe = /['"]?([a-z0-9-]+)['"]?\s*:\s*\{[^}]*specimen\s*:\s*['"]([^'"]+)['"]/g;
    let m: RegExpExecArray | null = entryRe.exec(fallbackBlock);
    while (m) {
      fallbackSpecimens.add(m[1]!);
      m = entryRe.exec(fallbackBlock);
    }

    const issues: string[] = [];
    for (const comp of ALL_COMPONENTS) {
      if ((comp.overview.guidelines?.length ?? 0) < 2) {
        issues.push(`${comp.slug}: overview.guidelines < 2 (${comp.overview.guidelines?.length ?? 0})`);
      }
      if ((comp.specs.anatomy?.parts.length ?? 0) < 3) {
        issues.push(`${comp.slug}: specs.anatomy.parts < 3 (${comp.specs.anatomy?.parts.length ?? 0})`);
      }
      if ((comp.accessibility.considerations?.length ?? 0) < 1) {
        issues.push(`${comp.slug}: accessibility.considerations < 1 (${comp.accessibility.considerations?.length ?? 0})`);
      }
      const hasSpecimen = Boolean(comp.captureSpecimen?.trim()) || fallbackSpecimens.has(comp.slug);
      if (!hasSpecimen) {
        issues.push(`${comp.slug}: missing captureSpecimen (explicit or in FALLBACK_TOOLS_MAP)`);
      }
    }

    const layoutContainers = ALL_COMPONENTS.find((c) => c.slug === 'layout-containers');
    expect(layoutContainers?.captureSpecimen?.trim()).toBeTruthy();
    expect(issues).toEqual([]);
  });

  test('No ICONS.info password toggle regressions and zero stale "49 componentes/components" claims in docs/src/', () => {
    const docsSrcDir = resolve(ROOT_DIR, 'docs/src');
    const docsDocsDir = resolve(ROOT_DIR, 'docs/src/docs');
    const compFiles = readdirSync(docsDocsDir).filter((name) => /^components-.*\.ts$/.test(name));
    expect(compFiles.length).toBeGreaterThanOrEqual(3);

    const passwordInfoHits: string[] = [];
    for (const name of compFiles) {
      const lines = readFileSync(join(docsDocsDir, name), 'utf8').split(/\r?\n/);
      for (let i = 0; i < lines.length; i += 1) {
        if (!lines[i]!.includes('data-mn-password-toggle')) continue;
        const start = Math.max(0, i - 2);
        const end = Math.min(lines.length - 1, i + 2);
        for (let j = start; j <= end; j += 1) {
          if (lines[j]!.includes('ICONS.info')) {
            passwordInfoHits.push(`${name}:${j + 1}`);
          }
        }
      }
    }
    expect(passwordInfoHits).toEqual([]);

    const staleCountHits: string[] = [];
    const staleRe = /\b49\s+component(?:es|s)\b/i;
    for (const filePath of collectFilesRecursive(docsSrcDir)) {
      if (!/\.(?:ts|tsx|js|mjs|css|html|md)$/i.test(filePath)) continue;
      const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);
      for (let i = 0; i < lines.length; i += 1) {
        if (staleRe.test(lines[i]!)) {
          staleCountHits.push(`${filePath.slice(ROOT_DIR.length + 1)}:${i + 1}`);
        }
      }
    }
    expect(staleCountHits).toEqual([]);
  });
});
