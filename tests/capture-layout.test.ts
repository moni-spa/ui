import { describe, expect, test } from 'bun:test';
import { CAPTURE_VARIANTS, ZOOM_LEVELS } from '../docs/src/capture/specimens.ts';
import { layoutToManifest } from '../docs/src/capture/layout-model.ts';
import {
  OVERLAY_COLORS,
  fmtPx,
  fmtSigned,
  rulerSteps,
  truncate,
} from '../docs/src/capture/layout-overlay.ts';
import type { LayoutModel } from '../docs/src/capture/types.ts';

describe('capture variants & zooms', () => {
  test('every element is captured in clean, xray and reglas variants at all zooms', () => {
    expect(CAPTURE_VARIANTS.map((v) => v.id)).toEqual(['clean', 'xray', 'reglas']);
    for (const v of CAPTURE_VARIANTS) {
      expect(v.label.trim().length).toBeGreaterThan(0);
      expect(v.hint.trim().length).toBeGreaterThan(0);
    }
    expect(ZOOM_LEVELS.map((z) => z.id)).toEqual(['normal', 'cerca', 'muy-cerca']);
    expect(ZOOM_LEVELS.map((z) => z.factor)).toEqual([1, 2, 4]);
  });
});

describe('layout overlay helpers', () => {
  test('fmtPx / fmtSigned format compact px values', () => {
    expect(fmtPx(0)).toBe('0');
    expect(fmtPx(-0.04)).toBe('0');
    expect(fmtPx(17)).toBe('17');
    expect(fmtPx(43.44)).toBe('43.4');
    expect(fmtPx(105.36)).toBe('105.4');
    expect(fmtSigned(0)).toBe('0');
    expect(fmtSigned(14.23)).toBe('+14.2');
    expect(fmtSigned(-25.7)).toBe('-25.7');
  });

  test('truncate keeps short text and clips long text', () => {
    expect(truncate('Acción', 10)).toBe('Acción');
    expect(truncate('Mínimo 3 caracteres', 8)).toBe('Mínimo …');
  });

  test('rulerSteps adapts 1-2-5 steps to the zoom scale and never returns zero steps', () => {
    for (const scale of [0.05, 0.5, 1, 1.63, 2.67, 5, 10, 20, 80]) {
      const { major, minor } = rulerSteps(scale);
      expect(major).toBeGreaterThanOrEqual(1);
      expect(minor).toBeGreaterThan(0);
      expect(major / minor).toBeGreaterThanOrEqual(1);
      // Major labels stay at least ~40 screen px apart (unless clamped to 1 px at huge zooms).
      expect(major === 1 || major * scale >= 40).toBe(true);
    }
    expect(rulerSteps(5)).toEqual({ major: 10, minor: 2 });
    expect(rulerSteps(20)).toEqual({ major: 2, minor: 0.4 });
    expect(rulerSteps(80)).toEqual({ major: 1, minor: 0.2 });
  });

  test('overlay colors exist for every box kind', () => {
    for (const kind of ['root', 'icon', 'control', 'text', 'box'] as const) {
      expect(OVERLAY_COLORS[kind]).toMatch(/^#[0-9A-Fa-f]{6}$/);
    }
  });

  test('layoutToManifest keeps root size, content and boxes', () => {
    const box = {
      index: 0,
      depth: 0,
      kind: 'root' as const,
      name: 'elemento',
      tag: 'button',
      cls: 'mn-button',
      text: '',
      x: 0,
      y: 0,
      w: 105.4,
      h: 40,
      cx: 52.7,
      cy: 20,
      dx: 0,
      dy: 0,
      centered: true,
      insets: { l: 0, t: 0, r: 0, b: 0 },
      leaf: true,
      icon: false,
      flow: true,
      virtual: false,
      annotated: true,
      number: 0,
    };
    const model: LayoutModel = {
      origin: { x: 907.3, y: 520 },
      root: box,
      boxes: [box],
      annotated: [box],
      content: { x: 0, y: 0, w: 105.4, h: 40, cx: 52.7, cy: 20, dx: 0, dy: 0, centered: true, count: 0 },
      tolerancePx: 0.5,
    };
    const manifest = layoutToManifest(model);
    expect(manifest.size).toEqual({ width: 105.4, height: 40 });
    expect(manifest.origin).toEqual({ x: 907.3, y: 520 });
    expect(manifest.boxes).toHaveLength(1);
    expect(manifest.tolerancePx).toBe(0.5);
    expect('root' in manifest).toBe(false);
  });
});
