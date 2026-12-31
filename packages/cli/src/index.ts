/**
 * @moni-labs/ui-cli — Starts a project, adds components to it as code of its own, makes its theme and checks that nothing is
 * missing.
 */
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { assertValidPrefix, getPrefix, transformCssPrefix, transformHtmlPrefix } from '@moni-labs/ui';
import { generateThemeCss, generateThemeTokens, type ThemeContrast, type ThemeVariant } from '@moni-labs/ui-theme';
import { RECIPE_MAP, RECIPES, type TargetFramework } from './recipes.ts';

const FRAMEWORKS: readonly string[] = ['next', 'react', 'vue', 'html'];
const CONTRASTS: readonly string[] = ['standard', 'medium', 'high'];
/** Where the stylesheet of the project is imported. */
const ENTRIES: Readonly<Record<TargetFramework, string>> = {
  next: 'the layout of the app',
  react: 'the first file of the app',
  vue: 'the first file of the app',
  html: 'your script, or in your own stylesheet',
};
/** The ones that take no value: what follows them is a name. */
const SWITCHES: readonly string[] = ['all', 'list', 'overwrite', 'help'];

export type PackageManager = 'bun' | 'pnpm' | 'yarn' | 'npm';

export interface MoniConfig {
  prefix: string;
  framework: TargetFramework;
  componentsDir: string;
  stylesEntry: string;
  theme?: {
    seed: string;
    variant: ThemeVariant;
    contrast: ThemeContrast | number;
  };
}

export interface ProjectInfo {
  framework: TargetFramework;
  packageManager: PackageManager;
  hasSrcDir: boolean;
  dependencies: Record<string, string>;
}

export interface CliResult {
  exitCode: number;
  stdout: string[];
  stderr: string[];
}

export async function detectProject(cwd: string): Promise<ProjectInfo> {
  let dependencies: Record<string, string> = {};
  const pkgPath = join(cwd, 'package.json');
  if (existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(await readFile(pkgPath, 'utf8')) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      dependencies = { ...pkg.devDependencies, ...pkg.dependencies };
    } catch {
      // ignore malformed package.json
    }
  }

  let framework: TargetFramework = 'html';
  if ('next' in dependencies) framework = 'next';
  else if ('vue' in dependencies || 'nuxt' in dependencies) framework = 'vue';
  else if ('react' in dependencies) framework = 'react';

  let packageManager: PackageManager = 'npm';
  if (existsSync(join(cwd, 'bun.lock')) || existsSync(join(cwd, 'bun.lockb'))) packageManager = 'bun';
  else if (existsSync(join(cwd, 'pnpm-lock.yaml'))) packageManager = 'pnpm';
  else if (existsSync(join(cwd, 'yarn.lock'))) packageManager = 'yarn';

  return {
    framework,
    packageManager,
    hasSrcDir: existsSync(join(cwd, 'src')),
    dependencies,
  };
}

export function packagesForFramework(framework: TargetFramework, withTheme: boolean): string[] {
  const pkgs = ['@moni-labs/ui'];
  if (framework === 'react' || framework === 'next') pkgs.push('@moni-labs/ui-react');
  else pkgs.push(framework === 'vue' ? '@moni-labs/ui-vue' : '@moni-labs/ui-elements');
  if (withTheme) pkgs.push('@moni-labs/ui-theme');
  return pkgs;
}

export function installCommand(pm: PackageManager, packages: readonly string[]): string {
  const list = packages.join(' ');
  if (pm === 'bun') return `bun add ${list}`;
  if (pm === 'pnpm') return `pnpm add ${list}`;
  if (pm === 'yarn') return `yarn add ${list}`;
  return `npm install ${list}`;
}

function parseFlags(args: readonly string[]): { positionals: string[]; flags: Record<string, string | boolean> } {
  const positionals: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (!arg.startsWith('--')) {
      positionals.push(arg);
      continue;
    }
    const eq = arg.indexOf('=');
    if (eq !== -1) {
      flags[arg.slice(2, eq)] = arg.slice(eq + 1);
    } else {
      const key = arg.slice(2);
      const next = args[i + 1];
      if (next && !next.startsWith('--') && !SWITCHES.includes(key)) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    }
  }
  return { positionals, flags };
}

function strFlag(flags: Record<string, string | boolean>, key: string): string | undefined {
  const v = flags[key];
  return typeof v === 'string' ? v : undefined;
}

/** A mistake in what was typed: `runCli` shows its message, without the trace. */
class UsageError extends Error {}

const failed = (message: string): CliResult => ({ exitCode: 1, stdout: [], stderr: [message] });

function frameworkFrom(name: string): TargetFramework {
  if (!FRAMEWORKS.includes(name)) throw new UsageError(`Unsupported framework "${name}". Choose one of: ${FRAMEWORKS.join(', ')}.`);
  return name as TargetFramework;
}

