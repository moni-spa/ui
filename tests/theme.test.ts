import { describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { computeContrastRatio, parseCssColor } from '../docs/src/workbench/audit.ts';
import {
  applyTheme,
  defineThemeElement,
  extractSeedFromRgba,
  generateThemeCss,
  generateThemeTokens,
  type MoniThemeElement,
  THEME_VARIANTS,
  type ThemeContrast,
  type ThemeVariant,
} from '../packages/theme/src/index.ts';

describe('@moni-labs/ui-theme', () => {
  test('a color gives the 49 official roles, and four more for each color of its own', () => {
    const tokens = generateThemeTokens();
    const roles = Object.keys(tokens.light);
    expect(roles.length).toBe(61);

    for (const required of [
      'primary',
      'primary-dim',
      'primary-fixed',
      'primary-fixed-dim',
      'on-primary-fixed',
      'on-primary-fixed-variant',
      'secondary-dim',
      'secondary-fixed',
      'tertiary-dim',
      'tertiary-fixed',
      'error-dim',
      'surface-container-lowest',
      'surface-container-highest',
      'success',
      'warning',
      'info',
    ]) {
      expect(tokens.light[required]).toMatch(/^#[0-9a-f]{6}$/i);
      expect(tokens.dark[required]).toMatch(/^#[0-9a-f]{6}$/i);
    }

    const promo = generateThemeTokens({ colors: { promo: '#ff0066' } });
    expect(Object.keys(promo.light).slice(61)).toEqual(['promo', 'on-promo', 'promo-container', 'on-promo-container']);
    expect(promo.light.success).toBe(tokens.light.success!);
    expect(generateThemeTokens({ colors: { success: '#00ff00' } }).light.success).not.toBe(tokens.light.success!);
  });

  test('the nine official variants, with the three levels of contrast and any other between them', () => {
    expect(THEME_VARIANTS.length).toBe(9);
    for (const variant of THEME_VARIANTS) {
      const std = generateThemeTokens({ seed: '#006874', variant, contrast: 'standard' });
      const med = generateThemeTokens({ seed: '#006874', variant, contrast: 'medium' });
      const high = generateThemeTokens({ seed: '#006874', variant, contrast: 'high' });
      expect(std.light.primary).toMatch(/^#/);
      expect(med.light.primary).toMatch(/^#/);
      expect(high.light.primary).toMatch(/^#/);
    }
    const primary = (contrast: number) => generateThemeTokens({ contrast }).light.primary;
    expect(primary(0)).toBe(generateThemeTokens().light.primary!);
    expect(primary(1)).toBe(generateThemeTokens({ contrast: 'high' }).light.primary!);
    expect(new Set([primary(0), primary(0.3), primary(0.5), primary(1)]).size).toBe(4);
  });

  test('what it does not understand gets an explanation, and not made up colors', () => {
    expect(() => generateThemeTokens({ seed: 'red' })).toThrow('"red" is not a hexadecimal color');
    expect(() => generateThemeTokens({ seed: '#12345' })).toThrow('not a hexadecimal color');
    expect(generateThemeTokens({ seed: ' 09c ' })).toEqual(generateThemeTokens({ seed: '#0099CC' }));
    expect(() => generateThemeTokens({ variant: 'loud' as ThemeVariant })).toThrow('Choose one of: expressive, tonal-spot');
    expect(() => generateThemeTokens({ colors: { 'Mi color': '#fff' } })).toThrow('cannot be the name of a color');
  });

  test('the color of a photo, or the usual one when it has none', () => {
    const pixels = (r: number, g: number, b: number) => new Uint8ClampedArray(Array.from({ length: 400 }, () => [r, g, b, 255]).flat());
    expect(extractSeedFromRgba(pixels(0, 104, 116))).toBe('#006874');
    expect(extractSeedFromRgba(pixels(128, 128, 128))).toBe('#6750a4');
    expect(extractSeedFromRgba(new Uint8ClampedArray())).toBe('#6750a4');
  });

  test('the CSS has both modes and every level of contrast, with the prefix that is asked for', () => {
    const css = generateThemeCss({
      seed: '#2E6C00',
      variant: 'vibrant',
      prefix: 'brand',
    });
    expect(css).toContain('@layer brand.tokens');
    expect(css).toContain('--brand-color-primary: light-dark(');
    expect(css).toContain("[data-brand-contrast='medium']");
    expect(css).toContain("[data-brand-contrast='high']");
    expect(css).toContain('@media (prefers-contrast: more)');
    expect(css).not.toContain('--mn-');
  });

  test('the level of the CSS is the one that is asked for, and the page can still change it', () => {
    /** Selector and primary color of each block */
    const blocks = (css: string) =>
      [...css.matchAll(/^ *([^\n@]+) \{\n +--mn-color-primary: ([^;]+);/gm)].map(([, selector, color]) => [selector, color] as const);
    const primary = (contrast: ThemeContrast | number) => {
      const { light, dark } = generateThemeTokens({ contrast });
      return `light-dark(${light.primary}, ${dark.primary})`;
    };
    const [normal, medium, high] = [':root[data-mn-contrast=\'standard\'], [data-mn-contrast=\'standard\']', ':root[data-mn-contrast=\'medium\'], [data-mn-contrast=\'medium\']', ':root[data-mn-contrast=\'high\'], [data-mn-contrast=\'high\']'];
    const asked = ":root:not([data-mn-contrast='standard'], [data-mn-contrast='medium'])";
    const last = [[medium, primary('medium')], [high, primary('high')], [asked, primary('high')]] as const;
    expect(blocks(generateThemeCss())).toEqual([[`:root, ${normal}`, primary('standard')], ...last]);
    expect(blocks(generateThemeCss({ contrast: 0.3 }))).toEqual([[`:root, ${normal}`, primary(0.3)], ...last]);
    expect(blocks(generateThemeCss({ contrast: 'high' }))).toEqual([[':root', primary('high')], [normal, primary('standard')], ...last]);

    expect(generateThemeCss({ selector: ':host' })).toContain(":host([data-mn-contrast='high']), [data-mn-contrast='high'] {");
    expect(generateThemeCss({ selector: '.a:is(b, i), .c' })).toContain("  .a:is(b, i), .c, .a:is(b, i)[data-mn-contrast='standard'], ");
    expect(generateThemeCss({ selector: '.brand' })).toContain(
      ".brand[data-mn-contrast='high'], .brand [data-mn-contrast='high'], [data-mn-contrast='high'] .brand:not([data-mn-contrast]) {",
    );
  });

  test('the page and its parts have a theme each, and the last one that leaves gives back what there was', async () => {
    const win = new Window();
    const prev = {
      window: globalThis.window,
      document: globalThis.document,
      Document: globalThis.Document,
      HTMLElement: globalThis.HTMLElement,
      ShadowRoot: globalThis.ShadowRoot,
      CSSStyleSheet: globalThis.CSSStyleSheet,
      customElements: globalThis.customElements,
    };
    Object.assign(globalThis, {
      window: win,
      document: win.document,
      Document: win.Document,
      HTMLElement: win.HTMLElement,
      ShadowRoot: win.ShadowRoot,
      CSSStyleSheet: undefined, // so that the rules go in a <style>, where they can be read
      customElements: win.customElements,
    });

    try {
      applyTheme({ seed: '#6750A4', variant: 'expressive', scheme: 'dark' });
      const getRuntimeCss = () =>
        win.document.querySelector('style[data-mn-theme-runtime]')?.textContent ?? '';

      expect(getRuntimeCss()).toContain(':root, ');

      const scopedBox = win.document.createElement('div');
      win.document.body.appendChild(scopedBox);
      applyTheme({ seed: '#006874', variant: 'vibrant', target: scopedBox as unknown as HTMLElement });

      const scopeId = scopedBox.getAttribute('data-mn-theme-scope');
      expect(scopeId).toBeTruthy();
      expect(getRuntimeCss()).toContain(':root, ');
      expect(getRuntimeCss()).toContain(`[data-mn-theme-scope='${scopeId}']`);

      // Updating global theme must NOT erase existing scoped themes
      const undo = applyTheme({ seed: '#B3261E', variant: 'tonal-spot', scheme: 'light' });
      expect(getRuntimeCss()).toContain(':root, ');
      expect(getRuntimeCss()).toContain(`[data-mn-theme-scope='${scopeId}']`);

      // Declarative <mn-theme> mounts without clobbering :root and cleans up on removal
      defineThemeElement();
      const el = win.document.createElement('mn-theme');
      el.setAttribute('seed', '#2E6C00');
      el.setAttribute('variant', 'fidelity');
      win.document.body.appendChild(el);
      const elScope = el.getAttribute('data-mn-theme-scope');
      expect(elScope).toBeTruthy();
      expect(getRuntimeCss()).toContain(':root, ');
      expect(getRuntimeCss()).toContain(`[data-mn-theme-scope='${elScope}']`);

      el.remove();
      expect(getRuntimeCss()).toContain(':root, ');
      expect(getRuntimeCss()).toContain(`[data-mn-theme-scope='${scopeId}']`);
      expect(getRuntimeCss()).not.toContain(`[data-mn-theme-scope='${elScope}']`);

      const page = win.document.documentElement;
      undo();
      expect(page.hasAttribute('data-mn-scheme')).toBe(false);
      expect(getRuntimeCss()).not.toContain(':root');
      page.setAttribute('data-mn-scheme', 'light');
      const [first, second] = [applyTheme({ scheme: 'dark', contrast: 'high' }), applyTheme({ seed: '#00f', scheme: 'dark', contrast: 0.4 })];
      expect([page.dataset.mnScheme, page.dataset.mnContrast]).toEqual(['dark', 'standard']);
      first();
      expect(page.dataset.mnScheme).toBe('dark'); // another theme had already taken its place
      second();
      expect([page.dataset.mnScheme, page.dataset.mnContrast]).toEqual(['light', undefined]);
      expect(getRuntimeCss()).not.toContain(':root');
      const third = applyTheme({ scheme: 'dark' });
      page.dataset.mnScheme = 'auto';
      third();
      expect(page.dataset.mnScheme).toBe('auto'); // what the page has changed since then stays

      const box = win.document.createElement('mn-theme') as unknown as MoniThemeElement;
      Object.assign(box, { seed: '#2E6C00', contrast: '0.5', global: true });
      win.document.body.append(box as never);
      expect(box.outerHTML).toBe('<mn-theme seed="#2E6C00" contrast="0.5" global="" style="display: contents;"></mn-theme>');
      expect(getRuntimeCss()).toContain(generateThemeTokens({ seed: '#2E6C00', contrast: 0.5 }).light.primary!);
      box.global = false;
      expect(getRuntimeCss()).not.toContain(':root');
      box.remove();
      applyTheme({ target: scopedBox as unknown as HTMLElement })();
      expect(getRuntimeCss()).toBe('');
      expect(scopedBox.hasAttribute('data-mn-theme-scope')).toBe(false);
    } finally {
      await win.happyDOM.close();
      Object.assign(globalThis, prev);
    }
  });

  test('texts are at least 4.5 to 1 with every variant, and 7 to 1 with high contrast', () => {
    const corePairs: Array<[string, string]> = [
      ['on-primary', 'primary'],
      ['on-primary-container', 'primary-container'],
      ['on-secondary', 'secondary'],
      ['on-secondary-container', 'secondary-container'],
      ['on-tertiary', 'tertiary'],
      ['on-tertiary-container', 'tertiary-container'],
      ['on-error', 'error'],
      ['on-error-container', 'error-container'],
      ['on-success-container', 'success-container'],
      ['on-warning-container', 'warning-container'],
      ['on-info-container', 'info-container'],
      ['on-surface', 'surface'],
      ['on-surface', 'surface-container-highest'],
      ['on-surface-variant', 'surface'],
      ['inverse-on-surface', 'inverse-surface'],
    ];

    for (const variant of THEME_VARIANTS) {
      for (const contrast of ['standard', 'medium', 'high'] as const) {
        const tokens = generateThemeTokens({ seed: '#6750A4', variant, contrast });
        const minRatio = contrast === 'high' ? 7.0 : 4.5;
        for (const mode of ['light', 'dark'] as const) {
          const map = tokens[mode];
          for (const [fgKey, bgKey] of corePairs) {
            const fg = parseCssColor(map[fgKey])!;
            const bg = parseCssColor(map[bgKey])!;
            const ratio = computeContrastRatio(fg, bg);
            expect(ratio).toBeGreaterThanOrEqual(minRatio);
          }
        }
      }
    }
  });
});
