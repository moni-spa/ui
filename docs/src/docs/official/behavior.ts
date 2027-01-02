/**
 * What makes the scenes respond: picking a destination, closing a dialog, collapsing a FAB on
 * scroll… The components themselves are enhanced by `enhanceAll()`; this only plays the app around them.
 */
import { enhanceAppBar, enhanceDatePicker, enhanceScrollField, enhanceTimePicker } from '@moni-labs/ui';
import { computeFabMenuStagger } from '../../../../packages/core/src/advanced/stagger.ts';
import { getLang } from '../i18n.ts';
import { mountAutoplay } from './autoplay.ts';
import { fade } from './fade.ts';
import { keepInside, mountFit } from './fit.ts';

const NAV = '.mn-nav-bar, .mn-nav-rail, .mn-nav-drawer';
const NAV_ITEM = '.mn-nav-item, .mn-nav-drawer-item';

function setPanel(root: HTMLElement, name: string, open: boolean) {
  for (const el of root.querySelectorAll<HTMLElement>(`[data-of-panel="${name}"]`)) {
    el.hidden = !open;
    if (open && el.matches('.mn-menu')) keepInside(el);
  }
  for (const el of root.querySelectorAll<HTMLElement>(`[data-of-open="${name}"][aria-expanded]`)) el.setAttribute('aria-expanded', String(open));
  // Nothing in the scene brings it back: offer to start over.
  const reset = root.querySelector<HTMLElement>('[data-of-reset]');
  if (reset && !open && !openers(root, name).length) reset.hidden = false;
}

/** What opens a panel: a button, a field that filters it, or a right click. */
const openers = (root: HTMLElement, name: string) => [...root.querySelectorAll<HTMLElement>(`[data-of-open="${name}"], [data-of-search="${name}"], [data-of-context="${name}"]`)];

function restore(root: HTMLElement) {
  for (const el of root.querySelectorAll<HTMLElement>('[data-of-panel]')) el.hidden = el.dataset.ofStart === 'closed';
  for (const el of root.querySelectorAll<HTMLElement>('[data-of-gone]')) {
    el.hidden = false;
    el.removeAttribute('data-of-gone');
  }
  for (const el of root.querySelectorAll('[data-of-send][aria-pressed]')) el.removeAttribute('aria-pressed');
  const reset = root.querySelector<HTMLElement>('[data-of-reset]');
  if (reset) reset.hidden = true;
  for (const el of root.querySelectorAll<HTMLElement>('[data-of-job]')) {
    if (el.hasAttribute('data-of-manual')) el.dataset.ofState = 'idle';
    else run(el);
  }
}

const running = new Map<HTMLElement, number>();

/** Plays a job: fills its indicators and shows the result when it ends. */
function run(el: HTMLElement) {
  cancelAnimationFrame(running.get(el) ?? 0);
  const total = Number(el.dataset.ofJob) || 2400;
  const bars = [...el.querySelectorAll<HTMLElement>('[data-of-fill]')];
  const reset = el.closest('[data-of]')?.querySelector<HTMLElement>('[data-of-reset]');
  if (reset) reset.hidden = true;
  el.dataset.ofState = 'wait';
  const start = performance.now();
  let shown = -1;
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / total);
    const tick = Math.floor(t * 20);
    if (tick !== shown) {
      shown = tick;
      for (const item of bars) {
        // `late`: unknown until the job is half way
        const late = item.dataset.ofFill === 'late';
        const part = late ? (t - 0.4) / 0.55 : t / 0.95;
        item.toggleAttribute('indeterminate', part < 0);
        if (part >= 0) item.setAttribute('value', String(Math.round(Math.min(1, part) * 100)));
      }
    }
    if (t < 1) {
      running.set(el, requestAnimationFrame(step));
      return;
    }
    running.delete(el);
    el.dataset.ofState = 'ready';
    if (reset) reset.hidden = false;
  };
  running.set(el, requestAnimationFrame(step));
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
/** One second of every countdown that is running. */
function tick(container: HTMLElement) {
  for (const el of container.querySelectorAll<HTMLElement>('[data-of-clock][data-of-on]')) {
    const total = Number(el.dataset.ofTotal);
    const left = Number(el.dataset.ofClock) - 1;
    el.dataset.ofClock = String(left < 0 ? total : left);
    const time = el.querySelector('[data-of-time]');
    if (time) time.textContent = clock(Number(el.dataset.ofClock));
    el.querySelector('mn-progress[variant="circular"]')?.setAttribute('value', String(Math.round((Number(el.dataset.ofClock) / total) * 100)));
  }
}

