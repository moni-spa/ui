/**
 * Material 3 Interactive Scrollbar (ported from Jetpack Compose `InteractiveScrollbar.kt`):
 * overlay thumb + track on scrollable containers with auto-fade, thumb drag, track jump + drag,
 * and RTL support while preserving native wheel, touch, and keyboard scrolling.
 */
import { isRtl } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getPrefix, nextId } from '../prefix.ts';
import { clamp } from './math.ts';

export interface ScrollbarOptions extends EnhanceOptions {
  /** Scroll axis. By default, `vertical`. */
  orientation?: 'vertical' | 'horizontal';
  /** Auto-fades when idle (as in Compose `isFadeEnabled = true`). */
  fade?: boolean;
  /** Idle delay in ms before fading out. By default, `400` (`ThumbFadeDelayMillis`). */
  fadeDelay?: number;
  /** Minimum thumb length in px. By default, `24` (`ThumbMinLength = 24.dp`). */
  thumbMinLength?: number;
  /** Maximum thumb length as a fraction of the track (`0..1`). By default, `0.9` (`ThumbMaxLengthFraction`). */
  thumbMaxLengthFraction?: number;
}

export type ScrollbarHandle = (() => void) & {
  /** Recomputes thumb geometry after content size changes. */
  update: () => void;
};

/** Default inset along main and cross axes (`2.dp` in `InteractiveScrollbarDefaults`). */
const TRACK_INSET = 2;

/**
 * Enhances an `.mn-scrollbar` scrollable container with a Material 3 interactive overlay scrollbar.
 */
