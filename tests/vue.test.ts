/** The Vue package as an app uses it: on the server, hydrating, with slots, `v-model`, and forms. */
import { afterAll, afterEach, beforeEach, describe, expect, spyOn, test } from 'bun:test';
import { Window } from 'happy-dom';
import type { DataTableDetail, DataTableState, SheetDetent } from '../packages/core/src/index.ts';
import { installElementInternals, internalsOf } from './helpers/element-internals.ts';
import { installPopovers } from './helpers/popovers.ts';
import { wait } from './helpers/wait.ts';

const win = new Window({ url: 'http://localhost/' });
win.happyDOM.settings.device.prefersReducedMotion = 'reduce';
installElementInternals(win);
const names = [
  'document',
  'navigator',
  'HTMLElement',
  'HTMLButtonElement',
  'HTMLDialogElement',
  'HTMLInputElement',
  'HTMLSelectElement',
  'HTMLSlotElement',
  'HTMLTextAreaElement',
  'HTMLIFrameElement',
  'Element',
  'Node',
  'SVGElement',
  'customElements',
  'Event',
  'CustomEvent',
  'KeyboardEvent',
  'MouseEvent',
  'PointerEvent',
  'FocusEvent',
  'InputEvent',
  'FormData',
  'MutationObserver',
  'DocumentFragment',
  'Comment',
  'Text',
] as const;
const globals = () => {
  // The `CSS` of happy-dom says that it knows `:user-invalid`, and it does not
  Object.assign(globalThis, { window: win, CSS: undefined });
  for (const name of names) Object.assign(globalThis, { [name]: win[name as keyof Window] });
  for (const name of ['matchMedia', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame'] as const) {
    Object.assign(globalThis, { [name]: (win[name] as (...args: never[]) => unknown).bind(win) });
  }
};
globals();

const { createApp, createSSRApp, defineComponent, Fragment, h, nextTick, ref } = await import('vue');
const { renderToString } = await import('vue/server-renderer');
const moni = await import('../packages/vue/src/index.ts');
const parts = await import('../packages/elements/src/frameworks/parts.ts');
const { configureMoni, enhanceTree } = await import('../packages/core/src/index.ts');
(await import('../packages/elements/src/index.ts')).defineElements();

let host: HTMLElement;
let apps: Array<{ unmount(): void }> = [];
let warnings: ReturnType<typeof spyOn<Console, 'warn'>>;
let errors: ReturnType<typeof spyOn<Console, 'error'>>;

beforeEach(() => {
  globals();
  configureMoni({ prefix: 'mn', defaults: { button: {} }, labels: { required: '' } });
  host = document.createElement('div');
  document.body.replaceChildren(host);
  warnings = spyOn(console, 'warn').mockImplementation(() => {});
  errors = spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(async () => {
  for (const app of apps.splice(0)) app.unmount();
  await nextTick();
  const said = [
    ...warnings.mock.calls.map((c) => c.map(String).join(' ').slice(0, 300)),
    ...errors.mock.calls.map((c) => c.map(String).join(' ').slice(0, 300)),
  ];
  warnings.mockRestore();
  errors.mockRestore();
  expect(said).toEqual([]);
});

// The other files run in this same process
afterAll(() => void configureMoni({ labels: { required: 'Required' } }));

async function mount(root: ReturnType<typeof defineComponent>) {
  const app = createApp(root);
  apps.push(app);
  app.mount(host);
  await nextTick();
  return app;
}
async function hydrate(root: ReturnType<typeof defineComponent>) {
  const ssrApp = createSSRApp(root);
  const html = await renderToString(ssrApp);
  host.innerHTML = html;
  const clientApp = createSSRApp(root);
  apps.push(clientApp);
  clientApp.mount(host);
  await nextTick();
  return html;
}
async function ssr(vnode: ReturnType<typeof h>) {
  return (await renderToString(createSSRApp({ render: () => vnode }))).replace(/<!--\[-->|<!--\]-->|<!---->/g, '');
}
const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const click = async (el: HTMLElement) => {
  el.click();
  await nextTick();
};
const fire = async (el: HTMLElement, event: Event) => {
  el.dispatchEvent(event);
  await nextTick();
};

describe('Every part', () => {
  test('has its Vue component, with the same name', () => {
    const drawn = Object.values(parts).filter((part): part is { name: string; draw: () => void } => typeof part === 'object' && 'draw' in part);
    expect(drawn.length).toBeGreaterThan(50);
    for (const { name } of drawn) {
      const comp = moni[name as keyof typeof moni] as { name?: string } | undefined;
      expect(comp?.name, name).toBe(name);
    }
  });
});

describe('HTML and slots', () => {
  const { Badge, Button, Card, CardAction, Chip, Icon, IconButton, ListItem, NavItem, Switch } = moni;

  test('renders the documented HTML', async () => {
    expect(await ssr(h(Button, { variant: 'tonal', size: 'm' }, () => 'Save'))).toBe(
      '<button data-mn-variant="tonal" data-mn-size="m" type="button" class="mn-button">Save</button>',
    );
    expect(await ssr(h(IconButton, { label: 'Close', width: 'wide', pressed: false }))).toBe(
      '<button data-mn-width="wide" type="button" aria-label="Close" aria-pressed="false" class="mn-button mn-icon-button"></button>',
    );
    expect(await ssr(h(ListItem, { supporting: '3 songs', trailing: '12:40' }, () => 'Mix'))).toBe(
      '<div class="mn-list-item"><span class="mn-list-item-body"><span class="mn-list-item-headline">Mix</span>' +
        '<span class="mn-list-item-supporting">3 songs</span></span><span class="mn-list-item-trailing">12:40</span></div>',
    );
    expect(await ssr(h(Badge, null, () => '★'))).toContain(' hidden');
    expect(await ssr(h(Badge, { content: 3 }, () => '★'))).toBe(
      '<span class="mn-badge-anchor">★<span data-mn-position="top-end" aria-hidden="true" class="mn-badge">3</span></span>',
    );
    expect(await ssr(h(Switch, { modelValue: true, icons: 'both' }, () => 'Wi-Fi'))).toBe(
      '<label data-mn-icons="both" class="mn-switch"><input type="checkbox" role="switch" checked>Wi-Fi</label>',
    );
    expect(await ssr(h(Icon, { path: 'M0 0h24v24H0z', size: 18 }))).toContain('width="18" height="18"');
  });

  test('supports named Vue slots for every slot prop', async () => {
    const out = await ssr(
      h(
        ListItem,
        {},
        {
          default: () => 'Mix',
          leading: () => h('i', '♪'),
          supporting: () => '3 songs',
          trailing: () => '12:40',
        },
      ),
    );
    expect(out).toBe(
      '<div class="mn-list-item"><i>♪</i><span class="mn-list-item-body"><span class="mn-list-item-headline">Mix</span>' +
        '<span class="mn-list-item-supporting">3 songs</span></span><span class="mn-list-item-trailing">12:40</span></div>',
    );
  });

  test('forwards class, style, attributes, `as`, prefix, and defaults', async () => {
    expect(await ssr(h(Card, { variant: 'filled', class: 'mine', id: 'a', style: { margin: '4px' } }, () => 'x'))).toBe(
      '<div data-mn-variant="filled" class="mn-card mine" id="a" style="margin:4px;">x</div>',
    );
    expect(await ssr(h(Switch, { class: 'mine', name: 'wifi' }))).toBe(
      '<label class="mn-switch mine"><input type="checkbox" role="switch" name="wifi"></label>',
    );
    expect(await ssr(h(Button, { href: '/a' }, () => 'A'))).toBe('<a href="/a" class="mn-button">A</a>');
    expect(await ssr(h(Button, { href: '/a', disabled: true }, () => 'A'))).toBe(
      '<a role="link" aria-disabled="true" class="mn-button">A</a>',
    );
    expect(await ssr(h(CardAction, { label: 'Open' }))).toBe(
      '<button aria-label="Open" type="button" class="mn-card-action"></button>',
    );

    const RouterLink = defineComponent({
      props: { to: { type: String, required: true } },
      setup(p, { attrs, slots }) {
        return () => h('a', { ...attrs, href: `#${p.to}` }, slots.default?.());
      },
    });
    expect(
      await ssr(h(NavItem, { as: RouterLink, to: '/home', icon: 'i', current: true } as never, () => 'Home')),
    ).toBe('<a aria-current="page" class="mn-nav-item" href="#/home"><span class="mn-nav-item-pill">i</span><span>Home</span></a>');

    configureMoni({ prefix: 'acme', defaults: { button: { variant: 'outlined' } } });
    expect(await ssr(h(Button, {}, () => 'A'))).toBe(
      '<button data-acme-variant="outlined" type="button" class="acme-button">A</button>',
    );
    expect(await ssr(h(Button, { variant: 'text' }, () => 'A'))).toContain('data-acme-variant="text"');
  });

  test('renders chip remove button only when onRemove is provided', async () => {
    expect(await ssr(h(Chip, { selected: true }, () => 'Rock'))).toBe(
      '<button type="button" aria-pressed="true" class="mn-chip"><span>Rock</span></button>',
    );
    expect(await ssr(h(Chip, { onRemove: () => {} }, () => 'Rock'))).toContain('aria-label="Remove" class="mn-chip-remove"');
  });
});

describe('Server rendering and hydration', () => {
  test('hydrates a full page without warnings', async () => {
    const {
      AppBar,
      Button,
      Carousel,
      CarouselItem,
      Chip,
      ChipSet,
      Combobox,
      ContextMenu,
      DateField,
      DatePicker,
      Dialog,
      DrawerContainer,
      EmptyState,
      List,
      ListExpand,
      ListItem,
      MaskedField,
      Menu,
      MenuItem,
      NavDrawer,
      NavDrawerItem,
      NumberField,
      SearchView,
      Sheet,
      SlideGroup,
      Slider,
      SplitButton,
      SplitPane,
      SwipeAction,
      SwipeReveal,
      Tab,
      TabList,
      TabPanel,
      Tabs,
      TextField,
      Tooltip,
      Tree,
      TreeItem,
    } = moni;

    const Page = defineComponent({
      setup() {
        return () =>
          h('main', [
            h(AppBar, { title: 'Inbox', scrollBehavior: 'elevate' }),
            h(Slider, { defaultValue: 30, label: 'Volume' }),
            h(DatePicker, { value: '2026-03-15', min: '2026-03-01', locale: 'en' }),
            h(Combobox, {
              label: 'City',
              options: [{ value: 'mad', label: 'Madrid' }],
              defaultValue: 'mad',
              name: 'city',
              clearable: true,
            }),
            h(DateField, { label: 'Date', defaultValue: '2026-12-21', name: 'when', locale: 'en-US', clearable: true }),
            h(NumberField, { label: 'Price', defaultValue: 12.5, name: 'price', locale: 'en-US', currency: 'USD' }),
            h(MaskedField, { label: 'Card', mask: '0000 0000', modelValue: '12345678' }),
            h(ChipSet, { multiple: true, defaultValues: ['album'], 'aria-label': 'Kinds' }, () => [
              h(Chip, { value: 'song' }, () => 'Songs'),
              h(Chip, { value: 'album' }, () => 'Albums'),
            ]),
            h(List, { label: 'Folders', selectable: true, check: 'end', defaultValue: 'sent', name: 'folder' }, () => [
              h(ListItem, { value: 'inbox' }, () => 'Inbox'),
              h(ListItem, { value: 'sent', selected: true }, () => 'Sent'),
            ]),
            h(Carousel, { controls: true, index: 1 }, () => [h(CarouselItem, {}, () => '1'), h(CarouselItem, {}, () => '2')]),
            h(TextField, { label: 'Name', helper: 'As in your ID', required: true, maxlength: 20, counter: true }),
            h(Menu, {}, { trigger: () => h(Button, {}, () => 'More'), default: () => h(MenuItem, {}, () => 'Edit') }),
            h(SplitButton, { menuLabel: 'More ways to send' }, { menu: () => h(MenuItem, {}, () => 'Later'), default: () => 'Send' }),
            h(Tooltip, {}, { trigger: () => h(Button, {}, () => 'Help'), default: () => 'Short information' }),
            h(Tabs, { defaultValue: 'b' }, () => [
              h(TabList, { label: 'Mailbox' }, () => [h(Tab, { value: 'a' }, () => 'A'), h(Tab, { value: 'b' }, () => 'B')]),
              h(TabPanel, { value: 'a' }, () => 'one'),
              h(TabPanel, { value: 'b' }, () => 'two'),
            ]),
            h(Dialog, { open: false, title: 'Delete it?' }, { actions: () => h(Button, {}, () => 'Yes'), default: () => 'It cannot be undone.' }),
            h(Sheet, { open: false, title: 'Filters', detents: ['half', 'full'] }, () => '…'),
            h(
              SearchView,
              { open: false, label: 'Look in the mail' },
              { recent: () => h(ListItem, { interactive: true }, () => 'bills'), default: () => h(ListItem, { interactive: true }, () => 'Trip to Lisbon') },
            ),
            h(Tree, { label: 'Files', defaultValue: 'summer' }, () =>
              h(TreeItem, { label: 'Photos', open: true }, () => h(TreeItem, { label: 'Summer', value: 'summer' })),
            ),
            h(SplitPane, { defaultValue: 30, label: 'Resize' }, { start: () => 'list', end: () => 'mail' }),
            h(SwipeReveal, {}, { trailing: () => h(SwipeAction, { destructive: true }, () => 'Delete'), default: () => h(ListItem, {}, () => 'Message') }),
            h(ContextMenu, {}, { menu: () => h(MenuItem, {}, () => 'Copy'), default: () => 'A photo' }),
            h(
              DrawerContainer,
              {},
              {
                drawer: () => h(NavDrawer, { label: 'Mail' }, () => h(NavDrawerItem, { href: '/' }, () => 'Inbox')),
                default: () => h('main', 'Messages'),
              },
            ),
            h(SlideGroup, {}, () => h(Chip, {}, () => 'Songs')),
            h(ListExpand, { summary: 'More', supporting: '3 rows' }, () => h(ListItem, {}, () => 'One')),
            h(EmptyState, { title: 'Nothing yet' }, { actions: () => h(Button, {}, () => 'Add'), default: () => 'Your photos go here.' }),
          ]);
      },
    });

    const html = await hydrate(Page);
    expect(html).toContain('<mn-slider value="30" label="Volume" class="mn-slider" defer-hydration>');
    expect(html).toContain('<mn-combobox name="city" value="mad" class="mn-combobox" defer-hydration>');
    expect(html).toMatch(/aria-selected="true"[^>]*>B</);
    expect(html).toMatch(/<div role="tabpanel"[^>]*hidden[^>]*>one</);
    expect(document.querySelector('[defer-hydration]')).toBeNull();
    expect(get('mn-slider input[type="range"]')).not.toBeNull();
    expect(get<HTMLInputElement>('mn-combobox input').value).toBe('Madrid');
    expect(get<HTMLInputElement>('mn-date-field input').value).toBe('12/21/2026');
    expect(get('mn-date-picker [aria-selected="true"]').textContent).toContain('15');
    expect(html).toContain('data-mn-value="sent" data-mn-selected class="mn-list-item"');
    expect([get('.mn-chip[aria-pressed="true"]').textContent, get('.mn-list-item[aria-selected="true"]').textContent]).toEqual(['Albums', 'Sent']);
    // The panes already have their shape, and the chosen item is marked once the script comes
    expect(html).toContain('--_split:30%');
    expect(get('.mn-tree-item[aria-selected="true"] .mn-tree-row').textContent).toBe('Summer');
    expect(get('.mn-split-pane .mn-drag-handle').getAttribute('aria-valuenow')).toBe('30');
    expect([get('.mn-search-view [data-mn-clear]').getAttribute('aria-label'), get('.mn-search-view [data-mn-clear]').hidden]).toEqual(['Clear', true]);
  });
});

describe('v-model and web components', () => {
  test('Slider supports v-model (number) and updates bidirectionally', async () => {
    const { Slider } = moni;
    const volume = ref(30);
    const heard: string[] = [];
    await mount(
      defineComponent({
        setup() {
          return () =>
            h('div', [
              h(Slider, {
                modelValue: volume.value,
                'onUpdate:modelValue': (next: string | number) => (volume.value = Number(next)),
                onInput: (e) => heard.push(`input ${e.currentTarget.value}`),
              }),
              h('output', String(volume.value)),
              h('button', { onClick: () => (volume.value = 80) }, 'loud'),
            ]);
        },
      }),
    );

    const slider = get<HTMLElement & { value: string }>('mn-slider');
    const range = slider.querySelector('input')!;
    range.value = '55';
    await fire(range, new Event('input', { bubbles: true }));
    expect(heard).toEqual(['input 55']);
    expect(volume.value).toBe(55);
    expect(get('output').textContent).toBe('55');
    await click(get('button'));
    expect(slider.value).toBe('80');
    expect(range.value).toBe('80');
  });

  test('a select says what is chosen, from the server and when it changes', async () => {
    const { Select } = moni;
    const options = [{ value: 'es', label: 'Spanish' }, { value: 'en', label: 'English' }];
    const language = ref<string>('');
    const app = defineComponent({
      setup() {
        return () =>
          h(Select, { label: 'Language', options, modelValue: language.value, 'onUpdate:modelValue': (next: string) => (language.value = next) });
      },
    });
    const shown = () => get('.mn-select-value').textContent;
    language.value = 'en';
    expect(await ssr(h(app))).toContain('class="mn-select-value">English<');
    language.value = '';
    await hydrate(app);
    expect(shown()).toBe('');

    await click(get('[role="combobox"]'));
    await click(document.querySelectorAll<HTMLElement>('[role="option"]')[0]!);
    expect([language.value, shown()]).toEqual(['es', 'Spanish']);
    language.value = 'en';
    await nextTick();
    expect(shown()).toBe('English');
    language.value = '';
    await nextTick();
    expect([shown(), get('.mn-field').hasAttribute('data-mn-filled')]).toEqual(['', false]);
  });

  test('controlled web components snap back when parent keeps its value', async () => {
    const { ButtonGroup, Button } = moni;
    const heard: string[] = [];
    await mount(
      defineComponent({
        setup() {
          return () =>
            h(
              ButtonGroup,
              { selectable: true, value: 'day', onChange: (e) => heard.push(...e.detail.values) },
              () => [h(Button, { value: 'day' }, () => 'Day'), h(Button, { value: 'week' }, () => 'Week')],
            );
        },
      }),
    );
    const [day, week] = document.querySelectorAll<HTMLElement>('.mn-button');
    await click(week!);
    expect(heard).toEqual(['week']);
    expect(day!.getAttribute('aria-checked')).toBe('true');
    expect(week!.getAttribute('aria-checked')).toBe('false');
  });

  test('uncontrolled web components keep user selection while updating classes and attributes', async () => {
    const { ButtonGroup, Button } = moni;
    const variant = ref<'standard' | 'connected'>('standard');
    await mount(
      defineComponent({
        setup() {
          return () =>
            h(
              ButtonGroup,
              { selectable: true, defaultValue: 'day', variant: variant.value, class: variant.value },
              () => [h(Button, { value: 'day' }, () => 'Day'), h(Button, { value: 'week' }, () => 'Week')],
            );
        },
      }),
    );
    const week = document.querySelectorAll<HTMLElement>('.mn-button')[1]!;
    await click(week);
    variant.value = 'connected';
    await nextTick();
    expect(week.getAttribute('aria-checked')).toBe('true');
    const el = get('mn-button-group');
    expect(el.getAttribute('variant')).toBe('connected');
    expect([...el.classList].sort()).toEqual(['connected', 'mn-button-group']);
  });

  test('preserves controlled value after form reset and accepts object props', async () => {
    const { Combobox, DatePicker, ScrollField } = moni;
    const minutes = ref('00');
    await mount(
      defineComponent({
        setup() {
          return () =>
            h('form', [
              h(ScrollField, {
                name: 'minutes',
                items: '00,15,30',
                modelValue: minutes.value,
                'onUpdate:modelValue': (v: string) => (minutes.value = v),
              }),
              h('button', { type: 'button', onClick: () => (minutes.value = '30') }, 'half'),
              h(DatePicker, { value: '2026-03-10', isDateDisabled: (date: Date) => date.getDate() === 12 }),
              h(Combobox, { multiple: true, defaultValues: ['a', 'b'], options: ['a', 'b', 'c'], label: 'Letters' }),
            ]);
        },
      }),
    );
    await click(get('button'));
    const field = get<HTMLElement & { value: string }>('mn-scroll-field');
    expect(field.value).toBe('30');
    expect(internalsOf(field).value).toBe('30');
    await fire(get('form'), new Event('reset', { bubbles: true }));
    await wait();
    expect(field.value).toBe('30');

    const day = [...document.querySelectorAll<HTMLElement>('mn-date-picker button')].find((el) => el.textContent?.trim() === '12')!;
    expect(day.getAttribute('aria-disabled') ?? String(day.hasAttribute('disabled'))).toBe('true');
    expect(get<HTMLInputElement>('mn-combobox input').value).toBe('a, b');
  });

  test('a tooltip with a title or buttons is a rich one', async () => {
    const { Tooltip, Button } = moni;
    await mount(
      defineComponent({
        setup() {
          return () =>
            h(
              Tooltip,
              { title: 'Warm filter' },
              { trigger: () => h(Button, {}, () => 'Warm'), default: () => 'Brings out the golds.', actions: () => h(Button, { variant: 'text' }, () => 'Apply') },
            );
        },
      }),
    );
    const tip = get('mn-tooltip');
    expect(tip.getAttribute('data-mn-variant')).toBe('rich');
    expect([...tip.children].map((el) => el.className)).toEqual(['mn-tooltip-title', 'mn-tooltip-actions']);
    expect(tip.textContent).toBe('Warm filterBrings out the golds.Apply');
  });

  test('changing text inside a web component does not remove nodes added by the element', async () => {
    const { Tooltip, Button } = moni;
    const text = ref('one');
    await mount(
      defineComponent({
        setup() {
          return () => h(Tooltip, {}, { trigger: () => h(Button, {}, () => '?'), default: () => text.value });
        },
      }),
    );
    const tip = get('mn-tooltip');
    const added = document.createElement('b');
    tip.prepend(added);
    text.value = 'two';
    await nextTick();
    expect(added.isConnected).toBe(true);
    expect(tip.textContent).toBe('two');
  });

  test('v-model works on Switch, Checkbox, Radio group, TextField, and NativeSelect', async () => {
    const { Checkbox, NativeSelect, Radio, Switch, TextField } = moni;
    const wifi = ref(false);
    const agreed = ref(false);
    const plan = ref('pro');
    const name = ref('Ada');
    const size = ref('m');

    await mount(
      defineComponent({
        setup() {
          return () =>
            h('div', [
              h(Switch, { modelValue: wifi.value, 'onUpdate:modelValue': (v: boolean) => (wifi.value = v) }, () => 'Wi-Fi'),
              h(Checkbox, { modelValue: agreed.value, 'onUpdate:modelValue': (v: boolean) => (agreed.value = v) }, () => 'Agree'),
              h(Radio, { name: 'plan', value: 'free', modelValue: plan.value, 'onUpdate:modelValue': (v) => (plan.value = String(v)) }, () => 'Free'),
              h(Radio, { name: 'plan', value: 'pro', modelValue: plan.value, 'onUpdate:modelValue': (v) => (plan.value = String(v)) }, () => 'Pro'),
              h(TextField, { label: 'Name', modelValue: name.value, 'onUpdate:modelValue': (v) => (name.value = String(v)) }),
              h(NativeSelect, {
                label: 'Size',
                options: ['S', { value: 'm', label: 'Medium' }, { value: 'l', label: 'Large' }],
                modelValue: size.value,
                'onUpdate:modelValue': (v: string) => (size.value = v),
              }),
            ]);
        },
      }),
    );

    const sw = get<HTMLInputElement>('input[role="switch"]');
    sw.checked = true;
    await fire(sw, new Event('change', { bubbles: true }));
    expect(wifi.value).toBe(true);

    const cb = get<HTMLInputElement>('.mn-checkbox input');
    cb.checked = true;
    await fire(cb, new Event('change', { bubbles: true }));
    expect(agreed.value).toBe(true);

    const [freeRadio, proRadio] = document.querySelectorAll<HTMLInputElement>('input[type="radio"]');
    expect(proRadio!.checked).toBe(true);
    freeRadio!.checked = true;
    await fire(freeRadio!, new Event('change', { bubbles: true }));
    expect(plan.value).toBe('free');

    const input = get<HTMLInputElement>('.mn-field-input');
    input.value = 'Grace';
    await fire(input, new Event('input', { bubbles: true }));
    expect(name.value).toBe('Grace');

    const sel = get<HTMLSelectElement>('select');
    sel.value = 'l';
    await fire(sel, new Event('change', { bubbles: true }));
    expect(size.value).toBe('l');
  });

  test('exposes the underlying main DOM element via template ref `.el`', async () => {
    const { Slider, TextField } = moni;
    const sliderRef = ref<{ el: (HTMLElement & { value: string }) | null } | null>(null);
    const fieldRef = ref<{ el: HTMLInputElement | null } | null>(null);
    await mount(
      defineComponent({
        setup() {
          return () =>
            h('div', [
              h(Slider, { ref: sliderRef, defaultValue: 10 }),
              h(TextField, { ref: fieldRef, label: 'Name' }),
            ]);
        },
      }),
    );
    expect(sliderRef.value?.el?.value).toBe('10');
    expect(fieldRef.value?.el?.localName).toBe('input');
  });
});

describe('Dialogs, sheets, fields, menus, and tabs', () => {
  test('a rail is part of the page until it is told when to open', async () => {
    const { NavItem, NavRail } = moni;
    const open = ref<boolean>();
    await mount(
      defineComponent({
        setup: () => () =>
          h(NavRail, { label: 'Mail', centered: true, open: open.value, 'onUpdate:open': (v: boolean) => (open.value = v) }, () =>
            h(NavItem, { href: '/', current: true }, { icon: () => '*', default: () => 'Inbox' }),
          ),
      }),
    );
    expect(get('.mn-nav-rail').localName).toBe('nav');
    open.value = true;
    await nextTick();
    const over = get<HTMLDialogElement>('dialog.mn-nav-rail');
    expect([over.open, over.hasAttribute('data-mn-centered')]).toEqual([true, true]);
    over.close();
    await nextTick();
    expect(open.value).toBe(false);
  });

  test('a search bar is a box to write in, or the button that opens the search, and an app bar holds it', async () => {
    const { AppBar, SearchBar } = moni;
    let presses = 0;
    await mount(
      defineComponent({
        setup: () => () => [
          h(AppBar, null, () => h(SearchBar, { interactive: true, placeholder: 'Search mail', onClick: () => void presses++ })),
          h(SearchBar, { label: 'Search mail', leading: false }),
        ],
      }),
    );
    const button = get('.mn-app-bar > .mn-search-bar');
    expect([button.localName, button.getAttribute('type'), button.textContent]).toEqual(['button', 'button', 'Search mail']);
    expect(button.parentElement!.children).toHaveLength(1);
    await click(button);
    expect(presses).toBe(1);
    const box = get('label.mn-search-bar');
    expect([box.children.length, box.querySelector('input')!.getAttribute('aria-label')]).toEqual([1, 'Search mail']);
  });

  test('Dialog supports v-model:open and Sheet toggles detents dynamically', async () => {
    const { Button, Dialog, Sheet } = moni;
    const open = ref(true);
    const detents = ref<SheetDetent[] | undefined>(['half', 'full']);
    await mount(
      defineComponent({
        setup() {
          return () =>
            h('div', [
              h(Button, { onClick: () => (open.value = true) }, () => 'Open'),
              h(
                Dialog,
                { open: open.value, 'onUpdate:open': (v: boolean) => (open.value = v), title: 'Delete it?' },
                () => 'No way back.',
              ),
              h(Sheet, { open: true, detents: detents.value }, () => '…'),
            ]);
        },
      }),
    );

    const dialog = get<HTMLDialogElement>('dialog.mn-dialog');
    expect(dialog.open).toBe(true);
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)!.textContent).toBe('Delete it?');
    dialog.close();
    await nextTick();
    expect(open.value).toBe(false);
    await click(get('button'));
    expect(dialog.open).toBe(true);

    expect(document.querySelectorAll('.mn-sheet-handle-button')).toHaveLength(1);
    detents.value = undefined;
    await nextTick();
    expect(document.querySelectorAll('.mn-sheet-handle-button')).toHaveLength(0);
  });

  test('SearchView has its text and whether it is open in the page', async () => {
    const { ListItem, SearchView } = moni;
    const open = ref(true);
    const text = ref('trip');
    const heard: string[] = [];
    await mount(() =>
      h(
        SearchView,
        {
          modelValue: open.value,
          'onUpdate:modelValue': (next: boolean) => (open.value = next),
          value: text.value,
          'onUpdate:value': (next: string) => (text.value = next),
          label: 'Look in the mail',
          onSelect: (event: CustomEvent<{ value: string }>) => heard.push(event.detail.value),
        },
        {
          recent: () => h(ListItem, { interactive: true }, () => 'lisbon'),
          default: () => [h(ListItem, { interactive: true, value: '1' }, () => 'Trip to Lisbon'), h(ListItem, { interactive: true, value: '2' }, () => 'Electricity bill')],
        },
      ),
    );
    const view = get<HTMLDialogElement>('dialog.mn-search-view');
    const input = get<HTMLInputElement>('.mn-search-view input');
    const rows = () => [...view.querySelectorAll<HTMLElement>('.mn-list-item')].filter((row) => !row.closest('[hidden]')).map((row) => row.textContent);
    expect([view.open, input.value, rows()]).toEqual([true, 'trip', ['Trip to Lisbon']]);
    await click(get('[data-mn-clear]'));
    expect([text.value, input.value, rows()]).toEqual(['', '', ['lisbon']]);
    input.value = 'bill';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await nextTick();
    expect([text.value, rows()]).toEqual(['bill', ['Electricity bill']]);
    text.value = 'lisbon';
    await nextTick();
    expect([input.value, rows()]).toEqual(['lisbon', ['Trip to Lisbon']]);
    await click(get('[data-mn-value="1"]'));
    expect([heard, open.value, view.open]).toEqual([['1'], false, false]);
    open.value = true;
    await nextTick();
    expect(view.open).toBe(true);
    // The arrow before the text closes it
    await click(get('.mn-search-view-header button'));
    expect([open.value, view.open]).toEqual([false, false]);
  });

  test('Tree, SplitPane and DrawerContainer keep what the user does in the page', async () => {
    const { DrawerContainer, NavDrawer, NavDrawerItem, SplitPane, Tree, TreeItem } = moni;
    const file = ref('summer');
    const part = ref(40);
    const isOpen = ref(false);
    await mount(() => [
      h(Tree, { label: 'Files', modelValue: file.value, 'onUpdate:modelValue': (next: string) => (file.value = next) }, () => [
        h(TreeItem, { label: 'Photos', open: true }, () => ['summer', 'winter'].map((value) => h(TreeItem, { key: value, label: value, value }))),
        // A `v-for` without anything is a leaf
        h(TreeItem, { label: 'Music' }, { default: () => [h(Fragment, [])] }),
      ]),
      h(SplitPane, { label: 'Resize', value: part.value, 'onUpdate:value': (next: number) => (part.value = next), max: 80 }, { start: () => 'list', end: () => 'mail' }),
      h(
        DrawerContainer,
        { mode: 'push', open: isOpen.value, 'onUpdate:open': (next: boolean) => (isOpen.value = next) },
        { drawer: () => h(NavDrawer, { label: 'Mail' }, () => h(NavDrawerItem, { href: '/' }, () => 'Inbox')), default: () => h('main', 'Messages') },
      ),
    ]);
    const marked = () => [...document.querySelectorAll('.mn-tree-item[aria-selected="true"]')].map((item) => item.textContent);
    const items = [...document.querySelectorAll<HTMLElement>('.mn-tree-item')];
    expect(items.map((item) => item.getAttribute('aria-expanded'))).toEqual(['true', null, null, null]);
    expect(marked()).toEqual(['summer']);
    await click(items[2]!.querySelector<HTMLElement>('.mn-tree-row')!);
    expect([file.value, marked()]).toEqual(['winter', ['winter']]);
    file.value = 'summer';
    await nextTick();
    expect(marked()).toEqual(['summer']);

    const handle = get('.mn-drag-handle');
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    await nextTick();
    expect([part.value, handle.getAttribute('aria-valuenow')]).toEqual([80, '80']);
    part.value = 25;
    await nextTick();
    expect([handle.getAttribute('aria-valuenow'), get('.mn-split-pane').style.getPropertyValue('--_split')]).toEqual(['25', '25%']);

    const drawer = get('.mn-drawer-container');
    expect(drawer.hasAttribute('data-mn-open')).toBe(false);
    isOpen.value = true;
    await nextTick();
    expect(drawer.hasAttribute('data-mn-open')).toBe(true);
  });

  test('SwipeReveal says when a row can leave, and ContextMenu opens the menu of its area', async () => {
    installPopovers(win);
    const { ContextMenu, ListItem, MenuItem, SwipeAction, SwipeReveal } = moni;
    const mails = ref(['Trip', 'Bill']);
    const heard: string[] = [];
    await mount(() => [
      ...mails.value.map((mail) =>
        h(
          SwipeReveal,
          {
            key: mail,
            onAction: (event: CustomEvent<{ action: string }>) => heard.push(`${mail} ${event.detail.action}`),
            onDismiss: (event: CustomEvent<{ finished: Promise<void> }>) =>
              void event.detail.finished.then(() => (mails.value = mails.value.filter((other) => other !== mail))),
          },
          { trailing: () => h(SwipeAction, { action: 'delete', destructive: true }, () => 'Delete'), default: () => h(ListItem, { interactive: true }, () => mail) },
        ),
      ),
      h(
        ContextMenu,
        { class: 'photo', onOpenChange: (event: CustomEvent<{ open: boolean }>) => heard.push(String(event.detail.open)) },
        { menu: () => h(MenuItem, {}, () => 'Copy'), default: () => 'A photo' },
      ),
    ]);
    await click(get('[data-mn-action="delete"]'));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect([heard.splice(0), mails.value, document.querySelectorAll('.mn-swipe-reveal').length]).toEqual([['Trip delete'], ['Bill'], 1]);

    const area = get('.photo');
    area.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 5, clientY: 5 }));
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect([(area.nextElementSibling as HTMLElement).matches('.mn-menu:popover-open') || get('.mn-menu').matches(':popover-open'), heard]).toEqual([true, ['true']]);
  });

  test('what a component tells comes as an event, also the ones that the browser does not know', async () => {
    const { Sheet, Stepper } = moni;
    const heard: string[] = [];
    const tell = (event: { type: string; currentTarget: HTMLElement; detail: object }) =>
      heard.push(`${event.type} ${event.currentTarget.localName} ${JSON.stringify(event.detail)}`);
    await mount(() => [
      h(Stepper, { steps: ['Address', 'Payment'], current: 0, onChange: tell }),
      h(Sheet, { open: true, detents: ['half', 'full'], onDetentChange: tell }, () => '…'),
    ]);
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(heard.splice(0)).toEqual(['detentchange dialog {"index":0,"detent":"half"}']);
    await click(document.querySelectorAll<HTMLElement>('.mn-step-button')[1]!);
    expect(heard).toEqual(['change ol {"index":1}']);
  });

  test('TextField handles native validation, page error override, counter, and clear button', async () => {
    const { IconButton, TextField } = moni;
    const text = ref('abc');
    const err = ref<string | undefined>(undefined);
    await mount(
      defineComponent({
        setup() {
          return () =>
            h('form', [
              h(
                TextField,
                {
                  label: 'Search',
                  modelValue: text.value,
                  'onUpdate:modelValue': (v) => (text.value = String(v)),
                  error: err.value,
                  required: true,
                  maxlength: 10,
                  counter: true,
                },
                {
                  trailing: () => h(IconButton, { label: 'Clear', 'data-mn-clear': '' }, () => '×'),
                },
              ),
            ]);
        },
      }),
    );

    expect(get('[data-mn-counter]').textContent).toBe('3 / 10');
    const clear = get<HTMLButtonElement>('[data-mn-clear]');
    expect(clear.hidden).toBe(false);
    await click(clear);
    expect(text.value).toBe('');
    expect(get('[data-mn-counter]').textContent).toBe('0 / 10');
    expect(clear.hidden).toBe(true);

    const input = get<HTMLInputElement>('input');
    input.setCustomValidity('Fill it in');
    await fire(input, new Event('invalid', { cancelable: true }));
    expect(get('[data-mn-error-msg]').textContent).toBe('Fill it in');

    err.value = 'Already taken';
    await nextTick();
    expect(get('[data-mn-error-msg]').textContent).toBe('Already taken');

    err.value = undefined;
    await nextTick();
    expect(get('[data-mn-error-msg]').textContent).toBe('Fill it in');
  });

  test('DateField keeps its date in the page, whole or by its ends', async () => {
    const { DateField } = moni;
    const day = ref('2026-12-21');
    const [from, to] = [ref('2026-12-21'), ref('2026-12-28')];
    await mount(
      defineComponent({
        setup() {
          return () => [
            h(DateField, {
              label: 'Day',
              locale: 'en-US',
              clearable: true,
              modelValue: day.value,
              'onUpdate:modelValue': (next: string) => (day.value = next),
            }),
            h(DateField, {
              label: 'Trip',
              locale: 'en-US',
              mode: 'range',
              valueStart: from.value,
              valueEnd: to.value,
              'onUpdate:valueStart': (next: string) => (from.value = next),
              'onUpdate:valueEnd': (next: string) => (to.value = next),
            }),
          ];
        },
      }),
    );
    const [one, both] = document.querySelectorAll<HTMLInputElement>('input');
    const write = async (input: HTMLInputElement, text: string) => {
      input.value = text;
      await fire(input, new Event('input', { bubbles: true }));
      await fire(input, new Event('change', { bubbles: true }));
    };
    await write(one!, '1/5/27');
    expect([one!.value, day.value]).toEqual(['01/05/2027', '2027-01-05']);
    await write(one!, 'tomorrow');
    expect([one!.value, day.value]).toEqual(['tomorrow', '']);
    expect(get('.mn-field').hasAttribute('data-mn-error')).toBe(true);
    day.value = '2027-02-03';
    await nextTick();
    expect(one!.value).toBe('02/03/2027');
    expect(get('.mn-field').hasAttribute('data-mn-error')).toBe(false);

    expect(both!.value).toBe('12/21/2026 – 12/28/2026');
    await write(both!, '1/5/27 – 1/9/27');
    expect([from.value, to.value]).toEqual(['2027-01-05', '2027-01-09']);
    to.value = '2027-01-15';
    await nextTick();
    expect(both!.value).toBe('01/05/2027 – 01/15/2027');
  });

  test('ChipSet and List give one value or several, and the page takes away what has a cross', async () => {
    const { Chip, ChipSet, List, ListItem } = moni;
    const people = ref(['Ana', 'Bruno']);
    const when = ref('later');
    const kinds = ref<string[]>(['song']);
    const folder = ref('inbox');
    const photos = ref<string[]>(['a']);
    const days = ref(['today', 'week']);
    await mount(
      defineComponent({
        setup() {
          return () => [
            h(
              ChipSet,
              { id: 'to', 'aria-label': 'To', onRemove: (e) => (people.value = people.value.filter((name) => name !== e.detail.value)) },
              () => people.value.map((name) => h(Chip, { key: name, removable: true }, () => name)),
            ),
            h(ChipSet, { id: 'when', 'aria-label': 'When', selectable: true, modelValue: when.value, 'onUpdate:modelValue': (next: string) => (when.value = next) }, () =>
              days.value.map((day) => h(Chip, { key: day, value: day }, () => day)),
            ),
            h(ChipSet, { id: 'kinds', multiple: true, 'aria-label': 'Kinds', modelValue: kinds.value, 'onUpdate:modelValue': (next: string[]) => (kinds.value = next) }, () => [
              h(Chip, { value: 'song' }, () => 'Songs'),
              h(Chip, { value: 'album' }, () => 'Albums'),
            ]),
            h(List, { id: 'folders', label: 'Folders', selectable: true, modelValue: folder.value, 'onUpdate:modelValue': (next: string) => (folder.value = next) }, () => [
              h(ListItem, { value: 'inbox' }, () => 'Inbox'),
              h(ListItem, { value: 'sent' }, () => 'Sent'),
            ]),
            h(List, { id: 'photos', label: 'Photos', selectable: true, multiple: true, values: photos.value, 'onUpdate:values': (next: string[]) => (photos.value = next) }, () =>
              ['a', 'b', 'c'].map((id) => h(ListItem, { key: id, value: id }, () => id)),
            ),
          ];
        },
      }),
    );
    const chosen = (root: string) =>
      [...document.querySelectorAll(`${root} > :is([aria-pressed="true"], [aria-checked="true"], [aria-selected="true"])`)].map((el) => el.getAttribute('data-mn-value'));

    await click(get('#to .mn-chip-remove'));
    expect([people.value, document.querySelectorAll('#to .mn-chip').length]).toEqual([['Bruno'], 1]);

    expect(chosen('#when')).toEqual([]);
    days.value = [...days.value, 'later'];
    await nextTick();
    await wait();
    expect(chosen('#when')).toEqual(['later']);
    await click(get('#when > :first-child'));
    await click(get('#kinds > :last-child'));
    expect([when.value, chosen('#when'), kinds.value, chosen('#kinds')]).toEqual(['today', ['today'], ['song', 'album'], ['song', 'album']]);

    await click(get('#folders > :last-child'));
    await click(get('#photos > :last-child'));
    expect([folder.value, chosen('#folders'), photos.value, chosen('#photos')]).toEqual(['sent', ['sent'], ['a', 'c'], ['a', 'c']]);
    photos.value = ['b'];
    folder.value = 'inbox';
    await nextTick();
    expect([chosen('#folders'), chosen('#photos')]).toEqual([['inbox'], ['b']]);
  });

  test('NumberField follows every key, and MaskedField gives the text with its marks', async () => {
    const { MaskedField, NumberField } = moni;
    const price = ref<number | null>(1234.5);
    const card = ref('1234');
    await mount(
      defineComponent({
        setup() {
          return () => [
            h(NumberField, {
              label: 'Price',
              locale: 'en-US',
              currency: 'USD',
              modelValue: price.value,
              'onUpdate:modelValue': (next: number | null) => (price.value = next),
            }),
            h(MaskedField, {
              label: 'Card',
              mask: '0000 0000',
              modelValue: card.value,
              'onUpdate:modelValue': (next: string) => (card.value = next),
            }),
          ];
        },
      }),
    );
    const [number, masked] = document.querySelectorAll<HTMLInputElement>('input');
    const write = async (input: HTMLInputElement, text: string) => {
      input.value = text;
      await fire(input, new Event('input', { bubbles: true }));
    };
    expect(number!.value).toBe('$1,234.50');
    number!.focus();
    await write(number!, '7.');
    await write(number!, '7.5');
    expect([number!.value, price.value]).toEqual(['7.5', 7.5]);
    await write(number!, 'seven');
    await fire(number!, new Event('change', { bubbles: true }));
    expect([number!.value, price.value, get('.mn-field').hasAttribute('data-mn-error')]).toEqual(['seven', null, true]);
    price.value = 20;
    await nextTick();
    expect([number!.value, get('.mn-field').hasAttribute('data-mn-error')]).toEqual(['20', false]);

    expect(masked!.value).toBe('1234');
    await write(masked!, '12345x');
    expect([masked!.value, card.value]).toEqual(['1234 5', '1234 5']);
    card.value = '87654321';
    await nextTick();
    expect(masked!.value).toBe('8765 4321');
  });

  test('a busy button takes no presses', async () => {
    const isLoading = ref(true);
    const pressed: string[] = [];
    await mount(
      defineComponent(() => () => [
        h(moni.Button, { loading: isLoading.value, onClick: () => pressed.push('save') }, () => 'Save'),
        h(moni.IconButton, { label: 'Reload', loading: isLoading.value, onClick: () => pressed.push('reload') }, () => '↻'),
      ]),
    );
    const [save, reload] = document.querySelectorAll('button');
    expect(save!.getAttribute('aria-busy')).toBe('true');
    expect(save!.textContent).toBe('Save');
    await click(save!);
    await click(reload!);
    expect(pressed).toEqual([]);
    isLoading.value = false;
    await nextTick();
    await click(save!);
    await click(reload!);
    expect(pressed).toEqual(['save', 'reload']);
  });

  test('Menu links to trigger slot, also inside another menu; Tabs support v-model and arrow keys', async () => {
    const { Button, Menu, MenuItem, Tab, TabList, TabPanel, Tabs } = moni;
    const on = ref(true);
    const activeTab = ref('my mail');
    const heard: string[] = [];

    await mount(
      defineComponent({
        setup() {
          return () =>
            h('div', [
              h(
                Menu,
                {},
                {
                  trigger: () => h(Button, {}, () => 'View'),
                  default: () => [
                    h(MenuItem, { checked: on.value, onClick: () => (on.value = !on.value) }, () => 'Ruler'),
                    h(
                      Menu,
                      {},
                      {
                        trigger: () => h(MenuItem, {}, () => 'Zoom'),
                        default: () => h(MenuItem, {}, () => '100 %'),
                      },
                    ),
                  ],
                },
              ),
              h(
                Tabs,
                {
                  modelValue: activeTab.value,
                  'onUpdate:modelValue': (v: string) => {
                    activeTab.value = v;
                    heard.push(v);
                  },
                },
                () => [
                  h(TabList, { label: 'Mailbox' }, () => [
                    h(Tab, { value: 'my mail' }, () => 'Mail'),
                    h(Tab, { value: 'saved' }, () => 'Saved'),
                    h(Tab, { value: 'old', disabled: true }, () => 'Old'),
                  ]),
                  h(TabPanel, { value: 'my mail' }, () => 'one'),
                  h(TabPanel, { value: 'saved' }, () => 'two'),
                ],
              ),
            ]);
        },
      }),
    );

    const menu = get('.mn-menu');
    expect(get('button').getAttribute('popovertarget')).toBe(menu.id);
    const ruler = menu.querySelector<HTMLElement>('[role="menuitemcheckbox"]')!;
    await click(ruler);
    expect(ruler.getAttribute('aria-checked')).toBe('false');
    const zoom = [...menu.querySelectorAll('.mn-menu-item')].find((item) => item.textContent === 'Zoom')!;
    expect(zoom.getAttribute('popovertarget')).toBe(menu.querySelector('.mn-menu')!.id);
    expect(zoom.getAttribute('aria-haspopup')).toBe('menu');

    const [mail, saved] = document.querySelectorAll<HTMLElement>('[role="tab"]');
    const panelOf = (tab: HTMLElement) => document.getElementById(tab.getAttribute('aria-controls')!)!;
    expect(panelOf(mail!).hidden).toBe(false);
    expect(panelOf(saved!).hidden).toBe(true);
    await click(saved!);
    expect(activeTab.value).toBe('saved');
    expect(panelOf(saved!).hidden).toBe(false);
    saved!.focus();
    await fire(saved!, new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(activeTab.value).toBe('my mail');
    expect(document.activeElement).toBe(mail!);
    expect(heard).toEqual(['saved', 'my mail']);
  });
});

