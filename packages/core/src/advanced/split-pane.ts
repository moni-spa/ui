/** Two panes with a divider that can be dragged. */
import { isRtl } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitState } from '../events.ts';
import type { ValueHandle } from '../forms/value.ts';
import { createGestureRecognizer, getEffectiveZoom } from '../gestures/index.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';
import { clamp } from './math.ts';
import { inertHandle } from './picker-parts.ts';

export interface SplitPaneOptions extends EnhanceOptions {
  /** Part of the room that the first pane takes, in percent. By default, 50. */
  value?: number;
  /** The least and the most that the first pane can take, in percent. */
  min?: number;
  max?: number;
  /** Places where it settles when it is let go near them, in percent: `[30, 50, 70]`; in HTML, `"30 50 70"`. */
  detents?: readonly number[];
  /** One pane beside the other or, with `vertical`, over it. By default, `auto`: over it when narrower than `breakpoint`. */
  orientation?: 'horizontal' | 'vertical' | 'auto';
  /** In pixels. By default, 600. */
  breakpoint?: number;
  /** The divider has moved. */
  onSizeChange?: (detail: SplitPaneDetail) => void;
}

/** Detail of the `sizechange` event: the percent of the first pane. `moving` is off once the divider is released. */
export interface SplitPaneDetail {
  value: number;
  moving: boolean;
}

/** Reads and sets the percent of the first pane. */
export type SplitPaneHandle = ValueHandle<number>;

/**
 * Makes a `.mn-split-pane` work: two panes and a `.mn-drag-handle` between them. It fires `sizechange` with a
 * `SplitPaneDetail`. The arrows move the divider, more with Shift; Home and End take it to the ends, and Enter goes
 * from one of its `detents` to the next. At 0 or 100, one of the panes is put away.
 */
export function enhanceSplitPane(container: HTMLElement, options: SplitPaneOptions = {}): SplitPaneHandle {
  const prefix = options.prefix ?? getPrefix();
  const handle = container.querySelector<HTMLElement>(sel('drag-handle', prefix));
  const panes = Array.from(container.children).filter((el): el is HTMLElement => el instanceof HTMLElement && el !== handle);
  const [paneA, paneB] = panes;
  if (!handle || !paneA || !paneB || !claim(container, 'split-pane')) {
    return inertHandle(50);
  }

  const { min, max, breakpoint, orientation, ...given } = readOptions(
    container,
    options,
    { value: 50, min: 0, max: 100, detents: Array, orientation: 'auto', breakpoint: 600 },
    prefix,
  );
  const detents = (given.detents ?? []).map(Number);
  const orientAttr = dataAttr('orientation', prefix);
  const dragAttr = dataAttr('dragging', prefix);
  const awayAttr = dataAttr('collapsed', prefix);
  const isAuto = orientation === 'auto';
  const givenOrientation = container.getAttribute(orientAttr);

  let value = clamp(given.value, min, max);
  let upright = orientation === 'vertical';
  /** What the page knows: the last percent it was told, and the last one with the divider released. */
  let told = value;
  let settled = value;

  handle.setAttribute('role', 'separator');
  handle.tabIndex = 0;
  handle.setAttribute('aria-valuemin', String(min));
  handle.setAttribute('aria-valuemax', String(max));
  const isNamed = handle.hasAttribute('aria-label') || handle.hasAttribute('aria-labelledby');
  if (!isNamed) handle.setAttribute('aria-label', getLabels().resizePanes);

  const render = () => {
    container.style.setProperty('--_split', `${value}%`);
    handle.setAttribute('aria-valuenow', String(Math.round(value)));
    handle.setAttribute('aria-orientation', upright ? 'horizontal' : 'vertical');
    // A pane that is put away cannot have the focus either
    paneA.inert = value <= 2;
    paneB.inert = value >= 98;
    if (paneA.inert || paneB.inert) container.setAttribute(awayAttr, paneA.inert ? 'start' : 'end');
    else container.removeAttribute(awayAttr);
  };

  const moveTo = (next: number, moving = false) => {
    value = clamp(Math.round(next * 10) / 10, min, max);
    render();
    if (value === (moving ? told : settled)) return;
    told = value;
    if (!moving) settled = value;
    emitState<SplitPaneDetail>(container, 'sizechange', { value, moving }, options.onSizeChange);
  };

  const nearDetent = (at: number): number => {
    const near = detents.reduce((best, one) => (Math.abs(one - at) < Math.abs(best - at) ? one : best), Infinity);
    return Math.abs(near - at) <= 8 ? near : at;
  };

  const syncOrientation = () => {
    if (isAuto) upright = (container.clientWidth || window.innerWidth) < breakpoint;
    // The stylesheet lays the panes out from this attribute, also when it comes as an option
    container.setAttribute(orientAttr, upright ? 'vertical' : 'horizontal');
    render();
  };

  let from = value;
  const disposeGesture = createGestureRecognizer(handle, {
    axis: 'both',
    onStart: () => {
      from = value;
      handle.setAttribute(dragAttr, '');
    },
    onMove: (d) => {
      const rect = container.getBoundingClientRect();
      const room = Math.max(1, (upright ? rect.height : rect.width) / getEffectiveZoom(container));
      moveTo(from + ((upright ? d.dy : isRtl(container) ? -d.dx : d.dx) / room) * 100, true);
    },
    onEnd: () => {
      handle.removeAttribute(dragAttr);
      moveTo(nearDetent(value));
    },
    onCancel: () => {
      handle.removeAttribute(dragAttr);
      moveTo(from);
    },
  });

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const step = e.shiftKey ? 10 : 5;
    const side = !upright && isRtl(container) ? -step : step;
    const steps: Record<string, number> = { ArrowRight: side, ArrowLeft: -side, ArrowDown: step, ArrowUp: -step };
    let next: number | undefined;
    if (e.key in steps) next = value + steps[e.key]!;
    else if (e.key === 'Home') next = min;
    else if (e.key === 'End') next = max;
    else if (e.key === 'Enter' && detents.length > 0) next = detents.find((one) => one > value + 1) ?? detents[0]!;
    if (next === undefined) return;
    e.preventDefault();
    moveTo(next);
  };

  const ro = isAuto && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncOrientation) : null;
  ro?.observe(container);
  handle.addEventListener('keydown', onKeyDown);
  // The place it starts at is not a change to animate
  container.style.transition = 'none';
  syncOrientation();
  void container.offsetWidth;
  container.style.removeProperty('transition');

  const dispose = () => {
    disposeGesture();
    ro?.disconnect();
    handle.removeEventListener('keydown', onKeyDown);
    if (!isNamed) handle.removeAttribute('aria-label');
    if (givenOrientation) container.setAttribute(orientAttr, givenOrientation);
    else container.removeAttribute(orientAttr);
    container.removeAttribute(awayAttr);
    paneA.inert = false;
    paneB.inert = false;
    release(container, 'split-pane');
  };
  return Object.assign(dispose, {
    getValue: () => value,
    setValue: (next: number) => {
      told = settled = value = clamp(Number(next), min, max);
      render();
    },
  });
}
