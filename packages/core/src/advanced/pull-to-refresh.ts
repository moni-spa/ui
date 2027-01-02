/**
 * Pull-to-refresh container following Jetpack Compose `PullToRefresh.kt`:
 * pulls a contained M3 Expressive loading indicator from the top edge, morphing determinately
 * from Circle to SoftBurst until the threshold (`80px`), then springing into indeterminate refresh.
 */
import { announce, prefersReducedMotion } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { enhanceLoadingIndicator } from '../enhancers/loading-indicator.ts';
import { emitState } from '../events.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';
import { advanceSpring, M3E_SPRINGS, type SpringState } from '../springs.ts';
import { clamp } from './math.ts';

export interface PullToRefreshOptions extends EnhanceOptions {
  /** Adjusted pull distance (px) required to trigger a refresh. By default, `80` (as in Compose). */
  threshold?: number;
  /** Whether a refresh is currently active. */
  refreshing?: boolean;
  /** Disables the pull gesture. */
  disabled?: boolean;
  /** Scrollable element inside the container, or its id. By default, the container itself. */
  scrollTarget?: HTMLElement | string;
  /** Called when the user releases past `threshold`. */
  onRefresh?: () => void;
}

export type PullToRefreshHandle = (() => void) & {
  isRefreshing: () => boolean;
  setRefreshing: (refreshing: boolean) => void;
};

/** Compose `DragMultiplier` = 0.5f. */
const DRAG_MULTIPLIER = 0.5;
/** Minimum drag distance (px) before capturing vertical pull. */
const SLOP = 8;

/** Compose `calculateVerticalOffset` non-linear rubber-band resistance past threshold. */
function pullOffset(rawDistance: number, threshold: number): number {
  const adjusted = Math.max(0, rawDistance) * DRAG_MULTIPLIER;
  if (adjusted <= threshold) return adjusted;
  const overshoot = clamp(Math.abs(adjusted / threshold) - 1, 0, 2);
  const tension = overshoot - (overshoot * overshoot) / 4;
  return threshold + threshold * tension;
}

/**
 * Enhances an `.mn-pull-to-refresh` container with touch/pointer pull-to-refresh gesture,
 * Compose rubber-band physics, and a contained determinate -> indeterminate `LoadingIndicator`.
 */
