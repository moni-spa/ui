/**
 * @moni-labs/ui/gestures — Ultra-light (<2KB), zero-dependency Pointer Gesture Engine.
 *
 * Powers interruptible, velocity-preserving gestures across Bottom Sheets, Carousels,
 * Swipe Reveal, Scroll Fields, and Sliders with axis locking & pointer capture.
 */

export { bindTapSelect, type TapSelectOptions } from './tap.ts';

/**
 * Returns the cumulative CSS zoom factor affecting `element` (using `currentCSSZoom`
 * when available, falling back to flat-tree ancestor multiplication).
 */
export function getEffectiveZoom(element: Element | null): number {
  if (!element) return 1;
  const z0 = (element as Element & { currentCSSZoom?: number }).currentCSSZoom;
  if (typeof z0 === 'number' && z0 > 0 && Number.isFinite(z0)) return z0;
  if (typeof getComputedStyle === 'undefined') return 1;
  let zoom = 1;
  for (let cur: Element | null = element; cur; cur = cur.parentElement) {
    const z = parseFloat((getComputedStyle(cur) as CSSStyleDeclaration & { zoom?: string }).zoom ?? '1');
    if (z > 0 && z !== 1 && Number.isFinite(z)) zoom *= z;
  }
  return zoom;
}

export type GestureAxis = 'x' | 'y' | 'both';

export interface GestureEventDetail {
  readonly pointerId: number;
  readonly startX: number;
  readonly startY: number;
  readonly x: number;
  readonly y: number;
  readonly dx: number;
  readonly dy: number;
  /** Filtered instantaneous horizontal velocity in px/sec. */
  readonly vx: number;
  /** Filtered instantaneous vertical velocity in px/sec. */
  readonly vy: number;
  readonly axis: 'x' | 'y' | null;
  readonly elapsedMs: number;
  readonly originalEvent: PointerEvent;
}

export interface GestureOptions {
  /** Allowed drag axis. Default: `'both'`. */
  axis?: GestureAxis;
  /** Minimum movement in px before recognizing pan. Default: `6`. */
  threshold?: number;
  /** Minimum fling velocity (px/s) for `onSwipe`. Default: `380`. */
  swipeVelocity?: number;
  /** Duration in ms to trigger `onLongPress`. Default: `500`. */
  longPressMs?: number;
  /** Optional predicate to ignore drags starting inside interactive children. */
  shouldStart?: (e: PointerEvent) => boolean;
  /** Suppress the synthetic `click` fired after a drag completes (prevents accidental link/card taps). */
  suppressClickAfterDrag?: boolean;
  onStart?: (detail: GestureEventDetail) => void;
  onMove?: (detail: GestureEventDetail) => void;
  onEnd?: (detail: GestureEventDetail) => void;
  onSwipe?: (direction: 'left' | 'right' | 'up' | 'down', detail: GestureEventDetail) => void;
  onTap?: (detail: GestureEventDetail) => void;
  onLongPress?: (detail: GestureEventDetail) => void;
  onCancel?: () => void;
}

