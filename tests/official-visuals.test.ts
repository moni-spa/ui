/**
 * Contracts that came out of comparing every component with the photos, videos and specs of m3.material.io.
 * The first block reads the stylesheets, the second one the behavior and the third one the docs.
 */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni, enhanceDrawerContainer, enhanceSlideGroup, enhanceTooltip } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { defineElements } from '../packages/elements/src/index.ts';
import { ALL_DOC_PAGES } from '../docs/src/docs/registry.ts';
import { setLang } from '../docs/src/docs/i18n.ts';
import { dataTable, propList } from '../docs/src/docs/templates.ts';
import type { DocsContext } from '../docs/src/docs/types.ts';
import { icon, ICONS } from '../docs/src/icons.ts';
import { type CssRule, readLibraryRules } from './helpers/css-rules.ts';

const docsCtx: DocsContext = {
  getCodePrefix: () => 'mn',
  setCodePrefix: () => {},
  navigate: () => {},
  refreshCodeBlocks: () => {},
  openThemeStudio: () => {},
  openSearch: () => {},
  getEffectiveScheme: () => 'light',
};

const RULES = readLibraryRules();
const where = (r: CssRule) => `${r.file}: ${r.selector}`;

/** The rule with that exact selector; `parent` picks one inside an at-rule or a nested block. */
function rule(file: string, selector: string, parent?: string): Map<string, string> {
  const hit = RULES.find(
    (r) => r.file === file && r.selector === selector && (!parent || r.parents.some((p) => p.includes(parent))),
  );
  if (!hit) throw new Error(`No rule "${selector}" in ${file}`);
  return hit.decls;
}

