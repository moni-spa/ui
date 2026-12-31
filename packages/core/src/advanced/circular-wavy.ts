/** The wavy ring. Its line is built with tangent curves, so that it never folds on itself. */
import { clamp } from './math.ts';
import { cubicEasing } from './wave.ts';

interface Vec2 {
  x: number;
  y: number;
}

type CubicPts = readonly [Vec2, Vec2, Vec2, Vec2];

export interface CircularWavyGeometry {
  readonly waves: number;
  readonly circle: readonly CubicPts[];
  readonly star: readonly CubicPts[];
  readonly maxDeformation: number;
  readonly minRadius: number;
}

const circularCache = new Map<number, CircularWavyGeometry>();

function arcCubic(cx: number, cy: number, r: number, startAngle: number, sweep: number): CubicPts {
  const endAngle = startAngle + sweep;
  const h = (4 / 3) * Math.tan(sweep / 4) * r;
  const ax = cx + Math.cos(startAngle) * r;
  const ay = cy + Math.sin(startAngle) * r;
  const bx = cx + Math.cos(endAngle) * r;
  const by = cy + Math.sin(endAngle) * r;
  return [
    { x: ax, y: ay },
    { x: ax - Math.sin(startAngle) * h, y: ay + Math.cos(startAngle) * h },
    { x: bx + Math.sin(endAngle) * h, y: by - Math.cos(endAngle) * h },
    { x: bx, y: by },
  ];
}

function lineCubic(a: Vec2, b: Vec2): CubicPts {
  return [
    a,
    { x: a.x + (b.x - a.x) / 3, y: a.y + (b.y - a.y) / 3 },
    { x: a.x + ((b.x - a.x) * 2) / 3, y: a.y + ((b.y - a.y) * 2) / 3 },
    b,
  ];
}

const cross2 = (a: Vec2, b: Vec2) => a.x * b.y - a.y * b.x;

/**
 * Builds matched unit-circle & unit-rounded-star cubic sequences with exact algebraic
 * anti-folding extrapolation bound (`maxDeformation`). Cached per lobe count.
 */
