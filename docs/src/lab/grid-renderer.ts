import { springDuration, springStep } from '@moni-labs/ui/internal';
import { resolveColumnGrid, SAFE_AREA_INSETS } from './presets.ts';
import type { AuditIssue, FocusStop, GridSettings, InspectedElement, RectBox, RulerGuide, SafeAreaPreset } from './types.ts';

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return `rgba(255, 45, 85, ${alpha})`;
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Generates a pure SVG Figma-style Layout Grid overlay sized to an artboard's exact logical px.
 * Includes:
 * - Material 3 stretch columns (auto-synced to Compact 4 / Medium 8 / Expanded+ 12 cols or custom)
 * - 4dp / 8dp / 16dp square spacing grid
 * - Horizontal baseline rhythm rows
 * - Center crosshairs & M3 margin keylines
 * - High-zoom 1px pixel grid (auto-enabled at zoom >= 300%)
 */
export function buildGridOverlaySvg(
  width: number,
  height: number,
  settings: GridSettings,
  zoom: number,
  uid: string,
): string {
  if (!settings.visible) return '';

  const defs: string[] = [];
  const layers: string[] = [];

  // 1. High-zoom 1px Figma Pixel Grid (>= 300%)
  if (settings.pixelGrid && zoom >= 3) {
    const pid = `px-${uid}`;
    const sw = Math.max(0.12, 0.7 / zoom);
    defs.push(
      `<pattern id="${pid}" width="1" height="1" patternUnits="userSpaceOnUse"><path d="M 1 0 L 0 0 0 1" fill="none" stroke="rgba(128,128,128,0.28)" stroke-width="${sw}" /></pattern>`,
    );
    layers.push(`<rect width="${width}" height="${height}" fill="url(#${pid})" />`);
  }

  // 2. Square Spacing Grid (4dp / 8dp / 16dp)
  if (settings.spacing.enabled && settings.spacing.step >= 2) {
    const step = settings.spacing.step;
    const majorStep = step * 4;
    const gid = `sp-${uid}`;
    const mgid = `spm-${uid}`;
    const minorStroke = hexToRgba(settings.spacing.color, Math.min(1, settings.spacing.opacity * 0.75));
    const majorStroke = hexToRgba(settings.spacing.color, Math.min(1, settings.spacing.opacity * 1.45));
    const swMinor = Math.max(0.25, 0.85 / Math.max(0.5, zoom));
    const swMajor = Math.max(0.35, 1.15 / Math.max(0.5, zoom));

    defs.push(
      `<pattern id="${gid}" width="${step}" height="${step}" patternUnits="userSpaceOnUse"><path d="M ${step} 0 L 0 0 0 ${step}" fill="none" stroke="${minorStroke}" stroke-width="${swMinor}" /></pattern>`,
      `<pattern id="${mgid}" width="${majorStep}" height="${majorStep}" patternUnits="userSpaceOnUse"><path d="M ${majorStep} 0 L 0 0 0 ${majorStep}" fill="none" stroke="${majorStroke}" stroke-width="${swMajor}" /></pattern>`,
    );
    layers.push(
      `<rect width="${width}" height="${height}" fill="url(#${gid})" />`,
      `<rect width="${width}" height="${height}" fill="url(#${mgid})" />`,
    );
  }

  // 3. Horizontal Baseline Rhythm Rows
  if (settings.baseline.enabled && settings.baseline.step >= 2) {
    const step = settings.baseline.step;
    const bid = `bl-${uid}`;
    const stroke = hexToRgba(settings.baseline.color, settings.baseline.opacity);
    const sw = Math.max(0.25, 1 / Math.max(0.5, zoom));
    defs.push(
      `<pattern id="${bid}" width="100" height="${step}" patternUnits="userSpaceOnUse"><line x1="0" y1="${step}" x2="100" y2="${step}" stroke="${stroke}" stroke-width="${sw}" /></pattern>`,
    );
    layers.push(`<rect width="${width}" height="${height}" fill="url(#${bid})" />`);
  }

  // 4. Material 3 Stretch Columns Grid (Figma red/pink translucent bands + crisp edges)
  if (settings.columns.enabled) {
    const spec = resolveColumnGrid(width, settings.columns);
    const usableW = Math.max(0, width - spec.margin * 2 - spec.gutter * (spec.columns - 1));
    const colW = spec.columns > 0 ? usableW / spec.columns : 0;
    const fill = hexToRgba(settings.columns.color, settings.columns.opacity);
    const edge = hexToRgba(settings.columns.color, Math.min(0.65, settings.columns.opacity * 2.2));
    const sw = Math.max(0.3, 0.9 / Math.max(0.5, zoom));

    if (colW > 0.5) {
      const rects: string[] = [];
      for (let i = 0; i < spec.columns; i++) {
        const x = spec.margin + i * (colW + spec.gutter);
        rects.push(
          `<rect x="${x.toFixed(2)}" y="0" width="${colW.toFixed(2)}" height="${height}" fill="${fill}" stroke="${edge}" stroke-width="${sw}" />`,
        );
      }
      layers.push(`<g class="lab-grid-cols">${rects.join('')}</g>`);
    }
  }

  // 5. Keylines & Center Crosshairs (M3 16dp / 24dp keylines + center X/Y)
  if (settings.keylines) {
    const cx = width / 2;
    const cy = height / 2;
    const sw = Math.max(0.4, 1 / Math.max(0.5, zoom));
    const dash = `${(4 / Math.max(0.5, zoom)).toFixed(2)} ${(4 / Math.max(0.5, zoom)).toFixed(2)}`;
    const marginKey = width < 600 ? 16 : 24;
    layers.push(`
      <g class="lab-grid-keylines">
        <line x1="${cx}" y1="0" x2="${cx}" y2="${height}" stroke="rgba(255, 179, 0, 0.7)" stroke-width="${sw}" stroke-dasharray="${dash}" />
        <line x1="0" y1="${cy}" x2="${width}" y2="${cy}" stroke="rgba(255, 179, 0, 0.7)" stroke-width="${sw}" stroke-dasharray="${dash}" />
        <line x1="${marginKey}" y1="0" x2="${marginKey}" y2="${height}" stroke="rgba(0, 212, 255, 0.75)" stroke-width="${sw}" />
        <line x1="${width - marginKey}" y1="0" x2="${width - marginKey}" y2="${height}" stroke="rgba(0, 212, 255, 0.75)" stroke-width="${sw}" />
      </g>
    `);
  }

  if (!layers.length) return '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" preserveAspectRatio="none">${
    defs.length ? `<defs>${defs.join('')}</defs>` : ''
  }${layers.join('')}</svg>`;
}

/**
 * Renders Figma Dev-Mode inspect box model, red distance calipers, custom guides, and audit issue pins.
 */
export function buildInspectOverlaySvg(params: {
  width: number;
  height: number;
  zoom: number;
  hovered: InspectedElement | null;
  pinned: InspectedElement | null;
  highlightRect: RectBox | null;
  issues?: readonly AuditIssue[];
  showIssuePins?: boolean;
  focusOrder?: readonly FocusStop[];
  showFocusOrder?: boolean;
}): string {
  const {
    width,
    height,
    zoom,
    hovered,
    pinned,
    highlightRect,
    issues = [],
    showIssuePins = false,
    focusOrder = [],
    showFocusOrder = false,
  } = params;
  const inv = 1 / Math.max(0.35, zoom);
  const sw = Math.max(0.5, 1.25 * inv);
  const fontSize = Math.max(8, Math.min(18, 10.5 * inv));
  const pillPadX = 5 * inv;
  const pillH = 16 * inv;

  const parts: string[] = [];

  const drawLabel = (x: number, y: number, text: string, bg: string, fg = '#ffffff') => {
    const approxW = text.length * fontSize * 0.62 + pillPadX * 2;
    const clampedX = Math.max(2, Math.min(width - approxW - 2, x - approxW / 2));
    const clampedY = Math.max(2, Math.min(height - pillH - 2, y - pillH / 2));
    parts.push(`
      <g>
        <rect x="${clampedX.toFixed(1)}" y="${clampedY.toFixed(1)}" width="${approxW.toFixed(1)}" height="${pillH.toFixed(1)}" rx="${(3 * inv).toFixed(1)}" fill="${bg}" />
        <text x="${(clampedX + approxW / 2).toFixed(1)}" y="${(clampedY + pillH * 0.72).toFixed(1)}" text-anchor="middle" fill="${fg}" font-family="ui-monospace,monospace" font-size="${fontSize.toFixed(1)}" font-weight="600">${text}</text>
      </g>
    `);
  };

  const drawCaliper = (x1: number, y1: number, x2: number, y2: number, dist: number) => {
    if (dist < 1) return;
    parts.push(
      `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#ff2d55" stroke-width="${sw.toFixed(2)}" />`,
    );
    drawLabel((x1 + x2) / 2, (y1 + y2) / 2, `${Math.round(dist)}`, '#be123c');
  };

  // Keyboard Focus Order Path + Numbered Badges (WCAG 2.4.3)
  if (showFocusOrder && focusOrder.length) {
    const pts = focusOrder.map((f) => `${(f.rect.x + 8).toFixed(1)},${(f.rect.y + 8).toFixed(1)}`).join(' ');
    parts.push(
      `<polyline points="${pts}" fill="none" stroke="#8b5cf6" stroke-width="${(sw * 1.1).toFixed(2)}" stroke-dasharray="${(4 * inv).toFixed(1)} ${(3 * inv).toFixed(1)}" opacity="0.85" />`,
    );
    const badgeR = 8.5 * inv;
    for (const f of focusOrder) {
      const cx = Math.max(badgeR + 1, Math.min(width - badgeR - 1, f.rect.x + 8));
      const cy = Math.max(badgeR + 1, Math.min(height - badgeR - 1, f.rect.y + 8));
      parts.push(`
        <g class="lab-focus-stop">
          <rect x="${f.rect.x}" y="${f.rect.y}" width="${f.rect.width}" height="${f.rect.height}" fill="none" stroke="rgba(139,92,246,0.45)" stroke-width="${(sw * 0.8).toFixed(2)}" rx="${(3 * inv).toFixed(1)}" />
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${badgeR.toFixed(1)}" fill="#7c3aed" stroke="#ffffff" stroke-width="${(sw * 0.9).toFixed(2)}" />
          <text x="${cx.toFixed(1)}" y="${(cy + fontSize * 0.34).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-family="ui-monospace,monospace" font-size="${(fontSize * 0.85).toFixed(1)}" font-weight="700">${f.index}</text>
        </g>
      `);
    }
  }

  // Audit pins if enabled
  if (showIssuePins && issues.length) {
    for (const iss of issues) {
      const r = iss.rect;
      const color = iss.severity === 'error' ? '#ff3b30' : '#ff9500';
      parts.push(
        `<rect x="${r.x}" y="${r.y}" width="${Math.max(4, r.width)}" height="${Math.max(4, r.height)}" fill="${color}" fill-opacity="0.12" stroke="${color}" stroke-width="${sw.toFixed(2)}" stroke-dasharray="${(3 * inv).toFixed(1)}" />`,
      );
    }
  }

  // Highlighted audit rect (e.g. when user clicks an audit issue)
  if (highlightRect) {
    const r = highlightRect;
    parts.push(
      `<rect x="${r.x}" y="${r.y}" width="${Math.max(6, r.width)}" height="${Math.max(6, r.height)}" fill="rgba(220,38,38,0.16)" stroke="#dc2626" stroke-width="${(sw * 1.6).toFixed(2)}" />`,
    );
    drawLabel(r.x + r.width / 2, r.y - pillH * 0.7, `${Math.round(r.width)} × ${Math.round(r.height)}`, '#b91c1c');
  }

  // Draw pinned element (solid Figma blue)
  const target = hovered ?? pinned;
  if (pinned) {
    const r = pinned.rect;
    parts.push(
      `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="rgba(13,153,255,0.08)" stroke="#0d99ff" stroke-width="${(sw * 1.3).toFixed(2)}" />`,
    );
  }

  // Draw active element box-model (margin orange, padding green, content blue)
  if (target) {
    const r = target.rect;
    const m = target.margin;
    const p = target.padding;

    // Margin outer box
    if (m.top || m.right || m.bottom || m.left) {
      parts.push(
        `<rect x="${r.x - m.left}" y="${r.y - m.top}" width="${r.width + m.left + m.right}" height="${r.height + m.top + m.bottom}" fill="rgba(255, 168, 0, 0.14)" stroke="rgba(255, 168, 0, 0.55)" stroke-width="${(sw * 0.7).toFixed(2)}" stroke-dasharray="${(2 * inv).toFixed(1)}" />`,
      );
    }

    // Padding overlay strips
    if (p.top > 0) parts.push(`<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${p.top}" fill="rgba(16, 185, 129, 0.22)" />`);
    if (p.bottom > 0) parts.push(`<rect x="${r.x}" y="${r.y + r.height - p.bottom}" width="${r.width}" height="${p.bottom}" fill="rgba(16, 185, 129, 0.22)" />`);
    if (p.left > 0) parts.push(`<rect x="${r.x}" y="${r.y + p.top}" width="${p.left}" height="${Math.max(0, r.height - p.top - p.bottom)}" fill="rgba(16, 185, 129, 0.22)" />`);
    if (p.right > 0) parts.push(`<rect x="${r.x + r.width - p.right}" y="${r.y + p.top}" width="${p.right}" height="${Math.max(0, r.height - p.top - p.bottom)}" fill="rgba(16, 185, 129, 0.22)" />`);

    // Border box outline + W×H badge
    const strokeCol = target === pinned ? '#0d99ff' : '#a855f7';
    const badgeBg = target === pinned ? '#0958b3' : '#6d28d9';
    parts.push(
      `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" fill="rgba(13,153,255,0.08)" stroke="${strokeCol}" stroke-width="${sw.toFixed(2)}" />`,
    );
    drawLabel(
      r.x + r.width / 2,
      r.y + r.height + pillH * 0.75,
      `${Math.round(r.width)} × ${Math.round(r.height)}`,
      badgeBg,
    );

    // Distance calipers: between pinned & hovered if both exist and distinct, else to artboard edges!
    if (pinned && hovered && pinned.selector !== hovered.selector) {
      const a = pinned.rect;
      const b = hovered.rect;
      const midY = (Math.max(a.y, b.y) + Math.min(a.y + a.height, b.y + b.height)) / 2 || a.y + a.height / 2;
      const midX = (Math.max(a.x, b.x) + Math.min(a.x + a.width, b.x + b.width)) / 2 || a.x + a.width / 2;
      if (b.x > a.x + a.width) drawCaliper(a.x + a.width, midY, b.x, midY, b.x - (a.x + a.width));
      else if (a.x > b.x + b.width) drawCaliper(b.x + b.width, midY, a.x, midY, a.x - (b.x + b.width));
      if (b.y > a.y + a.height) drawCaliper(midX, a.y + a.height, midX, b.y, b.y - (a.y + a.height));
      else if (a.y > b.y + b.height) drawCaliper(midX, b.y + b.height, midX, a.y, a.y - (b.y + b.height));
    } else {
      // Measure distance to artboard edges (left, right, top)
      const cy = r.y + r.height / 2;
      const cx = r.x + r.width / 2;
      if (r.x > 1) drawCaliper(0, cy, r.x, cy, r.x);
      if (width - (r.x + r.width) > 1) drawCaliper(r.x + r.width, cy, width, cy, width - (r.x + r.width));
      if (r.y > 1) drawCaliper(cx, 0, cx, r.y, r.y);
    }
  }

  if (!parts.length) return '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="overflow:visible">${parts.join('')}</svg>`;
}

