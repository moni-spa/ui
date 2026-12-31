import { describe, expect, test } from 'bun:test';
import {
  M3E_SHAPE_NAMES,
  M3E_SHAPE_POINTS,
  M3E_SHAPES,
  morphShapesToPolygon,
  morphShapesToSvgPath,
} from '../packages/core/src/shapes/index.ts';

describe('Precompiled 35 M3 Expressive Shapes & Morph Engine', () => {
  test('ships all 35 official Compose MaterialShapes with SVG paths & 96-vertex polygons', () => {
    expect(M3E_SHAPE_NAMES.length).toBe(35);
    for (const name of M3E_SHAPE_NAMES) {
      const shape = M3E_SHAPES[name];
      expect(shape.path.startsWith('M')).toBe(true);
      expect(shape.path.endsWith('Z')).toBe(true);
      expect(shape.polygon.startsWith('polygon(')).toBe(true);
      expect(M3E_SHAPE_POINTS[name].length).toBe(96);
    }
  });

  test('the loading indicator goes through seven of them, and never leaves its circle', async () => {
    const css = await Bun.file(new URL('../packages/core/src/styles/generated/loading.css', import.meta.url)).text();
    const morph = css.slice(css.indexOf('@keyframes mn-loading-morph'), css.indexOf('@keyframes mn-loading-fade'));
    const frames = [...morph.matchAll(/([\d.%, ]+) \{ clip-path: polygon\(([^)]*)\); \}/g)].map(([, at, points]) => ({
      at: at!.trim(),
      points: points!.split(',').map((point) => point.trim().split(' ').map(Number.parseFloat) as [number, number]),
    }));
    expect(frames.map(({ at }) => at)).toEqual(['0%, 100%', '14.29%', '28.57%', '42.86%', '57.14%', '71.43%', '85.71%']);

    // Each one is the shape of its name, at the 83.4% of the box that Compose gives them
    const names = ['soft-burst', 'cookie-9', 'pentagon', 'pill', 'sunny', 'cookie-4', 'oval'] as const;
    for (const [i, name] of names.entries()) {
      const off = frames[i]!.points.map(([x, y], j) => {
        const [px, py] = M3E_SHAPE_POINTS[name][j]!;
        return Math.max(Math.abs(x - (8.3 + px * 83.4)), Math.abs(y - (8.3 + py * 83.4)));
      });
      expect(Math.max(...off)).toBeLessThanOrEqual(0.26);
    }
    // The bounce of the spring goes 9.5% beyond each shape, and what gets out of the box would be cut
    for (const [i, { points }] of frames.entries()) {
      const next = frames[(i + 1) % frames.length]!.points;
      const bounced = points.flatMap((point, j) => [0, 1].map((k) => point[k]! + (next[j]![k]! - point[k]!) * 1.095));
      expect(Math.min(...bounced)).toBeGreaterThan(0);
      expect(Math.max(...bounced)).toBeLessThan(100);
    }
  });

  test('morphs cleanly between non-star shapes (puffy <-> pixel-triangle) including spring overshoot', () => {
    const midPoly = morphShapesToPolygon('puffy', 'pixel-triangle', 0.5);
    expect(midPoly.startsWith('polygon(')).toBe(true);
    expect(midPoly).not.toContain('NaN');

    const overshootPath = morphShapesToSvgPath('puffy', 'heart', 1.09, 0.1);
    expect(overshootPath.startsWith('M')).toBe(true);
    expect(overshootPath.endsWith('Z')).toBe(true);
    expect(overshootPath).not.toContain('NaN');
  });
});