describe('Official metrics in the stylesheets', () => {
  test('a rule that takes the size of a type role also takes its letter-spacing', () => {
    const typed = RULES.map((r) => ({
      r,
      size: r.decls.get('font-size')?.match(/^var\(--mn-type-([a-z-]+)-size\)$/)?.[1],
      tracking: r.decls.get('letter-spacing'),
    })).filter((x) => x.size);
    expect(typed.length).toBeGreaterThan(40);

    // Avatar initials stay centered: every size keeps the tight tracking of the base rule
    const bad = typed.filter(
      (x) => !x.r.selector.startsWith('.mn-avatar[') && x.tracking !== `var(--mn-type-${x.size}-tracking)`,
    );
    expect(bad.map((x) => where(x.r))).toEqual([]);
  });

  test('scroll-driven animations avoid the shorthand, where the minifier would fold the timeline', () => {
    const driven = RULES.filter((r) => r.decls.has('animation-timeline'));
    expect(driven.length).toBeGreaterThan(0);
    expect(driven.filter((r) => r.decls.has('animation')).map(where)).toEqual([]);
  });

  test('dialogs pin the headline and the actions, and put the confirming button on top when they stack', () => {
    expect(rule('overlays.css', '.mn-dialog-actions').get('flex-wrap')).toBe('wrap-reverse');
    const body = rule('overlays.css', '.mn-dialog > .mn-dialog-body', 'min-height');
    expect(body.get('overflow-y')).toBe('auto');
    expect(body.get('border-block')).toBe('1px solid transparent');
    const scrims = RULES.filter((r) => r.file === 'overlays.css' && r.selector.endsWith('::backdrop'))
      .map((r) => r.decls.get('background-color') ?? '')
      .filter((v) => v.includes('--mn-color-scrim'));
    expect(scrims.length).toBeGreaterThan(0);
    for (const s of scrims) expect(s).toContain('32%');
  });

  test('badges sit where the spec measures them: 6x6 for the dot and 12x14 for the counter', () => {
    const counter = rule('containment.css', '.mn-badge[data-mn-position]');
    expect([counter.get('--_bx'), counter.get('--_by')]).toEqual(['12px', '14px']);
    const dot = rule(
      'containment.css',
      ".mn-badge[data-mn-position]:is(:empty, [data-mn-dot])",
    );
    expect([dot.get('--_bx'), dot.get('--_by')]).toEqual(['var(--_dot)', 'var(--_dot)']);
    const size = rule('containment.css', ".mn-badge:empty, .mn-badge[data-mn-dot]");
    expect([size.get('--_dot'), size.get('inline-size'), size.get('block-size')]).toEqual(['var(--mn-badge-dot-size, 6px)', 'var(--_dot)', 'var(--_dot)']);
    expect(rule('containment.css', ".mn-badge[data-mn-position$='end']").get('inset-inline-start')).toBe(
      'calc(100% - var(--_bx))',
    );
  });

  test('cards: the outline goes around the photo, 16px to the text, and the state layer covers everything', () => {
    expect(rule('containment.css', '.mn-card').get('border')).toStartWith('var(--_card-line) solid');
    expect(rule('containment.css', ".mn-card[data-mn-variant='outlined']").get('--_card-line')).toBe('1px');
    const flush = rule('containment.css', '.mn-card:has(> :is(.mn-card-media, .mn-card-body))');
    expect([flush.get('gap'), flush.get('padding')]).toEqual(['0', '0']);
    expect(rule('containment.css', '.mn-card-body').get('padding')).toStartWith('var(--mn-space-4)');

    const flat = rule('containment.css', ".mn-card:is([data-mn-variant='filled'], [data-mn-variant='outlined'])");
    expect(['', '-hover', '-drag'].map((s) => flat.get(`--_shadow${s}`))).toEqual(
      ['0', '1', '3'].map((n) => `var(--mn-elevation-${n})`),
    );

    // The variables of the ripple do not go down to what is inside: the layer has to ask for them
    const layer = rule('containment.css', '.mn-card:is(button, a, [data-mn-interactive], :has(> .mn-card-action), [data-mn-dragging])::after');
    for (const v of ['--_ripple-press', '--_ripple-grow']) {
      expect(layer.get(v)).toBe('inherit');
    }
  });

  test('lists open their corners: 4px at rest, 12px on hover, 16px on focus, press and selection', () => {
    const item = rule('containment.css', '.mn-list-item');
    expect(item.get('border-radius')).toBe(['above', 'above', 'below', 'below'].map((side) => `var(--_corner-${side})`).join(' '));
    for (const side of ['above', 'below']) {
      expect(item.get(`--_corner-${side}`)).toBe(`var(--_corners, var(--_${side}, var(--mn-shape-xs)))`);
    }
    expect(item.get('--_hover-radius')).toBe('var(--mn-shape-md)');
    for (const state of ['&:focus-visible', '&:active']) {
      expect(rule('containment.css', state, '.mn-list-item').get('--_corners')).toBe('var(--mn-shape-lg)');
    }
  });

  test('tables line up row headers and totals with their column', () => {
    expect(rule('containment.css', '.mn-table th').get('text-align')).toBe('start');
    expect(rule('containment.css', '.mn-table tbody th').get('font-weight')).toBe('inherit');
    expect(rule('containment.css', '.mn-table .mn-table-num').get('text-align')).toBe('end');
    // Collapsed lines would stay behind when the header sticks
    expect(rule('containment.css', '.mn-table').get('border-collapse')).toBe('separate');
  });

  test('a labelled checkbox or radio starts at the edge of its row', () => {
    expect(rule('controls.css', ':is(.mn-checkbox, .mn-radio):has(> :not(input))').get('justify-content')).toBe(
      'flex-start',
    );
  });

  test('navigation: the pill opens from its middle and the rail keeps its icons on one line', () => {
    const nav = RULES.filter((r) => r.file === 'navigation.css');
    expect(nav.flatMap((r) => [...r.decls.values()]).some((v) => v.includes('scaleX'))).toBe(false);
    expect(rule('navigation.css', '.mn-nav-item::before, .mn-nav-item-pill::before').get('inset-inline')).toBe(
      'calc(50% * (1 - var(--_nav-on)))',
    );
    const pill = rule('navigation.css', '.mn-nav-item-pill');
    expect([pill.get('inline-size'), pill.get('block-size')]).toEqual(['56px', '32px']);
    const rail = rule('navigation.css', '.mn-nav-rail');
    expect(rail.get('inline-size')).toStartWith('calc(96px');
    expect(rail.get('padding-block')).toStartWith('max(44px');
    expect(rule('navigation.css', '.mn-nav-rail > .mn-icon-button').get('margin-block')).toBe(
      '8px calc(8px + 4px * var(--_nav-open))',
    );
    // Springs drive the numbers; a second transition on what they compute would lag behind
    const computed = nav.filter((r) => /var\(--_nav-(on|open)\)/.test([...r.decls.values()].join(' ')));
    for (const r of computed) expect(r.decls.get('transition') ?? '').not.toMatch(/\b(translate|opacity|inset|gap)\b/);
  });

  test('a drawer beside the content gives its column back when it closes, and one over it has a scrim', () => {
    const beside = ".mn-drawer-container:is([data-mn-mode='side'], [data-mn-mode='push']) > .mn-nav-drawer";
    expect(rule('layout.css', beside).get('transition')).toStartWith('margin ');
    const closed = rule('layout.css', `${beside}[inert]`);
    expect(closed.get('visibility')).toBe('hidden');
    expect(closed.get('margin-inline-start')).toBe('calc(-1 * var(--_dw, 360px))');
    const scrim = rule('layout.css', ".mn-drawer-container[data-mn-mode='over']::after");
    expect(scrim.get('background-color')).toBe('color-mix(in srgb, var(--mn-color-scrim) 32%, transparent)');
  });

  test('a FAB keeps its height in a short column, such as a rail in landscape', () => {
    const fab = rule('fab-toolbar.css', '.mn-fab');
    expect([fab.get('block-size'), fab.get('min-block-size')]).toEqual(['var(--_size)', 'var(--_size)']);
  });

  test('disclosure arrows stay centered while they turn', () => {
    for (const host of ['.mn-accordion', '.mn-list-expand']) {
      const tail = host === '.mn-accordion' ? 'summary::after' : 'summary.mn-list-item::after';
      const closed = rule('containment.css', `${host} > ${tail}`).get('translate')!;
      const open = rule('containment.css', `${host}[open] > ${tail}`).get('translate')!;
      expect(closed).toStartWith('0 -');
      expect(open).toBe(closed.replace('-', ''));
    }
  });

  test('long text in search bars and fields ends in an ellipsis', () => {
    expect(rule('search.css', '.mn-search-bar > input').get('text-overflow')).toBe('ellipsis');
    expect(rule('search.css', '.mn-search-view-header > input').get('text-overflow')).toBe('ellipsis');
  });

  test('the box of a tree chevron mirrors it once, also when the icon asks for it', () => {
    expect(rule('extras.css', '.mn-tree-chevron:dir(rtl)').get('scale')).toBe('-1 1');
    expect(rule('extras.css', '.mn-tree-chevron [data-mn-flip-rtl]').get('scale')).toBe('none');
  });
});

