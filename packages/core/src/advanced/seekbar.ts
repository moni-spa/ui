/** Playback bar: a wave for what has played, what is already downloaded, and a handle to jump. */
import { isRtl, prefersReducedMotion } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitValue } from '../events.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix } from '../prefix.ts';
import { clamp } from './math.ts';
import { svgEl, wavePath, WavyAmplitude } from './wave.ts';

/** `75` as `1:15`, and with hours when there are any. */
function formatTimestamp(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const pad = (part: number) => String(part).padStart(2, '0');
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  return `${hours ? `${hours}:${pad(minutes)}` : minutes}:${pad(total % 60)}`;
}

export interface SeekbarOptions extends EnhanceOptions {
  /** The `<audio>` or `<video>` that it follows and controls. In HTML, `data-mn-for="its-id"`. */
  media?: HTMLMediaElement | null;
  /** Without `media`, the wave moves while this is on. */
  playing?: boolean;
  /** Position, in seconds. */
  value?: number;
  /** Length, in seconds. */
  max?: number;
  /** Part already downloaded, in seconds. */
  buffered?: number;
  /** The handle moves. */
  onInput?: (detail: SeekbarDetail) => void;
  /** The handle has been released. */
  onChange?: (detail: SeekbarDetail) => void;
}

/** Detail of the `input` and `change` events, in seconds. */
export interface SeekbarDetail {
  value: number;
  max: number;
}

const MEDIA_EVENTS = 'play pause ended timeupdate loadedmetadata durationchange progress seeking seeked'.split(' ');

/**
 * Makes an `.mn-seekbar` work. It fires `input` while the user seeks and `change` when they let go, with a
 * `SeekbarDetail`. The arrows go 5 seconds, 15 with Shift; Page Up and Page Down, a tenth; Home and End, to the ends.
 */
