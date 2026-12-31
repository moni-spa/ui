/** The React package as an app uses it: on the server, on taking over its page, and with values of its own. */
import { afterAll, afterEach, beforeEach, describe, expect, spyOn, test } from 'bun:test';
import { Window } from 'happy-dom';
import type { DataTableColumn, DataTableDetail, DataTableState, ElementEvent } from '../packages/react/src/index.ts';
import { installElementInternals, internalsOf } from './helpers/element-internals.ts';
import { installPopovers } from './helpers/popovers.ts';
import { wait } from './helpers/wait.ts';

// React looks at the page when it loads
const win = new Window({ url: 'http://localhost/' });
win.happyDOM.settings.device.prefersReducedMotion = 'reduce';
installElementInternals(win);
const names = ['document', 'navigator', 'HTMLElement', 'HTMLButtonElement', 'HTMLDialogElement', 'HTMLInputElement', 'HTMLSlotElement', 'HTMLIFrameElement', 'Element', 'Node', 'customElements', 'Event', 'CustomEvent', 'KeyboardEvent', 'MouseEvent', 'PointerEvent', 'FocusEvent', 'InputEvent', 'FormData', 'MutationObserver', 'DocumentFragment', 'Text'] as const;
const globals = () => {
  // The `CSS` of happy-dom says that it knows `:user-invalid`, and it does not
  Object.assign(globalThis, { window: win, IS_REACT_ACT_ENVIRONMENT: true, CSS: undefined });
  for (const name of names) Object.assign(globalThis, { [name]: win[name as keyof Window] });
  for (const name of ['matchMedia', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame'] as const) {
    Object.assign(globalThis, { [name]: (win[name] as (...args: never[]) => unknown).bind(win) });
  }
};
globals();

const { act, createRef, StrictMode, useState } = await import('react');
const { createRoot, hydrateRoot } = await import('react-dom/client');
const { renderToString, renderToStaticMarkup } = await import('react-dom/server');
const moni = await import('../packages/react/src/index.ts');
const parts = await import('../packages/elements/src/frameworks/parts.ts');
const { configureMoni, enhanceTree } = await import('../packages/core/src/index.ts');
// On registering a tag, happy-dom puts new elements in the place of the old ones, and React would lose them.
// Browsers keep the same ones: scripts/qa-browsers.ts registers them afterwards, as an app does
(await import('../packages/elements/src/index.ts')).defineElements();

let host: HTMLElement;
let roots: Array<{ unmount(): void }> = [];
let complaints: ReturnType<typeof spyOn<Console, 'error'>>;

beforeEach(() => {
  globals();
  configureMoni({ prefix: 'mn', defaults: { button: {} }, labels: { required: '' } });
  host = document.createElement('div');
  document.body.replaceChildren(host);
  complaints = spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(async () => {
  for (const root of roots.splice(0)) await act(async () => root.unmount());
  const said = complaints.mock.calls.map((call) => call.map(String).join(' ').slice(0, 300));
  complaints.mockRestore();
  expect(said).toEqual([]);
});

// The other files run in this same process
afterAll(() => void configureMoni({ labels: { required: 'Required' } }));

async function show(node: React.ReactNode, strict = true) {
  const root = createRoot(host);
  roots.push(root);
  const draw = (next: React.ReactNode) => act(async () => root.render(strict ? <StrictMode>{next}</StrictMode> : next));
  await draw(node);
  return draw;
}
/** What a server sends, taken over by the browser. */
async function hydrate(node: React.ReactNode) {
  const html = renderToString(<StrictMode>{node}</StrictMode>);
  host.innerHTML = html;
  await act(async () => {
    roots.push(hydrateRoot(host, <StrictMode>{node}</StrictMode>));
  });
  return html;
}
const get = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const click = (el: HTMLElement) => act(async () => el.click());
const fire = (el: HTMLElement, event: Event) => act(async () => void el.dispatchEvent(event));

describe('Every part', () => {
  test('has its component, with the same name', () => {
    const drawn = Object.values(parts).filter((part): part is { name: string; draw: () => void } => typeof part === 'object' && 'draw' in part);
    expect(drawn.length).toBeGreaterThan(50);
    for (const { name } of drawn) {
      const component = moni[name as keyof typeof moni] as { displayName?: string } | undefined;
      expect(component?.displayName, name).toBe(name);
    }
  });
});

describe('HTML', () => {
  const { Badge, Button, Card, CardAction, Chip, Icon, IconButton, ListItem, NavItem, Switch } = moni;
  const html = (node: React.ReactNode) => renderToStaticMarkup(node);

  test('is the documented one', () => {
    expect(html(<Button variant="tonal" size="m">Save</Button>)).toBe(
      '<button data-mn-variant="tonal" data-mn-size="m" type="button" class="mn-button">Save</button>',
    );
    expect(html(<IconButton label="Close" width="wide" pressed={false} />)).toBe(
      '<button data-mn-width="wide" type="button" aria-label="Close" aria-pressed="false" class="mn-button mn-icon-button"></button>',
    );
    expect(html(<ListItem supporting="3 songs" trailing="12:40">Mix</ListItem>)).toBe(
      '<div class="mn-list-item"><span class="mn-list-item-body"><span class="mn-list-item-headline">Mix</span>' +
        '<span class="mn-list-item-supporting">3 songs</span></span><span class="mn-list-item-trailing">12:40</span></div>',
    );
    expect(html(<Badge content={0 > 1 && 3}>★</Badge>)).toContain('hidden=""');
    expect(html(<Badge content={3}>★</Badge>)).toBe(
      '<span class="mn-badge-anchor">★<span data-mn-position="top-end" aria-hidden="true" class="mn-badge">3</span></span>',
    );
    expect(html(<Switch defaultChecked icons="both">Wi-Fi</Switch>)).toBe(
      '<label data-mn-icons="both" class="mn-switch"><input type="checkbox" role="switch" checked=""/>Wi-Fi</label>',
    );
    expect(html(<Icon path="M0 0h24v24H0z" size={18} />)).toContain('width="18" height="18"');
  });

  test('takes the attributes, the class and the style of the page', () => {
    expect(html(<Card variant="filled" className="mine" id="a" style={{ margin: 4 }}>x</Card>)).toBe(
      '<div data-mn-variant="filled" class="mn-card mine" id="a" style="margin:4px">x</div>',
    );
    // In one with a node around, the class goes to that node and the rest to the control
    expect(html(<Switch className="mine" name="wifi" />)).toBe(
      '<label class="mn-switch mine"><input type="checkbox" role="switch" name="wifi"/></label>',
    );
  });

  test('a busy button takes no presses', async () => {
    const pressed: string[] = [];
    const buttons = (loading: boolean) => (
      <>
        <Button loading={loading} onClick={() => pressed.push('save')}>Save</Button>
        <IconButton label="Reload" loading={loading} onClick={() => pressed.push('reload')}>↻</IconButton>
      </>
    );
    const draw = await show(buttons(true));
    const [save, reload] = document.querySelectorAll('button');
    expect(save!.getAttribute('aria-busy')).toBe('true');
    expect(save!.innerHTML).toBe('Save');
    await click(save!);
    await click(reload!);
    expect(pressed).toEqual([]);
    await draw(buttons(false));
    await click(save!);
    await click(reload!);
    expect(pressed).toEqual(['save', 'reload']);
  });

  test('is a link with an address, and one that is off goes nowhere', () => {
    expect(html(<Button href="/a">A</Button>)).toBe('<a href="/a" class="mn-button">A</a>');
    expect(html(<Button href="/a" disabled>A</Button>)).toBe('<a role="link" aria-disabled="true" class="mn-button">A</a>');
    expect(html(<CardAction label="Open" />)).toBe('<button aria-label="Open" type="button" class="mn-card-action"></button>');
    const RouterLink = ({ to, ...rest }: { to: string } & React.ComponentProps<'a'>) => <a href={`#${to}`} {...rest} />;
    expect(html(<NavItem as={RouterLink} to="/home" icon="i" current>Home</NavItem>)).toBe(
      '<a href="#/home" aria-current="page" class="mn-nav-item"><span class="mn-nav-item-pill">i</span><span>Home</span></a>',
    );
  });

  test('follows the prefix and the defaults of the page', () => {
    configureMoni({ prefix: 'acme', defaults: { button: { variant: 'outlined' } } });
    expect(html(<Button>A</Button>)).toBe('<button data-acme-variant="outlined" type="button" class="acme-button">A</button>');
    expect(html(<Button variant="text">A</Button>)).toContain('data-acme-variant="text"');
  });

  test('gives a chip its cross only when it can be removed', () => {
    expect(html(<Chip selected>Rock</Chip>)).toBe('<button type="button" aria-pressed="true" class="mn-chip"><span>Rock</span></button>');
    expect(html(<Chip onRemove={() => {}}>Rock</Chip>)).toContain('aria-label="Remove" class="mn-chip-remove"');
  });
});

describe('A page drawn on a server', () => {
  test('is taken over without complaints, node by node', async () => {
    const { AppBar, Button, Carousel, CarouselItem, Chip, ChipSet, Combobox, ContextMenu, DateField, DatePicker, Dialog, DrawerContainer, EmptyState, List, ListExpand, ListItem, MaskedField, Menu, MenuItem, NavDrawer, NavDrawerItem, NumberField, SearchView, Sheet, SlideGroup, Slider, SplitButton, SplitPane, SwipeAction, SwipeReveal, Tab, TabList, TabPanel, Tabs, TextField, Tooltip, Tree, TreeItem } = moni;
    const page = (
      <>
        <AppBar title="Inbox" scrollBehavior="elevate" />
        <Slider defaultValue={30} label="Volume" />
        <DatePicker value="2026-03-15" min="2026-03-01" locale="en" />
        <Combobox label="City" options={[{ value: 'mad', label: 'Madrid' }]} defaultValue="mad" name="city" clearable />
        <DateField label="Date" defaultValue="2026-12-21" name="when" locale="en-US" clearable />
        <NumberField label="Price" defaultValue={12.5} name="price" locale="en-US" currency="USD" />
        <MaskedField label="Card" mask="0000 0000" defaultValue="12345678" />
        <ChipSet multiple defaultValues={['album']} aria-label="Kinds">
          <Chip value="song">Songs</Chip>
          <Chip value="album">Albums</Chip>
        </ChipSet>
        <List label="Folders" selectable check="end" defaultValue="sent" name="folder">
          <ListItem value="inbox">Inbox</ListItem>
          <ListItem value="sent" selected>
            Sent
          </ListItem>
        </List>
        <Carousel controls index={1}>
          <CarouselItem>1</CarouselItem>
          <CarouselItem>2</CarouselItem>
        </Carousel>
        <TextField label="Name" helper="As in your ID" required maxLength={20} counter />
        <Menu trigger={<Button>More</Button>}>
          <MenuItem>Edit</MenuItem>
        </Menu>
        <SplitButton menuLabel="More ways to send" menu={<MenuItem>Later</MenuItem>}>Send</SplitButton>
        <Tooltip trigger={<Button>Help</Button>}>Short information</Tooltip>
        <Tabs defaultValue="b">
          <TabList label="Mailbox">
            <Tab value="a">A</Tab>
            <Tab value="b">B</Tab>
          </TabList>
          <TabPanel value="a">one</TabPanel>
          <TabPanel value="b">two</TabPanel>
        </Tabs>
        <Dialog open={false} title="Delete it?" actions={<Button>Yes</Button>}>It cannot be undone.</Dialog>
        <Sheet open={false} title="Filters" detents={['half', 'full']}>…</Sheet>
        <SearchView open={false} label="Look in the mail" recent={<ListItem interactive>bills</ListItem>}>
          <ListItem interactive>Trip to Lisbon</ListItem>
        </SearchView>
        <Tree label="Files" defaultValue="summer">
          <TreeItem label="Photos" open>
            <TreeItem label="Summer" value="summer" />
          </TreeItem>
        </Tree>
        <SplitPane start="list" end="mail" defaultValue={30} label="Resize" />
        <SwipeReveal trailing={<SwipeAction destructive>Delete</SwipeAction>}>
          <ListItem>Message</ListItem>
        </SwipeReveal>
        <ContextMenu menu={<MenuItem>Copy</MenuItem>}>A photo</ContextMenu>
        <DrawerContainer drawer={<NavDrawer label="Mail"><NavDrawerItem href="/">Inbox</NavDrawerItem></NavDrawer>}>
          <main>Messages</main>
        </DrawerContainer>
        <SlideGroup>
          <Chip>Songs</Chip>
        </SlideGroup>
        <ListExpand summary="More" supporting="3 rows">
          <ListItem>One</ListItem>
        </ListExpand>
        <EmptyState title="Nothing yet" actions={<Button>Add</Button>}>Your photos go here.</EmptyState>
      </>
    );
    const html = await hydrate(page);
    // What the browser receives already has its classes and says what is chosen
    expect(html).toContain('<mn-slider value="30" label="Volume" class="mn-slider" defer-hydration="">');
    expect(html).toMatch(/aria-selected="true"[^>]*>B</);
    expect(html).toMatch(/<div role="tabpanel"[^>]*hidden=""[^>]*>one</);
    expect(document.querySelector('[defer-hydration]')).toBeNull();
    expect(get('mn-slider input[type="range"]')).not.toBeNull();
    expect(get<HTMLInputElement>('mn-combobox input').value).toBe('Madrid');
    expect(get<HTMLInputElement>('mn-date-field input').value).toBe('12/21/2026');
    expect(get('mn-date-picker [aria-selected="true"]').textContent).toContain('15');
    expect(html).toContain('data-mn-value="sent" data-mn-selected="" class="mn-list-item"');
    expect([get('.mn-chip[aria-pressed="true"]').textContent, get('.mn-list-item[aria-selected="true"]').textContent]).toEqual(['Albums', 'Sent']);
    // The panes already have their shape, and the chosen item is marked once the script comes
    expect(html).toContain('--_split:30%');
    expect(get('.mn-tree-item[aria-selected="true"] .mn-tree-row').textContent).toBe('Summer');
    expect(get('.mn-split-pane .mn-drag-handle').getAttribute('aria-valuenow')).toBe('30');
  });
});

describe('Web components', () => {
  test('tell the page what the user does, and take what it answers', async () => {
    const { Slider } = moni;
    const heard: string[] = [];
    function Volume() {
      const [value, setValue] = useState<string | number>(30);
      return (
        <>
          <Slider value={value} onInput={(e) => heard.push(`input ${e.currentTarget.value}`)} onChange={(e) => setValue(e.currentTarget.value)} />
          <output>{value}</output>
          <button onClick={() => setValue(80)}>loud</button>
        </>
      );
    }
    await show(<Volume />);
    const slider = get<HTMLElement & { value: string }>('mn-slider');
    const range = slider.querySelector('input')!;
    range.value = '55';
    await fire(range, new Event('input', { bubbles: true }));
    await fire(range, new Event('change', { bubbles: true }));
    expect(heard).toEqual(['input 55']);
    expect(get('output').textContent).toBe('55');
    await click(get('button'));
    expect(slider.value).toBe('80');
    expect(range.value).toBe('80');
  });

  test('go back when the page keeps its value, as the controls of React', async () => {
    const { ButtonGroup, Button } = moni;
    const heard: string[] = [];
    await show(
      <ButtonGroup selectable value="day" onChange={(e) => heard.push(...e.detail.values)}>
        <Button value="day">Day</Button>
        <Button value="week">Week</Button>
      </ButtonGroup>,
    );
    const [day, week] = document.querySelectorAll<HTMLElement>('.mn-button');
    await click(week!);
    expect(heard).toEqual(['week']);
    expect(day!.getAttribute('aria-checked')).toBe('true');
    expect(week!.getAttribute('aria-checked')).toBe('false');
  });

  test('keep what the user chose when nobody gives them a value', async () => {
    const { ButtonGroup, Button } = moni;
    const group = (variant: 'standard' | 'connected') => (
      <ButtonGroup selectable defaultValue="day" variant={variant} className={variant}>
        <Button value="day">Day</Button>
        <Button value="week">Week</Button>
      </ButtonGroup>
    );
    const draw = await show(group('standard'));
    const week = document.querySelectorAll<HTMLElement>('.mn-button')[1]!;
    await click(week);
    await draw(group('connected'));
    expect(week.getAttribute('aria-checked')).toBe('true');
    const el = get('mn-button-group');
    expect(el.getAttribute('variant')).toBe('connected');
    // The class of the page changes, and the one of the element stays
    expect([...el.classList].sort()).toEqual(['connected', 'mn-button-group']);
  });

  test('go back to the value of the page when a form is reset', async () => {
    const { ScrollField } = moni;
    function Form() {
      const [value, setValue] = useState('00');
      return (
        <form>
          <ScrollField name="minutes" items="00,15,30" value={value} onChange={(e) => setValue(e.detail.value)} />
          <button type="button" onClick={() => setValue('30')}>half</button>
        </form>
      );
    }
    await show(<Form />);
    await click(get('button'));
    const field = get<HTMLElement & { value: string }>('mn-scroll-field');
    expect(field.value).toBe('30');
    expect(internalsOf(field).value).toBe('30');
    await fire(get('form'), new Event('reset', { bubbles: true }));
    await act(() => wait());
    expect(field.value).toBe('30');
  });

  test('take functions and lists, which HTML cannot write', async () => {
    const { Combobox, DatePicker } = moni;
    await show(
      <>
        <DatePicker value="2026-03-10" isDateDisabled={(date) => date.getDate() === 12} />
        <Combobox multiple defaultValues={['a', 'b']} options={['a', 'b', 'c']} label="Letters" />
      </>,
    );
    const day = [...document.querySelectorAll<HTMLElement>('mn-date-picker button')].find((el) => el.textContent?.trim() === '12')!;
    expect(day.getAttribute('aria-disabled') ?? String(day.hasAttribute('disabled'))).toBe('true');
    expect(get<HTMLInputElement>('mn-combobox input').value).toBe('a, b');
  });

  test('a tooltip with a title or buttons is a rich one', async () => {
    const { Tooltip, Button } = moni;
    await show(
      <Tooltip trigger={<Button>Warm</Button>} title="Warm filter" actions={<Button variant="text">Apply</Button>}>
        Brings out the golds.
      </Tooltip>,
    );
    const tip = get('mn-tooltip');
    expect(tip.getAttribute('data-mn-variant')).toBe('rich');
    expect([...tip.children].map((el) => el.className)).toEqual(['mn-tooltip-title', 'mn-tooltip-actions']);
    expect(tip.hasAttribute('title')).toBe(false);
    expect(tip.textContent).toBe('Warm filterBrings out the golds.Apply');
  });

  test('a text that changes does not take away what the element added', async () => {
    const { Tooltip, Button } = moni;
    const node = (text: string) => <Tooltip trigger={<Button>?</Button>}>{text}</Tooltip>;
    const draw = await show(node('one'));
    const tip = get('mn-tooltip');
    const added = document.createElement('b');
    tip.prepend(added);
    await draw(node('two'));
    expect(added.isConnected).toBe(true);
    expect(tip.textContent).toBe('two');
  });

  test('fill the ref of the page, whether it is an object or a function', async () => {
    const { Slider, TextField } = moni;
    const slider = createRef<HTMLElement & { value: string }>();
    const seen: Array<string | null> = [];
    const draw = await show(
      <>
        <Slider ref={slider as never} defaultValue={10} />
        <TextField label="Name" ref={(el) => void seen.push(el?.localName ?? null)} />
      </>,
      false,
    );
    expect(slider.current!.value).toBe('10');
    expect(seen).toEqual(['input']);
    await draw(null);
    expect(slider.current).toBeNull();
    expect(seen.at(-1)).toBeNull();
  });
});

describe('Dialogs and sheets', () => {
  test('open and close with the page, and say when they close on their own', async () => {
    const { Dialog, Button } = moni;
    let closed = 0;
    function Page() {
      const [open, setOpen] = useState(true);
      return (
        <>
          <Button onClick={() => setOpen(true)}>Open</Button>
          <Dialog open={open} title="Delete it?" onClose={() => { closed++; setOpen(false); }}>No way back.</Dialog>
        </>
      );
    }
    await show(<Page />);
    const dialog = get<HTMLDialogElement>('dialog');
    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('closedby')).toBe('any');
    expect(document.getElementById(dialog.getAttribute('aria-labelledby')!)!.textContent).toBe('Delete it?');
    await act(async () => dialog.close());
    expect(closed).toBe(1);
    expect(dialog.open).toBe(false);
    await click(get('button'));
    expect(dialog.open).toBe(true);
  });

  test('a search view gives the text and the result to the page', async () => {
    const { ListItem, SearchView } = moni;
    const heard: string[] = [];
    let isKept = false;
    function Page() {
      const [open, setOpen] = useState(true);
      const [text, setText] = useState('trip');
      const say = (event: ElementEvent<HTMLDialogElement, CustomEvent<{ value: string }>>) => heard.push(`${event.type} ${event.detail.value}`);
      return (
        <>
          <button type="button" id="open" onClick={() => setOpen(true)} />
          <button type="button" id="write" onClick={() => setText('bill')} />
          <SearchView
            open={open}
            label="Look in the mail"
            value={text}
            recent={<ListItem interactive>lisbon</ListItem>}
            onInput={(event) => {
              say(event);
              setText(event.detail.value);
            }}
            onChange={say}
            onSelect={(event) => {
              say(event);
              if (isKept) event.preventDefault();
            }}
            onClose={() => {
              heard.push('close');
              setOpen(false);
            }}
          >
            <ListItem interactive value="1">
              Trip to Lisbon
            </ListItem>
            <ListItem interactive value="2">
              Electricity bill
            </ListItem>
          </SearchView>
        </>
      );
    }
    await show(<Page />);
    const view = get<HTMLDialogElement>('dialog.mn-search-view');
    const input = get<HTMLInputElement>('.mn-search-view input');
    const rows = () => [...view.querySelectorAll<HTMLElement>('.mn-list-item')].filter((row) => !row.closest('[hidden]')).map((row) => row.textContent);
    expect([view.open, view.getAttribute('aria-label'), input.value, rows()]).toEqual([true, 'Look in the mail', 'trip', ['Trip to Lisbon']]);

    // Its button empties it, and then shows what was looked for before
    await click(get('[data-mn-clear]'));
    expect([input.value, rows()]).toEqual(['', ['lisbon']]);
    expect(heard.splice(0)).toEqual(['input ', 'change ']);
    await click(get('[data-mn-recent] .mn-list-item'));
    expect([input.value, rows()]).toEqual(['lisbon', ['Trip to Lisbon']]);
    expect(heard.splice(0)).toEqual(['input lisbon', 'change lisbon']);
    // The page writes too
    await click(get('#write'));
    expect([input.value, rows(), heard]).toEqual(['bill', ['Electricity bill'], []]);

    isKept = true;
    await click(get('[data-mn-value="2"]'));
    expect([view.open, heard.splice(0)]).toEqual([true, ['select 2']]);
    isKept = false;
    await click(get('[data-mn-value="2"]'));
    expect([view.open, heard.splice(0)]).toEqual([false, ['select 2', 'close']]);
    // The arrow before the text closes it too
    await click(get('#open'));
    expect(view.open).toBe(true);
    await click(get('.mn-search-view-header button'));
    expect([view.open, heard]).toEqual([false, ['close']]);
  });

  test('a search view on its own keeps the text, and waits for the results of the page', async () => {
    const { ListItem, SearchView } = moni;
    const view = (rows: string[], loading: boolean) => (
      <SearchView open label="Cities" defaultValue="ma" filterMode="none" loading={loading} empty="No city with that name">
        {rows.map((row) => (
          <ListItem interactive key={row}>
            {row}
          </ListItem>
        ))}
      </SearchView>
    );
    const draw = await show(view([], true));
    const input = get<HTMLInputElement>('.mn-search-view input');
    const notice = get('[data-mn-empty]');
    expect(input.value).toBe('ma');
    // The page has its own words for when there are none, and they are still on their way
    expect([notice.hidden, get('.mn-search-view-results').getAttribute('aria-busy')]).toEqual([true, 'true']);
    await draw(view([], false));
    await act(() => wait());
    expect([notice.hidden, notice.textContent]).toEqual([false, 'No city with that name']);
    await draw(view(['Madrid', 'Porto'], false));
    await act(() => wait());
    expect([notice.hidden, input.value]).toEqual([true, 'ma']);
    expect([...document.querySelectorAll<HTMLElement>('.mn-list-item')].map((row) => row.hidden)).toEqual([false, false]);
  });

  test('a drawer and a rail are part of the page until they are told when to open', async () => {
    const { NavDrawer, NavDrawerItem, NavItem, NavRail } = moni;
    const drawer = (open?: boolean) => (
      <NavDrawer label="Mail" open={open}>
        <NavDrawerItem href="/" current>Inbox</NavDrawerItem>
      </NavDrawer>
    );
    const rail = (open?: boolean) => (
      <NavRail label="Mail" expanded centered indicator="full" open={open}>
        <NavItem icon="*" href="/" current>Inbox</NavItem>
      </NavRail>
    );
    const both = (open?: boolean) => [<div key="a">{drawer(open)}</div>, <div key="b">{rail(open)}</div>];
    const areOpen = () => [...document.querySelectorAll<HTMLDialogElement>('dialog')].map((el) => el.open);
    const draw = await show(both());
    expect(['.mn-nav-drawer', '.mn-nav-rail'].map((name) => get(name).localName)).toEqual(['nav', 'nav']);
    await draw(both(true));
    expect(areOpen()).toEqual([true, true]);
    await draw(both(false));
    expect(areOpen()).toEqual([false, false]);
    const own = get('.mn-nav-rail').getAttributeNames().filter((name) => name.startsWith('data-'));
    expect(own).toEqual(['data-mn-expanded', 'data-mn-centered', 'data-mn-indicator']);
  });

  test('an app bar holds a search bar in the place of its title', async () => {
    const { AppBar, IconButton, SearchBar } = moni;
    await show(
      <AppBar leading={<IconButton label="Menu">*</IconButton>} trailing={<IconButton label="Profile">*</IconButton>}>
        <SearchBar label="Search mail" />
      </AppBar>,
    );
    expect([...get('.mn-app-bar').children].map((el) => el.classList[el.classList.length - 1])).toEqual([
      'mn-icon-button',
      'mn-search-bar',
      'mn-icon-button',
    ]);
  });

  test('a search bar is a box to write in, or the button that opens the search', async () => {
    const { SearchBar } = moni;
    let presses = 0;
    const draw = await show(<SearchBar interactive placeholder="Search mail" onClick={() => void presses++} />);
    const button = get('.mn-search-bar');
    expect([button.localName, button.getAttribute('type'), button.textContent]).toEqual(['button', 'button', 'Search mail']);
    expect(button.querySelectorAll('svg')).toHaveLength(1);
    await click(button);
    expect(presses).toBe(1);

    await draw(<SearchBar label="Search mail" leading={false} />);
    const box = get('label.mn-search-bar');
    expect([box.children.length, box.querySelector('input')!.getAttribute('aria-label')]).toEqual([1, 'Search mail']);
  });

  test('a sheet takes away its handle when it no longer stops halfway', async () => {
    const { Sheet } = moni;
    const draw = await show(<Sheet open detents={['half', 'full']}>…</Sheet>);
    expect(document.querySelectorAll('.mn-sheet-handle-button')).toHaveLength(1);
    await draw(<Sheet open>…</Sheet>);
    expect(document.querySelectorAll('.mn-sheet-handle-button')).toHaveLength(0);
  });
});

describe('Fields', () => {
  test('say what is wrong when the form is sent, and stop once it is right', async () => {
    const { TextField } = moni;
    await show(
      <form>
        <TextField label="Name" helper="As in your ID" required name="name" />
      </form>,
    );
    const input = get<HTMLInputElement>('input');
    const box = get('.mn-field');
    const message = get('[data-mn-error-msg]');
    expect(box.hasAttribute('data-mn-error')).toBe(false);
    const invalid = new Event('invalid', { cancelable: true });
    input.setCustomValidity('Fill it in');
    await fire(input, invalid);
    // The bubble of the browser would say the same twice
    expect(invalid.defaultPrevented).toBe(true);
    expect(message.textContent).toBe('Fill it in');
    expect(box.hasAttribute('data-mn-error')).toBe(true);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    input.setCustomValidity('');
    input.value = 'Ada';
    await fire(input, new Event('input', { bubbles: true }));
    expect(message.textContent).toBe('');
    expect(box.hasAttribute('data-mn-error')).toBe(false);
  });

  test('an error of the page goes first', async () => {
    const { TextField } = moni;
    const field = (error?: string) => <TextField label="Email" required error={error} />;
    const draw = await show(field());
    const input = get<HTMLInputElement>('input');
    input.setCustomValidity('Fill it in');
    await fire(input, new Event('invalid', { cancelable: true }));
    await draw(field('It is already in use'));
    expect(get('[data-mn-error-msg]').textContent).toBe('It is already in use');
    await draw(field());
    // What the browser found is still wrong
    expect(get('[data-mn-error-msg]').textContent).toBe('Fill it in');
    expect(get('.mn-field').hasAttribute('data-mn-error')).toBe(true);
  });

  test('a select is a field like the others, with its help, its error and its options', async () => {
    const { Select, SelectOption } = moni;
    const OPTIONS = [
      { value: 'std', label: 'Normal' },
      { value: 'fast', label: 'Fast' },
    ];
    const heard: string[] = [];
    const node = (more: object) => (
      <Select label="Delivery" helper="To your door" required defaultValue="std" onChange={(event) => heard.push(event.detail.label)} {...more} />
    );
    const draw = await show(node({ options: OPTIONS }));
    const trigger = get<HTMLButtonElement>('[role="combobox"]');
    const saidBy = (name: string) => document.getElementById(trigger.getAttribute(name)!)!.textContent;
    expect([saidBy('aria-labelledby'), saidBy('aria-describedby'), trigger.textContent]).toEqual(['Delivery', 'To your door', 'Normal']);

    await click(trigger);
    await click(document.querySelectorAll<HTMLElement>('[role="option"]')[1]!);
    expect([get<HTMLElement & { value: string }>('mn-select').value, trigger.textContent, heard]).toEqual(['fast', 'Fast', ['Fast']]);

    // Other texts for the same options: the field says the new one
    await draw(node({ options: [OPTIONS[0]!, { value: 'fast', label: 'Tomorrow' }], error: 'Not in your city' }));
    await act(async () => void (await new Promise((done) => setTimeout(done))));
    expect([trigger.textContent, saidBy('aria-describedby'), trigger.getAttribute('aria-invalid')]).toEqual(['Tomorrow', 'To your doorNot in your city', 'true']);
    expect(get('.mn-field').hasAttribute('data-mn-error')).toBe(true);

    await draw(node({ options: undefined, children: <SelectOption value="shop">In the shop</SelectOption> }));
    expect([...document.querySelectorAll('[role="option"]')].map((el) => el.textContent)).toEqual(['In the shop']);
  });

  test('a select already says what is chosen when it comes from the server', async () => {
    const { Select } = moni;
    const LANGUAGES = [{ value: 'es', label: 'Spanish' }, { value: 'en', label: 'English' }];
    const fields = (
      <>
        <Select label="Language" defaultValue="en" options={LANGUAGES} />
        <Select label="Other" placeholder="None" options={LANGUAGES} />
        <Select label="Third" options={LANGUAGES} />
      </>
    );
    const html = await hydrate(fields);
    expect([...html.matchAll(/class="mn-select-value">([^<]*)</g)].map(([, text]) => text)).toEqual(['English', 'None', '']);
    // With a text, its label is already above it
    expect([...html.matchAll(/<div ([^>]*)class="mn-field"/g)].map(([, attributes]) => attributes!.includes('data-mn-filled'))).toEqual([true, true, false]);
    expect([...document.querySelectorAll('.mn-select-value')].map((el) => el.textContent)).toEqual(['English', 'None', '']);
  });

  test('a code can be wrong', async () => {
    const { OtpInput } = moni;
    const draw = await show(<OtpInput label="Code" length={4} error defaultValue="1235" />);
    const wrong = () => document.querySelectorAll('input[aria-invalid="true"]').length;
    expect([get('mn-otp-input').hasAttribute('data-mn-error'), wrong()]).toEqual([true, 4]);
    await draw(<OtpInput label="Code" length={4} error={false} />);
    await wait();
    expect([get('mn-otp-input').hasAttribute('data-mn-error'), wrong()]).toEqual([false, 0]);
  });

  test('count the letters and are emptied by their button, with the value in the page', async () => {
    const { TextField, IconButton } = moni;
    function Search() {
      const [text, setText] = useState('abc');
      return (
        <TextField
          label="Search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={10}
          counter
          trailing={<IconButton label="Clear" data-mn-clear="">×</IconButton>}
        />
      );
    }
    await show(<Search />);
    expect(get('[data-mn-counter]').textContent).toBe('3 / 10');
    const clear = get<HTMLButtonElement>('[data-mn-clear]');
    expect(clear.hidden).toBe(false);
    await click(clear);
    expect(get<HTMLInputElement>('input').value).toBe('');
    expect(get('[data-mn-counter]').textContent).toBe('0 / 10');
    expect(clear.hidden).toBe(true);
  });

  test('a date is written as the language does, and the page keeps it', async () => {
    const { DateField } = moni;
    const heard: string[] = [];
    function Trip() {
      const [day, setDay] = useState('2026-12-21');
      const onChange = (e: ElementEvent<HTMLElement & { value: string }, CustomEvent<{ iso: string }>>) => {
        heard.push(e.detail.iso);
        setDay(e.currentTarget.value);
      };
      return (
        <>
          <DateField label="Day" locale="en-US" value={day} min="2026-12-01" clearable onChange={onChange} />
          <output>{day}</output>
          <button onClick={() => setDay('2027-02-03')}>February</button>
        </>
      );
    }
    await show(<Trip />);
    const input = get<HTMLInputElement>('input');
    const box = get('.mn-field');
    const write = async (text: string) => {
      input.value = text;
      await fire(input, new Event('input', { bubbles: true }));
      await fire(input, new Event('change', { bubbles: true }));
    };
    expect(input.labels![0]!.textContent).toBe('Day');
    expect(get('[data-mn-helper-msg]').textContent).toBe('MM/DD/YYYY');
    expect(get('[data-mn-calendar-toggle]').getAttribute('aria-label')).toBe('Choose date');

    await write('1/5/27');
    expect([input.value, get('output').textContent]).toEqual(['01/05/2027', '2027-01-05']);
    // Neither the text nor its error go away when the page answers that there is no date
    await write('tomorrow');
    expect([input.value, get('output').textContent, box.hasAttribute('data-mn-error')]).toEqual(['tomorrow', '', true]);
    expect(get<HTMLButtonElement>('[data-mn-clear]').hidden).toBe(false);
    await click(get('[data-mn-clear]'));
    expect([input.value, box.hasAttribute('data-mn-error')]).toEqual(['', false]);
    await write('11/30/2026');
    expect([get('output').textContent, box.hasAttribute('data-mn-error')]).toEqual(['2026-11-30', true]);
    await click(document.querySelectorAll<HTMLElement>('output ~ button')[0]!);
    expect([input.value, box.hasAttribute('data-mn-error')]).toEqual(['02/03/2027', false]);
    expect(heard).toEqual(['2027-01-05', '', '', '2026-11-30']);
  });

  test('a number is written as the language does, and the page keeps it', async () => {
    const { NumberField } = moni;
    const heard: Array<[string, number | null]> = [];
    function Order() {
      const [price, setPrice] = useState<number | null>(1234.5);
      const [notes, setNotes] = useState(0);
      return (
        <>
          <NumberField
            label="Price"
            locale="en-US"
            currency="USD"
            min={0}
            value={price}
            onInput={(e) => {
              heard.push(['input', e.detail.value]);
              setPrice(e.detail.value);
            }}
            onChange={(e) => heard.push(['change', e.currentTarget.value])}
          />
          <output>{String(price)}</output>
          <button id="free" onClick={() => setPrice(null)}>Free</button>
          <button id="notes" onClick={() => setNotes(notes + 1)}>Notes</button>
        </>
      );
    }
    await show(<Order />);
    const input = get<HTMLInputElement>('input');
    const write = async (text: string) => {
      input.value = text;
      await fire(input, new Event('input', { bubbles: true }));
    };
    const [down, up] = document.querySelectorAll<HTMLElement>('.mn-field button');
    expect([input.value, up!.getAttribute('aria-label'), down!.getAttribute('aria-label')]).toEqual(['$1,234.50', 'Increase', 'Decrease']);
    await click(up!);
    expect([input.value, get('output').textContent]).toEqual(['$1,235.50', '1235.5']);

    // The page answers with every key, and the text stays as the user writes it
    input.focus();
    await write('7.');
    await write('7.5');
    expect([input.value, get('output').textContent]).toEqual(['7.5', '7.5']);
    await write('seven');
    await fire(input, new Event('change', { bubbles: true }));
    expect([input.value, get('output').textContent, get('.mn-field').hasAttribute('data-mn-error')]).toEqual(['seven', 'null', true]);
    // Something else in the page has changed
    await click(get('#notes'));
    expect(input.value).toBe('seven');
    await write('3');
    await fire(input, new Event('change', { bubbles: true }));
    expect([get('output').textContent, get('.mn-field').hasAttribute('data-mn-error')]).toEqual(['3', false]);
    await click(get('#free'));
    expect([input.value, get<HTMLElement & { value: unknown }>('mn-number-field').value]).toEqual(['', null]);
    expect(heard).toEqual([['input', 1235.5], ['change', 1235.5], ['input', 7], ['input', 7.5], ['input', null], ['change', null], ['input', 3], ['change', 3]]);
  });

  test('a masked field gives the page its text with the marks, and also puts them in the one of the page', async () => {
    const { MaskedField } = moni;
    const heard: string[] = [];
    function Card({ mask = '0000 0000' }) {
      const [text, setText] = useState('1234');
      return (
        <>
          <MaskedField
            label="Card"
            mask={mask}
            value={text}
            onChange={(e) => {
              heard.push(e.target.value);
              setText(e.target.value);
            }}
          />
          <output>{text}</output>
          <button onClick={() => setText('87654321')}>Other</button>
        </>
      );
    }
    await show(<Card />);
    const input = get<HTMLInputElement>('input');
    const write = async (text: string) => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value')!.set!.call(input, text);
      await fire(input, new Event('input', { bubbles: true }));
    };
    expect([input.value, input.inputMode, input.labels![0]!.textContent]).toEqual(['1234', 'numeric', 'Card']);
    await write('12345x');
    expect([input.value, get('output').textContent]).toEqual(['1234 5', '1234 5']);
    await click(get('output ~ button'));
    expect(input.value).toBe('8765 4321');
    expect(heard).toEqual(['1234 5']);
  });

  test('chips are chosen and taken away in the state of the page', async () => {
    const { Chip, ChipSet } = moni;
    const heard: string[] = [];
    function Mail() {
      const [people, setPeople] = useState(['Ana', 'Bruno', 'Carla']);
      const [kinds, setKinds] = useState<readonly string[]>(['song']);
      return (
        <>
          <ChipSet
            id="to"
            name="to"
            aria-label="To"
            onRemove={(e) => {
              heard.push(e.detail.value);
              if (e.detail.value !== 'Bruno') setPeople(people.filter((name) => name !== e.detail.value));
            }}
          >
            {people.map((name) => (
              <Chip key={name} removable removeLabel={`Remove ${name}`}>
                {name}
              </Chip>
            ))}
          </ChipSet>
          <ChipSet id="kinds" multiple values={kinds} aria-label="Kinds" onChange={(e) => e.detail.values.length < 3 && setKinds(e.detail.values)}>
            <Chip value="song">Songs</Chip>
            <Chip value="album">Albums</Chip>
            <Chip value="list">Lists</Chip>
          </ChipSet>
        </>
      );
    }
    await show(<Mail />);
    const names = () => [...document.querySelectorAll('#to .mn-chip > span')].map((el) => el.textContent);
    await click(get('[aria-label="Remove Bruno"]'));
    get('[aria-label="Remove Ana"]').focus();
    await click(get('[aria-label="Remove Ana"]'));
    await act(() => wait());
    expect([heard, names(), document.activeElement!.getAttribute('aria-label')]).toEqual([['Bruno', 'Ana'], ['Bruno', 'Carla'], 'Remove Bruno']);

    const pressed = () => [...document.querySelectorAll('#kinds .mn-chip')].map((el) => el.getAttribute('aria-pressed') === 'true');
    const [, albums, lists] = document.querySelectorAll<HTMLElement>('#kinds .mn-chip');
    expect(pressed()).toEqual([true, false, false]);
    await click(albums!);
    expect(pressed()).toEqual([true, true, false]);
    // Three are too many for this page
    await click(lists!);
    expect(pressed()).toEqual([true, true, false]);
  });

  test('a list follows the page, also with the rows that arrive later', async () => {
    const { List, ListItem } = moni;
    const heard: string[][] = [];
    function Folders() {
      const [folder, setFolder] = useState('later');
      const [rows, setRows] = useState(['inbox', 'sent']);
      return (
        <>
          <List
            label="Folders"
            selectable
            value={folder}
            onChange={(e) => {
              heard.push(e.detail.values);
              if (e.detail.values[0] !== 'later') setFolder(e.detail.values[0]!);
            }}
          >
            {rows.map((id) => (
              <ListItem key={id} value={id}>
                {id}
              </ListItem>
            ))}
          </List>
          <button onClick={() => setRows([...rows, 'later'])}>More</button>
        </>
      );
    }
    await show(<Folders />);
    const chosen = () => [...document.querySelectorAll('.mn-list-item')].filter((el) => el.getAttribute('aria-selected') === 'true').map((el) => el.textContent);
    expect([get('.mn-list').getAttribute('role'), chosen()]).toEqual(['listbox', []]);
    await click(get('.mn-list ~ button'));
    expect(chosen()).toEqual(['later']);
    await click(get('.mn-list-item'));
    expect(chosen()).toEqual(['inbox']);
    await click(get('.mn-list-item:nth-child(3)'));
    expect([chosen(), heard]).toEqual([['inbox'], [['inbox'], ['later']]]);
  });

  test('a list on its own keeps what is chosen, and stops choosing when the page says so', async () => {
    const { List, ListItem } = moni;
    const list = (props: { selectable?: boolean; values?: string[] }, rows = ['a', 'b', 'c']) => (
      <form>
        <List label="Photos" multiple name="photo" defaultValues={['b']} selectable {...props}>
          {rows.map((id) => (
            <ListItem key={id} value={id}>
              {id}
            </ListItem>
          ))}
        </List>
      </form>
    );
    const draw = await show(list({}));
    const sent = () => new FormData(get<HTMLFormElement>('form')).getAll('photo');
    expect(sent()).toEqual(['b']);
    await click(get('.mn-list-item:nth-child(3)'));
    // One that goes and comes back is still chosen
    await draw(list({}, ['a', 'b']));
    await draw(list({}, ['a', 'b', 'c']));
    expect(sent()).toEqual(['b', 'c']);
    await act(async () => get<HTMLFormElement>('form').reset());
    await act(() => wait());
    expect(sent()).toEqual(['b']);

    await draw(list({ selectable: false, values: [] }));
    const plain = get('.mn-list');
    expect([plain.getAttribute('role'), plain.querySelectorAll('[role], [tabindex], [aria-selected], [data-mn-selected]').length, sent()]).toEqual(['group', 0, []]);
  });

  test('a select takes its options from a list, and a box can be half on', async () => {
    const { Checkbox, NativeSelect } = moni;
    await show(
      <>
        <NativeSelect label="Size" options={['S', { value: 'm', label: 'Medium' }]} defaultValue="m" />
        <Checkbox indeterminate>All</Checkbox>
      </>,
    );
    expect(get<HTMLSelectElement>('select').value).toBe('m');
    expect(get('select').closest('.mn-field')!.querySelector('label')!.getAttribute('for')).toBe(get('select').id);
    expect(get<HTMLInputElement>('input[type="checkbox"]').indeterminate).toBe(true);
  });
});

describe('Menus and tabs', () => {
  test('a menu is tied to its button, and its items to the page', async () => {
    const { Button, Menu, MenuItem } = moni;
    function View() {
      const [on, setOn] = useState(true);
      return (
        <Menu trigger={<Button>View</Button>}>
          <MenuItem checked={on} onClick={() => setOn(!on)}>Ruler</MenuItem>
          <MenuItem checked>Always</MenuItem>
          <Menu trigger={<MenuItem>Zoom</MenuItem>}>
            <MenuItem>100 %</MenuItem>
          </Menu>
        </Menu>
      );
    }
    await show(<View />);
    const menu = get('.mn-menu');
    expect(get('button').getAttribute('popovertarget')).toBe(menu.id);
    const [ruler, always] = menu.querySelectorAll<HTMLElement>('[role="menuitemcheckbox"]');
    await click(ruler!);
    await click(always!);
    expect(ruler!.getAttribute('aria-checked')).toBe('false');
    expect(always!.getAttribute('aria-checked')).toBe('true');
    // The option of a menu is the button of the one inside
    const zoom = [...menu.querySelectorAll('.mn-menu-item')].find((item) => item.textContent === 'Zoom')!;
    expect(zoom.getAttribute('popovertarget')).toBe(menu.querySelector('.mn-menu')!.id);
    expect(zoom.getAttribute('aria-haspopup')).toBe('menu');
  });

  test('tabs change with a click and with the arrows', async () => {
    const { Tab, TabList, TabPanel, Tabs } = moni;
    const heard: string[] = [];
    await show(
      <Tabs defaultValue="my mail" onValueChange={(value) => heard.push(value)}>
        <TabList label="Mailbox">
          <Tab value="my mail">Mail</Tab>
          <Tab value="saved">Saved</Tab>
          <Tab value="old" disabled>Old</Tab>
        </TabList>
        <TabPanel value="my mail">one</TabPanel>
        <TabPanel value="saved">two</TabPanel>
      </Tabs>,
    );
    const [mail, saved] = document.querySelectorAll<HTMLElement>('[role="tab"]');
    const panelOf = (tab: HTMLElement) => document.getElementById(tab.getAttribute('aria-controls')!)!;
    expect(panelOf(mail!).hidden).toBe(false);
    expect(panelOf(saved!).hidden).toBe(true);
    await click(saved!);
    expect(panelOf(saved!).hidden).toBe(false);
    expect(panelOf(saved!).getAttribute('aria-labelledby')).toBe(saved!.id);
    saved!.focus();
    await fire(saved!, new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(mail!.getAttribute('aria-selected')).toBe('true');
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
  type Person = (typeof PEOPLE)[number];
  const COLUMNS: DataTableColumn<Person>[] = [
    { key: 'name', label: 'Name' },
    { key: 'age', label: 'Age', numeric: true },
  ];
  /** The text of each cell, without the one of the checkbox. */
  const grid = () => [...document.querySelectorAll('tbody tr')].map((tr) => [...tr.querySelectorAll('td:not(.mn-data-table-check-cell)')].map((td) => td.textContent));
  const names = () => grid().map(([name]) => name);
  const pressed = (label: string) => get<HTMLButtonElement>(`button[aria-label="${label}"]`);
  const search = async (text: string) => {
    const input = get<HTMLInputElement>('input[type="search"]');
    Object.getOwnPropertyDescriptor(win.HTMLInputElement.prototype, 'value')!.set!.call(input, text);
    await fire(input, new Event('input', { bubbles: true }));
    return input;
  };

  test('works by itself: sorts, searches, goes page by page, selects and puts columns away', async () => {
    const heard: DataTableDetail[] = [];
    let target: HTMLElement | undefined;
    await show(
      <moni.DataTable
        label="People"
        id="people"
        columns={COLUMNS}
        rows={PEOPLE}
        searchable
        selectable
        columnMenu
        pageSizes={[2, 5]}
        onChange={(e) => {
          target = e.currentTarget;
          heard.push(e.detail);
        }}
      />,
    );
    expect(names()).toEqual(['Ana', 'Eva']);
    expect(get('[role="region"]').getAttribute('aria-label')).toBe('People');

    const [byName, byAge] = document.querySelectorAll<HTMLButtonElement>('thead button');
    await click(byAge!);
    expect(names()).toEqual(['Eva', 'Ana']);
    expect(byAge!.parentElement!.getAttribute('aria-sort')).toBe('ascending');
    expect(target!.id).toBe('people');
    expect(heard).toEqual([
      { query: '', sortKey: 'age', sortDirection: 'ascending', selected: [], page: 1, pageSize: 2, hiddenColumns: [], reason: 'sort', count: 3, pageCount: 2 },
    ]);
    await click(byName!);
    await click(byName!);
    expect(names()).toEqual(['Leo', 'Eva']);
    await click(pressed('Next page'));
    expect(names()).toEqual(['Ana']);
    expect(get('[aria-live]').textContent).toBe('3–3 of 3');

    const box = await search('le ');
    expect(names()).toEqual(['Leo']);
    // The space stays while more is written
    expect([box.value, heard.at(-1)!.query, get('[role="status"]').textContent]).toEqual(['le ', 'le', '1 row']);
    await search('');

    const all = get<HTMLInputElement>('thead input');
    await click(get('tbody input'));
    expect(heard.at(-1)).toMatchObject({ reason: 'select', selected: ['c'] });
    expect([all.checked, all.indeterminate]).toEqual([false, true]);
    await click(all);
    expect(heard.at(-1)!.selected.toSorted()).toEqual(['a', 'b', 'c']);
    expect(all.indeterminate).toBe(false);

    await click(get('[role="menuitemcheckbox"]'));
    expect(grid()).toEqual([['120'], ['9']]);
    expect(get('[role="menuitemcheckbox"]:last-child').getAttribute('aria-disabled')).toBe('true');
    await click(get('[role="menuitemcheckbox"]:last-child'));
    expect(heard.at(-1)!.hiddenColumns).toEqual(['name']);
    expect(heard.at(-1)!.reason).toBe('columns');

    const size = get<HTMLSelectElement>('select');
    size.value = '5';
    await fire(size, new Event('change', { bubbles: true }));
    expect(grid()).toHaveLength(3);
  });

  test('the page can keep its state, whole or in part', async () => {
    const heard: string[] = [];
    let refuses = false;
    function Page() {
      const [state, setState] = useState<Partial<DataTableState>>({ sortKey: 'age', selected: ['b'] });
      return (
        <form onChange={() => heard.push('form')}>
          <button type="button" onClick={() => setState({ ...state, query: '', selected: [] })}>
            Clean
          </button>
          <moni.DataTable
            label="People"
            columns={COLUMNS}
            rows={PEOPLE}
            searchable
            selectable
            state={state}
            onChange={(e) => {
              heard.push(e.detail.reason);
              if (!refuses) setState(e.detail);
            }}
          />
        </form>
      );
    }
    await show(<Page />);
    expect(names()).toEqual(['Eva', 'Ana', 'Leo']);
    const boxes = () => [...document.querySelectorAll<HTMLInputElement>('tbody input')].map((box) => box.checked);
    expect(boxes()).toEqual([true, false, false]);
    const input = await search('a');
    expect(names()).toEqual(['Eva', 'Ana']);
    await click(get('button'));
    expect([input.value, names(), boxes()]).toEqual(['', ['Eva', 'Ana', 'Leo'], [false, false, false]]);
    // What the page does not take stays as it was
    refuses = true;
    await click(get('tbody input'));
    await click(get('thead button'));
    expect([boxes(), names()]).toEqual([[false, false, false], ['Eva', 'Ana', 'Leo']]);
    expect(heard).toEqual(['search', 'select', 'sort']);
  });

  test('a cell holds components, that keep what the user did in them', async () => {
    const Like = ({ name }: { name: string }) => {
      const [likes, setLikes] = useState(0);
      return <button onClick={() => setLikes(likes + 1)}>{`${name} ${likes}`}</button>;
    };
    const columns: DataTableColumn<Person>[] = [{ key: 'name', label: 'Name', render: (row) => <Like name={row.name} /> }, COLUMNS[1]!, { key: 'x', label: '' }];
    const draw = await show(<moni.DataTable label="People" columns={columns} rows={PEOPLE} empty={<em>Nobody</em>} actions={<moni.Button>New</moni.Button>} />);
    await click(get('tbody tr:nth-child(3) button'));
    expect(document.querySelectorAll('thead button')).toHaveLength(2);
    await click(document.querySelectorAll<HTMLButtonElement>('thead button')[1]!);
    expect(names()).toEqual(['Eva 0', 'Ana 0', 'Leo 1']);
    expect(get('.mn-data-table-toolbar').textContent).toBe('New');
    await draw(<moni.DataTable label="People" columns={columns} rows={[]} empty={<em>Nobody</em>} />);
    expect(get('tbody').innerHTML).toBe('<tr><td colspan="3" class="mn-data-table-empty"><em>Nobody</em></td></tr>');
  });

  test('with `total`, it waits for the typing and says that it is busy until there are other rows', async () => {
    const heard: DataTableDetail[] = [];
    const table = (rows: Person[], total: number, loading?: boolean) => (
      <moni.DataTable label="People" columns={COLUMNS} rows={rows} total={total} loading={loading} searchable pageSize={2} defaultState={{ page: 2 }} onChange={(e) => heard.push(e.detail)} />
    );
    const draw = await show(table([], 0, true));
    expect(document.querySelectorAll('.mn-skeleton')).toHaveLength(4);
    await draw(table([PEOPLE[2]!], 3));
    expect([names(), get('[aria-live]').textContent, get('[role="region"]').hasAttribute('aria-busy')]).toEqual([['Leo'], '3–3 of 3', false]);

    const box = await search('a');
    await search('an');
    expect([box.value, heard]).toEqual(['an', []]);
    await act(() => wait(280));
    expect(heard).toHaveLength(1);
    expect(heard[0]).toMatchObject({ reason: 'search', query: 'an', page: 1 });
    expect(get('[role="region"]').getAttribute('aria-busy')).toBe('true');
    expect(names()).toEqual(['Leo']);
    await draw(table([PEOPLE[0]!], 1));
    expect([names(), box.value, get('[role="region"]').hasAttribute('aria-busy'), get('[role="status"]').textContent]).toEqual([['Ana'], 'an', false, '1 row']);
  });

  test('another `pageSize` from the page goes first, until the user chooses', async () => {
    const table = (pageSize: number) => <moni.DataTable label="People" columns={COLUMNS} rows={PEOPLE} pageSize={pageSize} />;
    const draw = await show(table(1));
    await click(pressed('Next page'));
    expect(names()).toEqual(['Eva']);
    await draw(table(2));
    expect(names()).toEqual(['Ana', 'Eva']);
    await draw(table(0));
    expect(document.querySelector('.mn-paginator')).toBeNull();
  });

  test('a server draws it whole, and the browser takes it over', async () => {
    const html = await hydrate(<moni.DataTable label="People" columns={COLUMNS} rows={PEOPLE} selectable columnMenu searchable pageSize={2} pageSizes={[2, 5]} defaultState={{ sortKey: 'name', sortDirection: 'descending', selected: ['c'] }} />);
    expect(html).toContain('Leo');
    expect(html).not.toContain('Ana');
    expect(names()).toEqual(['Leo', 'Eva']);
    expect([...document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')].map((box) => box.checked)).toEqual([false, true, false]);
    expect(get<HTMLInputElement>('thead input').indeterminate).toBe(true);
    await click(document.querySelectorAll<HTMLButtonElement>('thead button')[0]!);
    expect(names()).toEqual(['Ana', 'Eva']);
  });

  test('the paginator goes by itself, or where the page says', async () => {
    const heard: number[] = [];
    function Page() {
      const [page, setPage] = useState(2);
      return (
        <>
          <moni.Paginator label="Recipes" count={95} numbers defaultPage={5} onChange={(e) => heard.push(e.detail.page, e.detail.pageCount)} />
          <moni.Paginator count={95} page={page} pageSize={20} onChange={(e) => setPage(Math.min(3, e.detail.page))} />
        </>
      );
    }
    await show(<Page />);
    const [own, given] = document.querySelectorAll<HTMLElement>('.mn-paginator');
    const at = (el: HTMLElement) => el.querySelector('[aria-live]')!.textContent;
    const next = (el: HTMLElement) => click(el.querySelector<HTMLButtonElement>('[aria-label="Next page"]')!);
    expect([own!.localName, own!.getAttribute('aria-label'), given!.localName]).toEqual(['nav', 'Recipes', 'div']);
    await next(own!);
    expect([at(own!), heard]).toEqual(['51–60 of 95', [6, 10]]);
    await click(own!.querySelector<HTMLButtonElement>('[aria-label="Page 10"]')!);
    expect([at(own!), own!.querySelector('[aria-current]')!.textContent]).toEqual(['91–95 of 95', '10']);
    await next(own!);
    expect(heard).toEqual([6, 10, 10, 10]);
    await next(given!);
    await next(given!);
    expect(at(given!)).toBe('41–60 of 95');
  });
});

describe('Lists from the page', () => {
  const COLUMNS = [{ key: 'n', label: 'N' }];
  const cases: [name: string, draw: (text: string) => React.ReactNode, selector: string][] = [
    ['DataTable', (n) => <moni.DataTable label="N" columns={COLUMNS} rows={[{ id: '1', n }]} />, 'tbody td'],
    ['Select', (label) => <moni.Select options={[{ value: '1', label }]} />, '[role="option"]'],
    ['CommandPalette', (label) => <moni.CommandPalette items={[{ id: '1', label }]} />, '[role="option"]'],
  ];
  for (const [name, node, selector] of cases) {
    test(`${name} shows the new data, also when there is as much as before`, async () => {
      const draw = await show(node('old'));
      const before = get(selector);
      expect(before.textContent).toBe('old');
      // The same data in a new list is not a change: nothing is drawn again
      await draw(node('old'));
      expect(get(selector)).toBe(before);
      await draw(node('new'));
      expect(get(selector).textContent).toBe('new');
    });
  }

  test('the page knows when the keys open the CommandPalette', async () => {
    function Page() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <output>{String(open)}</output>
          <moni.CommandPalette open={open} onOpenChange={(event) => setOpen(event.detail.open)} items={[{ id: 'a', label: 'A' }]} />
          <button type="button" onClick={() => setOpen(false)}>Close</button>
        </>
      );
    }
    await show(<Page />);
    const keys = () => fire(document.body, new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }));
    await keys();
    expect([get('output').textContent, get<HTMLDialogElement>('dialog').open]).toEqual(['true', true]);
    await click([...document.querySelectorAll('button')].at(-1)!);
    expect([get('output').textContent, get<HTMLDialogElement>('dialog').open]).toEqual(['false', false]);
  });
});

describe('Layout and lists', () => {
  test('a tree keeps the item that the page says', async () => {
    const { Tree, TreeItem } = moni;
    const heard: string[] = [];
    let take = true;
    function Files() {
      const [value, setValue] = useState('summer');
      const [more, setMore] = useState(false);
      return (
        <Tree
          label="Files"
          value={value}
          onChange={(event) => {
            heard.push(event.detail.value);
            if (take) setValue(event.detail.value);
          }}
          onOpenChange={(event) => {
            heard.push(`${event.detail.value} ${event.detail.open}`);
            if (event.detail.value === 'Music') setMore(event.detail.open);
          }}
        >
          <TreeItem label="Photos" trailing="2" open>
            <TreeItem label="Summer" value="summer" />
            <TreeItem label="Winter" value="winter" />
          </TreeItem>
          <TreeItem label="Music" open={false}>
            {more ? <TreeItem label="Jazz" /> : null}
          </TreeItem>
          <TreeItem label="Secret" disabled />
        </Tree>
      );
    }
    await show(<Files />);
    const marked = () => [...document.querySelectorAll('.mn-tree-item[aria-selected="true"]')].map((item) => item.getAttribute('data-mn-value') ?? item.textContent);
    const items = [...document.querySelectorAll<HTMLElement>('.mn-tree-item')];
    const rowOf = (item: HTMLElement) => item.querySelector<HTMLElement>('.mn-tree-row')!;
    expect([get('.mn-tree').getAttribute('aria-label'), marked()]).toEqual(['Files', ['summer']]);
    expect(items.map((item) => item.getAttribute('aria-expanded'))).toEqual(['true', null, null, 'false', null]);
    await click(rowOf(items[2]!));
    expect([marked(), heard.splice(0)]).toEqual([['winter'], ['winter']]);
    // A page that does not take it leaves it as it was
    take = false;
    await click(rowOf(items[1]!));
    expect([marked(), heard.splice(0)]).toEqual([['winter'], ['summer']]);
    await click(rowOf(items[4]!));
    expect([marked(), heard.splice(0)]).toEqual([['winter'], []]);
    // Its items come when the branch opens
    await click(items[3]!.querySelector<HTMLElement>('.mn-tree-chevron')!);
    expect(heard.splice(0)).toEqual(['Music true']);
    expect(items[3]!.querySelector('ul .mn-tree-row')!.textContent).toBe('Jazz');
    await act(() => wait());
    expect(items[3]!.querySelector('ul')!.getAttribute('role')).toBe('group');
  });

  test('a divided pane follows the page and the keyboard', async () => {
    const { SplitPane } = moni;
    const heard: number[] = [];
    let move!: (next: number) => void;
    function Mail() {
      const [value, setValue] = useState(40);
      move = setValue;
      return <SplitPane start="list" end="mail" label="Resize" value={value} min={20} max={80} onSizeChange={({ detail }) => { heard.push(detail.value); if (!detail.moving) setValue(detail.value); }} />;
    }
    await show(<Mail />);
    const handle = get('.mn-drag-handle');
    const now = () => [handle.getAttribute('aria-valuenow'), get('.mn-split-pane').style.getPropertyValue('--_split')];
    expect([handle.getAttribute('aria-label'), now()]).toEqual(['Resize', ['40', '40%']]);
    await fire(handle, new KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect([heard.splice(0), now()]).toEqual([[80], ['80', '80%']]);
    await act(async () => move(25));
    expect([heard, now()]).toEqual([[], ['25', '25%']]);
  });

  test('a swiped row leaves once its place has closed', async () => {
    const { ListItem, SwipeAction, SwipeReveal } = moni;
    const heard: string[] = [];
    function Inbox() {
      const [mails, setMails] = useState(['Trip', 'Bill']);
      return mails.map((mail) => (
        <SwipeReveal
          key={mail}
          trailing={
            <>
              <SwipeAction action="read">Read</SwipeAction>
              <SwipeAction action="delete" destructive>
                Delete
              </SwipeAction>
            </>
          }
          onAction={(event) => void heard.push(`${mail} ${event.detail.action} ${event.detail.side}`)}
          onDismiss={(event) => {
            heard.push(`${mail} leaves`);
            void event.detail.finished.then(() => setMails((all) => all.filter((other) => other !== mail)));
          }}
        >
          <ListItem interactive>{mail}</ListItem>
        </SwipeReveal>
      ));
    }
    await show(<Inbox />);
    expect(document.querySelectorAll('.mn-swipe-reveal')).toHaveLength(2);
    await click(get('[data-mn-action="read"]'));
    expect(heard.splice(0)).toEqual(['Trip read trailing']);
    await click(get('[data-mn-action="delete"]'));
    expect(heard.splice(0)).toEqual(['Trip delete trailing', 'Trip leaves']);
    await act(() => wait(20));
    expect([...document.querySelectorAll('.mn-swipe-content')].map((row) => row.textContent)).toEqual(['Bill']);
  });

  test('a drawer container opens and closes with the page', async () => {
    const { DrawerContainer, NavDrawer, NavDrawerItem } = moni;
    const heard: boolean[] = [];
    let set!: (open: boolean) => void;
    function Screen() {
      const [open, setOpen] = useState(false);
      set = setOpen;
      return (
        <DrawerContainer
          mode="push"
          open={open}
          onOpenChange={({ detail }) => {
            heard.push(detail.open);
            setOpen(detail.open);
          }}
          drawer={
            <NavDrawer label="Mail">
              <NavDrawerItem href="/" current>
                Inbox
              </NavDrawerItem>
            </NavDrawer>
          }
        >
          <main>Messages</main>
        </DrawerContainer>
      );
    }
    await show(<Screen />);
    const isOpen = () => get('.mn-drawer-container').hasAttribute('data-mn-open');
    expect(isOpen()).toBe(false);
    await act(async () => set(true));
    expect(isOpen()).toBe(true);
    await act(async () => set(false));
    expect(isOpen()).toBe(false);
  });

  test('an area with a menu of its own', async () => {
    installPopovers(win);
    const { ContextMenu, MenuItem } = moni;
    const heard: string[] = [];
    await show(
      <ContextMenu className="photo" menu={<MenuItem onClick={() => void heard.push('copy')}>Copy</MenuItem>} onOpenChange={({ detail }) => void heard.push(String(detail.open))}>
        A photo
      </ContextMenu>,
    );
    const menu = get('.mn-menu');
    expect(get('.photo').nextElementSibling === menu).toBe(true);
    await fire(get('.photo'), new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 5, clientY: 5 }));
    await act(() => wait());
    expect([menu.matches(':popover-open'), heard.splice(0)]).toEqual([true, ['true']]);
    await click(get('.mn-menu-item'));
    await act(() => wait());
    expect([menu.matches(':popover-open'), heard]).toEqual([false, ['copy', 'false']]);
  });
});

test('a sheet beside the page stays there; one over it closes with a press outside', async () => {
  const { Dialog, Sheet } = moni;
  await show(
    <>
      <Sheet open={false} title="Filters" variant="standard" edge="end">…</Sheet>
      <Sheet open={false} title="Sort by">…</Sheet>
      <Dialog open={false} title="Delete it?" actions={<button type="button">Delete</button>} />
    </>,
  );
  expect([...document.querySelectorAll('dialog')].map((dialog) => dialog.getAttribute('closedby'))).toEqual([null, 'any', 'any']);
  // A question that needs no more words leaves no gap
  expect(document.querySelector('.mn-dialog-body')).toBeNull();
});

test('a sheet at a side has a button that closes it, and the page can prevent it', async () => {
  const { Sheet } = moni;
  const heard: string[] = [];
  const draw = await show(
    <>
      <Sheet open={false} title="Sort by">…</Sheet>
      <Sheet open={false} edge="start" closeButton={false}>…</Sheet>
      <Sheet
        open
        edge="end"
        onCancel={(event) => {
          heard.push('cancel');
          event.preventDefault();
        }}
        onClose={() => heard.push('close')}
      >
        …
      </Sheet>
    </>,
  );
  expect([...document.querySelectorAll('dialog')].map((dialog) => dialog.querySelectorAll('.mn-icon-button').length)).toEqual([0, 0, 1]);
  const button = get<HTMLButtonElement>('[aria-label="Close"]');
  await act(() => button.click());
  expect(heard).toEqual(['cancel']);
  expect(button.closest('dialog')!.open).toBe(true);
  await draw(<Sheet open title="Filters" variant="standard" onClose={() => heard.push('close')}>…</Sheet>);
  await act(() => get<HTMLButtonElement>('[aria-label="Close"]').click());
  expect(heard).toEqual(['cancel', 'close']);
});

test('the steps say aloud which are done and which have something wrong', async () => {
  const { Stepper } = moni;
  await show(<Stepper label="Order" steps={['Address', { label: 'Payment', error: true }, 'Review']} current={2} />);
  expect(get('ol').getAttribute('aria-label')).toBe('Order');
  const said = [...document.querySelectorAll('.mn-step')].map((step) => {
    const copy = step.cloneNode(true) as HTMLElement;
    for (const el of copy.querySelectorAll('[aria-hidden]')) el.remove();
    return copy.textContent;
  });
  expect(said).toEqual(['Address, Completed', 'Payment, Has an error', '3Review']);
});

test('what a component tells comes as an event, also the ones that the browser does not know', async () => {
  const { Sheet, Stepper } = moni;
  const heard: string[] = [];
  const tell = (event: { type: string; currentTarget: HTMLElement; detail: object }) =>
    heard.push(`${event.type} ${event.currentTarget.localName} ${JSON.stringify(event.detail)}`);
  await show(
    <div onChange={() => heard.push('the page')}>
      <Stepper steps={['Address', 'Payment']} current={0} onChange={tell} />
      <Sheet open detents={['half', 'full']} onDetentChange={tell}>…</Sheet>
    </div>,
  );
  expect(heard.splice(0)).toEqual(['detentchange dialog {"index":0,"detent":"half"}']);
  await click(get('.mn-sheet-handle-button'));
  expect(heard.splice(0)).toEqual(['detentchange dialog {"index":1,"detent":"full"}']);
  await click(document.querySelectorAll<HTMLElement>('.mn-step-button')[1]!);
  expect(heard).toEqual(['change ol {"index":1}']);
});

test('useEnhancer runs any behavior of the core, and undoes it', async () => {
  const { useEnhancer } = moni;
  let running = 0;
  function Tree() {
    const ref = useEnhancer<HTMLUListElement>((el) => {
      running++;
      const undo = enhanceTree(el);
      return () => {
        running--;
        undo();
      };
    });
    return <ul className="mn-tree" ref={ref} />;
  }
  const draw = await show(<Tree />);
  expect(running).toBe(1);
  expect(get('.mn-tree').getAttribute('role')).toBe('tree');
  await draw(null);
  expect(running).toBe(0);
});
