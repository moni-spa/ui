/**
 * @moni-labs/ui/shapes — Precompiled 35 Material Design 3 Expressive Shapes & Morph helpers.
 *
 * Zero runtime polygon resampling cost: all 35 shapes are arc-length resampled and
 * circular-phase-aligned at build time so ANY two shapes (including non-star shapes
 * like `puffy`, `pixel-triangle`, and `heart`) morph smoothly with zero twisting.
 */

export {
  M3E_SHAPE_NAMES,
  M3E_SHAPE_POINTS,
  M3E_SHAPES,
  type M3EShapeData,
  type M3EShapeName,
} from './generated.ts';
import { M3E_SHAPE_POINTS, type M3EShapeName } from './generated.ts';

/**
 * Linearly interpolates between any two precompiled M3 Expressive shapes at progress `t`
 * (supports spring overshoot values where `t < 0` or `t > 1`!), returning a CSS `polygon(...)` string.
 */
export function morphShapesToPolygon(
  from: M3EShapeName,
  to: M3EShapeName,
  t: number,
  inset = 0,
): string {
  const a = M3E_SHAPE_POINTS[from];
  const b = M3E_SHAPE_POINTS[to];
  const scale = 1 - inset * 2;
  const parts: string[] = new Array(a.length);

  for (let i = 0; i < a.length; i++) {
    const pa = a[i]!;
    const pb = b[i]!;
    const x = (inset + (pa[0] + (pb[0] - pa[0]) * t) * scale) * 100;
    const y = (inset + (pa[1] + (pb[1] - pa[1]) * t) * scale) * 100;
    parts[i] = `${x.toFixed(1)}% ${y.toFixed(1)}%`;
  }
  return `polygon(${parts.join(',')})`;
}

/**
 * Interpolates between any two precompiled shapes into an SVG path string (`viewBox="0 0 100 100"`),
 * ideal for crisp SVG `<path>` animations and SSR first frames.
 */
export function morphShapesToSvgPath(
  from: M3EShapeName,
  to: M3EShapeName,
  t: number,
  inset = 0,
): string {
  const a = M3E_SHAPE_POINTS[from];
  const b = M3E_SHAPE_POINTS[to];
  const scale = 1 - inset * 2;
  let d = '';

  for (let i = 0; i < a.length; i++) {
    const pa = a[i]!;
    const pb = b[i]!;
    const x = (inset + (pa[0] + (pb[0] - pa[0]) * t) * scale) * 100;
    const y = (inset + (pa[1] + (pb[1] - pa[1]) * t) * scale) * 100;
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return `${d}Z`;
}
