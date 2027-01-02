/**
 * The 35 shapes of Material 3 Expressive, from the geometry of AndroidX Compose (`MaterialShapes` and
 * `androidx.graphics.shapes`, Apache-2.0). For each one it writes:
 *   - its outline as an SVG path in a box of 100 × 100
 *   - a `clip-path: polygon()` of 96 points. All of them start at the same place and turn the same way, so any shape
 *     can change into any other
 * and the seven of the loading indicator, one after the other.
 *
 * Writes `packages/core/src/shapes/generated.ts`, and `shapes.css` and `loading.css` in
 * `packages/core/src/styles/generated/`.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

type Point = readonly [number, number];
type Cubic = readonly [number, number, number, number, number, number, number, number];

interface CornerRounding {
  radius: number;
  smoothing?: number;
}

interface RoundedPolygon {
  cubics: Cubic[];
  centerX: number;
  centerY: number;
}

const EPS = 1e-4;
const UNROUNDED: CornerRounding = { radius: 0, smoothing: 0 };

const lerp = (a: number, b: number, t: number) => (1 - t) * a + t * b;
const dist = (x: number, y: number) => Math.hypot(x, y);
const dir = (x: number, y: number): Point => {
  const d = dist(x, y);
  return d <= 0 ? [0, 0] : [x / d, y / d];
};
const rot90 = ([x, y]: Point): Point => [-y, x];
const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1];
const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]];
const mul = (a: Point, k: number): Point => [a[0] * k, a[1] * k];
const mix = (a: Point, b: Point, t: number): Point => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

const straightLine = (x0: number, y0: number, x1: number, y1: number): Cubic => [
  x0, y0,
  lerp(x0, x1, 1 / 3), lerp(y0, y1, 1 / 3),
  lerp(x0, x1, 2 / 3), lerp(y0, y1, 2 / 3),
  x1, y1,
];

const circularArc = (cx: number, cy: number, x0: number, y0: number, x1: number, y1: number): Cubic => {
  const p0d = dir(x0 - cx, y0 - cy);
  const p1d = dir(x1 - cx, y1 - cy);
  const rp0 = rot90(p0d);
  const rp1 = rot90(p1d);
  const cw = dot(rp0, [x1 - cx, y1 - cy]) >= 0;
  const cosa = dot(p0d, p1d);
  if (cosa > 0.999) return straightLine(x0, y0, x1, y1);
  const k =
    ((dist(x0 - cx, y0 - cy) * 4) / 3) *
    ((Math.sqrt(2 * (1 - cosa)) - Math.sqrt(Math.max(0, 1 - cosa * cosa))) / (1 - cosa)) *
    (cw ? 1 : -1);
  return [x0, y0, x0 + rp0[0] * k, y0 + rp0[1] * k, x1 - rp1[0] * k, y1 - rp1[1] * k, x1, y1];
};

const pointOnCubic = (c: Cubic, t: number): Point => {
  const u = 1 - t;
  return [
    c[0] * u * u * u + c[2] * 3 * t * u * u + c[4] * 3 * t * t * u + c[6] * t * t * t,
    c[1] * u * u * u + c[3] * 3 * t * u * u + c[5] * 3 * t * t * u + c[7] * t * t * t,
  ];
};

const splitCubic = (c: Cubic, t: number): [Cubic, Cubic] => {
  const u = 1 - t;
  const [x0, y0, x1, y1, x2, y2, x3, y3] = c;
  const ax = u * x0 + t * x1, ay = u * y0 + t * y1;
  const bx = u * x1 + t * x2, by = u * y1 + t * y2;
  const cx = u * x2 + t * x3, cy = u * y2 + t * y3;
  const dx = u * ax + t * bx, dy = u * ay + t * by;
  const ex = u * bx + t * cx, ey = u * by + t * cy;
  const mx = u * dx + t * ex, my = u * dy + t * ey;
  return [
    [x0, y0, ax, ay, dx, dy, mx, my],
    [mx, my, ex, ey, cx, cy, x3, y3],
  ];
};

const reverseCubic = (c: Cubic): Cubic => [c[6], c[7], c[4], c[5], c[2], c[3], c[0], c[1]];
const zeroLen = (c: Cubic) => Math.abs(c[0] - c[6]) < EPS && Math.abs(c[1] - c[7]) < EPS;

const transformCubic = (c: Cubic, f: (x: number, y: number) => Point): Cubic => {
  const a0 = f(c[0], c[1]);
  const c0 = f(c[2], c[3]);
  const c1 = f(c[4], c[5]);
  const a1 = f(c[6], c[7]);
  return [a0[0], a0[1], c0[0], c0[1], c1[0], c1[1], a1[0], a1[1]];
};

const lineIntersect = (p0: Point, d0: Point, p1: Point, d1: Point): Point | null => {
  const rd1 = rot90(d1);
  const den = dot(d0, rd1);
  if (Math.abs(den) < EPS) return null;
  const num = dot(sub(p1, p0), rd1);
  if (Math.abs(den) < EPS * Math.abs(num)) return null;
  return add(p0, mul(d0, num / den));
};

interface RoundedCorner {
  p0: Point;
  p1: Point;
  p2: Point;
  d1: Point;
  d2: Point;
  cornerRadius: number;
  smoothing: number;
  expectedRoundCut: number;
  expectedCut: number;
}

function makeCorner(p0: Point, p1: Point, p2: Point, rounding: CornerRounding): RoundedCorner {
  const v01 = sub(p0, p1);
  const v21 = sub(p2, p1);
  const d01 = dist(v01[0], v01[1]);
  const d21 = dist(v21[0], v21[1]);
  if (d01 > 0 && d21 > 0) {
    const d1 = mul(v01, 1 / d01);
    const d2 = mul(v21, 1 / d21);
    const cosA = Math.max(-1, Math.min(1, dot(d1, d2)));
    const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
    const expectedRoundCut = sinA > 1e-3 ? (rounding.radius * (cosA + 1)) / sinA : 0;
    const smoothing = rounding.smoothing ?? 0;
    return {
      p0, p1, p2, d1, d2,
      cornerRadius: rounding.radius,
      smoothing,
      expectedRoundCut,
      expectedCut: (1 + smoothing) * expectedRoundCut,
    };
  }
  return { p0, p1, p2, d1: [0, 0], d2: [0, 0], cornerRadius: 0, smoothing: 0, expectedRoundCut: 0, expectedCut: 0 };
}

function actualSmoothing(corner: RoundedCorner, allowedCut: number): number {
  if (allowedCut > corner.expectedCut) return corner.smoothing;
  if (allowedCut > corner.expectedRoundCut) {
    return (corner.smoothing * (allowedCut - corner.expectedRoundCut)) / (corner.expectedCut - corner.expectedRoundCut);
  }
  return 0;
}

function flankingCurve(
  actualRoundCut: number,
  smoothing: number,
  corner: Point,
  sideStart: Point,
  csi: Point,
  otherCsi: Point,
  center: Point,
  actualR: number,
): Cubic {
  const sideDir = dir(sideStart[0] - corner[0], sideStart[1] - corner[1]);
  const curveStart = add(corner, mul(sideDir, actualRoundCut * (1 + smoothing)));
  const p = mix(csi, mul(add(csi, otherCsi), 0.5), smoothing);
  const curveEnd = add(center, mul(dir(p[0] - center[0], p[1] - center[1]), actualR));
  const tangent = rot90(sub(curveEnd, center));
  const anchorEnd = lineIntersect(sideStart, sideDir, curveEnd, tangent) ?? csi;
  const anchorStart = mul(add(curveStart, mul(anchorEnd, 2)), 1 / 3);
  return [curveStart[0], curveStart[1], anchorStart[0], anchorStart[1], anchorEnd[0], anchorEnd[1], curveEnd[0], curveEnd[1]];
}

function cornerCubics(corner: RoundedCorner, allowed0: number, allowed1: number): Cubic[] {
  const allowedCut = Math.min(allowed0, allowed1);
  const { p0, p1, p2, d1, d2, cornerRadius, expectedRoundCut } = corner;
  if (expectedRoundCut < EPS || allowedCut < EPS || cornerRadius < EPS) {
    return [straightLine(p1[0], p1[1], p1[0], p1[1])];
  }
  const actualRoundCut = Math.min(allowedCut, expectedRoundCut);
  const s0 = actualSmoothing(corner, allowed0);
  const s1 = actualSmoothing(corner, allowed1);
  const actualR = (cornerRadius * actualRoundCut) / expectedRoundCut;
  const centerDist = Math.hypot(actualR, actualRoundCut);
  const midDir = dir((d1[0] + d2[0]) * 0.5, (d1[1] + d2[1]) * 0.5);
  const center = add(p1, mul(midDir, centerDist));
  const ci0 = add(p1, mul(d1, actualRoundCut));
  const ci2 = add(p1, mul(d2, actualRoundCut));
  const f0 = flankingCurve(actualRoundCut, s0, p1, p0, ci0, ci2, center, actualR);
  const f2 = reverseCubic(flankingCurve(actualRoundCut, s1, p1, p2, ci2, ci0, center, actualR));
  return [f0, circularArc(center[0], center[1], f0[6], f0[7], f2[0], f2[1]), f2];
}

function roundedPolygon(
  vertices: number[],
  rounding: CornerRounding = UNROUNDED,
  perVertex?: CornerRounding[],
  cx?: number,
  cy?: number,
): RoundedPolygon {
  const n = vertices.length / 2;
  const v = (i: number): Point => [vertices[(i % n) * 2]!, vertices[(i % n) * 2 + 1]!];
  const corners = Array.from({ length: n }, (_, i) =>
    makeCorner(v(i + n - 1), v(i), v(i + 1), perVertex?.[i] ?? rounding),
  );

  const cutAdjusts: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    const c = corners[i]!;
    const next = corners[(i + 1) % n]!;
    const expRound = c.expectedRoundCut + next.expectedRoundCut;
    const expCut = c.expectedCut + next.expectedCut;
    const a = v(i), b = v(i + 1);
    const side = dist(a[0] - b[0], a[1] - b[1]);
    if (expRound > side) cutAdjusts.push([side / expRound, 0]);
    else if (expCut > side) cutAdjusts.push([1, (side - expRound) / (expCut - expRound)]);
    else cutAdjusts.push([1, 1]);
  }

  const runs = corners.map((corner, i) => {
    const [r0, c0] = cutAdjusts[(i + n - 1) % n]!;
    const [r1, c1] = cutAdjusts[i]!;
    const a0 = corner.expectedRoundCut * r0 + (corner.expectedCut - corner.expectedRoundCut) * c0;
    const a1 = corner.expectedRoundCut * r1 + (corner.expectedCut - corner.expectedRoundCut) * c1;
    return cornerCubics(corner, a0, a1);
  });

  const features: Cubic[][] = [];
  for (let i = 0; i < n; i++) {
    const run = runs[i]!;
    const last = run[run.length - 1]!;
    const first = runs[(i + 1) % n]![0]!;
    features.push(run, [straightLine(last[6], last[7], first[0], first[1])]);
  }

  const f0 = features[0]!;
  const sp = f0.length === 3 ? splitCubic(f0[1]!, 0.5) : null;
  const all = sp ? [sp[1], f0[2]!, ...features.slice(1).flat(), f0[0]!, sp[0]] : features.flat();
  const cubics: Cubic[] = [];
  for (const c of all) {
    const last = cubics.length - 1;
    if (!zeroLen(c)) cubics.push(c);
    else if (last >= 0) {
      const prev = cubics[last]!;
      cubics[last] = [prev[0], prev[1], prev[2], prev[3], prev[4], prev[5], c[6], c[7]];
    }
  }
  if (cubics.length > 0) {
    const last = cubics[cubics.length - 1]!;
    const first = cubics[0]!;
    cubics[cubics.length - 1] = [last[0], last[1], last[2], last[3], last[4], last[5], first[0], first[1]];
  }
  let centerX = cx;
  let centerY = cy;
  if (centerX === undefined || centerY === undefined) {
    let sx = 0, sy = 0;
    for (let i = 0; i < n; i++) { sx += vertices[i * 2]!; sy += vertices[i * 2 + 1]!; }
    centerX = sx / n;
    centerY = sy / n;
  }
  return { cubics, centerX, centerY };
}

const radial = (r: number, a: number, cx = 0, cy = 0): Point => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];

const regularPolygon = (n: number, r = 1, rounding: CornerRounding = UNROUNDED, pv?: CornerRounding[]) => {
  const verts: number[] = [];
  for (let i = 0; i < n; i++) verts.push(...radial(r, (Math.PI * 2 * i) / n));
  return roundedPolygon(verts, rounding, pv, 0, 0);
};

const circle = (n = 8, r = 1) => regularPolygon(n, r / Math.cos(Math.PI / n), { radius: r });

const star = (n: number, r = 1, ir = 0.5, rounding: CornerRounding = UNROUNDED) => {
  const verts: number[] = [];
  for (let i = 0; i < n; i++) {
    verts.push(...radial(r, (Math.PI * 2 * i) / n));
    verts.push(...radial(ir, (Math.PI * (2 * i + 1)) / n));
  }
  return roundedPolygon(verts, rounding, undefined, 0, 0);
};

const rectangle = (w = 2, h = 2, rounding: CornerRounding = UNROUNDED, pv?: CornerRounding[]) => {
  const l = -w / 2, t = -h / 2, r = w / 2, b = h / 2;
  return roundedPolygon([r, b, l, b, l, t, r, t], rounding, pv, 0, 0);
};

const transformPoly = (p: RoundedPolygon, f: (x: number, y: number) => Point): RoundedPolygon => {
  const c = f(p.centerX, p.centerY);
  return { cubics: p.cubics.map((cu) => transformCubic(cu, f)), centerX: c[0], centerY: c[1] };
};

const rotatePoly = (p: RoundedPolygon, deg: number) => {
  const a = (deg * Math.PI) / 180;
  const cs = Math.cos(a), sn = Math.sin(a);
  return transformPoly(p, (x, y) => [x * cs - y * sn, x * sn + y * cs]);
};

const scalePoly = (p: RoundedPolygon, sx: number, sy: number) =>
  transformPoly(p, (x, y) => [x * sx, y * sy]);

function normalizePoly(p: RoundedPolygon): RoundedPolygon {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const c of p.cubics) {
    for (let i = 0; i <= 16; i++) {
      const [x, y] = pointOnCubic(c, i / 16);
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
  const w = maxX - minX || 1;
  const h = maxY - minY || 1;
  const scale = 1 / Math.max(w, h);
  const ox = (1 - w * scale) / 2 - minX * scale;
  const oy = (1 - h * scale) / 2 - minY * scale;
  return transformPoly(p, (x, y) => [x * scale + ox, y * scale + oy]);
}

interface Pnr { x: number; y: number; r: CornerRounding }
const pt = (x: number, y: number, radius = 0, smoothing = 0): Pnr => ({ x, y, r: { radius, smoothing } });
const toRad = (deg: number) => (deg * Math.PI) / 180;

function customPoly(pnr: Pnr[], reps: number, mirroring = false): RoundedPolygon {
  const cx = 0.5, cy = 0.5;
  const pts: Pnr[] = [];
  if (mirroring) {
    const angles = pnr.map((p) => (Math.atan2(p.y - cy, p.x - cx) * 180) / Math.PI);
    const dists = pnr.map((p) => Math.hypot(p.x - cx, p.y - cy));
    const total = reps * 2;
    const sec = 360 / total;
    for (let it = 0; it < total; it++) {
      for (let idx = 0; idx < pnr.length; idx++) {
        const i = it % 2 === 0 ? idx : pnr.length - 1 - idx;
        if (i > 0 || it % 2 === 0) {
          const a = toRad(sec * it + (it % 2 === 0 ? angles[i]! : sec - angles[i]! + 2 * angles[0]!));
          pts.push({ x: Math.cos(a) * dists[i]! + cx, y: Math.sin(a) * dists[i]! + cy, r: pnr[i]!.r });
        }
      }
    }
  } else {
    for (let it = 0; it < pnr.length * reps; it++) {
      const p = pnr[it % pnr.length]!;
      const a = toRad(Math.floor(it / pnr.length) * (360 / reps));
      const dx = p.x - cx, dy = p.y - cy;
      pts.push({ x: dx * Math.cos(a) - dy * Math.sin(a) + cx, y: dx * Math.sin(a) + dy * Math.cos(a) + cy, r: p.r });
    }
  }
  const verts: number[] = [];
  for (const p of pts) verts.push(p.x, p.y);
  return roundedPolygon(verts, UNROUNDED, pts.map((p) => p.r), cx, cy);
}

const r15: CornerRounding = { radius: 0.15 };
const r20: CornerRounding = { radius: 0.2 };
const r30: CornerRounding = { radius: 0.3 };
const r50: CornerRounding = { radius: 0.5 };
const r100: CornerRounding = { radius: 1 };

/** The 35 shapes, as in `MaterialShapes.kt`. */
const SHAPE_BUILDERS: Record<string, () => RoundedPolygon> = {
  circle: () => circle(10),
  square: () => rectangle(1, 1, r30),
  slanted: () => customPoly([pt(0.926, 0.97, 0.189, 0.811), pt(-0.021, 0.967, 0.187, 0.057)], 2),
  arch: () => rotatePoly(regularPolygon(4, 1, UNROUNDED, [r100, r100, r20, r20]), -135),
  fan: () => customPoly([pt(1.004, 1.0, 0.148, 0.417), pt(0.0, 1.0, 0.151), pt(0.0, -0.003, 0.148), pt(0.978, 0.02, 0.803)], 1),
  arrow: () => customPoly([pt(0.5, 0.892, 0.313), pt(-0.216, 1.05, 0.207), pt(0.499, -0.16, 0.215, 1.0), pt(1.225, 1.06, 0.211)], 1),
  semicircle: () => rectangle(1.6, 1, UNROUNDED, [r20, r20, r100, r100]),
  oval: () => rotatePoly(scalePoly(circle(), 1, 0.64), -45),
  pill: () => customPoly([pt(0.961, 0.039, 0.426), pt(1.001, 0.428), pt(1.0, 0.609, 1.0)], 2, true),
  triangle: () => rotatePoly(regularPolygon(3, 1, r20), -90),
  diamond: () => customPoly([pt(0.5, 1.096, 0.151, 0.524), pt(0.04, 0.5, 0.159)], 2),
  clamshell: () => customPoly([pt(0.171, 0.841, 0.159), pt(-0.02, 0.5, 0.14), pt(0.17, 0.159, 0.159)], 2),
  pentagon: () => customPoly([pt(0.5, -0.009, 0.172), pt(1.03, 0.365, 0.164), pt(0.828, 0.97, 0.169)], 1, true),
  gem: () => customPoly([pt(0.499, 1.023, 0.241, 0.778), pt(-0.005, 0.792, 0.208), pt(0.073, 0.258, 0.228), pt(0.433, 0.0, 0.491)], 1, true),
  sunny: () => star(8, 1, 0.8, r15),
  'very-sunny': () => customPoly([pt(0.5, 1.08, 0.085), pt(0.358, 0.843, 0.085)], 8),
  'cookie-4': () => customPoly([pt(1.237, 1.236, 0.258), pt(0.5, 0.918, 0.233)], 4),
  'cookie-6': () => customPoly([pt(0.723, 0.884, 0.394), pt(0.5, 1.099, 0.398)], 6),
  'cookie-7': () => rotatePoly(star(7, 1, 0.75, r50), -90),
  'cookie-9': () => rotatePoly(star(9, 1, 0.8, r50), -90),
  'cookie-12': () => rotatePoly(star(12, 1, 0.8, r50), -90),
  ghostish: () => customPoly([pt(0.5, 0, 1.0), pt(1, 0, 1.0), pt(1, 1.14, 0.254, 0.106), pt(0.575, 0.906, 0.253)], 1, true),
  'clover-4': () => customPoly([pt(0.5, 0.074), pt(0.725, -0.099, 0.476)], 4, true),
  'clover-8': () => customPoly([pt(0.5, 0.036), pt(0.758, -0.101, 0.209)], 8),
  burst: () => customPoly([pt(0.5, -0.006, 0.006), pt(0.592, 0.158, 0.006)], 12),
  'soft-burst': () => customPoly([pt(0.193, 0.277, 0.053), pt(0.176, 0.055, 0.053)], 10),
  boom: () => customPoly([pt(0.457, 0.296, 0.007), pt(0.5, -0.051, 0.007)], 15),
  'soft-boom': () => customPoly([pt(0.733, 0.454), pt(0.839, 0.437, 0.532), pt(0.949, 0.449, 0.439, 1.0), pt(0.998, 0.478, 0.174)], 16, true),
  flower: () => customPoly([pt(0.37, 0.187), pt(0.416, 0.049, 0.381), pt(0.479, 0.001, 0.095)], 8, true),
  puffy: () =>
    scalePoly(
      customPoly(
        [
          pt(0.5, 0.053), pt(0.545, -0.04, 0.405), pt(0.67, -0.035, 0.426), pt(0.717, 0.066, 0.574),
          pt(0.722, 0.128), pt(0.777, 0.002, 0.36), pt(0.914, 0.149, 0.66), pt(0.926, 0.289, 0.66),
          pt(0.881, 0.346), pt(0.94, 0.344, 0.126), pt(1.003, 0.437, 0.255),
        ],
        2,
        true,
      ),
      1,
      0.742,
    ),
  'puffy-diamond': () => customPoly([pt(0.87, 0.13, 0.146), pt(0.818, 0.357), pt(1.0, 0.332, 0.853)], 4, true),
  'pixel-circle': () =>
    customPoly(
      [
        pt(0.5, 0.0), pt(0.704, 0.0), pt(0.704, 0.065), pt(0.843, 0.065),
        pt(0.843, 0.148), pt(0.926, 0.148), pt(0.926, 0.296), pt(1.0, 0.296),
      ],
      2,
      true,
    ),
  'pixel-triangle': () =>
    customPoly(
      [
        pt(0.11, 0.5), pt(0.113, 0.0), pt(0.287, 0.0), pt(0.287, 0.087), pt(0.421, 0.087),
        pt(0.421, 0.17), pt(0.56, 0.17), pt(0.56, 0.265), pt(0.674, 0.265), pt(0.675, 0.344),
        pt(0.789, 0.344), pt(0.789, 0.439), pt(0.888, 0.439),
      ],
      1,
      true,
    ),
  bun: () => customPoly([pt(0.796, 0.5), pt(0.853, 0.518, 1), pt(0.992, 0.631, 1), pt(0.968, 1.0, 1)], 2, true),
  heart: () => customPoly([pt(0.5, 0.268, 0.016), pt(0.792, -0.066, 0.958), pt(1.064, 0.276, 1.0), pt(0.501, 0.946, 0.129)], 1, true),
};

