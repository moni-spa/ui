/**
 * Plays the scenes on its own while nobody uses them: a touch circle uses what each picture explains
 * (plays.ts), as in the videos of m3.material.io. Every scene in view plays; what does not go back by
 * itself fades to how it was. A mouse over the scene, a finger, or the keyboard stops it at once.
 */
import { ICONS, icon } from '../../icons.ts';
import { t } from '../i18n.ts';
import { fade, unveil } from './fade.ts';
import { playOf } from './plays.ts';

const STORE = 'moni-ui-docs-scene-motion';
const MOTION_EVENT = 'moni-ui-docs-scene-motion';
const NAV_ITEM = '.mn-nav-item, .mn-nav-drawer-item';
const TOGGLE = '[data-mn-interactive], button, a, label, input, textarea, [role="slider"], [role="option"]';
/** Never pressed by the circle. */
const SKIP = '[data-of-reset], :disabled, [aria-disabled="true"], [aria-hidden="true"], [data-of-gone]';

/** Thrown to leave a round half way. */
const STOP = Symbol('stop');
const calm = () => typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-mn-reduced-motion');
/** The choice of the reader; without one, it plays unless the system asks for less motion. */
export function sceneMotion(): boolean {
  try {
    const saved = localStorage.getItem(STORE);
    if (saved) return saved === 'on';
  } catch {}
  return !calm();
}
/** Button that pauses the scenes and starts them again. */
export const motionButton = (label = false): string => {
  const on = sceneMotion();
  const text = t(on ? 'comp.guideline.pause' : 'comp.guideline.play');
  return label
    ? `<button type="button" class="mn-button of-motion" data-mn-variant="text" data-mn-size="xs" data-of-motion>${icon(on ? ICONS.pause : ICONS.play, 20)}<span>${text}</span></button>`
    : `<button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs" data-of-motion aria-label="${text}" title="${text}">${icon(on ? ICONS.pause : ICONS.play, 16)}</button>`;
};

/* ---------- the hand ---------- */

interface Spot {
  x: number;
  y: number;
  /** What the finger lands on. */
  on: Element;
  /** Pixels of the screen for each one of the scene. */
  zoom: number;
}
/** It can be used: not off, not hidden, not part of the furniture. */
const free = (el: Element) => !el.matches(SKIP) && !el.closest('[inert]');

/** A point of `el` that a finger would reach, away from what it holds unless `loose`. */
function spotOf(el: Element, points: ReadonlyArray<readonly [number, number]> = [[0.5, 0.5], [0.3, 0.5], [0.7, 0.5], [0.5, 0.25], [0.5, 0.75], [0.15, 0.5], [0.85, 0.5]], loose = false): Spot | null {
  const box = el.getBoundingClientRect();
  if (!box.width || !box.height) return null;
  const zoom = (el as HTMLElement).offsetHeight ? box.height / (el as HTMLElement).offsetHeight : 1;
  for (const [fx, fy] of points) {
    const x = box.left + box.width * fx;
    const y = box.top + box.height * fy;
    const on = document.elementFromPoint(x, y);
    if (!on) continue;
    if (el.contains(on) ? loose || (on.closest(TOGGLE) ?? el) === el || !el.contains(on.closest(TOGGLE)) || el.closest('label')?.contains(on) : on.closest('label')?.contains(el)) return { x, y, on, zoom };
  }
  return null;
}

const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2);

/** Does something in a scene without moving the page or the focus of the reader: some components do both. */
function still(stage: HTMLElement, act: () => void) {
  const root = document.documentElement;
  const { scrollX, scrollY } = window;
  const before = document.activeElement as HTMLElement | null;
  root.style.scrollBehavior = 'auto';
  act();
  const after = document.activeElement as HTMLElement | null;
  if (after !== before && stage.contains(after)) {
    if (before && before !== document.body) before.focus({ preventScroll: true });
    else after?.blur();
  }
  if (window.scrollY !== scrollY || window.scrollX !== scrollX) window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
  root.style.scrollBehavior = '';
}

let fingers = 900;

class Hand {
  /** Several scenes play at once: none has to follow the finger of another. */
  private readonly id = (fingers += 1);
  private readonly dot = document.createElement('span');
  private down: { on: Element; x: number; y: number } | null = null;

  constructor(
    readonly stage: HTMLElement,
    private readonly signal: AbortSignal,
  ) {
    this.dot.className = 'of-touch';
    this.dot.setAttribute('aria-hidden', 'true');
    stage.append(this.dot);
  }

  rest(ms: number): Promise<void> {
    return new Promise((done, fail) => {
      if (this.signal.aborted) return fail(STOP);
      const id = setTimeout(() => {
        this.signal.removeEventListener('abort', off);
        done();
      }, ms);
      const off = () => {
        clearTimeout(id);
        fail(STOP);
      };
      this.signal.addEventListener('abort', off, { once: true });
    });
  }

  /** Calls `draw` with 0…1 on every frame. */
  private along(ms: number, draw: (k: number) => void): Promise<void> {
    return new Promise((done, fail) => {
      const start = performance.now();
      const frame = () => {
        if (this.signal.aborted) return fail(STOP);
        const k = Math.min(1, (performance.now() - start) / ms);
        draw(ease(k));
        if (k < 1) requestAnimationFrame(frame);
        else done();
      };
      requestAnimationFrame(frame);
    });
  }

  private put(x: number, y: number, zoom: number, on: Element) {
    // A menu of the browser's top layer covers the scene: the circle has to go up there too
    const above = on.closest(':popover-open') !== null;
    if (above !== this.dot.hasAttribute('popover')) {
      if (above) {
        this.dot.popover = 'manual';
        this.dot.showPopover();
      } else {
        this.dot.hidePopover();
        this.dot.popover = null;
      }
    }
    const box = above ? { left: 0, top: 0 } : this.stage.getBoundingClientRect();
    this.dot.style.inlineSize = `${Math.round(Math.max(28, Math.min(56, 44 * zoom)))}px`;
    this.dot.style.translate = `calc(${x - box.left}px - 50%) calc(${y - box.top}px - 50%)`;
  }