describe('DataTable and Paginator', () => {
  const PEOPLE = [
    { id: 'a', name: 'Ana', age: 31 },
    { id: 'b', name: 'Eva', age: 9 },
    { id: 'c', name: 'Leo', age: 120 },
  ];
  const COLUMNS = [
    { key: 'name', label: 'Name' },
    { key: 'age', label: 'Age', numeric: true },
  ];
  const names = () => [...document.querySelectorAll('tbody tr')].map((tr) => tr.querySelector('td:not(.mn-data-table-check-cell)')!.textContent);
  const search = async (text: string) => {
    const input = get<HTMLInputElement>('input[type="search"]');
    input.value = text;
    await fire(input, new Event('input', { bubbles: true }));
    return input;
  };
  const check = async (box: HTMLInputElement) => {
    box.checked = !box.checked;
    await fire(box, new Event('change', { bubbles: true }));
  };

  test('works by itself, and only its own `change` goes further up', async () => {
    const heard: DataTableDetail[] = [];
    let further = 0;
    await mount(
      defineComponent({
        setup: () => () =>
          h('div', { onChange: () => further++, onInput: () => (further += 100) }, [
            h(moni.DataTable, { label: 'People', columns: COLUMNS, rows: PEOPLE, searchable: true, selectable: true, columnMenu: true, pageSizes: [2, 5], onChange: (e) => heard.push(e.detail) }),
          ]),
      }),
    );
    expect(names()).toEqual(['Ana', 'Eva']);
    await click(document.querySelectorAll<HTMLButtonElement>('thead button')[1]!);
    expect(names()).toEqual(['Eva', 'Ana']);
    expect(heard[0]).toMatchObject({ reason: 'sort', sortKey: 'age', count: 3, pageCount: 2 });
    const box = await search('a ');
    expect([names(), box.value, get('[role="status"]').textContent]).toEqual([['Eva', 'Ana'], 'a ', '2 rows']);
    await check(get<HTMLInputElement>('tbody input'));
    expect(heard.at(-1)).toMatchObject({ reason: 'select', selected: ['b'] });
    expect(get<HTMLInputElement>('thead input').indeterminate).toBe(true);
    await search('');
    await click(get('[role="menuitemcheckbox"]'));
    expect(names()).toEqual(['9', '31']);
    const size = get<HTMLSelectElement>('select');
    size.value = '5';
    await fire(size, new Event('change', { bubbles: true }));
    expect(heard.map(({ reason }) => reason)).toEqual(['sort', 'search', 'select', 'search', 'columns', 'page']);
    expect(further).toBe(6);
  });

  test('`v-model:state` keeps it in the page, and slots draw the cells', async () => {
    const state = ref<Partial<DataTableState>>({ sortKey: 'age' });
    await mount(
      defineComponent({
        setup: () => () =>
          h(
            moni.DataTable,
            { label: 'People', columns: COLUMNS, rows: PEOPLE, selectable: true, state: state.value, 'onUpdate:state': (next: DataTableState) => (state.value = next) },
            { 'cell-name': ({ row }: { row: (typeof PEOPLE)[number] }) => h('b', row.name.toUpperCase()), actions: () => h('i', 'New'), empty: () => 'Nobody' },
          ),
      }),
    );
    expect(names()).toEqual(['EVA', 'ANA', 'LEO']);
    expect(get('tbody b').textContent).toBe('EVA');
    expect(get('.mn-data-table-toolbar').innerHTML).toContain('<i>New</i>');
    await click(document.querySelectorAll<HTMLButtonElement>('thead button')[1]!);
    expect(state.value.sortDirection).toBe('descending');
    expect(names()).toEqual(['LEO', 'ANA', 'EVA']);
    state.value = { query: 'zzz' };
    await nextTick();
    expect(names()).toEqual(['Nobody']);
  });

  test('what the page does not take stays as it was', async () => {
    await mount(defineComponent({ setup: () => () => h(moni.DataTable, { label: 'People', columns: COLUMNS, rows: PEOPLE, selectable: true, state: { selected: ['a'] } }) }));
    const boxes = () => [...document.querySelectorAll<HTMLInputElement>('tbody input')];
    await check(boxes()[1]!);
    expect(boxes().map((box) => box.checked)).toEqual([true, false, false]);
  });

  test('with `total`, it waits for the typing and says that it is busy until there are other rows', async () => {
    const heard: DataTableDetail[] = [];
    const rows = ref(PEOPLE.slice(0, 2));
    await mount(defineComponent({ setup: () => () => h(moni.DataTable, { label: 'People', columns: COLUMNS, rows: rows.value, total: 3, pageSize: 2, searchable: true, onChange: (e) => heard.push(e.detail) }) }));
    const busy = () => get('[role="region"]').getAttribute('aria-busy');
    await search('l');
    const box = await search('le');
    expect([box.value, heard]).toEqual(['le', []]);
    await wait(280);
    expect(heard).toHaveLength(1);
    expect([heard[0]!.query, busy()]).toEqual(['le', 'true']);
    // Changed in place, it is another list too
    rows.value.splice(0, 2, PEOPLE[2]!);
    await nextTick();
    expect([names(), box.value, busy()]).toEqual([['Leo'], 'le', null]);
  });

  test('a server draws it whole, with the size of page that was chosen', async () => {
    const html = await hydrate(
      defineComponent({ setup: () => () => h(moni.DataTable, { label: 'People', columns: COLUMNS, rows: PEOPLE, selectable: true, columnMenu: true, pageSizes: [1, 2], defaultState: { pageSize: 2, sortKey: 'name', sortDirection: 'descending', selected: ['c'] } }) }),
    );
    expect(html).toContain('<option value="2" selected>2</option>');
    expect(names()).toEqual(['Leo', 'Eva']);
    expect(get<HTMLInputElement>('thead input').indeterminate).toBe(true);
    await click(get<HTMLButtonElement>('button[aria-label="Next page"]'));
    expect(names()).toEqual(['Ana']);
  });

  test('`v-model` of the paginator is the page, and `v-model:pageSize` the size', async () => {
    const page = ref(2);
    const pageSize = ref(10);
    await mount(
      defineComponent({
        setup: () => () =>
          h(moni.Paginator, {
            count: 95,
            pageSizes: [10, 20],
            modelValue: page.value,
            'onUpdate:modelValue': (next: number) => (page.value = next),
            pageSize: pageSize.value,
            'onUpdate:pageSize': (next: number) => (pageSize.value = next),
          }),
      }),
    );
    const at = () => get('[aria-live]').textContent;
    expect(at()).toBe('11–20 of 95');
    await click(get<HTMLButtonElement>('button[aria-label="Next page"]'));
    expect([page.value, at()]).toEqual([3, '21–30 of 95']);
    const size = get<HTMLSelectElement>('select');
    size.value = '20';
    await fire(size, new Event('change', { bubbles: true }));
    expect([page.value, pageSize.value, at()]).toEqual([2, 20, '21–40 of 95']);
  });
});

