/** The wave of the expressive progress indicators: its line, its height, and the easing with which it moves. */
import { clamp } from './math.ts';

/**
 * Exact 20-iteration bisection CSS cubic-bezier evaluator.
 */
export function cubicEasing(p: number, x1: number, y1: number, x2: number, y2: number): number {
  if (p <= 0 || p >= 1) return p;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 20; i++) {
    const t = (low + high) / 2;
    const u = 1 - t;
    const x = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
    if (x < p) low = t;
    else high = t;
  }
  const t = (low + high) / 2;
  const u = 1 - t;
  return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
}

export interface WavyAmplitudeOptions {
  flattenDuration?: number;
  flattenEasing?: readonly [number, number, number, number];
}

/**
 * Retargetable smooth wave-amplitude morpher (0.5s grow; 0.5s progress / 0.2s seekbar flatten).
 */
export class WavyAmplitude {
  private _value: number | undefined;
  private _from = 0;
  private _target = 0;
  private _start: number | undefined;
  private readonly _flattenDuration: number;
  private readonly _flattenEasing: readonly [number, number, number, number];

  constructor(options: WavyAmplitudeOptions = {}) {
    this._flattenDuration = options.flattenDuration ?? 0.5;
    this._flattenEasing = options.flattenEasing ?? [0.3, 0, 0.8, 0.15];
  }

  get value(): number {
    return this._value ?? 0;
  }

  get animating(): boolean {
    return this._start !== undefined;
  }

  setTarget(target: number, timeSec: number): void {
    const next = Math.max(0, target);
    if (this._value === undefined) {
      this._value = this._target = next;
      this._start = undefined;
      return;
    }
    if (next === this._target) return;
    this.sample(timeSec);
    this._from = this._value;
    this._target = next;
    this._start = timeSec;
  }

  sample(timeSec: number): boolean {
    if (this._start === undefined) return false;
    const growing = this._target > this._from;
    const dur = growing ? 0.5 : this._flattenDuration;
    const [x1, y1, x2, y2] = growing ? ([0.2, 0, 0, 1] as const) : this._flattenEasing;
    const p = clamp((timeSec - this._start) / dur, 0, 1);
    const eased = cubicEasing(p, x1, y1, x2, y2);
    this._value = this._from + (this._target - this._from) * eased;
    if (p >= 1) {
      this._value = this._target;
      this._start = undefined;
    }
    return true;
  }

  reset(): void {
    this._value = undefined;
    this._start = undefined;
  }
}

const SVG_NS = 'http://www.w3.org/2000/svg';

export function svgEl<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number> = {}): SVGElementTagNameMap[K] {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

/**
 * Wave stroke from `x0` to `x1`, built from the same half-wave quadratics as Compose (`shift` in px).
 * `x` is linear in each quadratic, so partial half-waves are cut exactly instead of being sampled.
 */
export function wavePath(x0: number, x1: number, midY: number, amp: number, wavelength: number, shift: number): string {
  const n = (v: number) => v.toFixed(2);
  if (amp <= 0.01 || x1 - x0 < 0.05) return `M${x0.toFixed(1)} ${n(midY)}L${x1.toFixed(1)} ${n(midY)}`;
  const half = wavelength / 2;
  let d = '';
  for (let x = x0; x < x1 - 0.01; ) {
    const k = Math.floor((x + shift) / half + 1e-6);
    const next = Math.min(x1, (k + 1) * half - shift);
    const t0 = (x + shift) / half - k;
    const t1 = (next + shift) / half - k;
    const a = k % 2 === 0 ? amp : -amp;
    if (!d) d = `M${x0.toFixed(1)} ${n(midY + 4 * a * t0 * (1 - t0))}`;
    d += `Q${n((x + next) / 2)} ${n(midY + 2 * a * (t0 + t1 - 2 * t0 * t1))} ${n(next)} ${n(midY + 4 * a * t1 * (1 - t1))}`;
    x = next;
  }
  return d;
}