  private send(type: string, x: number, y: number) {
    const on = this.down?.on;
    if (!on?.isConnected) return;
    const mouse = type === 'click' || type === 'contextmenu';
    const init = { bubbles: true, cancelable: true, composed: true, view: window, clientX: x, clientY: y, button: 0, buttons: type === 'pointerup' || mouse ? 0 : 1 };
    still(this.stage, () => on.dispatchEvent(mouse ? new MouseEvent(type, { ...init, detail: 1 }) : new PointerEvent(type, { ...init, pointerId: this.id, pointerType: 'mouse', isPrimary: true })));
    if (this.down) Object.assign(this.down, { x, y });
  }

  private readonly debts: Array<() => void> = [];
  /** Says how to put something back, in case the round is cut short. It has to do nothing if it is already there. */
  owe(back: () => void) {
    this.debts.push(back);
  }
  /** Puts everything back at once, out of sight. */
  settle() {
    still(this.stage, () => {
      for (const back of this.debts.splice(0).reverse()) back();
    });
  }
  /** The same as `drag`, in no time and without the circle. */
  jump(on: Element, dx: number, dy: number, from: readonly [number, number] = [0.5, 0.5]) {
    const box = on.getBoundingClientRect();
    const x = box.left + box.width * from[0];
    const y = box.top + box.height * from[1];
    this.down = { on, x, y };
    this.send('pointerdown', x, y);
    if (dx || dy) this.send('pointermove', x + dx, y + dy);
    this.lift();
    this.down = null;
  }

  private lift() {
    this.send('pointerup', this.down!.x, this.down!.y);
  }

  /** Presses `el`; says whether it could. `long` holds the finger, which opens the menu of that place. */
  async tap(el: Element | null | undefined, after = 900, points?: ReadonlyArray<readonly [number, number]>, long = false): Promise<boolean> {
    if (!el || !free(el)) return false;
    let at = spotOf(el, points);
    if (!at) return false;
    this.put(at.x, at.y, at.zoom, at.on);
    await this.rest(30);
    this.dot.dataset.ofTouch = 'near';
    await this.rest(240);
    // The page may have moved in the meantime
    at = spotOf(el, points);
    if (!at) {
      delete this.dot.dataset.ofTouch;
      return false;
    }
    this.put(at.x, at.y, at.zoom, at.on);
    this.dot.dataset.ofTouch = 'down';
    this.down = { on: at.on, x: at.x, y: at.y };
    this.send('pointerdown', at.x, at.y);
    await this.rest(long ? 520 : 190);
    if (long) this.send('contextmenu', at.x, at.y);
    this.lift();
    if (!long) this.send('click', at.x, at.y);
    this.down = null;
    // It leaves with the finger: what was pressed may be moving away
    delete this.dot.dataset.ofTouch;
    await this.rest(after);
    return true;
  }

  /** Presses, moves by `dx`, `dy` pixels of the scene, and lets go. `scroller` moves with the finger. */
  async drag(el: Element, from: readonly [number, number], dx: number, dy: number, o: { ms?: number; scroller?: Element; after?: number } = {}): Promise<boolean> {
    const at = spotOf(el, o.scroller ? [from, [0.5, 0.5], [0.5, 0.3]] : [from], o.scroller !== undefined);
    if (!at) return false;
    this.put(at.x, at.y, at.zoom, at.on);
    await this.rest(30);
    this.dot.dataset.ofTouch = 'near';
    await this.rest(240);
    this.dot.dataset.ofTouch = 'down';
    this.down = { on: at.on, x: at.x, y: at.y };
    if (!o.scroller) this.send('pointerdown', at.x, at.y);
    await this.rest(120);
    const start = this.stage.getBoundingClientRect();
    const top = o.scroller?.scrollTop ?? 0;
    const left = o.scroller?.scrollLeft ?? 0;
    await this.along(o.ms ?? 700, (k) => {
      const now = this.stage.getBoundingClientRect();
      const x = at.x + now.left - start.left + dx * at.zoom * k;
      const y = at.y + now.top - start.top + dy * at.zoom * k;
      this.put(x, y, at.zoom, at.on);
      if (o.scroller) o.scroller.scrollTo({ left: left - dx * k, top: top - dy * k, behavior: 'instant' });
      else this.send('pointermove', x, y);
    });
    await this.rest(130);
    if (!o.scroller) this.lift();
    this.down = null;
    delete this.dot.dataset.ofTouch;
    await this.rest(o.after ?? 900);
    return true;
  }