const closing = new WeakMap<HTMLElement, number>();
/** Shuts a panel in a while. */
function shutLater(root: HTMLElement, name: string, ms: number) {
  const panel = root.querySelector<HTMLElement>(`[data-of-panel="${name}"]`);
  if (!panel) return;
  clearTimeout(closing.get(panel));
  closing.set(panel, window.setTimeout(() => setPanel(root, name, false), ms));
}
/** Forgets what a scene had left for later: panels about to shut, jobs half done. */
function calmDown(root: HTMLElement) {
  for (const panel of root.querySelectorAll<HTMLElement>('[data-of-panel]')) clearTimeout(closing.get(panel));
  for (const job of root.querySelectorAll<HTMLElement>('[data-of-job]')) {
    cancelAnimationFrame(running.get(job) ?? 0);
    running.delete(job);
  }
}

function setFabMenu(host: HTMLElement, open: boolean) {
  host.toggleAttribute('data-of-on', open);
  const menu = host.querySelector<HTMLElement>('.mn-fab-menu');
  const fab = host.querySelector<HTMLElement>('.mn-fab');
  if (menu) {
    const items = menu.querySelectorAll<HTMLElement>('.mn-fab-menu-item');
    const delays = computeFabMenuStagger(items.length, open);
    items.forEach((item, i) => item.style.setProperty('--_stagger', String(delays[i] ?? 0)));
    if (!open && menu.contains(document.activeElement)) fab?.focus();
    menu.toggleAttribute('data-mn-open', open);
    menu.toggleAttribute('inert', !open);
  }
  fab?.setAttribute('aria-expanded', String(open));
}

