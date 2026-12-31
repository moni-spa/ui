import { cls, createIconElement, enhanceSlider, type SliderDetail, type SliderHandle } from '@moni-labs/ui';
import { emitValue, messageFor, muteInnerEvents } from '@moni-labs/ui/internal';
import { define, type DefineOptions } from '../define.ts';
import { formElement, formProps, syncControlName, type FormMembers, type Problem } from '../form.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-slider>`: a value in a range, or the two ends of one. It fires `input` while it moves and `change` when
 * it is released, both with a `SliderDetail`.
 */
export type MoniSliderElement = Emits<{
  /** The handle moves. */
  input: CustomEvent<SliderDetail>;
  /** The handle has been released. */
  change: CustomEvent<SliderDetail>;
}> &
  HTMLElement &
  FormMembers & {
    /** Current value as text. In a range, `start/end`. */
    value: string;
    /** Current value as a number. In a range, the upper end. */
    valueAsNumber: number;
    /** Lower end of a range. */
    valueStart: number;
    /** Upper end of a range. */
    valueEnd: number;
    /** Lowest value. */
    min: number;
    /** Highest value. */
    max: number;
    /** Distance between two values. */
    step: number;
    /** Fills from the edge, between two handles, or from the center. */
    mode: 'standard' | 'range' | 'centered';
    /** Lying down or upright. */
    orientation: 'horizontal' | 'vertical';
    /** Marks every step. */
    ticks: boolean;
    /** Thickness of the track. */
    size: 'xs' | 's' | 'm' | 'l' | 'xl' | null;
    /** Color of the filled part. */
    color: 'primary' | 'secondary' | 'tertiary' | 'error' | null;
    /** Name of the icon inside the track, in the sizes `m`, `l` and `xl`. */
    icon: string | null;
    /** Text for screen readers. */
    label: string | null;
    /** How a value is written in the bubble, and what screen readers say: `(value) => value + ' €'`. Only in JavaScript. */
    formatValue: ((value: number) => string) | null;
    /** Name in the form of the lower end, when it is not `name`. */
    nameStart: string | null;
    /** Name in the form of the upper end, when it is not `name`. */
    nameEnd: string | null;
  };

