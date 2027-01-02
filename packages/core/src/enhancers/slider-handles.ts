/** The handles of a slider without a native control: one, or the two ends of a range. */
import { isRtl } from '../a11y/index.ts';
import { clamp } from '../advanced/math.ts';
import { svgEl } from '../advanced/wave.ts';
import { emitValue } from '../events.ts';
import { bindFormValue } from '../forms/value.ts';
import { getEffectiveZoom } from '../gestures/index.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, getLabels } from '../prefix.ts';
import { claim, release as unclaim } from './claim.ts';
import type { SliderDetail, SliderHandle, SliderOptions } from './slider.ts';
import { sliderIcon } from './slider-icon.ts';

/** The handles and the marks stay 6 px away from both ends of the track: 4 of space and half a mark of 4. */
const END_INSET = 6;
/** From zero, each part leaves 2 px at the center. */
const CENTER_GAP = 2;

/** Where a part of the way falls along the track, whatever it measures. */
export const sliderPosition = (ratio: number): string =>
  `calc(${(ratio * 100).toFixed(2)}% + ${(END_INSET * (1 - 2 * ratio)).toFixed(2)}px)`;

/** The marks of `count` steps, from one edge to the other of a drawing of 1000 × 2, or of 2 × 1000. */
export const sliderMarks = (count: number, upright = false): string =>
  Array.from({ length: count + 1 }, (_, i) => {
    const at = ((i / count) * 1000).toFixed(1);
    return upright ? `M1 ${at}v0` : `M${at} 1h0`;
  }).join(' ');

