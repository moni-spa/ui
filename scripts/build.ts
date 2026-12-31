/**
 * High-speed Bun + Lightning CSS build pipeline with first-class Configurable Prefix support.
 *
 * Usage:
 *   bun run build                    # builds default `mn` prefix
 *   bun run build -- --prefix=acme   # rewrites all CSS classes, vars, layers, attrs & keyframes to `acme`!
 */

import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { bundleAsync, transform } from 'lightningcss';
import { assertValidPrefix, DEFAULT_PREFIX, transformCssPrefix } from '../packages/core/src/prefix.ts';
import { ELEMENT_KEYS } from '../packages/elements/src/index.ts';
import { pascalCase } from './element-specs.ts';
import { generateMetadata } from './generate-metadata.ts';
import { writeApi } from './package-modules.ts';
import { measureSizes } from './sizes.ts';

function parseArgs(): { prefix: string; outDir?: string } {
  let prefix = DEFAULT_PREFIX;
  let outDir: string | undefined;
  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i]!;
    if (arg.startsWith('--prefix=')) {
      prefix = assertValidPrefix(arg.slice('--prefix='.length));
    } else if (arg === '--prefix' && process.argv[i + 1]) {
      prefix = assertValidPrefix(process.argv[++i]!);
    } else if (arg.startsWith('--out=')) {
      outDir = arg.slice('--out='.length);
    }
  }
  return { prefix, outDir };
}

const { prefix, outDir } = parseArgs();
const root = resolve(import.meta.dir, '..');
const coreSrc = resolve(root, 'packages/core/src');
const coreDist = outDir ? resolve(root, outDir, 'core') : resolve(root, 'packages/core/dist');
const themeDist = outDir ? resolve(root, outDir, 'theme') : resolve(root, 'packages/theme/dist');
const elementsDist = outDir ? resolve(root, outDir, 'elements') : resolve(root, 'packages/elements/dist');

const started = performance.now();

async function compileCssEntry(entryFile: string, destFile: string, minify: boolean): Promise<Uint8Array> {
  const bundled = await bundleAsync({
    filename: entryFile,
    minify: false,
    drafts: { customMedia: true },
  });

  let cssText = new TextDecoder().decode(bundled.code);
  if (prefix !== DEFAULT_PREFIX) {
    cssText = transformCssPrefix(cssText, prefix, DEFAULT_PREFIX);
  }

  let finalBytes: Uint8Array;
  if (minify) {
    const minified = transform({
      filename: destFile,
      code: Buffer.from(cssText),
      minify: true,
    });
    finalBytes = minified.code;
  } else {
    finalBytes = Buffer.from(cssText);
  }

  await mkdir(resolve(destFile, '..'), { recursive: true });
  await writeFile(destFile, finalBytes);
  return finalBytes;
}

function formatSize(bytes: Uint8Array): string {
  const raw = (bytes.byteLength / 1024).toFixed(2);
  const gz = (gzipSync(bytes, { level: 9 }).byteLength / 1024).toFixed(2);
  const br = (brotliCompressSync(bytes).byteLength / 1024).toFixed(2);
  return `${raw} KB raw | ${gz} KB gz | ${br} KB br`;
}

// 1. Clean output directories
await rm(coreDist, { recursive: true, force: true });
await rm(themeDist, { recursive: true, force: true });
await rm(elementsDist, { recursive: true, force: true });

/** What only the TypeScript compiler writes. React is not bundled: each file keeps its `'use client'`. */
const FRAMEWORKS = ['react', 'vue', 'icons', 'cli'];
if (!outDir) for (const pkg of FRAMEWORKS) await rm(resolve(root, 'packages', pkg, 'dist'), { recursive: true, force: true });

/**
 * Type declarations of each package, and everything of the ones for frameworks (default build only). They run
 * beside the rest, one after another: each one reads the types of the ones before, and the compiler needs a lot
 * of memory.
 */
