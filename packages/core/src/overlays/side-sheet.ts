/** Side sheet that can be resized and dismissed with a gesture. */
import { announce, isRtl, requestClose } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitState } from '../events.ts';
import { createGestureRecognizer } from '../gestures/index.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';

export interface SideSheetOptions extends EnhanceOptions {
  /** With a handle at its edge that changes its width. */
  resizable?: boolean;
  /** In pixels. By default, 260. */
  minWidth?: number;
  /** In pixels. By default, 640. */
  maxWidth?: number;
  /** Width it takes with two presses on the handle, Enter or a `data-mn-sheet-expand` button. By default, 600. */
  expandedWidth?: number;
  /** How far it has to be dragged away to close, in pixels. By default, 120. */
  dismissThreshold?: number;
  /** Its width has changed. */
  onSizeChange?: (detail: SideSheetDetail) => void;
}

/** Detail of the `sizechange` event of a side sheet. `moving` is off once the handle is released. */
export interface SideSheetDetail {
  width: number;
  moving: boolean;
}

/**
 * Lets a side `dialog.mn-sheet` be dragged away, and gives it a handle that changes its width if it is resizable. It
 * fires `sizechange` with a `SideSheetDetail`. Before closing it fires `cancel`, as with Escape, and the page can
 * prevent it.
 */
