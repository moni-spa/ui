import { describe, expect, test } from 'bun:test';
import { getIconPath, listRegisteredIcons } from '../packages/core/src/icons/index.ts';
import {
  ACTION_ICONS,
  ALL_ICON_PACKS,
  loadMaterialSymbols,
  NAVIGATION_ICONS,
  registerAllIcons,
  registerIconifyCollection,
  registerIconPack,
} from '../packages/icons/src/index.ts';
import { extractSvgPath } from '../packages/icons/src/loader.ts';

describe('@moni-labs/ui-icons', () => {
  test('ships 100+ sanitized Material SVG icons across domain packs', () => {
    const count = Object.keys(ALL_ICON_PACKS).length;
    expect(count).toBeGreaterThanOrEqual(100);
    const registered = registerAllIcons();
    expect(registered).toBe(count);
    expect(listRegisteredIcons().length).toBeGreaterThanOrEqual(count);
    expect(getIconPath('dashboard')).toBe(ALL_ICON_PACKS.dashboard);
    expect(getIconPath('shopping-cart')).toBe(ALL_ICON_PACKS['shopping-cart']);
  });

  test('supports registering individual tree-shakeable packs', () => {
    const added = registerIconPack(NAVIGATION_ICONS, ACTION_ICONS);
    expect(added).toBe(Object.keys(NAVIGATION_ICONS).length + Object.keys(ACTION_ICONS).length);
    expect(getIconPath('fullscreen')).toBe(NAVIGATION_ICONS.fullscreen);
    expect(getIconPath('visibility-off')).toBe(ACTION_ICONS['visibility-off']);
  });

  test('registerIconifyCollection converts offline Material Symbols JSON including aliases', () => {
    const added = registerIconifyCollection(
      {
        prefix: 'material-symbols',
        width: 24,
        height: 24,
        icons: {
          rocket: { body: '<path fill="currentColor" d="M12 2L4 20l8-4 8 4-8-18Z"/>' },
          sparkles: { body: '<path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6Z"/>' },
        },
        aliases: {
          'rocket-launch': { parent: 'rocket' },
        },
      },
      ['rocket', 'rocket-launch'],
    );
    expect(added).toEqual(['rocket', 'rocket-launch']);
    expect(getIconPath('rocket')).toBe('M12 2L4 20l8-4 8 4-8-18Z');
    expect(getIconPath('rocket-launch')).toBe('M12 2L4 20l8-4 8 4-8-18Z');
  });

  test('loadMaterialSymbols fetches and registers requested icons via custom fetcher', async () => {
    const urls: string[] = [];
    const loaded = await loadMaterialSymbols(['auto-awesome', 'bolt-alt'], {
      cacheKey: false,
      fetch: (async (input: string | URL | Request) => {
        urls.push(String(input));
        return new Response(
          JSON.stringify({
            prefix: 'material-symbols',
            width: 24,
            height: 24,
            icons: {
              'auto-awesome': { body: '<path d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9Z"/>' },
              'bolt-alt': { body: '<path d="M11 21h-1l1-7H7l6-11h1l-1 7h4l-6 11Z"/>' },
            },
          }),
          { status: 200, headers: { 'content-type': 'application/json' } },
        );
      }) as typeof fetch,
    });
    expect(urls[0]).toContain('material-symbols.json?icons=auto-awesome%2Cbolt-alt');
    expect(loaded).toEqual(['auto-awesome', 'bolt-alt']);
    expect(getIconPath('auto-awesome')).toContain('M19 9');
    expect(extractSvgPath('<g><path d="M1 1h2"/><path d="M4 4h2"/></g>')).toBe('M1 1h2 M4 4h2');
  });

  test('only what a filled path can draw is taken', () => {
    expect(extractSvgPath('<circle cx="12" cy="12" r="10" fill="currentColor"/>')).toBe('M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z');
    expect(extractSvgPath('<rect x="2" y="4" width="20" height="16"/>')).toBe('M2 4h20v16h-20Z');
    expect(extractSvgPath('<rect x="2" y="4" width="20" height="16" rx="2"/>')).toBe(
      'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2Z',
    );
    expect(extractSvgPath('<polygon points="12,2 22,20 2,20"/>')).toBe('M12,2 22,20 2,20Z');
    // The box around it that some sets leave, which is not seen
    expect(extractSvgPath('<g fill="none"><path d="M0 0h24v24H0z"/><path fill="currentColor" d="M5 5h2"/></g><path d="M1 1h2"/>')).toBe('M5 5h2 M1 1h2');
    const lines = '<g fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="m9 12l2 2l4-4"/></g>';
    expect(extractSvgPath(lines)).toBeNull();
    expect(extractSvgPath('<path d="M1 1h2" opacity=".3"/>')).toBeNull();
    expect(extractSvgPath('<path fill-rule="evenodd" d="M1 1h2"/>')).toBeNull();
  });

  test('an icon that cannot be drawn is not registered, and the console says so', () => {
    const said: string[] = [];
    const { warn } = console;
    console.warn = (text: string) => said.push(text);
    try {
      const lines = '<g fill="none" stroke="currentColor" stroke-width="2"><path d="m9 12l2 2l4-4"/></g>';
      const set = { width: 24, height: 24, aliases: { flipped: { parent: 'dot', hFlip: true } } };
      expect(registerIconifyCollection({ ...set, prefix: 'mixed', icons: { line: { body: lines }, dot: { body: '<path d="M3 3h2v2Z"/>' } } })).toEqual(['dot']);
      expect(registerIconifyCollection({ prefix: 'small', icons: { tiny: { body: '<path d="M1 1h1"/>' } } }, ['tiny', 'unknown'])).toEqual([]);
    } finally {
      console.warn = warn;
    }
    expect(said).toHaveLength(2);
    expect(said[0]).toContain('line, flipped');
    expect(getIconPath('line')).toBeUndefined();
  });
});