export function createCircularWavyGeometry(waves: number): CircularWavyGeometry {
  const n = clamp(Math.round(waves), 5, 256);
  const cached = circularCache.get(n);
  if (cached) return cached;

  const totalVerts = 2 * n;
  const verts: Vec2[] = [];
  for (let i = 0; i < totalVerts; i++) {
    const theta = -Math.PI / 2 + (i * Math.PI) / n;
    const rad = i % 2 === 0 ? 1 : 0.75;
    verts.push({ x: Math.cos(theta) * rad, y: Math.sin(theta) * rad });
  }

  const uVecs: Vec2[] = [];
  const vVecs: Vec2[] = [];
  const edgeLens: number[] = [];
  const halfAngles: number[] = [];
  const cuts: number[] = [];

  for (let i = 0; i < totalVerts; i++) {
    const prev = verts[(i + totalVerts - 1) % totalVerts]!;
    const curr = verts[i]!;
    const next = verts[(i + 1) % totalVerts]!;
    const ux = prev.x - curr.x, uy = prev.y - curr.y;
    const vx = next.x - curr.x, vy = next.y - curr.y;
    const uLen = Math.hypot(ux, uy) || 1;
    const vLen = Math.hypot(vx, vy) || 1;
    const u = { x: ux / uLen, y: uy / uLen };
    const v = { x: vx / vLen, y: vy / vLen };
    uVecs.push(u);
    vVecs.push(v);
    edgeLens.push(vLen);
    const ha = 0.5 * Math.acos(clamp(u.x * v.x + u.y * v.y, -1, 1));
    halfAngles.push(ha);
    cuts.push((i % 2 === 0 ? 0.35 : 0.5) / Math.tan(ha));
  }

  let fit = 1;
  for (let i = 0; i < totalVerts; i++) {
    const sum = cuts[i]! + cuts[(i + 1) % totalVerts]!;
    if (sum > 0) fit = Math.min(fit, edgeLens[i]! / sum);
  }
  for (let i = 0; i < totalVerts; i++) cuts[i] = cuts[i]! * fit;

  const extras = cuts.map((c, i) => (i % 2 === 0 ? 0.4 * c : 0));
  let smoothFit = 1;
  for (let i = 0; i < totalVerts; i++) {
    const eSum = extras[i]! + extras[(i + 1) % totalVerts]!;
    if (eSum > 0) {
      const rem = Math.max(0, edgeLens[i]! - cuts[i]! - cuts[(i + 1) % totalVerts]!);
      smoothFit = Math.min(smoothFit, rem / eSum);
    }
  }
  for (let i = 0; i < totalVerts; i++) extras[i] = extras[i]! * smoothFit;

  const curves: CubicPts[] = [];
  let firstPeak = 0;

  for (let i = 0; i < totalVerts; i++) {
    const V = verts[i]!;
    const u = uVecs[i]!;
    const v = vVecs[i]!;
    const ha = halfAngles[i]!;
    const cut = cuts[i]!;
    const extra = extras[i]!;
    const rf = cut * Math.tan(ha);
    const denom = 1 + (u.x * v.x + u.y * v.y);
    const C = { x: V.x + (u.x + v.x) * (cut / denom), y: V.y + (u.y + v.y) * (cut / denom) };
    const S = { x: V.x + u.x * cut, y: V.y + u.y * cut };
    const startAngle = Math.atan2(S.y - C.y, S.x - C.x);
    const dir = Math.sign(v.x * u.y - v.y * u.x) || 1;
    const turn = dir * (Math.PI - 2 * ha);
    const inset = (turn * extra) / (2 * (cut + extra));
    const arcSweep = turn - 2 * inset;
    const segs = 2 * Math.max(1, Math.ceil(Math.abs(arcSweep) / (Math.PI / 2)));

    const entry = { x: V.x + u.x * (cut + extra), y: V.y + u.y * (cut + extra) };
    const exit = { x: V.x + v.x * (cut + extra), y: V.y + v.y * (cut + extra) };

    if (curves.length > 0) {
      const prevEnd = curves[curves.length - 1]![3];
      if (Math.hypot(entry.x - prevEnd.x, entry.y - prevEnd.y) > 1e-9) {
        curves.push(lineCubic(prevEnd, entry));
      }
    }

    const rounded: CubicPts[] = [];
    for (let s = 0; s < segs; s++) {
      const a0 = startAngle + inset + (arcSweep * s) / segs;
      rounded.push(arcCubic(C.x, C.y, rf, a0, arcSweep / segs));
    }

    if (extra > 1e-9) {
      const end = rounded[0]![0];
      const h1 = Math.hypot(end.x - entry.x, end.y - entry.y) / 3;
      const aIn = startAngle + inset;
      curves.push([
        entry,
        { x: entry.x - u.x * h1, y: entry.y - u.y * h1 },
        { x: end.x + dir * Math.sin(aIn) * h1, y: end.y - dir * Math.cos(aIn) * h1 },
        end,
      ]);
    }

    if (i === 0) firstPeak = curves.length + segs / 2;
    curves.push(...rounded);

    if (extra > 1e-9) {
      const st = rounded[rounded.length - 1]![3];
      const h2 = Math.hypot(exit.x - st.x, exit.y - st.y) / 3;
      const aOut = startAngle + turn - inset;
      curves.push([
        st,
        { x: st.x - dir * Math.sin(aOut) * h2, y: st.y + dir * Math.cos(aOut) * h2 },
        { x: exit.x - v.x * h2, y: exit.y - v.y * h2 },
        exit,
      ]);
    }
  }

  // Closing bridge
  if (curves.length > 1) {
    const lastEnd = curves[curves.length - 1]![3];
    const firstStart = curves[0]![0];
    if (Math.hypot(firstStart.x - lastEnd.x, firstStart.y - lastEnd.y) > 1e-9) {
      curves.push(lineCubic(lastEnd, firstStart));
    }
  }

  // Rotate so index 0 is 12 o'clock apex and normalize outerRadius = 1
  const ordered = [...curves.slice(firstPeak), ...curves.slice(0, firstPeak)];
  const outerR = Math.hypot(ordered[0]![0].x, ordered[0]![0].y) || 1;
  const star: CubicPts[] = ordered.map((c) => [
    { x: c[0].x / outerR, y: c[0].y / outerR },
    { x: c[1].x / outerR, y: c[1].y / outerR },
    { x: c[2].x / outerR, y: c[2].y / outerR },
    { x: c[3].x / outerR, y: c[3].y / outerR },
  ]);

  // Matched unit-circle cubics
  const circle: CubicPts[] = star.map((c) => {
    const a0 = Math.atan2(c[0].y, c[0].x);
    const a1 = Math.atan2(c[3].y, c[3].x);
    const sweep = (a1 - a0 + Math.PI * 2) % (Math.PI * 2);
    return arcCubic(0, 0, 1, a0, sweep);
  });

  // Algebraic anti-folding cap (no winding reversal on control polygon edges)
  let minR = 1;
  for (const c of star) {
    minR = Math.min(minR, Math.hypot(c[0].x, c[0].y), Math.hypot(c[3].x, c[3].y));
  }
  let maxDeformation = minR < 1 ? 1 / (1 - minR) : 1;

  for (let i = 0; i < star.length; i++) {
    const C = circle[i]!;
    const S = star[i]!;
    for (let j = 0; j < 3; j++) {
      const p = C[j]!;
      const q = C[j + 1]!;
      const dp = { x: S[j]!.x - p.x, y: S[j]!.y - p.y };
      const dq = { x: S[j + 1]!.x - q.x, y: S[j + 1]!.y - q.y };
      const a = cross2(dp, dq);
      const b = cross2(dp, q) + cross2(p, dq);
      const c = cross2(p, q);
      if (Math.abs(a) < 1e-12) {
        if (b < 0) {
          const r = -c / b;
          if (r > 1) maxDeformation = Math.min(maxDeformation, r);
        }
      } else {
        const disc = b * b - 4 * a * c;
        if (disc >= 0) {
          const sq = Math.sqrt(disc);
          for (const root of [(-b - sq) / (2 * a), (-b + sq) / (2 * a)]) {
            if (root > 1) maxDeformation = Math.min(maxDeformation, root);
          }
        }
      }
    }
  }

  const geo: CircularWavyGeometry = { waves: n, circle, star, maxDeformation, minRadius: minR };
  circularCache.set(n, geo);
  return geo;
}