export function sliderHandles(container: HTMLElement, options: SliderOptions, prefix: string): SliderHandle {
  if (!claim(container, 'slider')) return Object.assign(() => {}, { getValue: () => 0, setValue: () => {} });
  const attr = (name: string) => dataAttr(name, prefix);
  const given = readOptions(
    container,
    options,
    {
      min: 0,
      max: 100,
      step: 1,
      value: Number,
      valueStart: Number,
      valueEnd: Number,
      mode: 'standard',
      orientation: 'horizontal',
      ticks: false,
      name: String,
      nameStart: String,
      nameEnd: String,
    },
    prefix,
  );
  const { min, max, step, mode, orientation, ticks, name } = given;
  const range = mode === 'range';
  const upright = orientation === 'vertical';
  const labels = getLabels();

  const at = (ratio: number) => min + (max - min) * ratio;
  const ratioOf = (value: number) => (max > min ? clamp((value - min) / (max - min), 0, 1) : 0);
  const snap = (value: number) =>
    clamp(step > 0 ? Number((min + Math.round((clamp(value, min, max) - min) / step) * step).toFixed(6)) : value, min, max);
  const textOf = options.formatValue ?? ((value: number) => String(Math.round(value * 100) / 100));

  let low = range ? clamp(given.valueStart ?? at(0.25), min, max) : min;
  let high = range ? clamp(given.valueEnd ?? at(0.75), low, max) : clamp(given.value ?? at(0.5), min, max);

  container.setAttribute(attr('orientation'), orientation);
  container.setAttribute(attr('mode'), mode);
  container.toggleAttribute(attr('ticks'), ticks);
  if (options.disabled) container.setAttribute('aria-disabled', 'true');
  else if (options.disabled === false) container.removeAttribute('aria-disabled');
  // With two handles, each one says which end it is, and the group says of what
  if (range && !container.hasAttribute('role')) container.setAttribute('role', 'group');

  const make = (className: string, inside: HTMLElement) => {
    const el = document.createElement('div');
    el.className = cls(className, prefix);
    inside.append(el);
    return el;
  };
  const rail = document.createElement('div');
  rail.className = cls('slider-rail', prefix);
  const segment = (place: string) => {
    const el = make('slider-segment', rail);
    el.setAttribute(attr('part'), place);
    return el;
  };
  const before = segment('before');
  segment('active');
  const after = segment('after');
  if (ticks && step > 0) {
    // One layer over the empty parts and another over the full one: the styles cut both around the handles
    for (const active of [false, true]) {
      const svg = svgEl('svg', {
        class: cls('slider-ticks', prefix),
        preserveAspectRatio: 'none',
        viewBox: upright ? '0 0 2 1000' : '0 0 1000 2',
        'aria-hidden': 'true',
        ...(active && { [attr('active')]: '' }),
      });
      svg.append(
        svgEl('path', {
          d: sliderMarks(clamp(Math.round((max - min) / step), 1, 60), upright),
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': 4,
          'stroke-linecap': 'round',
          'vector-effect': 'non-scaling-stroke',
        }),
      );
      rail.append(svg);
    }
  }
  container.prepend(rail);

  const makeThumb = (label: string) => {
    const el = make('slider-thumb', container);
    const labelledBy = range ? null : container.getAttribute('aria-labelledby');
    el.setAttribute('role', 'slider');
    el.setAttribute('aria-orientation', orientation);
    if (labelledBy) el.setAttribute('aria-labelledby', labelledBy);
    else el.setAttribute('aria-label', label);
    return { el, bubble: make('slider-bubble', el) };
  };
  const first = range ? makeThumb(labels.min) : null;
  const last = makeThumb(range ? labels.max : container.getAttribute('aria-label') ?? labels.value);
  const thumbs = first ? [first, last] : [last];

  const isOff = () => container.getAttribute('aria-disabled') === 'true';
  const syncOff = () => {
    for (const { el } of thumbs) {
      el.tabIndex = isOff() ? -1 : 0;
      el.setAttribute('aria-disabled', String(isOff()));
    }
  };
  syncOff();
  const watcher = typeof MutationObserver === 'undefined' ? null : new MutationObserver(syncOff);
  watcher?.observe(container, { attributes: true, attributeFilter: ['aria-disabled'] });

  const icon = sliderIcon(container, rail, () => ratioOf(high), prefix);
  const together = () => range && Math.abs(high - low) <= step * 0.01;

  const draw = () => {
    const [start, end] = [sliderPosition(ratioOf(low)), sliderPosition(ratioOf(high))];
    const upTo = (place: string) => `${place} - var(--_gap)`;
    const from = (place: string) => `${place} + var(--_gap)`;
    // The full part, where the empty ones end and start again, and how far they reach
    let fill = ['0px', upTo(end)];
    let rest = ['0px', `calc(${from(end)})`];
    let edges = [0, ratioOf(high)];
    if (range) {
      fill = [from(start), upTo(end)];
      rest = [`calc(${upTo(start)})`, `calc(${from(end)})`];
      edges = [ratioOf(low), ratioOf(high)];
    } else if (mode === 'centered') {
      const zero = ratioOf(0);
      const [left, right] = [`${sliderPosition(zero)} - ${CENTER_GAP}px`, `${sliderPosition(zero)} + ${CENTER_GAP}px`];
      fill = ratioOf(high) >= zero ? [right, upTo(end)] : [from(end), left];
      rest = [`min(${upTo(end)}, ${left})`, `max(${from(end)}, ${right})`];
      edges = [Math.min(zero, ratioOf(high)), Math.max(zero, ratioOf(high))];
    }
    const set = (variable: string, value: string) => container.style.setProperty(variable, value);
    set('--_before', rest[0]!);
    set('--_active-start', `calc(${fill[0]})`);
    set('--_active-width', `max(0px, (${fill[1]}) - (${fill[0]}))`);
    set('--_after', rest[1]!);
    set('--_pct', end);
    before.toggleAttribute(attr('empty'), edges[0]! <= 0.001);
    after.toggleAttribute(attr('empty'), edges[1]! >= 0.999);

    for (const thumb of thumbs) {
      const value = thumb === first ? low : high;
      thumb.el.style.setProperty('--_pos', thumb === first ? start : end);
      thumb.bubble.textContent = textOf(value);
      thumb.el.setAttribute('aria-valuemin', String(thumb === first || !range ? min : low));
      thumb.el.setAttribute('aria-valuemax', String(thumb === first ? high : max));
      thumb.el.setAttribute('aria-valuenow', String(value));
      // With a text of its own (`€45`, `3 stars`), screen readers say it instead of the bare number
      if (options.formatValue) thumb.el.setAttribute('aria-valuetext', textOf(value));
      thumb.el.toggleAttribute(attr('overlap'), together());
    }
    icon.place();
  };

  const initial = [low, high] as const;
  /** Values of the last `input` and the last `change`. */
  let sent = initial.join();
  let settled = sent;

  /** Like a native slider: `input` with every move and `change` when the handle is released. */
  const emit = (moving = false) => {
    draw();
    const now = [low, high].join();
    const detail: SliderDetail = range ? { value: high, start: low, end: high } : { value: high };
    if (now !== sent) {
      sent = now;
      form.sync();
      options.onInput?.(detail);
      emitValue(container, 'input', detail);
    }
    if (!moving && now !== settled) {
      settled = now;
      options.onChange?.(detail);
      emitValue(container, 'change', detail);
    }
  };

  const put = (thumb: typeof last, value: number) => {
    if (thumb === first) low = clamp(value, min, high);
    else high = clamp(value, range ? low : min, max);
  };

  const dragAttr = attr('dragging');
  let dragging: typeof last | null = null;
  /** Both handles are in the same place: the side it moves to says which one it is. */
  let undecided = false;

  const drag = (thumb: typeof last | null) => {
    dragging = thumb;
    for (const { el } of thumbs) el.toggleAttribute(dragAttr, el === thumb?.el);
    // The arrow keys keep working, without the ring of the keyboard
    thumb?.el.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  };
  // Pressing the track would take the focus to the page and leave the handle without the keyboard
  const onMouseDown = (e: MouseEvent) => e.preventDefault();

  const valueAt = (e: PointerEvent): number => {
    const box = rail.getBoundingClientRect();
    const zoom = getEffectiveZoom(rail);
    const span = Math.max(1, (upright ? box.height : box.width) / zoom - END_INSET * 2);
    const way = (upright ? box.bottom - e.clientY : e.clientX - box.left) / zoom - END_INSET;
    const ratio = clamp(way / span, 0, 1);
    return snap(at(!upright && isRtl(container) ? 1 - ratio : ratio));
  };

  const onPointerDown = (e: PointerEvent) => {
    if (isOff()) return;
    if (e.isTrusted && e.isPrimary === false) return;
    if (e.pointerType !== 'touch' && e.button !== 0) return;
    const value = valueAt(e);
    const pressed = thumbs.find(({ el }) => el === e.target);
    undecided = together() && (Boolean(pressed) || Math.abs(value - low) <= step);
    const nearest = first && Math.abs(value - low) <= Math.abs(value - high) ? first : last;
    drag(undecided ? (value < low ? first! : last) : pressed ?? nearest);
    try {
      container.setPointerCapture?.(e.pointerId);
    } catch {
      // The finger is already gone
    }
    put(dragging!, value);
    emit(true);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    const value = valueAt(e);
    if (undecided && value !== low) {
      undecided = false;
      const other = value < low ? first! : last;
      if (other !== dragging) drag(other);
    }
    put(dragging, value);
    emit(true);
  };

  const onPointerUp = () => {
    if (!dragging) return;
    dragging = null;
    for (const { el } of thumbs) el.removeAttribute(dragAttr);
    emit();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const thumb = thumbs.find(({ el }) => el === e.target);
    if (!thumb || isOff() || e.altKey || e.ctrlKey || e.metaKey) return;
    const one = step > 0 ? step : (max - min) / 100;
    const unit = e.shiftKey ? one * 10 : one;
    const forward = !upright && isRtl(container) ? -unit : unit;
    const now = thumb === first ? low : high;
    const to: Record<string, number> = {
      ArrowRight: now + forward,
      ArrowLeft: now - forward,
      ArrowUp: now + unit,
      ArrowDown: now - unit,
      PageUp: now + one * 10,
      PageDown: now - one * 10,
      Home: min,
      End: max,
    };
    const value = to[e.key];
    if (value === undefined) return;
    e.preventDefault();
    put(thumb, snap(value));
    emit();
  };

  const onLostCapture = (e: Event) => {
    if (e.target === container) onPointerUp();
  };

  const LISTENERS: Array<[string, (event: never) => void]> = [
    ['mousedown', onMouseDown],
    ['pointerdown', onPointerDown],
    ['pointermove', onPointerMove],
    ['pointerup', onPointerUp],
    ['pointercancel', onPointerUp],
    ['lostpointercapture', onLostCapture],
    ['keydown', onKeyDown],
  ];
  for (const [type, listener] of LISTENERS) container.addEventListener(type, listener as EventListener);
  draw();

  const setValue: SliderHandle['setValue'] = (value) => {
    const [start, end] = typeof value === 'number' ? [low, value] : value;
    if (range) low = snap(Math.min(start, end));
    high = Math.max(low, snap(end));
    sent = settled = [low, high].join();
    draw();
    form.sync();
  };

  const [nameStart, nameEnd] = [given.nameStart ?? name, given.nameEnd ?? name];
  const form = bindFormValue(
    container,
    () => (range ? [[nameStart, String(low)], [nameEnd, String(high)]] : [[name, String(high)]]),
    () => setValue(initial),
  );

  const dispose = () => {
    for (const [type, listener] of LISTENERS) container.removeEventListener(type, listener as EventListener);
    form.dispose();
    icon.dispose();
    watcher?.disconnect();
    rail.remove();
    for (const { el } of thumbs) el.remove();
    unclaim(container, 'slider');
  };
  return Object.assign(dispose, {
    getValue: (): number | [number, number] => (range ? [low, high] : high),
    setValue,
  });
}