export function enhanceSeekbar(container: HTMLElement, options: SeekbarOptions = {}): () => void {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(container, 'seekbar')) return () => {};

  const valAttr = dataAttr('value', prefix);
  const maxAttr = dataAttr('max', prefix);
  const bufAttr = dataAttr('buffered', prefix);
  const playAttr = dataAttr('playing', prefix);
  const seekAttr = dataAttr('seeking', prefix);
  const media =
    options.media ?? (document.getElementById(container.getAttribute(dataAttr('for', prefix)) ?? '') as HTMLMediaElement | null);

  container.setAttribute('role', 'slider');
  if (!container.hasAttribute('tabindex')) container.tabIndex = 0;
  if (!container.matches('[aria-label], [aria-labelledby]')) container.setAttribute('aria-label', getLabels().playbackPosition);
  container.setAttribute('aria-valuemin', '0');

  // The page changes them in the HTML, so that is where the options go too
  if (options.value !== undefined) container.setAttribute(valAttr, String(options.value));
  if (options.max !== undefined) container.setAttribute(maxAttr, String(options.max));
  if (options.buffered !== undefined) container.setAttribute(bufAttr, String(options.buffered));
  if (options.playing !== undefined) container.toggleAttribute(playAttr, options.playing);
  let value = 0;
  let max = 0;
  let buffered = 0;
  let playing = false;
  let seeking = false;
  let offset = 0;
  // Same wave as the linear wavy indicator (40px long, 3px high) and same handle gap as the slider (6px).
  const wavelength = 40;
  const amplitude = 3;
  const strokeWidth = 4;
  const gap = 6;

  let svg = container.querySelector<SVGSVGElement>(`.${cls('seekbar-svg', prefix)}`);
  let timeEl = container.querySelector<HTMLElement>(`.${cls('seekbar-time', prefix)}`);
  if (!svg) {
    const mk = (name: string) => Object.assign(document.createElement('div'), { className: cls(name, prefix) });
    const wrap = mk('seekbar-track-wrap');
    svg = svgEl('svg', { class: cls('seekbar-svg', prefix), 'aria-hidden': 'true' });
    timeEl = mk('seekbar-time');
    wrap.append(svg, mk('seekbar-remaining'), mk('seekbar-buffer'));
    container.replaceChildren(wrap, mk('seekbar-handle'), timeEl);
  }

  const pathEl = svgEl('path', { fill: 'none', stroke: 'currentColor', 'stroke-width': strokeWidth, 'stroke-linecap': 'round' });
  const shortRect = svgEl('rect', { fill: 'currentColor', rx: strokeWidth / 2 });
  svg.replaceChildren(pathEl, shortRect);

  const amp = new WavyAmplitude({ flattenDuration: 0.2, flattenEasing: [0, 0, 0.2, 1] });
  let rafId = 0;
  let lastMs = performance.now();

  let said = '';
  /** What a screen reader says of it. */
  const say = () => {
    const text = getLabels().position(formatTimestamp(value), formatTimestamp(max));
    if (text === said) return;
    said = text;
    container.setAttribute('aria-valuemax', String(Math.round(max)));
    container.setAttribute('aria-valuenow', String(Math.round(value)));
    container.setAttribute('aria-valuetext', text);
  };

  const read = () => {
    if (seeking) return;
    if (media && Number.isFinite(media.duration) && media.duration > 0) {
      max = media.duration;
      value = media.currentTime;
      playing = !media.paused && !media.ended && !media.seeking;
      if (media.buffered.length > 0) buffered = media.buffered.end(media.buffered.length - 1);
      const now = value.toFixed(1);
      if (container.getAttribute(valAttr) !== now) container.setAttribute(valAttr, now);
      return;
    }
    const written = (name: string, now: number) => {
      const number = Number(container.getAttribute(name) ?? NaN);
      return Number.isFinite(number) ? number : now;
    };
    value = written(valAttr, value);
    max = written(maxAttr, max);
    buffered = written(bufAttr, buffered);
    playing = (container.getAttribute(playAttr) ?? 'false') !== 'false';
  };

  const renderFrame = (nowMs: number) => {
    const dt = Math.min(0.064, Math.max(0, (nowMs - lastMs) / 1000));
    lastMs = nowMs;
    read();

    const activeWave = playing && !seeking && max > 0;
    const reduced = prefersReducedMotion();
    if (reduced) amp.reset();
    amp.setTarget(activeWave ? amplitude : 0, nowMs / 1000);
    amp.sample(nowMs / 1000);

    if (activeWave && !reduced) {
      offset = (offset + dt * wavelength) % wavelength;
    }

    const trackW = container.clientWidth || 280;
    const frac = max > 0 ? clamp(value / max, 0, 1) : 0;
    const bufFrac = max > 0 ? clamp(buffered / max, 0, 1) : 0;
    const handleW = seeking || container.matches(':focus-visible') ? 2 : 4;
    const activeW = Math.max(0, frac * trackW - handleW / 2 - gap);

    container.style.setProperty('--_pct', `${(frac * 100).toFixed(2)}%`);
    container.style.setProperty('--_buf-pct', `${(bufFrac * 100).toFixed(2)}%`);
    if (timeEl) timeEl.textContent = formatTimestamp(value);
    // With the focus on it, a screen reader would read out every second of the song
    if (!playing || document.activeElement !== container) say();

    svg!.setAttribute('viewBox', `0 0 ${trackW} 20`);
    // Short-segment round-cap guard: render <rect> when activeWidth <= strokeWidth
    if (activeW > strokeWidth) {
      shortRect.setAttribute('width', '0');
      pathEl.setAttribute('d', wavePath(strokeWidth / 2, activeW - strokeWidth / 2, 10, amp.value, wavelength, offset));
    } else {
      pathEl.setAttribute('d', '');
      shortRect.setAttribute('x', '0');
      shortRect.setAttribute('y', String((20 - strokeWidth) / 2));
      shortRect.setAttribute('width', activeW.toFixed(2));
      shortRect.setAttribute('height', String(strokeWidth));
    }

    if ((playing && !reduced) || amp.animating || seeking) {
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  const kick = () => {
    cancelAnimationFrame(rafId);
    lastMs = performance.now();
    rafId = requestAnimationFrame(renderFrame);
  };

  read();
  /** Position of the last `change`. */
  let settled = value;
  const seekTo = (next: number) => {
    value = next;
    if (media && Number.isFinite(media.duration)) media.currentTime = value;
    container.setAttribute(valAttr, value.toFixed(1));
    say();
    emitValue<SeekbarDetail>(container, 'input', { value, max }, options.onInput);
    kick();
  };
  const settle = () => {
    if (value === settled) return;
    settled = value;
    emitValue<SeekbarDetail>(container, 'change', { value, max }, options.onChange);
  };

  const updateFromClientX = (clientX: number) => {
    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) return;
    let frac = clamp((clientX - rect.left) / rect.width, 0, 1);
    if (isRtl(container)) frac = 1 - frac;
    seekTo(frac * max);
  };

  const onPointerDown = (e: PointerEvent) => {
    if (container.getAttribute('aria-disabled') === 'true') return;
    if ((e.isTrusted && e.isPrimary === false) || (e.pointerType !== 'touch' && e.button !== 0)) return;
    seeking = true;
    settled = value;
    container.setAttribute(seekAttr, '');
    try { container.setPointerCapture?.(e.pointerId); } catch {}
    updateFromClientX(e.clientX);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (seeking) updateFromClientX(e.clientX);
  };
  const onPointerUp = () => {
    if (!seeking) return;
    seeking = false;
    container.removeAttribute(seekAttr);
    settle();
    kick();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (container.getAttribute('aria-disabled') === 'true' || e.altKey || e.ctrlKey || e.metaKey) return;
    const step = e.shiftKey ? 15 : 5;
    const side = isRtl(container) ? -step : step;
    const places: Record<string, number> = {
      ArrowRight: value + side,
      ArrowLeft: value - side,
      ArrowUp: value + step,
      ArrowDown: value - step,
      PageUp: value + max / 10,
      PageDown: value - max / 10,
      Home: 0,
      End: max,
    };
    const next = places[e.key];
    if (next === undefined) return;
    e.preventDefault();
    settled = value;
    seekTo(clamp(next, 0, max));
    settle();
  };
  const onFocus = () => {
    say();
    kick();
  };

  const mo = typeof MutationObserver === 'undefined' ? null : new MutationObserver(kick);
  mo?.observe(container, { attributes: true, attributeFilter: [playAttr, valAttr, maxAttr, bufAttr] });
  const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(kick);
  ro?.observe(container);
  for (const type of MEDIA_EVENTS) media?.addEventListener(type, kick);

  const onLostCapture = (e: Event) => {
    if (e.target === container) onPointerUp();
  };
  const evs: Array<[string, EventListener]> = [
    ['pointerdown', onPointerDown as EventListener],
    ['pointermove', onPointerMove as EventListener],
    ['pointerup', onPointerUp],
    ['pointercancel', onPointerUp],
    ['lostpointercapture', onLostCapture],
    ['keydown', onKeyDown as EventListener],
    ['focus', onFocus],
    ['blur', kick],
  ];
  for (const [ev, fn] of evs) container.addEventListener(ev, fn);
  kick();

  return () => {
    cancelAnimationFrame(rafId);
    onPointerUp();
    cancelAnimationFrame(rafId);
    mo?.disconnect();
    ro?.disconnect();
    for (const type of MEDIA_EVENTS) media?.removeEventListener(type, kick);
    for (const [ev, fn] of evs) container.removeEventListener(ev, fn);
    release(container, 'seekbar');
  };
}