/** Morphs the matched circular wavy geometry at amplitude `amp` (default `1.6px`) into an SVG path. */
export function circularWavyPath(
  diameter: number,
  strokeWidth: number,
  amplitude: number,
  waves: number,
): string {
  const geo = createCircularWavyGeometry(waves);
  const r = Math.max(0, (diameter - strokeWidth) / 2);
  const cx = diameter / 2;
  const cy = diameter / 2;
  const f = clamp(amplitude / 1.6, 0, geo.maxDeformation);

  const pt = (c: Vec2, s: Vec2) =>
    `${(cx + (c.x + (s.x - c.x) * f) * r).toFixed(2)} ${(cy + (c.y + (s.y - c.y) * f) * r).toFixed(2)}`;

  const parts = [`M${pt(geo.circle[0]![0], geo.star[0]![0])}`];
  for (let i = 0; i < geo.star.length; i++) {
    const C = geo.circle[i]!;
    const S = geo.star[i]!;
    parts.push(`C${pt(C[1], S[1])},${pt(C[2], S[2])},${pt(C[3], S[3])}`);
  }
  parts.push('Z');
  return parts.join('');
}

/** Computes exact 6s indeterminate circular wavy sweep & 1440deg quarter-turn burst rotation. */
export function circularWavyMotion(elapsedSec: number, waveCount: number) {
  const cycle = ((elapsedSec % 6) + 6) % 6;
  const minSweep = 36;
  const maxSweep = 313.2;
  const sweep =
    cycle < 3
      ? minSweep + (maxSweep - minSweep) * (cycle / 3)
      : maxSweep - (maxSweep - minSweep) * cubicEasing((cycle - 3) / 3, 0.2, 0, 0, 1);

  const quarter = Math.floor(cycle / 1.5);
  const qProg = Math.min((cycle % 1.5) / 0.3, 1);
  const rotation = (cycle / 6) * 1080 + (quarter + qProg) * 90;
  const waveOffset = (((elapsedSec / waveCount) % 1) + 1) % 1;
  const progress = sweep / 3.6;

  return {
    sweep,
    rotation,
    waveRotation: -waveOffset * 360,
    dashOffset: -waveOffset * 100,
    dashArray: `${progress.toFixed(2)} ${(100 - progress).toFixed(2)}`,
  };
}
