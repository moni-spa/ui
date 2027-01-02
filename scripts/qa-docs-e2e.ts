/**
 * Comprehensive Playwright E2E Regression Suite for `docs/` (`bun run test:docs-e2e`).
 *
 * Usage:
 *   bun run test:docs-e2e
 *   bun run test:docs-e2e -- --screenshots
 *   bun run test:docs-e2e -- --checks=1,2,14   # only those, e.g. to run the suite in parallel parts
 */

import { readdirSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { deflateSync } from 'node:zlib';
import type { Browser, BrowserContext, Page } from 'playwright';
import { launch } from './browser-page.ts';

const root = resolve(import.meta.dir, '..');
const docsDir = resolve(root, 'docs');
const shotsDir = resolve(root, '.tmp', 'docs-e2e-shots');
const args = process.argv.slice(2);
const saveShots = args.includes('--screenshots');
const checksArg = args.find((a) => a.startsWith('--checks='))?.slice('--checks='.length);
const onlyChecks = checksArg ? new Set(checksArg.split(',').map(Number)) : null;

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

const SPANISH_LEAK_PATTERNS = [
  'Librería CSS-first',
  'Buscar componentes',
  'Variantes de énfasis',
  'Problemas conocidos',
  'Demos de producto',
  'Galería visual',
  'Especificaciones',
  'Accesibilidad',
  'Empezar',
  'Desarrollar',
] as const;

const EN_AUDIT_ROUTES = [
  '#/',
  '#/componentes',
  '#/componentes/buttons',
  '#/componentes/icon-buttons',
  '#/componentes/button-groups',
  '#/componentes/split-buttons',
  '#/componentes/fabs',
  '#/componentes/extended-fabs',
  '#/componentes/fab-menu',
  '#/componentes/progress-indicators',
  '#/componentes/dialogs',
  '#/componentes/menus',
  '#/componentes/layout-containers',
  '#/componentes/navigation-bar',
  '#/componentes/navigation-drawer',
  '#/componentes/navigation-extras',
  '#/componentes/checkbox',
  '#/componentes/date-time-pickers',
  '#/componentes/text-fields',
  '#/empezar/migracion',
  '#/desarrollar/mcp',
  '#/desarrollar/rendimiento',
  '#/desarrollar/demos',
  '#/desarrollar/galeria-estados',
] as const;

const PARITY_SLUGS = [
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
] as const;

const MOBILE_OVERFLOW_PATHS = [
  '/#/',
  '/#/componentes',
  '/#/componentes/buttons',
  '/#/componentes/text-fields',
  '/#/desarrollar/demos',
  '/#/desarrollar/rendimiento',
  '/#/desarrollar/mcp',
  '/demo-inbox.html',
] as const;

/* ============================================================================
 * Pure-JS PNG Encoder (8×8 solid RGB PNG via node:zlib + CRC32)
 * ============================================================================ */

const CRC32_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let k = 0; k < 8; k++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC32_TABLE[i] = c >>> 0;
}

function crc32(buf: Buffer): number {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    const byte = buf[i] ?? 0;
    crc = (CRC32_TABLE[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([lenBuf, body, crcBuf]);
}

function createSolidPng(width: number, height: number, r: number, g: number, b: number): Buffer {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const rowStride = 1 + width * 3;
  const raw = Buffer.alloc(rowStride * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * rowStride;
    raw[rowStart] = 0; // filter type 0
    for (let x = 0; x < width; x++) {
      const px = rowStart + 1 + x * 3;
      raw[px] = r;
      raw[px + 1] = g;
      raw[px + 2] = b;
    }
  }

  return Buffer.concat([
    signature,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw)),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ============================================================================
 * Assertion & Navigation Helpers
 * ============================================================================ */

function assert(cond: unknown, message: string): asserts cond {
  if (!cond) throw new Error(message);
}

async function openFreshPage(
  browser: Browser,
  width = 1280,
  height = 800,
  deviceScaleFactor = 1,
): Promise<{
  context: BrowserContext;
  page: Page;
  pageErrors: string[];
}> {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor });
  const page = await context.newPage();
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));
  return { context, page, pageErrors };
}

async function gotoRoute(page: Page, baseUrl: string, route: string): Promise<void> {
  const target = route.startsWith('http')
    ? route
    : `${baseUrl}/${route.startsWith('#') ? route : route.replace(/^\/+/, '')}`;
  await page.goto(target, { waitUntil: 'networkidle' });
  await page.waitForSelector('#doc-view, #inbox-surface, #settings-surface, #player-surface, #wb-knobs', {
    state: 'attached',
    timeout: 10000,
  });
  await page.waitForTimeout(120);
}

async function shot(page: Page, filename: string): Promise<void> {
  if (!saveShots) return;
  await page.screenshot({ path: join(shotsDir, filename), fullPage: false });
}

interface AnchorResult {
  triggerRect: { top: number; left: number; bottom: number; right: number; width: number; height: number };
  menuRect: { top: number; left: number; bottom: number; right: number; width: number; height: number };
  dx: number;
  dy: number;
}

async function checkPopoverAnchored(page: Page, triggerSelector: string, menuSelector: string, label: string): Promise<AnchorResult> {
  const trigger = page.locator(triggerSelector).first();
  await trigger.waitFor({ state: 'visible', timeout: 8000 });
  await trigger.scrollIntoViewIfNeeded();
  await page.waitForTimeout(60);
  await trigger.click();
  await page.waitForSelector(menuSelector, { state: 'visible', timeout: 6000 });
  await page.waitForTimeout(120);

  const rects = await page.evaluate(
    ({ tSel, mSel }) => {
      const t = document.querySelector(tSel);
      const m = document.querySelector(mSel);
      if (!t || !m) return null;
      const tr = t.getBoundingClientRect();
      const mr = m.getBoundingClientRect();
      return {
        triggerRect: { top: tr.top, left: tr.left, bottom: tr.bottom, right: tr.right, width: tr.width, height: tr.height },
        menuRect: { top: mr.top, left: mr.left, bottom: mr.bottom, right: mr.right, width: mr.width, height: mr.height },
      };
    },
    { tSel: triggerSelector, mSel: menuSelector },
  );

  assert(rects !== null, `${label}: trigger (${triggerSelector}) or open menu (${menuSelector}) not found`);
  const { triggerRect, menuRect } = rects;
  const dx = Math.abs(menuRect.left - triggerRect.left);
  const dy = Math.min(
    Math.abs(menuRect.top - triggerRect.bottom),
    Math.abs(triggerRect.top - menuRect.bottom),
    Math.abs(menuRect.top - triggerRect.top),
  );

  assert(menuRect.width > 40 && menuRect.height > 30, `${label}: menu collapsed (${menuRect.width}×${menuRect.height})`);
  assert(
    menuRect.top > 40 && menuRect.left > 80,
    `${label}: menu not anchored away from origin (top=${Math.round(menuRect.top)}, left=${Math.round(menuRect.left)})`,
  );
  assert(
    dx < 320 && dy < 180,
    `${label}: menu too far from trigger (dx=${Math.round(dx)}, dy=${Math.round(dy)}, trigger=(${Math.round(triggerRect.left)},${Math.round(triggerRect.top)}), menu=(${Math.round(menuRect.left)},${Math.round(menuRect.top)}))`,
  );

  await page.keyboard.press('Escape');
  await page.waitForTimeout(80);

  return { triggerRect, menuRect, dx, dy };
}

/* ============================================================================
 * Main Runner
 * ============================================================================ */

const server = Bun.serve({
  port: 0,
  async fetch(req) {
    const u = new URL(req.url);
    let pathname = u.pathname;
    try {
      pathname = decodeURIComponent(pathname);
    } catch {
      return new Response('Bad Request', { status: 400 });
    }
    // Each page of the docs is a folder with its own index.html
    const rel = pathname.endsWith('/') ? `${pathname}index.html` : pathname;
    const filePath = resolve(docsDir, `.${rel}`);
    if (filePath !== docsDir && !filePath.startsWith(`${docsDir}${sep}`)) {
      return new Response('Forbidden', { status: 403 });
    }
    const f = Bun.file(filePath);
    if (!(await f.exists())) return new Response('Not Found', { status: 404 });
    return new Response(f, {
      headers: { 'Content-Type': MIME[extname(filePath).toLowerCase()] ?? 'application/octet-stream' },
    });
  },
});

const baseUrl = `http://127.0.0.1:${server.port}`;
let browser: Browser | undefined;
const results: Array<{ name: string; ok: boolean; ms: number; error?: string }> = [];

async function runCheck(name: string, fn: () => Promise<void>): Promise<void> {
  if (onlyChecks && !onlyChecks.has(Number(/^Check (\d+)/.exec(name)?.[1]))) return;
  const start = performance.now();
  try {
    await fn();
    const ms = Math.round(performance.now() - start);
    results.push({ name, ok: true, ms });
    console.log(`[PASS] ${name} (${ms}ms)`);
  } catch (err) {
    const ms = Math.round(performance.now() - start);
    const msg = err instanceof Error ? err.message : String(err);
    results.push({ name, ok: false, ms, error: msg });
    console.log(`[FAIL] ${name} (${ms}ms) -> ${msg}`);
  }
}

