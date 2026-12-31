import { describe, expect, test } from 'bun:test';
import { readFile, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  assertValidPrefix,
  cls,
  configureMoni,
  cssVar,
  dataAttr,
  DEFAULT_PREFIX,
  getPrefix,
  sel,
  tagName,
  transformCssPrefix,
  transformHtmlPrefix,
} from '../packages/core/src/prefix.ts';

describe('Configurable Prefix System', () => {
  test('validates prefix format strictly', () => {
    expect(assertValidPrefix('mn')).toBe('mn');
    expect(assertValidPrefix('  Acme-UI ')).toBe('acme-ui');
    expect(() => assertValidPrefix('123abc')).toThrow();
    expect(() => assertValidPrefix('bad_prefix')).toThrow();
    expect(() => assertValidPrefix('acme-')).toThrow();
    expect(() => assertValidPrefix('')).toThrow();
  });

  test('runtime helpers react to configureMoni()', () => {
    configureMoni({ prefix: 'acme' });
    expect(getPrefix()).toBe('acme');
    expect(cls('button')).toBe('acme-button');
    expect(sel('button')).toBe('.acme-button');
    expect(cssVar('color-primary')).toBe('--acme-color-primary');
    expect(dataAttr('variant')).toBe('data-acme-variant');
    expect(tagName('switch')).toBe('acme-switch');
    // Restore default
    configureMoni({ prefix: DEFAULT_PREFIX });
    expect(getPrefix()).toBe('mn');
  });

  test('transformCssPrefix rewrites classes, vars, layers, attrs, keyframes without leaking', () => {
    const sample = `
      @layer mn.reset, mn.tokens, mn.components;
      @layer mn.components {
        :root[data-mn-motion='expressive'] {
          --mn-color-primary: light-dark(#6850a5, #d0bcff);
        }
        .mn-button[data-mn-variant='filled'] {
          color: var(--mn-color-primary);
          animation: mn-ripple-press 420ms linear;
        }
        @keyframes mn-ripple-press { from { opacity: 0; } to { opacity: 1; } }
      }
    `;
    const rewritten = transformCssPrefix(sample, 'aurora');
    expect(rewritten).toContain('@layer aurora.reset, aurora.tokens, aurora.components;');
    expect(rewritten).toContain("[data-aurora-motion='expressive']");
    expect(rewritten).toContain('--aurora-color-primary');
    expect(rewritten).toContain(".aurora-button[data-aurora-variant='filled']");
    expect(rewritten).toContain('@keyframes aurora-ripple-press');
    expect(rewritten).not.toMatch(/\bmn[-.]/);

    // Prefix containing sourcePrefix must not double-rewrite, and strings/URLs must stay intact
    const tricky = `.mn-button { --mn-x: 1; content: "mn-text"; background: url(mn-logo.svg); }`;
    const subPrefix = transformCssPrefix(tricky, 'mn-ui');
    expect(subPrefix).toBe(`.mn-ui-button { --mn-ui-x: 1; content: "mn-text"; background: url(mn-logo.svg); }`);
  });

  test('transformHtmlPrefix rewrites markup classes, data attrs and custom element tags', () => {
    const html = `<mn-switch checked><button class="mn-button" data-mn-size="m" style="--mn-rx:50%">Hi</button></mn-switch>`;
    const out = transformHtmlPrefix(html, 'nova');
    expect(out).toBe(`<nova-switch checked><button class="nova-button" data-nova-size="m" style="--nova-rx:50%">Hi</button></nova-switch>`);
  });

  test('transformHtmlPrefix also reaches the selectors of the code, and leaves the files and the packages alone', () => {
    const code = `import { enhanceTabs } from '@moni-labs/ui';
import './moni-ui-client';
document.querySelectorAll('.mn-button, mn-slider:state(disabled)');
isCustomElement: (tag) => tag.startsWith('mn-')
<label style="background: url(mn-logo.svg)">
label:has(mn-switch:state(checked)) {}`;
    expect(transformHtmlPrefix(code, 'mn-ui')).toBe(`import { enhanceTabs } from '@moni-labs/ui';
import './moni-ui-client';
document.querySelectorAll('.mn-ui-button, mn-ui-slider:state(disabled)');
isCustomElement: (tag) => tag.startsWith('mn-ui-')
<label style="background: url(mn-logo.svg)">
label:has(mn-ui-switch:state(checked)) {}`);
  });

  test('full CLI build with --prefix=acme produces zero leaked Moni UI identifiers in CSS & catalogue', async () => {
    const root = resolve(import.meta.dir, '..');
    const outRel = '.tmp/test-prefix-acme';
    const outAbs = resolve(root, outRel);
    await rm(outAbs, { recursive: true, force: true });

    const proc = Bun.spawnSync(['bun', 'run', 'scripts/build.ts', '--prefix=acme', `--out=${outRel}`], {
      cwd: root,
    });
    expect(proc.exitCode).toBe(0);

    const css = await readFile(resolve(outAbs, 'core/styles/acme.min.css'), 'utf8');
    const catalogue = JSON.parse(await readFile(resolve(outAbs, 'core/tokens/catalogue.json'), 'utf8')) as {
      prefix: string;
      colorRoles: string[];
    };

    expect(css).toContain('@layer acme.reset');
    expect(css).toContain('--acme-color-primary');
    expect(css).toContain('.acme-button');
    expect(css).not.toContain('--mn-');
    expect(css).not.toContain('.mn-');
    expect(css).not.toContain('data-mn-');
    expect(css).not.toContain('@layer mn.');
    expect(catalogue.prefix).toBe('acme');
    expect(catalogue.colorRoles.every((r) => r.startsWith('--acme-color-'))).toBe(true);

    await rm(outAbs, { recursive: true, force: true });
  }, 20000);
});