function prefixFrom(prefix: string): string {
  try {
    return assertValidPrefix(prefix);
  } catch (err) {
    throw new UsageError((err as Error).message);
  }
}

function themeFrom(flags: Record<string, string | boolean>, seed: string): NonNullable<MoniConfig['theme']> {
  const level = strFlag(flags, 'contrast') ?? 'standard';
  const number = Number(level);
  if (!CONTRASTS.includes(level) && !(number >= 0 && number <= 1)) {
    throw new UsageError(`Unknown contrast "${level}". Choose one of: ${CONTRASTS.join(', ')}; or a number from 0 to 1.`);
  }
  const theme = {
    seed,
    variant: (strFlag(flags, 'variant') ?? 'expressive') as ThemeVariant,
    contrast: CONTRASTS.includes(level) ? (level as ThemeContrast) : number,
  };
  try {
    generateThemeTokens(theme); // it explains what is wrong with the color or the variant
  } catch (err) {
    throw new UsageError((err as Error).message);
  }
  return theme;
}

/** First line of the stylesheet of a project. */
const WRITTEN = '/* Written by @moni-labs/ui-cli, and written again by "moni-ui styles": keep your own CSS in another file. */';

const STYLES = '@moni-labs/ui/styles';

/** The styles of the library: the ones that the project has installed or, before that, the ones that came with this tool. */
async function readStyles(cwd: string): Promise<string> {
  for (const from of [join(resolve(cwd), 'package.json'), import.meta.url]) {
    try {
      return await readFile(createRequire(from).resolve(STYLES), 'utf8');
    } catch {
      // They are not there
    }
  }
  throw new UsageError(`${STYLES} was not found. Install the packages of the project and try again.`);
}

/**
 * The stylesheet of a project. With the usual prefix it only imports the one of the library; with another one, it has
 * all of its rules with that prefix.
 */
async function stylesheet(cwd: string, { prefix, theme }: MoniConfig): Promise<string> {
  const rules = [prefix === 'mn' ? `@import '${STYLES}';` : transformCssPrefix(await readStyles(cwd), prefix)];
  if (theme) rules.push('', generateThemeCss({ ...theme, prefix }));
  return `${[WRITTEN, ...rules].join('\n')}\n`;
}

async function readConfig(cwd: string): Promise<MoniConfig | null> {
  const path = join(cwd, 'moni-ui.json');
  if (!existsSync(path)) return null;
  try {
    return JSON.parse(await readFile(path, 'utf8')) as MoniConfig;
  } catch {
    return null;
  }
}

export async function runInit(cwd: string, flags: Record<string, string | boolean>): Promise<CliResult> {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const project = await detectProject(cwd);

  const framework = frameworkFrom(strFlag(flags, 'framework') ?? project.framework);
  const prefix = prefixFrom(strFlag(flags, 'prefix') ?? getPrefix());
  const seed = strFlag(flags, 'seed');
  const theme = seed === undefined ? undefined : themeFrom(flags, seed);

  const baseDir = project.hasSrcDir ? 'src' : framework === 'next' ? 'app' : '.';
  const componentsDir = strFlag(flags, 'dir') ?? join(baseDir, 'components', 'ui').replaceAll('\\', '/');
  const stylesEntry = join(baseDir, 'moni-ui.css').replaceAll('\\', '/');

  const config: MoniConfig = {
    prefix,
    framework,
    componentsDir,
    stylesEntry,
    ...(theme ? { theme } : {}),
  };

  // Whoever runs it twice may have written in these files since the first time
  const write = async (path: string, text: string, what: string) => {
    if (existsSync(resolve(cwd, path)) && !flags.overwrite) {
      stdout.push(`Skipped ${path} (already exists; pass --overwrite to replace)`);
      return;
    }
    await mkdir(dirname(resolve(cwd, path)), { recursive: true });
    await writeFile(resolve(cwd, path), text, 'utf8');
    stdout.push(`Created ${path}${what}`);
  };
  await write('moni-ui.json', JSON.stringify(config, null, 2) + '\n', ` (framework: ${framework}, prefix: ${prefix})`);
  await write(stylesEntry, await stylesheet(cwd, config), '');

  const steps = [
    `Install the packages: ${installCommand(project.packageManager, packagesForFramework(framework, Boolean(theme)))}`,
    `Import ${stylesEntry} in ${ENTRIES[framework]}`,
  ];
  if (framework === 'html') steps.push("Import '@moni-labs/ui/autoload' and '@moni-labs/ui-elements/autoload' there too: they start each component");
  if (prefix !== 'mn') {
    steps.push(`Call configureMoni({ prefix: '${prefix}' }) before anything else of the library`);
    steps.push('Run "moni-ui styles" when you update the library: it writes the styles again with your prefix');
  }
  steps.push('Add a component to start from: moni-ui add button');
  stdout.push('', 'Next steps:', ...steps.map((step, i) => `  ${i + 1}. ${step}`));
  return { exitCode: 0, stdout, stderr };
}