function onClick(e: MouseEvent) {
  const target = e.target as Element | null;
  const root = target?.closest<HTMLElement>('[data-of]');
  if (!target || !root) return;

  const dest = target.closest<HTMLElement>(NAV_ITEM);
  const nav = dest?.closest(NAV);
  if (dest && nav) {
    e.preventDefault();
    for (const item of nav.querySelectorAll(NAV_ITEM)) item.removeAttribute('aria-current');
    dest.setAttribute('aria-current', 'page');
    // Once seen, it has nothing new
    dest.querySelector('.mn-badge')?.setAttribute('data-of-gone', '');
    // Pages with their own FAB swap it along with the destination
    const faces = root.querySelector('[data-of-swap]')?.children;
    if (faces) [...faces].forEach((face, i) => face.toggleAttribute('data-of-shown', i === [...nav.querySelectorAll(NAV_ITEM)].indexOf(dest)));
  }

  const pick = target.closest<HTMLElement>('[data-of-one] > [aria-pressed]');
  if (pick) {
    for (const item of pick.parentElement!.children) item.setAttribute('aria-pressed', String(item === pick));
    if (pick.parentElement!.dataset.ofTell) tell(root, pick.parentElement!.dataset.ofTell, pick.textContent ?? '');
  }

  // Rating: every star up to the one pressed
  const mark = target.closest<HTMLElement>('[data-of-rate] > button');
  if (mark) {
    const all = [...mark.parentElement!.children];
    queueMicrotask(() => all.forEach((item, i) => item.setAttribute('aria-pressed', String(i <= all.indexOf(mark)))));
  }

  const fabHost = target.closest<HTMLElement>('[data-of-fabmenu]');
  if (fabHost && target.closest('.mn-fab, .mn-fab-menu-item')) setFabMenu(fabHost, target.closest('.mn-fab') !== null && !fabHost.hasAttribute('data-of-on'));

  if (target.closest('[data-of-reset]')) {
    fade(root, () => restore(root));
    return;
  }

  // Outside of a sheet or a drawer: it goes away. A dialog waits for an answer
  if (target.matches('.of-veil[data-of-panel]:has(> :is(.of-sheet, .mn-nav-drawer, .mn-nav-rail))')) {
    setPanel(root, (target as HTMLElement).dataset.ofPanel!, false);
    return;
  }

  const remove = target.closest<HTMLElement>('[data-of-remove]')?.parentElement;
  if (remove) {
    remove.hidden = true;
    remove.setAttribute('data-of-gone', '');
    const reset = root.querySelector<HTMLElement>('[data-of-reset]');
    if (reset) reset.hidden = false;
    return;
  }

  const starter = target.closest('[data-of-run]')?.closest<HTMLElement>('[data-of-job]');
  if (starter) {
    run(starter);
    return;
  }
  target.closest('[data-of-clock]')?.toggleAttribute('data-of-on');

  const opener = target.closest<HTMLElement>('[data-of-open]') ?? target.closest('.of-pick .mn-field-box')?.querySelector<HTMLElement>('[data-of-open]');
  // Pressing anywhere else puts the open menus away
  for (const menu of root.querySelectorAll<HTMLElement>('.mn-menu[data-of-panel]:not([hidden])')) {
    const name = menu.dataset.ofPanel!;
    if (!openers(root, name).length || menu.contains(target) || opener?.dataset.ofOpen === name) continue;
    // A submenu keeps the one it comes from
    if (opener && menu.contains(opener)) continue;
    const child = target.closest<HTMLElement>('.mn-menu[data-of-panel]');
    if (child && openers(root, child.dataset.ofPanel!).some((el) => menu.contains(el))) continue;
    if ((target as HTMLElement).dataset.ofSearch === name) continue;
    setPanel(root, name, false);
  }
  if (opener?.dataset.ofOpen) {
    const name = opener.dataset.ofOpen;
    const panel = root.querySelector<HTMLElement>(`[data-of-panel="${name}"]`);
    const brief = Number(panel?.dataset.ofFor);
    setPanel(root, name, brief ? true : (panel?.hidden ?? false));
    if (brief) shutLater(root, name, brief);
    return;
  }

  const closer = target.closest<HTMLElement>('[data-of-close]') ?? target.closest<HTMLElement>('[data-of-panel] .mn-menu-item[role="menuitem"], .mn-menu[data-of-panel] > .mn-menu-item[role="menuitem"]');
  const shut = closer?.closest<HTMLElement>('[data-of-panel]');
  if (shut?.dataset.ofPanel) setPanel(root, shut.dataset.ofPanel, false);

  // A suggestion fills the box under it; a quick reply takes the place of the others
  const ask = target.closest<HTMLElement>('[data-of-ask]');
  const box = root.querySelector<HTMLInputElement>('[data-of-asked]');
  if (ask && box) box.value = ask.textContent?.trim() ?? '';
  const reply = target.closest<HTMLElement>('[data-of-send]');
  if (reply) {
    for (const other of reply.parentElement!.querySelectorAll<HTMLElement>('[data-of-send]')) {
      if (other === reply) other.setAttribute('aria-pressed', 'true');
      else {
        other.hidden = true;
        other.setAttribute('data-of-gone', '');
      }
    }
    const reset = root.querySelector<HTMLElement>('[data-of-reset]');
    if (reset) reset.hidden = false;
  }

  // Results of the kinds that are picked, or all of them when none is
  if (target.closest('[data-of-filter]'))
    setTimeout(() => {
      const kinds = [...root.querySelectorAll<HTMLElement>('[data-of-filter][aria-pressed="true"]')].map((chip) => chip.dataset.ofFilter);
      for (const item of root.querySelectorAll<HTMLElement>('[data-of-kind]')) item.style.display = kinds.length && !kinds.includes(item.dataset.ofKind) ? 'none' : '';
    });

  const wiped = target.closest('[data-of-clear]')?.parentElement?.querySelector('input');
  if (wiped) {
    e.preventDefault();
    wiped.value = '';
    wiped.dispatchEvent(new Event('input', { bubbles: true }));
    wiped.focus();
  }

  // The other face of a picker
  const turn = target.closest('[data-of-turn]')?.closest('[data-of-flip]');
  if (turn) for (const face of turn.children) face.toggleAttribute('hidden');

  const choice = target.closest<HTMLElement>('[data-of-radio] > [role="radio"]');
  if (choice) {
    for (const item of choice.parentElement!.children) item.setAttribute('aria-checked', String(item === choice));
    sayWheels(choice);
  }

  // Keyboard button of the scroll fields: type the value
  if (target.closest('[data-of-write]')) (target.closest('[data-of-wheels]') ?? root).querySelector('.mn-scroll-field')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

  const key = target.closest<HTMLElement>('[data-of-key]');
  if (key) onPad(key);

  // Minus and plus at the ends of a slider
  const step = target.closest<HTMLElement>('[data-of-step]');
  if (step) root.querySelector('[role="slider"]')?.dispatchEvent(new KeyboardEvent('keydown', { key: step.dataset.ofStep === '-' ? 'ArrowDown' : 'ArrowUp', bubbles: true }));

  target.closest('[data-of-grow]')?.querySelector('.mn-fab')?.toggleAttribute('data-mn-collapsed');

  const cycle = target.closest<HTMLElement>('[data-of-phase]');
  if (cycle) root.dataset.ofPhase = root.dataset.ofPhase === cycle.dataset.ofPhase ? '' : (cycle.dataset.ofPhase ?? '');
}