export function createGestureRecognizer(
  element: HTMLElement,
  options: GestureOptions,
): () => void {
  const axisMode = options.axis ?? 'both';
  const threshold = options.threshold ?? 6;
  const swipeVelocity = options.swipeVelocity ?? 380;
  const longPressMs = options.longPressMs ?? 500;

  let activePointer: number | null = null;
  let activeZoom = 1;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let startTime = 0;
  let lastTime = 0;
  let vx = 0;
  let vy = 0;
  let lockedAxis: 'x' | 'y' | null = null;
  let panning = false;
  let longPressFired = false;
  let longPressTimer: ReturnType<typeof setTimeout> | undefined;
  let suppressClick = false;
  let suppressTimer: ReturnType<typeof setTimeout> | undefined;

  const makeDetail = (e: PointerEvent): GestureEventDetail => ({
    pointerId: e.pointerId,
    startX,
    startY,
    x: e.clientX,
    y: e.clientY,
    dx: (e.clientX - startX) / activeZoom,
    dy: (e.clientY - startY) / activeZoom,
    vx,
    vy,
    axis: lockedAxis,
    elapsedMs: performance.now() - startTime,
    originalEvent: e,
  });

  const moveTarget: Window | HTMLElement = typeof window !== 'undefined' ? window : element;
  const toggleMoveListeners = (on: boolean) => {
    const fn = on ? 'addEventListener' : 'removeEventListener';
    moveTarget[fn]('pointermove', onPointerMove as EventListener);
    moveTarget[fn]('pointerup', onPointerUp as EventListener);
    moveTarget[fn]('pointercancel', onCancelEvent as EventListener);
  };

  const reset = () => {
    clearTimeout(longPressTimer);
    toggleMoveListeners(false);
    activePointer = null;
    lockedAxis = null;
    panning = false;
    longPressFired = false;
    vx = vy = 0;
  };

  const onPointerDown = (e: PointerEvent) => {
    if (activePointer !== null) return;
    if ((e.isTrusted && !e.isPrimary) || (e.pointerType !== 'touch' && e.button)) return;
    if (options.shouldStart && !options.shouldStart(e)) return;

    activePointer = e.pointerId;
    activeZoom = getEffectiveZoom(element);
    startX = lastX = e.clientX;
    startY = lastY = e.clientY;
    startTime = lastTime = performance.now();
    vx = vy = 0;
    lockedAxis = null;
    panning = longPressFired = false;

    toggleMoveListeners(true);

    if (options.onLongPress) {
      longPressTimer = setTimeout(() => {
        if (activePointer !== null && !panning) {
          longPressFired = true;
          options.onLongPress?.(makeDetail(e));
        }
      }, longPressMs);
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerId !== activePointer) return;
    const now = performance.now();
    const dt = Math.max(8, now - lastTime) / 1000;
    const instVx = (e.clientX - lastX) / activeZoom / dt;
    const instVy = (e.clientY - lastY) / activeZoom / dt;
    // Exponential smoothing prevents noisy single-frame velocity spikes on touchscreens
    vx = vx * 0.45 + instVx * 0.55;
    vy = vy * 0.45 + instVy * 0.55;
    lastX = e.clientX;
    lastY = e.clientY;
    lastTime = now;

    const dx = (e.clientX - startX) / activeZoom;
    const dy = (e.clientY - startY) / activeZoom;

    if (!panning) {
      if (Math.hypot(dx, dy) < threshold) return;
      const dominant: 'x' | 'y' = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      if (axisMode !== 'both' && dominant !== axisMode) {
        // Wrong axis — yield cleanly to native scrolling
        reset();
        return;
      }
      lockedAxis = dominant;
      panning = true;
      clearTimeout(longPressTimer);
      if (typeof element.setPointerCapture === 'function') {
        try {
          element.setPointerCapture(e.pointerId);
        } catch {
          // synthetic events in tests may not support capture
        }
      }
      options.onStart?.(makeDetail(e));
    }

    if (panning) {
      options.onMove?.(makeDetail(e));
    }
  };

  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerId !== activePointer) return;
    // Zero stale fling velocity when user paused >100ms before releasing
    if (performance.now() - lastTime > 100) {
      vx = 0;
      vy = 0;
    }
    const detail = makeDetail(e);
    const wasPanning = panning;
    const wasLongPress = longPressFired;
    reset();

    if (wasPanning) {
      if (options.suppressClickAfterDrag) {
        suppressClick = true;
        clearTimeout(suppressTimer);
        suppressTimer = setTimeout(() => {
          suppressClick = false;
        }, 80);
      }
      options.onEnd?.(detail);
      if (options.onSwipe) {
        if (Math.abs(detail.vx) >= swipeVelocity && Math.abs(detail.vx) > Math.abs(detail.vy)) {
          options.onSwipe(detail.vx > 0 ? 'right' : 'left', detail);
        } else if (Math.abs(detail.vy) >= swipeVelocity && Math.abs(detail.vy) > Math.abs(detail.vx)) {
          options.onSwipe(detail.vy > 0 ? 'down' : 'up', detail);
        }
      }
    } else if (!wasLongPress && detail.elapsedMs < longPressMs) {
      options.onTap?.(detail);
    }
  };

  const onCancelEvent = (e: PointerEvent) => {
    if (e.pointerId === activePointer) { reset(); options.onCancel?.(); }
  };

  /** `lostpointercapture` bubbles: ignore implicit touch capture leaving a child when `element` claims it. */
  const onLostCapture = (e: PointerEvent) => {
    if (e.target === element) onCancelEvent(e);
  };

  const onClickCapture = (e: MouseEvent) => {
    if (!suppressClick) return;
    suppressClick = false;
    e.preventDefault();
    e.stopPropagation();
  };

  /** The browser takes links and pictures away with the mouse, which would end the gesture. */
  const onDragStart = (e: Event) => {
    if (activePointer !== null && !(e.target as Element | null)?.closest?.('[draggable="true"]')) e.preventDefault();
  };

  const toggleRoot = (on: boolean) => {
    const fn = on ? 'addEventListener' : 'removeEventListener';
    element[fn]('pointerdown', onPointerDown as EventListener);
    element[fn]('dragstart', onDragStart);
    element[fn]('lostpointercapture', onLostCapture as EventListener);
    if (options.suppressClickAfterDrag) element[fn]('click', onClickCapture as EventListener, true);
  };
  toggleRoot(true);

  return () => {
    clearTimeout(suppressTimer);
    suppressClick = false;
    reset();
    toggleRoot(false);
  };
}
