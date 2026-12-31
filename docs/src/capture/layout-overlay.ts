/**
 * Screen-space layout overlays for the capture stage (`variant=xray | reglas`).
 *
 * Everything here is drawn in stage pixels (1920×1080) above `#cap-camera` using the camera
 * transform (tx, ty, scale) to project element-local coordinates, so line widths, fonts and HUD
 * stay crisp and readable at every zoom level (`normal`, `cerca`, `muy-cerca`).
 *
 * - `xray`   : minimal X-ray — only element/sub-element outlines, center axes and content bbox.
 *              NO HUD, NO text, NO labels/chips (keeps the component pixels unobstructed for AI review).
 * - `reglas` : px rulers anchored to the element origin, guides to rulers, content margins and gaps + HUD.
 */

import {
  ZOOM_LEVELS,
  type BoxKind,
  type CaptureGeometry,
  type LayoutBoxModel,
  type LayoutModel,
  type Specimen,
} from './types.ts';

export type OverlayVariant = 'xray' | 'reglas';

const W = 1920;
const H = 1080;
/** Ruler band thickness on the top and left edges. */
const RULER = 26;
/** Safe label area (inside the rulers). */
const SAFE = 30;
const MAX_GAPS = 8;

export const OVERLAY_COLORS: Record<BoxKind, string> = {
  root: '#FF3D9A',
  icon: '#FFB020',
  control: '#38BDF8',
  text: '#4ADE80',
  box: '#C084FC',
};
const AXIS_COLOR = '#FFE600';
const GOOD_COLOR = '#22C55E';
const WARN_COLOR = '#FFB020';
const MEASURE_COLOR = '#F8FAFC';
const PANEL_BG = 'rgba(11,13,18,0.92)';
const MONO = "ui-monospace, 'Cascadia Mono', 'SFMono-Regular', Consolas, monospace";
const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";

const KIND_LABEL: Record<BoxKind, string> = {
  root: 'raíz',
  icon: 'icono',
  control: 'control',
  text: 'texto',
  box: 'caja',
};

const esc = (value: string): string =>
  value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);