/** Right click: the menu of that place, under the pointer. */
function onContext(e: MouseEvent) {
  const spot = (e.target as Element | null)?.closest<HTMLElement>('[data-of-context]');
  const root = spot?.closest<HTMLElement>('[data-of]');
  const menu = root?.querySelector<HTMLElement>(`[data-of-panel="${spot?.dataset.ofContext}"]`);
  if (!spot || !root || !menu || (e.target as Element).closest('.mn-menu')) return;
  e.preventDefault();
  setPanel(root, spot.dataset.ofContext!, true);
  const box = menu.offsetParent as HTMLElement | null;
  if (!box) return;
  const at = box.getBoundingClientRect();
  const scale = at.width / box.offsetWidth || 1;
  const keep = (from: number, room: number, own: number) => Math.max(4, Math.min(from / scale, room - own - 4));
  menu.style.inset = `${keep(e.clientY - at.top, box.offsetHeight, menu.offsetHeight)}px auto auto ${keep(e.clientX - at.left, box.offsetWidth, menu.offsetWidth)}px`;
}

/** Keys of the menus: Enter or down arrow opens the one of a field, Escape goes back. */
function onMenuKey(e: KeyboardEvent) {
  const target = e.target as HTMLElement | null;
  const root = target?.closest<HTMLElement>('[data-of]');
  if (!target || !root) return;
  if (target.matches('input[readonly][data-of-open]') && ['Enter', ' ', 'ArrowDown'].includes(e.key)) {
    e.preventDefault();
    target.click();
    const menu = root.querySelector(`[data-of-panel="${target.dataset.ofOpen}"]:not([hidden])`);
    (menu?.querySelector<HTMLElement>('[aria-checked="true"]') ?? menu?.querySelector<HTMLElement>('.mn-menu-item'))?.focus();
    return;
  }
  // From the button of an open menu, the arrows go into it
  const shown = target.dataset.ofOpen && !target.matches('input') && ['ArrowDown', 'ArrowUp'].includes(e.key) && root.querySelector<HTMLElement>(`.mn-menu[data-of-panel="${target.dataset.ofOpen}"]:not([hidden])`);
  if (shown) {
    e.preventDefault();
    const items = [...shown.querySelectorAll<HTMLElement>('.mn-menu-item:not(:disabled)')];
    items.at(e.key === 'ArrowUp' ? -1 : 0)?.focus();
    return;
  }
  if (e.key !== 'Escape') return;
  const inside = target.closest<HTMLElement>('.mn-menu[data-of-panel]')?.dataset.ofPanel ?? target.dataset.ofOpen ?? target.dataset.ofSearch;
  const from = inside ? openers(root, inside)[0] : undefined;
  if (!inside || !from || root.querySelector<HTMLElement>(`.mn-menu[data-of-panel="${inside}"]`)?.hidden !== false) return;
  e.stopPropagation();
  setPanel(root, inside, false);
  from.focus();
}

/** A parent checkbox that follows and commands its children. */
function onChange(e: Event) {
  const root = (e.target as Element | null)?.closest<HTMLElement>('[data-of]');
  const menu = (e.target as Element | null)?.closest<HTMLElement>('.mn-menu');
  if (root && menu) {
    // The field or chip that opened the menu says what was picked
    const name = menu.dataset.ofPanel ?? '';
    const picked = [...menu.querySelectorAll('[aria-checked="true"]')].map((item) => item.querySelector('span:not(.mn-menu-item-trailing)')?.firstChild?.textContent?.trim() ?? '');
    for (const el of root.querySelectorAll<HTMLElement>(`[data-of-shows="${name}"]`)) {
      if (el instanceof HTMLInputElement) el.value = picked.join(', ');
      else el.textContent = picked.join(', ') || el.textContent;
    }
    if (name && menu.querySelector('[role="menuitemradio"]')) shutLater(root, name, 180);
    return;
  }
  const scheme = (e.target as HTMLElement | null)?.dataset.ofDark;
  if (root && scheme !== undefined) root.dataset.mnScheme = scheme || ((e.target as HTMLInputElement).checked ? 'dark' : 'light');
  if (root && (e.target as HTMLElement).hasAttribute('data-of-large')) root.toggleAttribute('data-of-big', (e.target as HTMLInputElement).checked);
  const input = e.target as HTMLInputElement | null;
  const family = input?.closest('[data-of-family]');
  // A choice unlocks the button that confirms it
  input?.closest('[data-of]')?.querySelector('[data-of-needs]')?.removeAttribute('disabled');
  if (!input || !family) return;
  const parent = family.querySelector<HTMLInputElement>('[data-of-parent]');
  const kids = [...family.querySelectorAll<HTMLInputElement>('input[type="checkbox"]:not([data-of-parent])')];
  if (!parent) return;
  if (input === parent) for (const kid of kids) kid.checked = parent.checked;
  const on = kids.filter((kid) => kid.checked).length;
  parent.checked = on === kids.length;
  parent.indeterminate = on > 0 && on < kids.length;
}