describe('Behavior of the official components', () => {
  let win: Window;

  beforeEach(() => {
    win = new Window({ url: 'http://localhost/', width: 1000, height: 800 });
    Object.assign(globalThis, {
      window: win,
      document: win.document,
      HTMLElement: win.HTMLElement,
      Element: win.Element,
      HTMLButtonElement: win.HTMLButtonElement,
      HTMLInputElement: win.HTMLInputElement,
      Event: win.Event,
      CustomEvent: win.CustomEvent,
      KeyboardEvent: win.KeyboardEvent,
      PointerEvent: win.PointerEvent,
      MutationObserver: win.MutationObserver,
      customElements: win.customElements,
      getComputedStyle: win.getComputedStyle.bind(win),
      requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
      cancelAnimationFrame: (id: number) => clearTimeout(id),
    });
    configureMoni({ prefix: DEFAULT_PREFIX });
  });

  afterEach(async () => {
    await win.happyDOM.close();
    configureMoni({ prefix: DEFAULT_PREFIX });
  });

  const rect = (left: number, top: number, width: number, height: number) =>
    ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top }) as DOMRect;

  /** Mounts the markup with the trigger in the middle of the window and a 120x24 tooltip. */
  function mountTooltip(html: string) {
    document.body.innerHTML = html;
    const trigger = document.querySelector<HTMLElement>('[data-mn-tooltip]')!;
    const tip = document.querySelector<HTMLElement>('.mn-tooltip')!;
    trigger.getBoundingClientRect = () => rect(400, 300, 100, 40);
    tip.getBoundingClientRect = () => rect(0, 0, 120, 24);
    return { trigger, tip };
  }
  const isOpen = (tip: HTMLElement) => tip.hasAttribute('data-mn-open');
  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

  test('a tooltip opens above its trigger, and below it in an app bar or when it is rich', () => {
    const plain = '<button data-mn-tooltip="t">Save</button><div id="t" class="mn-tooltip">Save</div>';
    const cases = [
      { html: plain, placed: 'top', top: '272px' },
      { html: `<header class="mn-app-bar">${plain}</header>`, placed: 'bottom', top: '344px' },
      { html: plain.replace('class="mn-tooltip"', '$& data-mn-variant="rich"'), placed: 'bottom', top: '344px' },
      { html: plain.replace('class="mn-tooltip"', '$& data-mn-placement="bottom"'), placed: 'bottom', top: '344px' },
    ];
    for (const c of cases) {
      const { trigger, tip } = mountTooltip(c.html);
      const dispose = enhanceTooltip(trigger, { openDelayMs: 0 });
      trigger.dispatchEvent(new Event('focusin'));
      expect(tip.getAttribute('data-mn-placed')).toBe(c.placed);
      expect(tip.style.top).toBe(c.top); // 4px away from the trigger
      dispose();
    }
  });

  test('a tap does not open a tooltip, and it closes after the configured delay', async () => {
    const { trigger, tip } = mountTooltip(
      '<button data-mn-tooltip="t">Save</button><div id="t" class="mn-tooltip" data-mn-close-delay-ms="30">Save</div>',
    );
    const dispose = enhanceTooltip(trigger, { openDelayMs: 0 });
    const pointer = (type: string, pointerType: string) =>
      trigger.dispatchEvent(new PointerEvent(type, { pointerType, bubbles: true }));

    pointer('pointerenter', 'touch');
    pointer('pointerdown', 'touch');
    pointer('pointerleave', 'touch');
    expect(isOpen(tip)).toBe(false);

    pointer('pointerenter', 'mouse');
    expect(isOpen(tip)).toBe(true);
    pointer('pointerleave', 'mouse');
    expect(isOpen(tip)).toBe(true);
    await wait(60);
    expect(isOpen(tip)).toBe(false);
    dispose();
  });

  test('slide group arrows are icons that mirror in RTL', () => {
    document.body.innerHTML = '<div id="sg" class="mn-slide-group"><div class="mn-slide-group-track"><span>A</span></div></div>';
    const dispose = enhanceSlideGroup(document.getElementById('sg')!);
    const arrows = Array.from(document.querySelectorAll('.mn-slide-group-nav'));
    expect(arrows.length).toBe(2);
    for (const a of arrows) {
      expect(a.querySelector('svg[data-mn-flip-rtl] path')).toBeTruthy();
      expect(a.textContent?.trim()).toBe('');
    }
    dispose();
  });

  test('an adaptive drawer starts open beside the content and closed where it would cover it', () => {
    for (const [width, mode] of [[1000, 'side'], [500, 'over']] as const) {
      document.body.innerHTML = '<div class="mn-drawer-container"><nav class="mn-nav-drawer">Nav</nav><main>Main</main></div>';
      const container = document.querySelector<HTMLElement>('.mn-drawer-container')!;
      const drawer = document.querySelector<HTMLElement>('.mn-nav-drawer')!;
      Object.defineProperty(container, 'clientWidth', { value: width });
      Object.defineProperty(drawer, 'offsetWidth', { value: 232 });
      const ctrl = enhanceDrawerContainer(container);
      expect(container.getAttribute('data-mn-mode')).toBe(mode);
      expect(drawer.inert).toBe(mode === 'over');
      ctrl.close();
      expect(drawer.inert).toBe(true);
      expect(drawer.style.getPropertyValue('--_dw')).toBe('232px');
      ctrl();
    }
  });

  test('<mn-slider> moves its handle and its bubble when the value is set from code', () => {
    defineElements({ prefix: 'mn' });
    const slider = document.createElement('mn-slider') as HTMLElement & { value: string };
    slider.setAttribute('max', '200');
    slider.setAttribute('value', '50');
    document.body.appendChild(slider);
    expect(slider.style.getPropertyValue('--_pct')).toBe('25.00%');

    slider.value = '150';
    expect(slider.style.getPropertyValue('--_pct')).toBe('75.00%');
    expect(slider.querySelector('.mn-slider-bubble')?.textContent).toBe('150');
  });
});

