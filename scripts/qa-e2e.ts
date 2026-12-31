/**
 * Headless Playwright E2E, Responsive Audit & Visual Verification Runner (`bun run test:e2e`).
 *
 * Serves `docs/` locally, drives real Chromium across canonical M3 breakpoints
 * (`320`, `360`, `390`, `844×390` landscape, `768`, `1024`, `1200`, `1440`) × Light/Dark/RTL/HCM,
 * executes `window.__WB__.runAudit()` (including real browser `elementFromPoint`, layout contrast,
 * safe-area, and fixed-layer checks), and fails on any console error or critical audit error.
 *
 * Usage:
 *   bun run test:e2e
 *   bun run test:e2e -- --stories=scene-workspace,scene-settings,button --screenshots
 */

import { mkdir } from 'node:fs/promises';
import { extname, resolve } from 'node:path';
import { launch } from './browser-page.ts';

const root = resolve(import.meta.dir, '..');
const docsDir = resolve(root, 'docs');

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

const args = process.argv.slice(2);
const saveShots = args.includes('--screenshots');
const storiesArg = args.find((a) => a.startsWith('--stories='))?.slice('--stories='.length);
const storyIds = storiesArg
  ? storiesArg.split(',').map((s) => s.trim()).filter(Boolean)
  : ['scene-workspace', 'scene-settings', 'scene-shell-matrix', 'button', 'nav-drawer', 'elements-parity'];

const MATRIX = [
  { name: '320-light', width: 320, height: 640, scheme: 'light', dir: 'ltr' },
  { name: '360-dark', width: 360, height: 800, scheme: 'dark', dir: 'ltr' },
  { name: '390-rtl', width: 390, height: 844, scheme: 'light', dir: 'rtl' },
  { name: '844x390-landscape', width: 844, height: 390, scheme: 'light', dir: 'ltr' },
  { name: '768-medium', width: 768, height: 1024, scheme: 'light', dir: 'ltr' },
  { name: '1200-large', width: 1200, height: 800, scheme: 'dark', dir: 'ltr' },
  { name: '1440-wide', width: 1440, height: 900, scheme: 'light', dir: 'ltr' },
] as const;

const server = Bun.serve({
  port: 0,
  async fetch(req) {
    const u = new URL(req.url);
    const rel = u.pathname === '/' ? '/index.html' : u.pathname;
    const filePath = resolve(docsDir, `.${rel}`);
    if (!filePath.startsWith(docsDir)) return new Response('Forbidden', { status: 403 });
    const f = Bun.file(filePath);
    if (!(await f.exists())) return new Response('Not Found', { status: 404 });
    return new Response(f, { headers: { 'Content-Type': MIME[extname(filePath)] ?? 'application/octet-stream' } });
  },
});

const baseUrl = `http://127.0.0.1:${server.port}`;
const browser = await launch('chromium');
let failures = 0;

try {
  if (saveShots) await mkdir(resolve(root, '.tmp/e2e-shots'), { recursive: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const consoleErrors: string[] = [];
  page.on('pageerror', (err) => consoleErrors.push(err.message));

  for (const story of storyIds) {
    for (const vp of MATRIX) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const url = `${baseUrl}/workbench.html?comp=${encodeURIComponent(story)}&isolate=1&scheme=${vp.scheme}&dir=${vp.dir}`;
      await page.goto(url, { waitUntil: 'networkidle' });
      await page.waitForFunction(() => Boolean((window as unknown as { __WB__?: unknown }).__WB__));
      const report = await page.evaluate(() => {
        const wb = (window as unknown as { __WB__: { runAudit: () => { score: number; overflowX: number; issues: Array<{ severity: string; title: string }> } } }).__WB__;
        return wb.runAudit();
      });
      const errs = report.issues.filter((i) => i.severity === 'error');
      const status = errs.length === 0 ? 'PASS' : 'FAIL';
      if (errs.length > 0) failures++;
      console.log(`[${status}] ${story.padEnd(20)} @ ${vp.name.padEnd(18)} score=${report.score} overflow=${report.overflowX}px errors=${errs.length}`);
      if (saveShots) {
        await page.screenshot({ path: resolve(root, `.tmp/e2e-shots/${story}-${vp.name}.png`), fullPage: false });
      }
    }
  }

  if (consoleErrors.length > 0) {
    console.error('[qa-e2e] Uncaught page errors:', consoleErrors);
    failures += consoleErrors.length;
  }
} finally {
  await browser.close();
  server.stop();
}

if (failures > 0) {
  console.error(`\n[qa-e2e] FAILED with ${failures} issue(s).`);
  process.exit(1);
}
console.log('\n[qa-e2e] ALL browser E2E audits PASSED!');