  /** Presses a field and goes through `values`, one key at a time; it ends with the text it had. */
  async write(input: HTMLInputElement | HTMLTextAreaElement, values: readonly string[]): Promise<boolean> {
    const field = input.closest<HTMLElement>('.mn-field, .mn-search-bar') ?? input;
    if (!(await this.tap(input, 200))) return false;
    const old = input.value;
    const say = (value: string) => {
      if (input.value === value) return;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    field.dataset.ofTyping = '';
    try {
      await this.rest(400);
      for (const [i, value] of values.entries()) {
        say(value);
        // A pause where it stops deleting, or typing
        const turns = i > 0 && i < values.length - 1 && values[i + 1]!.length > value.length !== value.length > values[i - 1]!.length;
        await this.rest(turns ? 900 : 90);
      }
      await this.rest(500);
    } finally {
      delete field.dataset.ofTyping;
      say(old);
    }
    await this.rest(500);
    return true;
  }

  /** Moves the handle of a native range input, which does not listen to scripts. */
  async pull(slider: HTMLElement, input: HTMLInputElement, to: number): Promise<void> {
    const box = slider.getBoundingClientRect();
    const span = Number(input.max) - Number(input.min) || 1;
    const from = Number(input.value);
    const at = (value: number) => (value - Number(input.min)) / span;
    const zoom = box.height / slider.offsetHeight || 1;
    const go = (value: number) => {
      const now = slider.getBoundingClientRect();
      this.put(now.left + now.width * at(value), now.top + now.height / 2, zoom, slider);
    };
    go(from);
    await this.rest(30);
    this.dot.dataset.ofTouch = 'near';
    await this.rest(240);
    this.dot.dataset.ofTouch = 'down';
    slider.setAttribute('data-mn-dragging', '');
    try {
      await this.rest(120);
      await this.along(700, (k) => {
        const value = from + (to - from) * k;
        go(value);
        // Letting go in another scene takes it away from every slider
        slider.setAttribute('data-mn-dragging', '');
        input.value = String(value);
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await this.rest(150);
    } finally {
      slider.removeAttribute('data-mn-dragging');
    }
    delete this.dot.dataset.ofTouch;
    await this.rest(700);
  }

  away() {
    if (this.down) this.lift();
    this.down = null;
    delete this.dot.dataset.ofTouch;
    const { dot } = this;
    setTimeout(() => dot.remove(), 260);
  }
}

/* ---------- what to do with each thing ---------- */

const isOn = (el: Element) => el.matches('[aria-pressed="true"], [aria-selected="true"], [aria-checked="true"], [aria-current]:not([aria-current="false"]), :checked');
async function until(hand: Hand, done: () => boolean, most: number) {
  for (let ms = 0; ms < most && !done(); ms += 100) await hand.rest(100);
}

/** The things of which only one can be picked, `el` among them. */
function peersOf(el: Element, stage: HTMLElement): Element[] {
  if (el instanceof HTMLInputElement && el.type === 'radio') return [...stage.querySelectorAll(`input[type="radio"][name="${CSS.escape(el.name)}"]`)];
  const nav = el.matches(NAV_ITEM) && el.closest('.mn-nav-bar, .mn-nav-rail, .mn-nav-drawer');
  if (nav) return [...nav.querySelectorAll(NAV_ITEM)];
  const role = el.getAttribute('role');
  if (role === 'tab') return [...(el.closest('[role="tablist"]')?.querySelectorAll('[role="tab"]') ?? [])];
  if (role === 'radio') return [...(el.closest('[role="radiogroup"], [data-of-radio]')?.querySelectorAll('[role="radio"]') ?? [])];
  if (role === 'option' && el.closest('[role="listbox"]')?.getAttribute('aria-multiselectable') !== 'true') return [...(el.closest('[role="listbox"]')?.querySelectorAll('[role="option"]') ?? [])];
  const group = el.hasAttribute('aria-pressed') && el.closest('[data-of-one], [data-of-rate], .mn-button-group[data-mn-variant="connected"]:not([data-mn-multiple])');
  if (group) return [...group.querySelectorAll('[aria-pressed]')];
  return [];
}

/** Goes to another one and comes back. */
async function tour(hand: Hand, el: Element, peers: Element[]): Promise<number> {
  const within = peers.filter((item) => free(item) && spotOf(item));
  // In a rating, the ones before the picked star are on too
  const picked = () => peers.filter(isOn).at(el.closest('[data-of-rate]') ? -1 : 0);
  const home = within.find((item) => item === picked());
  const others = within.filter((item) => item !== home);
  if (!others.length || (!home && peers.some(isOn))) return 0;
  const from = Math.max(0, others.indexOf(el));
  if (home) hand.owe(() => picked() !== home && (home as HTMLElement).click());
  let taps = (await hand.tap(others[from], 1200)) ? 1 : 0;
  if (home && (await hand.tap(home, 1000))) taps += 1;
  return taps;
}

/** What `opener` shows: a panel of the scene, a popover, or the menu of a FAB. */
function shownBy(opener: Element, stage: HTMLElement): { panel: HTMLElement; open: () => boolean } | null {
  const host = opener.closest<HTMLElement>('[data-of-fabmenu]');
  const fab = host?.querySelector<HTMLElement>('.mn-fab-menu');
  if (host && fab) return { panel: fab, open: () => host.hasAttribute('data-of-on') };
  const id = opener.getAttribute('popovertarget');
  const pop = id && document.getElementById(id);
  if (pop) return { panel: pop, open: () => pop.matches(':popover-open') };
  const name = (opener as HTMLElement).dataset.ofOpen;
  const panel = name && stage.querySelector<HTMLElement>(`[data-of-panel="${CSS.escape(name)}"]`);
  return panel ? { panel, open: () => !panel.hidden } : null;
}

/** Opens it and shuts it. In the menus where something is chosen, it chooses. */
async function openAndShut(hand: Hand, opener: Element): Promise<number> {
  const shown = shownBy(opener, hand.stage);
  if (!shown) return (await hand.tap(opener)) ? 1 : 0;
  const { panel, open } = shown;
  const started = open();
  // It goes away by itself. If the picture has it out, it is put away first to see it come
  const brief = Number(panel.dataset.ofFor);
  if (brief) {
    if (started) {
      panel.hidden = true;
      await hand.rest(700);
    }
    if (!(await hand.tap(opener, 0))) return 0;
    await until(hand, () => !open(), Math.min(brief, 4000) + 400);
    await hand.rest(500);
    return 1;
  }
  if (!started && !(await hand.tap(opener, 1100))) return 0;
  if (!started && !open()) return 1;
  const choices = opener.matches('.mn-menu-item') ? [] : [...panel.querySelectorAll('[role="menuitemradio"], [role="menuitemcheckbox"], [role="option"]')].filter((item) => free(item) && !isOn(item) && spotOf(item));
  if (choices.length) return (await hand.tap(choices[choices.length > 2 ? 1 : 0], 1100)) ? 2 : 1;
  // A panel as big as the screen covers what opened it, and has its own way out
  const away = spotOf(opener) ? opener : [...panel.querySelectorAll('[data-of-close]')].find((x) => free(x) && spotOf(x));
  if (!(await hand.tap(away, 1000))) return 1;
  return started && !open() && (await hand.tap(opener, 1100)) ? 2 : 1;
}

async function carousel(hand: Hand, el: HTMLElement): Promise<number> {
  const upright = el.dataset.mnOrientation === 'vertical';
  const by = (upright ? el.offsetHeight : el.offsetWidth) * (upright ? 0.42 : 0.62);
  const rtl = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
  if (upright) {
    const inner = [el, ...el.querySelectorAll('*')].find((x) => x.scrollHeight > x.clientHeight + 8 && getComputedStyle(x).overflowY !== 'visible');
    if (inner) hand.owe(() => inner.scrollTo({ top: 0, behavior: 'instant' }));
    if (inner) return ((await hand.drag(el, [0.5, 0.75], 0, -by, { scroller: inner })) ? 1 : 0) + ((await hand.drag(el, [0.5, 0.35], 0, by, { scroller: inner })) ? 1 : 0);
  }
  const at = () => [...el.querySelectorAll('.mn-carousel-item')].findIndex((item) => item.getAttribute('tabindex') === '0');
  const home = at();
  hand.owe(() => {
    const press = (key: string) => el.dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
    if (home <= 0) press('Home');
    else for (let left = 12; at() !== home && left; left -= 1) press(at() < home === rtl > 0 ? 'ArrowRight' : 'ArrowLeft');
  });
  let taps = 0;
  if (await hand.drag(el, rtl > 0 ? [0.82, 0.5] : [0.18, 0.5], -by * rtl, 0)) taps += 1;
  if (await hand.drag(el, rtl > 0 ? [0.18, 0.5] : [0.82, 0.5], by * rtl, 0)) taps += 1;
  return taps;
}

async function slide(hand: Hand, el: HTMLElement): Promise<number> {
  const native = el.querySelector<HTMLInputElement>('input[type="range"]');
  if (native) {
    if (native.disabled) return 0;
    const from = Number(native.value);
    const min = Number(native.min);
    const span = Number(native.max) - min;
    hand.owe(() => {
      if (Number(native.value) === from) return;
      native.value = String(from);
      for (const type of ['input', 'change']) native.dispatchEvent(new Event(type, { bubbles: true }));
    });
    await hand.pull(el, native, from - min > span * 0.6 ? from - span * 0.35 : from + span * 0.3);
    await hand.pull(el, native, from);
    native.dispatchEvent(new Event('change', { bubbles: true }));
    return 2;
  }
  const thumb = [...el.querySelectorAll<HTMLElement>('[role="slider"]')].at(-1);
  if (!thumb || el.getAttribute('aria-disabled') === 'true') return 0;
  const upright = el.dataset.mnOrientation === 'vertical';
  const rtl = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
  // In a range each handle is limited by the other: the ends are the ones of the track
  const min = Number(el.dataset.mnMin ?? 0);
  const span = Number(el.dataset.mnMax ?? 100) - min || 1;
  const value = () => Number(thumb.getAttribute('aria-valuenow'));
  const now = value();
  const length = (upright ? el.offsetHeight : el.offsetWidth) - 12;
  const by = ((now - min) / span > 0.6 ? -0.34 : 0.3) * length;
  const move = (px: number): [number, number] => (upright ? [0, -px] : [px * rtl, 0]);
  const zoom = el.getBoundingClientRect().height / el.offsetHeight || 1;
  hand.owe(() => {
    if (value() === now) return;
    const [dx, dy] = move(((now - value()) / span) * length * zoom);
    hand.jump(thumb, dx, dy);
  });
  if (!(await hand.drag(thumb, [0.5, 0.5], ...move(by), { after: 700 }))) return 0;
  // Back to the very same value, wherever the handle ended
  await hand.drag(thumb, [0.5, 0.5], ...move(((now - value()) / span) * length), { after: 700 });
  return 2;
}

/** The hour of the clock, the hour box, and back to the first hour. */
async function clock(hand: Hand, face: HTMLElement): Promise<number> {
  const boxes = face.closest('[data-of-pick]')?.querySelectorAll('.mn-time-picker-box');
  const hour = boxes?.[0];
  const onHour = hour?.getAttribute('aria-pressed') === 'true';
  // Without the box there is no way back to the hours
  if (onHour && !spotOf(hour)) return 0;
  const now = Number(face.getAttribute('aria-valuenow'));
  const steps = onHour ? 12 : 60;
  // Position of a value on the ring of numbers (radius 101 of a 256 dial)
  const at = (value: number): Array<readonly [number, number]> => {
    const turn = ((value % steps) / steps) * 2 * Math.PI;
    const r = (onHour && now > 12 ? 69 : 101) / 256;
    return [[0.5 + Math.sin(turn) * r, 0.5 - Math.cos(turn) * r]];
  };
  const other = onHour ? (now % 12) + (now > 12 ? 12 : 0) + (now % 12 > 8 ? -3 : 3) : (now + 20) % 60;
  if (!spotOf(face, at(now))) return 0;
  hand.owe(() => {
    const back = () => onHour && hour?.getAttribute('aria-pressed') !== 'true' && hour instanceof HTMLElement && hour.click();
    back();
    // The clock goes on to the minutes a moment after picking the hour, also when that was the last press
    setTimeout(() => still(hand.stage, back), 300);
    if (Number(face.getAttribute('aria-valuenow')) !== now) hand.jump(face, 0, 0, at(now)[0]);
  });
  if (!(await hand.tap(face, 1100, at(other)))) return 0;
  if (onHour) await hand.tap(hour, 700);
  await hand.tap(face, 1100, at(now));
  if (onHour) await hand.tap(hour, 500);
  return 3;
}

async function day(hand: Hand, cell: Element): Promise<number> {
  const calendar = cell.closest('[data-of-date]');
  const cells = [...(calendar?.querySelectorAll('.mn-date-picker-grid .mn-date-picker-cell:not([data-mn-outside])') ?? [])].filter((x) => free(x) && spotOf(x));
  const picked = cells.filter((x) => x.getAttribute('aria-selected') === 'true');
  const name = (x?: Element) => x?.getAttribute('aria-label');
  const find = (label?: string | null) => [...(calendar?.querySelectorAll('.mn-date-picker-cell') ?? [])].find((x) => name(x) === label);
  if (!cells.length) return 0;
  // A range: its two ends again. One day: another one, and back
  if (picked.length > 1) {
    const [first, last] = [name(picked[0]), name(picked.at(-1))];
    hand.owe(() => {
      const on = [...(calendar?.querySelectorAll('.mn-date-picker-cell[aria-selected="true"]') ?? [])].map(name);
      if (on.length === picked.length && on[0] === first && on.at(-1) === last) return;
      for (const label of [first, last]) (find(label) as HTMLElement | undefined)?.click();
      // The first press may have been the end of a range half made
      if (find(first)?.getAttribute('aria-selected') !== 'true') for (const label of [first, last]) (find(label) as HTMLElement | undefined)?.click();
    });
    return ((await hand.tap(find(first), 1000)) ? 1 : 0) + ((await hand.tap(find(last), 1000)) ? 1 : 0);
  }
  const home = name(picked[0]);
  const at = picked[0] ? cells.indexOf(picked[0]) : 8;
  const other = cells[at + 9] ?? cells[at - 9] ?? cells[0];
  if (home) hand.owe(() => find(home)?.getAttribute('aria-selected') !== 'true' && (find(home) as HTMLElement | undefined)?.click());
  let taps = (await hand.tap(find(name(other)), 1000)) ? 1 : 0;
  if (home && (await hand.tap(find(home), 900))) taps += 1;
  return taps;
}

async function wheel(hand: Hand, el: HTMLElement): Promise<number> {
  const row = el.querySelector<HTMLElement>('.mn-scroll-field-row')?.offsetHeight ?? 48;
  const from = el.getAttribute('aria-valuenow');
  hand.owe(() => el.getAttribute('aria-valuenow') !== from && el.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true })));
  if (!(await hand.drag(el, [0.5, 0.5], 0, -row, { ms: 500, after: 800 }))) return 0;
  if (el.getAttribute('aria-valuenow') !== from) await hand.drag(el, [0.5, 0.5], 0, row, { ms: 500, after: 700 });
  return 2;
}