export function enhanceScrollbar(container: HTMLElement, options: ScrollbarOptions = {}): ScrollbarHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(container, 'scrollbar')) return Object.assign(() => {}, { update: () => {} });

  const cfg = readOptions(
    container,
    options,
    {
      orientation: 'vertical',
      fade: true,
      fadeDelay: 400,
      thumbMinLength: 24,
      thumbMaxLengthFraction: 0.9,
    },
    prefix,
  );
  const vertical = cfg.orientation !== 'horizontal';
  const visibleAttr = dataAttr('visible', prefix);
  const draggingAttr = dataAttr('dragging', prefix);
  const orientationAttr = dataAttr('orientation', prefix);
  if (!vertical) container.setAttribute(orientationAttr, 'horizontal');

  if (!container.id) container.id = nextId('scroll', prefix);

  const track = document.createElement('div');
  track.className = cls('scrollbar-track', prefix);
  track.setAttribute('role', 'scrollbar');
  track.setAttribute('aria-controls', container.id);
  track.setAttribute('aria-orientation', vertical ? 'vertical' : 'horizontal');
  track.setAttribute('aria-valuemin', '0');
  track.setAttribute('aria-valuemax', '100');
  track.setAttribute('aria-valuenow', '0');
  track.hidden = true;

  const thumb = document.createElement('div');
  thumb.className = cls('scrollbar-thumb', prefix);
  track.append(thumb);
  container.append(track);

  let fadeTimer: ReturnType<typeof setTimeout> | undefined;
  let hovering = false;
  let dragging = false;
  let pointerId: number | null = null;
  let grabOffset = 0;
  let trackLen = 0;
  let thumbLen = cfg.thumbMinLength;
  let maxThumbTravel = 0;
  let maxScroll = 0;

  const show = () => {
    clearTimeout(fadeTimer);
    track.setAttribute(visibleAttr, '');
  };

  const scheduleFade = () => {
    clearTimeout(fadeTimer);
    if (!cfg.fade || hovering || dragging) {
      track.setAttribute(visibleAttr, '');
      return;
    }
    fadeTimer = setTimeout(() => {
      if (!hovering && !dragging) track.removeAttribute(visibleAttr);
    }, cfg.fadeDelay);
  };

  const readScrollOffset = (): number => {
    if (vertical) return container.scrollTop;
    return isRtl(container) ? Math.abs(container.scrollLeft) : container.scrollLeft;
  };

  const writeScrollFraction = (fraction: number) => {
    const f = clamp(fraction, 0, 1);
    const target = f * maxScroll;
    if (vertical) {
      container.scrollTop = target;
    } else {
      container.scrollLeft = isRtl(container) ? -target : target;
    }
    update();
  };

  const update = () => {
    const contentSize = vertical ? container.scrollHeight : container.scrollWidth;
    const viewportSize = vertical ? container.clientHeight : container.clientWidth;
    trackLen = Math.max(0, viewportSize - TRACK_INSET * 2);
    maxScroll = Math.max(0, contentSize - viewportSize);

    if (maxScroll <= 0.5 || viewportSize <= 0 || trackLen < cfg.thumbMinLength) {
      track.hidden = true;
      return;
    }

    track.hidden = false;
    const maxLen = Math.max(cfg.thumbMinLength, trackLen * clamp(cfg.thumbMaxLengthFraction, 0.1, 1));
    thumbLen = clamp(trackLen * (viewportSize / contentSize), cfg.thumbMinLength, maxLen);
    maxThumbTravel = Math.max(0, trackLen - thumbLen);

    const scrollOffset = clamp(readScrollOffset(), 0, maxScroll);
    const fraction = maxScroll > 0 ? scrollOffset / maxScroll : 0;
    const thumbPos = fraction * maxThumbTravel;
    const rtlHoriz = !vertical && isRtl(container);
    const visualPos = rtlHoriz ? maxThumbTravel - thumbPos : thumbPos;

    track.style.setProperty('--_sb-track', `${trackLen.toFixed(1)}px`);
    track.style.setProperty('--_sb-scroll', `${(vertical ? container.scrollTop : container.scrollLeft).toFixed(1)}px`);
    thumb.style.setProperty('--_sb-thumb', `${thumbLen.toFixed(1)}px`);
    thumb.style.setProperty('--_sb-pos', `${visualPos.toFixed(1)}px`);
    track.setAttribute('aria-valuenow', String(Math.round(fraction * 100)));

    if (!cfg.fade) track.setAttribute(visibleAttr, '');
  };

  const axisCoord = (e: PointerEvent): number => {
    const rect = track.getBoundingClientRect();
    const raw = vertical ? e.clientY - rect.top : e.clientX - rect.left;
    return !vertical && isRtl(container) ? trackLen - raw : raw;
  };

  const stopDrag = () => {
    if (!dragging && pointerId === null) return;
    dragging = false;
    pointerId = null;
    track.removeAttribute(draggingAttr);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    scheduleFade();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerId !== pointerId || !dragging) return;
    const pos = axisCoord(e);
    const nextStart = clamp(pos - grabOffset, 0, maxThumbTravel);
    writeScrollFraction(maxThumbTravel > 0 ? nextStart / maxThumbTravel : 0);
  };

  const onPointerUp = (e: PointerEvent) => {
    if (e.pointerId === pointerId) stopDrag();
  };

  const onTrackDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    show();
    update();
    if (track.hidden) return;
    const pos = axisCoord(e);
    const currentStart = maxScroll > 0 ? (clamp(readScrollOffset(), 0, maxScroll) / maxScroll) * maxThumbTravel : 0;
    const inThumb = pos >= currentStart && pos <= currentStart + thumbLen;
    if (inThumb) {
      grabOffset = clamp(pos - currentStart, 0, thumbLen);
    } else {
      // Jump centered to track press position and continue dragging (as in InteractiveScrollbar.kt)
      const centered = clamp(pos - thumbLen / 2, 0, maxThumbTravel);
      writeScrollFraction(maxThumbTravel > 0 ? centered / maxThumbTravel : 0);
      grabOffset = thumbLen / 2;
    }
    dragging = true;
    pointerId = e.pointerId;
    track.setAttribute(draggingAttr, '');
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  const onTrackEnter = () => {
    hovering = true;
    show();
  };

  const onTrackLeave = () => {
    hovering = false;
    scheduleFade();
  };

  const onScroll = () => {
    update();
    show();
    scheduleFade();
  };

  update();
  if (!cfg.fade) show();

  container.addEventListener('scroll', onScroll, { passive: true });
  track.addEventListener('pointerdown', onTrackDown);
  track.addEventListener('pointerenter', onTrackEnter, { passive: true });
  track.addEventListener('pointerleave', onTrackLeave, { passive: true });

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
  ro?.observe(container);
  const mo = typeof MutationObserver !== 'undefined' ? new MutationObserver(update) : null;
  mo?.observe(container, { childList: true, subtree: false });

  const dispose = () => {
    clearTimeout(fadeTimer);
    stopDrag();
    ro?.disconnect();
    mo?.disconnect();
    container.removeEventListener('scroll', onScroll);
    track.removeEventListener('pointerdown', onTrackDown);
    track.removeEventListener('pointerenter', onTrackEnter);
    track.removeEventListener('pointerleave', onTrackLeave);
    track.remove();
    release(container, 'scrollbar');
  };

  return Object.assign(dispose, { update });
}