export function createSlider(prefix: string): new () => MoniSliderElement {
  return class extends formElement(prefix) {
    static override props = {
      ...formProps,
      value: String,
      valueStart: Number,
      valueEnd: Number,
      min: 0,
      max: 100,
      step: 1,
      mode: 'standard',
      orientation: 'horizontal',
      ticks: false,
      size: String,
      color: String,
      icon: String,
      label: String,
      ariaLabel: String,
      nameStart: String,
      nameEnd: String,
    };

    declare min: number;
    declare max: number;
    declare step: number;
    declare mode: 'standard' | 'range' | 'centered';
    declare orientation: 'horizontal' | 'vertical';
    declare ticks: boolean;
    declare size: 'xs' | 's' | 'm' | 'l' | 'xl' | null;
    declare color: 'primary' | 'secondary' | 'tertiary' | 'error' | null;
    declare icon: string | null;
    declare label: string | null;
    declare nameStart: string | null;
    declare nameEnd: string | null;

    private _handle: SliderHandle | null = null;
    private _input: HTMLInputElement | null = null;
    /** Values set from code or by the user; until then, the ones of the attributes count. */
    private _values: [start: number, end: number] | null = null;
    private _formatValue: ((value: number) => string) | null = null;

    get value(): string {
      const [start, end] = this.current();
      return this.mode === 'range' ? `${start}/${end}` : String(end);
    }
    set value(text: string) {
      const [start, end] = String(text).split('/').map(Number) as [number, number | undefined];
      this.assign(end === undefined ? [this.current()[0], start] : [start, end]);
    }
    get valueAsNumber(): number {
      return this.current()[1];
    }
    set valueAsNumber(value: number) {
      this.valueEnd = value;
    }
    get valueStart(): number {
      return this.current()[0];
    }
    set valueStart(start: number) {
      this.assign([Number(start), this.current()[1]]);
    }
    get valueEnd(): number {
      return this.current()[1];
    }
    set valueEnd(end: number) {
      this.assign([this.current()[0], Number(end)]);
    }

    get formatValue(): ((value: number) => string) | null {
      return this._formatValue;
    }
    set formatValue(format: ((value: number) => string) | null) {
      this._formatValue = format;
      this.rebuild();
    }

    private current(): [number, number] {
      if (this._handle) {
        const value = this._handle.getValue();
        return typeof value === 'number' ? [this.min, value] : value;
      }
      return this._values ?? this.initial();
    }
    private initial(): [number, number] {
      const at = (part: number) => this.min + (this.max - this.min) * part;
      if (this.mode === 'range') return [this.numberIn('value-start') ?? at(0.25), this.numberIn('value-end') ?? at(0.75)];
      return [this.min, this.numberIn('value') ?? at(0.5)];
    }
    private assign(values: [number, number]): void {
      this._values = values;
      this._handle?.setValue(this.mode === 'range' ? values : values[1]);
      this.syncForm();
    }

    protected setup(): void {
      this.classList.add(cls('slider', prefix));
      this.reflect('size', 'color');
      const native = this.mode === 'standard' && this.orientation !== 'vertical' && !this.ticks;
      const [start, end] = this.current();
      const options = {
        prefix,
        ...(this._formatValue && { formatValue: this._formatValue }),
      };

      this._input = native ? this.querySelector('input[type="range"]') ?? document.createElement('input') : null;
      this.syncIcon();
      if (this._input) {
        this._input.type = 'range';
        this.append(this._input);
        this.syncInput();
        this._input.value = String(end);
        this._handle = enhanceSlider(this, {
          ...options,
          onInput: (detail) => emitValue(this, 'input', detail),
          onChange: (detail) => emitValue(this, 'change', detail),
        });
        this._disposers.push(muteInnerEvents(this._input));
      } else {
        this.querySelector('input[type="range"]')?.remove();
        this._handle = enhanceSlider(this, {
          ...options,
          min: this.min,
          max: this.max,
          step: this.step,
          value: end,
          valueStart: start,
          valueEnd: end,
          mode: this.mode,
          orientation: this.orientation,
          ticks: this.ticks,
        });
      }
      this._anchor = this._input ?? this.thumbs()[0] ?? null;
      this.syncLabel();
      const handle = this._handle;
      this._disposers.push(() => {
        if (this._touched || this._values) this._values = this.current();
        handle();
        this._handle = null;
      });

      // Before the listeners of the page, which can already read the new value in the form
      const onInput = () => {
        this._touched = true;
        this.syncForm();
      };
      this.addEventListener('input', onInput, true);
      this._disposers.push(() => this.removeEventListener('input', onInput, true));
      this.syncForm();
    }

    protected override update(name: string): void {
      if (name === 'value' || name.startsWith('value-')) {
        this._values = null;
        this.assign(this.initial());
        this._values = null;
      } else if (name === 'color') {
        this.reflect(name);
      } else if (name === 'disabled' || name === 'required' || name.startsWith('name')) {
        this.syncForm();
      } else if (name.endsWith('label')) {
        this.syncLabel();
      } else {
        this.rebuild();
      }
    }

    private syncInput(): void {
      const input = this._input!;
      for (const name of ['min', 'max', 'step']) {
        const value = this.getAttribute(name);
        if (value === null) input.removeAttribute(name);
        else input.setAttribute(name, value);
      }
    }

    /** Handles of the sliders without a native control. */
    private thumbs(): HTMLElement[] {
      return Array.from(this.querySelectorAll<HTMLElement>('[role="slider"]'));
    }

    private syncLabel(): void {
      const thumbs = this.thumbs();
      if (thumbs.length < 2) {
        const control = this._input ?? thumbs[0]!;
        syncControlName(this, control, this.labels, 'Slider', prefix);
        return;
      }
      // Each handle says which end it is; the group says of what
      this.setAttribute('role', 'group');
      const label = this.label;
      if (label && !this.hasAttribute('aria-label')) this.setAttribute('aria-label', label);
    }

    private syncIcon(): void {
      const className = cls('slider-icon', prefix);
      let holder = Array.from(this.children).find((el) => el.classList.contains(className));
      const name = this.icon?.trim();
      const svg = name ? createIconElement(name, { size: 24 }) : null;
      if (!svg) {
        holder?.remove();
        return;
      }
      if (!holder) {
        holder = document.createElement('span');
        holder.className = className;
        holder.setAttribute('aria-hidden', 'true');
        this.prepend(holder);
      }
      holder.replaceChildren(svg);
    }

    protected formValue(): string | FormData | null {
      const [start, end] = this.current();
      if (this.mode !== 'range') return String(end);
      const data = new FormData();
      const names = [this.nameStart ?? this.name, this.nameEnd ?? this.name] as const;
      if (names[0]) data.append(names[0], String(start));
      if (names[1]) data.append(names[1], String(end));
      return data;
    }
    protected override formState(): string {
      return this.value;
    }
    protected restart(): void {
      this._values = null;
      this.assign(this.initial());
      this._values = null;
    }
    protected restore(state: string): void {
      this.value = state;
    }
    protected override problem(): Problem | null {
      const [start, end] = this.current();
      const first = this.mode === 'range' ? start : end;
      const [min, max] = [String(this.min), String(this.max)];
      if (first < this.min) {
        return [{ rangeUnderflow: true }, messageFor('input', { type: 'number', min, value: String(first) }, `Min ${min}`)];
      }
      return end > this.max ? [{ rangeOverflow: true }, messageFor('input', { type: 'number', max, value: String(end) }, `Max ${max}`)] : null;
    }
    protected override applyDisabled(off: boolean): void {
      if (this._input) {
        this._input.disabled = off;
        return;
      }
      if (off) this.setAttribute('aria-disabled', 'true');
      else this.removeAttribute('aria-disabled');
    }
  };
}

/** Registers `<mn-slider>`. */
export const defineSlider = (options?: DefineOptions): string => define('slider', createSlider, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-slider': MoniSliderElement;
  }
}