/** Compact px formatting (1 decimal max, no trailing `.0`, `-0` → `0`). */
export function fmtPx(n: number): string {
  const r = Math.round(n * 10) / 10;
  if (Math.abs(r) < 0.05) return '0';
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

export function fmtSigned(n: number): string {
  const r = Math.round(n * 10) / 10;
  if (Math.abs(r) < 0.05) return '0';
  return `${r > 0 ? '+' : '-'}${fmtPx(Math.abs(r))}`;
}

export function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, Math.max(1, max - 1))}…` : value;
}

/** Adaptive 1-2-5 ruler steps in element px so major labels are at least ~40 screen px apart. */
export function rulerSteps(scale: number): { major: number; minor: number } {
  const majors = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000];
  let major = majors[majors.length - 1]!;
  for (const m of majors) {
    if (m * scale >= 40) {
      major = m;
      break;
    }
  }
  if (major < 1) major = 1;
  let minor = 0;
  if ((major / 5) * scale >= 5) minor = major / 5;
  else if ((major / 2) * scale >= 5) minor = major / 2;
  if (!(minor > 0)) minor = major;
  return { major, minor };
}

const coord = (n: number): string => String(Math.round(n * 100) / 100);

interface RectS {
  x: number;
  y: number;
  w: number;
  h: number;
}

class SvgBuilder {
  readonly parts: string[] = [];

  add(markup: string): void {
    this.parts.push(markup);
  }

  rawLine(x1: number, y1: number, x2: number, y2: number, color: string, width: number, opacity = 1): void {
    const op = opacity < 1 ? ` stroke-opacity="${coord(opacity)}"` : '';
    this.parts.push(
      `<line x1="${coord(x1)}" y1="${coord(y1)}" x2="${coord(x2)}" y2="${coord(y2)}" stroke="${color}" stroke-width="${coord(width)}" stroke-linecap="butt"${op}/>`,
    );
  }

  line(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    width: number,
    opts: { dash?: string; casing?: number; opacity?: number } = {},
  ): void {
    const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : '';
    const op = opts.opacity !== undefined && opts.opacity < 1 ? ` stroke-opacity="${coord(opts.opacity)}"` : '';
    const casing = opts.casing ?? 0;
    if (casing > 0) {
      this.parts.push(
        `<line x1="${coord(x1)}" y1="${coord(y1)}" x2="${coord(x2)}" y2="${coord(y2)}" stroke="rgba(5,7,10,0.74)" stroke-width="${coord(width + casing)}" stroke-linecap="round"${dash}/>`,
      );
    }
    this.parts.push(
      `<line x1="${coord(x1)}" y1="${coord(y1)}" x2="${coord(x2)}" y2="${coord(y2)}" stroke="${color}" stroke-width="${coord(width)}" stroke-linecap="round"${dash}${op}/>`,
    );
  }

  rect(
    x: number,
    y: number,
    w: number,
    h: number,
    opts: {
      fill?: string;
      fillOpacity?: number;
      stroke?: string;
      strokeWidth?: number;
      dash?: string;
      casing?: number;
      rx?: number;
      strokeOpacity?: number;
    } = {},
  ): void {
    if (w <= 0 || h <= 0) return;
    const rx = opts.rx ? ` rx="${coord(opts.rx)}"` : '';
    if (opts.fill) {
      this.parts.push(
        `<rect x="${coord(x)}" y="${coord(y)}" width="${coord(w)}" height="${coord(h)}" fill="${opts.fill}" fill-opacity="${coord(opts.fillOpacity ?? 1)}"${rx}/>`,
      );
    }
    const stroke = opts.stroke;
    const sw = opts.strokeWidth ?? 1;
    if (!stroke) return;
    const dash = opts.dash ? ` stroke-dasharray="${opts.dash}"` : '';
    const casing = opts.casing ?? 0;
    if (casing > 0) {
      this.parts.push(
        `<rect x="${coord(x)}" y="${coord(y)}" width="${coord(w)}" height="${coord(h)}" fill="none" stroke="rgba(5,7,10,0.74)" stroke-width="${coord(sw + casing)}"${dash}${rx}/>`,
      );
    }
    const so = opts.strokeOpacity !== undefined && opts.strokeOpacity < 1 ? ` stroke-opacity="${coord(opts.strokeOpacity)}"` : '';
    this.parts.push(
      `<rect x="${coord(x)}" y="${coord(y)}" width="${coord(w)}" height="${coord(h)}" fill="none" stroke="${stroke}" stroke-width="${coord(sw)}"${dash}${so}${rx}/>`,
    );
  }

  circle(cx: number, cy: number, r: number, opts: { fill?: string; stroke?: string; strokeWidth?: number; casing?: number } = {}): void {
    if (opts.fill) this.parts.push(`<circle cx="${coord(cx)}" cy="${coord(cy)}" r="${coord(r)}" fill="${opts.fill}"/>`);
    const sw = opts.strokeWidth ?? 1.5;
    if (opts.stroke) {
      const casing = opts.casing ?? 0;
      if (casing > 0) {
        this.parts.push(
          `<circle cx="${coord(cx)}" cy="${coord(cy)}" r="${coord(r)}" fill="none" stroke="rgba(5,7,10,0.74)" stroke-width="${coord(sw + casing)}"/>`,
        );
      }
      this.parts.push(
        `<circle cx="${coord(cx)}" cy="${coord(cy)}" r="${coord(r)}" fill="none" stroke="${opts.stroke}" stroke-width="${coord(sw)}"/>`,
      );
    }
  }

  text(
    x: number,
    y: number,
    value: string,
    opts: {
      anchor?: 'start' | 'middle' | 'end';
      fill?: string;
      size?: number;
      weight?: number;
      transform?: string;
      halo?: boolean;
    } = {},
  ): void {
    const anchor = opts.anchor ?? 'start';
    const fill = opts.fill ?? '#EDEFF4';
    const size = opts.size ?? 9.5;
    const weight = opts.weight ?? 600;
    const transform = opts.transform ? ` transform="${opts.transform}"` : '';
    const halo = opts.halo ? ' stroke="rgba(5,7,10,0.85)" stroke-width="2.4" paint-order="stroke"' : '';
    this.parts.push(
      `<text x="${coord(x)}" y="${coord(y)}" text-anchor="${anchor}" font-family="${MONO}" font-size="${coord(size)}" font-weight="${weight}" fill="${fill}"${halo}${transform}>${esc(value)}</text>`,
    );
  }

  toString(): string {
    return this.parts.join('');
  }
}

function drawBrackets(g: SvgBuilder, r: RectS, color: string, len: number): void {
  const corners: Array<[number, number, number, number]> = [
    [r.x, r.y, -1, -1],
    [r.x + r.w, r.y, 1, -1],
    [r.x, r.y + r.h, -1, 1],
    [r.x + r.w, r.y + r.h, 1, 1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    g.line(cx, cy, cx + dx * len, cy, color, 2.4, { casing: 2 });
    g.line(cx, cy, cx, cy + dy * len, color, 2.4, { casing: 2 });
  }
}

function sameRect(a: RectS, b: RectS, eps = 1.5): boolean {
  return Math.abs(a.x - b.x) <= eps && Math.abs(a.y - b.y) <= eps && Math.abs(a.w - b.w) <= eps && Math.abs(a.h - b.h) <= eps;
}

interface ChipSpec {
  html: string;
  color: string;
  anchor: RectS;
  cls?: string;
  /** Prefer placing below/above when the anchor is a point. */
  point?: boolean;
  /** If true, skip the chip when the anchor midpoint is far outside the viewport. */
  strict?: boolean;
}

interface PlacedRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function overlapArea(a: PlacedRect, b: PlacedRect): number {
  const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return ox > 0 && oy > 0 ? ox * oy : 0;
}

function placeChip(spec: ChipSpec, cw: number, ch: number, placed: PlacedRect[]): { x: number; y: number } {
  const a = spec.anchor;
  const gap = 3;
  const raw: Array<[number, number]> = spec.point
    ? [
        [a.x - cw / 2, a.y - ch - 4],
        [a.x - cw / 2, a.y + 4],
        [a.x + 6, a.y - ch / 2],
        [a.x - cw - 6, a.y - ch / 2],
      ]
    : [
        [a.x, a.y - ch - gap],
        [a.x + a.w - cw, a.y - ch - gap],
        [a.x + a.w + 4, a.y],
        [a.x - cw - 4, a.y],
        [a.x, a.y + a.h + gap],
        [a.x + a.w - cw, a.y + a.h + gap],
        [a.x + 3, a.y + 3],
        [a.x + a.w - cw - 3, a.y + a.h - ch - 3],
      ];
  const maxX = W - SAFE;
  const maxY = H - SAFE;
  const candidates: Array<{ x: number; y: number }> = [];
  for (const [rx, ry] of raw) {
    const x = Math.min(Math.max(SAFE, rx), maxX - cw);
    const y = Math.min(Math.max(SAFE, ry), maxY - ch);
    if (!candidates.some((c) => Math.abs(c.x - x) < 0.5 && Math.abs(c.y - y) < 0.5)) candidates.push({ x, y });
  }
  let best = candidates[0]!;
  let bestScore = Number.POSITIVE_INFINITY;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i]!;
    const rect = { x: c.x - 2, y: c.y - 2, w: cw + 4, h: ch + 4 };
    let score = 0;
    for (const p of placed) score += overlapArea(rect, p);
    // Prefer earlier candidates when free; penalise covering the anchor itself for point labels.
    score += i * 0.01;
    if (score < bestScore) {
      bestScore = score;
      best = c;
      if (score === 0) break;
    }
  }
  return best;
}

function displayName(b: LayoutBoxModel): string {
  if (b.index === 0) return 'elemento';
  const base = b.name;
  if (!b.text) return base;
  return `${base} “${truncate(b.text, 14)}”`;
}

function hudRowHtml(b: LayoutBoxModel, variant: OverlayVariant, tol: number): string {
  const color = OVERLAY_COLORS[b.kind];
  const textPart = b.text ? ` <span class="tx">“${esc(truncate(b.text, 16))}”</span>` : '';
  const nameCell = `<span class="sw" style="background:${color}"></span><span class="nm">${esc(b.name)}</span>${textPart}`;
  if (variant === 'xray') {
    const ax = Math.abs(b.dx) <= tol;
    const ay = Math.abs(b.dy) <= tol;
    return `<div class="cap-lay-row">
      <span class="idx" style="color:${color}">#${b.number}</span>
      <span class="nmcell" title="${esc(b.tag)}${b.cls ? `.${esc(b.cls)}` : ''}">${nameCell}</span>
      <span class="sz">${fmtPx(b.w)}×${fmtPx(b.h)}</span>
      <span class="delta">Δx <b class="${ax ? 'ok' : ''}">${fmtSigned(b.dx)}${ax ? ' ✓' : ''}</b>  Δy <b class="${ay ? 'ok' : ''}">${fmtSigned(b.dy)}${ay ? ' ✓' : ''}</b></span>
    </div>`;
  }
  return `<div class="cap-lay-row">
    <span class="idx" style="color:${color}">#${b.number}</span>
    <span class="nmcell" title="${esc(b.tag)}${b.cls ? `.${esc(b.cls)}` : ''}">${nameCell}</span>
    <span class="sz">${fmtPx(b.w)}×${fmtPx(b.h)}</span>
    <span class="pos">x <b>${fmtPx(b.x)}</b>  y <b>${fmtPx(b.y)}</b></span>
  </div>`;
}

function buildHudHtml(model: LayoutModel, geometry: CaptureGeometry, variant: OverlayVariant, spec: Specimen, twoCol: boolean): string {
  const root = model.root;
  const content = model.content;
  const tol = model.tolerancePx;
  const zoomDef = ZOOM_LEVELS.find((z) => z.id === geometry.zoom);
  const annotated = model.annotated;
  const subAnnotated = annotated.filter((b) => b.index > 0);
  const totalSub = model.boxes.length - 1;
  const variantLabel = variant === 'xray' ? 'X-RAY' : 'REGLAS';

  const contentCentered = content.centered;
  const contentLine =
    content.count === 0
      ? `<div class="cap-lay-sum"><span class="k">contenido</span> <span class="muted">sin sub-cajas en flujo</span></div>`
      : `<div class="cap-lay-sum"><span class="k">contenido</span> <b>${fmtPx(content.w)} × ${fmtPx(content.h)} px</b> @ (${fmtPx(content.x)}, ${fmtPx(content.y)}) <span class="${contentCentered ? 'ok' : 'warn'}">Δ (${fmtSigned(content.dx)}, ${fmtSigned(content.dy)})${contentCentered ? ' ✓ centrado' : ''}</span></div>`;

  const marginL = content.count > 0 ? content.x : 0;
  const marginT = content.count > 0 ? content.y : 0;
  const marginR = content.count > 0 ? root.w - (content.x + content.w) : 0;
  const marginB = content.count > 0 ? root.h - (content.y + content.h) : 0;
  const negMargin = [marginL, marginT, marginR, marginB].some((m) => m < -0.05);
  const marginsLine =
    content.count > 0
      ? `<div class="cap-lay-sum"><span class="k">márgenes</span> <span class="${negMargin ? 'warn' : ''}">L ${fmtPx(marginL)} · T ${fmtPx(marginT)} · R ${fmtPx(marginR)} · B ${fmtPx(marginB)} px</span></div>`
      : '';

  const header = `<div class="cap-lay-row cap-lay-headrow">
    <span>#</span><span>caja</span><span>tamaño</span><span>${variant === 'xray' ? 'Δ al centro (px)' : 'posición (px)'}</span>
  </div>`;
  const rows = subAnnotated.map((b) => hudRowHtml(b, variant, tol));
  let table: string;
  if (rows.length === 0) {
    table = `<div class="cap-lay-empty">Sin sub-cajas: el elemento es una sola caja.</div>`;
  } else if (twoCol && rows.length > 4) {
    const mid = Math.ceil(rows.length / 2);
    table = `<div class="cap-lay-table cap-lay-table-2">
      <div class="cap-lay-col">${header}${rows.slice(0, mid).join('')}</div>
      <div class="cap-lay-col">${header}${rows.slice(mid).join('')}</div>
    </div>`;
  } else {
    table = `<div class="cap-lay-table">${header}${rows.join('')}</div>`;
  }

  const swatches = (Object.keys(OVERLAY_COLORS) as BoxKind[])
    .map((kind) => `<span class="cap-lay-swatch"><i style="background:${OVERLAY_COLORS[kind]}"></i>${KIND_LABEL[kind]}</span>`)
    .join('');

  const footnote =
    totalSub > subAnnotated.length
      ? `<div class="cap-lay-note">Mostrando ${subAnnotated.length} de ${totalSub} cajas · el resto solo se dibuja como contorno.</div>`
      : '';

  return `<div class="cap-lay-hud-head">
      <span class="cap-lay-tag cap-lay-tag-${variant}">${variantLabel}</span>
      <strong class="cap-lay-id">${esc(spec.id)}</strong>
      <span class="cap-lay-zoom">${esc(zoomDef?.label ?? geometry.zoom)} · ${zoomDef?.factor ?? 1}× · escala ${geometry.scale.toFixed(2)}×</span>
    </div>
    <div class="cap-lay-summary">
      <div class="cap-lay-sum"><span class="k">#0 elemento</span> <b>${fmtPx(root.w)} × ${fmtPx(root.h)} px</b> <span class="sep">·</span> centro (${fmtPx(root.cx)}, ${fmtPx(root.cy)}) <span class="muted">· ${esc(root.tag)}</span></div>
      ${contentLine}
      ${variant === 'reglas' ? marginsLine : ''}
    </div>
    ${table}
    ${footnote}
    <div class="cap-lay-legend">
      <div class="cap-lay-swatches">${swatches}<span class="cap-lay-swatch"><i style="background:${MEASURE_COLOR}"></i>medida</span></div>
      <div class="cap-lay-note">Tolerancia ±${fmtPx(tol)} px · origen (0,0) = esquina sup. izq. del elemento · px CSS</div>
    </div>`;
}

function drawRulers(g: SvgBuilder, model: LayoutModel, geometry: CaptureGeometry, sx: (lx: number) => number, sy: (ly: number) => number): void {
  const root = model.root;
  const scale = geometry.scale;
  const { major, minor } = rulerSteps(scale);
  const stepK = Math.max(1, Math.round(major / minor));
  const { tx, ty } = geometry;
  const ox = model.origin.x;
  const oy = model.origin.y;

  // Bands
  g.rect(0, 0, W, RULER, { fill: 'rgba(11,13,18,0.94)' });
  g.rect(0, 0, RULER, H, { fill: 'rgba(11,13,18,0.94)' });
  g.rect(0, 0, RULER, RULER, { fill: '#090B0F' });
  g.rawLine(0, RULER, W, RULER, 'rgba(255,255,255,0.18)', 1);
  g.rawLine(RULER, 0, RULER, H, 'rgba(255,255,255,0.18)', 1);
  g.rawLine(0, RULER, RULER, RULER, 'rgba(255,255,255,0.18)', 1);
  g.rawLine(RULER, 0, RULER, RULER, 'rgba(255,255,255,0.18)', 1);
  g.text(RULER / 2, 17.5, 'px', { anchor: 'middle', fill: AXIS_COLOR, size: 10, weight: 700 });

  // Element extent bars
  const x0 = sx(0);
  const x1 = sx(root.w);
  const barX1 = Math.max(RULER, Math.min(W, Math.min(x0, x1)));
  const barX2 = Math.max(RULER, Math.min(W, Math.max(x0, x1)));
  if (barX2 - barX1 > 0.5) g.rect(barX1, RULER - 3.5, barX2 - barX1, 3, { fill: OVERLAY_COLORS.root, fillOpacity: 0.95 });
  const y0 = sy(0);
  const y1 = sy(root.h);
  const barY1 = Math.max(RULER, Math.min(H, Math.min(y0, y1)));
  const barY2 = Math.max(RULER, Math.min(H, Math.max(y0, y1)));
  if (barY2 - barY1 > 0.5) g.rect(RULER - 3.5, barY1, 3, barY2 - barY1, { fill: OVERLAY_COLORS.root, fillOpacity: 0.95 });

  // Top ruler ticks
  const startLocalX = (0 - tx) / scale - ox;
  const endLocalX = (W - tx) / scale - ox;
  const firstKX = Math.ceil(startLocalX / minor - 1e-9);
  const lastKX = Math.floor(endLocalX / minor + 1e-9);
  for (let k = firstKX; k <= lastKX; k++) {
    const v = k * minor;
    const px = sx(v);
    if (px < RULER + 0.5 || px > W - 0.5) continue;
    const isMajor = ((k % stepK) + stepK) % stepK === 0;
    if (isMajor) {
      g.rawLine(px, RULER - 11, px, RULER, 'rgba(255,255,255,0.82)', 1);
      g.text(px, 12, fmtPx(v), { anchor: 'middle', fill: '#EDEFF4', size: 9.5 });
    } else {
      g.rawLine(px, RULER - 5, px, RULER, 'rgba(255,255,255,0.36)', 1);
    }
  }

  // Left ruler ticks
  const startLocalY = (0 - ty) / scale - oy;
  const endLocalY = (H - ty) / scale - oy;
  const firstKY = Math.ceil(startLocalY / minor - 1e-9);
  const lastKY = Math.floor(endLocalY / minor + 1e-9);
  for (let k = firstKY; k <= lastKY; k++) {
    const v = k * minor;
    const py = sy(v);
    if (py < RULER + 0.5 || py > H - 0.5) continue;
    const isMajor = ((k % stepK) + stepK) % stepK === 0;
    if (isMajor) {
      g.rawLine(RULER - 11, py, RULER, py, 'rgba(255,255,255,0.82)', 1);
      g.text(RULER / 2 - 1, py, fmtPx(v), {
        anchor: 'middle',
        fill: '#EDEFF4',
        size: 9.5,
        transform: `rotate(-90 ${RULER / 2 - 1} ${py})`,
      });
    } else {
      g.rawLine(RULER - 5, py, RULER, py, 'rgba(255,255,255,0.36)', 1);
    }
  }

  // Element 0 / width markers (root color) + center marker (axis color)
  const edgeMarksX = [sx(0), sx(root.w)];
  for (const px of edgeMarksX) {
    if (px >= RULER + 1 && px <= W - 1) g.rawLine(px, 2, px, RULER, OVERLAY_COLORS.root, 1.6);
  }
  const edgeMarksY = [sy(0), sy(root.h)];
  for (const py of edgeMarksY) {
    if (py >= RULER + 1 && py <= H - 1) g.rawLine(2, py, RULER, py, OVERLAY_COLORS.root, 1.6);
  }
  const cxMark = sx(root.cx);
  if (cxMark >= RULER + 1 && cxMark <= W - 1) g.rawLine(cxMark, 4, cxMark, RULER, AXIS_COLOR, 1.8);
  const cyMark = sy(root.cy);
  if (cyMark >= RULER + 1 && cyMark <= H - 1) g.rawLine(4, cyMark, RULER, cyMark, AXIS_COLOR, 1.8);
}

interface GapDim {
  orient: 'h' | 'v';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  i: number;
  j: number;
}

function computeGapDims(boxes: readonly LayoutBoxModel[], sx: (lx: number) => number, sy: (ly: number) => number): GapDim[] {
  const ann = boxes.filter((b) => b.annotated && b.index > 0);
  const out: GapDim[] = [];

  // Horizontal gaps: boxes side by side with vertical overlap.
  for (let i = 0; i < ann.length; i++) {
    for (let j = i + 1; j < ann.length; j++) {
      const a = ann[i]!;
      const b = ann[j]!;
      const [l, r] = a.x <= b.x ? [a, b] : [b, a];
      const gap = r.x - (l.x + l.w);
      if (gap < 0.75) continue;
      const ovTop = Math.max(l.y, r.y);
      const ovBot = Math.min(l.y + l.h, r.y + r.h);
      const ov = ovBot - ovTop;
      if (ov < 0.5 * Math.min(l.h, r.h) || ov < 0.5) continue;
      const blocked = ann.some(
        (c) =>
          c !== l &&
          c !== r &&
          c.x + c.w > l.x + l.w + 0.05 &&
          c.x < r.x - 0.05 &&
          Math.min(c.y + c.h, ovBot) - Math.max(c.y, ovTop) > 0.5,
      );
      if (blocked) continue;
      const x1 = sx(l.x + l.w);
      const x2 = sx(r.x);
      if (Math.abs(x2 - x1) < 4) continue;
      const y = sy(ovTop + ov / 2);
      out.push({
        orient: 'h',
        x1,
        y1: y,
        x2,
        y2: y,
        label: `${fmtPx(gap)} px`,
        i: Math.min(l.index, r.index),
        j: Math.max(l.index, r.index),
      });
    }
  }

  // Vertical gaps: boxes stacked with horizontal overlap.
  for (let i = 0; i < ann.length; i++) {
    for (let j = i + 1; j < ann.length; j++) {
      const a = ann[i]!;
      const b = ann[j]!;
      const [t, btm] = a.y <= b.y ? [a, b] : [b, a];
      const gap = btm.y - (t.y + t.h);
      if (gap < 0.75) continue;
      const ovL = Math.max(t.x, btm.x);
      const ovR = Math.min(t.x + t.w, btm.x + btm.w);
      const ov = ovR - ovL;
      if (ov < 0.5 * Math.min(t.w, btm.w) || ov < 0.5) continue;
      const blocked = ann.some(
        (c) =>
          c !== t &&
          c !== btm &&
          c.y + c.h > t.y + t.h + 0.05 &&
          c.y < btm.y - 0.05 &&
          Math.min(c.x + c.w, ovR) - Math.max(c.x, ovL) > 0.5,
      );
      if (blocked) continue;
      const y1 = sy(t.y + t.h);
      const y2 = sy(btm.y);
      if (Math.abs(y2 - y1) < 4) continue;
      const x = sx(ovL + ov / 2);
      out.push({
        orient: 'v',
        x1: x,
        y1,
        x2: x,
        y2,
        label: `${fmtPx(gap)} px`,
        i: Math.min(t.index, btm.index),
        j: Math.max(t.index, btm.index),
      });
    }
  }

  out.sort((p, q) => p.i - q.i || p.j - q.j || (p.orient === q.orient ? 0 : p.orient === 'h' ? -1 : 1));
  return out.slice(0, MAX_GAPS);
}

/**
 * Minimal X-ray overlay: outlines of the root + every sub-element, root center axes (guides) and
 * the content bbox. Deliberately NO HUD, NO text and NO label chips so nothing covers the component.
 */
function renderXrayOverlay(host: HTMLElement, model: LayoutModel, geometry: CaptureGeometry): void {
  const scale = geometry.scale;
  const { tx, ty } = geometry;
  const ox = model.origin.x;
  const oy = model.origin.y;
  const sx = (lx: number): number => (ox + lx) * scale + tx;
  const sy = (ly: number): number => (oy + ly) * scale + ty;
  const root = model.root;
  const content = model.content;

  const gBoxes = new SvgBuilder();
  const gAxes = new SvgBuilder();
  const gMarkers = new SvgBuilder();

  const boxScreen = (b: LayoutBoxModel): RectS => ({ x: sx(b.x), y: sy(b.y), w: b.w * scale, h: b.h * scale });
  const rootS: RectS = { x: sx(0), y: sy(0), w: root.w * scale, h: root.h * scale };
  const inView = (r: RectS, pad = 2): boolean => r.x + r.w >= -pad && r.x <= W + pad && r.y + r.h >= -pad && r.y <= H + pad;
  const contentS: RectS = { x: sx(content.x), y: sy(content.y), w: content.w * scale, h: content.h * scale };
  const contentSameAsRoot = content.count === 0 || sameRect(contentS, rootS, 2);

  // Center axes (guides through the root center, slightly past the element bounds)
  const rcx = sx(root.cx);
  const rcy = sy(root.cy);
  const axisPad = 26;
  gAxes.line(rootS.x - axisPad, rcy, rootS.x + rootS.w + axisPad, rcy, AXIS_COLOR, 1.3, {
    dash: '8 5',
    casing: 2.2,
    opacity: 0.92,
  });
  gAxes.line(rcx, rootS.y - axisPad, rcx, rootS.y + rootS.h + axisPad, AXIS_COLOR, 1.3, {
    dash: '8 5',
    casing: 2.2,
    opacity: 0.92,
  });

  // X-ray boxes: root + every sub-element (thin outlines, very faint fill so the component stays visible)
  for (const b of model.boxes) {
    const r = boxScreen(b);
    if (!inView(r)) continue;
    const color = OVERLAY_COLORS[b.kind];
    if (b.index === 0) {
      gBoxes.rect(r.x, r.y, r.w, r.h, {
        fill: color,
        fillOpacity: 0.025,
        stroke: color,
        strokeWidth: 2,
        casing: 2.2,
      });
      continue;
    }
    gBoxes.rect(r.x, r.y, r.w, r.h, {
      fill: color,
      fillOpacity: b.annotated ? 0.04 : 0.01,
      stroke: color,
      strokeWidth: b.annotated ? 1.6 : 1,
      dash: b.annotated ? undefined : '4 3',
      casing: b.annotated ? 1.8 : 1.2,
      strokeOpacity: b.annotated ? 0.95 : 0.8,
    });
  }

  // Content bbox guide
  if (!contentSameAsRoot) {
    gBoxes.rect(contentS.x, contentS.y, contentS.w, contentS.h, {
      stroke: MEASURE_COLOR,
      strokeWidth: 1.2,
      dash: '7 4',
      casing: 1.8,
      strokeOpacity: 0.9,
    });
  }

  // Root center: small crosshair + dot
  gMarkers.line(rcx - 10, rcy, rcx + 10, rcy, AXIS_COLOR, 1.5, { casing: 1.8 });
  gMarkers.line(rcx, rcy - 10, rcx, rcy + 10, AXIS_COLOR, 1.5, { casing: 1.8 });
  gMarkers.circle(rcx, rcy, 4.6, { fill: 'rgba(8,10,14,0.85)', stroke: AXIS_COLOR, strokeWidth: 1.5 });
  gMarkers.circle(rcx, rcy, 1.9, { fill: AXIS_COLOR });

  // Sub-element centers: tiny dots; a thin green ring marks centered boxes (no text)
  for (const b of model.annotated) {
    if (b.index === 0) continue;
    const bcx = sx(b.cx);
    const bcy = sy(b.cy);
    if (bcx < -10 || bcx > W + 10 || bcy < -10 || bcy > H + 10) continue;
    const color = OVERLAY_COLORS[b.kind];
    gMarkers.circle(bcx, bcy, 3.2, { fill: 'rgba(8,10,14,0.85)', stroke: color, strokeWidth: 1.2 });
    gMarkers.circle(bcx, bcy, 1.7, { fill: color });
    if (b.centered) gMarkers.circle(bcx, bcy, 7, { stroke: GOOD_COLOR, strokeWidth: 1.5, casing: 1.5 });
  }

  // Content center dot when it differs from the root center (visual only, no label)
  if (content.count > 0 && !contentSameAsRoot) {
    const ccx = sx(content.cx);
    const ccy = sy(content.cy);
    if (!content.centered) {
      gMarkers.circle(ccx, ccy, 2.6, { fill: MEASURE_COLOR, stroke: 'rgba(8,10,14,0.85)', strokeWidth: 1 });
    }
  }

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'cap-lay-svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('width', String(W));
  svg.setAttribute('height', String(H));
  svg.innerHTML = [gBoxes, gAxes, gMarkers].map((g) => g.toString()).join('');
  host.append(svg);
}

/**
 * Render the overlay for `variant` into `host` (the `#cap-overlay` layer inside `#cap-stage`).
 * Rebuilds its children deterministically for the given model + camera geometry.
 */