async function emitTypes(): Promise<boolean> {
  for (const pkg of ['core', 'theme', 'elements', ...FRAMEWORKS]) {
    const project = `packages/${pkg}/tsconfig${pkg === 'core' ? '' : '.build'}.json`;
    const run = Bun.spawn(['bunx', 'tsc', '-p', project], { cwd: root, stdout: 'inherit', stderr: 'inherit' });
    if ((await run.exited) === 0) continue;
    console.error(`tsc failed for ${project}`);
    return false;
  }
  return true;
}
const types = outDir ? true : emitTypes();

// 2. Compile CSS entries via Lightning CSS
const stylesSrc = resolve(coreSrc, 'styles');
const stylesDist = resolve(coreDist, 'styles');
/** The main stylesheet has the name of the library, or that of the prefix of whoever builds their own. */
const mainSheet = prefix === DEFAULT_PREFIX ? 'moni-ui' : prefix;

const fullCss = await compileCssEntry(resolve(stylesSrc, 'moni-ui.css'), resolve(stylesDist, `${mainSheet}.css`), false);
const fullMinCss = await compileCssEntry(resolve(stylesSrc, 'moni-ui.css'), resolve(stylesDist, `${mainSheet}.min.css`), true);
// Emit optional @scope (.<prefix>-scope) isolated stylesheet for micro-frontends / legacy coexistence
// Hoist @property and @keyframes outside @scope (spec requirement) and map :root/body to :scope.
function buildScopedCss(css: string, scopeClass: string): string {
  const hoisted: string[] = [];
  let out = '';
  let i = 0;
  const len = css.length;
  while (i < len) {
    const atProp = css.startsWith('@property', i);
    const atKf = css.startsWith('@keyframes', i);
    if (atProp || atKf) {
      const start = i;
      let brace = css.indexOf('{', i);
      if (brace === -1) break;
      let depth = 0;
      i = brace;
      while (i < len) {
        const ch = css[i++];
        if (ch === '{') depth++;
        else if (ch === '}') {
          depth--;
          if (depth === 0) break;
        }
      }
      hoisted.push(css.slice(start, i));
      continue;
    }
    out += css[i++];
  }
  const scopedBody = out
    .replace(/:root\b/g, ':scope')
    .replace(/(^|[}\s,])body(?=\s*[{,:])/gm, '$1:scope');
  return `${hoisted.join('\n')}\n@scope (.${scopeClass}) {\n${scopedBody}\n}\n`;
}

const scopedRaw = buildScopedCss(new TextDecoder().decode(fullCss), `${prefix}-scope`);
const scopedMin = transform({
  filename: resolve(stylesDist, `${mainSheet}.scoped.min.css`),
  code: Buffer.from(scopedRaw),
  minify: true,
});
await writeFile(resolve(stylesDist, `${mainSheet}.scoped.min.css`), scopedMin.code);
const baseMinCss = await compileCssEntry(resolve(stylesSrc, 'base.css'), resolve(stylesDist, 'base.min.css'), true);
await compileCssEntry(resolve(stylesSrc, 'base.css'), resolve(stylesDist, 'base.css'), false);
const tokensMinCss = await compileCssEntry(
  resolve(stylesSrc, 'tokens.css'),
  resolve(stylesDist, 'tokens.min.css'),
  true,
);
const shapesMinCss = await compileCssEntry(
  resolve(stylesSrc, 'generated/shapes.css'),
  resolve(stylesDist, 'shapes.min.css'),
  true,
);

// Since TypeScript 6, what is imported only for what it does needs its types too
await writeFile(resolve(coreDist, 'styles.d.ts'), 'export {};\n');

// Tailwind v4 bridge (prefix-rewritten, preserve @theme inline verbatim)
const tailwindRaw = await readFile(resolve(stylesSrc, 'foundations/tailwind.css'), 'utf8');
const tailwindOut = prefix === DEFAULT_PREFIX ? tailwindRaw : transformCssPrefix(tailwindRaw, prefix);
await writeFile(resolve(stylesDist, 'tailwind.css'), tailwindOut, 'utf8');

