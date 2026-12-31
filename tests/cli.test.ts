import { afterEach, describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runCli } from '../packages/cli/src/index.ts';

const tempDirs: string[] = [];
async function makeTempDir() {
  const dir = await mkdtemp(join(tmpdir(), 'mn-cli-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(async () => {
  for (const dir of tempDirs.splice(0)) {
    await rm(dir, { recursive: true, force: true });
  }
});

describe('@moni-labs/ui-cli', () => {
  test('prints help and lists all recipes', async () => {
    const help = await runCli(['--help']);
    expect(help.exitCode).toBe(0);
    expect(help.stdout.join('\n')).toContain('moni-ui init');

    const list = await runCli(['add', '--list']);
    expect(list.exitCode).toBe(0);
    const out = list.stdout.join('\n');
    expect(out).toContain('data-table');
    expect(out).toContain('command-palette');
    expect(out).toContain('otp-input');
  });

  test('init detects Next.js + Bun, writes moni-ui.json and themed styles, and add scaffolds TSX', async () => {
    const dir = await makeTempDir();
    await writeFile(join(dir, 'package.json'), JSON.stringify({ dependencies: { next: '15.0.0', react: '19.0.0', '@moni-labs/ui': '0.1.0', '@moni-labs/ui-react': '0.1.0' } }));
    await writeFile(join(dir, 'bun.lock'), '');

    const init = await runCli(['init', '--seed=#006874', '--variant=expressive'], dir);
    expect(init.exitCode).toBe(0);
    expect(init.stdout.join('\n')).toContain('bun add @moni-labs/ui @moni-labs/ui-react @moni-labs/ui-theme');

    const cfg = JSON.parse(await readFile(join(dir, 'moni-ui.json'), 'utf8'));
    expect(cfg.framework).toBe('next');
    expect(cfg.theme.seed).toBe('#006874');

    const css = await readFile(join(dir, 'app/moni-ui.css'), 'utf8');
    expect(css).toContain("@import '@moni-labs/ui/styles';");
    expect(css).toContain('--mn-color-primary:');

    const add = await runCli(['add', 'dialog', 'otp-input'], dir);
    expect(add.exitCode).toBe(0);
    expect(existsSync(join(dir, 'app/components/ui/dialog.tsx'))).toBe(true);
    expect(existsSync(join(dir, 'app/components/ui/otp-input.tsx'))).toBe(true);

    const doctor = await runCli(['doctor'], dir);
    expect(doctor.exitCode).toBe(0);
    expect(doctor.stdout.join('\n')).toContain('All checks passed.');
  });

  test('init + add + doctor work for Vue, and doctor says what the tags need in a template', async () => {
    const dir = await makeTempDir();
    await writeFile(join(dir, 'package.json'), JSON.stringify({ dependencies: { vue: '3.5.0', '@moni-labs/ui': '0.1.0', '@moni-labs/ui-vue': '0.1.0' } }));
    await writeFile(join(dir, 'vite.config.ts'), 'export default { plugins: [] }');

    const init = await runCli(['init'], dir);
    expect(init.exitCode).toBe(0);
    expect(init.stdout.join('\n')).toContain('1. Install the packages: npm install @moni-labs/ui @moni-labs/ui-vue');
    expect(init.stdout.join('\n')).toContain('2. Import moni-ui.css in the first file of the app');

    const add = await runCli(['add', 'button', 'tabs'], dir);
    expect(add.exitCode).toBe(0);
    const tabsVue = await readFile(join(dir, 'components/ui/tabs.vue'), 'utf8');
    expect(tabsVue).toContain("from '@moni-labs/ui-vue'");

    // The components of Vue do not need it, so it is not a fault
    const doctor = await runCli(['doctor'], dir);
    expect(doctor.exitCode).toBe(0);
    expect(doctor.stdout.join('\n')).toContain("add compilerOptions.isCustomElement = (tag) => tag.startsWith('mn-') to vite.config.ts");
  });

  test('with another prefix, the stylesheet of the project has every rule with it', async () => {
    const dir = await makeTempDir();
    // The ones of the project go first. A project without them takes the ones that come with the tool
    const install = async (name: string, version: string, files: Record<string, string>) => {
      await mkdir(join(dir, 'node_modules', name), { recursive: true });
      await writeFile(join(dir, 'node_modules', name, 'package.json'), JSON.stringify({ name, version, exports: { './package.json': './package.json', './styles': './styles.css' } }));
      for (const [file, text] of Object.entries(files)) await writeFile(join(dir, 'node_modules', name, file), text);
    };
    await writeFile(join(dir, 'package.json'), JSON.stringify({ dependencies: { react: '19.0.0', '@moni-labs/ui': '1.0.0', '@moni-labs/ui-react': '1.0.0', '@moni-labs/ui-theme': '1.0.0' } }));
    await install('@moni-labs/ui', '1.0.0', { 'styles.css': '.mn-button{color:var(--mn-color-primary)}mn-slider:not(:defined){display:block}' });
    await install('@moni-labs/ui-react', '1.0.0', {});
    await install('@moni-labs/ui-theme', '1.0.0', {});

    const init = await runCli(['init', '--prefix=acme', '--seed=#006874'], dir);
    expect(init.stdout.join('\n')).toContain("Call configureMoni({ prefix: 'acme' }) before anything else of the library");
    const written = await readFile(join(dir, 'moni-ui.css'), 'utf8');
    expect(written).toContain('.acme-button{color:var(--acme-color-primary)}');
    expect(written).toContain('acme-slider:not(:defined){display:block}');
    expect(written).toContain('--acme-color-primary:');
    expect(written).not.toMatch(/(?<![\w-])mn-/);
    expect((await runCli(['doctor'], dir)).stdout.join('\n')).toContain('moni-ui.css has the styles');

    // A new version of the library arrives
    await install('@moni-labs/ui', '1.1.0', { 'styles.css': '.mn-button{color:red}' });
    const doctor = await runCli(['doctor'], dir);
    expect(doctor.exitCode).toBe(1);
    expect(doctor.stdout.join('\n')).toContain('the packages are on different versions: @moni-labs/ui 1.1.0; @moni-labs/ui-react, @moni-labs/ui-theme 1.0.0');
    const styles = await runCli(['styles'], dir);
    expect(styles.stdout).toEqual(['Wrote moni-ui.css (prefix: acme)']);
    expect(await readFile(join(dir, 'moni-ui.css'), 'utf8')).toContain('.acme-button{color:red}');
  });

  test('styles does not lose what somebody wrote in that file', async () => {
    const dir = await makeTempDir();
    expect((await runCli(['styles'], dir)).stderr).toEqual(['There is no moni-ui.json here. Run "moni-ui init" first.']);

    await runCli(['init', '--framework=react'], dir);
    await writeFile(join(dir, 'moni-ui.css'), '/* mine */');
    const refused = await runCli(['styles'], dir);
    expect(refused.exitCode).toBe(1);
    expect(refused.stderr.join('\n')).toContain('moni-ui.css has changes of yours');
    expect(await readFile(join(dir, 'moni-ui.css'), 'utf8')).toBe('/* mine */');

    expect((await runCli(['styles', '--overwrite'], dir)).exitCode).toBe(0);
    expect(await readFile(join(dir, 'moni-ui.css'), 'utf8')).toContain("@import '@moni-labs/ui/styles';");
  });

  test('theme writes the colors with the prefix that it is given', async () => {
    const dir = await makeTempDir();
    const res = await runCli(['theme', '--seed=#984061', '--variant=vibrant', '--prefix=acme', '--out=theme.css'], dir);
    expect(res.exitCode).toBe(0);
    const css = await readFile(join(dir, 'theme.css'), 'utf8');
    expect(css).toContain('--acme-color-primary:');
    expect(css).toContain('light-dark(');
  });

  test('init run again keeps what is written in its files, unless --overwrite is given', async () => {
    const dir = await makeTempDir();
    await writeFile(join(dir, 'package.json'), JSON.stringify({ dependencies: { react: '19.0.0' } }));
    await runCli(['init', '--seed=#006874'], dir);
    await writeFile(join(dir, 'moni-ui.css'), '/* mine */');

    const again = await runCli(['init'], dir);
    expect(again.exitCode).toBe(0);
    expect(again.stdout.join('\n')).toContain('Skipped moni-ui.json (already exists; pass --overwrite to replace)');
    expect(await readFile(join(dir, 'moni-ui.css'), 'utf8')).toBe('/* mine */');
    expect(JSON.parse(await readFile(join(dir, 'moni-ui.json'), 'utf8')).theme.seed).toBe('#006874');

    await runCli(['init', '--overwrite'], dir);
    expect(await readFile(join(dir, 'moni-ui.css'), 'utf8')).toContain("@import '@moni-labs/ui/styles';");
  });

  test('add takes the names wherever the flags go, and writes them with the prefix', async () => {
    const dir = await makeTempDir();
    const add = await runCli(['add', '--overwrite', 'button', '--framework=react', '--prefix=acme'], dir);
    expect(add.exitCode).toBe(0);
    const button = await readFile(join(dir, 'components/ui/button.tsx'), 'utf8');
    expect(button).toContain('className="acme-row acme-gap-2"');

    for (const framework of ['react', 'vue', 'html']) {
      await runCli(['add', '--all', `--framework=${framework}`, '--prefix=acme', `--dir=${framework}`], dir);
      for (const file of await readdir(join(dir, framework))) {
        expect(await readFile(join(dir, framework, file), 'utf8'), file).not.toMatch(/\bmn-/);
      }
    }
  });

  test('says what is wrong instead of writing a file that does not work', async () => {
    const dir = await makeTempDir();
    for (const [args, message] of [
      [['theme', '--contrast=highest'], 'Unknown contrast "highest". Choose one of: standard, medium, high; or a number from 0 to 1.'],
      [['theme', '--seed=teal'], '"teal" is not a hexadecimal color'],
      [['theme', '--variant=loud'], '"loud" is not a variant. Choose one of: expressive, tonal-spot'],
      [['init', '--seed=teal'], '"teal" is not a hexadecimal color'],
      [['add', 'button', '--framework=svelte'], 'Unsupported framework "svelte". Choose one of: next, react, vue, html.'],
      [['add', 'button', '--prefix=9x'], 'Invalid M3E prefix "9x".'],
    ] as const) {
      const result = await runCli(args, dir);
      expect(result.exitCode, args.join(' ')).toBe(1);
      expect(result.stderr.join('\n')).toContain(message);
    }
    expect(await readdir(dir)).toEqual([]);
  });
});