/** Handle of a sheet: the finger takes it to another height, and back. */
async function grip(hand: Hand, el: HTMLElement): Promise<number> {
  const height = el.closest<HTMLElement>('.of-sheet')?.offsetHeight ?? 0;
  const stops = el.dataset.ofGrip!.split(' ').map(Number);
  const at = stops.reduce((best, stop, i) => (Math.abs(stop - height) < Math.abs(stops[best]! - height) ? i : best), 0);
  const by = (stops[at + 1] ?? stops[0]!) - height;
  if (!(await hand.drag(el, [0.5, 0.5], 0, -by, { ms: 620, after: 1100 }))) return 0;
  await hand.drag(el, [0.5, 0.5], 0, by, { ms: 620, after: 700 });
  return 2;
}

/** A month or a year of the open list of a calendar. */
async function month(hand: Hand, option: HTMLElement): Promise<number> {
  const calendar = option.closest<HTMLElement>('[data-of-date]');
  const heads = () => [...(calendar?.querySelectorAll<HTMLElement>('.mn-date-picker-header [aria-expanded]') ?? [])];
  const options = () => [...(calendar?.querySelectorAll<HTMLElement>('.mn-date-picker-option') ?? [])];
  const which = heads().findIndex((head) => head.getAttribute('aria-expanded') === 'true');
  const home = options().find(isOn)?.textContent;
  hand.owe(() => {
    if (options().find(isOn)?.textContent === home) return;
    if (!options().length) heads()[which]?.click();
    options().find((item) => item.textContent === home)?.click();
    if (!options().length) heads()[which]?.click();
  });
  return (await hand.tap(option, 1400)) ? 1 : 0;
}