function bindScroller(scroller: HTMLElement): () => void {
  const device = scroller.closest<HTMLElement>('.of-device') ?? scroller;
  const disposers: Array<() => void> = [];
  const appBar = device.querySelector<HTMLElement>('.mn-app-bar[data-of-behavior]');
  if (appBar) disposers.push(enhanceAppBar(appBar, { scrollBehavior: appBar.dataset.ofBehavior as 'elevate', scrollTarget: scroller }));
  let last = scroller.scrollTop;
  const onScroll = () => {
    const top = scroller.scrollTop;
    const down = top > last && top > 8;
    if (Math.abs(top - last) < 2) return;
    last = top;
    for (const el of device.querySelectorAll('[data-of-scroll="collapse"]')) el.toggleAttribute('data-mn-collapsed', down);
    for (const el of device.querySelectorAll('[data-of-scroll="hide"]')) el.toggleAttribute('data-mn-hidden', down);
  };
  scroller.addEventListener('scroll', onScroll, { passive: true });
  disposers.push(() => scroller.removeEventListener('scroll', onScroll));
  return () => {
    for (const dispose of disposers) dispose();
  };
}

/** Shows what a picker says wherever the scene repeats it: `field` in inputs, `text` elsewhere. */
function tell(root: HTMLElement | null, name: string | undefined, text: string, field = text) {
  for (const el of root?.querySelectorAll<HTMLElement>(`[data-of-heard="${name}"]`) ?? []) {
    if (el instanceof HTMLInputElement) el.value = field;
    else el.textContent = text;
  }
}
const sceneOf = (el: Element) => el.closest<HTMLElement>('[data-of]');
const spell = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(getLang() === 'en' ? 'en-US' : 'es-ES', o).format;
const longDay = (d: Date) => spell({ weekday: 'short', day: 'numeric', month: 'short' })(d);
const fieldDay = (d: Date) => spell({ day: '2-digit', month: '2-digit', year: 'numeric' })(d);

/** Value of the scroll fields that go together: `07:30 PM`, `72 °F`… */
function sayWheels(from: Element) {
  const host = from.closest<HTMLElement>('[data-of-says]');
  if (!host) return;
  const fields = host.matches('.mn-scroll-field') ? [host] : [...host.querySelectorAll('.mn-scroll-field')];
  const period = host.querySelector('.mn-time-picker-period [aria-checked="true"]')?.textContent;
  const text = fields.map((el) => el.getAttribute('aria-valuetext')).join(host.dataset.ofJoin ?? ':');
  tell(sceneOf(host), host.dataset.ofSays, `${host.dataset.ofBefore ?? ''}${text}${period ? ` ${period}` : ''}${host.dataset.ofAfter ?? ''}`);
}

/** A date typed by hand also reaches the headline. */
function onDate(e: Event) {
  const input = e.target as HTMLInputElement | null;
  const name = input?.dataset.ofDates;
  if (!input || !name) return;
  const [a = 0, b = 0, year = 0] = input.value.split(/\D+/).map(Number);
  const [date, month] = getLang() === 'en' ? [b, a] : [a, b];
  const d = new Date(year, month - 1, date);
  if (year > 999 && d.getMonth() === month - 1 && d.getDate() === date) tell(sceneOf(input), name, longDay(d), input.value);
}

