/**
 * Touch-scroll-safe tap selection helper (`bindTapSelect`).
 *
 * Solves mobile scroll-vs-tap conflicts cleanly:
 * - NEVER commits selection on `pointerdown` and NEVER calls `preventDefault()` on touch `pointerdown`.
 * - Cancels selection if pointer moves beyond `slop` (default 8px), `pointercancel` fires,
 *   or any scroll occurs inside `root` during the gesture.
 * - Commits strictly on `click` (inheriting native touch-pan cancellation, keyboard & AT support).
 * - Optional `preserveFocus` calls `e.preventDefault()` ONLY on desktop left-button `mousedown`
 *   targeting an item, preserving combobox `<input>` focus without blocking touch scroll or scrollbars.
 */

export interface TapSelectOptions {
  /** Movement slop in px before treating the gesture as a scroll/drag. Default: `8`. */
  slop?: number;
  /** Prevent mouse focus theft when clicking an item (e.g. combobox options). Default: `false`. */
  preserveFocus?: boolean;
}

export function bindTapSelect(
  root: HTMLElement,
  itemSelector: string,
  onSelect: (item: HTMLElement, event: MouseEvent) => void,
  options: TapSelectOptions = {},
): () => void {
  const slop = options.slop ?? 8;
  let pointerId: number | null = null;
  let startX = 0;
  let startY = 0;
  let moved = false;

  const findItem = (e: Event) => {
    const item = (e.target as Element | null)?.closest?.<HTMLElement>(itemSelector);
    return item && root.contains(item) ? item : null;
  };

  const stop = () => {
    pointerId = null;
    root.removeEventListener('pointermove', onMove);
    root.removeEventListener('pointercancel', onCancel);
    root.removeEventListener('scroll', onCancel, true);
  };
  const onCancel = () => {
    moved = true;
    stop();
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerId === pointerId && Math.hypot(e.clientX - startX, e.clientY - startY) > slop) onCancel();
  };
  const onDown = (e: PointerEvent) => {
    if ((e.isTrusted && e.isPrimary === false) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    moved = false;
    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointercancel', onCancel, { passive: true });
    root.addEventListener('scroll', onCancel, { passive: true, capture: true });
  };
  const onMouseDown = (e: MouseEvent) => {
    if (e.button === 0 && findItem(e)) e.preventDefault();
  };
  const onClick = (e: MouseEvent) => {
    const wasMoved = moved;
    moved = false;
    stop();
    if (wasMoved) return;
    const item = findItem(e);
    if (item && !item.hasAttribute('disabled') && item.getAttribute('aria-disabled') !== 'true') onSelect(item, e);
  };

  root.addEventListener('pointerdown', onDown, { passive: true });
  if (options.preserveFocus) root.addEventListener('mousedown', onMouseDown);
  root.addEventListener('click', onClick);

  return () => {
    stop();
    root.removeEventListener('pointerdown', onDown);
    if (options.preserveFocus) root.removeEventListener('mousedown', onMouseDown);
    root.removeEventListener('click', onClick);
  };
}