// Individual modular component stylesheets
const compFiles = (await readdir(resolve(stylesSrc, 'components'))).filter((f) => f.endsWith('.css'));
await Promise.all(
  compFiles.flatMap((file) => {
    const name = basename(file, '.css');
    const source = resolve(stylesSrc, 'components', file);
    return [
      compileCssEntry(source, resolve(stylesDist, 'components', `${name}.css`), false),
      compileCssEntry(source, resolve(stylesDist, 'components', `${name}.min.css`), true),
    ];
  }),
);

// The nine palettes, each in its own file
const themeFiles = (await readdir(resolve(stylesSrc, 'generated/themes'))).filter((f) => f.endsWith('.css'));
await Promise.all(
  themeFiles.flatMap((file) => {
    const name = basename(file, '.css');
    const source = resolve(stylesSrc, 'generated/themes', file);
    return [
      compileCssEntry(source, resolve(stylesDist, 'themes', `${name}.css`), false),
      compileCssEntry(source, resolve(stylesDist, 'themes', `${name}.min.css`), true),
    ];
  }),
);

// Machine-readable Token Catalogue (prefix-adapted)
const catRaw = JSON.parse(await readFile(resolve(coreSrc, 'tokens/catalogue.json'), 'utf8')) as {
  prefix: string;
  colorRoles: string[];
  [key: string]: unknown;
};
catRaw.prefix = prefix;
catRaw.colorRoles = catRaw.colorRoles.map((r) => r.replace(/^--mn-/, `--${prefix}-`));
await mkdir(resolve(coreDist, 'tokens'), { recursive: true });
await writeFile(resolve(coreDist, 'tokens/catalogue.json'), JSON.stringify(catRaw, null, 2) + '\n', 'utf8');

// 3. Bundle TypeScript packages via Bun.build
// With `modulePreload`, a piece asks for all its files at once. Only for what a page loads as it is: a bundler gives
// other names to those files, and they would not be found
async function buildJs(entrypoints: string[], srcRoot: string, outdir: string, external: string[] = [], modulePreload = false) {
  const res = await Bun.build({
    entrypoints,
    root: srcRoot,
    outdir,
    target: 'browser',
    format: 'esm',
    splitting: true,
    modulePreload,
    minify: true,
    sourcemap: 'linked',
    external,
    define: {
      __MONI_DEFAULT_PREFIX__: JSON.stringify(prefix),
    },
  });
  if (!res.success) {
    for (const log of res.logs) console.error(log);
    process.exit(1);
  }
  return res;
}

await buildJs(
  ['index.ts', 'autoload.ts', 'internal.ts'].map((file) => resolve(coreSrc, file)),
  coreSrc,
  coreDist,
);

// The color engine goes inside: as published, its files import each other without `.js`, and Node refuses them
await buildJs(
  [resolve(root, 'packages/theme/src/index.ts')],
  resolve(root, 'packages/theme/src'),
  themeDist,
  ['@moni-labs/ui'],
);

// Each element is an entry of its own, so an app only carries the ones it imports
const elementsSrc = resolve(root, 'packages/elements/src');
await buildJs(
  [
    resolve(elementsSrc, 'index.ts'),
    resolve(elementsSrc, 'register.ts'),
    resolve(elementsSrc, 'autoload.ts'),
    resolve(elementsSrc, 'frameworks/index.ts'),
    ...ELEMENT_KEYS.map((key) => resolve(elementsSrc, `elements/${key}.ts`)),
  ],
  elementsSrc,
  elementsDist,
  ['@moni-labs/ui', '@moni-labs/ui/internal'],
);

// Pages without a bundler: one file for the classes and the tags, which downloads the rest as they appear
await buildJs([resolve(elementsSrc, 'cdn/autoload.ts')], resolve(elementsSrc, 'cdn'), resolve(elementsDist, 'cdn'), [], true);

// `import '@moni-labs/ui-elements/register/switch'` registers one tag, and gives it its types
await mkdir(resolve(elementsDist, 'register'), { recursive: true });
for (const key of ELEMENT_KEYS) {
  const define = `define${pascalCase(key)}`;
  await writeFile(resolve(elementsDist, `register/${key}.js`), `import { ${define} } from '../elements/${key}.js';\n\n${define}();\n`);
  await writeFile(resolve(elementsDist, `register/${key}.d.ts`), `import '../elements/${key}.js';\n`);
}

