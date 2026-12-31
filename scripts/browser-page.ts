/**
 * Small pages for the checks in real browsers. They load the built packages with an import map, as a page
 * without a bundler does, so what is checked is what gets published.
 */
import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import * as playwright from 'playwright';

const root = resolve(import.meta.dir, '..');

export type BrowserName = 'chromium' | 'firefox' | 'webkit';

const IMPORTS = {
  '@moni-labs/ui': '/packages/core/dist/index.js',
  '@moni-labs/ui/internal': '/packages/core/dist/internal.js',
  '@moni-labs/ui/': '/packages/core/dist/',
  '@moni-labs/ui-elements': '/packages/elements/dist/index.js',
  '@moni-labs/ui-elements/register/': '/packages/elements/dist/register/',
  '@moni-labs/ui-theme': '/packages/theme/dist/index.js',
};

export interface PageOptions {
  /** Module that runs in the page. By default it registers every element and enhances the rest. */
  script?: string;
  lang?: string;
  /** The `Content-Security-Policy` of the page. Its own scripts pass with the nonce `page`. */
  policy?: string;
}

const START = `
import * as moni from '@moni-labs/ui';
import { defineElements } from '@moni-labs/ui-elements';
defineElements();
moni.enhanceAll(document.body);
Object.assign(window, { moni });`;

/** Code that uses React or Vue, with everything it imports, as a script of a page. The packages go in from their sources. */
export async function bundle(code: string): Promise<string> {
  const entry = resolve(root, 'tests/browser-page.tsx');
  const { outputs } = await Bun.build({
    entrypoints: [entry],
    files: { [entry]: code },
    target: 'browser',
    define: { 'process.env.NODE_ENV': '"production"' },
  });
  return (await outputs[0]!.text()).replaceAll('</script', '<\\/script');
}

function documentOf(body: string, { script = START, lang = 'en', policy }: PageOptions): string {
  return `<!doctype html>
<html lang="${lang}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Moni UI check</title>
    <link rel="icon" href="data:," />
    <link rel="stylesheet" href="/packages/core/dist/styles/moni-ui.min.css" />
    <script type="importmap" nonce="page">${JSON.stringify({ imports: IMPORTS })}</script>
  </head>
  <body${policy ? '' : ' style="padding: 24px"'}>
    <main>${body}</main>
    <script type="module" nonce="page">${script}
document.documentElement.dataset.ready = '';</script>
  </body>
</html>`;
}

/**
 * While working, a build of its own is much faster: `bun run build -- --out=.tmp/build` and then the checks
 * with `MONI_BUILD=.tmp/build`.
 */
const built = (pathname: string) => (process.env.MONI_BUILD ? pathname.replace(/^\/packages\/(core|elements|theme)\/dist\//, `/${process.env.MONI_BUILD}/$1/`) : pathname);

/** Serves the packages and the pages made with `page()`. */
export function servePages() {
  const pages = new Map<string, { html: string; policy?: string }>();
  const server = Bun.serve({
    port: 0,
    async fetch(request) {
      const { pathname } = new URL(request.url);
      const page = pages.get(pathname);
      if (page) {
        const headers = new Headers({ 'Content-Type': 'text/html; charset=utf-8' });
        if (page.policy) headers.set('Content-Security-Policy', page.policy);
        return new Response(page.html, { headers });
      }
      const path = resolve(root, `.${built(pathname)}`);
      const file = Bun.file(path);
      const isPublic = ['packages', 'docs', process.env.MONI_BUILD ?? 'packages'].some((dir) => path.startsWith(resolve(root, dir)));
      return isPublic && (await file.exists()) ? new Response(file) : new Response('Not found', { status: 404 });
    },
  });
  const base = `http://127.0.0.1:${server.port}`;
  return {
    base,
    /** Address of a page with this content. */
    page(body: string, options: PageOptions = {}): string {
      const path = `/check-${pages.size + 1}`;
      pages.set(path, { html: documentOf(body, options), policy: options.policy });
      return base + path;
    },
    stop: () => server.stop(true),
  };
}

/** Where the browsers that Playwright downloads may be, by system. */
const DOWNLOADED: Record<BrowserName, string[]> = {
  chromium: [
    'chrome-win64/chrome.exe',
    'chrome-win/chrome.exe',
    'chrome-headless-shell-win64/chrome-headless-shell.exe',
    'chrome-linux64/chrome',
    'chrome-linux/chrome',
    'chrome-headless-shell-linux64/chrome-headless-shell',
    'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing',
    'chrome-mac/Chromium.app/Contents/MacOS/Chromium',
  ],
  firefox: ['firefox/firefox.exe', 'firefox/firefox', 'firefox/Nightly.app/Contents/MacOS/firefox'],
  webkit: ['Playwright.exe', 'pw_run.sh'],
};

const INSTALLED = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
];

function findBrowser(name: BrowserName): string | undefined {
  const home = process.env.HOME ?? '';
  const folder = [
    process.env.PLAYWRIGHT_BROWSERS_PATH ?? '',
    join(process.env.LOCALAPPDATA ?? home, 'ms-playwright'),
    join(home, '.cache/ms-playwright'),
    join(home, 'Library/Caches/ms-playwright'),
  ].find((path) => path && existsSync(path));
  const versions = folder ? readdirSync(folder).filter((version) => version.startsWith(name)).sort().reverse() : [];
  const downloaded = versions.flatMap((version) => DOWNLOADED[name].map((path) => join(folder!, version, path)));
  return [...downloaded, ...(name === 'chromium' ? INSTALLED : [])].find(existsSync);
}

/**
 * Opens a browser: the one of `CHROME_PATH`, the version that this Playwright asks for, another one it has
 * downloaded, or the Chrome or Edge of the computer.
 */
export async function launch(name: BrowserName): Promise<playwright.Browser> {
  if (name === 'chromium' && process.env.CHROME_PATH) return playwright.chromium.launch({ executablePath: process.env.CHROME_PATH });
  try {
    return await playwright[name].launch();
  } catch (error) {
    const executablePath = findBrowser(name);
    if (!executablePath) throw error;
    return playwright[name].launch({ executablePath });
  }
}