export function enhanceSideSheet(sheet: HTMLDialogElement, options: SideSheetOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(sheet, 'side-sheet')) return () => {};

  const { resizable, minWidth, maxWidth, expandedWidth, dismissThreshold } = readOptions(
    sheet,
    options,
    { resizable: false, minWidth: 260, maxWidth: 640, expandedWidth: 600, dismissThreshold: 120 },
    prefix,
  );
  const expandedAttr = dataAttr('expanded', prefix);

  const dragAttr = dataAttr('dragging', prefix);
  let handleBtn = sheet.querySelector<HTMLButtonElement>(sel('sheet-side-handle', prefix));
  const added = resizable && !handleBtn;
  if (resizable && !handleBtn) {
    handleBtn = document.createElement('button');
    handleBtn.type = 'button';
    handleBtn.className = cls('sheet-side-handle', prefix);
    sheet.prepend(handleBtn);
  }
  if (resizable && handleBtn) {
    handleBtn.setAttribute('role', 'separator');
    handleBtn.setAttribute('aria-orientation', 'vertical');
    handleBtn.setAttribute('aria-valuemin', String(minWidth));
    if (!handleBtn.hasAttribute('aria-label')) handleBtn.setAttribute('aria-label', getLabels().resizeSideSheet);
  }

  const widest = () => Math.min(maxWidth, window.innerWidth - 24);
  const width = () => sheet.getBoundingClientRect().width || parseFloat(sheet.style.inlineSize) || 360;
  /** What a screen reader says of the handle. While the sheet is closed it has no width, so it is read again on reaching it. */
  const say = (px = width()) => {
    if (!resizable) return;
    handleBtn?.setAttribute('aria-valuemax', String(widest()));
    handleBtn?.setAttribute('aria-valuenow', String(Math.round(px)));
  };
  const setWidth = (px: number, moving = false) => {
    const detail: SideSheetDetail = { width: Math.round(px), moving };
    sheet.style.inlineSize = `${detail.width}px`;
    say(px);
    emitState(sheet, 'sizechange', detail, options.onSizeChange);
  };
  say();

  const getEdgeSign = (): 1 | -1 => {
    const edge = sheet.getAttribute(dataAttr('edge', prefix)) === 'start' ? 'start' : 'end';
    const rtl = isRtl(sheet);
    // +1 means moving right (+dx) shrinks/dismisses the sheet; -1 means moving left (-dx) shrinks/dismisses it.
    if (edge === 'end') return rtl ? -1 : 1;
    return rtl ? 1 : -1;
  };

  let startW = 0;
  let currentDragDismiss = 0;
  let justDragged = false;
  let dragTimer: ReturnType<typeof setTimeout> | undefined;
  let widthTimer: ReturnType<typeof setTimeout> | undefined;
  const gestureTarget = handleBtn ?? sheet;

  const toggleExpanded = () => {
    const isExp = sheet.hasAttribute(expandedAttr);
    sheet.toggleAttribute(expandedAttr, !isExp);
    setWidth(Math.min(isExp ? 400 : expandedWidth, widest()));
  };

  const disposeGesture = createGestureRecognizer(gestureTarget, {
    axis: 'x',
    shouldStart: (e) =>
      Boolean(handleBtn) ||
      !(e.target as Element | null)?.closest?.('input, textarea, select, [role="slider"], table, [contenteditable]'),
    onStart: () => {
      justDragged = true;
      startW = width();
      currentDragDismiss = 0;
      sheet.setAttribute(dragAttr, '');
    },
    onMove: (d) => {
      const shrinkDelta = d.dx * getEdgeSign();
      const maxAllowed = widest();
      if (resizable && shrinkDelta < 0) {
        // Growing width inward with 0.2x elastic overshoot resistance past maxAllowed
        const desired = startW - shrinkDelta;
        sheet.style.translate = '0 0';
        currentDragDismiss = 0;
        setWidth(desired <= maxAllowed ? desired : maxAllowed + (desired - maxAllowed) * 0.2, true);
      } else if (shrinkDelta > 0) {
        if (resizable && startW - shrinkDelta >= minWidth) {
          sheet.style.translate = '0 0';
          currentDragDismiss = 0;
          setWidth(startW - shrinkDelta, true);
        } else {
          // Past minimum width -> slide outward to dismiss
          const overflow = resizable ? shrinkDelta - Math.max(0, startW - minWidth) : shrinkDelta;
          currentDragDismiss = Math.max(0, overflow);
          const physX = currentDragDismiss * getEdgeSign();
          sheet.style.translate = `${Math.round(physX)}px 0`;
        }
      }
    },
    onEnd: (d) => {
      sheet.removeAttribute(dragAttr);
      clearTimeout(dragTimer);
      dragTimer = setTimeout(() => {
        justDragged = false;
      }, 50);
      const maxAllowed = widest();
      const curW = parseFloat(sheet.style.inlineSize) || startW;
      if (resizable && curW !== startW) setWidth(Math.min(curW, maxAllowed));
      sheet.toggleAttribute(expandedAttr, curW >= Math.min(expandedWidth - 40, maxAllowed));

      // A quick drag of the handle only makes it narrower, unless it goes past its minimum
      const flung = d.vx * getEdgeSign() > 520 && (!resizable || currentDragDismiss > 0);
      sheet.style.translate = '';
      if (currentDragDismiss <= dismissThreshold && !flung) return;
      if (!requestClose(sheet)) return;
      announce(getLabels().sideSheetClosed);
      // Once out of sight, it gets back the width it had before being dragged away
      if (resizable) widthTimer = setTimeout(() => setWidth(startW), 300);
    },
    onCancel: () => {
      sheet.removeAttribute(dragAttr);
      justDragged = false;
      sheet.style.translate = '';
    },
  });

  const onHandleDblClick = () => {
    if (justDragged) return;
    if (resizable) toggleExpanded();
  };

  const onSheetClick = (e: MouseEvent) => {
    if (resizable && (e.target as Element | null)?.closest(`[${dataAttr('sheet-expand', prefix)}]`)) toggleExpanded();
  };

  const onHandleKey = (e: KeyboardEvent) => {
    if (!resizable) return;
    const step = (e.shiftKey ? 48 : 24) * -getEdgeSign();
    let next: number;
    if (e.key === 'ArrowRight') next = width() + step;
    else if (e.key === 'ArrowLeft') next = width() - step;
    else if (e.key === 'Home') next = minWidth;
    else if (e.key === 'End') next = maxWidth;
    else if (e.key === 'Enter') {
      e.preventDefault();
      toggleExpanded();
      return;
    } else return;
    e.preventDefault();
    next = Math.max(minWidth, Math.min(widest(), next));
    sheet.toggleAttribute(expandedAttr, next >= Math.min(expandedWidth - 40, widest()));
    setWidth(next);
  };
  const onHandleFocus = () => say();

  handleBtn?.addEventListener('focus', onHandleFocus);
  handleBtn?.addEventListener('keydown', onHandleKey);
  handleBtn?.addEventListener('dblclick', onHandleDblClick);
  sheet.addEventListener('click', onSheetClick);

  return () => {
    clearTimeout(dragTimer);
    clearTimeout(widthTimer);
    sheet.removeAttribute(dragAttr);
    disposeGesture();
    handleBtn?.removeEventListener('focus', onHandleFocus);
    handleBtn?.removeEventListener('keydown', onHandleKey);
    handleBtn?.removeEventListener('dblclick', onHandleDblClick);
    sheet.removeEventListener('click', onSheetClick);
    if (added) handleBtn?.remove();
    release(sheet, 'side-sheet');
  };
}
