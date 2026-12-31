import { clamp } from '../advanced/math.ts';
import type { ValueHandle } from '../forms/value.ts';
import { cls, dataAttr, type EnhanceOptions, getPrefix, sel } from '../prefix.ts';
import { claim, release } from './claim.ts';
import { sliderHandles } from './slider-handles.ts';
import { sliderIcon } from './slider-icon.ts';

export interface SliderDetail {
  /** Where the handle is. In a range, its upper end. */
  value: number;
  /** Lower end of a range. */
  start?: number;
  /** Upper end of a range. */
  end?: number;
}

export interface SliderOptions extends EnhanceOptions {
  min?: number;
  max?: number;
  /** Distance between two values. */
  step?: number;
  value?: number;
  /** Lower end of a range. */
  valueStart?: number;
  /** Upper end of a range. */
  valueEnd?: number;
  /** Fills from the edge, between two handles, or from zero. */
  mode?: 'standard' | 'range' | 'centered';
  orientation?: 'horizontal' | 'vertical';
  /** Marks every step. */
  ticks?: boolean;
  disabled?: boolean;
  /** Name in the form. A range sends it twice, once per handle, unless each handle has its own name. */
  name?: string;
  nameStart?: string;
  nameEnd?: string;
  /** How a value is written in the bubble, and what screen readers say: `(value) => value + ' €'`. */
  formatValue?: (value: number) => string;
  /** The handle moves. */
  onInput?: (detail: SliderDetail) => void;
  /** The handle has been released. */
  onChange?: (detail: SliderDetail) => void;
}

/** Reads and sets the value: a number, or `[start, end]` in a range. */
export type SliderHandle = ValueHandle<number | [start: number, end: number], number | readonly [start: number, end: number]>;

/**
 * Makes an `.mn-slider` work, and draws it.
 *
 * With an `<input type="range">` inside, that is the control. Without it, the slider has handles of its own, for
 * what the native one cannot do: the two ends of a range, a fill from zero, upright, or a mark on every step.
 * It fires `input` with every move and `change` when the handle is released.
 */
export function enhanceSlider(container: HTMLElement, options: SliderOptions = {}): SliderHandle {
  const prefix = options.prefix ?? getPrefix();
  const input = container.querySelector<HTMLInputElement>('input[type="range"]');
  if (!input) {
    // A track without a control is only a drawing
    if (!container.querySelector(sel('slider-track', prefix))) return sliderHandles(container, options, prefix);
    return Object.assign(() => {}, { getValue: () => 0, setValue: () => {} });
  }

  const partOf = (name: string) =>
    Array.from(container.children).find((el) => el.classList.contains(cls(name, prefix))) as HTMLElement | undefined;
  let ratio = 0;
  let icon: ReturnType<typeof sliderIcon> | null = null;
  const draw = () => {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    const value = Number(input.value);
    const text = options.formatValue?.(value);
    const bubble = partOf('slider-bubble');
    ratio = max > min ? clamp((value - min) / (max - min), 0, 1) : 0;
    container.style.setProperty('--_pct', `${(ratio * 100).toFixed(2)}%`);
    if (bubble) bubble.textContent = text ?? String(value);
    if (text !== undefined) input.setAttribute('aria-valuetext', text);
    icon?.place();
  };
  const getValue = () => Number(input.value);
  const setValue: SliderHandle['setValue'] = (value) => {
    input.value = String(typeof value === 'number' ? value : value[1]);
    draw();
  };
  if (!claim(container, 'slider')) return Object.assign(() => {}, { getValue, setValue });

  for (const name of ['name', 'min', 'max', 'step', 'value'] as const) {
    if (options[name] !== undefined) input[name] = String(options[name]);
  }
  if (options.disabled !== undefined) input.disabled = options.disabled;

  const made: HTMLElement[] = [];
  if (!partOf('slider-track')) {
    const make = (name: string, ...children: HTMLElement[]) => {
      const el = document.createElement('div');
      el.className = cls(name, prefix);
      el.append(...children);
      return el;
    };
    made.push(make('slider-track', make('slider-active'), make('slider-inactive')), make('slider-handle'), make('slider-bubble'));
    // The icon, if there is one, is painted over the track
    container.prepend(made[0]!);
    input.before(made[1]!, made[2]!);
  }
  icon = sliderIcon(container, partOf('slider-track'), () => ratio, prefix);

  const dragAttr = dataAttr('dragging', prefix);
  const onDown = () => container.setAttribute(dragAttr, '');
  const onUp = () => container.removeAttribute(dragAttr);
  const onInput = () => {
    draw();
    options.onInput?.({ value: getValue() });
  };
  const onChange = () => {
    draw();
    options.onChange?.({ value: getValue() });
  };
  // Looking disabled is not enough: the keys would still move it
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'Tab' && container.getAttribute('aria-disabled') === 'true') e.preventDefault();
  };
  // The input goes back to its first value by itself; what is drawn around it does not
  const form = input.form;
  const onReset = () => setTimeout(draw);

  draw();
  input.addEventListener('input', onInput);
  input.addEventListener('change', onChange);
  input.addEventListener('keydown', onKeyDown);
  input.addEventListener('pointerdown', onDown, { passive: true });
  window.addEventListener('pointerup', onUp, { passive: true });
  window.addEventListener('pointercancel', onUp, { passive: true });
  form?.addEventListener('reset', onReset);

  const dispose = () => {
    input.removeEventListener('input', onInput);
    input.removeEventListener('change', onChange);
    input.removeEventListener('keydown', onKeyDown);
    input.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
    form?.removeEventListener('reset', onReset);
    onUp();
    icon?.dispose();
    for (const part of made) part.remove();
    release(container, 'slider');
  };
  return Object.assign(dispose, { getValue, setValue });
}