const grow = (text: string, from = 0) => Array.from({ length: text.length - from + 1 }, (_, i) => text.slice(0, from + i));
/** What somebody would write there. Without an idea, the field is only pressed. */
function keysFor(input: HTMLInputElement | HTMLTextAreaElement, stage: HTMLElement): string[] {
  const there = (text: string, from = 0) => {
    const up = grow(text, from);
    return [...up.slice().reverse(), ...up.slice(1)];
  };
  if (input.value.trim()) return there(input.value, Math.max(0, input.value.length - 6));
  const list = (input as HTMLElement).dataset.ofSearch;
  const hit = list && stage.querySelector(`[data-of-panel="${CSS.escape(list)}"] :is(.mn-list-item, .mn-menu-item, [data-of-hit])`)?.textContent?.trim();
  const label = `${input.closest('.mn-field')?.querySelector('label')?.textContent ?? ''} ${input.getAttribute('aria-label') ?? ''}`;
  const text = hit
    ? hit.slice(0, 4).trim().toLowerCase()
    : input.type === 'password'
      ? 'abcdef'
      : input.type === 'tel'
        ? '600 555'
        : input.type === 'email'
          ? 'elisa@'
          : /apellido|surname|last name/iu.test(label)
            ? 'Beckett'
            : /nombre|name|usuario|titular/iu.test(label)
              ? 'Elisa'
              : input.type === 'search'
                ? 'pan'
                : '';
  const up = grow(text);
  return [...up, ...up.slice(0, -1).reverse()];
}

/** Uses one thing and leaves it as it was. Says how many times it pressed. */
async function use(hand: Hand, el: HTMLElement): Promise<number> {
  const { stage } = hand;
  const count = async (...els: Array<Element | null | undefined>) => {
    let taps = 0;
    for (const x of els) if (await hand.tap(x)) taps += 1;
    return taps;
  };
  if (el.matches('.mn-carousel')) return carousel(hand, el);
  if (el.matches('mn-slider, .mn-slider')) return slide(hand, el);
  if (el.matches('.mn-date-picker-cell')) return day(hand, el);
  if (el.matches('.mn-dial-face')) return clock(hand, el);
  if (el.matches('.mn-scroll-field')) return wheel(hand, el);
  if (el.matches('.mn-swipe-reveal')) {
    const row = el.querySelector<HTMLElement>('.mn-swipe-content');
    const side = el.querySelector<HTMLElement>('.mn-swipe-actions')?.offsetWidth ?? 120;
    const open = el.querySelector('.mn-swipe-actions:not([inert])') !== null;
    if (!row || (open && !el.hasAttribute('data-of-swiped'))) return 0;
    const sign = getComputedStyle(el).direction === 'rtl' ? 1 : -1;
    const at = (shut: boolean): readonly [number, number] => (shut ? [0.62, 0.5] : [0.36, 0.5]);
    hand.owe(() => {
      if ((el.querySelector('.mn-swipe-actions:not([inert])') !== null) !== open) row.dispatchEvent(new KeyboardEvent('keydown', { key: sign > 0 ? 'ArrowRight' : 'ArrowLeft', bubbles: true, cancelable: true }));
    });
    if (!(await hand.drag(row, at(!open), side * 1.05 * (open ? -sign : sign), 0))) return 0;
    await hand.drag(row, at(open), side * 1.05 * (open ? sign : -sign), 0);
    return 2;
  }
  if (el.matches('[data-of-sort] > *')) {
    const by = el.offsetHeight * 1.05;
    if (!el.nextElementSibling || !(await hand.drag(el, [0.4, 0.5], 0, by))) return 0;
    await hand.drag(el, [0.4, 0.5], 0, -by);
    return 2;
  }
  if (el.matches('[data-of-grip]')) return grip(hand, el);
  if (el.matches('.mn-date-picker-option')) return month(hand, el);
  if (el.matches('[data-of-open], [popovertarget], [data-of-fabmenu] > .mn-fab')) return openAndShut(hand, el);
  if (el.matches('[data-of-run]')) {
    const job = el.closest<HTMLElement>('[data-of-job]');
    if (!(await hand.tap(el, 300))) return 0;
    await until(hand, () => job?.dataset.ofState !== 'wait', 8000);
    await hand.rest(1200);
    return 1;
  }
  if (el.matches('[data-of-context]')) {
    const menu = stage.querySelector<HTMLElement>(`[data-of-panel="${CSS.escape(el.dataset.ofContext!)}"]`);
    if (menu && !menu.hidden) {
      menu.hidden = true;
      await hand.rest(700);
    }
    return (await hand.tap(el, 1600, [[0.4, 0.3], [0.5, 0.5]], true)) ? 1 : 0;
  }
  if (el.matches('.of-chip-add')) {
    const input = el as HTMLInputElement;
    if (!(await hand.tap(input, 300))) return 0;
    for (const text of grow('Elisa Beckett')) {
      input.value = text;
      await hand.rest(80);
    }
    await hand.rest(400);
    still(stage, () => input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })));
    await hand.rest(1200);
    return 1;
  }
  if (el.matches('input, textarea') && !el.matches('[type="checkbox"], [type="radio"], [type="range"]')) {
    const input = el as HTMLInputElement;
    if (input.readOnly) return count(el);
    return (await hand.write(input, keysFor(input, stage))) ? 2 : 0;
  }
  const peers = peersOf(el, stage);
  if (peers.length > 1) return tour(hand, el, peers);
  // Two presses for what stays on: there and back
  if (el.matches('[aria-pressed], [type="checkbox"], [aria-expanded], summary, [role="option"], [data-of-phase], [data-of-grow] *, [data-of-clock] *')) {
    const was = isOn(el);
    hand.owe(() => isOn(el) !== was && el.click());
    return count(el, el);
  }
  // It put its own panel away: call it again if something in the scene does
  const panel = el.closest<HTMLElement>('[data-of-panel]');
  const taps = await count(el);
  if (panel?.hidden && !stage.querySelector('[data-of-panel]:not([hidden])')) taps && (await count(stage.querySelector(`[data-of-open="${CSS.escape(panel.dataset.ofPanel!)}"]`)));
  return taps;
}