/** Writes the stylesheet of the project again, with the versions that it has now and the theme and prefix of `moni-ui.json`. */
export async function runStyles(cwd: string, flags: Record<string, string | boolean>): Promise<CliResult> {
  const config = await readConfig(cwd);
  if (!config) throw new UsageError('There is no moni-ui.json here. Run "moni-ui init" first.');
  prefixFrom(config.prefix);
  const path = resolve(cwd, config.stylesEntry);
  const isOwn = existsSync(path) && !(await readFile(path, 'utf8')).startsWith(WRITTEN);
  if (isOwn && !flags.overwrite) throw new UsageError(`${config.stylesEntry} has changes of yours. Move them to another file, or pass --overwrite to lose them.`);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, await stylesheet(cwd, config), 'utf8');
  return { exitCode: 0, stdout: [`Wrote ${config.stylesEntry} (prefix: ${config.prefix})`], stderr: [] };
}

export async function runAdd(
  cwd: string,
  names: readonly string[],
  flags: Record<string, string | boolean>,
): Promise<CliResult> {
  const stdout: string[] = [];
  const stderr: string[] = [];

  if (flags.list) {
    stdout.push('Available components:');
    for (const r of RECIPES) stdout.push(`  ${r.id.padEnd(18)} ${r.description}`);
    return { exitCode: 0, stdout, stderr };
  }

  const wanted = flags.all ? RECIPES.map((r) => r.id) : [...names];
  if (wanted.length === 0) {
    stderr.push('Specify one or more component names, --all, or --list.');
    return { exitCode: 1, stdout, stderr };
  }

  const unknown = wanted.filter((id) => !RECIPE_MAP.has(id));
  if (unknown.length > 0) {
    stderr.push(`Unknown component(s): ${unknown.join(', ')}. Run "moni-ui add --list" to see available recipes.`);
    return { exitCode: 1, stdout, stderr };
  }

  const config = await readConfig(cwd);
  const project = await detectProject(cwd);
  const framework = frameworkFrom(strFlag(flags, 'framework') ?? config?.framework ?? project.framework);
  const prefix = prefixFrom(strFlag(flags, 'prefix') ?? config?.prefix ?? getPrefix());
  const dir = strFlag(flags, 'dir') ?? config?.componentsDir ?? (project.hasSrcDir ? 'src/components/ui' : 'components/ui');
  const overwrite = Boolean(flags.overwrite);

  const ext = framework === 'vue' ? '.vue' : framework === 'html' ? '.html' : '.tsx';
  const targetDir = resolve(cwd, dir);
  await mkdir(targetDir, { recursive: true });

  for (const id of wanted) {
    const recipe = RECIPE_MAP.get(id)!;
    const file = join(targetDir, `${id}${ext}`);
    if (existsSync(file) && !overwrite) {
      stdout.push(`Skipped ${dir}/${id}${ext} (already exists; pass --overwrite to replace)`);
      continue;
    }
    const source = recipe[framework === 'next' ? 'react' : framework];
    await writeFile(file, transformHtmlPrefix(source, prefix), 'utf8');
    stdout.push(`Added ${dir}/${id}${ext}`);
  }

  return { exitCode: 0, stdout, stderr };
}

export async function runTheme(cwd: string, flags: Record<string, string | boolean>): Promise<CliResult> {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const { seed, variant, contrast } = themeFrom(flags, strFlag(flags, 'seed') ?? '#6750A4');
  const prefix = prefixFrom(strFlag(flags, 'prefix') ?? (await readConfig(cwd))?.prefix ?? getPrefix());
  const css = generateThemeCss({ seed, variant, contrast, prefix });
  const out = strFlag(flags, 'out');
  if (out) {
    const dest = resolve(cwd, out);
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, css + '\n', 'utf8');
    stdout.push(`Wrote theme (${seed}, ${variant}, ${contrast}) to ${out}`);
  } else {
    stdout.push(css);
  }
  return { exitCode: 0, stdout, stderr };
}

async function installedVersion(cwd: string, name: string): Promise<string | undefined> {
  try {
    const path = createRequire(join(resolve(cwd), 'package.json')).resolve(`${name}/package.json`);
    return (JSON.parse(await readFile(path, 'utf8')) as { version?: string }).version;
  } catch {
    return undefined;
  }
}

