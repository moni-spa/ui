import { describe, expect, test } from 'bun:test';
import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dir, '..');
const stylesRoot = resolve(root, 'packages/core/src/styles');

async function collectCssFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const out: string[] = [];
  for (const e of entries) {
    const full = resolve(dir, e.name);
    if (e.isDirectory()) {
      out.push(...(await collectCssFiles(full)));
    } else if (e.name.endsWith('.css')) {
      out.push(full);
    }
  }
  return out;
}

describe('CSS Hygiene & Token Integrity', () => {
  test('never uses non-standard env(safe-area-inset-inline-*) or env(safe-area-inset-block-*)', async () => {
    const files = await collectCssFiles(stylesRoot);
    for (const file of files) {
      const css = await readFile(file, 'utf8');
      expect(css).not.toMatch(/env\(\s*safe-area-inset-(?:inline|block)/);
    }
  });

  test('a transition names no logical shorthand: Safari only moves `padding`, or each of its sides', async () => {
    const named: string[] = [];
    for (const file of await collectCssFiles(stylesRoot)) {
      const css = await readFile(file, 'utf8');
      for (const [, value] of css.matchAll(/\btransition(?:-property)?\s*:([^;}]*)/g)) {
        for (const [name] of value!.matchAll(/\b(?:padding|margin|inset)-(?:inline|block)(?=[\s,]|$)/g)) named.push(`${file.slice(stylesRoot.length + 1)}: ${name}`);
      }
    }
    expect(named).toEqual([]);
  });

  test('what moves a variable of its own moves its corners and its size with variables too, or Safari skips to their end', async () => {
    const named: string[] = [];
    for (const file of await collectCssFiles(stylesRoot)) {
      const css = await readFile(file, 'utf8');
      for (const [, value] of css.matchAll(/\btransition\s*:([^;}]*)/g)) {
        const names = value!.split(/,(?![^(]*\))/).map((part) => part.trim().split(/\s/)[0]!);
        if (!names.some((name) => name.startsWith('--') || name.startsWith('var(--_ripple-time'))) continue;
        const measures = names.filter((name) => /^(?:border-(?!color)|padding|margin|inset|top|right|bottom|left|(?:min-|max-)?(?:width|height|inline-size|block-size)$)/.test(name));
        for (const name of measures) named.push(`${file.slice(stylesRoot.length + 1)}: ${name}`);
      }
    }
    expect(named).toEqual([]);
  });

  test('no ::before or ::after inside :is(), :where(), :not() or :has(): browsers leave it out without a word', async () => {
    for (const file of await collectCssFiles(stylesRoot)) {
      expect(await readFile(file, 'utf8')).not.toMatch(/:(?:is|where|not|has)\([^)]*::(?:before|after)/);
    }
  });

  test('nothing is !important but [hidden] and the shape a dialog has while it leaves its button', async () => {
    const files = await collectCssFiles(stylesRoot);
    const violations: string[] = [];
    for (const file of files) {
      const rel = file.slice(root.length + 1).replace(/\\/g, '/');
      const rawCss = await readFile(file, 'utf8');
      const css = rawCss.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ''));
      const lines = css.split(/\r?\n/);
      let selector = '';
      lines.forEach((line, i) => {
        if (line.trimEnd().endsWith('{')) selector = line.trim();
        if (line.includes('!important')) {
          const isAllowedHidden = rel.endsWith('foundations/reset.css') && line.includes('display: none');
          // It lasts what the movement does, and the page may have given the dialog its own colors
          const isMorph = selector.startsWith('[data-mn-morph]');
          if (!isAllowedHidden && !isMorph) {
            violations.push(`${rel}:${i + 1}: ${line.trim()}`);
          }
        }
      });
    }
    expect(violations).toEqual([]);
  });

  test('detects dead private tokens (--_*) declared without any var(--_*) reference', async () => {
    const files = (await collectCssFiles(stylesRoot)).filter((f) => !f.includes('generated'));
    const allCss = (await Promise.all(files.map((f) => readFile(f, 'utf8')))).join('\n');
    const declared = new Set<string>();
    const used = new Set<string>();

    for (const m of allCss.matchAll(/(--_[a-z0-9-]+)\s*:/gi)) {
      declared.add(m[1]!);
    }
    for (const m of allCss.matchAll(/var\(\s*(--_[a-z0-9-]+)/gi)) {
      used.add(m[1]!);
    }

    const dead = [...declared].filter((t) => !used.has(t));
    expect(dead).toEqual([]);
  });

  test('no innerHTML assignments in packages/*/src/', async () => {
    const pkgRoot = resolve(root, 'packages');
    async function walkTs(dir: string): Promise<string[]> {
      const entries = await readdir(dir, { withFileTypes: true });
      const res: string[] = [];
      for (const e of entries) {
        const full = resolve(dir, e.name);
        if (e.isDirectory()) {
          if (e.name === 'dist' || e.name === 'node_modules') continue;
          res.push(...(await walkTs(full)));
        } else if (e.name.endsWith('.ts')) {
          res.push(full);
        }
      }
      return res;
    }
    const tsFiles = await walkTs(pkgRoot);
    const offenders: string[] = [];
    for (const f of tsFiles) {
      const code = await readFile(f, 'utf8');
      if (/\.innerHTML\s*=/.test(code)) {
        offenders.push(f.slice(root.length + 1));
      }
    }
    expect(offenders).toEqual([]);
  });

  test('never pairs inset-inline-start: 50% with physical translate: -50% (breaks RTL)', async () => {
    const files = await collectCssFiles(stylesRoot);
    const violations: string[] = [];
    for (const file of files) {
      const rel = file.slice(root.length + 1).replace(/\\/g, '/');
      const css = (await readFile(file, 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '');
      for (const block of css.matchAll(/([^{}]+)\{([^{}]+)\}/g)) {
        const decls = block[2]!;
        if (/inset-inline-(?:start|end)\s*:\s*50%/.test(decls) && /translate\s*:\s*-50%/.test(decls)) {
          violations.push(`${rel}: ${block[1]!.trim()}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });

  test('docs HTML pages declare viewport-fit=cover for notched displays', async () => {
    for (const page of [
      'docs/index.html',
      'docs/lab.html',
      'docs/workbench.html',
      'docs/capture.html',
      'docs/demo-inbox.html',
      'docs/demo-settings.html',
      'docs/demo-player.html',
    ]) {
      const html = await readFile(resolve(root, page), 'utf8');
      expect(html).toContain('viewport-fit=cover');
    }
  });
});