describe('Docs built on them', () => {
  test('directional icons carry data-mn-flip-rtl and the rest do not', () => {
    for (const name of ['arrowBack', 'arrowForward', 'chevronLeft', 'chevronRight', 'menuOpen'] as const) {
      expect(icon(ICONS[name])).toContain(' data-mn-flip-rtl');
    }
    for (const name of ['home', 'search', 'chevronDown', 'close'] as const) {
      expect(icon(ICONS[name])).not.toContain('data-mn-flip-rtl');
    }
  });

  test('tables may break long code at a slash or a tag, never inside an attribute', () => {
    const html = dataTable(['File'], [['<a href="#/a/b/c"><code>styles/components/card.css</code></a>']], true);
    expect(html).toContain('<a href="#/a/b/c"><code>styles/<wbr>components/<wbr>card.css</code></a>');
  });

  test('the list of what something takes says its type, its first value and what it does', () => {
    const html = propList(
      [
        { name: 'data-mn-size', type: '"s" | "m"', defaultVal: '"s"', description: 'With `m`, a bigger one.' },
        { name: 'locale', type: 'string', defaultVal: 'the one of the page', description: 'Its language.' },
        { name: 'show()', kind: 'method', type: '', description: 'Opens it.' },
      ],
      'acme',
    );
    const { document } = new Window();
    document.body.innerHTML = html;
    const [size, locale, show] = document.querySelectorAll('.doc-props > div');
    expect(size?.querySelector('dt > code')?.textContent).toBe('data-acme-size');
    expect(size?.querySelector('.doc-props-type')?.textContent).toBe('"s" | "m"');
    expect(size?.querySelector('dd code')?.textContent).toBe('m');
    expect(size?.querySelector('.doc-props-default code')?.textContent).toBe('"s"');
    // Said in words, it is not code
    expect(locale?.querySelector('.doc-props-default')?.textContent).toContain('the one of the page');
    expect(locale?.querySelector('.doc-props-default code')).toBeNull();
    expect(show?.querySelector('.doc-props-type')?.textContent).toBe('method');
  });

  test('no guide swallows an element name as if it were markup', () => {
    // A bare <mn-theme> in a text cell renders as an empty element instead of its name
    const swallowed: string[] = [];
    for (const lang of ['en', 'es'] as const) {
      setLang(lang);
      for (const page of ALL_DOC_PAGES) {
        for (const [cell] of page.render(docsCtx).matchAll(/<td>[\s\S]*?<\/td>/g)) {
          if (/<(mn-[a-z-]+)>\s*(<\/\1>)?/.test(cell)) swallowed.push(`${lang} ${page.route}: ${cell.slice(0, 90)}`);
        }
      }
    }
    expect(swallowed).toEqual([]);
  });
});