/**
 * Renders HTML markup for interactive custom ruler guides over an artboard.
 */
export function buildGuidesMarkup(guides: readonly RulerGuide[], zoom: number): string {
  if (!guides.length) return '';
  const inv = 1 / Math.max(0.25, zoom);
  return guides
    .map((g) => {
      if (g.axis === 'x') {
        return `<div class="lab-guide lab-guide-x" data-guide-id="${g.id}" style="left:${g.position}px;--_inv:${inv.toFixed(3)}" title="Guía X=${g.position}px (arrastra para mover · doble clic para eliminar)"><span class="lab-guide-tag">${g.position}px</span></div>`;
      }
      return `<div class="lab-guide lab-guide-y" data-guide-id="${g.id}" style="top:${g.position}px;--_inv:${inv.toFixed(3)}" title="Guía Y=${g.position}px (arrastra para mover · doble clic para eliminar)"><span class="lab-guide-tag">${g.position}px</span></div>`;
    })
    .join('');
}

/**
 * Renders translucent Safe-Area Notch / Dynamic Island / Home Bar overlays over an artboard.
 */
export function buildSafeAreaOverlaySvg(width: number, height: number, preset: SafeAreaPreset): string {
  const ins = SAFE_AREA_INSETS[preset];
  if (!ins || (ins.top === 0 && ins.bottom === 0 && ins.left === 0 && ins.right === 0)) return '';
  const parts: string[] = [];
  if (ins.top > 0) {
    parts.push(`<rect x="0" y="0" width="${width}" height="${ins.top}" fill="rgba(255,90,120,0.16)" stroke="rgba(255,90,120,0.65)" stroke-dasharray="4 3" />`);
    if (preset === 'iphone-portrait') {
      const iw = Math.min(126, width * 0.36);
      parts.push(`<rect x="${((width - iw) / 2).toFixed(1)}" y="11" width="${iw.toFixed(1)}" height="34" rx="17" fill="rgba(16,16,20,0.85)" />`);
    }
  }
  if (ins.bottom > 0) {
    parts.push(`<rect x="0" y="${height - ins.bottom}" width="${width}" height="${ins.bottom}" fill="rgba(255,90,120,0.16)" stroke="rgba(255,90,120,0.65)" stroke-dasharray="4 3" />`);
    const hw = Math.min(134, width * 0.36);
    parts.push(`<rect x="${((width - hw) / 2).toFixed(1)}" y="${height - 13}" width="${hw.toFixed(1)}" height="5" rx="2.5" fill="rgba(160,160,180,0.75)" />`);
  }
  if (ins.left > 0) {
    parts.push(`<rect x="0" y="0" width="${ins.left}" height="${height}" fill="rgba(255,90,120,0.14)" stroke="rgba(255,90,120,0.55)" stroke-dasharray="4 3" />`);
  }
  if (ins.right > 0) {
    parts.push(`<rect x="${width - ins.right}" y="0" width="${ins.right}" height="${height}" fill="rgba(255,90,120,0.14)" stroke="rgba(255,90,120,0.55)" stroke-dasharray="4 3" />`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" style="pointer-events:none">${parts.join('')}</svg>`;
}

/**
 * Plots an analytical M3 Expressive spring step-response curve as an inline SVG for the Motion Inspector.
 */
export function buildSpringCurveSvg(damping: number, stiffness: number, width = 240, height = 74): string {
  const dur = springDuration(damping, stiffness, 0.005);
  const padX = 8;
  const padY = 12;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;
  const targetY = padY + plotH * 0.28; // leave 28% headroom above y=1 for under-damped overshoot
  const baseY = padY + plotH;
  const pts: string[] = [];
  const N = 64;
  for (let i = 0; i <= N; i++) {
    const x = padX + (i / N) * plotW;
    const v = springStep(damping, stiffness, (i / N) * dur);
    const y = baseY - v * (baseY - targetY);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <line x1="${padX}" y1="${targetY.toFixed(1)}" x2="${width - padX}" y2="${targetY.toFixed(1)}" stroke="rgba(160,160,180,0.3)" stroke-dasharray="3 3" />
    <line x1="${padX}" y1="${baseY.toFixed(1)}" x2="${width - padX}" y2="${baseY.toFixed(1)}" stroke="rgba(160,160,180,0.22)" />
    <path d="${pts.join(' ')}" fill="none" stroke="var(--lab-accent, #4db2ff)" stroke-width="2" stroke-linecap="round" />
    <text x="${width - padX}" y="10" text-anchor="end" font-size="9" font-family="ui-monospace,monospace" fill="var(--lab-text-muted, #a6a6b5)">ζ=${damping} k=${stiffness} · ${dur}ms</text>
  </svg>`;
}