export function renderLayoutOverlay(
  host: HTMLElement,
  model: LayoutModel,
  geometry: CaptureGeometry,
  variant: OverlayVariant,
  spec: Specimen,
): void {
  host.hidden = false;
  host.replaceChildren();
  // `xray` is intentionally minimal: outlines + guides only, zero text/interface.
  if (variant === 'xray') {
    renderXrayOverlay(host, model, geometry);
    return;
  }

  const scale = geometry.scale;
  const { tx, ty } = geometry;
  const ox = model.origin.x;
  const oy = model.origin.y;
  const sx = (lx: number): number => (ox + lx) * scale + tx;
  const sy = (ly: number): number => (oy + ly) * scale + ty;
  const root = model.root;
  const content = model.content;
  const tol = model.tolerancePx;

  const gGuides = new SvgBuilder();
  const gBoxes = new SvgBuilder();
  const gDims = new SvgBuilder();
  const gAxes = new SvgBuilder();
  const gMarkers = new SvgBuilder();
  const gRulers = new SvgBuilder();

  const boxScreen = (b: LayoutBoxModel): RectS => ({ x: sx(b.x), y: sy(b.y), w: b.w * scale, h: b.h * scale });
  const rootS: RectS = { x: sx(0), y: sy(0), w: root.w * scale, h: root.h * scale };
  const inView = (r: RectS, pad = 2): boolean => r.x + r.w >= -pad && r.x <= W + pad && r.y + r.h >= -pad && r.y <= H + pad;
  const visibleAnchor = (r: RectS): RectS | null => {
    const x1 = Math.max(SAFE, r.x);
    const y1 = Math.max(SAFE, r.y);
    const x2 = Math.min(W - SAFE, r.x + r.w);
    const y2 = Math.min(H - SAFE, r.y + r.h);
    if (x2 - x1 < 2 || y2 - y1 < 2) return null;
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  };
  const pointVisible = (x: number, y: number, margin = 18): boolean => x >= SAFE + margin && x <= W - SAFE - margin && y >= SAFE + margin && y <= H - SAFE - margin;

  const boxChips: ChipSpec[] = [];
  const deltaChips: ChipSpec[] = [];
  const contentChips: ChipSpec[] = [];
  const dimChips: ChipSpec[] = [];
  const axisChips: ChipSpec[] = [];

  const contentS: RectS = { x: sx(content.x), y: sy(content.y), w: content.w * scale, h: content.h * scale };
  const contentSameAsRoot = content.count === 0 || sameRect(contentS, rootS, 2);

  /* ----------------------------- Guides (reglas) ----------------------------- */
  if (variant === 'reglas') {
    for (const b of model.annotated) {
      const r = boxScreen(b);
      if (!inView(r)) continue;
      const color = OVERLAY_COLORS[b.kind];
      const alpha = b.index === 0 ? 0.46 : 0.24;
      for (const x of [r.x, r.x + r.w]) {
        if (x >= RULER + 1 && x <= W - 1 && r.y > RULER + 1) {
          gGuides.line(x, RULER, x, Math.min(H, r.y), color, 1, { dash: '3 4', opacity: alpha });
        }
      }
      for (const y of [r.y, r.y + r.h]) {
        if (y >= RULER + 1 && y <= H - 1 && r.x > RULER + 1) {
          gGuides.line(RULER, y, Math.min(W, r.x), y, color, 1, { dash: '3 4', opacity: alpha });
        }
      }
    }
  }

  /* ------------------------------- Boxes ---------------------------------- */
  for (const b of model.boxes) {
    const r = boxScreen(b);
    if (!inView(r)) continue;
    const color = OVERLAY_COLORS[b.kind];
    if (b.index === 0) {
      gBoxes.rect(r.x, r.y, r.w, r.h, {
        fill: color,
        fillOpacity: variant === 'reglas' ? 0.02 : 0.035,
        stroke: color,
        strokeWidth: 2.2,
        casing: 2.4,
      });
      drawBrackets(gBoxes, r, color, 12);
      continue;
    }
    const annotated = b.annotated;
    gBoxes.rect(r.x, r.y, r.w, r.h, {
      fill: color,
      fillOpacity: annotated ? 0.05 : 0.015,
      stroke: color,
      strokeWidth: annotated ? 1.6 : 1,
      dash: annotated ? undefined : '4 3',
      casing: annotated ? 2 : 1.4,
      strokeOpacity: annotated ? 1 : 0.85,
    });
  }

  /* --------------------------- Content bbox + axes -------------------------- */
  if (!contentSameAsRoot) {
    gBoxes.rect(contentS.x, contentS.y, contentS.w, contentS.h, {
      stroke: MEASURE_COLOR,
      strokeWidth: 1.4,
      dash: '7 4',
      casing: 2,
    });
  }

  const rcx = sx(root.cx);
  const rcy = sy(root.cy);
  const axisPad = 28;
  gAxes.line(rootS.x - axisPad, rcy, rootS.x + rootS.w + axisPad, rcy, AXIS_COLOR, 1.5, { dash: '8 5', casing: 2.4, opacity: 0.96 });
  gAxes.line(rcx, rootS.y - axisPad, rcx, rootS.y + rootS.h + axisPad, AXIS_COLOR, 1.5, { dash: '8 5', casing: 2.4, opacity: 0.96 });

  // Root center marker
  gMarkers.line(rcx - 11, rcy, rcx + 11, rcy, AXIS_COLOR, 1.6, { casing: 2 });
  gMarkers.line(rcx, rcy - 11, rcx, rcy + 11, AXIS_COLOR, 1.6, { casing: 2 });
  gMarkers.circle(rcx, rcy, 5.5, { fill: 'rgba(8,10,14,0.9)', stroke: AXIS_COLOR, strokeWidth: 1.8, casing: 1.6 });
  gMarkers.circle(rcx, rcy, 2.2, { fill: AXIS_COLOR });

  // Axis labels
  const axisXEnd = rootS.x + rootS.w + axisPad;
  const axisXStart = rootS.x - axisPad;
  if (pointVisible(axisXEnd, rcy, 8)) {
    axisChips.push({ html: 'eje X', color: AXIS_COLOR, anchor: { x: axisXEnd, y: rcy, w: 1, h: 1 }, point: true, cls: 'cap-lay-chip-axis' });
  } else if (pointVisible(axisXStart, rcy, 8)) {
    axisChips.push({ html: 'eje X', color: AXIS_COLOR, anchor: { x: axisXStart, y: rcy, w: 1, h: 1 }, point: true, cls: 'cap-lay-chip-axis' });
  }
  const axisYEnd = rootS.y + rootS.h + axisPad;
  const axisYStart = rootS.y - axisPad;
  if (pointVisible(rcx, axisYEnd, 8)) {
    axisChips.push({ html: 'eje Y', color: AXIS_COLOR, anchor: { x: rcx, y: axisYEnd, w: 1, h: 1 }, point: true, cls: 'cap-lay-chip-axis' });
  } else if (pointVisible(rcx, axisYStart, 8)) {
    axisChips.push({ html: 'eje Y', color: AXIS_COLOR, anchor: { x: rcx, y: axisYStart, w: 1, h: 1 }, point: true, cls: 'cap-lay-chip-axis' });
  }

  /* --------------------- Annotated centers + delta leaders ------------------- */
  for (const b of model.annotated) {
    if (b.index === 0) continue;
    const bcx = sx(b.cx);
    const bcy = sy(b.cy);
    if (bcx < -10 || bcx > W + 10 || bcy < -10 || bcy > H + 10) continue;
    const color = OVERLAY_COLORS[b.kind];
    gMarkers.circle(bcx, bcy, 4.2, { fill: 'rgba(8,10,14,0.9)', stroke: color, strokeWidth: 1.4 });
    gMarkers.circle(bcx, bcy, 2.2, { fill: color });
    if (b.centered) {
      gMarkers.circle(bcx, bcy, 8.5, { stroke: GOOD_COLOR, strokeWidth: 1.9, casing: 1.8 });
    }
  }

  /* --------------------------- Content center marker ------------------------- */
  if (content.count > 0) {
    const ccx = sx(content.cx);
    const ccy = sy(content.cy);
    if (content.centered) {
      gMarkers.circle(ccx, ccy, 9.5, { stroke: GOOD_COLOR, strokeWidth: 2, casing: 1.8 });
      if (!contentSameAsRoot) {
        const anchor = visibleAnchor(contentS);
        if (anchor) {
          contentChips.push({
            html: `<span class="ok">✓</span> contenido ${esc(fmtPx(content.w))}×${esc(fmtPx(content.h))} centrado`,
            color: GOOD_COLOR,
            anchor,
          });
        }
      }
    } else {
      gMarkers.line(ccx - 7, ccy, ccx + 7, ccy, MEASURE_COLOR, 1.5, { casing: 2 });
      gMarkers.line(ccx, ccy - 7, ccx, ccy + 7, MEASURE_COLOR, 1.5, { casing: 2 });
      gMarkers.circle(ccx, ccy, 3.2, { fill: MEASURE_COLOR, stroke: 'rgba(8,10,14,0.9)', strokeWidth: 1.2 });
      // Offset line from content center to root center
      gDims.line(ccx, ccy, rcx, rcy, WARN_COLOR, 1.3, { dash: '2 3', casing: 1.8 });
      const mx = (ccx + rcx) / 2;
      const my = (ccy + rcy) / 2;
      if (pointVisible(mx, my, 4)) {
        contentChips.push({
          html: `Δ contenido <span class="k">(${esc(fmtSigned(content.dx))}, ${esc(fmtSigned(content.dy))})</span>`,
          color: WARN_COLOR,
          anchor: { x: mx, y: my, w: 1, h: 1 },
          point: true,
        });
      }
    }
  }

  /* -------------------------- Margins & gaps (reglas) ------------------------ */
  if (variant === 'reglas' && content.count > 0 && !contentSameAsRoot) {
    const rootLeft = rootS.x;
    const rootRight = rootS.x + rootS.w;
    const rootTop = rootS.y;
    const rootBottom = rootS.y + rootS.h;
    const cLeft = contentS.x;
    const cRight = contentS.x + contentS.w;
    const cTop = contentS.y;
    const cBottom = contentS.y + contentS.h;

    // Horizontal margins: dimension line below root (or above if no room).
    let dimY: number | null = rootBottom + 20;
    let below = true;
    if (dimY > H - 34) {
      dimY = rootTop - 20;
      below = false;
      if (dimY < 34) dimY = null;
    }
    if (dimY !== null) {
      const extFromRoot = below ? rootBottom : rootTop;
      const extFromContent = below ? cBottom : cTop;
      const dir = below ? 1 : -1;
      const drawHMargin = (xEdge: number, xContent: number, value: number, extRoot: number, extContent: number): void => {
        if (Math.abs(xContent - xEdge) < 3) return;
        if (xEdge < -60 || xEdge > W + 60 || xContent < -60 || xContent > W + 60) return;
        const neg = value < -0.05;
        const color = neg ? WARN_COLOR : MEASURE_COLOR;
        gDims.line(xEdge, dimY!, xContent, dimY!, color, 1.25, { casing: 1.8 });
        gDims.line(xEdge, dimY! - 4.5, xEdge, dimY! + 4.5, color, 1.25, { casing: 1.8 });
        gDims.line(xContent, dimY! - 4.5, xContent, dimY! + 4.5, color, 1.25, { casing: 1.8 });
        // extension lines
        gDims.line(xEdge, extRoot, xEdge, dimY! + dir * 4, MEASURE_COLOR, 1, { dash: '2 3', opacity: 0.4 });
        gDims.line(xContent, extContent, xContent, dimY! + dir * 4, MEASURE_COLOR, 1, { dash: '2 3', opacity: 0.4 });
        const mx = (xEdge + xContent) / 2;
        if (pointVisible(mx, dimY!, 2)) {
          dimChips.push({ html: `${esc(fmtPx(value))} px`, color, anchor: { x: mx, y: dimY!, w: 1, h: 1 }, point: true });
        }
      };
      // left: between content left and root left; right: between content right and root right
      drawHMargin(rootLeft, cLeft, content.x, extFromRoot, extFromContent);
      drawHMargin(cRight, rootRight, root.w - (content.x + content.w), extFromContent, extFromRoot);
    }

    // Vertical margins: dimension line right of root (or left if no room).
    let dimX: number | null = rootRight + 20;
    let rightSide = true;
    if (dimX > W - 34) {
      dimX = rootLeft - 20;
      rightSide = false;
      if (dimX < 34) dimX = null;
    }
    if (dimX !== null) {
      const extFromRoot = rightSide ? rootRight : rootLeft;
      const extFromContent = rightSide ? cRight : cLeft;
      const dir = rightSide ? 1 : -1;
      const drawVMargin = (yEdge: number, yContent: number, value: number, extRoot: number, extContent: number): void => {
        if (Math.abs(yContent - yEdge) < 3) return;
        if (yEdge < -60 || yEdge > H + 60 || yContent < -60 || yContent > H + 60) return;
        const neg = value < -0.05;
        const color = neg ? WARN_COLOR : MEASURE_COLOR;
        gDims.line(dimX!, yEdge, dimX!, yContent, color, 1.25, { casing: 1.8 });
        gDims.line(dimX! - 4.5, yEdge, dimX! + 4.5, yEdge, color, 1.25, { casing: 1.8 });
        gDims.line(dimX! - 4.5, yContent, dimX! + 4.5, yContent, color, 1.25, { casing: 1.8 });
        gDims.line(extRoot, yEdge, dimX! + dir * 4, yEdge, MEASURE_COLOR, 1, { dash: '2 3', opacity: 0.4 });
        gDims.line(extContent, yContent, dimX! + dir * 4, yContent, MEASURE_COLOR, 1, { dash: '2 3', opacity: 0.4 });
        const my = (yEdge + yContent) / 2;
        if (pointVisible(dimX!, my, 2)) {
          dimChips.push({ html: `${esc(fmtPx(value))} px`, color, anchor: { x: dimX!, y: my, w: 1, h: 1 }, point: true });
        }
      };
      drawVMargin(rootTop, cTop, content.y, extFromRoot, extFromContent);
      drawVMargin(cBottom, rootBottom, root.h - (content.y + content.h), extFromContent, extFromRoot);
    }

    // Gaps between annotated boxes
    const gaps = computeGapDims(model.boxes, sx, sy);
    for (const gap of gaps) {
      gDims.line(gap.x1, gap.y1, gap.x2, gap.y2, MEASURE_COLOR, 1.25, { casing: 1.8 });
      if (gap.orient === 'h') {
        gDims.line(gap.x1, gap.y1 - 4.5, gap.x1, gap.y1 + 4.5, MEASURE_COLOR, 1.25, { casing: 1.8 });
        gDims.line(gap.x2, gap.y2 - 4.5, gap.x2, gap.y2 + 4.5, MEASURE_COLOR, 1.25, { casing: 1.8 });
      } else {
        gDims.line(gap.x1 - 4.5, gap.y1, gap.x1 + 4.5, gap.y1, MEASURE_COLOR, 1.25, { casing: 1.8 });
        gDims.line(gap.x2 - 4.5, gap.y2, gap.x2 + 4.5, gap.y2, MEASURE_COLOR, 1.25, { casing: 1.8 });
      }
      const mx = (gap.x1 + gap.x2) / 2;
      const my = (gap.y1 + gap.y2) / 2;
      if (pointVisible(mx, my, 0)) {
        dimChips.push({ html: `↔ ${esc(gap.label)}`, color: MEASURE_COLOR, anchor: { x: mx, y: my, w: 1, h: 1 }, point: true, cls: 'cap-lay-chip-gap' });
      }
    }
  }

  /* ------------------------------- Rulers --------------------------------- */
  if (variant === 'reglas') drawRulers(gRulers, model, geometry, sx, sy);

  /* --------------------------- Box chips (HTML) ---------------------------- */
  for (const b of model.annotated) {
    const r = boxScreen(b);
    const anchor = visibleAnchor(r);
    if (!anchor) continue;
    const color = OVERLAY_COLORS[b.kind];
    const name = esc(displayName(b));
    const size = `${esc(fmtPx(b.w))}×${esc(fmtPx(b.h))}`;
    if (b.index === 0) {
      boxChips.push({
        html: `<span class="idx" style="color:${color}">#0</span><span class="nm">${name}</span><span class="dim">${size}</span>`,
        color,
        anchor,
      });
    } else {
      boxChips.push({
        html: `<span class="idx" style="color:${color}">#${b.number}</span><span class="nm">${name}</span><span class="dim">${size}</span><span class="pos">@ ${esc(fmtPx(b.x))}, ${esc(fmtPx(b.y))}</span>`,
        color,
        anchor,
      });
    }
  }

  /* ------------------------------ Assemble SVG ------------------------------ */
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'cap-lay-svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('width', String(W));
  svg.setAttribute('height', String(H));
  svg.innerHTML = [gGuides, gBoxes, gDims, gAxes, gMarkers, gRulers].map((g) => g.toString()).join('');

  const labels = document.createElement('div');
  labels.className = 'cap-lay-labels';

  const hud = document.createElement('div');
  hud.className = `cap-lay-hud cap-lay-hud-${variant}`;
  labels.append(hud);
  host.append(svg, labels);

  // HUD placement: try 1 column and (for long tables) 2 columns, in the screen corner with
  // the least overlap against the element's on-screen box.
  const rootVisible: RectS = {
    x: Math.max(0, Math.min(W, rootS.x)),
    y: Math.max(0, Math.min(H, rootS.y)),
    w: Math.max(0, Math.min(W, rootS.x + rootS.w) - Math.max(0, Math.min(W, rootS.x))),
    h: Math.max(0, Math.min(H, rootS.y + rootS.h) - Math.max(0, Math.min(H, rootS.y))),
  };
  const tryHud = (twoCol: boolean): { twoCol: boolean; x: number; y: number; w: number; h: number; overlap: number } => {
    hud.classList.toggle('cap-lay-hud-2col', twoCol);
    hud.innerHTML = buildHudHtml(model, geometry, variant, spec, twoCol);
    const w = hud.offsetWidth || 400;
    const h = hud.offsetHeight || 180;
    const corners: Array<[number, number]> = [
      [SAFE, SAFE],
      [W - SAFE - w, SAFE],
      [SAFE, H - SAFE - h],
      [W - SAFE - w, H - SAFE - h],
    ];
    let best = { twoCol, x: corners[0]![0], y: corners[0]![1], w, h, overlap: Number.POSITIVE_INFINITY };
    for (const [x, y] of corners) {
      const ov = overlapArea({ x, y, w, h }, rootVisible);
      if (ov < best.overlap) best = { twoCol, x, y, w, h, overlap: ov };
    }
    return best;
  };
  const rowCount = model.annotated.length - 1;
  let hudPlace = tryHud(false);
  if (rowCount > 4) {
    const alt = tryHud(true);
    if (alt.overlap < hudPlace.overlap - 1) hudPlace = alt;
  }
  hud.classList.toggle('cap-lay-hud-2col', hudPlace.twoCol);
  hud.innerHTML = buildHudHtml(model, geometry, variant, spec, hudPlace.twoCol);
  hud.style.left = `${coord(hudPlace.x)}px`;
  hud.style.top = `${coord(hudPlace.y)}px`;
  const placed: PlacedRect[] = [{ x: hudPlace.x - 2, y: hudPlace.y - 2, w: hudPlace.w + 4, h: hudPlace.h + 4 }];

  const appendChip = (chip: ChipSpec): void => {
    const el = document.createElement('div');
    el.className = `cap-lay-chip${chip.cls ? ` ${chip.cls}` : ''}`;
    el.style.borderLeftColor = chip.color;
    el.innerHTML = chip.html;
    labels.append(el);
    const cw = el.offsetWidth || 90;
    const ch = el.offsetHeight || 18;
    const pos = placeChip(chip, cw, ch, placed);
    el.style.left = `${coord(pos.x)}px`;
    el.style.top = `${coord(pos.y)}px`;
    placed.push({ x: pos.x, y: pos.y, w: cw, h: ch });
  };

  for (const chip of [...boxChips, ...contentChips, ...deltaChips, ...dimChips, ...axisChips]) appendChip(chip);
}

export function clearLayoutOverlay(host: HTMLElement): void {
  host.hidden = true;
  host.replaceChildren();
}