describe('Lists from the page', () => {
  test('the table follows its rows, given again or changed in place', async () => {
    const rows = ref([{ id: '1', n: 'old' }]);
    await mount(defineComponent({ setup: () => () => h(moni.DataTable, { label: 'N', columns: [{ key: 'n', label: 'N' }], rows: rows.value }) }));
    const names = () => [...document.querySelectorAll('tbody tr:not([data-mn-empty-row]) td')].map((td) => td.textContent);
    rows.value = [{ id: '1', n: 'new' }];
    await nextTick();
    expect(names()).toEqual(['new']);
    rows.value.push({ id: '2', n: 'more' });
    await nextTick();
    expect(names()).toEqual(['new', 'more']);
    rows.value[0]!.n = 'other';
    await nextTick();
    expect(names()).toEqual(['other', 'more']);
  });

  test('`v-model:open` follows the keys that open the palette', async () => {
    const open = ref(false);
    await mount(
      defineComponent({
        setup: () => () => h(moni.CommandPalette, { open: open.value, 'onUpdate:open': (v: boolean) => (open.value = v), items: [{ id: 'a', label: 'A' }] }),
      }),
    );
    const keys = () => fire(document.body, new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    await keys();
    expect(open.value).toBe(true);
    open.value = false;
    await nextTick();
    expect(get<HTMLDialogElement>('dialog').open).toBe(false);
  });
});

describe('`v-model` as in the tags of Vue', () => {
  test('several checkboxes share a list', async () => {
    const chosen = ref<string[]>(['b']);
    await mount(
      defineComponent({
        setup: () => () =>
          ['a', 'b'].map((value) =>
            h(moni.Checkbox, { value, modelValue: chosen.value, 'onUpdate:modelValue': (v) => (chosen.value = v as string[]) }, () => value),
          ),
      }),
    );
    const [a, b] = document.querySelectorAll<HTMLInputElement>('input');
    expect([a!.checked, b!.checked]).toEqual([false, true]);
    await click(a!);
    expect(chosen.value).toEqual(['b', 'a']);
    await click(b!);
    expect(chosen.value).toEqual(['a']);
    expect([a!.checked, b!.checked]).toEqual([true, false]);
  });

  test('`trim`, `number` and `lazy`', async () => {
    const heard: unknown[] = [];
    const field = (label: string, modelModifiers: Record<string, true>) =>
      h(moni.TextField, { label, modelValue: '', modelModifiers, 'onUpdate:modelValue': (v: unknown) => heard.push(v) } as never);
    await mount(defineComponent({ setup: () => () => [field('A', { trim: true, number: true }), field('B', { lazy: true })] }));
    const [a, b] = document.querySelectorAll<HTMLInputElement>('input');
    expect(a!.hasAttribute('modelmodifiers')).toBe(false);
    a!.value = ' 12.5 ';
    await fire(a!, new Event('input', { bubbles: true }));
    a!.value = ' ana ';
    await fire(a!, new Event('input', { bubbles: true }));
    b!.value = 'x';
    await fire(b!, new Event('input', { bubbles: true }));
    expect(heard).toEqual([12.5, 'ana']);
    await fire(b!, new Event('change', { bubbles: true }));
    expect(heard).toEqual([12.5, 'ana', 'x']);
  });
});

test('useEnhancer runs any core behavior and cleans up on unmount', async () => {
  const { useEnhancer } = moni;
  let running = 0;
  const app = await mount(
    defineComponent({
      setup() {
        const treeRef = useEnhancer<HTMLUListElement>((el) => {
          running++;
          const undo = enhanceTree(el);
          return () => {
            running--;
            undo();
          };
        });
        return () => h('ul', { ref: treeRef, class: 'mn-tree' });
      },
    }),
  );
  expect(running).toBe(1);
  expect(get('.mn-tree').getAttribute('role')).toBe('tree');
  app.unmount();
  await nextTick();
  expect(running).toBe(0);
});
