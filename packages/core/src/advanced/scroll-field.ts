/** Short list that turns like a wheel, with a spring. */
import { prefersReducedMotion } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitValue } from '../events.ts';
import { bindFormValue, muteInnerEvents, type ValueHandle } from '../forms/value.ts';
import { createGestureRecognizer } from '../gestures/index.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getPrefix } from '../prefix.ts';
import { clamp } from './math.ts';
import { bindEvents, inertHandle } from './picker-parts.ts';

export interface ScrollFieldOptions extends EnhanceOptions {
  /** Texts to choose from. In HTML, `"00,15,30,45"`. */
  items?: readonly string[];
  /** Position of the chosen one. */
  index?: number;
  /** Text of the chosen one. It wins over `index`. */
  value?: string;
  /** After the last one comes the first. By default, it does. */
  loop?: boolean;
  /** Name in the form, which receives the text of the chosen one. */
  name?: string;
  /** Another one has been chosen. */
  onChange?: (detail: ScrollFieldDetail) => void;
}

/** Detail of the `change` event of a scroll field. */
export interface ScrollFieldDetail {
  index: number;
  value: string;
}

/** Reads and sets the text of the chosen one. */
export type ScrollFieldHandle = ValueHandle<string>;

/** The arrows, Page Up, Page Down, Home and End turn it. Enter, or typing straight away, writes the value. */
export function enhanceScrollField(container: HTMLElement, options: ScrollFieldOptions = {}): ScrollFieldHandle {
  const prefix = options.prefix ?? getPrefix();
  const { items = [], loop, name, ...given } = readOptions(
    container,
    options,
    { items: Array, index: 0, value: String, loop: true, name: String },
    prefix,
  );
  const count = items.length;
  if (count === 0 || !claim(container, 'scroll-field')) return inertHandle('');
  /** Distance between neighbours: 52dp, 60dp in the taller inline time picker (set in CSS). */
  const pitch = () => parseFloat(getComputedStyle(container).getPropertyValue('--_pitch')) || 52;

  const wanted = items.indexOf(given.value ?? '');
  const first = wanted === -1 ? clamp(given.index, 0, count - 1) : wanted;
  let index = first;
  /** Item of the last `change`. */
  let announced = first;
  /** Scroll position in items. It keeps counting when looping, so each row keeps its value while it moves. */
  let pos = index;
  /** Where it is turning to, while `rafId` is not 0. */
  let goal = index;
  let rafId = 0;

  const isDisabled = () => container.getAttribute('aria-disabled') === 'true';

  container.setAttribute('role', 'spinbutton');
  container.tabIndex = isDisabled() ? -1 : 0;
  container.setAttribute('aria-valuemin', '1');
  container.setAttribute('aria-valuemax', String(count));

  const list = document.createElement('div');
  list.className = cls('scroll-field-list', prefix);
  const selectedAttr = dataAttr('selected', prefix);
  list.setAttribute('aria-hidden', 'true');

  const input = document.createElement('input');
  input.type = 'text';
  input.className = cls('scroll-field-input', prefix);
  input.autocomplete = 'off';

  const pool = Array.from({ length: 5 }, () => {
    const row = document.createElement('div');
    row.className = cls('scroll-field-row', prefix);
    list.appendChild(row);
    return row;
  });

  container.replaceChildren(list, input);

  const wrapIdx = (i: number) => (loop ? ((i % count) + count) % count : clamp(i, 0, count - 1));

  const render = () => {
    const center = Math.round(pos);
    for (let occ = center - 2; occ <= center + 2; occ++) {
      const row = pool[((occ % 5) + 5) % 5]!;
      const text = !loop && (occ < 0 || occ >= count) ? '' : (items[wrapIdx(occ)] ?? '');
      if (row.textContent !== text) row.textContent = text;
      row.style.setProperty('--_n', (occ - pos).toFixed(3));
      row.toggleAttribute(selectedAttr, occ === center);
    }

    const activeIdx = wrapIdx(center);
    container.setAttribute('aria-valuenow', String(activeIdx + 1));
    container.setAttribute('aria-valuetext', items[activeIdx] ?? '');
  };

  const notify = () => {
    if (index === announced) return;
    announced = index;
    const value = items[index]!;
    form.sync();
    emitValue<ScrollFieldDetail>(container, 'change', { index, value }, options.onChange);
  };

  /** Springs to `occ`; `initialVel` is in items per second. */
  const settleTo = (occ: number, initialVel = 0) => {
    cancelAnimationFrame(rafId);
    const target = loop ? occ : clamp(occ, 0, count - 1);
    goal = target;
    const offset = pos - target;
    const startTime = performance.now();
    const w = 20; // Critically damped settle rate (ω = 20 rad/s)
    const carry = initialVel + w * offset;
    const instant = prefersReducedMotion();

    const tick = (now: number) => {
      const t = (now - startTime) / 1000;
      const decay = Math.exp(-w * t);
      const vel = (carry - w * (offset + carry * t)) * decay;
      pos = target + (offset + carry * t) * decay;
      if (instant || (Math.abs(pos - target) < 0.01 && Math.abs(vel) < 0.1)) {
        pos = target;
        rafId = 0;
        index = wrapIdx(target);
        render();
        notify();
        return;
      }
      render();
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  };

  const editAttr = dataAttr('editing', prefix);
  const isEditing = () => container.hasAttribute(editAttr);
  const curOcc = () => Math.round(pos);
  /** Position of item `i` counted from the current one. */
  const occOf = (i: number) => curOcc() + i - wrapIdx(curOcc());

  const enterEdit = () => {
    if (isDisabled()) return;
    // If it was still turning, it stops where it was going
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      pos = goal;
      index = wrapIdx(goal);
      render();
      notify();
    }
    input.value = items[index] ?? '';
    for (const name of ['aria-label', 'aria-labelledby']) {
      const text = container.getAttribute(name);
      if (text) input.setAttribute(name, text);
    }
    container.setAttribute(editAttr, '');
    container.tabIndex = -1;
    input.focus();
    input.select();
  };

  const exitEdit = (commit: boolean, restoreFocus = true) => {
    container.removeAttribute(editAttr);
    container.tabIndex = isDisabled() ? -1 : 0;
    if (commit) {
      const q = input.value.trim().toLowerCase();
      const match = items.findIndex((it) => it.toLowerCase() === q || it.toLowerCase().startsWith(q));
      if (match !== -1) {
        index = match;
        pos = occOf(match);
        render();
        notify();
      }
    }
    if (restoreFocus && !isDisabled()) container.focus();
  };

  let dragStart = 0;
  let dragPitch = 1;
  const disposeGesture = createGestureRecognizer(container, {
    axis: 'y',
    shouldStart: () => !isEditing() && !isDisabled(),
    onStart: () => {
      cancelAnimationFrame(rafId);
      rafId = 0;
      dragStart = pos;
      dragPitch = pitch();
    },
    onMove: (d) => {
      const next = dragStart - d.dy / dragPitch;
      pos = loop ? next : clamp(next, 0, count - 1);
      render();
    },
    onEnd: (d) => {
      const vel = -d.vy / dragPitch;
      settleTo(Math.round(Math.abs(d.vy) < 180 ? pos : pos + vel * 0.15), vel);
    },
    onCancel: () => settleTo(curOcc(), 0),
    onTap: (d) => {
      if (isDisabled()) return;
      const rect = container.getBoundingClientRect();
      const relY = d.y - (rect.top + rect.height / 2);
      if (Math.abs(relY) < pitch() / 2) enterEdit();
      else settleTo(curOcc() + (relY > 0 ? 1 : -1));
    },
  });

  /** When the page last took the wheel: a page that is already moving must not get caught by the field. */
  let pageWheel = -Infinity;
  const onPageWheel = (e: Event) => {
    if (!e.defaultPrevented) pageWheel = e.timeStamp;
  };
  const onWheel = (e: WheelEvent) => {
    if (isDisabled() || isEditing() || e.deltaY === 0 || e.timeStamp - pageWheel < 300) return;
    const cur = curOcc();
    const stepDir = e.deltaY > 0 ? 1 : -1;
    if (!loop && ((stepDir < 0 && cur <= 0) || (stepDir > 0 && cur >= count - 1))) return;
    e.preventDefault();
    settleTo(cur + stepDir);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (isDisabled()) return;
    if (isEditing()) {
      if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); exitEdit(e.key === 'Enter', true); }
      return;
    }
    const target: Record<string, number> = {
      ArrowDown: curOcc() + 1,
      ArrowUp: curOcc() - 1,
      PageDown: curOcc() + 5,
      PageUp: curOcc() - 5,
      Home: occOf(0),
      End: occOf(count - 1),
    };
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key in target) { e.preventDefault(); settleTo(target[e.key]!); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enterEdit(); }
    // The key itself is then written in the box, in place of what it had
    else if (e.key.length === 1) enterEdit();
  };

  const onBlur = () => {
    if (isEditing()) exitEdit(true, false);
  };

  let disabledObserver: MutationObserver | null = null;
  if (typeof MutationObserver !== 'undefined') {
    disabledObserver = new MutationObserver(() => {
      if (isDisabled()) {
        if (isEditing()) exitEdit(false, false);
        container.tabIndex = -1;
      } else if (!isEditing()) {
        container.tabIndex = 0;
      }
    });
    disabledObserver.observe(container, { attributes: true, attributeFilter: ['aria-disabled'] });
  }

  const unbind = bindEvents([
    [container, 'wheel', onWheel as EventListener, { passive: false }],
    [document, 'wheel', onPageWheel, { passive: true }],
    [container, 'keydown', onKeyDown as EventListener],
    [input, 'blur', onBlur],
  ]);
  const unmute = muteInnerEvents(input);
  render();

  const setIndex = (i: number) => {
    cancelAnimationFrame(rafId);
    rafId = 0;
    index = announced = i;
    pos = occOf(i);
    render();
    form.sync();
  };
  const form = bindFormValue(container, () => [[name, items[index]!]], () => setIndex(first));

  return Object.assign(
    () => {
      cancelAnimationFrame(rafId);
      disabledObserver?.disconnect();
      container.removeAttribute(editAttr);
      disposeGesture();
      unbind();
      unmute();
      form.dispose();
      release(container, 'scroll-field');
    },
    {
      getValue: () => items[index]!,
      setValue: (value: string) => {
        const i = items.indexOf(value);
        if (i !== -1) setIndex(i);
      },
    },
  );
}