export function enhancePullToRefresh(container: HTMLElement, options: PullToRefreshOptions = {}): PullToRefreshHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(container, 'pull-to-refresh')) {
    return Object.assign(() => {}, { isRefreshing: () => false, setRefreshing: () => {} });
  }

  const refreshingAttr = dataAttr('refreshing', prefix);
  const disabledAttr = dataAttr('disabled', prefix);
  const valueAttr = dataAttr('value', prefix);
  const containedAttr = dataAttr('contained', prefix);

  const readCfg = () =>
    readOptions(
      container,
      options,
      { threshold: 80, refreshing: false, disabled: false },
      prefix,
    );

  const resolveScroller = (): HTMLElement => {
    if (options.scrollTarget instanceof HTMLElement) return options.scrollTarget;
    const id = typeof options.scrollTarget === 'string' ? options.scrollTarget : container.getAttribute(dataAttr('scroll-target', prefix));
    if (id) return document.getElementById(id) ?? container;
    return container;
  };

  let holder = container.querySelector<HTMLElement>(sel('pull-to-refresh-indicator', prefix));
  let madeHolder = false;
  if (!holder) {
    holder = document.createElement('div');
    holder.className = cls('pull-to-refresh-indicator', prefix);
    container.prepend(holder);
    madeHolder = true;
  }

  let indicator = holder.querySelector<HTMLElement>(sel('loading-indicator', prefix));
  let madeIndicator = false;
  if (!indicator) {
    indicator = document.createElement('div');
    indicator.className = cls('loading-indicator', prefix);
    indicator.setAttribute(containedAttr, '');
    holder.append(indicator);
    madeIndicator = true;
  }
  const stopIndicator = enhanceLoadingIndicator(indicator, { prefix });

  let refreshing = Boolean(options.refreshing || container.hasAttribute(refreshingAttr));
  let pulling = false;
  let trackingId: number | null = null;
  let startX = 0;
  let startY = 0;
  let rawDistance = 0;
  let springRaf = 0;
  const spring: SpringState = { value: 0, velocity: 0, target: 0 };

  const renderOffset = (y: number, progress: number) => {
    const shown = refreshing || y > 0.5;
    const scale = refreshing ? 1 : clamp(0.2 + 0.8 * Math.min(1, progress), 0, 1);
    const opacity = refreshing ? 1 : clamp(progress * 1.4, 0, 1);
    container.style.setProperty('--_pull-y', `${y.toFixed(1)}px`);
    container.style.setProperty('--_pull-scale', shown ? scale.toFixed(3) : '0');
    container.style.setProperty('--_pull-opacity', shown ? opacity.toFixed(3) : '0');
    if (refreshing) {
      indicator!.removeAttribute(valueAttr);
    } else {
      indicator!.setAttribute(valueAttr, String(Math.round(clamp(progress, 0, 1) * 100)));
    }
  };

  const stopSpring = () => {
    if (springRaf && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(springRaf);
    springRaf = 0;
  };

  const animateTo = (targetY: number) => {
    stopSpring();
    const { threshold } = readCfg();
    if (prefersReducedMotion() || typeof requestAnimationFrame !== 'function') {
      spring.value = targetY;
      spring.velocity = 0;
      spring.target = targetY;
      renderOffset(targetY, threshold > 0 ? targetY / threshold : 0);
      return;
    }
    spring.target = targetY;
    let last = performance.now();
    const tick = (now: number) => {
      if (!springRaf || typeof requestAnimationFrame !== 'function') return;
      const dt = (now - last) / 1000;
      last = now;
      const settled = advanceSpring(spring, M3E_SPRINGS.expressive.spatial.default, dt, 0.25);
      renderOffset(Math.max(0, spring.value), threshold > 0 ? Math.max(0, spring.value) / threshold : 0);
      if (settled) {
        springRaf = 0;
        renderOffset(Math.max(0, targetY), threshold > 0 ? Math.max(0, targetY) / threshold : 0);
      } else {
        springRaf = requestAnimationFrame(tick);
      }
    };
    springRaf = requestAnimationFrame(tick);
  };

  const setRefreshing = (next: boolean) => {
    if (next === refreshing) return;
    refreshing = next;
    container.toggleAttribute(refreshingAttr, next);
    const { threshold } = readCfg();
    renderOffset(Math.max(0, spring.value), threshold > 0 ? Math.max(0, spring.value) / threshold : 0);
    if (next) {
      announce(getLabels().loading, 'polite');
      animateTo(threshold);
    } else {
      animateTo(0);
    }
  };

  const isDisabled = () =>
    Boolean(readCfg().disabled) || container.hasAttribute(disabledAttr) || container.getAttribute('aria-disabled') === 'true';

  const unbindWindow = () => {
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (refreshing || isDisabled() || trackingId !== null) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (resolveScroller().scrollTop > 0) return;
    trackingId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    rawDistance = 0;
    pulling = false;
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerCancel, { passive: true });
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerId !== trackingId || refreshing) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!pulling) {
      if (dy < SLOP || Math.abs(dy) <= Math.abs(dx) || resolveScroller().scrollTop > 0) {
        if (dy < -SLOP || Math.abs(dx) > SLOP) {
          trackingId = null;
          unbindWindow();
        }
        return;
      }
      pulling = true;
      stopSpring();
    }
    rawDistance = Math.max(0, dy);
    const { threshold } = readCfg();
    const y = pullOffset(rawDistance, threshold);
    spring.value = y;
    spring.velocity = 0;
    renderOffset(y, threshold > 0 ? (rawDistance * DRAG_MULTIPLIER) / threshold : 0);
  };

  const finishPull = (cancelled: boolean) => {
    if (trackingId === null) return;
    const wasPulling = pulling;
    const dist = rawDistance;
    trackingId = null;
    pulling = false;
    rawDistance = 0;
    unbindWindow();
    if (!wasPulling) return;

    const { threshold } = readCfg();
    if (!cancelled && dist * DRAG_MULTIPLIER > threshold) {
      setRefreshing(true);
      emitState(container, 'refresh', undefined, options.onRefresh);
    } else {
      animateTo(0);
    }
  };

  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerId === trackingId) finishPull(false);
  };
  const onPointerCancel = (e: PointerEvent) => {
    if (e.pointerId === trackingId) finishPull(true);
  };

  // Sync external attribute toggles (`data-mn-refreshing`)
  const observer = new MutationObserver(() => {
    const attrOn = container.hasAttribute(refreshingAttr);
    if (attrOn !== refreshing) setRefreshing(attrOn);
  });
  observer.observe(container, { attributes: true, attributeFilter: [refreshingAttr] });

  if (refreshing) {
    const { threshold } = readCfg();
    container.setAttribute(refreshingAttr, '');
    spring.value = threshold;
    spring.target = threshold;
    renderOffset(threshold, 1);
  } else {
    renderOffset(0, 0);
  }

  container.addEventListener('pointerdown', onPointerDown, { passive: true });

  const dispose = () => {
    stopSpring();
    observer.disconnect();
    unbindWindow();
    container.removeEventListener('pointerdown', onPointerDown);
    stopIndicator();
    if (madeIndicator) indicator?.remove();
    if (madeHolder) holder?.remove();
    container.style.removeProperty('--_pull-y');
    container.style.removeProperty('--_pull-scale');
    container.style.removeProperty('--_pull-opacity');
    release(container, 'pull-to-refresh');
  };

  return Object.assign(dispose, {
    isRefreshing: () => refreshing,
    setRefreshing,
  });
}
