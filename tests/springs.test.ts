import { describe, expect, test } from 'bun:test';
import {
  advanceSpring,
  compileSpring,
  M3E_SPRINGS,
  springDuration,
  springStep,
} from '../packages/core/src/springs.ts';

describe('Analytical M3 Expressive Spring Physics Engine', () => {
  test('under-damped expressive spatial fast spring overshoots target (> 1.05) and converges to 1', () => {
    const spec = M3E_SPRINGS.expressive.spatial.fast;
    expect(springStep(spec.damping, spec.stiffness, 0)).toBe(0);

    let peak = 0;
    for (let t = 0; t <= 400; t += 2) {
      const v = springStep(spec.damping, spec.stiffness, t);
      if (v > peak) peak = v;
    }
    expect(peak).toBeGreaterThan(1.08); // ζ=0.6 analytical overshoot ~9.5%
    expect(peak).toBeLessThan(1.12);
    expect(Math.abs(springStep(spec.damping, spec.stiffness, 600) - 1)).toBeLessThan(0.005);
  });

  test('critically damped effects springs never overshoot (<= 1.0) and are monotonic', () => {
    for (const speed of ['fast', 'default', 'slow'] as const) {
      const spec = M3E_SPRINGS.expressive.effects[speed];
      let prev = 0;
      for (let t = 0; t <= 500; t += 5) {
        const v = springStep(spec.damping, spec.stiffness, t);
        expect(v).toBeGreaterThanOrEqual(prev - 1e-9);
        expect(v).toBeLessThanOrEqual(1 + 1e-9);
        prev = v;
      }
    }
  });

  test('compileSpring emits valid CSS linear() within <= 24 stops and respects clamp option', () => {
    const expressive = compileSpring(M3E_SPRINGS.expressive.spatial.fast, 24);
    expect(expressive.easing.startsWith('linear(')).toBe(true);
    expect(expressive.easing.split(',').length).toBeLessThanOrEqual(24);
    expect(expressive.durationMs).toBeGreaterThan(200);
    expect(expressive.durationMs).toBeLessThan(500);

    const clamped = compileSpring({ ...M3E_SPRINGS.expressive.spatial.fast, clamp: true }, 24);
    const nums = clamped.easing
      .slice('linear('.length, -1)
      .split(',')
      .map((s) => Number(s.trim().split(' ')[0]));
    expect(Math.max(...nums)).toBeLessThanOrEqual(1);
    expect(Math.min(...nums)).toBeGreaterThanOrEqual(0);
    expect(nums).toEqual([...nums].sort((a, b) => a - b));
  });

  test('real-time advanceSpring settles stably even at stiffest effects spring (k=3800)', () => {
    const state = { value: 0, velocity: 12, target: 1 };
    let settled = false;
    for (let frame = 0; frame < 120; frame++) {
      settled = advanceSpring(state, M3E_SPRINGS.expressive.effects.fast, 1 / 60);
      expect(Number.isFinite(state.value)).toBe(true);
      if (settled) break;
    }
    expect(settled).toBe(true);
    expect(state.value).toBe(1);
    expect(springDuration(0.6, 800, 0.005)).toBeGreaterThan(250);
  });
});