const VERTEX_COUNT = 96;

function fmt(n: number, d = 2): string {
  const v = Number(n.toFixed(d));
  return Object.is(v, -0) ? '0' : String(v);
}

/** The outline as an SVG path, in a box of 100 × 100. */
function toSvgPath(poly: RoundedPolygon): string {
  if (poly.cubics.length === 0) return '';
  const f = poly.cubics[0]!;
  const parts = [`M${fmt(f[0] * 100)} ${fmt(f[1] * 100)}`];
  for (const c of poly.cubics) {
    parts.push(
      `C${fmt(c[2] * 100)} ${fmt(c[3] * 100)},${fmt(c[4] * 100)} ${fmt(c[5] * 100)},${fmt(c[6] * 100)} ${fmt(c[7] * 100)}`,
    );
  }
  parts.push('Z');
  return parts.join('');
}

/** `N` points at the same distance along the outline, clockwise and from the same place in every shape. */
function sampleAlignedPolygon(poly: RoundedPolygon, count: number): Point[] {
  const dense: Point[] = [];
  const subPerCubic = 24;
  for (const c of poly.cubics) {
    for (let i = 0; i < subPerCubic; i++) {
      dense.push(pointOnCubic(c, i / subPerCubic));
    }
  }

  // Compute cumulative arc length
  const cumLen = new Float64Array(dense.length + 1);
  for (let i = 0; i < dense.length; i++) {
    const a = dense[i]!;
    const b = dense[(i + 1) % dense.length]!;
    cumLen[i + 1] = cumLen[i]! + Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  const totalLen = cumLen[dense.length]!;

  // Resample at equal arc-length intervals
  const sampled: Point[] = [];
  let cursor = 0;
  for (let k = 0; k < count; k++) {
    const target = (k / count) * totalLen;
    while (cursor < dense.length - 1 && cumLen[cursor + 1]! < target) cursor++;
    const segStart = cumLen[cursor]!;
    const segEnd = cumLen[cursor + 1]!;
    const frac = segEnd > segStart ? (target - segStart) / (segEnd - segStart) : 0;
    const a = dense[cursor]!;
    const b = dense[(cursor + 1) % dense.length]!;
    sampled.push([lerp(a[0], b[0], frac), lerp(a[1], b[1], frac)]);
  }

  // Enforce consistent clockwise winding in screen coordinates (y-down => positive shoelace area)
  let signedArea = 0;
  for (let i = 0; i < count; i++) {
    const a = sampled[i]!;
    const b = sampled[(i + 1) % count]!;
    signedArea += a[0] * b[1] - b[0] * a[1];
  }
  if (signedArea < 0) {
    sampled.reverse();
  }

  // Optimal circular phase alignment against reference unit circle starting at 12 o'clock (-pi/2)
  let bestShift = 0;
  let bestCost = Infinity;
  for (let shift = 0; shift < count; shift++) {
    let cost = 0;
    for (let i = 0; i < count; i++) {
      const p = sampled[(i + shift) % count]!;
      const angle = -Math.PI / 2 + (Math.PI * 2 * i) / count;
      const rx = 0.5 + 0.5 * Math.cos(angle);
      const ry = 0.5 + 0.5 * Math.sin(angle);
      const dx = p[0] - rx;
      const dy = p[1] - ry;
      cost += dx * dx + dy * dy;
    }
    if (cost < bestCost) {
      bestCost = cost;
      bestShift = shift;
    }
  }

  return sampled.map((_, i) => sampled[(i + bestShift) % count]!);
}

function toCssPolygon(points: readonly Point[], inset = 0): string {
  const scale = 1 - inset * 2;
  const coords = points.map(([x, y]) => {
    const px = Math.round((inset + x * scale) * 200) / 2;
    const py = Math.round((inset + y * scale) * 200) / 2;
    return `${fmt(px, 1)}% ${fmt(py, 1)}%`;
  });
  return `polygon(${coords.join(',')})`;
}

const names = Object.keys(SHAPE_BUILDERS);
const shapeEntries: Record<string, { path: string; polygon: string; points: [number, number][] }> = {};
const cssRules: string[] = [];

for (const name of names) {
  const poly = normalizePoly(SHAPE_BUILDERS[name]!());
  const path = toSvgPath(poly);
  const aligned = sampleAlignedPolygon(poly, VERTEX_COUNT);
  const cssPoly = toCssPolygon(aligned, 0);
  shapeEntries[name] = {
    path,
    polygon: cssPoly,
    points: aligned.map(([x, y]) => [Number(x.toFixed(4)), Number(y.toFixed(4))]),
  };
  cssRules.push(
    `  .mn-shape[data-mn-shape='${name}'] {\n    clip-path: ${cssPoly};\n  }`,
  );
}

/** The shapes of the loading indicator, in order. */
const LOADING_SEQUENCE = ['soft-burst', 'cookie-9', 'pentagon', 'pill', 'sunny', 'cookie-4', 'oval'] as const;

/**
 * Compose draws the seven at this part of their 38 px, so that the corners of the widest one, `cookie-4`, never leave
 * that circle while it turns.
 */
const LOADING_SCALE = 0.834;

const loadingShapes = LOADING_SEQUENCE.map((name) => toCssPolygon(shapeEntries[name]!.points, (1 - LOADING_SCALE) / 2));

/** As in Compose: determinate loading morphs from Circle (rotated 360/20 = 18 deg) to SoftBurst. */
const determinateStart = toCssPolygon(
  sampleAlignedPolygon(normalizePoly(rotatePoly(SHAPE_BUILDERS.circle!(), 18)), VERTEX_COUNT),
  (1 - LOADING_SCALE) / 2,
);

const loadingCss = `/* Written by scripts/generate-shapes.ts */
@layer mn.reset, mn.tokens, mn.base, mn.surfaces, mn.components, mn.variants, mn.utilities;

@layer mn.components {
  /* The shape of the loading indicator. A busy button shows it in the place of its icon */
  .mn-loading-indicator-shape,
  .mn-button[aria-busy='true']::before {
    flex-shrink: 0;
    aspect-ratio: 1;
    background-color: currentColor;
    clip-path: ${loadingShapes[0]};
    /* As in Compose: a shape every 650ms, and each change gives it a quarter turn over the one it already has */
    animation:
      mn-loading-spin 4666ms linear infinite,
      mn-loading-turn 2600ms var(--mn-motion-spatial-fast-easing) infinite,
      mn-loading-morph 4550ms var(--mn-motion-spatial-fast-easing) infinite;
  }

  /* Determinate mode: morphs from Circle to SoftBurst while rotating -180deg, driven by --_value (0..1) */
  .mn-loading-indicator[data-mn-value] > .mn-loading-indicator-shape {
    rotate: calc(-180deg * clamp(0, var(--_value, 0), 1));
    animation: mn-loading-determinate 1s linear calc(-0.9999s * clamp(0, var(--_value, 0), 1)) paused both;
  }

  .mn-button[aria-busy='true']::before {
    content: '';
    inline-size: var(--_icon);
  }

  .mn-button[aria-busy='true'] > svg:first-child {
    display: none;
  }

  @keyframes mn-loading-spin {
    to {
      rotate: 360deg;
    }
  }

  @keyframes mn-loading-turn {
    25% {
      transform: rotate(90deg);
    }
    50% {
      transform: rotate(180deg);
    }
    75% {
      transform: rotate(270deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes mn-loading-morph {
${loadingShapes.map((shape, i) => `    ${i === 0 ? '0%, 100%' : `${((i / loadingShapes.length) * 100).toFixed(2)}%`} { clip-path: ${shape}; }`).join('\n')}
  }

  @keyframes mn-loading-determinate {
    from {
      clip-path: ${determinateStart};
    }
    to {
      clip-path: ${loadingShapes[0]};
    }
  }

  @keyframes mn-loading-fade {
    50% {
      opacity: 0.5;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    /* Nothing moves. It fades in and out, so that it does not look stuck */
    .mn-loading-indicator-shape,
    .mn-button[aria-busy='true']::before {
      animation: mn-loading-fade 2s ease-in-out infinite;
    }
    /* A determinate indicator still shows its morphed shape, without turning */
    .mn-loading-indicator[data-mn-value] > .mn-loading-indicator-shape {
      rotate: 0deg;
      animation: mn-loading-determinate 1s linear calc(-0.9999s * clamp(0, var(--_value, 0), 1)) paused both;
    }
  }

  @media (forced-colors: active) {
    .mn-loading-indicator-shape,
    .mn-button[aria-busy='true']::before {
      forced-color-adjust: none;
      background-color: CanvasText;
    }
  }
}
`;

const tsOut = `// Written by scripts/generate-shapes.ts, from the geometry of MaterialShapes of AndroidX Compose (Apache-2.0)

export const M3E_SHAPE_NAMES = ${JSON.stringify(names)} as const;

export type M3EShapeName = (typeof M3E_SHAPE_NAMES)[number];

export interface M3EShapeData {
  /** Its outline as an SVG path, in a box of 100 × 100. */
  readonly path: string;
  /** The same as a polygon for clip-path, which can change into the one of any other shape. */
  readonly polygon: string;
}

export const M3E_SHAPES: Record<M3EShapeName, M3EShapeData> = {
${names
  .map(
    (name) =>
      `  ${JSON.stringify(name)}: {\n    path: ${JSON.stringify(shapeEntries[name]!.path)},\n    polygon: ${JSON.stringify(shapeEntries[name]!.polygon)},\n  },`,
  )
  .join('\n')}
} as const;

/** The points of each polygon, from 0 to 1. */
export const M3E_SHAPE_POINTS: Record<M3EShapeName, readonly (readonly [number, number])[]> = {
${names.map((name) => `  ${JSON.stringify(name)}: ${JSON.stringify(shapeEntries[name]!.points)},`).join('\n')}
} as const;
`;

const cssOut = `/* Written by scripts/generate-shapes.ts */
@layer mn.reset, mn.tokens, mn.base, mn.surfaces, mn.components, mn.variants, mn.utilities;

@layer mn.components {
  .mn-shape {
    --_size: var(--mn-shape-size, 3rem);
    --_bg: var(--mn-color-primary-container);
    --_fg: var(--mn-color-on-primary-container);
    display: inline-grid;
    place-items: center;
    inline-size: var(--_size);
    block-size: var(--_size);
    aspect-ratio: 1;
    overflow: hidden;
    background-color: var(--_bg);
    color: var(--_fg);
    transition:
      clip-path var(--mn-motion-spatial-default),
      background-color var(--mn-motion-effects-default),
      transform var(--mn-motion-spatial-fast);
  }

  .mn-shape > img,
  .mn-shape > video,
  .mn-shape > picture {
    inline-size: 100%;
    block-size: 100%;
    object-fit: cover;
    display: block;
  }

  /* What is inside turns the other way, and so it stays upright */
  .mn-shape-spin {
    animation: mn-shape-rotate 9s linear infinite;
  }

  .mn-shape-spin > * {
    animation: mn-shape-rotate 9s linear infinite reverse;
  }

  @keyframes mn-shape-rotate {
    to {
      rotate: 360deg;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .mn-shape-spin,
    .mn-shape-spin > * {
      animation: none;
    }
  }

${cssRules.join('\n\n')}
}
`;

const tsPath = resolve(import.meta.dir, '../packages/core/src/shapes/generated.ts');
const cssPath = resolve(import.meta.dir, '../packages/core/src/styles/generated/shapes.css');
const loadingPath = resolve(import.meta.dir, '../packages/core/src/styles/generated/loading.css');

await mkdir(dirname(tsPath), { recursive: true });
await mkdir(dirname(cssPath), { recursive: true });
await writeFile(tsPath, tsOut, 'utf8');
await writeFile(cssPath, cssOut, 'utf8');
await writeFile(loadingPath, loadingCss, 'utf8');

console.log(`Generated ${names.length} M3 Expressive shapes -> ${tsPath} & ${cssPath}`);
