/**
 * What gets published loads in Node (`bun run check:node`, after `bun run build`). Bun and the bundlers are more
 * lenient than Node: a dependency that only they can read would break the CLI, Next and any page made on a server.
 *
 * - Each file that `exports` names is there.
 * - Each JS module loads with `node`, where there is no page.
 * - No file asks for another one by its name, except in `cdn/`: a bundler renames them.
 * - `moni-ui init` and `moni-ui theme` run with `node`.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const packagesDir = resolve(import.meta.dir, '../packages');
const problems: string[] = [];
const modules: { name: string; url: string }[] = [];

type Target = string | { default?: string; types?: string };

for (const dir of readdirSync(packagesDir)) {
  const manifestPath = join(packagesDir, dir, 'package.json');
  if (!existsSync(manifestPath)) continue;
  const { name, exports = {} } = JSON.parse(readFileSync(manifestPath, 'utf8')) as { name: string; exports?: Record<string, Target> };
  for (const [key, target] of Object.entries(exports)) {
    if (key.includes('*')) continue;
    for (const file of typeof target === 'string' ? [target] : Object.values(target)) {
      if (!existsSync(join(packagesDir, dir, file))) problems.push(`${name} ${key}: ${file} is not there`);
    }
    const file = typeof target === 'string' ? target : target.default;
    if (file?.endsWith('.js')) modules.push({ name: key === '.' ? name : name + key.slice(1), url: pathToFileURL(join(packagesDir, dir, file)).href });
  }
}

for await (const file of new Bun.Glob('*/dist/**/*.js').scan(packagesDir)) {
  if (!/[\\/]cdn[\\/]/.test(file) && readFileSync(join(packagesDir, file), 'utf8').includes('modulepreload')) {
    problems.push(`${file}: preloads files that a bundler will rename`);
  }
}

const node = (args: string[], cwd?: string) => spawnSync('node', args, { cwd, encoding: 'utf8', timeout: 30_000 });
const temp = mkdtempSync(join(tmpdir(), 'mn-node-'));

try {
  const loader = `
    const failed = [];
    for (const { name, url } of ${JSON.stringify(modules)}) {
      try { if (!Object.keys(await import(url)).length && !/register|autoload/.test(name)) failed.push(name + ': exports nothing'); }
      catch (error) { failed.push(name + ': ' + error.message.split('\\n')[0]); }
    }
    console.log(JSON.stringify(failed));`;
  const loaded = node(['--input-type=module', '-e', loader]);
  if (loaded.status !== 0) problems.push(`node: ${loaded.error?.message ?? loaded.stderr.trim()}`);
  else problems.push(...(JSON.parse(loaded.stdout.trim().split('\n').at(-1)!) as string[]));

  const bin = join(packagesDir, 'cli/dist/bin.js');
  writeFileSync(join(temp, 'package.json'), '{"name":"check","dependencies":{"react":"^19.0.0"}}');
  for (const args of [['init', '--seed=#006874'], ['add', 'button'], ['theme', '--seed=#006874']]) {
    const run = node([bin, ...args], temp);
    if (run.status !== 0) problems.push(`moni-ui ${args.join(' ')}: ${(run.stderr || run.stdout).trim().split('\n').slice(0, 3).join(' ')}`);
  }
} finally {
  rmSync(temp, { recursive: true, force: true });
}

for (const problem of problems) console.log(`  FAIL  ${problem}`);
console.log(problems.length ? `\n${problems.length} problem(s) in Node.` : `  PASS  ${modules.length} modules and the CLI load in Node ${node(['--version']).stdout.trim()}`);
process.exit(problems.length ? 1 : 0);