try {
  if (saveShots) await mkdir(shotsDir, { recursive: true });

  browser = await launch('chromium');
  console.log(`[qa-docs-e2e] Chromium ${browser.version()}`);

  const activeBrowser = browser;
  const globalPageErrors: string[] = [];

  const withPage = async (
    width: number,
    height: number,
    fn: (page: Page, pageErrors: string[]) => Promise<void>,
    deviceScaleFactor = 1,
  ): Promise<void> => {
    const { context, page, pageErrors } = await openFreshPage(activeBrowser, width, height, deviceScaleFactor);
    try {
      await fn(page, pageErrors);
      if (pageErrors.length > 0) {
        globalPageErrors.push(...pageErrors);
        throw new Error(`Uncaught pageerror(s): ${pageErrors.join(' | ')}`);
      }
    } finally {
      await context.close();
    }
  };

  /* ------------------------------------------------------------------------
   * Check 1 — Split-button & Menu popover anchoring
   * ------------------------------------------------------------------------ */
  await runCheck('Check 1: Split-button & Menu popover anchoring', async () => {
    await withPage(1280, 800, async (page) => {
      await gotoRoute(page, baseUrl, '#/componentes/split-buttons');
      await checkPopoverAnchored(
        page,
        'button[popovertarget="cmp-split-hero-menu"]',
        '#cmp-split-hero-menu.mn-menu:popover-open',
        'Split-button hero menu',
      );

      await gotoRoute(page, baseUrl, '#/componentes/menus');
      await checkPopoverAnchored(
        page,
        '#cmp-mn-standard-trigger',
        '#cmp-mn-standard.mn-menu:popover-open',
        'Standard menu',
      );
      await checkPopoverAnchored(
        page,
        '#cmp-mn-vibrant-trigger',
        '#cmp-mn-vibrant.mn-menu:popover-open',
        'Vibrant menu',
      );
    });
  });

  /* ------------------------------------------------------------------------
   * Check 2 — FAB Menu unclipped
   * ------------------------------------------------------------------------ */
  await runCheck('Check 2: FAB Menu unclipped', async () => {
    await withPage(1280, 800, async (page) => {
      await gotoRoute(page, baseUrl, '#/componentes/fab-menu');
      await page.evaluate(() => {
        const el = document.querySelector('#cmp-fab-menu-host');
        el?.scrollIntoView({ behavior: 'instant', block: 'end' });
      });
      await page.waitForTimeout(80);
      await page.locator('#cmp-fab-menu-host > button.mn-fab').first().click();
      await page.waitForSelector('#cmp-fab-menu-list:popover-open', { state: 'visible', timeout: 6000 });
      await page.waitForTimeout(450);

      const state = await page.evaluate(() => {
        const menu = document.querySelector('#cmp-fab-menu-list');
        if (!menu) return null;
        const cs = getComputedStyle(menu);
        const menuRect = menu.getBoundingClientRect();
        const items = Array.from(menu.querySelectorAll('.mn-fab-menu-item')).map((el) => {
          const r = el.getBoundingClientRect();
          const ics = getComputedStyle(el);
          return {
            text: (el.textContent ?? '').trim(),
            display: ics.display,
            visibility: ics.visibility,
            opacity: Number(ics.opacity),
            top: r.top,
            left: r.left,
            bottom: r.bottom,
            right: r.right,
            width: r.width,
            height: r.height,
          };
        });
        return {
          maxHeight: cs.maxHeight,
          menuHeight: menuRect.height,
          menuTop: menuRect.top,
          menuBottom: menuRect.bottom,
          vw: window.innerWidth,
          vh: window.innerHeight,
          items,
        };
      });

      assert(state !== null, 'FAB menu popover #cmp-fab-menu-list not found');
      assert(state.maxHeight !== '73px', `FAB menu clipped to max-height: 73px`);
      assert(state.menuHeight > 120, `FAB menu height too small (${Math.round(state.menuHeight)}px)`);
      assert(state.items.length >= 4, `Expected >= 4 FAB menu items, got ${state.items.length}`);

      for (const item of state.items) {
        assert(
          item.display !== 'none' && item.visibility !== 'hidden' && item.opacity > 0.1,
          `FAB menu item "${item.text}" not visible (display=${item.display}, visibility=${item.visibility}, opacity=${item.opacity})`,
        );
        assert(item.width > 40 && item.height > 30, `FAB menu item "${item.text}" has zero/tiny box (${item.width}×${item.height})`);
        assert(
          item.top >= -1 && item.left >= -1 && item.bottom <= state.vh + 2 && item.right <= state.vw + 2,
          `FAB menu item "${item.text}" outside viewport (${Math.round(item.left)},${Math.round(item.top)} → ${Math.round(item.right)},${Math.round(item.bottom)} in ${state.vw}×${state.vh})`,
        );
      }

      await shot(page, 'fab-menu-open.png');
      await page.keyboard.press('Escape');
    });
  });

  /* ------------------------------------------------------------------------
   * Check 3 — Navigation Drawer over mode
   * ------------------------------------------------------------------------ */
  await runCheck('Check 3: Navigation Drawer over mode', async () => {
    await withPage(1280, 800, async (page) => {
      await gotoRoute(page, baseUrl, '#/componentes/navigation-drawer');
      const overBtn = page.locator('#cmp-ndr-mode button[data-m="over"]');
      await overBtn.scrollIntoViewIfNeeded();
      await overBtn.click();
      await page.waitForTimeout(80);

      const toggleBtn = page.locator('#cmp-ndr-toggle');
      const expandedBefore = await toggleBtn.getAttribute('aria-expanded');
      if (expandedBefore !== 'true') {
        await toggleBtn.click();
      }
      await page.waitForTimeout(350);

      const drawer = await page.evaluate(() => {
        const wrap = document.querySelector('#cmp-ndr-wrap');
        const el = wrap?.querySelector<HTMLElement>('.mn-nav-drawer');
        if (!wrap || !el) return null;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return {
          mode: wrap.getAttribute('data-mn-mode'),
          open: wrap.hasAttribute('data-mn-open'),
          width: r.width,
          height: r.height,
          display: cs.display,
          inert: el.inert,
        };
      });

      assert(drawer !== null, 'Navigation drawer #cmp-ndr-wrap .mn-nav-drawer not found');
      assert(drawer.mode === 'over', `Expected mode="over", got "${drawer.mode}"`);
      assert(drawer.open, 'Expected drawer container to have data-mn-open after toggle');
      assert(drawer.display !== 'none', 'Drawer has display: none in open over mode');
      assert(drawer.width > 100 && drawer.height > 100, `Drawer box too small (${Math.round(drawer.width)}×${Math.round(drawer.height)})`);
      assert(drawer.inert === false, 'Drawer is still inert === true while open in over mode');
    });
  });

  /* ------------------------------------------------------------------------
   * Check 4 — Global Search (Ctrl+K) + Token search + single Escape
   * ------------------------------------------------------------------------ */
  await runCheck('Check 4: Global Search (Ctrl+K) + token highlight + single Escape', async () => {
    await withPage(1280, 800, async (page) => {
      await gotoRoute(page, baseUrl, '#/');
      await page.keyboard.press('Control+k');
      await page.waitForFunction(() => (document.getElementById('doc-search-dialog') as HTMLDialogElement | null)?.open === true);

      await page.locator('#doc-search-input').fill('--mn-color-primary');
      await page.waitForTimeout(100);

      const searchData = await page.evaluate(() => {
        const results = document.getElementById('doc-search-results');
        const marks = results ? results.querySelectorAll('mark.doc-search-mark').length : 0;
        const text = results?.textContent ?? '';
        return { marks, text };
      });

      assert(searchData.text.includes('--mn-color-primary'), 'Search results missing --mn-color-primary');
      assert(searchData.marks >= 1, `Expected >= 1 <mark class="doc-search-mark"> highlight, got ${searchData.marks}`);

      await page.keyboard.press('Escape');
      await page.waitForTimeout(80);
      const isOpenAfterEsc = await page.evaluate(
        () => (document.getElementById('doc-search-dialog') as HTMLDialogElement | null)?.open ?? false,
      );
      assert(isOpenAfterEsc === false, 'Search dialog did not close on a SINGLE Escape press');
    });
  });

  /* ------------------------------------------------------------------------
   * Check 6 — Theme Studio: Palette, Image Seed, Export, Share URL & Reset
   * ------------------------------------------------------------------------ */
  await runCheck('Check 6: Theme Studio (palette, image seed, exports, URL & reset)', async () => {
    await withPage(1280, 800, async (page) => {
      await gotoRoute(page, baseUrl, '#/');

      await page.evaluate(() => {
        const w = window as unknown as { __copiedText?: string };
        w.__copiedText = '';
        Object.defineProperty(navigator, 'clipboard', {
          configurable: true,
          value: {
            writeText: async (text: string) => {
              w.__copiedText = text;
            },
            readText: async () => w.__copiedText ?? '',
          },
        });
      });

      const studioBtn = page.locator('button[commandfor="doc-studio-sheet"][command="show-modal"]').first();
      await studioBtn.click();
      await page.waitForFunction(() => (document.getElementById('doc-studio-sheet') as HTMLDialogElement | null)?.open === true);

      const dotCount = await page.locator('#doc-studio-sheet .doc-studio-pal-dot').count();
      assert(dotCount === 5, `Expected 5 .doc-studio-pal-dot elements, got ${dotCount}`);

      // Pure-JS 8×8 solid orange-red PNG (#E65100)
      const pngBuffer = createSolidPng(8, 8, 230, 81, 0);
      await page.setInputFiles('#st-image-input', {
        name: 'seed-test.png',
        mimeType: 'image/png',
        buffer: pngBuffer,
      });

      await page.waitForFunction(() => {
        const wrap = document.getElementById('st-image-preview-wrap');
        return Boolean(wrap && !wrap.hidden);
      }, undefined, { timeout: 8000 });

      const extractedHex = ((await page.locator('#st-image-hex').textContent()) ?? '').trim();
      assert(/^#[0-9A-F]{6}$/.test(extractedHex), `Extracted hex invalid: "${extractedHex}"`);
      assert(extractedHex !== '#6750A4', `Extracted hex did not differ from default #6750A4`);

      // Wait for expressive sheet slide-in transition to settle and verify zero right-edge clipping
      await page.waitForTimeout(450);
      const sheetBox = await page.locator('#doc-studio-sheet').boundingBox();
      assert(sheetBox !== null && sheetBox.x + sheetBox.width <= 1281, `Theme Studio clipped right edge: ${JSON.stringify(sheetBox)}`);

      await shot(page, 'studio-image-seed.png');

      await page.locator('#st-image-apply').click();
      await page.waitForTimeout(80);
      const appliedSeed = ((await page.locator('#st-seed-hex').textContent()) ?? '').trim();
      assert(appliedSeed === extractedHex, `Expected #st-seed-hex to be ${extractedHex}, got "${appliedSeed}"`);

      // Exports
      const clickAndReadClip = async (sel: string): Promise<string> => {
        await page.evaluate(() => {
          (window as unknown as { __copiedText?: string }).__copiedText = '';
        });
        await page.locator(sel).click();
        await page.waitForFunction(() => Boolean((window as unknown as { __copiedText?: string }).__copiedText));
        return page.evaluate(() => (window as unknown as { __copiedText?: string }).__copiedText ?? '');
      };

      const cssPayload = await clickAndReadClip('#st-export-css');
      assert(cssPayload.includes('--mn-color-primary'), 'Exported CSS missing --mn-color-primary');

      const jsonPayload = await clickAndReadClip('#st-export-json');
      const parsedJson = JSON.parse(jsonPayload) as { config?: unknown; tokens?: unknown };
      assert(Boolean(parsedJson && typeof parsedJson === 'object' && parsedJson.tokens), 'Exported JSON missing tokens');

      const twPayload = await clickAndReadClip('#st-export-tw');
      assert(twPayload.includes('@import'), 'Exported Tailwind snippet missing @import');

      const urlPayload = await clickAndReadClip('#st-copy-url');
      assert(urlPayload.includes('seed=') && urlPayload.includes('variant='), `Share URL missing seed/variant: ${urlPayload}`);

      // URL Hydration & Reset
      await gotoRoute(page, baseUrl, `${baseUrl}/?seed=%23005AC1&variant=vibrant&contrast=high#/`);
      await page.locator('button[commandfor="doc-studio-sheet"][command="show-modal"]').first().click();
      await page.waitForFunction(() => (document.getElementById('doc-studio-sheet') as HTMLDialogElement | null)?.open === true);

      const hydratedSeed = ((await page.locator('#st-seed-hex').textContent()) ?? '').trim();
      assert(hydratedSeed === '#005AC1', `Expected URL-hydrated #st-seed-hex #005AC1, got "${hydratedSeed}"`);

      await page.locator('#st-reset').click();
      await page.waitForTimeout(80);
      const resetSeed = ((await page.locator('#st-seed-hex').textContent()) ?? '').trim();
      assert(resetSeed === '#6750A4', `Expected reset #st-seed-hex #6750A4, got "${resetSeed}"`);
    });
  });

  /* ------------------------------------------------------------------------
   * Check 7 — Full Bilingual i18n EN (zero Spanish editorial leaks + persist)
   * ------------------------------------------------------------------------ */
  await runCheck('Check 7: Full Bilingual i18n EN (zero Spanish editorial leaks)', async () => {
    await withPage(1280, 800, async (page) => {
      await gotoRoute(page, baseUrl, '/?lang=es#/componentes/buttons');
      await page.locator('#doc-rail-lang').click();
      await page.waitForTimeout(160);

      const langMeta = await page.evaluate(() => ({
        hash: window.location.hash,
        lang: document.documentElement.lang,
        stored: localStorage.getItem('moni-ui-docs-lang-v1'),
      }));

      assert(langMeta.hash === '#/componentes/buttons', `Expected hash preserved (#/componentes/buttons), got "${langMeta.hash}"`);
      assert(langMeta.lang === 'en', `Expected html[lang="en"], got "${langMeta.lang}"`);
      assert(langMeta.stored === 'en', `Expected localStorage moni-ui-docs-lang-v1="en", got "${langMeta.stored}"`);

      const leaksFound: string[] = [];
      for (const route of EN_AUDIT_ROUTES) {
        await gotoRoute(page, baseUrl, route);
        const routeCheck = await page.evaluate((patterns) => {
          const skipTags = new Set(['PRE', 'CODE', 'SCRIPT', 'STYLE', 'NOSCRIPT', 'SVG', 'OPTION']);
          const texts: string[] = [];
          const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
          let node: Node | null = walker.nextNode();
          while (node) {
            const parent = node.parentElement;
            if (parent) {
              let skip = false;
              let cur: HTMLElement | null = parent;
              while (cur) {
                const tag = cur.tagName.toUpperCase();
                if (skipTags.has(tag)) {
                  skip = true;
                  break;
                }
                if (tag === 'DIALOG' && !(cur as HTMLDialogElement).open) {
                  skip = true;
                  break;
                }
                if (cur.hidden) {
                  skip = true;
                  break;
                }
                const cs = getComputedStyle(cur);
                if (cs.display === 'none' || cs.visibility === 'hidden') {
                  skip = true;
                  break;
                }
                cur = cur.parentElement;
              }
              if (!skip) {
                const val = (node.nodeValue ?? '').trim();
                if (val) texts.push(val);
              }
            }
            node = walker.nextNode();
          }
          const combined = texts.join('\n');
          const hits = patterns.filter((p) => combined.includes(p));
          return {
            lang: document.documentElement.lang,
            hits,
          };
        }, [...SPANISH_LEAK_PATTERNS]);

        assert(routeCheck.lang === 'en', `Route ${route} reverted html[lang] to "${routeCheck.lang}"`);
        if (routeCheck.hits.length > 0) {
          leaksFound.push(`${route}: ${routeCheck.hits.join(', ')}`);
        }

        if (route === '#/') await shot(page, 'en-home.png');
        if (route === '#/componentes/buttons') await shot(page, 'en-buttons.png');
        if (route === '#/desarrollar/demos') await shot(page, 'en-demos.png');
      }

      assert(leaksFound.length === 0, `Spanish editorial leak(s) in EN mode -> ${leaksFound.join(' ; ')}`);
    });
  });

  /* ------------------------------------------------------------------------
   * Check 8 — Integrated Workbench route + Workbench Knobs
   * ------------------------------------------------------------------------ */
  await runCheck('Check 8: Workbench iframe + knobs bar', async () => {
    await withPage(1280, 800, async (page) => {
      for (const route of ['#/desarrollar/workbench'] as const) {
        await gotoRoute(page, baseUrl, route);
        await page.waitForFunction(() => {
          const iframe = document.getElementById('doc-tool-iframe') as HTMLIFrameElement | null;
          if (!iframe) return false;
          try {
            const doc = iframe.contentDocument;
            return Boolean(doc && doc.readyState === 'complete' && doc.body && doc.body.children.length > 0 && doc.body.innerText.trim().length > 20);
          } catch {
            return false;
          }
        }, undefined, { timeout: 12000 });
      }

      for (const story of ['fab-menu', 'text-field'] as const) {
        await page.goto(`${baseUrl}/workbench.html?comp=${encodeURIComponent(story)}`, { waitUntil: 'networkidle' });
        await page.waitForFunction(() => Boolean((window as unknown as { __WB__?: unknown }).__WB__), undefined, { timeout: 10000 });
        await page.waitForTimeout(150);

        const knobsInfo = await page.evaluate(() => {
          const bar = document.querySelector<HTMLElement>('.wb-knobs-bar');
          if (!bar) return null;
          const cs = getComputedStyle(bar);
          const controls = bar.querySelectorAll('input, select, button, mn-switch, mn-slider').length;
          return {
            hidden: bar.hidden,
            display: cs.display,
            height: bar.getBoundingClientRect().height,
            controls,
          };
        });

        assert(knobsInfo !== null, `Workbench ${story}: .wb-knobs-bar missing`);
        assert(!knobsInfo.hidden && knobsInfo.display !== 'none' && knobsInfo.height > 0, `Workbench ${story}: .wb-knobs-bar is not visible`);
        assert(knobsInfo.controls >= 1, `Workbench ${story}: .wb-knobs-bar has no interactive controls`);
      }

      // The handle of a slider of the options stays in the middle of its track
      await page.goto(`${baseUrl}/workbench.html?comp=seekbar`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#wb-knobs .mn-slider-handle');
      const offCenter = await page.evaluate(() => {
        const middle = (el: Element): number => {
          const box = el.getBoundingClientRect();
          return box.y + box.height / 2;
        };
        return [...document.querySelectorAll('#wb-knobs mn-slider')].map((slider) => Math.abs(middle(slider.querySelector('.mn-slider-handle')!) - middle(slider.querySelector('.mn-slider-track')!)));
      });
      assert(offCenter.length > 0 && offCenter.every((gap) => gap <= 1), `Workbench seekbar: slider handles off their track by ${offCenter.join(', ')}px`);
    });
  });

  /* ------------------------------------------------------------------------
   * Check 9 — Components & guides
   * ------------------------------------------------------------------------ */
  await runCheck('Check 9: 38 catalog cards, separated button sheets & measured weights', async () => {
    await withPage(1280, 800, async (page) => {
      await gotoRoute(page, baseUrl, '#/componentes');
      const uniqueLinks = await page.evaluate(() => {
        const cards = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-doc-comp-card]'));
        return new Set(cards.map((a) => a.getAttribute('href') ?? '')).size;
      });
      assert(uniqueLinks === 38, `Expected 38 unique component links in catalog, got ${uniqueLinks}`);

      for (const slug of PARITY_SLUGS) {
        await gotoRoute(page, baseUrl, `#/componentes/${slug}`);
        const pageInfo = await page.evaluate(() => ({
          h1: (document.querySelector('#doc-view h1')?.textContent ?? '').trim(),
          textLen: (document.querySelector('#doc-view')?.textContent ?? '').trim().length,
        }));
        assert(pageInfo.h1.length > 0, `Component "${slug}" missing h1`);
        assert(pageInfo.textLen > 200, `Component "${slug}" rendered too little content (${pageInfo.textLen})`);
      }

      await gotoRoute(page, baseUrl, '#/desarrollar/estilos-css');
      const weights = (await page.locator('#doc-view tbody').allTextContents()).join(' ');
      const sheets = readdirSync(resolve(root, 'packages/core/dist/styles/components')).filter((name) => name.endsWith('.min.css'));
      const missing = sheets.filter((name) => !weights.includes(name));
      assert(missing.length === 0, `desarrollar/estilos-css does not say what these weigh: ${missing.join(', ')}`);
    });
  });

  /* ------------------------------------------------------------------------
   * Check 10 — Product Demos, States Gallery & 3 Standalone Demo Pages
   * ------------------------------------------------------------------------ */
  await runCheck('Check 10: Product Demos, States Gallery & 3 standalone demos', async () => {
    await withPage(1280, 800, async (page) => {
      // Embedded demos route
      await gotoRoute(page, baseUrl, '#/desarrollar/demos');
      const initialCount = await page.locator('#inbox-list [data-inbox-select]').count();
      assert(initialCount === 4, `Expected 4 inbox messages initially, got ${initialCount}`);

      await page.locator('#inbox-filters [data-inbox-filter="unread"]').click();
      await page.waitForTimeout(60);
      const unreadCount = await page.locator('#inbox-list [data-inbox-select]').count();
      const unreadPressed = await page.locator('#inbox-filters [data-inbox-filter="unread"]').getAttribute('aria-pressed');
      assert(unreadCount === 2, `Expected 2 unread inbox messages after filtering, got ${unreadCount}`);
      assert(unreadPressed === 'true', 'Unread filter chip aria-pressed did not update to true');

      await page.locator('#inbox-filters [data-inbox-filter="all"]').click();
      await page.waitForTimeout(60);
      assert((await page.locator('#inbox-list [data-inbox-select]').count()) === 4, 'Inbox filter "all" did not restore 4 items');

      // States gallery
      await gotoRoute(page, baseUrl, '#/desarrollar/galeria-estados');
      assert((await page.locator('#pg-comp-bar').count()) === 1, 'States gallery missing #pg-comp-bar');
      assert((await page.locator('#pg-stage').count()) === 1, 'States gallery missing #pg-stage');

      // Standalone 1: demo-inbox.html
      await gotoRoute(page, baseUrl, '/demo-inbox.html');
      assert((await page.locator('#inbox-list [data-inbox-select]').count()) === 4, 'demo-inbox.html expected 4 initial messages');
      await page.locator('#inbox-filters [data-inbox-filter="starred"]').click();
      await page.waitForTimeout(60);
      assert((await page.locator('#inbox-list [data-inbox-select]').count()) === 2, 'demo-inbox.html starred filter expected 2 messages');

      // Standalone 2: demo-settings.html
      await gotoRoute(page, baseUrl, '/demo-settings.html');
      assert(await page.locator('#settings-surface').isVisible(), 'demo-settings.html #settings-surface not visible');
      await page.locator('input[name="set-density"][value="-1"]').click();
      await page.waitForTimeout(60);
      const density = await page.locator('#settings-surface').getAttribute('data-mn-density');
      assert(density === '-1', `demo-settings.html expected data-mn-density="-1", got "${density}"`);
      await page.locator('#set-save-btn').click();
      await page.waitForTimeout(60);

      // Standalone 3: demo-player.html
      await gotoRoute(page, baseUrl, '/demo-player.html');
      assert(await page.locator('#player-surface').isVisible(), 'demo-player.html #player-surface not visible');
      const titleBefore = ((await page.locator('#mp-title').textContent()) ?? '').trim();
      // Play/pause is a command whose label changes, not a toggle: pressed + a new label would say it twice
      const playText = async () => ((await page.locator('#mp-play-btn').textContent()) ?? '').trim();
      const playBefore = await playText();
      await page.locator('#mp-play-btn').click();
      await page.waitForTimeout(60);
      const playAfter = await playText();
      assert(playAfter.length > 0 && playAfter !== playBefore, `demo-player.html play button did not change its label (${playBefore} → ${playAfter})`);
      await page.locator('#mp-next-btn').click();
      await page.waitForTimeout(60);
      const titleAfter = ((await page.locator('#mp-title').textContent()) ?? '').trim();
      assert(titleAfter.length > 0 && titleAfter !== titleBefore, `demo-player.html next track did not change title (${titleBefore} → ${titleAfter})`);
    });
  });

  /* ------------------------------------------------------------------------
   * Check 11 — Mobile Overflow, Horizontal Chip-Scroll & Cropped-Hero Seam/Zoom Gates
   * ------------------------------------------------------------------------ */
  await runCheck('Check 11: Mobile overflow, single-row chip scroll & cropped-hero seam/zoom gates', async () => {
    const assertCatalogMobileLayout = async (page: Page, label: string): Promise<void> => {
      const catalogMobileCheck = await page.evaluate(() => {
        const toolbar = document.querySelector<HTMLElement>('.doc-catalog-toolbar');
        const techButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-doc-catalog-tech]'));
        const catPills = document.querySelector<HTMLElement>('.doc-cat-pills');
        const chipTops = catPills
          ? Array.from(catPills.querySelectorAll<HTMLElement>(':scope > .mn-chip')).map((c) => c.getBoundingClientRect().top)
          : [];
        const heroLive = document.querySelector<HTMLElement>('.doc-hero-live');
        const heroPhotoBg = document.querySelector<HTMLElement>('[data-doc-hero] .doc-hero-photo-bg');
        const toolbarRect = toolbar?.getBoundingClientRect() ?? null;
        const buttons = techButtons.map((btn) => {
          const r = btn.getBoundingClientRect();
          return {
            tech: btn.dataset.docCatalogTech ?? '',
            left: r.left,
            right: r.right,
            width: r.width,
            height: r.height,
          };
        });
        const measureSelector = (sel: string) => {
          const el = heroLive?.querySelector<HTMLElement>(sel) ?? null;
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { width: r.width, height: r.height };
        };
        return {
          docScrollWidth: document.documentElement.scrollWidth,
          docClientWidth: document.documentElement.clientWidth,
          toolbarRect: toolbarRect
            ? { left: toolbarRect.left, right: toolbarRect.right, width: toolbarRect.width }
            : null,
          buttons,
          catPills: catPills
            ? {
                scrollWidth: catPills.scrollWidth,
                clientWidth: catPills.clientWidth,
                chipCount: chipTops.length,
                topSpread: chipTops.length >= 2 ? Math.max(...chipTops) - Math.min(...chipTops) : 0,
              }
            : null,
          hasGenericPhotoBg: Boolean(heroPhotoBg),
          heroLive: heroLive
            ? {
                scrollWidth: heroLive.scrollWidth,
                clientWidth: heroLive.clientWidth,
                button: measureSelector('.mn-button'),
                switchEl: measureSelector('.mn-switch'),
                fab: measureSelector('.mn-fab'),
              }
            : null,
        };
      });

      assert(
        catalogMobileCheck.docScrollWidth <= catalogMobileCheck.docClientWidth + 1,
        `#/componentes (${label}): horizontal overflow (${catalogMobileCheck.docScrollWidth} > ${catalogMobileCheck.docClientWidth})`,
      );
      assert(catalogMobileCheck.toolbarRect !== null, `#/componentes (${label}): .doc-catalog-toolbar not found`);
      assert(
        catalogMobileCheck.buttons.length === 4,
        `#/componentes (${label}): expected 4 [data-doc-catalog-tech] buttons, got ${catalogMobileCheck.buttons.length}`,
      );
      for (const btn of catalogMobileCheck.buttons) {
        assert(
          btn.width > 0 && btn.height > 0,
          `#/componentes (${label}): [data-doc-catalog-tech="${btn.tech}"] collapsed (${btn.width}×${btn.height})`,
        );
        assert(
          btn.right <= catalogMobileCheck.toolbarRect.right + 1 &&
            btn.left >= catalogMobileCheck.toolbarRect.left - 1,
          `#/componentes (${label}): [data-doc-catalog-tech="${btn.tech}"] clipped outside .doc-catalog-toolbar (btn=[${btn.left.toFixed(1)}, ${btn.right.toFixed(1)}], toolbar=[${catalogMobileCheck.toolbarRect.left.toFixed(1)}, ${catalogMobileCheck.toolbarRect.right.toFixed(1)}])`,
        );
      }

      assert(catalogMobileCheck.catPills !== null, `#/componentes (${label}): .doc-cat-pills not found`);
      assert(
        catalogMobileCheck.catPills.chipCount >= 4,
        `#/componentes (${label}): expected >= 4 chips in .doc-cat-pills, got ${catalogMobileCheck.catPills.chipCount}`,
      );
      assert(
        catalogMobileCheck.catPills.topSpread <= 2,
        `#/componentes (${label}): .doc-cat-pills chips wrapped onto multiple rows (topSpread=${catalogMobileCheck.catPills.topSpread.toFixed(1)}px)`,
      );
      assert(
        catalogMobileCheck.catPills.scrollWidth > catalogMobileCheck.catPills.clientWidth,
        `#/componentes (${label}): .doc-cat-pills expected horizontal scroll (scrollWidth=${catalogMobileCheck.catPills.scrollWidth} <= clientWidth=${catalogMobileCheck.catPills.clientWidth})`,
      );

      assert(
        !catalogMobileCheck.hasGenericPhotoBg,
        `#/componentes (${label}): unexpected .doc-hero-photo-bg generic photo inside catalog hero`,
      );
      assert(catalogMobileCheck.heroLive !== null, `#/componentes (${label}): .doc-hero-live not found`);
      assert(
        catalogMobileCheck.heroLive.scrollWidth <= catalogMobileCheck.heroLive.clientWidth + 1,
        `#/componentes (${label}): .doc-hero-live horizontal overflow (${catalogMobileCheck.heroLive.scrollWidth} > ${catalogMobileCheck.heroLive.clientWidth})`,
      );
      assert(
        Boolean(catalogMobileCheck.heroLive.button && catalogMobileCheck.heroLive.button.width > 0 && catalogMobileCheck.heroLive.button.height > 0),
        `#/componentes (${label}): .doc-hero-live missing visible .mn-button (${JSON.stringify(catalogMobileCheck.heroLive.button)})`,
      );
      assert(
        Boolean(catalogMobileCheck.heroLive.switchEl && catalogMobileCheck.heroLive.switchEl.width > 0 && catalogMobileCheck.heroLive.switchEl.height > 0),
        `#/componentes (${label}): .doc-hero-live missing visible .mn-switch (${JSON.stringify(catalogMobileCheck.heroLive.switchEl)})`,
      );
      assert(
        Boolean(catalogMobileCheck.heroLive.fab && catalogMobileCheck.heroLive.fab.width > 0 && catalogMobileCheck.heroLive.fab.height > 0),
        `#/componentes (${label}): .doc-hero-live missing visible .mn-fab (${JSON.stringify(catalogMobileCheck.heroLive.fab)})`,
      );
    };

    // 11a. Mobile 390×844@2x overflow sweep + catalog single-row chip scroll + nav-bar flush check
    await withPage(390, 844, async (page) => {
      const overflows: string[] = [];
      for (const path of MOBILE_OVERFLOW_PATHS) {
        await gotoRoute(page, baseUrl, path);
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        if (scrollWidth > 390) {
          overflows.push(`${path} (scrollWidth=${scrollWidth}px)`);
        }
        if (path === '/#/') await shot(page, 'mobile-home.png');
        if (path === '/#/componentes') {
          await assertCatalogMobileLayout(page, '390×844@2x');
        }
        if (path === '/demo-inbox.html') await shot(page, 'mobile-demo-inbox.png');
      }

      // Navigation bar hero flush edge-to-edge regression (not wrapped in .doc-mini-footer)
      await gotoRoute(page, baseUrl, '/#/componentes/navigation-bar');
      const navHeroCheck = await page.evaluate(() => {
        const nav = document.querySelector<HTMLElement>('.of-cover .mn-nav-bar');
        if (!nav || !nav.parentElement) return null;
        const parent = nav.parentElement;
        const navRect = nav.getBoundingClientRect();
        const parentRect = parent.getBoundingClientRect();
        const parentCs = getComputedStyle(parent);
        const parentInnerLeft = parentRect.left + parseFloat(parentCs.borderLeftWidth || '0');
        const parentInnerRight = parentRect.right - parseFloat(parentCs.borderRightWidth || '0');
        return {
          insideMiniFooter: Boolean(nav.closest('.doc-mini-footer')),
          navLeft: navRect.left,
          navRight: navRect.right,
          navWidth: navRect.width,
          parentInnerLeft,
          parentInnerRight,
          docScrollWidth: document.documentElement.scrollWidth,
          docClientWidth: document.documentElement.clientWidth,
        };
      });
      assert(navHeroCheck !== null, '#/componentes/navigation-bar: the live cover has no navigation bar');
      assert(
        !navHeroCheck.insideMiniFooter,
        '#/componentes/navigation-bar: the cover bar must NOT be wrapped inside .doc-mini-footer',
      );
      assert(
        navHeroCheck.navWidth > 100 &&
          Math.abs(navHeroCheck.navLeft - navHeroCheck.parentInnerLeft) <= 2 &&
          Math.abs(navHeroCheck.navRight - navHeroCheck.parentInnerRight) <= 2,
        `#/componentes/navigation-bar: the cover bar is not flush edge-to-edge inside parent phone frame (nav=[${navHeroCheck.navLeft.toFixed(1)}, ${navHeroCheck.navRight.toFixed(1)}], parentInner=[${navHeroCheck.parentInnerLeft.toFixed(1)}, ${navHeroCheck.parentInnerRight.toFixed(1)}])`,
      );
      if (navHeroCheck.docScrollWidth > navHeroCheck.docClientWidth + 1) {
        overflows.push(`/#/componentes/navigation-bar (scrollWidth=${navHeroCheck.docScrollWidth}px)`);
      }

      assert(overflows.length === 0, `Horizontal overflow at 390×844 -> ${overflows.join(', ')}`);
    }, 2);

    // 11b. Narrow Android 360×800@3x catalog single-row chip scroll + unclipped tech toolbar
    await withPage(360, 800, async (page) => {
      await gotoRoute(page, baseUrl, '/#/componentes');
      await assertCatalogMobileLayout(page, '360×800@3x');
    }, 3);

    // 11c. Live covers: the cropped device leaves no seam and the scheme button covers no control, across 4 viewport/zoom profiles
    const COVER_SLUGS = ['navigation-bar', 'fabs', 'extended-fabs', 'fab-menu', 'toolbars', 'app-bars', 'navigation-drawer', 'tabs'] as const;

    const SEAM_PROFILES = [
      { label: '1440×900@1x', width: 1440, height: 900, dpr: 1 },
      { label: '960×600@1.5x (150% zoom)', width: 960, height: 600, dpr: 1.5 },
      { label: '390×844@2x', width: 390, height: 844, dpr: 2 },
      { label: '360×800@3x', width: 360, height: 800, dpr: 3 },
    ] as const;

    for (const prof of SEAM_PROFILES) {
      await withPage(prof.width, prof.height, async (page) => {
        await gotoRoute(page, baseUrl, '#/componentes/navigation-bar');
        for (const slug of COVER_SLUGS) {
          const targetHash = `#/componentes/${slug}`;
          await page.evaluate((h) => {
            window.scrollTo(0, 0);
            if (window.location.hash !== h) window.location.hash = h;
          }, targetHash);
          await page.waitForFunction(
            (expected) => window.location.hash === expected && Boolean(document.querySelector('.of-cover .of-device')),
            targetHash,
            { timeout: 6000 },
          );
          await page.waitForTimeout(50);

          const seam = await page.evaluate(() => {
            const device = document.querySelector<HTMLElement>('.of-cover .of-device');
            const art = device?.closest<HTMLElement>('.doc-m3-comp-art') ?? null;
            const tools = art?.querySelector<HTMLElement>('.doc-stage-tools') ?? null;
            if (!device || !art) return null;
            const at = device.dataset.at;
            const dr = device.getBoundingClientRect();
            // The device is clipped by the scene, which starts inside the 1px outline of the art
            const ar = device.closest<HTMLElement>('.of-cover')!.getBoundingClientRect();
            const tr = tools?.getBoundingClientRect();
            const covered = [...art.querySelectorAll<HTMLElement>('.of-cover :is(button, a, input)')].filter((control) => {
              const cr = control.getBoundingClientRect();
              if (!tr || !cr.width || !cr.height) return false;
              // The corner of a full-width row may pass under it; a control may not disappear
              const shared = Math.max(0, Math.min(cr.right, tr.right) - Math.max(cr.left, tr.left)) * Math.max(0, Math.min(cr.bottom, tr.bottom) - Math.max(cr.top, tr.top));
              return shared / (cr.width * cr.height) > 0.25;
            });
            return {
              gap: Math.max(at === 'top' ? ar.bottom - dr.bottom : 0, at === 'bottom' ? dr.top - ar.top : 0),
              covered: covered.map((control) => control.getAttribute('aria-label') ?? control.textContent?.trim() ?? control.tagName),
              docScrollWidth: document.documentElement.scrollWidth,
              docClientWidth: document.documentElement.clientWidth,
            };
          });

          assert(seam !== null, `[${prof.label}] #/componentes/${slug}: missing live cover inside .doc-m3-comp-art`);
          assert(seam.gap <= 0.5, `[${prof.label}] #/componentes/${slug}: cover seam gap ${seam.gap.toFixed(2)}px > 0.5px`);
          assert(seam.covered.length === 0, `[${prof.label}] #/componentes/${slug}: .doc-stage-tools covers ${seam.covered.join(', ')}`);
          assert(
            seam.docScrollWidth <= seam.docClientWidth + 1,
            `[${prof.label}] #/componentes/${slug}: horizontal overflow (${seam.docScrollWidth} > ${seam.docClientWidth})`,
          );
        }
      }, prof.dpr);
    }
  });

  /* ------------------------------------------------------------------------
   * Check 12 — Short/landscape viewport: rail buttons must not squish
   * ------------------------------------------------------------------------ */
  await runCheck('Check 12: Short landscape rail keeps 40×40 buttons and scrolls', async () => {
    await withPage(844, 390, async (page) => {
      await gotoRoute(page, baseUrl, '/#/componentes');
      const result = await page.evaluate(() => {
        const rail = document.querySelector<HTMLElement>('#doc-rail')!;
        const buttons = [...document.querySelectorAll<HTMLElement>('.doc-rail-circle-btn')].map((b) => {
          const r = b.getBoundingClientRect();
          return { id: b.id || b.textContent?.trim().slice(0, 4) || '?', w: Math.round(r.width), h: Math.round(r.height) };
        });
        rail.scrollTop = rail.scrollHeight;
        const lang = document.querySelector<HTMLElement>('#doc-rail-lang')!.getBoundingClientRect();
        return {
          display: getComputedStyle(rail).display,
          scrollable: rail.scrollHeight > rail.clientHeight,
          buttons,
          langReachable: lang.bottom <= window.innerHeight + 1 && lang.top >= -1,
          pageOverflow: document.documentElement.scrollWidth > window.innerWidth,
        };
      });
      assert(result.display !== 'none', 'Docs rail should be visible at 844×390 landscape');
      const squished = result.buttons.filter((b) => b.w !== 40 || b.h !== 40);
      assert(squished.length === 0, `Rail circle buttons squished -> ${JSON.stringify(squished)}`);
      assert(result.scrollable && result.langReachable, `Rail should scroll to theme buttons (scrollable=${result.scrollable}, reachable=${result.langReachable})`);
      assert(!result.pageOverflow, 'Short landscape viewport has horizontal page overflow');

      // Opening the pinned subnav must not squish the toggle either.
      const toggle = page.locator('#doc-rail-drawer-toggle');
      const box = await toggle.boundingBox();
      assert(box !== null, '#doc-rail-drawer-toggle not found');
      await toggle.click();
      await page.waitForTimeout(250);
      const after = await toggle.boundingBox();
      assert(after !== null && Math.round(after.width) === 40 && Math.round(after.height) === 40, `Toggle squished after opening subnav: ${JSON.stringify(after)}`);
    });
  });

  /* ------------------------------------------------------------------------
   * Check 13 — Collapsible Extended FAB animates both ways (no snap)
   * ------------------------------------------------------------------------ */
  await runCheck('Check 13: Collapsible Extended FAB animates collapse and expand', async () => {
    await withPage(1280, 900, async (page) => {
      await gotoRoute(page, baseUrl, '/#/componentes/extended-fabs');
      await page.locator('#cmp-fab-ext-demo').scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      const result = await page.evaluate(async () => {
        const fab = document.querySelector<HTMLElement>('#cmp-fab-ext-demo')!;
        const toggle = document.querySelector<HTMLButtonElement>('#cmp-fab-collapse-toggle')!;
        const sampleToggle = async () => {
          const widths: number[] = [];
          let running = true;
          const rec = () => {
            widths.push(fab.getBoundingClientRect().width);
            if (running) requestAnimationFrame(rec);
          };
          requestAnimationFrame(rec);
          await new Promise((r) => setTimeout(r, 60));
          toggle.click();
          await new Promise((r) => setTimeout(r, 550));
          running = false;
          const steps = widths.slice(1).map((w, i) => Math.abs(w - widths[i]!));
          return {
            start: widths[0]!,
            end: widths[widths.length - 1]!,
            distinct: new Set(widths.map((w) => w.toFixed(1))).size,
            maxStep: Math.max(...steps),
          };
        };
        // A browser that has just started drops frames: measure once it runs smoothly
        let steady = 0;
        let last = performance.now();
        for (const from = last; steady < 12 && last - from < 4000; ) {
          const now = await new Promise<number>((r) => requestAnimationFrame(() => r(performance.now())));
          steady = now - last < 25 ? steady + 1 : 0;
          last = now;
        }
        const collapse = await sampleToggle();
        const expand = await sampleToggle();
        return { collapse, expand };
      });
      assert(
        result.collapse.distinct >= 8 && result.expand.distinct >= 8,
        `Extended FAB collapse/expand is not animated -> distinct widths ${result.collapse.distinct}/${result.expand.distinct}`,
      );
      assert(
        result.collapse.maxStep < 40 && result.expand.maxStep < 40,
        `Extended FAB width jumps in one frame -> max steps ${result.collapse.maxStep.toFixed(1)}/${result.expand.maxStep.toFixed(1)}px`,
      );
      assert(
        Math.abs(result.collapse.end - 56) <= 1.5 && Math.abs(result.expand.start - 56) <= 1.5,
        `Collapsed FAB should be 56px -> ${result.collapse.end}/${result.expand.start}`,
      );
      assert(
        Math.abs(result.collapse.start - result.expand.end) <= 2,
        `Expanded FAB width should restore -> start ${result.collapse.start}, end ${result.expand.end}`,
      );
    });
  });

  /* ------------------------------------------------------------------------
   * Check 14 — Visual-narrative & showcase regressions
   * ------------------------------------------------------------------------ */
  await runCheck('Check 14: Visual-narrative & showcase regressions', async () => {
    await withPage(1280, 900, async (page) => {
      // 14.1 text-fields formatted EUR / percent values (no 10x / 100x bug)
      await gotoRoute(page, baseUrl, '#/componentes/text-fields');
      const tfNums = await page.evaluate(() => ({
        eur: (document.getElementById('cmp-num-eur-inp') as HTMLInputElement | null)?.value ?? '',
        pct: (document.getElementById('cmp-num-pct-inp') as HTMLInputElement | null)?.value ?? '',
      }));
      assert(
        (tfNums.eur.includes('1499,50') || tfNums.eur.includes('1.499,50')) &&
          tfNums.eur.includes('€') &&
          !tfNums.eur.includes('14.995') &&
          !tfNums.eur.includes('14995'),
        `#cmp-num-eur-inp unexpected value: "${tfNums.eur}"`,
      );
      assert(
        /^25\s%$/.test(tfNums.pct),
        `#cmp-num-pct-inp unexpected value: "${tfNums.pct}"`,
      );

      // 14.2 buttons density -2 updates [data-btn-size-px] labels to 28px, 32px, 48px
      await gotoRoute(page, baseUrl, '#/componentes/buttons');
      const neg2Btn = page.locator('#cmp-btn-density-group button[data-btn-density="-2"]');
      await neg2Btn.scrollIntoViewIfNeeded();
      await neg2Btn.click();
      await page.waitForTimeout(80);
      const sizeLabels = await page.evaluate(() => ({
        xs: document.querySelector('[data-btn-size-px="xs"]')?.textContent?.trim() ?? '',
        s: document.querySelector('[data-btn-size-px="s"]')?.textContent?.trim() ?? '',
        m: document.querySelector('[data-btn-size-px="m"]')?.textContent?.trim() ?? '',
      }));
      assert(
        sizeLabels.xs === '28px' && sizeLabels.s === '32px' && sizeLabels.m === '48px',
        `Expected density -2 labels 28px/32px/48px, got ${JSON.stringify(sizeLabels)}`,
      );

      // 14.3 buttons expanding code -> <pre> >= 85% of .doc-demo-card & inline framework tab changes code
      const firstCardCode = await page.evaluate(() => {
        const card = document.querySelector('.doc-demo-card');
        if (!card) return null;
        const details = card.querySelector('details.doc-code-details') as HTMLDetailsElement | null;
        const summary = card.querySelector('summary.doc-code-summary') as HTMLElement | null;
        if (!details || !summary) return null;
        if (!details.open) summary.click();
        return true;
      });
      assert(firstCardCode === true, 'Could not find .doc-demo-card details/summary on buttons page');
      await page.waitForTimeout(100);
      const preMeasure = await page.evaluate(() => {
        const card = document.querySelector('.doc-demo-card');
        const pre = card?.querySelector('pre:not([hidden])') as HTMLElement | null;
        const visiblePre = card
          ? Array.from(card.querySelectorAll('pre')).find((el) => el.getBoundingClientRect().width > 0)
          : null;
        if (!card || !visiblePre) return null;
        const cardW = card.getBoundingClientRect().width;
        const preW = visiblePre.getBoundingClientRect().width;
        return {
          cardW,
          preW,
          ratio: cardW > 0 ? preW / cardW : 0,
          hasPre: Boolean(pre),
        };
      });
      assert(preMeasure !== null, 'Expanded <pre> not visible inside .doc-demo-card');
      assert(
        preMeasure.ratio >= 0.85,
        `Expanded <pre> width ${Math.round(preMeasure.preW)}px < 85% of .doc-demo-card (${Math.round(preMeasure.cardW)}px, ${(preMeasure.ratio * 100).toFixed(1)}%)`,
      );

      // 14.4 buttons [data-doc-stage-scheme] toggles .doc-stage-shell dark/light and swaps icon SVG (moon <-> sun)
      const stageFlip = await page.evaluate(() => {
        const card = document.querySelector('.doc-demo-card');
        const shell = card?.querySelector<HTMLElement>('.doc-stage-shell');
        const btn = card?.querySelector<HTMLButtonElement>('[data-doc-stage-scheme]');
        if (!shell || !btn) return null;
        const beforeScheme = shell.getAttribute('data-mn-scheme');
        const beforeIcon = btn.innerHTML;
        btn.click();
        const afterScheme = shell.getAttribute('data-mn-scheme');
        const afterIcon = btn.innerHTML;
        return { beforeScheme, afterScheme, iconChanged: beforeIcon !== afterIcon };
      });
      assert(stageFlip !== null, 'Missing .doc-stage-shell or [data-doc-stage-scheme] on buttons page');
      assert(
        stageFlip.afterScheme === 'dark' && stageFlip.iconChanged,
        `Stage scheme toggle failed: ${JSON.stringify(stageFlip)}`,
      );

      // 14.4b the backdrop tray repaints every showcase, never the guide, and Reset puts the usual one back
      const backdrop = await page.evaluate(() => {
        const frames = Array.from(document.querySelectorAll<HTMLElement>('.doc-showcase-frame'));
        const paint = () => frames.map((frame) => getComputedStyle(frame.querySelector('.doc-stage-shell')!).backgroundImage);
        const click = (selector: string) => document.querySelector<HTMLElement>(selector)?.click();
        frames[0]!.querySelector<HTMLElement>('[data-doc-backdrop-toggle]')!.click();
        frames[1]!.querySelector<HTMLElement>('[data-doc-backdrop-toggle]')!.click();
        const trays = document.querySelectorAll('.doc-backdrop-tray').length;
        const rootTone = getComputedStyle(document.documentElement).getPropertyValue('--doc-tone');
        const before = paint();
        click('[data-backdrop-pick="aurora"]');
        const painted = paint();
        const pressed = document.querySelector('[data-backdrop-pick="aurora"]')?.getAttribute('aria-pressed');
        const saved = Object.values({ ...localStorage }).some((value) => String(value).includes('"aurora"'));
        const guideSame = getComputedStyle(document.documentElement).getPropertyValue('--doc-tone') === rootTone;
        click('[data-backdrop-reset]');
        const after = paint();
        frames[1]!.querySelector<HTMLElement>('[data-doc-backdrop-toggle]')!.click();
        return {
          trays,
          all: painted.length > 1 && painted.every((image) => image.includes('gradient')),
          pressed,
          saved,
          guideSame,
          reset: after.join() === before.join(),
          closed: !document.querySelector('.doc-backdrop-tray'),
        };
      });
      assert(
        backdrop.trays === 1 && backdrop.all && backdrop.pressed === 'true' && backdrop.saved && backdrop.guideSame && backdrop.reset && backdrop.closed,
        `Showcase backdrop tray failed: ${JSON.stringify(backdrop)}`,
      );

      // 14.5 dialogs Overview shows >= 1 visible dialog preview in hero AND >= 1 in showcases without clicking
      await gotoRoute(page, baseUrl, '#/componentes/dialogs');
      const dlgPreviews = await page.evaluate(() => {
        const isVisible = (el: Element) => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return r.width > 40 && r.height > 12 && cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity) > 0;
        };
        const isVisibleDialogSurface = (el: Element) => {
          const surface = el.parentElement ?? el;
          const sr = surface.getBoundingClientRect();
          return isVisible(el) && sr.width > 120 && sr.height > 60;
        };
        const hero = document.querySelector('[data-doc-hero], .doc-m3-hero');
        const heroCount = hero
          ? Array.from(hero.querySelectorAll('.mn-dialog-title')).filter(isVisibleDialogSurface).length
          : 0;
        const showcaseCount = Array.from(document.querySelectorAll('.doc-demo-card .mn-dialog-title')).filter(isVisibleDialogSurface).length;
        return { heroCount, showcaseCount };
      });
      assert(
        dlgPreviews.heroCount >= 1 && dlgPreviews.showcaseCount >= 1,
        `Dialogs resting previews missing (hero=${dlgPreviews.heroCount}, showcases=${dlgPreviews.showcaseCount})`,
      );

      // 14.6 home and catalog have 0 <input readonly> in text-fields previews
      for (const route of ['#/', '#/componentes'] as const) {
        await gotoRoute(page, baseUrl, route);
        const readonlyCount = await page.evaluate(() => {
          const containers = Array.from(
            document.querySelectorAll('a[href="#/componentes/text-fields"], [data-doc-comp-card][href="#/componentes/text-fields"]'),
          );
          let count = 0;
          for (const c of containers) {
            count += c.querySelectorAll('input[readonly]').length;
          }
          return count;
        });
        assert(readonlyCount === 0, `${route}: found ${readonlyCount} <input readonly> inside text-fields preview(s)`);
      }

      // 14.7 home #doc-rail-motion toggles data-mn-reduced-motion="true" on <html> and back off
      await gotoRoute(page, baseUrl, '#/');
      const motionBtn = page.locator('#doc-rail-motion');
      assert((await motionBtn.count()) === 1, '#doc-rail-motion button not found on home');
      await motionBtn.click();
      await page.waitForTimeout(80);
      const attrOn = await page.evaluate(() => document.documentElement.getAttribute('data-mn-reduced-motion'));
      assert(attrOn === 'true', `Expected data-mn-reduced-motion="true" after clicking #doc-rail-motion, got "${attrOn}"`);
      await motionBtn.click();
      await page.waitForTimeout(80);
      const attrOff = await page.evaluate(() => document.documentElement.getAttribute('data-mn-reduced-motion'));
      assert(attrOff === null, `Expected data-mn-reduced-motion removed on second click, got "${attrOff}"`);
    });
  });

  // 15. The scenes play on their own while nobody uses them, and stop for the mouse, a finger or the pause button
  await runCheck('Check 15: Live scenes play alone and stop for mouse, touch and reduced motion', async () => {
    const playing = (page: Page) => page.evaluate(() => document.querySelector('.of-cover')?.getAttribute('aria-busy') === 'true');
    const untilPlaying = (page: Page, on: boolean, timeout = 9000) =>
      page.waitForFunction((want) => (document.querySelector('.of-cover')?.getAttribute('aria-busy') === 'true') === want, on, { timeout });
    const picked = (page: Page) => page.evaluate(() => document.querySelector('.of-cover [role="tab"][aria-selected="true"]')?.textContent?.trim() ?? '');
    const stayStill = async (page: Page, ms: number, why: string) => {
      for (let t = 0; t < ms; t += 250) {
        await page.waitForTimeout(250);
        assert(!(await playing(page)), `${why}: it started again after ${t + 250} ms`);
      }
    };

    await withPage(1280, 900, async (page) => {
      await gotoRoute(page, baseUrl, '#/componentes/tabs');
      const first = await picked(page);
      await untilPlaying(page, true);
      await page.waitForFunction(() => document.querySelector('.of-cover .of-touch[data-of-touch="down"]') !== null, undefined, { timeout: 3000 });
      await page.waitForFunction((was) => document.querySelector('.of-cover [role="tab"][aria-selected="true"]')?.textContent?.trim() !== was, first, { timeout: 3000 });
      const still = await page.evaluate(() => ({ y: scrollY, focus: document.activeElement === document.body, hash: location.hash }));
      assert(still.y === 0 && still.focus && still.hash === '#/componentes/tabs', `Playing moved the page or the focus: ${JSON.stringify(still)}`);
      await untilPlaying(page, false);
      assert((await picked(page)) === first, `The round did not end on "${first}" but on "${await picked(page)}"`);

      const box = await page.locator('.of-cover').boundingBox();
      assert(box, 'No cover');
      await untilPlaying(page, true);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await untilPlaying(page, false, 600);
      await stayStill(page, 3000, 'Mouse over the scene');
      await page.mouse.move(box.x - 40, box.y + box.height / 2);
      await untilPlaying(page, true, 4000);

      await page.locator('.doc-stage-tools [data-of-motion]').click();
      await untilPlaying(page, false, 600);
      await page.mouse.move(2, 2);
      await gotoRoute(page, baseUrl, '#/componentes/switch');
      await stayStill(page, 2500, 'Paused with the button');
    });

    // In a guide several scenes play at once, and the mouse only stops the one under it
    await withPage(1440, 1200, async (page) => {
      await gotoRoute(page, baseUrl, '#/componentes/sliders/guia');
      const middle = await page.evaluate(() => {
        const stage = document.querySelector<HTMLElement>('[data-figure="1161"] > .of-stage')!;
        stage.dataset.qa = '';
        stage.scrollIntoView({ block: 'center', behavior: 'instant' });
        const box = stage.getBoundingClientRect();
        return { x: box.x + box.width / 2, y: box.y + box.height / 2, scroll: scrollY };
      });
      await page.waitForFunction(() => document.querySelectorAll('.of-stage[aria-busy]').length >= 3, undefined, { timeout: 8000 });
      await page.waitForSelector('[data-qa][aria-busy]', { timeout: 8000 });
      await page.mouse.move(middle.x, middle.y);
      await page.waitForSelector('[data-qa]:not([aria-busy])', { timeout: 600 });
      let others = 0;
      for (let i = 0; i < 12; i++) {
        await page.waitForTimeout(250);
        const now = await page.evaluate(() => ({ under: document.querySelector('[data-qa]')!.hasAttribute('aria-busy'), others: document.querySelectorAll('.of-stage[aria-busy]').length }));
        assert(!now.under, 'The scene under the mouse started again');
        others = Math.max(others, now.others);
      }
      assert(others >= 2, `Only ${others} of the other scenes kept playing`);
      const end = await page.evaluate(() => ({ scroll: scrollY, focus: document.activeElement === document.body }));
      assert(end.scroll === middle.scroll && end.focus, `Playing moved the page or the focus: ${JSON.stringify(end)}`);
    });

    // Only what has something to show moves, and what does not go back by itself fades to its start
    const fading = withPage(1280, 1000, async (page) => {
      await gotoRoute(page, baseUrl, '#/componentes/snackbar/guia');
      const show = (id: number) => page.evaluate((n) => document.querySelector(`[data-figure="${n}"]`)!.scrollIntoView({ block: 'center', behavior: 'instant' }), id);
      await show(1215);
      await page.waitForSelector('[data-figure="1215"] .mn-snackbar[hidden]', { state: 'attached', timeout: 8000 });
      await page.waitForSelector('[data-figure="1215"] > .of-ghost', { timeout: 4000 });
      assert(await page.evaluate(() => document.querySelector<HTMLElement>('[data-figure="1215"] > .of-ghost')!.inert), 'The picture that fades can be used');
      await page.waitForSelector('[data-figure="1215"] > .of-ghost', { state: 'detached', timeout: 2000 });
      assert(await page.locator('[data-figure="1215"] .mn-snackbar').isVisible(), 'The scene did not go back to its start');
      await show(1217);
      for (let i = 0; i < 12; i++) {
        await page.waitForTimeout(250);
        assert(await page.evaluate(() => !document.querySelector('[data-figure="1217"] > .of-stage')!.hasAttribute('aria-busy')), 'A scene with nothing to press started to play');
      }
    });

    // A sheet changes height over the page, which does not move
    const sheet = withPage(1280, 1000, async (page) => {
      await gotoRoute(page, baseUrl, '#/componentes/sheets/guia');
      await page.evaluate(() => document.querySelector('[data-figure="1096"]')!.scrollIntoView({ block: 'center', behavior: 'instant' }));
      await page.waitForSelector('[data-figure="1096"] > .of-stage[aria-busy]', { timeout: 8000 });
      const seen = await page.evaluate(async () => {
        const stage = document.querySelector<HTMLElement>('[data-figure="1096"] > .of-stage')!;
        const sheet = stage.querySelector<HTMLElement>('.of-sheet')!;
        const behind = stage.querySelector<HTMLElement>('.of-dock')!.previousElementSibling!;
        const heights: number[] = [];
        const places = new Set<string>();
        while (stage.hasAttribute('aria-busy')) {
          const { top, height } = behind.getBoundingClientRect();
          places.add(`${Math.round(top)} ${Math.round(height)}`);
          heights.push(sheet.offsetHeight);
          await new Promise((next) => requestAnimationFrame(next));
        }
        return { by: Math.max(...heights) - Math.min(...heights), places: [...places] };
      });
      assert(seen.by > 100, `The sheet only moved ${seen.by} px`);
      assert(seen.places.length === 1, `The page moved with the sheet: ${seen.places.join(' | ')}`);
    });
    await Promise.all([fading, sheet]);

    const touch = await activeBrowser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    try {
      const page = await touch.newPage();
      await gotoRoute(page, baseUrl, '#/componentes/tabs');
      await page.locator('.of-cover').scrollIntoViewIfNeeded();
      await untilPlaying(page, true);
      const tab = await page.locator('.of-cover [role="tab"]').nth(1).boundingBox();
      assert(tab, 'No tab');
      await page.touchscreen.tap(tab.x + tab.width / 2, tab.y + tab.height / 2);
      await untilPlaying(page, false, 600);
      const mine = await picked(page);
      await stayStill(page, 3500, 'Touching the scene');
      assert((await picked(page)) === mine, 'It undid what the finger had picked');
      await untilPlaying(page, true, 6000);
    } finally {
      await touch.close();
    }

    const calm = await activeBrowser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' });
    try {
      const page = await calm.newPage();
      await gotoRoute(page, baseUrl, '#/componentes/tabs');
      await stayStill(page, 2500, 'Reduced motion');
      await page.locator('.doc-stage-tools [data-of-motion]').click();
      await page.mouse.move(2, 2);
      await untilPlaying(page, true, 4000);
    } finally {
      await calm.close();
    }
  });

  // 16. Scenes stay whole at rest and once used, and never keep the scroll of the page
  await runCheck('Check 16: Scenes stay whole after a press and let the page scroll', async () => {
    const GUIDES = ['buttons', 'button-groups', 'cards', 'chips', 'dialogs', 'lists', 'menus', 'sheets', 'snackbar', 'split-buttons', 'date-time-pickers', 'navigation-drawer'] as const;
    for (const width of [1440, 390] as const) {
      const context = await activeBrowser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
      try {
        const page = await context.newPage();
        for (const slug of GUIDES) {
          await gotoRoute(page, baseUrl, `#/componentes/${slug}/guia`);
          await page.evaluate(() => document.fonts.ready.then(() => undefined));
          await page.waitForTimeout(120);
          const cut = await page.evaluate(() => {
            const out: string[] = [];
            const name = (el: Element) => `${el.closest<HTMLElement>('.of-fig')?.dataset.figure} "${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 24)}"`;
            for (const button of document.querySelectorAll<HTMLElement>('.of-stage :is(button, .mn-chip)')) {
              const box = button.getBoundingClientRect();
              if (!box.width || button.closest('.of-reset') || getComputedStyle(button).position === 'absolute') continue;
              const card = button.closest('.mn-card')?.getBoundingClientRect();
              if (card && (box.right > card.right + 2 || box.bottom > card.bottom + 2)) out.push(`${name(button)} leaves its card`);
            }
            for (const el of document.querySelectorAll<HTMLElement>('.of-stage *')) {
              const spare = el.scrollHeight - el.clientHeight;
              if (spare > 0 && spare < 12 && /auto|scroll/.test(getComputedStyle(el).overflowY) && el.checkVisibility() && !el.matches('textarea')) out.push(`${name(el)} scrolls ${spare}px for nothing`);
            }
            return out;
          });
          assert(cut.length === 0, `${slug} at ${width}: ${cut.slice(0, 4).join('; ')}`);
        }

        // The player: both states of its main button leave the round ones whole
        await gotoRoute(page, baseUrl, '#/componentes/buttons/guia');
        const player = page.locator('.of-fig[data-figure="145"] .of-stage');
        await player.scrollIntoViewIfNeeded();
        const row = () =>
          player.evaluate((stage) => {
            const screen = stage.querySelector('.of-screen')!.getBoundingClientRect();
            const main = [...stage.querySelectorAll<HTMLElement>('button')].find((el) => /Pausar|Reproducir/.test(el.textContent ?? ''))!;
            const boxes = [...main.parentElement!.children].map((el) => el.getBoundingClientRect());
            return { inside: boxes.every((box) => box.left >= screen.left && box.right <= screen.right), text: main.textContent!.trim(), fits: main.scrollWidth <= main.clientWidth + 1 };
          });
        const before = await row();
        await player.evaluate((stage) => [...stage.querySelectorAll<HTMLElement>('button')].find((el) => /Pausar|Reproducir/.test(el.textContent ?? ''))!.click());
        await page.waitForTimeout(250);
        const after = await row();
        assert(before.inside && before.fits && after.inside && after.fits, `Player cut at ${width}: ${JSON.stringify({ before, after })}`);
      } finally {
        await context.close();
      }
    }

    // The wheel over dialogs, sheets, menus and drawers drawn in the page moves the page
    await withPage(1440, 900, async (page) => {
      for (const slug of ['dialogs', 'sheets', 'menus', 'navigation-drawer'] as const) {
        await gotoRoute(page, baseUrl, `#/componentes/${slug}/guia`);
        const spots = await page.evaluate(() => document.querySelectorAll('.of-stage').length);
        for (let i = 0; i < Math.min(spots, 8); i++) {
          const at = await page.evaluate((n) => {
            const stage = document.querySelectorAll<HTMLElement>('.of-stage')[n]!;
            stage.scrollIntoView({ block: 'center', behavior: 'instant' });
            const box = stage.getBoundingClientRect();
            return { x: box.x + box.width / 2, y: box.y + box.height / 2, scroll: scrollY, skip: [...stage.querySelectorAll('*')].some((el) => el.scrollHeight - el.clientHeight > 12 && /auto|scroll/.test(getComputedStyle(el).overflowY)) };
          }, i);
          // Its own list is longer than the screen: that one does scroll
          if (at.skip) continue;
          await page.mouse.move(at.x, at.y);
          await page.mouse.wheel(0, 240);
          await page.waitForFunction((y) => Math.abs(scrollY - y) > 20, at.scroll, { timeout: 1000 }).catch(() => {
            throw new Error(`${slug}: the wheel gets stuck over scene ${i}`);
          });
        }
      }
    });
  });

  /* ------------------------------------------------------------------------
   * Check 17 — Each page has its own address
   * ------------------------------------------------------------------------ */
  await runCheck('Check 17: Pages with their own address draw once and keep their place in both languages', async () => {
    await withPage(1280, 800, async (page) => {
      const missing: string[] = [];
      page.on('response', (response) => {
        if (response.status() >= 400) missing.push(new URL(response.url()).pathname);
      });
      const title = () => page.evaluate(() => (document.querySelector('#doc-view h1')?.textContent ?? '').trim());
      const countDraws = () =>
        page.evaluate(() => {
          const w = window as unknown as { __draws: number };
          w.__draws = 0;
          new MutationObserver((records) => {
            w.__draws += records.filter((r) => [...r.addedNodes].some((n) => n instanceof Element && (n.matches('h1') || n.querySelector('h1')))).length;
          }).observe(document.querySelector('#doc-view')!, { childList: true });
        });
      const draws = () => page.evaluate(() => (window as unknown as { __draws: number }).__draws);
      const go = async (step: () => Promise<unknown>, expected: string) => {
        await step();
        await page.waitForFunction((text) => document.querySelector('#doc-view h1')?.textContent?.trim() === text, expected, { timeout: 4000 }).catch(async () => {
          throw new Error(`Expected the page "${expected}" and got "${await title()}"`);
        });
        await page.waitForTimeout(250);
      };

      for (const { path, es, en } of [
        { path: 'componentes/buttons/', es: 'Botones', en: 'Buttons' },
        { path: 'componentes/otp-input/', es: 'Código de verificación', en: 'Verification code' },
      ]) {
        await page.goto(`${baseUrl}/${path}?lang=es`, { waitUntil: 'networkidle' });
        assert((await title()) === es, `${path} opens "${await title()}" instead of "${es}"`);

        await countDraws();
        await go(() => page.locator('#doc-rail-lang').click(), en);
        assert((await draws()) === 1, `${path} draws ${await draws()} times when the language changes`);
        assert(new URL(page.url()).pathname === `/${path}`, `The language changes the address to ${page.url()}`);
        const broken = await page.evaluate(() => [...document.querySelectorAll<HTMLImageElement>('#doc-view img')].filter((img) => img.complete && !img.naturalWidth).map((img) => img.src));
        assert(broken.length === 0, `${path} has images that do not load: ${broken.slice(0, 3).join(', ')}`);
      }

      await page.goto(`${baseUrl}/componentes/buttons/?lang=es`, { waitUntil: 'networkidle' });
      await countDraws();
      await go(() => page.evaluate(() => (location.hash = '#/componentes/dialogs')), 'Diálogos');
      assert((await draws()) === 1, `A link draws the page ${await draws()} times`);
      await go(() => page.goBack(), 'Botones');
      assert((await draws()) === 2, `Going back draws the page ${(await draws()) - 1} times`);
      assert(missing.length === 0, `Files that are not there: ${[...new Set(missing)].slice(0, 5).join(', ')}`);
    });
  });

  /* ------------------------------------------------------------------------
   * Check 18 — Select, verification code, command palette and data table
   * ------------------------------------------------------------------------ */
  await runCheck('Check 18: Select, verification code, command palette and data table work in their pages', async () => {
    await withPage(1280, 900, async (page) => {
      const says = async (selector: string, text: string) => {
        await page.waitForFunction(({ s, t }) => document.querySelector(s)?.textContent?.trim() === t, { s: selector, t: text }, { timeout: 3000 }).catch(async () => {
          throw new Error(`${selector} should say "${text}" and says "${(await page.locator(selector).textContent())?.trim()}"`);
        });
      };

      await gotoRoute(page, baseUrl, '?lang=es#/componentes/select');
      const trigger = page.locator('#cmp-sel-ship [role="combobox"]');
      await trigger.click();
      await page.locator('#cmp-sel-ship [role="option"][data-mn-value="fast"]').click();
      const picked = (await page.locator('#cmp-sel-total').textContent()) ?? '';
      await trigger.focus();
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Home');
      await page.keyboard.press('Enter');
      await says('#cmp-sel-total', '28 €');
      assert(picked.trim() === '32 €', `The total after choosing the fast one is "${picked}"`);

      await gotoRoute(page, baseUrl, '?lang=es#/componentes/otp-input');
      await page.locator('#cmp-otp-use input').first().click();
      await page.keyboard.type('123');
      await says('#cmp-otp-use-out', 'Faltan 3 cifras');
      await page.keyboard.type('456');
      await says('#cmp-otp-use-out', 'Correcto');

      await gotoRoute(page, baseUrl, '?lang=es#/componentes/command-palette');
      const opener = page.locator('#cmd-uso [data-cmd-open]').first();
      await opener.click();
      await page.waitForSelector('dialog.mn-command-palette-dialog[open]');
      await page.keyboard.type('jardin');
      await page.keyboard.press('Enter');
      await says('#cmp-cmd-out', 'Has elegido «Ideas para el jardín»');
      assert((await page.locator('dialog.mn-command-palette-dialog[open]').count()) === 0, 'The palette stays open after choosing');
      assert(await opener.evaluate((el) => el === document.activeElement), 'The focus does not go back to the button of the palette');

      await gotoRoute(page, baseUrl, '?lang=es#/componentes/data-table');
      const table = page.locator('#cmp-tbl-data');
      const rows = () => table.locator('tbody tr:visible').count();
      assert((await rows()) === 4, `The first page has ${await rows()} rows instead of 4`);
      await table.getByRole('searchbox').fill('gra');
      const found = await table.locator('tbody tr:visible').allTextContents();
      assert(found.length > 0 && found.every((row) => row.includes('Granada')), `The filter "gra" leaves: ${found.join(' | ')}`);
    });
  });

  if (globalPageErrors.length > 0) {
    console.error(`[qa-docs-e2e] Total uncaught pageerrors: ${globalPageErrors.length}`);
  }
} finally {
  if (browser) await browser.close();
  server.stop(true);
}

const passed = results.filter((r) => r.ok).length;
const total = results.length;
console.log(`\n[qa-docs-e2e] Summary: ${passed}/${total} passed`);
process.exit(total > 0 && passed === total ? 0 : 1);
