import { getWindowSizeClass } from '@moni-labs/ui';
import type {
  AuditIssue,
  AuditIssueCategory,
  AuditReport,
  BoxSpacing,
  ContrastInfo,
  FocusStop,
  InspectedElement,
  RectBox,
} from './audit-types.ts';

const INTERACTIVE_SELECTOR =
  'button, a[href], input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="slider"], [role="switch"], [role="checkbox"], [role="radio"], [role="option"], [role="menuitem"], [role="spinbutton"]';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"]), [role="slider"]:not([aria-disabled="true"]), [role="tab"]:not([tabindex="-1"])';

export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

function parsePx(value: string | null | undefined): number {
  if (!value) return 0;
  const n = Number.parseFloat(value);
  return Number.isFinite(n) ? Math.round(n * 10) / 10 : 0;
}

function clamp255(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function parseAlpha(raw: string | undefined): number {
  if (!raw) return 1;
  const n = raw.endsWith('%') ? Number.parseFloat(raw) / 100 : Number.parseFloat(raw);
  return Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 1;
}

function parseAngleDeg(raw: string): number {
  const n = Number.parseFloat(raw);
  if (!Number.isFinite(n)) return 0;
  if (raw.endsWith('rad')) return (n * 180) / Math.PI;
  if (raw.endsWith('turn')) return n * 360;
  if (raw.endsWith('grad')) return n * 0.9;
  return n;
}

function linearToSrgb(c: number): number {
  const clamped = Math.max(0, Math.min(1, c));
  return clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * clamped ** (1 / 2.4) - 0.055;
}

function oklabToRgba(L: number, a: number, b: number, alpha: number): RgbaColor {
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;
  const rLin = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const gLin = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bLin = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;
  return {
    r: clamp255(linearToSrgb(rLin) * 255),
    g: clamp255(linearToSrgb(gLin) * 255),
    b: clamp255(linearToSrgb(bLin) * 255),
    a: alpha,
  };
}

let colorCanvasCtx: CanvasRenderingContext2D | null = null;
const colorCache = new Map<string, RgbaColor | null>();

function resolveColorViaCanvas(cssColor: string): RgbaColor | null {
  if (typeof document === 'undefined') return null;
  if (colorCache.has(cssColor)) return colorCache.get(cssColor) ?? null;
  try {
    if (!colorCanvasCtx) {
      const c = document.createElement('canvas');
      c.width = 1;
      c.height = 1;
      colorCanvasCtx = c.getContext('2d', { willReadFrequently: true });
    }
    if (!colorCanvasCtx) return null;
    colorCanvasCtx.clearRect(0, 0, 1, 1);
    colorCanvasCtx.fillStyle = '#000000';
    colorCanvasCtx.fillStyle = cssColor;
    colorCanvasCtx.fillRect(0, 0, 1, 1);
    const data = colorCanvasCtx.getImageData(0, 0, 1, 1).data;
    const out: RgbaColor = { r: data[0]!, g: data[1]!, b: data[2]!, a: data[3]! / 255 };
    if (colorCache.size > 512) colorCache.clear();
    colorCache.set(cssColor, out);
    return out;
  } catch {
    return null;
  }
}

/** Parses rgb/rgba, color(srgb), oklch(), oklab(), hsl(), #hex, transparent, and CSS Color 4 via canvas fallback. */
export function parseCssColor(raw: string | null | undefined): RgbaColor | null {
  if (!raw) return null;
  const s = raw.trim().toLowerCase();
  if (!s || s === 'none' || s === 'transparent') return { r: 0, g: 0, b: 0, a: 0 };

  if (s.startsWith('#')) {
    const h = s.slice(1);
    if (h.length === 3 || h.length === 4) {
      const r = Number.parseInt(h[0]! + h[0]!, 16);
      const g = Number.parseInt(h[1]! + h[1]!, 16);
      const b = Number.parseInt(h[2]! + h[2]!, 16);
      const a = h.length === 4 ? Number.parseInt(h[3]! + h[3]!, 16) / 255 : 1;
      return { r, g, b, a };
    }
    if (h.length === 6 || h.length === 8) {
      const r = Number.parseInt(h.slice(0, 2), 16);
      const g = Number.parseInt(h.slice(2, 4), 16);
      const b = Number.parseInt(h.slice(4, 6), 16);
      const a = h.length === 8 ? Number.parseInt(h.slice(6, 8), 16) / 255 : 1;
      return { r, g, b, a };
    }
    return null;
  }

  const srgb = s.match(/^color\(\s*srgb\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)$/);
  if (srgb) {
    return {
      r: clamp255(Number.parseFloat(srgb[1]!) * 255),
      g: clamp255(Number.parseFloat(srgb[2]!) * 255),
      b: clamp255(Number.parseFloat(srgb[3]!) * 255),
      a: parseAlpha(srgb[4]),
    };
  }

  const rgb = s.match(/^rgba?\(\s*([\d.]+%?)[,\s]+([\d.]+%?)[,\s]+([\d.]+%?)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (rgb) {
    const ch = (v: string) => (v.endsWith('%') ? (Number.parseFloat(v) / 100) * 255 : Number.parseFloat(v));
    return {
      r: clamp255(ch(rgb[1]!)),
      g: clamp255(ch(rgb[2]!)),
      b: clamp255(ch(rgb[3]!)),
      a: parseAlpha(rgb[4]),
    };
  }

  const oklch = s.match(/^oklch\(\s*([\d.]+%?)\s+([\d.]+%?)\s+([-\d.]+(?:deg|rad|turn|grad)?|none)(?:\s*\/\s*([\d.]+%?))?\s*\)$/);
  if (oklch) {
    const L = oklch[1]!.endsWith('%') ? Number.parseFloat(oklch[1]!) / 100 : Number.parseFloat(oklch[1]!);
    const C = oklch[2]!.endsWith('%') ? (Number.parseFloat(oklch[2]!) / 100) * 0.4 : Number.parseFloat(oklch[2]!);
    const H = oklch[3] === 'none' ? 0 : (parseAngleDeg(oklch[3]!) * Math.PI) / 180;
    return oklabToRgba(L, C * Math.cos(H), C * Math.sin(H), parseAlpha(oklch[4]));
  }

  const oklab = s.match(/^oklab\(\s*([\d.]+%?)\s+([-\d.]+%?)\s+([-\d.]+%?)(?:\s*\/\s*([\d.]+%?))?\s*\)$/);
  if (oklab) {
    const L = oklab[1]!.endsWith('%') ? Number.parseFloat(oklab[1]!) / 100 : Number.parseFloat(oklab[1]!);
    const a = oklab[2]!.endsWith('%') ? (Number.parseFloat(oklab[2]!) / 100) * 0.4 : Number.parseFloat(oklab[2]!);
    const b = oklab[3]!.endsWith('%') ? (Number.parseFloat(oklab[3]!) / 100) * 0.4 : Number.parseFloat(oklab[3]!);
    return oklabToRgba(L, a, b, parseAlpha(oklab[4]));
  }

  const hsl = s.match(/^hsla?\(\s*([-\d.]+(?:deg|rad|turn|grad)?)[,\s]+([\d.]+)%[,\s]+([\d.]+)%(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/);
  if (hsl) {
    const h = ((parseAngleDeg(hsl[1]!) % 360) + 360) % 360;
    const sat = Math.max(0, Math.min(1, Number.parseFloat(hsl[2]!) / 100));
    const lig = Math.max(0, Math.min(1, Number.parseFloat(hsl[3]!) / 100));
    const c = (1 - Math.abs(2 * lig - 1)) * sat;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = lig - c / 2;
    let r1 = 0, g1 = 0, b1 = 0;
    if (h < 60) [r1, g1, b1] = [c, x, 0];
    else if (h < 120) [r1, g1, b1] = [x, c, 0];
    else if (h < 180) [r1, g1, b1] = [0, c, x];
    else if (h < 240) [r1, g1, b1] = [0, x, c];
    else if (h < 300) [r1, g1, b1] = [x, 0, c];
    else [r1, g1, b1] = [c, 0, x];
    return {
      r: clamp255((r1 + m) * 255),
      g: clamp255((g1 + m) * 255),
      b: clamp255((b1 + m) * 255),
      a: parseAlpha(hsl[4]),
    };
  }

  if (s.startsWith('lab(') || s.startsWith('lch(') || s.startsWith('color(')) {
    return resolveColorViaCanvas(s);
  }

  return null;
}

export function compositeOver(fg: RgbaColor, bg: RgbaColor): RgbaColor {
  const a = fg.a + bg.a * (1 - fg.a);
  if (a <= 0) return { r: 0, g: 0, b: 0, a: 0 };
  return {
    r: (fg.r * fg.a + bg.r * bg.a * (1 - fg.a)) / a,
    g: (fg.g * fg.a + bg.g * bg.a * (1 - fg.a)) / a,
    b: (fg.b * fg.a + bg.b * bg.a * (1 - fg.a)) / a,
    a,
  };
}

function relativeLuminance(c: RgbaColor): number {
  const lin = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(c.r) + 0.7152 * lin(c.g) + 0.0722 * lin(c.b);
}

/** Computes exact WCAG 2.1 / 2.2 contrast ratio in [1, 21]. */
export function computeContrastRatio(fg: RgbaColor, bg: RgbaColor): number {
  const opaqueFg = fg.a < 1 ? compositeOver(fg, bg) : fg;
  const l1 = relativeLuminance(opaqueFg);
  const l2 = relativeLuminance(bg);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  return Math.round(ratio * 100) / 100;
}

function formatRgb(c: RgbaColor): string {
  return `rgb(${Math.round(c.r)}, ${Math.round(c.g)}, ${Math.round(c.b)})`;
}

function isZeroAlphaRippleBg(bgImage: string): boolean {
  if (!bgImage || bgImage === 'none') return true;
  if (!bgImage.includes('radial-gradient')) return false;
  // Pure-CSS @property ripple combines a linear-gradient + radial-gradient whose rest stops are alpha=0
  return /(?:rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)|\/\s*0(?:\.0+)?%?\s*\)|transparent)/.test(bgImage);
}

function resolveEffectiveBackground(el: Element, doc: Document, win: Window): { color: RgbaColor; hasGradient: boolean } {
  const layers: RgbaColor[] = [];
  let hasGradient = false;
  let cur: Element | null = el;
  while (cur) {
    const cs = win.getComputedStyle(cur);
    if (cs.backgroundImage && cs.backgroundImage !== 'none' && !isZeroAlphaRippleBg(cs.backgroundImage)) {
      if (!cs.backgroundImage.includes('radial-gradient')) {
        hasGradient = true;
      }
    }
    const bg = parseCssColor(cs.backgroundColor);
    if (bg && bg.a > 0) {
      layers.push(bg);
      if (bg.a >= 0.99) break;
    } else if (cur === el) {
      // Account for components that paint their pill/circle fill on a behind-text ::after/::before layer (e.g. calendar selected cell)
      for (const pseudo of ['::after', '::before'] as const) {
        try {
          const pcs = win.getComputedStyle(el, pseudo);
          if (!pcs || pcs.content === 'none' || pcs.content === 'normal') continue;
          const zi = Number.parseInt(pcs.zIndex, 10);
          if (!Number.isFinite(zi) || zi >= 0) continue;
          const pbg = parseCssColor(pcs.backgroundColor);
          if (pbg && pbg.a >= 0.5) {
            layers.push(pbg);
            if (pbg.a >= 0.99) break;
          }
        } catch {
          // Environments without pseudo computed styles
        }
      }
      if (layers.some((l) => l.a >= 0.99)) break;
    }
    cur = cur.parentElement;
  }

  const schemeAttr =
    doc.documentElement.getAttribute('data-mn-scheme') ??
    Array.from(doc.documentElement.attributes).find((a) => /^data-[a-z0-9-]+-scheme$/.test(a.name))?.value;
  const isDark = schemeAttr === 'dark';
  let result: RgbaColor = isDark ? { r: 20, g: 18, b: 24, a: 1 } : { r: 255, g: 255, b: 255, a: 1 };
  for (let i = layers.length - 1; i >= 0; i--) {
    result = compositeOver(layers[i]!, result);
  }
  return { color: result, hasGradient };
}

function evaluateElementContrast(el: Element, cs: CSSStyleDeclaration, doc: Document, win: Window): ContrastInfo | null {
  const fg = parseCssColor(cs.color);
  if (!fg || fg.a <= 0.01) return null;
  const { color: bg, hasGradient } = resolveEffectiveBackground(el, doc, win);
  if (hasGradient) return null;

  const fontSize = parsePx(cs.fontSize);
  const weightNum = Number.parseInt(cs.fontWeight, 10) || (cs.fontWeight === 'bold' ? 700 : 400);
  const largeText = fontSize >= 24 || (fontSize >= 18.66 && weightNum >= 700);
  const ratio = computeContrastRatio(fg, bg);
  const aaThreshold = largeText ? 3.0 : 4.5;
  const aaaThreshold = largeText ? 4.5 : 7.0;

  return {
    ratio,
    fg: formatRgb(fg.a < 1 ? compositeOver(fg, bg) : fg),
    bg: formatRgb(bg),
    largeText,
    passesAA: ratio >= aaThreshold,
    passesAAA: ratio >= aaaThreshold,
  };
}

export function buildShortSelector(el: Element): string {
  const tag = el.tagName.toLowerCase();
  if (el.id) return `${tag}#${el.id}`;
  const qa = el.getAttribute('data-qa');
  if (qa) return `${tag}[data-qa="${qa}"]`;
  const classes = Array.from(el.classList).filter((c) => !c.startsWith('wb-')).slice(0, 2);
  if (classes.length) return `${tag}.${classes.join('.')}`;
  const clsAll = Array.from(el.classList).slice(0, 2);
  if (clsAll.length) return `${tag}.${clsAll.join('.')}`;
  return tag;
}

function isVisibleElement(el: Element, cs: CSSStyleDeclaration): boolean {
  if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
  if (el.hasAttribute('hidden') || el.closest('[hidden]') || el.closest('[inert]')) return false;
  if (el.closest('dialog:not([open])')) return false;
  if (el.closest('[popover]:not(:popover-open):not([data-mn-open])')) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0.5 && rect.height > 0.5;
}

function isDisabledControl(el: Element): boolean {
  if (
    el.hasAttribute('disabled') ||
    el.getAttribute('aria-disabled') === 'true' ||
    Boolean(el.closest('[aria-disabled="true"]'))
  ) {
    return true;
  }
  const field = el.closest('.mn-field');
  if (field && field.querySelector(':disabled, [aria-disabled="true"]')) return true;
  return false;
}

function getAccessibleName(el: Element, doc: Document): string {
  const ariaLabel = el.getAttribute('aria-label')?.trim();
  if (ariaLabel) return ariaLabel;
  const labelledBy = el.getAttribute('aria-labelledby')?.trim();
  if (labelledBy) {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => doc.getElementById(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
    if (text) return text;
  }
  if (el.id) {
    const safeId =
      typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
        ? CSS.escape(el.id)
        : el.id.replace(/["\\]/g, '\\$&');
    const lbl = doc.querySelector(`label[for="${safeId}"]`);
    if (lbl?.textContent?.trim()) return lbl.textContent.trim();
  }
  const parentLabel = el.closest('label');
  if (parentLabel?.textContent?.trim()) return parentLabel.textContent.trim();
  const title = el.getAttribute('title')?.trim();
  if (title) return title;
  const placeholder = el.getAttribute('placeholder')?.trim();
  if (placeholder) return placeholder;
  const imgAlt = el.querySelector('img[alt]')?.getAttribute('alt')?.trim();
  if (imgAlt) return imgAlt;
  return (el.textContent ?? '').replace(/\s+/g, ' ').trim();
}

function measureEffectiveTouchTarget(
  el: Element,
  win: Window,
  rect: DOMRect,
): { width: number; height: number; viaPseudo: boolean } {
  let w = rect.width;
  let h = rect.height;
  let viaPseudo = false;

  try {
    const after = win.getComputedStyle(el, '::after');
    if (after && after.content && after.content !== 'none' && after.content !== 'normal') {
      const aw = Math.max(parsePx(after.width), parsePx(after.minWidth));
      const ah = Math.max(parsePx(after.height), parsePx(after.minHeight));
      if (aw > w || ah > h) {
        w = Math.max(w, aw);
        h = Math.max(h, ah);
        viaPseudo = true;
      }
    }
  } catch {
    // Some environments (e.g., happy-dom) may not resolve pseudo-element computed styles
  }

  if (el.tagName === 'INPUT') {
    const label = el.closest('label');
    if (label) {
      const lr = label.getBoundingClientRect();
      if (lr.width > w || lr.height > h) {
        w = Math.max(w, lr.width);
        h = Math.max(h, lr.height);
      }
    }
  }

  return { width: Math.round(w), height: Math.round(h), viaPseudo };
}

function toRectBox(r: DOMRect): RectBox {
  return {
    x: Math.round(r.left * 10) / 10,
    y: Math.round(r.top * 10) / 10,
    width: Math.round(r.width * 10) / 10,
    height: Math.round(r.height * 10) / 10,
  };
}

function collectFocusOrder(root: Element, doc: Document, win: Window): FocusStop[] {
  const raw: Array<{ el: Element; tabIndex: number; domOrder: number; rect: DOMRect }> = [];
  const candidates = root.querySelectorAll(FOCUSABLE_SELECTOR);
  let seq = 0;

  for (const el of candidates) {
    if (isDisabledControl(el)) continue;
    const cs = win.getComputedStyle(el);
    if (!isVisibleElement(el, cs)) continue;
    // Skip hidden native range input covered by custom slider wrapper if tabindex=-1
    const tiAttr = el.getAttribute('tabindex');
    const ti = tiAttr !== null ? Number.parseInt(tiAttr, 10) : 0;
    if (ti < 0) continue;
    raw.push({ el, tabIndex: Number.isFinite(ti) ? ti : 0, domOrder: seq++, rect: el.getBoundingClientRect() });
  }

  raw.sort((a, b) => {
    const ap = a.tabIndex > 0 ? a.tabIndex : Number.MAX_SAFE_INTEGER;
    const bp = b.tabIndex > 0 ? b.tabIndex : Number.MAX_SAFE_INTEGER;
    if (ap !== bp) return ap - bp;
    return a.domOrder - b.domOrder;
  });

  return raw.slice(0, 60).map((item, i) => ({
    index: i + 1,
    selector: buildShortSelector(item.el),
    rect: toRectBox(item.rect),
    label: getAccessibleName(item.el, doc).slice(0, 32) || item.el.tagName.toLowerCase(),
  }));
}

/**
 * Runs a comprehensive live responsive, WCAG 2.2 AA & M3E visual QA audit on a Document/Window.
 * Checks: Horizontal Overflow, 48dp/44dp Touch Targets, WCAG Contrast Ratio, Accessible Names & A11y,
 * Interactive Element Overlap, Clipped Text, CTA Wrap & Tiny Text, plus Focus Order mapping.
 */
export function runViewportAudit(doc: Document, win: Window): AuditReport {
  const docEl = doc.documentElement;
  const viewportWidth = Math.max(1, Math.round(win.innerWidth || docEl.clientWidth || 360));
  const viewportHeight = Math.max(1, Math.round(win.innerHeight || docEl.clientHeight || 640));
  const scrollWidth = Math.round(Math.max(docEl.scrollWidth || 0, doc.body?.scrollWidth || 0, viewportWidth));
  const scrollHeight = Math.round(Math.max(docEl.scrollHeight || 0, doc.body?.scrollHeight || 0, viewportHeight));
  const overflowX = Math.max(0, scrollWidth - viewportWidth);
  const windowSizeClass = getWindowSizeClass(viewportWidth);

  const root = doc.getElementById('wb-stage') ?? doc.body ?? docEl;
  const issues: AuditIssue[] = [];
  let issueSeq = 0;

  const componentCount = root.querySelectorAll('[class*="mn-"]').length;
  const allInteractive = Array.from(root.querySelectorAll(INTERACTIVE_SELECTOR));
  let interactiveCount = 0;

  // 1. Horizontal Overflow & Viewport Clipping Check
  const offending: Array<{ el: Element; rect: DOMRect; amount: number }> = [];
  const candidates = root.querySelectorAll('*');
  for (const el of candidates) {
    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE') continue;
    let inScroller = false;
    let p = el.parentElement;
    while (p && p !== doc.body && p !== docEl) {
      const pcs = win.getComputedStyle(p);
      if (pcs.overflowX === 'auto' || pcs.overflowX === 'scroll') {
        inScroller = true;
        break;
      }
      if (
        (pcs.overflowX === 'hidden' || pcs.overflowX === 'clip') &&
        !p.classList.contains('wb-canvas-wrap') &&
        !p.classList.contains('mn-shell')
      ) {
        inScroller = true;
        break;
      }
      p = p.parentElement;
    }
    if (inScroller) continue;
    const cs = win.getComputedStyle(el);
    if (!isVisibleElement(el, cs)) continue;
    const r = el.getBoundingClientRect();
    const rightOver = r.right - viewportWidth;
    const leftOver = -r.left;
    const amount = Math.max(rightOver, leftOver);
    if (amount > 2) {
      offending.push({ el, rect: r, amount: Math.round(amount) });
    }
  }

  if (overflowX > 1 || offending.length > 0) {
    const leafOffending = offending
      .filter((item) => !offending.some((other) => other.el !== item.el && item.el.contains(other.el)))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 8);

    if (leafOffending.length > 0) {
      for (const item of leafOffending) {
        issues.push({
          id: `audit-${++issueSeq}`,
          severity: 'error',
          category: 'overflow',
          title: `Overflow horizontal (+${item.amount}px)`,
          detail: `${buildShortSelector(item.el)} excede el viewport de ${viewportWidth}px (${Math.round(item.rect.width)}px de ancho).`,
          selector: buildShortSelector(item.el),
          rect: toRectBox(item.rect),
        });
      }
    } else if (overflowX > 1) {
      issues.push({
        id: `audit-${++issueSeq}`,
        severity: 'error',
        category: 'overflow',
        title: `Overflow horizontal en documento (+${overflowX}px)`,
        detail: `scrollWidth=${scrollWidth}px supera viewport=${viewportWidth}px.`,
        selector: 'html',
        rect: { x: 0, y: 0, width: viewportWidth, height: 48 },
      });
    }
  }

  // 2. Touch Target Audit (48×48dp M3 + 44×44dp WCAG 2.2) + Accessible Name + Overlap Collection
  const seenTouch = new Set<Element>();
  const visibleControls: Array<{ el: Element; rect: DOMRect }> = [];
  let a11yNameCount = 0;

  for (const el of allInteractive) {
    if (seenTouch.has(el)) continue;
    if (el.tagName === 'INPUT' && el.closest('.mn-switch, .mn-checkbox, .mn-radio')) {
      const parentLabel = el.closest('label');
      if (parentLabel && seenTouch.has(parentLabel)) continue;
      if (parentLabel) seenTouch.add(parentLabel);
    }
    seenTouch.add(el);

    const cs = win.getComputedStyle(el);
    if (!isVisibleElement(el, cs)) continue;
    if (isDisabledControl(el)) continue;

    interactiveCount++;
    const r = el.getBoundingClientRect();
    visibleControls.push({ el, rect: r });

    const target = measureEffectiveTouchTarget(el, win, r);
    if (target.width < 44 || target.height < 44) {
      issues.push({
        id: `audit-${++issueSeq}`,
        severity: target.width < 32 || target.height < 32 ? 'error' : 'warning',
        category: 'touch-target',
        title: `Área táctil reducida (${target.width}×${target.height}px)`,
        detail: `${buildShortSelector(el)} está por debajo del objetivo M3 de 48×48dp (WCAG AA ≥ 44dp).`,
        selector: buildShortSelector(el),
        rect: toRectBox(r),
      });
    }

    // Accessible name check (WCAG 4.1.2)
    if (a11yNameCount < 6 && !el.closest('[aria-hidden="true"]')) {
      const name = getAccessibleName(el, doc);
      if (!name) {
        a11yNameCount++;
        issues.push({
          id: `audit-${++issueSeq}`,
          severity: 'error',
          category: 'a11y',
          title: 'Control interactivo sin nombre accesible',
          detail: `${buildShortSelector(el)} requiere texto visible, aria-label o <label> asociado (WCAG 4.1.2).`,
          selector: buildShortSelector(el),
          rect: toRectBox(r),
        });
      }
    }
  }

  // 3. Interactive Overlap / Collision Detection (catches mobile squishing bugs)
  const getVisibleClippedRect = (el: Element, rect: DOMRect) => {
    let left = rect.left;
    let top = rect.top;
    let right = rect.right;
    let bottom = rect.bottom;
    let p = el.parentElement;
    while (p && p !== doc.body && p !== docEl) {
      const pcs = win.getComputedStyle(p);
      if (/(auto|scroll|hidden|clip)/.test(`${pcs.overflowX} ${pcs.overflowY}`)) {
        const pr = p.getBoundingClientRect();
        left = Math.max(left, pr.left);
        top = Math.max(top, pr.top);
        right = Math.min(right, pr.right);
        bottom = Math.min(bottom, pr.bottom);
      }
      p = p.parentElement;
    }
    return { left, top, right, bottom, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
  };
  const isChromeControl = (el: Element): boolean =>
    Boolean(el.closest('.mn-nav-bar, .mn-app-bar, .mn-fab, .sc-fab-dock, [data-mn-docked]'));

  let overlapCount = 0;
  for (let i = 0; i < visibleControls.length && overlapCount < 5; i++) {
    const a = visibleControls[i]!;
    const ra = getVisibleClippedRect(a.el, a.rect);
    if (ra.width <= 1 || ra.height <= 1) continue;
    for (let j = i + 1; j < visibleControls.length && overlapCount < 5; j++) {
      const b = visibleControls[j]!;
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const rb = getVisibleClippedRect(b.el, b.rect);
      if (rb.width <= 1 || rb.height <= 1) continue;
      // Ignore scrolling page content passing behind sticky/fixed app chrome
      if (isChromeControl(a.el) !== isChromeControl(b.el)) continue;
      const ix = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
      const iy = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
      if (ix <= 10 || iy <= 10) continue;
      const area = ix * iy;
      const minArea = Math.min(ra.width * ra.height, rb.width * rb.height);
      if (minArea > 0 && area / minArea > 0.28) {
        overlapCount++;
        issues.push({
          id: `audit-${++issueSeq}`,
          severity: 'warning',
          category: 'overlap',
          title: 'Colisión entre controles interactivos',
          detail: `${buildShortSelector(a.el)} y ${buildShortSelector(b.el)} se superponen (${Math.round(ix)}×${Math.round(iy)}px).`,
          selector: buildShortSelector(a.el),
          rect: toRectBox(a.rect),
        });
      }
    }
  }

  // 4. Accessibility Extras: missing img alt & duplicate IDs
  const imgs = root.querySelectorAll('img');
  let imgErr = 0;
  for (const img of imgs) {
    if (imgErr >= 4) break;
    const cs = win.getComputedStyle(img);
    if (!isVisibleElement(img, cs)) continue;
    if (!img.hasAttribute('alt')) {
      imgErr++;
      issues.push({
        id: `audit-${++issueSeq}`,
        severity: 'error',
        category: 'a11y',
        title: 'Imagen sin atributo alt',
        detail: `${buildShortSelector(img)} necesita atributo alt (o alt="" si es decorativa).`,
        selector: buildShortSelector(img),
        rect: toRectBox(img.getBoundingClientRect()),
      });
    }
  }

  const idMap = new Map<string, Element>();
  let dupCount = 0;
  for (const el of root.querySelectorAll('[id]')) {
    if (dupCount >= 4) break;
    const id = el.id.trim();
    if (!id) continue;
    if (idMap.has(id)) {
      dupCount++;
      issues.push({
        id: `audit-${++issueSeq}`,
        severity: 'warning',
        category: 'a11y',
        title: `ID duplicado (#${id})`,
        detail: `Hay más de un elemento con id="${id}"; puede romper aria-controls, label[for] o popovertarget.`,
        selector: buildShortSelector(el),
        rect: toRectBox(el.getBoundingClientRect()),
      });
    } else {
      idMap.set(id, el);
    }
  }

  // 5. Real WCAG 2.2 AA Color Contrast Audit (text, controls, menus, pickers & fields)
  const contrastTargets = root.querySelectorAll(
    'button, a[href], .mn-button, .mn-chip, .mn-tab, .mn-badge, .mn-nav-item, .mn-menu-item, .mn-option, .mn-field-label, .mn-field-supporting, .mn-snackbar, .mn-tooltip, .mn-dialog-body, .mn-tree-row, .mn-step-button, .mn-date-picker-cell, .mn-dial-num, .mn-list-item-headline, .mn-list-item-supporting, h1, h2, h3, p',
  );
  let contrastIssues = 0;
  for (const el of contrastTargets) {
    if (contrastIssues >= 6) break;
    if (isDisabledControl(el)) continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    const txt = (el.textContent ?? '').trim();
    if (!txt) continue;
    const cs = win.getComputedStyle(el);
    if (!isVisibleElement(el, cs)) continue;
    const info = evaluateElementContrast(el, cs, doc, win);
    if (info && !info.passesAA) {
      contrastIssues++;
      const req = info.largeText ? '3.0:1' : '4.5:1';
      issues.push({
        id: `audit-${++issueSeq}`,
        severity: info.ratio < 3.0 ? 'error' : 'warning',
        category: 'contrast',
        title: `Contraste bajo (${info.ratio}:1 < ${req})`,
        detail: `${buildShortSelector(el)} tiene ratio ${info.ratio}:1 (${info.fg} sobre ${info.bg}).`,
        selector: buildShortSelector(el),
        rect: toRectBox(el.getBoundingClientRect()),
      });
    }
  }

  // 6. Clipped Text & Typography Hygiene
  const textEls = root.querySelectorAll('button, .mn-button, .mn-chip, .mn-tab, .mn-app-bar-title, h1, h2, h3');
  let clipCount = 0;
  let typoCount = 0;
  for (const el of textEls) {
    const cs = win.getComputedStyle(el);
    if (!isVisibleElement(el, cs)) continue;

    if (clipCount < 6 && cs.textOverflow !== 'ellipsis') {
      const cw = (el as HTMLElement).clientWidth;
      const sw = (el as HTMLElement).scrollWidth;
      if (cw > 0 && sw - cw > 4 && (cs.overflowX === 'hidden' || cs.overflowX === 'clip')) {
        clipCount++;
        issues.push({
          id: `audit-${++issueSeq}`,
          severity: 'warning',
          category: 'text-clip',
          title: `Texto recortado (+${Math.round(sw - cw)}px)`,
          detail: `${buildShortSelector(el)} recorta contenido interno (${sw}px en ${cw}px).`,
          selector: buildShortSelector(el),
          rect: toRectBox(el.getBoundingClientRect()),
        });
      }
    }

    if (typoCount < 4 && !el.classList.contains('wb-cell-label')) {
      const fs = parsePx(cs.fontSize);
      if (fs > 0 && fs < 11) {
        typoCount++;
        issues.push({
          id: `audit-${++issueSeq}`,
          severity: 'warning',
          category: 'typography',
          title: `Tipografía muy pequeña (${fs}px)`,
          detail: `${buildShortSelector(el)} usa ${fs}px (<11px mínimo legible en M3).`,
          selector: buildShortSelector(el),
          rect: toRectBox(el.getBoundingClientRect()),
        });
      }
    }
  }

  // 7. Non-Text Border Contrast (WCAG 1.4.11 >= 3:1 on outlined controls)
  let nonTextCount = 0;
  for (const el of root.querySelectorAll('.mn-button[data-mn-variant="outlined"], .mn-chip, .mn-field-box')) {
    if (nonTextCount >= 4) break;
    if (isDisabledControl(el)) continue;
    const cs = win.getComputedStyle(el);
    if (!isVisibleElement(el, cs)) continue;
    const bw = parsePx(cs.borderTopWidth);
    if (bw <= 0) continue;
    const bc = parseCssColor(cs.borderTopColor);
    if (!bc || bc.a <= 0.05) continue;
    const { color: bg, hasGradient } = resolveEffectiveBackground(el.parentElement ?? el, doc, win);
    if (hasGradient) continue;
    const ratio = computeContrastRatio(bc, bg);
    if (ratio < 3.0) {
      nonTextCount++;
      issues.push({
        id: `audit-${++issueSeq}`,
        severity: 'warning',
        category: 'contrast',
        title: `Contraste no-textual bajo (${ratio}:1 < 3.0:1)`,
        detail: `El borde de ${buildShortSelector(el)} tiene ratio ${ratio}:1 (WCAG 1.4.11 requiere >= 3:1).`,
        selector: buildShortSelector(el),
        rect: toRectBox(el.getBoundingClientRect()),
      });
    }
  }

  // 8. CTA Wrapping, Corner Squash (9999px mixed), Focus-Ring Clipping & Hit Occlusion
  let ctaWrapCount = 0;
  let squashCount = 0;
  let focusClipCount = 0;
  let occlusionCount = 0;
  for (const { el, rect } of visibleControls) {
    const cs = win.getComputedStyle(el);

    if (
      ctaWrapCount < 3 &&
      (el.classList.contains('mn-button') || el.classList.contains('mn-chip') || el.classList.contains('mn-tab')) &&
      !el.classList.contains('mn-icon-button') &&
      rect.height > 0 &&
      (el.textContent ?? '').trim().length > 2
    ) {
      let wrappedLines = 1;
      if (typeof doc.createRange === 'function' && typeof doc.createTreeWalker === 'function') {
        const lineTops: number[] = [];
        const walker = doc.createTreeWalker(el, 4 /* NodeFilter.SHOW_TEXT */);
        let tn: Node | null;
        while ((tn = walker.nextNode())) {
          if (!tn.textContent?.trim()) continue;
          const range = doc.createRange();
          range.selectNodeContents(tn);
          for (const box of Array.from(range.getClientRects())) {
            if (box.width < 1 || box.height < 1) continue;
            if (!lineTops.some((y) => Math.abs(y - box.top) < Math.max(6, box.height * 0.55))) {
              lineTops.push(box.top);
            }
          }
        }
        wrappedLines = lineTops.length;
      }
      if (wrappedLines > 1) {
        ctaWrapCount++;
        issues.push({
          id: `audit-${++issueSeq}`,
          severity: 'warning',
          category: 'typography',
          title: 'Etiqueta de CTA envuelta en múltiples líneas',
          detail: `${buildShortSelector(el)} envuelve su etiqueta en ${wrappedLines} líneas (${Math.round(rect.height)}px de alto).`,
          selector: buildShortSelector(el),
          rect: toRectBox(rect),
        });
      }
    }

    // Corner-squash guard: mixing >=9000px pill corner with small inner corners triggers CSS radius scaling bug
    if (squashCount < 3) {
      const radii = [
        parsePx(cs.borderTopLeftRadius),
        parsePx(cs.borderTopRightRadius),
        parsePx(cs.borderBottomRightRadius),
        parsePx(cs.borderBottomLeftRadius),
      ];
      const hasGiant = radii.some((r) => r >= 5000);
      const hasSmall = radii.some((r) => r > 0 && r <= 24);
      if (hasGiant && hasSmall) {
        squashCount++;
        issues.push({
          id: `audit-${++issueSeq}`,
          severity: 'warning',
          category: 'layout',
          title: 'Riesgo de corner-squash (9999px mixto)',
          detail: `${buildShortSelector(el)} mezcla radios >=5000px con esquinas pequeñas; usa calc(height / 2).`,
          selector: buildShortSelector(el),
          rect: toRectBox(rect),
        });
      }
    }

    // Focus-ring clipping guard: ancestor overflow:hidden with 0 padding flush to interactive edge
    if (focusClipCount < 3 && el.parentElement) {
      const pcs = win.getComputedStyle(el.parentElement);
      if (pcs.overflow === 'hidden' || pcs.overflow === 'clip') {
        const pr = el.parentElement.getBoundingClientRect();
        if (
          pr.width > 0 &&
          pr.height > 0 &&
          (Math.abs(rect.left - pr.left) < 1 || Math.abs(rect.top - pr.top) < 1) &&
          parsePx(cs.outlineOffset) >= 0
        ) {
          focusClipCount++;
          issues.push({
            id: `audit-${++issueSeq}`,
            severity: 'info',
            category: 'a11y',
            title: 'Posible recorte de focus ring',
            detail: `${buildShortSelector(el)} está pegado al borde de ${buildShortSelector(el.parentElement)} con overflow:${pcs.overflow}.`,
            selector: buildShortSelector(el),
            rect: toRectBox(rect),
          });
        }
      }
    }

    // Hit-occlusion check via elementFromPoint (only when supported with real layout coordinates)
    if (
      occlusionCount < 3 &&
      typeof doc.elementFromPoint === 'function' &&
      rect.left >= 0 &&
      rect.top >= 0 &&
      rect.right <= viewportWidth &&
      rect.bottom <= viewportHeight
    ) {
      const hit = doc.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
      const isAppChrome = Boolean(
        hit?.closest('.mn-nav-bar, .mn-app-bar, .mn-fab, .sc-fab-dock, [data-mn-docked]'),
      );
      if (
        hit &&
        hit !== el &&
        !el.contains(hit) &&
        !hit.contains(el) &&
        hit !== doc.body &&
        hit !== doc.documentElement &&
        !isAppChrome
      ) {
        occlusionCount++;
        issues.push({
          id: `audit-${++issueSeq}`,
          severity: 'warning',
          category: 'overlap',
          title: 'Control ocluido por otra capa',
          detail: `${buildShortSelector(el)} está cubierto en su centro por ${buildShortSelector(hit)}.`,
          selector: buildShortSelector(el),
          rect: toRectBox(rect),
        });
      }
    }
  }

  // 9. Large Fixed/Sticky Layer & Safe-Area Check
  let fixedCount = 0;
  let safeCount = 0;
  const safeTopPx = parsePx(win.getComputedStyle(docEl).getPropertyValue('--mn-safe-top'));
  const safeBotPx = parsePx(win.getComputedStyle(docEl).getPropertyValue('--mn-safe-bottom'));
  for (const el of root.querySelectorAll('*')) {
    const cs = win.getComputedStyle(el);
    if (cs.position !== 'fixed' && cs.position !== 'sticky') continue;
    if (!isVisibleElement(el, cs)) continue;
    const r = el.getBoundingClientRect();
    if (
      fixedCount < 2 &&
      viewportHeight <= 520 &&
      r.width >= viewportWidth * 0.6 &&
      r.height >= viewportHeight * 0.35 &&
      el.tagName !== 'DIALOG'
    ) {
      fixedCount++;
      issues.push({
        id: `audit-${++issueSeq}`,
        severity: 'warning',
        category: 'layout',
        title: `Capa ${cs.position} demasiado alta en landscape (${Math.round(r.height)}px)`,
        detail: `${buildShortSelector(el)} ocupa >35% de la altura útil (${viewportHeight}px).`,
        selector: buildShortSelector(el),
        rect: toRectBox(r),
      });
    }
    if (safeCount < 2 && safeTopPx > 8 && r.top <= 2 && parsePx(cs.paddingTop) < safeTopPx * 0.5) {
      safeCount++;
      issues.push({
        id: `audit-${++issueSeq}`,
        severity: 'warning',
        category: 'layout',
        title: 'Barra superior sin holgura Safe-Area',
        detail: `${buildShortSelector(el)} está en y=0 con --mn-safe-top=${safeTopPx}px.`,
        selector: buildShortSelector(el),
        rect: toRectBox(r),
      });
    }
    if (safeCount < 2 && safeBotPx > 8 && Math.abs(viewportHeight - r.bottom) <= 2 && parsePx(cs.paddingBottom) < safeBotPx * 0.5) {
      safeCount++;
      issues.push({
        id: `audit-${++issueSeq}`,
        severity: 'warning',
        category: 'layout',
        title: 'Barra inferior sin holgura Safe-Area',
        detail: `${buildShortSelector(el)} toca el borde inferior con --mn-safe-bottom=${safeBotPx}px.`,
        selector: buildShortSelector(el),
        rect: toRectBox(r),
      });
    }
  }

  // 10. Aria-Live outside open Modal Dialog + Reduced-Motion & Layout Animation Perf
  const openModal = doc.querySelector('dialog[open]');
  if (openModal) {
    for (const lr of doc.querySelectorAll('[aria-live]')) {
      if (!openModal.contains(lr) && lr.textContent?.trim()) {
        issues.push({
          id: `audit-${++issueSeq}`,
          severity: 'warning',
          category: 'a11y',
          title: 'Región aria-live fuera de <dialog> modal',
          detail: `${buildShortSelector(lr)} quedará inert bajo showModal(); móntala dentro del diálogo.`,
          selector: buildShortSelector(lr),
          rect: { x: 0, y: 0, width: viewportWidth, height: 32 },
        });
        break;
      }
    }
  }

  const isReducedMotion =
    docEl.getAttribute('data-mn-motion') === 'reduced' ||
    Boolean(win.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  if (typeof doc.getAnimations === 'function') {
    const layoutProps = new Set(['width', 'height', 'top', 'left', 'right', 'bottom', 'margin', 'padding']);
    let perfCount = 0;
    let redCount = 0;
    for (const anim of doc.getAnimations()) {
      if (anim.playState !== 'running') continue;
      const eff = anim.effect as KeyframeEffect | null;
      const timing = eff?.getComputedTiming?.();
      const dur = typeof timing?.duration === 'number' ? timing.duration : 0;
      if (isReducedMotion && redCount < 2 && dur > 150) {
        redCount++;
        const target = eff?.target instanceof Element ? eff.target : root;
        issues.push({
          id: `audit-${++issueSeq}`,
          severity: 'warning',
          category: 'motion',
          title: `Animación larga en reduced-motion (${Math.round(dur)}ms)`,
          detail: `${buildShortSelector(target)} mantiene una animación >150ms con prefers-reduced-motion.`,
          selector: buildShortSelector(target),
          rect: toRectBox(target.getBoundingClientRect()),
        });
      }
      if (perfCount < 2 && typeof eff?.getKeyframes === 'function') {
        const kfs = eff.getKeyframes();
        const badProp = kfs.flatMap((k) => Object.keys(k)).find((p) => layoutProps.has(p));
        if (badProp) {
          perfCount++;
          const target = eff.target instanceof Element ? eff.target : root;
          issues.push({
            id: `audit-${++issueSeq}`,
            severity: 'info',
            category: 'motion',
            title: `Animación de propiedad de layout (${badProp})`,
            detail: `${buildShortSelector(target)} anima "${badProp}" en vez de transform/opacity.`,
            selector: buildShortSelector(target),
            rect: toRectBox(target.getBoundingClientRect()),
          });
        }
      }
    }
  }

  const cappedIssues = issues.slice(0, 36);
  const summary: Record<AuditIssueCategory, number> = {
    overflow: 0,
    'touch-target': 0,
    'text-clip': 0,
    contrast: 0,
    a11y: 0,
    overlap: 0,
    typography: 0,
    layout: 0,
    motion: 0,
  };
  let errors = 0;
  let warnings = 0;
  for (const iss of cappedIssues) {
    summary[iss.category] = (summary[iss.category] ?? 0) + 1;
    if (iss.severity === 'error') errors++;
    else if (iss.severity === 'warning') warnings++;
  }
  const score = Math.max(0, Math.min(100, 100 - errors * 15 - warnings * 4));
  const focusOrder = collectFocusOrder(root, doc, win);

  return {
    viewportWidth,
    viewportHeight,
    scrollWidth,
    scrollHeight,
    overflowX,
    windowSizeClass,
    componentCount,
    interactiveCount,
    score,
    summary,
    focusOrder,
    issues: cappedIssues,
    timestamp: Date.now(),
  };
}

/**
 * Inspects the element at viewport coordinates (x, y) inside the artboard's Document,
 * returning Figma Dev-Mode geometry, box model, typography, colors, WCAG contrast, touch target & ARIA.
 */
export function inspectElementAtPoint(doc: Document, win: Window, x: number, y: number): InspectedElement | null {
  const el = doc.elementFromPoint?.(x, y);
  if (!el || el === doc.documentElement || el === doc.body) return null;

  const cs = win.getComputedStyle(el);
  const rect = el.getBoundingClientRect();

  const margin: BoxSpacing = {
    top: parsePx(cs.marginTop),
    right: parsePx(cs.marginRight),
    bottom: parsePx(cs.marginBottom),
    left: parsePx(cs.marginLeft),
  };
  const border: BoxSpacing = {
    top: parsePx(cs.borderTopWidth),
    right: parsePx(cs.borderRightWidth),
    bottom: parsePx(cs.borderBottomWidth),
    left: parsePx(cs.borderLeftWidth),
  };
  const padding: BoxSpacing = {
    top: parsePx(cs.paddingTop),
    right: parsePx(cs.paddingRight),
    bottom: parsePx(cs.paddingBottom),
    left: parsePx(cs.paddingLeft),
  };

  const interactive = el.matches(INTERACTIVE_SELECTOR);
  const touch = measureEffectiveTouchTarget(el, win, rect);
  const contrast = evaluateElementContrast(el, cs, doc, win) ?? undefined;

  const aria: Record<string, string> = {};
  for (const attr of Array.from(el.attributes)) {
    if (attr.name === 'role' || attr.name.startsWith('aria-') || attr.name.startsWith('data-mn-')) {
      aria[attr.name] = attr.value || 'true';
    }
  }

  const textPreview = (el.textContent ?? '').replace(/\s+/g, ' ').trim().slice(0, 80);

  return {
    selector: buildShortSelector(el),
    tagName: el.tagName.toLowerCase(),
    classes: Array.from(el.classList),
    rect: toRectBox(rect),
    margin,
    border,
    padding,
    typography: {
      fontFamily: cs.fontFamily.split(',')[0]?.replace(/['"]/g, '').trim() || cs.fontFamily,
      fontSize: cs.fontSize,
      lineHeight: cs.lineHeight,
      fontWeight: cs.fontWeight,
      letterSpacing: cs.letterSpacing,
    },
    colors: {
      color: cs.color,
      backgroundColor: cs.backgroundColor,
      borderColor: cs.borderColor,
    },
    contrast,
    borderRadius: cs.borderRadius,
    boxShadow: cs.boxShadow === 'none' ? 'none' : cs.boxShadow,
    display: cs.display,
    position: cs.position,
    touchTarget: {
      interactive,
      width: touch.width,
      height: touch.height,
      passes: !interactive || (touch.width >= 48 && touch.height >= 48),
      viaPseudo: touch.viaPseudo,
    },
    aria,
    textPreview,
  };
}