/** What slides inside `root`, itself included, and which way. */
function sliding(root: HTMLElement): { el: HTMLElement; axis: 'x' | 'y' } | null {
  for (const el of [root, ...root.querySelectorAll<HTMLElement>('*')]) {
    const { overflowX, overflowY } = getComputedStyle(el);
    if (/auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight + 12) return { el, axis: 'y' };
    if (/auto|scroll/.test(overflowX) && el.scrollWidth > el.clientWidth + 12) return { el, axis: 'x' };
  }
  return null;
}
/** Slides it with the finger, and back. */
async function glide(hand: Hand, query: string): Promise<void> {
  const root = hand.stage.querySelector<HTMLElement>(query || '[data-of-scroller]') ?? hand.stage;
  const found = sliding(root);
  if (!found) return;
  const { el, axis } = found;
  const { scrollLeft: left, scrollTop: top } = el;
  hand.owe(() => el.scrollTo({ left, top, behavior: 'instant' }));
  const [at, most, view] = axis === 'y' ? [top, el.scrollHeight - el.clientHeight, el.clientHeight] : [left, el.scrollWidth - el.clientWidth, el.clientWidth];
  const by = most - at > 16 ? Math.min(most - at, view * 0.42) : -Math.min(at, view * 0.42);
  const [far, near] = by > 0 ? [0.78, 0.36] : [0.36, 0.78];
  const go = (from: number, px: number) => (axis === 'y' ? hand.drag(el, [0.55, from], 0, px, { scroller: el, after: 1000 }) : hand.drag(el, [from, 0.5], px, 0, { scroller: el, after: 1000 }));
  if (await go(far, -by)) await go(near, by);
}

/** Uncovered points of a veil: pressing there puts away what is over it. */
const bare = (veil: Element) =>
  ([[0.92, 0.5], [0.08, 0.5], [0.5, 0.1], [0.5, 0.2], [0.92, 0.9]] as const).filter(([fx, fy]) => {
    const box = veil.getBoundingClientRect();
    return document.elementFromPoint(box.left + box.width * fx, box.top + box.height * fy) === veil;
  });

/** One round of a scene: its steps, one after another. */
async function round(hand: Hand, steps: readonly string[]): Promise<void> {
  const { stage } = hand;
  for (const step of steps) {
    const how = /^[+~>-]/.exec(step)?.[0] ?? '';
    const query = step.slice(how.length);
    if (how === '~') await glide(hand, query);
    else if (how === '-') {
      const el = stage.querySelector<HTMLElement>(query);
      await hand.rest(1500);
      if (el) el.hidden = true;
      await hand.rest(1200);
    }
    else if (how === '>') {
      const job = stage.querySelector<HTMLElement>('[data-of-job]');
      still(stage, () => stage.querySelector<HTMLElement>('[data-of-reset]')?.click());
      await until(hand, () => job?.dataset.ofState === 'wait', 400);
      await until(hand, () => job?.dataset.ofState !== 'wait', 9000);
      await hand.rest(1800);
    } else {
      const el = [...stage.querySelectorAll<HTMLElement>(query)].find((x) => free(x) && spotOf(x, undefined, true));
      if (!el) continue;
      if (how) await hand.tap(el, 1200, el.matches('.of-veil') ? bare(el) : undefined);
      else await use(hand, el);
    }
  }
}

/* ---------- the way back ---------- */

/** Traces of a press or of the focus: they do not count as a change. */
const TRACES = /^(tabindex|data-mn-(rippling|pointer-focus))$/;
/** The scene in one text, without the circle, to know whether anything in it is different. */
const look = (stage: HTMLElement) =>
  [...stage.querySelectorAll<HTMLElement>('*:not(.of-touch)')]
    .map((el) => {
      const marks = el.getAttributeNames().filter((name) => !TRACES.test(name)).map((name) => `${name}=${name === 'style' ? el.style.cssText.replace(/--[\w-]+-r[xy]:[^;]*;?/g, '').trim() : el.getAttribute(name)}`);
      const field = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ? `${el.value} ${(el as HTMLInputElement).checked} ${(el as HTMLInputElement).indeterminate}` : '';
      const text = [...el.childNodes].map((node) => (node instanceof Text ? node.data : '')).join('');
      // The order changes when one is taken away and put back
      return `${el.tagName} ${marks.filter((mark) => mark !== 'style=').sort().join(' ')} ${field} ${text}`;
    })
    .join('\n');