/** The error of a field goes away as soon as what is typed is right. */
function onRule(e: Event) {
  const input = e.target as HTMLInputElement | null;
  const rule = input?.dataset.ofRule;
  const host = input?.closest('.mn-field');
  if (!input || !rule || !host) return;
  const bad = input.value !== '' && !new RegExp(rule, 'u').test(input.value);
  host.toggleAttribute('data-mn-error', bad);
  if (bad) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

/** Keys of a number pad: they fill the hour, and an hour that does not exist shows as an error. */
function onPad(key: HTMLElement) {
  const root = sceneOf(key);
  const box = root?.querySelector<HTMLInputElement>('.mn-time-picker-input-row .mn-time-picker-box');
  if (!root || !box) return;
  const press = key.dataset.ofKey!;
  box.value = press === 'back' ? box.value.slice(0, -1) : /\d/.test(press) ? (box.value.length > 1 ? press : box.value + press) : box.value;
  checkHour(box);
}
function checkHour(box: HTMLInputElement) {
  const bad = box.value !== '' && (Number(box.value) > 12 || Number(box.value) < 1);
  if (bad) box.setAttribute('aria-invalid', 'true');
  else box.removeAttribute('aria-invalid');
  const note = sceneOf(box)?.querySelector<HTMLElement>('[data-of-wrong]');
  if (note) note.style.visibility = bad ? '' : 'hidden';
}

/** `yyyy-mm-dd` as a local date. */
const day = (text?: string) => (text ? new Date(`${text}T12:00:00`) : null);

function mountPickers(container: HTMLElement): Array<() => void> {
  const locale = getLang() === 'en' ? 'en-US' : 'es-ES';
  const each = (key: string, mount: (el: HTMLElement, data: Record<string, never>) => () => void) =>
    [...container.querySelectorAll<HTMLElement>(`[data-of-${key}]`)].map((el) => mount(el, JSON.parse(el.getAttribute(`data-of-${key}`) ?? '{}')));
  return [
    ...each('date', (el, d) =>
      enhanceDatePicker(el, {
        locale,
        value: day(d.value),
        valueStart: day(d.from),
        valueEnd: day(d.to),
        ...(el.dataset.mnMode === 'range' ? { mode: 'range' as const } : {}),
        ...(el.dataset.mnVariant === 'docked' ? { variant: 'docked' as const } : {}),
        onInput: ({ value, start, end }) => {
          const d = value ?? start;
          if (el.dataset.mnMode === 'range') tell(sceneOf(el), el.dataset.ofSays, [start, end].map((x) => (x ? spell({ day: 'numeric', month: 'short' })(x) : '…')).join(' – '));
          else if (d) tell(sceneOf(el), el.dataset.ofSays, longDay(d), fieldDay(d));
        },
      }),
    ),
    ...each('pick', (el, d) =>
      enhanceTimePicker(el, {
        value: String(d.time),
        is24h: Boolean(d.h24),
        mode: d.input ? 'input' : 'dial',
        orientation: d.across ? 'horizontal' : 'vertical',
        onInput: ({ formatted }) => tell(sceneOf(el), el.dataset.ofSays, formatted),
      }),
    ),
    ...each('wheel', (el, d) => enhanceScrollField(el, { ...(d as unknown as Parameters<typeof enhanceScrollField>[1]), onChange: () => sayWheels(el) })),
  ];
}

/** Keeps the pointer. The circle that plays the scenes has none to keep. */
function hold(el: HTMLElement, e: PointerEvent) {
  if (e.isTrusted) el.setPointerCapture(e.pointerId);
}

/** Handle of a bottom sheet: drag it, or press it to go to the next height. */
function onGrip(e: PointerEvent) {
  const grip = (e.target as Element | null)?.closest<HTMLElement>('[data-of-grip]');
  const sheet = grip?.closest<HTMLElement>('.of-sheet');
  if (!grip || !sheet) return;
  e.preventDefault();
  const stops = grip.dataset.ofGrip!.split(' ').map(Number);
  const scale = sheet.getBoundingClientRect().height / sheet.offsetHeight || 1;
  const from = sheet.offsetHeight;
  let to = from;
  hold(grip, e);
  const move = (ev: PointerEvent) => {
    to = Math.max(stops[0]! - 20, Math.min(stops[stops.length - 1]! + 20, from + (e.clientY - ev.clientY) / scale));
    sheet.style.transition = 'none';
    sheet.style.blockSize = `${to}px`;
  };
  const end = () => {
    grip.removeEventListener('pointermove', move);
    grip.removeEventListener('pointerup', end);
    grip.removeEventListener('pointercancel', end);
    sheet.style.transition = '';
    const pressed = Math.abs(to - from) < 4;
    const near = stops.reduce((best, stop) => (Math.abs(stop - to) < Math.abs(best - to) ? stop : best));
    sheet.style.blockSize = `${pressed ? stops[(stops.indexOf(near) + 1) % stops.length] : near}px`;
  };
  grip.addEventListener('pointermove', move);
  grip.addEventListener('pointerup', end);
  grip.addEventListener('pointercancel', end);
}
function onGripKey(e: KeyboardEvent) {
  const grip = (e.target as Element | null)?.closest<HTMLElement>('[data-of-grip]');
  const sheet = grip?.closest<HTMLElement>('.of-sheet');
  if (!grip || !sheet || !['Enter', ' ', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  e.preventDefault();
  const stops = grip.dataset.ofGrip!.split(' ').map(Number);
  const at = stops.reduce((best, stop, i) => (Math.abs(stop - sheet.offsetHeight) < Math.abs(stops[best]! - sheet.offsetHeight) ? i : best), 0);
  const next = e.key === 'ArrowDown' ? Math.max(0, at - 1) : e.key === 'ArrowUp' ? Math.min(stops.length - 1, at + 1) : (at + 1) % stops.length;
  sheet.style.blockSize = `${stops[next]}px`;
}

/** Leaves in the list of a search box only the rows that match. */
function narrow(input: HTMLInputElement, open = true) {
  const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const panel = sceneOf(input)?.querySelector<HTMLElement>(`[data-of-panel="${input.dataset.ofSearch}"]`);
  if (!panel) return;
  if (open) panel.hidden = false;
  const text = plain(input.value.trim());
  for (const item of panel.querySelectorAll<HTMLElement>('.mn-menu-item, .mn-list-item, [data-of-hit]')) item.style.display = plain(item.textContent ?? '').includes(text) ? '' : 'none';
}
/** Typing narrows a list; Enter in a field of chips turns the text into one. */
function onType(e: Event) {
  const input = e.target as HTMLInputElement | null;
  if (input?.dataset.ofSearch) narrow(input);
}
function onAdd(e: KeyboardEvent) {
  const input = e.target as HTMLInputElement | null;
  if (!input?.classList.contains('of-chip-add')) return;
  const chips = [...(input.parentElement?.querySelectorAll<HTMLElement>('.mn-chip:not([hidden])') ?? [])];
  if (e.key === 'Backspace' && !input.value) chips.at(-1)?.querySelector<HTMLElement>('[data-of-remove]')?.click();
  const text = input.value.trim();
  if (e.key !== 'Enter' || !text) return;
  e.preventDefault();
  const chip = document.createElement('div');
  chip.className = 'mn-chip';
  chip.setAttribute('role', 'group');
  chip.setAttribute('aria-label', text);
  const label = document.createElement('span');
  label.textContent = text;
  const remove = input.parentElement?.querySelector('[data-of-remove]')?.cloneNode(true);
  chip.append(label, ...(remove ? [remove] : []));
  input.before(chip);
  input.value = '';
}

/** A slider or a field that moves something of its scene, through `--of-<name>`. */
function onTune(e: Event) {
  const el = (e.target as Element | null)?.closest<HTMLElement>('[data-of-tunes]');
  const root = el?.closest<HTMLElement>('[data-of]');
  if (!el || !root) return;
  const name = el.dataset.ofTunes!;
  const value = (e as CustomEvent<{ value?: number } | null>).detail?.value ?? Number((e.target as HTMLInputElement).value);
  if (Number.isNaN(value)) return;
  root.style.setProperty(`--of-${name}`, String(value));
  for (const out of root.querySelectorAll<HTMLInputElement>(`input[data-of-tunes="${name}"]`)) if (out !== el) out.value = String(value);
  if (el instanceof HTMLInputElement) root.querySelector(`mn-slider[data-of-tunes="${name}"]`)?.setAttribute('value', String(value));
}

/** Drops the row that is up in the air. */
function settle(list: Element) {
  for (const row of list.querySelectorAll<HTMLElement>('[data-mn-dragging]')) {
    row.removeAttribute('data-mn-dragging');
    row.style.translate = '';
  }
}
/** Row of a list that can be reordered: drag it, or move it with the arrow keys. */
function onSort(e: PointerEvent) {
  const target = e.target as Element | null;
  const item = target?.closest<HTMLElement>('[data-of-sort] > .mn-list-item');
  if (!item || target?.closest('button')) return;
  let from = e.clientY;
  const scale = item.getBoundingClientRect().height / item.offsetHeight || 1;
  settle(item.parentElement!);
  hold(item, e);
  item.setAttribute('data-mn-dragging', '');
  const move = (ev: PointerEvent) => {
    const by = (ev.clientY - from) / scale;
    const next = (by > 0 ? item.nextElementSibling : item.previousElementSibling) as HTMLElement | null;
    if (next && Math.abs(by) > next.offsetHeight * 0.6) {
      const step = (by > 0 ? 1 : -1) * next.offsetHeight * scale;
      next[by > 0 ? 'after' : 'before'](item);
      hold(item, ev);
      from += step;
    }
    item.style.translate = `0 ${(ev.clientY - from) / scale}px`;
  };
  const end = () => {
    item.removeEventListener('pointermove', move);
    item.removeEventListener('pointerup', end);
    item.removeEventListener('pointercancel', end);
    settle(item.parentElement!);
  };
  item.addEventListener('pointermove', move);
  item.addEventListener('pointerup', end);
  item.addEventListener('pointercancel', end);
}
function onSortKey(e: KeyboardEvent) {
  const item = (e.target as Element | null)?.closest<HTMLElement>('[data-of-sort] > .mn-list-item');
  if (!item || item !== e.target || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
  e.preventDefault();
  settle(item.parentElement!);
  if (e.key === 'ArrowUp') item.previousElementSibling?.before(item);
  else item.nextElementSibling?.after(item);
  item.focus();
}

/** Wires every scene inside `container`, the ones of the component `slug`; returns the cleanup. */
export function mountOfficial(container: HTMLElement, slug = ''): () => void {
  if (!container.querySelector('[data-of]')) return () => {};
  for (const panel of container.querySelectorAll<HTMLElement>('[data-of-panel][hidden]')) panel.dataset.ofStart = 'closed';
  for (const parent of container.querySelectorAll<HTMLInputElement>('[data-of-mixed]')) parent.indeterminate = true;
  // Rows that start swiped: same path as the keyboard
  for (const row of container.querySelectorAll<HTMLElement>('[data-of-swiped] .mn-swipe-content')) row.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
  container.addEventListener('click', onClick);
  container.addEventListener('change', onChange);
  container.addEventListener('pointerdown', onGrip);
  container.addEventListener('keydown', onGripKey);
  container.addEventListener('pointerdown', onSort);
  container.addEventListener('keydown', onSortKey);
  container.addEventListener('input', onType);
  container.addEventListener('input', onTune);
  container.addEventListener('change', onTune);
  container.addEventListener('keydown', onAdd);
  container.addEventListener('contextmenu', onContext);
  container.addEventListener('input', onDate);
  container.addEventListener('input', onRule);
  container.addEventListener('keydown', onMenuKey);
  // Jobs wait until somebody can see them
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        seen.unobserve(entry.target);
        for (const el of entry.target.querySelectorAll<HTMLElement>('[data-of-job]:not([data-of-manual])')) run(el);
      }
    },
    { threshold: 0.4 },
  );
  for (const el of container.querySelectorAll<HTMLElement>('[data-of]:has([data-of-job]:not([data-of-manual]))')) seen.observe(el);
  const second = container.querySelector('[data-of-clock]') ? window.setInterval(() => tick(container), 1000) : 0;
  for (const input of container.querySelectorAll<HTMLInputElement>('.mn-search-bar > [data-of-search][value]')) narrow(input, false);
  const pickers = mountPickers(container);
  // Calendars shown with their month or year list open. Opening it moves the focus: give it back
  const focused = document.activeElement as HTMLElement | null;
  for (const el of container.querySelectorAll<HTMLElement>('[data-of-view]')) el.querySelectorAll<HTMLElement>('.mn-date-picker-header [aria-expanded]')[el.dataset.ofView === 'years' ? 1 : 0]?.click();
  if (document.activeElement !== focused) (document.activeElement as HTMLElement | null)?.blur?.();
  for (const el of container.querySelectorAll<HTMLElement>('[data-of-hour]')) {
    const box = el.querySelector<HTMLInputElement>('.mn-time-picker-input-row .mn-time-picker-box');
    if (!box) continue;
    box.value = el.dataset.ofHour!;
    checkHour(box);
  }
  const disposers = [...pickers, ...[...container.querySelectorAll<HTMLElement>('[data-of-scroller]')].map(bindScroller)];
  disposers.push(mountFit(container), mountAutoplay(container, slug, calmDown));
  // From here on what opens and shuts does it with a transition, not the first time it is drawn
  const live = requestAnimationFrame(() => requestAnimationFrame(() => container.querySelectorAll('[data-of]').forEach((stage) => stage.setAttribute('data-of-live', ''))));
  disposers.push(() => cancelAnimationFrame(live));
  return () => {
    container.removeEventListener('click', onClick);
    seen.disconnect();
    clearInterval(second);
    for (const [el, frame] of running) {
      if (container.contains(el)) cancelAnimationFrame(frame);
      running.delete(el);
    }
    container.removeEventListener('change', onChange);
    container.removeEventListener('pointerdown', onGrip);
    container.removeEventListener('keydown', onGripKey);
    container.removeEventListener('pointerdown', onSort);
    container.removeEventListener('keydown', onSortKey);
    container.removeEventListener('input', onType);
    container.removeEventListener('input', onTune);
    container.removeEventListener('change', onTune);
    container.removeEventListener('keydown', onAdd);
    container.removeEventListener('contextmenu', onContext);
    container.removeEventListener('input', onDate);
    container.removeEventListener('input', onRule);
    container.removeEventListener('keydown', onMenuKey);
    for (const dispose of disposers) dispose();
  };
}
