/** Bottom sheet that stops at several heights. */
import { announce, requestClose } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitState } from '../events.ts';
import { createGestureRecognizer } from '../gestures/index.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';
import { clamp } from './math.ts';

/** `collapsed` leaves only the top in view, and the rest are parts of the screen. */
export type SheetDetent = 'collapsed' | 'half' | 'full' | `${number}%` | `${number}px`;

export interface BottomSheetOptions extends EnhanceOptions {
  /** Heights it stops at, from the lowest to the tallest. By default, `['half', 'full']`; in HTML, `"half full"`. */
  detents?: readonly SheetDetent[];
  /** The one it opens at. By default, the lowest. */
  detent?: SheetDetent;
  /** It closes when it is dragged down. By default, it does. */
  hideable?: boolean;
  /** It has opened at a height, or changed to another. */
  onDetentChange?: (detail: BottomSheetDetail) => void;
}

/** Detail of the `detentchange` event of a bottom sheet. */
export interface BottomSheetDetail {
  index: number;
  detent: SheetDetent;
}

/**
 * Gives a bottom `dialog.mn-sheet` a handle that changes its height: dragging it, pressing it, or with the up and
 * down arrows, Home and End. It fires `detentchange` with a `BottomSheetDetail`. Dragging it down closes it, after a
 * `cancel` that the page can prevent, as with Escape.
 */
export function enhanceBottomSheet(sheet: HTMLDialogElement, options: BottomSheetOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(sheet, 'bottom-sheet')) return () => {};
  const detentAttr = dataAttr('detent', prefix);
  const detentsAttr = dataAttr('detents', prefix);
  const dragAttr = dataAttr('dragging', prefix);

  const { hideable, ...given } = readOptions(sheet, options, { detents: Array, detent: String, hideable: true }, prefix);
  const detents: readonly SheetDetent[] = given.detents?.length ? given.detents : ['half', 'full'];
  const last = detents.length - 1;
  const opensAt = sheet.getAttribute(detentAttr);
  const first = Math.max(0, detents.indexOf(given.detent!));
  sheet.setAttribute(detentsAttr, detents.join(' '));

  let handle = sheet.querySelector<HTMLElement>(sel('sheet-handle-button', prefix));
  const added = !handle;
  if (!handle) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = cls('sheet-handle-button', prefix);
    sheet.prepend(button);
    handle = button;
  }
  if (!handle.matches('[aria-label], [aria-labelledby]') && !handle.textContent?.trim()) {
    handle.setAttribute('aria-label', getLabels().changeSheetHeight);
  }

  let at = first;
  let offsetY = 0;

  const maxH = () => Math.max(240, window.innerHeight - 72);
  const heightOf = (detent: SheetDetent): number => {
    const most = maxH();
    if (detent === 'full') return most;
    if (detent === 'half') return most * 0.5;
    if (detent === 'collapsed') return 112;
    if (detent.endsWith('%')) return most * (parseFloat(detent) / 100);
    return clamp(parseFloat(detent) || most * 0.5, 96, most);
  };

  const moveTo = (y: number) => {
    offsetY = y;
    sheet.style.setProperty('--_sheet-y', `${y.toFixed(1)}px`);
  };
  /** Puts it at its height, after a drag or when the window changes. */
  const place = () => moveTo(Math.max(0, maxH() - heightOf(detents[at]!)));

  const stopAt = (index: number, say = true) => {
    at = clamp(index, 0, last);
    const detent = detents[at]!;
    sheet.setAttribute(detentAttr, detent);
    place();
    emitState<BottomSheetDetail>(sheet, 'detentchange', { index: at, detent }, options.onDetentChange);
    if (say) announce(getLabels().sheetPosition(Math.round((heightOf(detent) / maxH()) * 100)));
  };

  // Closed, it waits out of sight: `[open]` takes it there from the height it was at
  const close = () => {
    if (sheet.open && !requestClose(sheet)) place();
  };

  const onHandleClick = () => {
    if (last > 0) stopAt(at === last ? 0 : at + 1);
    else if (hideable) close();
  };

  const onHandleKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const places: Record<string, number> = { ArrowUp: at + 1, ArrowDown: at - 1, Home: 0, End: last };
    const next = places[e.key];
    if (next === undefined) return;
    e.preventDefault();
    if (next !== at && detents[next]) stopAt(next);
  };

  let startY = 0;
  const disposeGesture = createGestureRecognizer(handle, {
    axis: 'y',
    suppressClickAfterDrag: true,
    onStart: () => {
      startY = offsetY;
      sheet.setAttribute(dragAttr, '');
    },
    onMove: (d) => {
      const y = startY + d.dy;
      // Past its tallest it resists more and more
      const reach = maxH() * 0.05;
      moveTo(y < 0 ? -((reach * -y) / (-y + reach)) : y);
    },
    onEnd: (d) => {
      sheet.removeAttribute(dragAttr);
      // A quick drag goes to the next height; only a very quick one closes it from above the lowest
      if (d.vy < -320) return stopAt(at + 1);
      if (d.vy > 320) return hideable && (at === 0 || d.vy >= 1800) ? close() : stopAt(at - 1);

      const visible = maxH() - offsetY;
      if (hideable && visible < heightOf(detents[0]!) - 40) return close();
      const away = detents.map((detent) => Math.abs(visible - heightOf(detent)));
      stopAt(away.indexOf(Math.min(...away)));
    },
    onCancel: () => {
      sheet.removeAttribute(dragAttr);
      place();
    },
  });

  const onResize = () => {
    if (sheet.open && !sheet.hasAttribute(dragAttr)) place();
  };

  // Every time it opens, at its first height
  const mo =
    typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver(() => {
          if (sheet.open) stopAt(first, false);
        });
  mo?.observe(sheet, { attributes: true, attributeFilter: ['open'] });

  handle.addEventListener('click', onHandleClick);
  handle.addEventListener('keydown', onHandleKeyDown);
  window.addEventListener('resize', onResize);
  if (sheet.open) stopAt(first, false);

  return () => {
    disposeGesture();
    mo?.disconnect();
    handle.removeEventListener('click', onHandleClick);
    handle.removeEventListener('keydown', onHandleKeyDown);
    window.removeEventListener('resize', onResize);
    sheet.removeAttribute(dragAttr);
    if (opensAt) sheet.setAttribute(detentAttr, opensAt);
    else sheet.removeAttribute(detentAttr);
    if (added) handle.remove();
    release(sheet, 'bottom-sheet');
  };
}
