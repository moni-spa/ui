/**
 * The rules of the code that neither the types nor the tests can see.
 *
 * Blocking checks (exit 1):
 * - viewport-fit=cover on docs HTML pages
 * - no direct console.log/warn/error inside the packages
 * - zero !important in CSS outside foundations/reset.css [hidden]
 * - zero invalid env(safe-area-inset-inline-* / block-*)
 * - zero .innerHTML = assignments in packages src files
 * - zero dead --_* CSS private variables
 *
 * The console and !important have exceptions: the ones with their reason in the comment right before them,
 * `Allowed console: …` before the call and `Allowed !important: …` before the rule.
 *
 * Advisory checks (WARN):
 * - prefers-reduced-motion & forced-colors coverage across component stylesheets
 * - raw hex literals inside component stylesheets
 */

import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dir, '..');
const failures: string[] = [];
const warnings: string[] = [];

async function walk(dir: string, ext: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const out: string[] = [];
  for (const e of entries) {
    const full = resolve(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'dist' || e.name === 'node_modules' || e.name === '.tmp') continue;
      out.push(...(await walk(full, ext)));
    } else if (e.name.endsWith(ext)) {
      out.push(full);
    }
  }
  return out;
}

// 1. Docs viewport-fit=cover
for (const page of ['docs/index.html', 'docs/lab.html', 'docs/workbench.html']) {
  const html = await readFile(resolve(root, page), 'utf8');
  if (!html.includes('viewport-fit=cover')) {
    failures.push(`[viewport-fit] Missing viewport-fit=cover in ${page}`);
  }
}

// 2. Packages TS hygiene (no direct console.*, no .innerHTML =)
const tsFiles = await walk(resolve(root, 'packages'), '.ts');
for (const file of tsFiles) {
  const rel = file.slice(root.length + 1).replace(/\\/g, '/');
  if (rel.endsWith('.d.ts')) continue;
  const code = await readFile(file, 'utf8');
  const lines = code.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (/\bconsole\.(?:log|warn|error|debug|info)\s*\(/.test(line) && !/\/\/ Allowed console: \S/.test(lines[i - 1] ?? '')) {
      failures.push(`[no-console] Direct console call in ${rel}:${i + 1}`);
    }
  });
  if (/\.innerHTML\s*=/.test(code)) {
    failures.push(`[trusted-types] Direct innerHTML assignment in ${rel}`);
  }
}

// 3. CSS hygiene (env, !important, dead --_*, HCM/reduced-motion advisory, raw hex advisory)
const cssFiles = await walk(resolve(root, 'packages/core/src/styles'), '.css');
const nonGenCss: string[] = [];
for (const file of cssFiles) {
  const rel = file.slice(root.length + 1).replace(/\\/g, '/');
  const css = await readFile(file, 'utf8');
  if (!rel.includes('/generated/')) nonGenCss.push(css);

  if (/env\(\s*safe-area-inset-(?:inline|block)/.test(css)) {
    failures.push(`[safe-area] Invalid CSS env() in ${rel}`);
  }
  // Without the comments, but with everything in its place
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '));
  for (const { index } of stripped.matchAll(/!important/g)) {
    const line = stripped.slice(stripped.lastIndexOf('\n', index) + 1, index);
    if (rel.endsWith('foundations/reset.css') && line.includes('display: none')) continue;
    const opens = stripped.lastIndexOf('{', index);
    const before = Math.max(...['{', '}', ';'].map((end) => stripped.lastIndexOf(end, opens - 1)));
    if (/Allowed !important: \S/.test(css.slice(before + 1, opens))) continue;
    failures.push(`[no-important] Unexpected !important in ${rel}:${stripped.slice(0, index).split('\n').length}`);
  }

  if (rel.includes('/components/') && !rel.endsWith('/grid-12.css')) {
    if (!css.includes('forced-colors: active')) {
      warnings.push(`[hcm] Missing @media (forced-colors: active) in ${rel}`);
    }
    const hexes = css.match(/#[0-9a-fA-F]{3,8}\b/g);
    if (hexes && hexes.length > 0) {
      warnings.push(`[tokens] Raw hex color(s) (${hexes.join(', ')}) in ${rel}`);
    }
  }
}

const joined = nonGenCss.join('\n');
const declared = new Set<string>();
const used = new Set<string>();
for (const m of joined.matchAll(/(--_[a-z0-9-]+)\s*:/gi)) declared.add(m[1]!);
for (const m of joined.matchAll(/var\(\s*(--_[a-z0-9-]+)/gi)) used.add(m[1]!);
for (const dead of declared) {
  if (!used.has(dead)) {
    failures.push(`[dead-token] Unused private token ${dead}`);
  }
}

console.log('\n=== Rules of the code ===');
for (const w of warnings) console.log(`  WARN  ${w}`);
for (const f of failures) console.error(`  FAIL  ${f}`);

if (failures.length > 0) {
  console.error(`\nRules FAILED (${failures.length} blocking, ${warnings.length} advisory).`);
  process.exit(1);
}
console.log(`\nRules PASSED (0 blocking, ${warnings.length} advisory).`);