// 4. Build self-contained minimalist Docs SPA bundle into docs/assets/
if (!outDir && prefix === DEFAULT_PREFIX) {
  await writeFile(resolve(root, 'docs/src/docs/sizes.json'), JSON.stringify(await measureSizes(root), null, 2) + '\n', 'utf8');
  await writeApi(root);
  // Apart, so that the docs, which are drawn from here on, read what it has just written
  if ((await Bun.spawn(['bun', 'run', resolve(root, 'scripts/css-names.ts')], { stdout: 'ignore' }).exited) !== 0) process.exit(1);
  const docsAssets = resolve(root, 'docs/assets');
  await rm(docsAssets, { recursive: true, force: true });
  await mkdir(docsAssets, { recursive: true });
  await writeFile(resolve(docsAssets, 'moni-ui.min.css'), fullMinCss);
  const optInDocsCss = ['utilities.min.css', 'media.min.css', 'grid-12.min.css'];
  for (const name of optInDocsCss) {
    const src = resolve(stylesDist, 'components', name);
    await writeFile(resolve(docsAssets, name), await readFile(src));
  }
  const workspacePlugin = {
    name: 'workspace-src',
    setup(build: import('bun').PluginBuilder) {
      build.onResolve({ filter: /^@moni-labs\/ui(\/.*)?$/ }, (args) => {
        return { path: resolve(coreSrc, `${args.path.slice('@moni-labs/ui/'.length) || 'index'}.ts`) };
      });
      build.onResolve({ filter: /^@moni-labs\/ui-elements$/ }, () => ({
        path: resolve(root, 'packages/elements/src/index.ts'),
      }));
      build.onResolve({ filter: /^@moni-labs\/ui-theme$/ }, () => ({
        path: resolve(root, 'packages/theme/src/index.ts'),
      }));
    },
  };
  const pages = {
    docs: 'app.ts',
    workbench: 'workbench/app.ts',
    lab: 'lab/app.ts',
    capture: 'capture/capture.ts',
    'demo-standalone': 'demo-standalone.ts',
  };
  await Promise.all(
    Object.entries(pages).map(async ([name, entry]) => {
      const result = await Bun.build({
        entrypoints: [resolve(root, 'docs/src', entry)],
        outdir: docsAssets,
        naming: `${name}.[ext]`,
        target: 'browser',
        format: 'esm',
        minify: true,
        plugins: [workspacePlugin],
      });
      if (!result.success) {
        for (const log of result.logs) console.error(log);
        process.exit(1);
      }
    }),
  );
  // A page of HTML for each address, and its text beside it
  const { generateDocsPages } = await import('./generate-docs-pages.ts');
  await generateDocsPages(root);
  const { writeDocsText } = await import('./docs-text.ts');
  await writeDocsText(resolve(root, 'docs'), { site: true });
}

// 5. The docs as text, inside the package. The pages show the weights and the names that have just been written
const { writeDocsText } = await import('./docs-text.ts');
await writeDocsText(resolve(coreDist, 'docs'), { prefix });
// What the editors read of each name
await generateMetadata({ prefix, coreDist, elementsDist });

// 6. The type declarations, which started at the beginning
if ((await types) === false) process.exit(1);

const elapsed = (performance.now() - started).toFixed(0);
console.log(`\nBuilt Material Design 3 Expressive (prefix="${prefix}") in ${elapsed}ms:`);
console.log(`  CSS full (min):   ${formatSize(fullMinCss)}`);
console.log(`  CSS base (min):   ${formatSize(baseMinCss)}`);
console.log(`  CSS tokens (min): ${formatSize(tokensMinCss)}`);
console.log(`  CSS shapes (min): ${formatSize(shapesMinCss)}`);
console.log(`  CSS full (raw):   ${formatSize(fullCss)}`);