export async function runDoctor(cwd: string): Promise<CliResult> {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const config = await readConfig(cwd);
  const project = await detectProject(cwd);
  let issues = 0;

  const ok = (msg: string) => stdout.push(`  ok   ${msg}`);
  const warn = (msg: string) => {
    issues++;
    stdout.push(`  warn ${msg}`);
  };

  if (config) ok(`moni-ui.json found (framework: ${config.framework}, prefix: ${config.prefix})`);
  else warn('moni-ui.json missing — run "moni-ui init"');

  const framework = config?.framework ?? project.framework;
  if ('@moni-labs/ui' in project.dependencies) ok('@moni-labs/ui installed');
  else warn('@moni-labs/ui is not listed in package.json');

  if ((framework === 'react' || framework === 'next') && !('@moni-labs/ui-react' in project.dependencies)) {
    warn('@moni-labs/ui-react is recommended for React/Next projects');
  }
  if (framework === 'vue' && !('@moni-labs/ui-vue' in project.dependencies)) {
    warn('@moni-labs/ui-vue is recommended for Vue projects');
  }

  // Two versions together carry the library twice
  const versions = new Map<string, string[]>();
  for (const name of Object.keys(project.dependencies).filter((name) => /^@moni-labs\/ui(-|$)/.test(name))) {
    const version = await installedVersion(cwd, name);
    if (version) versions.set(version, [...(versions.get(version) ?? []), name]);
  }
  if (versions.size === 1) ok(`every package is on version ${[...versions.keys()][0]}`);
  if (versions.size > 1) {
    warn(`the packages are on different versions: ${[...versions].map(([version, names]) => `${names.join(', ')} ${version}`).join('; ')}`);
  }

  if (config && existsSync(resolve(cwd, config.stylesEntry))) {
    const css = await readFile(resolve(cwd, config.stylesEntry), 'utf8');
    if (config.prefix === 'mn' || css.includes(`.${config.prefix}-button`)) ok(`${config.stylesEntry} has the styles`);
    else warn(`${config.stylesEntry} has no styles with the prefix "${config.prefix}" — run "moni-ui styles"`);
  } else if (config) {
    warn(`${config.stylesEntry} is missing — run "moni-ui styles"`);
  }

  if (framework === 'vue') {
    const viteCfg = ['vite.config.ts', 'vite.config.js', 'vite.config.mts'].find((f) => existsSync(join(cwd, f)));
    if (viteCfg && !(await readFile(join(cwd, viteCfg), 'utf8')).includes('isCustomElement')) {
      const prefix = config?.prefix ?? 'mn';
      stdout.push(`  note if you write <${prefix}-…> tags in your templates, add compilerOptions.isCustomElement = (tag) => tag.startsWith('${prefix}-') to ${viteCfg}`);
    }
  }

  stdout.push(issues === 0 ? 'All checks passed.' : `${issues} issue(s) found.`);
  return { exitCode: issues === 0 ? 0 : 1, stdout, stderr };
}

export async function runCli(argv: readonly string[], cwd = process.cwd()): Promise<CliResult> {
  const [command, ...rest] = argv;
  const { positionals, flags } = parseFlags(rest);

  if (!command || command === 'help' || command === '--help' || command === '-h' || flags.help) {
    return {
      exitCode: 0,
      stdout: [
        'Moni UI — Material Design 3 Expressive in your project',
        '',
        '  moni-ui init     Writes moni-ui.json and the stylesheet of the project',
        '                   --framework=next|react|vue|html  --seed=#006874  --variant=expressive  --contrast=standard|medium|high|0.3',
        '                   --prefix=mn  --dir=src/components/ui  --overwrite',
        '  moni-ui add      Adds components to the project, as code of its own: moni-ui add button dialog',
        '                   --all  --list  --framework=…  --dir=…  --overwrite',
        '  moni-ui theme    Prints the colors that come out of one, or writes them: moni-ui theme --seed=#006874 --out=src/theme.css',
        '                   --variant=expressive  --contrast=standard|medium|high|0.3',
        '  moni-ui styles   Writes the stylesheet again, after a change in moni-ui.json or in the version of the library',
        '  moni-ui doctor   Checks that nothing is missing',
      ],
      stderr: [],
    };
  }

  try {
    if (command === 'init') return await runInit(cwd, flags);
    if (command === 'add') return await runAdd(cwd, positionals, flags);
    if (command === 'theme') return await runTheme(cwd, flags);
    if (command === 'styles') return await runStyles(cwd, flags);
    if (command === 'doctor') return await runDoctor(cwd);
  } catch (err) {
    if (err instanceof UsageError) return failed(err.message);
    throw err;
  }
  return failed(`Unknown command "${command}". Run "moni-ui --help" for usage.`);
}

export { RECIPES, type ComponentRecipe, type TargetFramework } from './recipes.ts';