const MARKS = ['disabled', 'aria-pressed', 'aria-selected', 'aria-checked', 'aria-current', 'aria-expanded', 'hidden', 'data-of-gone', 'data-of-on', 'data-of-state', 'data-of-shown', 'data-mn-collapsed', 'data-mn-expanded', 'data-mn-open', 'data-mn-hidden', 'data-mn-scheme', 'data-of-big', 'data-of-phase', 'data-mn-error', 'data-mn-dragging', 'aria-invalid'];

/** Remembers how a scene looks; the result puts it back. */
function remember(stage: HTMLElement): () => void {
  const marks = [stage, ...stage.querySelectorAll<HTMLElement>('*')].map((el) => [el, MARKS.map((name) => el.getAttribute(name))] as const);
  const styled = [stage, ...stage.querySelectorAll<HTMLElement>('.of-sheet, .mn-menu[data-of-panel], [data-of-kind], [data-of-hit], .mn-menu-item, .mn-list-item, [data-of-wrong]')].map((el) => [el, el.getAttribute('style')] as const);
  const fields = [...stage.querySelectorAll<HTMLInputElement>('input, textarea')].map((el) => [el, el.value, el.checked, el.indeterminate] as const);
  const texts = [...stage.querySelectorAll<HTMLElement>('[data-of-shows], [data-of-heard]')].filter((el) => !el.childElementCount).map((el) => [el, el.textContent] as const);
  const scrolls = [...stage.querySelectorAll<HTMLElement>('[data-of-scroller]')].map((el) => [el, el.scrollTop] as const);
  const lists = [...stage.querySelectorAll<HTMLElement>('[data-of-sort], :has(> .of-chip-add)')].map((el) => [el, [...el.children]] as const);
  const put = (el: Element, name: string, value: string | null) => {
    if (el.getAttribute(name) === value) return;
    if (value === null) el.removeAttribute(name);
    else el.setAttribute(name, value);
  };
  return () => {
    for (const el of stage.querySelectorAll<HTMLElement>('[popover]:popover-open')) el.hidePopover();
    const mark = () => {
      for (const [el, values] of marks) MARKS.forEach((name, i) => put(el, name, values[i] ?? null));
    };
    mark();
    for (const [el, style] of styled) put(el, 'style', style);
    for (const [el, text] of texts) if (el.textContent !== text) el.textContent = text;
    for (const [el, top] of scrolls) if (Math.abs(el.scrollTop - top) > 1) el.scrollTo({ top, behavior: 'instant' });
    for (const [el, items] of lists) if (el.children.length !== items.length || items.some((item, i) => el.children[i] !== item)) el.replaceChildren(...items);
    for (const [el, value, checked, mixed] of fields) {
      if (el.value !== value && el.type !== 'range') {
        el.value = value;
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (el.checked !== checked) el.checked = checked;
      if (el.indeterminate !== mixed) el.indeterminate = mixed;
    }
    // Some fields change their neighbours when they are written
    mark();
  };
}

/* ---------- when ---------- */

/** Rest of a scene between two rounds. */
const PAUSE = 2000;

/**
 * The browser keeps one `popover="auto"` open at a time, so the menu of a scene would close the one of
 * another. While the circle uses them they are `manual`.
 */
function loosen(stage: HTMLElement) {
  for (const menu of stage.querySelectorAll<HTMLElement>('[popover="auto"]')) {
    menu.dataset.ofHeld = '';
    if (!menu.matches(':popover-open')) menu.popover = 'manual';
  }
}
/** Back to `auto`; an open one, when it closes, because the change would close it. */
function tighten(stage: HTMLElement) {
  for (const menu of stage.querySelectorAll<HTMLElement>('[data-of-held]')) {
    const back = () => {
      if (menu.matches(':popover-open') || stage.hasAttribute('aria-busy')) return;
      menu.removeEventListener('toggle', back);
      menu.popover = 'auto';
      delete menu.dataset.ofHeld;
    };
    menu.addEventListener('toggle', back);
    back();
  }
}

/** Plays the scenes of `container` that are in view and have something to show; returns the cleanup. `calmDown` stops what a scene had left for later. */
export function mountAutoplay(container: HTMLElement, slug: string, calmDown: (stage: HTMLElement) => void): () => void {
  const steps = new Map([...container.querySelectorAll<HTMLElement>('[data-of]')].map((stage) => [stage, playOf(slug, stage)] as const).filter(([, play]) => play.length));
  if (!steps.size) return () => {};
  const life = new AbortController();
  const heard = { signal: life.signal, passive: true } as const;
  const shown = new Set<HTMLElement>();
  const playing = new Map<HTMLElement, AbortController>();
  /** When the next round of each scene is due. */
  const next = new Map<HTMLElement, number>();
  /** Scenes left half way, with what puts them back. */
  const halves = new Map<HTMLElement, () => void>();
  let over: HTMLElement | null = null;
  let quiet = performance.now() + 900;
  let person = 0;
  let timer = 0;

  const sceneAt = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('[data-of]') : null);
  const tidy = (stage: HTMLElement) => {
    const back = halves.get(stage);
    halves.delete(stage);
    back?.();
  };
  const stop = () => {
    for (const one of playing.values()) one.abort();
  };
  const soon = (ms = 120) => {
    clearTimeout(timer);
    if (!life.signal.aborted) timer = window.setTimeout(start, ms);
  };
  /** Somebody is here: nothing moves until a while after. */
  const hush = (ms: number) => {
    quiet = Math.max(quiet, performance.now() + ms);
    stop();
    soon(ms + 20);
  };

  const busy = () => document.querySelector('dialog[open]') !== null || Boolean(document.activeElement?.matches('input, textarea, select, [contenteditable]'));

  function start() {
    if (life.signal.aborted || document.hidden || !sceneMotion()) return;
    const now = performance.now();
    if (quiet > now) return soon(quiet - now + 20);
    if (busy()) return soon(1000);
    // The mouse went over them and left without pressing anything
    for (const stage of [...halves.keys()]) if (stage !== over && !playing.has(stage)) tidy(stage);
    const due = (stage: HTMLElement) => next.get(stage) ?? 0;
    const able = [...shown].filter((el) => !playing.has(el) && el !== over && due(el) < Infinity && !el.querySelector(':focus-visible'));
    // The ones that are still loading something can wait
    const [first, second] = able.filter((el) => !el.querySelector('[data-of-state="wait"]')).sort((a, b) => due(a) - due(b));
    if (!first) {
      if (able.length) soon(600);
      return;
    }
    if (due(first) > now) return soon(due(first) - now + 20);
    void play(first);
    // One after another, so that they do not all press at the same time
    if (second) soon(Math.max(350, due(second) - now));
  }

  async function play(stage: HTMLElement) {
    const abort = new AbortController();
    playing.set(stage, abort);
    // Nobody asked for these changes: they are not read out
    stage.setAttribute('aria-busy', 'true');
    loosen(stage);
    const was = look(stage);
    const back = remember(stage);
    const hand = new Hand(stage, abort.signal);
    halves.set(stage, () => {
      const undo = () => {
        calmDown(stage);
        hand.settle();
        still(stage, back);
      };
      if (look(stage) === was) undo();
      else fade(stage, undo);
    });
    const from = performance.now();
    let whole = false;
    try {
      await round(hand, steps.get(stage)!);
      // Time to see how it ended, before it goes back
      if (look(stage) !== was) await hand.rest(500);
      whole = true;
    } catch (error) {
      if (error !== STOP) throw error;
    } finally {
      hand.away();
      stage.removeAttribute('aria-busy');
      playing.delete(stage);
      const end = performance.now();
      // Nothing to press in it: it is not tried again until more of it can be seen
      next.set(stage, !whole ? 0 : end - from < 200 ? Infinity : end + PAUSE);
      if (whole || !shown.has(stage) || !sceneMotion()) tidy(stage);
      tighten(stage);
      soon(200);
    }
  }

  const watch = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting, intersectionRatio, intersectionRect } of entries) {
        const stage = target as HTMLElement;
        if (next.get(stage) === Infinity) next.set(stage, 0);
        if (isIntersecting && (intersectionRatio >= 0.3 || intersectionRect.height > innerHeight * 0.4)) shown.add(stage);
        // A little less than to start, so that a small scroll does not cut them
        else if (intersectionRatio < 0.15) {
          shown.delete(stage);
          if (playing.has(stage)) playing.get(stage)!.abort();
          else if (!isIntersecting) tidy(stage);
        }
      }
      soon();
    },
    { threshold: [0, 0.15, 0.3, 0.5, 0.75, 1] },
  );
  for (const stage of steps.keys()) watch.observe(stage);

  // The mouse: the scene under it is of whoever moves it
  container.addEventListener(
    'pointerover',
    (e) => {
      if (!e.isTrusted || e.pointerType === 'touch') return;
      over = sceneAt(e.target);
      if (over) playing.get(over)?.abort();
      if (!over) soon(500);
    },
    heard,
  );
  document.addEventListener(
    'pointerout',
    (e) => {
      if (!e.isTrusted || e.pointerType === 'touch' || (e.relatedTarget && container.contains(e.relatedTarget as Node))) return;
      over = null;
      soon(500);
    },
    heard,
  );
  // A press inside a scene stops that scene so the reader can use it; presses outside (tabs, TOC, chrome) keep playing
  const press = (e: Event) => {
    if (!e.isTrusted) return;
    const target = e.target instanceof Element ? e.target : null;
    const stage = sceneAt(target);
    // Their menus close when pressing elsewhere, as they do for people
    for (const menu of container.querySelectorAll<HTMLElement>('[data-of-held]:popover-open')) {
      if (!menu.contains(target) && !target?.closest?.(`[popovertarget="${menu.id}"]`)) menu.hidePopover();
    }
    if (!stage || !steps.has(stage)) return;
    person = performance.now();
    halves.delete(stage);
    unveil(stage);
    hush(5000);
  };
  document.addEventListener('pointerdown', press, { ...heard, capture: true });
  document.addEventListener('keydown', press, { ...heard, capture: true });
  // The finger was only moving the page
  document.addEventListener(
    'pointercancel',
    (e) => {
      if (!e.isTrusted) return;
      quiet = performance.now() + 1200;
      soon(1220);
    },
    heard,
  );
  // Components move the focus when they are used: here it stays with the reader
  document.addEventListener(
    'focusin',
    (e) => {
      const stage = sceneAt(e.target);
      if (!stage || !playing.has(stage)) return;
      if (performance.now() - person < 400) return playing.get(stage)!.abort();
      const from = e.relatedTarget as HTMLElement | null;
      const { scrollX, scrollY } = window;
      if (from && !stage.contains(from)) from.focus({ preventScroll: true });
      else (e.target as HTMLElement).blur();
      requestAnimationFrame(() => {
        if (window.scrollY !== scrollY || window.scrollX !== scrollX) window.scrollTo({ left: scrollX, top: scrollY, behavior: 'instant' });
      });
    },
    heard,
  );
  // Links and forms of the scenes go nowhere
  document.addEventListener(
    'click',
    (e) => {
      const stage = sceneAt(e.target);
      if (!e.isTrusted && stage && playing.has(stage) && (e.target as Element).closest('a[href], [type="submit"]')) e.preventDefault();
    },
    { signal: life.signal },
  );
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : soon(500)), heard);

  /** Buttons and scenes follow the choice. */
  const settle = () => {
    for (const button of container.querySelectorAll<HTMLElement>('[data-of-motion]')) {
      const fresh = document.createRange().createContextualFragment(motionButton(button.classList.contains('of-motion'))).firstElementChild!;
      button.innerHTML = fresh.innerHTML;
      for (const name of ['aria-label', 'title']) if (fresh.hasAttribute(name)) button.setAttribute(name, fresh.getAttribute(name)!);
    }
    if (sceneMotion()) soon(300);
    else stop();
  };
  window.addEventListener(
    MOTION_EVENT,
    () => {
      quiet = performance.now();
      settle();
    },
    heard,
  );
  container.addEventListener(
    'click',
    (e) => {
      if (!(e.target as Element | null)?.closest?.('[data-of-motion]')) return;
      try {
        localStorage.setItem(STORE, sceneMotion() ? 'off' : 'on');
      } catch {}
      window.dispatchEvent(new Event(MOTION_EVENT));
    },
    heard,
  );
  // "Reduce motion" of the docs also counts here, even if the scenes had been told to play
  const calmer = new MutationObserver(() => {
    try {
      if (document.documentElement.hasAttribute('data-mn-reduced-motion') && localStorage.getItem(STORE) === 'on') localStorage.removeItem(STORE);
    } catch {}
    settle();
  });
  calmer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mn-reduced-motion'] });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', settle, heard);

  return () => {
    life.abort();
    stop();
    clearTimeout(timer);
    watch.disconnect();
    calmer.disconnect();
  };
}
