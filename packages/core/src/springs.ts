/**
 * Material Design 3 Expressive Analytical Spring Physics Engine.
 *
 * Implements:
 * 1. Exact analytical solution to the unit-mass damped harmonic oscillator
 *    (under-damped, critically damped, and over-damped).
 * 2. Official M3 Expressive & Standard 12-token spring specification
 *    (Spatial & Effects × Fast / Default / Slow).
 * 3. Optimal CSS `linear()` curve compiler (preserving all overshoot extrema
 *    within <= 24 stops for GPU compositor-thread execution with 0 KB runtime).
 * 4. Clamped spring curve variant for color transitions (prevents gamut overshoot).
 * 5. Lightweight real-time velocity-preserving JS spring integrator for
 *    interruptible pointer gestures (sheets, sliders, carousels, swipe-reveal).
 */

export interface SpringSpec {
  readonly damping: number;
  readonly stiffness: number;
  readonly visibilityThreshold?: number;
  /** The curve stays at its end once it gets there, for what cannot go past it: a color, or a size that closes. */
  readonly clamp?: boolean;
  /** Trim tail once response remains within visibilityThreshold for tighter settle duration. */
  readonly cutAtThreshold?: boolean;
}

export interface CompiledSpring {
  readonly spec: SpringSpec;
  readonly durationMs: number;
  readonly easing: string;
  readonly fallbackEasing: string;
}

export type MotionScheme = 'expressive' | 'standard';
export type SpringCategory = 'spatial' | 'effects';
export type SpringSpeed = 'fast' | 'default' | 'slow';

/**
 * Official Material Design 3 Expressive (SPEC_2025 / Compose M3 1.5+) spring specs.
 */
export const M3E_SPRINGS: Record<
  MotionScheme,
  Record<SpringCategory, Record<SpringSpeed, SpringSpec>>
> = {
  expressive: {
    spatial: {
      fast: { damping: 0.6, stiffness: 800, visibilityThreshold: 0.005 },
      default: { damping: 0.8, stiffness: 380, visibilityThreshold: 0.005 },
      slow: { damping: 0.8, stiffness: 200, visibilityThreshold: 0.005 },
    },
    effects: {
      fast: { damping: 1.0, stiffness: 3800, visibilityThreshold: 0.005 },
      default: { damping: 1.0, stiffness: 1600, visibilityThreshold: 0.005 },
      slow: { damping: 1.0, stiffness: 800, visibilityThreshold: 0.005 },
    },
  },
  standard: {
    spatial: {
      fast: { damping: 0.9, stiffness: 1400, visibilityThreshold: 0.005 },
      default: { damping: 0.9, stiffness: 700, visibilityThreshold: 0.005 },
      slow: { damping: 0.9, stiffness: 300, visibilityThreshold: 0.005 },
    },
    effects: {
      fast: { damping: 1.0, stiffness: 3800, visibilityThreshold: 0.005 },
      default: { damping: 1.0, stiffness: 1600, visibilityThreshold: 0.005 },
      slow: { damping: 1.0, stiffness: 800, visibilityThreshold: 0.005 },
    },
  },
} as const;

/**
 * Exact unit-mass spring step response from rest (x(0) = 0, v(0) = 0 -> target 1).
 * @param damping Damping ratio (ζ)
 * @param stiffness Stiffness (k)
 * @param timeMs Elapsed time in milliseconds
 */
export function springStep(damping: number, stiffness: number, timeMs: number): number {
  if (timeMs <= 0) return 0;
  const t = timeMs / 1000;
  const w = Math.sqrt(stiffness);

  if (damping < 1) {
    const wd = w * Math.sqrt(1 - damping * damping);
    return (
      1 -
      Math.exp(-damping * w * t) * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t))
    );
  }
  if (damping === 1) {
    return 1 - (1 + w * t) * Math.exp(-w * t);
  }
  const r = Math.sqrt(damping * damping - 1);
  const r1 = -w * (damping - r);
  const r2 = -w * (damping + r);
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}

/**
 * Computes exact settle duration in whole milliseconds using Compose's envelope threshold.
 */
export function springDuration(
  damping: number,
  stiffness: number,
  threshold = 0.005,
): number {
  if (damping < 1) {
    const envelope = Math.sqrt(1 - damping * damping);
    return Math.max(
      1,
      Math.ceil((-1000 * Math.log(threshold * envelope)) / (damping * Math.sqrt(stiffness))),
    );
  }

  let low = 0;
  let high = 1000;
  while (1 - springStep(damping, stiffness, high) > threshold) {
    high *= 2;
    if (high > 30_000) break;
  }
  for (let i = 0; i < 48; i++) {
    const mid = (low + high) / 2;
    if (1 - springStep(damping, stiffness, mid) > threshold) low = mid;
    else high = mid;
  }
  return Math.max(1, Math.ceil(high));
}

interface SegmentError {
  start: number;
  end: number;
  worstIndex: number;
  maxError: number;
}

function measureSegment(values: readonly number[], start: number, end: number): SegmentError {
  const y0 = values[start] ?? 0;
  const y1 = values[end] ?? 1;
  const span = end - start;
  let worstIndex = start;
  let maxError = 0;

  for (let i = start + 1; i < end; i++) {
    const expected = y0 + ((y1 - y0) * (i - start)) / span;
    const err = Math.abs((values[i] ?? 0) - expected);
    if (err > maxError) {
      maxError = err;
      worstIndex = i;
    }
  }
  return { start, end, worstIndex, maxError };
}

function formatNum(value: number, decimals = 4): string {
  const fixed = Number(value.toFixed(decimals));
  return Object.is(fixed, -0) ? '0' : String(fixed);
}

/**
 * Compiles a spring spec into an optimal CSS `linear(...)` easing curve
 * preserving all overshoot extrema within `maxStops` points.
 */
export function compileSpring(spec: SpringSpec, maxStops = 24): CompiledSpring {
  const threshold = spec.visibilityThreshold ?? 0.005;
  let durationMs = springDuration(spec.damping, spec.stiffness, threshold);
  if (spec.cutAtThreshold && spec.damping >= 1) {
    // Tighter visual cutoff for critically/over-damped effects springs
    durationMs = springDuration(spec.damping, spec.stiffness, Math.max(threshold, 0.01));
  }
  const SAMPLES = 1000;
  const values = new Array<number>(SAMPLES + 1);

  for (let i = 0; i <= SAMPLES; i++) {
    let v = springStep(spec.damping, spec.stiffness, (i / SAMPLES) * durationMs);
    if (spec.clamp) {
      v = values[i - 1] === 1 ? 1 : Math.min(1, Math.max(0, v));
    }
    values[i] = v;
  }
  values[0] = 0;
  values[SAMPLES] = 1;

  // Always preserve peaks and troughs so overshoot timing and amplitude stay exact.
  const anchors: number[] = [0];
  for (let i = 1; i < SAMPLES; i++) {
    const prev = values[i - 1]!;
    const curr = values[i]!;
    const next = values[i + 1]!;
    const isExtremum = (curr >= prev && curr > next) || (curr <= prev && curr < next);
    if (isExtremum && Math.abs(curr - 1) > 2e-4) {
      anchors.push(i);
    }
  }
  anchors.push(SAMPLES);

  const stops = new Set<number>(anchors);
  const segments: SegmentError[] = [];
  for (let i = 0; i < anchors.length - 1; i++) {
    segments.push(measureSegment(values, anchors[i]!, anchors[i + 1]!));
  }

  while (stops.size < maxStops && segments.length > 0) {
    let bestIdx = 0;
    for (let i = 1; i < segments.length; i++) {
      if (segments[i]!.maxError > segments[bestIdx]!.maxError) {
        bestIdx = i;
      }
    }
    const worst = segments[bestIdx]!;
    if (worst.maxError < 5e-4) break;
    stops.add(worst.worstIndex);
    segments.splice(
      bestIdx,
      1,
      measureSegment(values, worst.start, worst.worstIndex),
      measureSegment(values, worst.worstIndex, worst.end),
    );
  }

  const sorted = [...stops].sort((a, b) => a - b);
  const lastIdx = sorted.length - 1;
  const parts = sorted.map((sampleIndex, i) => {
    const val = formatNum(values[sampleIndex]!, 4);
    if (i === 0 || i === lastIdx) return val;
    const pct = formatNum((sampleIndex / SAMPLES) * 100, 1);
    return `${val} ${pct}%`;
  });

  const fallbackEasing = spec.clamp
    ? 'cubic-bezier(0.2, 0, 0, 1)'
    : spec.damping < 0.75
      ? 'cubic-bezier(0.34, 1.56, 0.64, 1)'
      : spec.damping < 1
        ? 'cubic-bezier(0.2, 0.9, 0.25, 1.05)'
        : 'cubic-bezier(0.2, 0, 0, 1)';

  return {
    spec,
    durationMs,
    easing: `linear(${parts.join(', ')})`,
    fallbackEasing,
  };
}

/**
 * Lightweight real-time spring simulator for interruptible, velocity-preserving
 * pointer gestures (draggable sheets, carousels, sliders, swipe-reveal).
 */
export interface SpringState {
  value: number;
  velocity: number;
  target: number;
}

export function advanceSpring(
  state: SpringState,
  spec: SpringSpec,
  dtSeconds: number,
  precision = 0.001,
): boolean {
  const dt = Math.min(Math.max(dtSeconds, 0.001), 0.064);
  const w = Math.sqrt(spec.stiffness);
  const c = 2 * spec.damping * w;
  const displacement = state.value - state.target;
  const force = -spec.stiffness * displacement - c * state.velocity;

  // Semi-implicit Euler sub-stepping (4x) for rock-solid numerical stability at high stiffness (k=3800).
  const substeps = 4;
  const h = dt / substeps;
  let x = state.value;
  let v = state.velocity;
  for (let i = 0; i < substeps; i++) {
    const a = -spec.stiffness * (x - state.target) - c * v;
    v += a * h;
    x += v * h;
  }

  if (Math.abs(x - state.target) < precision && Math.abs(v) < precision && Math.abs(force) < 1) {
    state.value = state.target;
    state.velocity = 0;
    return true; // settled
  }

  state.value = x;
  state.velocity = v;
  return false;
}
