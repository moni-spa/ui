/**
 * Layout measurement for the capture stage.
 *
 * Builds a deterministic, JSON-serializable model of ONE specimen: the root element box plus
 * every visible sub-element box (icons, labels, controls, tracks, badges, text runs…) in px CSS
 * relative to the root's top-left corner, with centers, centering deltas vs the root center,
 * insets, content bounding box and a curated set of annotated boxes for the overlays.
 *
 * Measured with the camera transform disabled (viewport coordinates === world coordinates).
 */

import type {
  BoxKind,
  LayoutBoxModel,
  LayoutContentModel,
  LayoutManifest,
  LayoutModel,
  Specimen,
} from './types.ts';

export const LAYOUT_TOLERANCE_PX = 0.5;
const MAX_ANNOTATED = 12;
/** Direct text runs almost identical to their parent box are skipped (no extra information). */
const TEXT_CONTAIN_TOL = 2.5;
const SVG_NS = 'http://www.w3.org/2000/svg';

const SKIP_TAGS = new Set([
  'script',
  'style',
  'template',
  'link',
  'meta',
  'br',
  'wbr',
  'source',
  'track',
  'noscript',
  'option',
  'optgroup',
  'title',
]);
const CONTROL_TAGS = new Set(['button', 'input', 'select', 'textarea', 'a', 'summary']);
const CONTROL_ROLES = new Set([
  'button',
  'tab',
  'menuitem',
  'menuitemradio',
  'menuitemcheckbox',
  'checkbox',
  'radio',
  'switch',
  'slider',
  'combobox',
  'spinbutton',
  'option',
  'searchbox',
  'textbox',
]);
const STRUCTURAL_KEYWORDS =
  /(badge|handle|thumb|track|indicator|avatar|icon|prefix|suffix|leading|trailing|divider|label|supporting|headline|bubble|dot|marker|field-box|body|actions|title)/i;

const round2 = (n: number): number => Math.round(n * 100) / 100;
const collapse = (s: string): string => s.replace(/\s+/g, ' ').trim();

interface BoxDraft {
  index: number;
  depth: number;
  kind: BoxKind;
  name: string;
  tag: string;
  cls: string;
  text: string;
  ownText: string;
  x: number;
  y: number;
  w: number;
  h: number;
  leaf: boolean;
  icon: boolean;
  flow: boolean;
  virtual: boolean;
  semantic: number;
  /** Effective overflow clip (root-local px) inherited when the box was measured. */
  clip: { x1: number; y1: number; x2: number; y2: number } | null;
}

function ownTextOf(el: Element): string {
  let out = '';
  for (const node of el.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) out += ` ${node.textContent ?? ''}`;
  }
  return collapse(out).slice(0, 40);
}

function classList(cls: string): string[] {
  return cls.split(/\s+/).filter(Boolean);
}

function deriveName(tag: string, cls: string, kind: BoxKind): string {
  if (kind === 'root') return 'elemento';
  if (kind === 'icon') return 'icono';
  const tokens = classList(cls)
    .map((t) => t.replace(/^mn-/, ''))
    .filter((t) => t && t !== tag && !/^(emphasized|expressive|standard)$/i.test(t));
  if (tokens.length > 0) {
    let best = tokens[0]!;
    for (const t of tokens) if (t.length >= best.length) best = t;
    return best;
  }
  if (kind === 'text') return 'texto';
  return tag;
}

function semanticScore(tag: string, cls: string, ownText: string): number {
  let s = 0;
  if (tag === 'svg') s += 5;
  else if (tag === 'button' || tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'a') s += 4;
  if (/(^|\s)mn-/.test(cls)) s += 2;
  else if (cls.trim()) s += 1;
  if (ownText) s += 1;
  return s;
}

function isControl(el: Element, tag: string): boolean {
  if (CONTROL_TAGS.has(tag)) {
    if (tag === 'input') {
      const type = (el.getAttribute('type') || 'text').toLowerCase();
      if (type === 'hidden') return false;
    }
    return true;
  }
  const role = el.getAttribute('role');
  return role ? CONTROL_ROLES.has(role.toLowerCase()) : false;
}

function classifyKind(el: Element, tag: string, ownText: string, name: string): BoxKind {
  if (isControl(el, tag)) return 'control';
  if (!ownText) return 'box';
  // Badges / avatars are small containers with their own text: keep them as structural boxes.
  if (/(badge|avatar)/i.test(name)) return 'box';
  return 'text';
}

function isSvgElement(el: Element): boolean {
  return el.namespaceURI === SVG_NS || (typeof SVGElement !== 'undefined' && el instanceof SVGElement);
}

function elementChildren(el: Element): Element[] {
  return Array.from(el.children).filter((c) => !SKIP_TAGS.has(c.tagName.toLowerCase()));
}

/** A transparent wrapper without a class of the library and with a single child only holds the piece. */
function isScaffoldWrapper(el: Element, cs: CSSStyleDeclaration, ownText: string): boolean {
  if (el.getAttribute('data-cap') === 'el') return false;
  const tag = el.tagName.toLowerCase();
  if (SKIP_TAGS.has(tag) || isSvgElement(el)) return false;
  const cls = el.getAttribute('class') ?? '';
  if (/(^|\s)mn-/.test(cls)) return false;
  if (ownText) return false;
  if (el.children.length === 0) return false;
  const bg = cs.backgroundColor;
  const hasBg = Boolean(bg) && bg !== 'transparent' && !/rgba?\([^)]*,\s*0(?:\.0+)?\)\s*$/.test(bg);
  const hasImg = Boolean(cs.backgroundImage) && cs.backgroundImage !== 'none';
  const hasBorder = (['Top', 'Right', 'Bottom', 'Left'] as const).some((side) => {
    const w = Number.parseFloat((cs as unknown as Record<string, string>)[`border${side}Width`] ?? '0');
    return Number.isFinite(w) && w > 0.01;
  });
  const hasShadow = Boolean(cs.boxShadow) && cs.boxShadow !== 'none';
  return !hasBg && !hasImg && !hasBorder && !hasShadow;
}

function primaryRootElements(content: HTMLElement): Element[] {
  let roots = elementChildren(content);
  if (roots.length === 0) return [content];
  for (let guard = 0; guard < 8; guard++) {
    if (roots.length !== 1) break;
    const only = roots[0]!;
    const cs = getComputedStyle(only);
    if (!isScaffoldWrapper(only, cs, ownTextOf(only))) break;
    const kids = elementChildren(only);
    if (kids.length !== 1) break;
    roots = kids;
  }
  return roots;
}

function resolveMeasureRoots(content: HTMLElement, measure: string): Element[] {
  const selectors = measure
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const all = new Set<Element>();
  for (const sel of selectors) {
    const els = sel === '#cap-content' ? [content] : Array.from(document.querySelectorAll<Element>(sel));
    for (const el of els) {
      if (el === content || content.contains(el)) all.add(el);
    }
  }
  const list = [...all];
  const outermost = list.filter((el) => !list.some((o) => o !== el && o.contains(el)));
  return outermost.length > 0 ? outermost : [content];
}

interface ViewRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

function unionRect(rects: Iterable<ViewRect>): ViewRect | null {
  let left = Number.POSITIVE_INFINITY;
  let top = Number.POSITIVE_INFINITY;
  let right = Number.NEGATIVE_INFINITY;
  let bottom = Number.NEGATIVE_INFINITY;
  let found = false;
  for (const r of rects) {
    if (!(r.width > 0) || !(r.height > 0)) continue;
    found = true;
    left = Math.min(left, r.left);
    top = Math.min(top, r.top);
    right = Math.max(right, r.left + r.width);
    bottom = Math.max(bottom, r.top + r.height);
  }
  if (!found) return null;
  return { left, top, width: right - left, height: bottom - top };
}

function textRectOf(node: Text): ViewRect | null {
  const range = document.createRange();
  range.selectNodeContents(node);
  const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0.05 && r.height > 0.05);
  range.detach?.();
  return unionRect(rects);
}

interface ClipRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const CLIPPING_OVERFLOW = new Set(['hidden', 'clip', 'scroll', 'auto']);

function clipRectOf(el: Element, cs: CSSStyleDeclaration, rect: ViewRect): ClipRect | null {
  void el;
  const clipsX = CLIPPING_OVERFLOW.has(cs.overflowX);
  const clipsY = CLIPPING_OVERFLOW.has(cs.overflowY);
  if (!clipsX && !clipsY) return null;
  return { left: rect.left, top: rect.top, right: rect.left + rect.width, bottom: rect.top + rect.height };
}

function intersectClip(a: ClipRect | null, b: ClipRect): ClipRect | null {
  if (!a) return b;
  const left = Math.max(a.left, b.left);
  const top = Math.max(a.top, b.top);
  const right = Math.min(a.right, b.right);
  const bottom = Math.min(a.bottom, b.bottom);
  if (right - left < 0.05 || bottom - top < 0.05) return null;
  return { left, top, right, bottom };
}

function intersectsClip(rect: ViewRect, clip: ClipRect): boolean {
  return (
    rect.left + rect.width > clip.left + 0.05 &&
    rect.left < clip.right - 0.05 &&
    rect.top + rect.height > clip.top + 0.05 &&
    rect.top < clip.bottom - 0.05
  );
}

function scoreBox(draft: BoxDraft, boxes: readonly BoxDraft[]): number {
  let score = draft.kind === 'icon' ? 60 : draft.kind === 'control' ? 42 : draft.kind === 'text' ? 34 : 18;
  if (STRUCTURAL_KEYWORDS.test(draft.name)) score += 14;
  if (draft.depth === 1) score += 10;
  else if (draft.depth === 2) score += 4;
  if (draft.leaf) score += 5;
  if (!draft.flow) score += 8;
  if (draft.ownText && draft.kind !== 'text' && draft.kind !== 'control') score += 4;
  if (draft.virtual) score += 2;
  // Repeated identical siblings (calendar cells, long lists) lose priority after the 3rd one.
  const signature = `${draft.tag}|${draft.cls}`;
  let prior = 0;
  for (let i = 1; i < draft.index; i++) {
    const other = boxes[i]!;
    if (`${other.tag}|${other.cls}` === signature) prior++;
  }
  if (prior >= 8) score -= 36;
  else if (prior >= 4) score -= 22;
  else if (prior >= 2) score -= 10;
  return score;
}

/**
 * Measure the layout model. MUST be called while the camera transform is `none`
 * (so getBoundingClientRect coordinates are world coordinates).
 */
export function measureLayoutModel(
  content: HTMLElement,
  spec: Specimen,
  fallback: { x: number; y: number; width: number; height: number },
): LayoutModel {
  const rootEls = spec.measure ? resolveMeasureRoots(content, spec.measure) : primaryRootElements(content);
  const rootRects = rootEls.map((el) => el.getBoundingClientRect());
  const rootRect = unionRect(rootRects) ?? {
    left: fallback.x,
    top: fallback.y,
    width: fallback.width,
    height: fallback.height,
  };
  const W = rootRect.width;
  const H = rootRect.height;

  const firstRoot = rootEls[0] ?? content;
  const rootTag = rootEls.length === 1 ? firstRoot.tagName.toLowerCase() : `grupo(${rootEls.length})`;
  const rootCls = rootEls.length === 1 ? collapse(firstRoot.getAttribute('class') ?? '') : '';
  const rootOwn = rootEls.length === 1 ? ownTextOf(firstRoot) : '';

  const drafts: BoxDraft[] = [
    {
      index: 0,
      depth: 0,
      kind: 'root',
      name: 'elemento',
      tag: rootTag,
      cls: rootCls,
      text: '',
      ownText: rootOwn,
      x: 0,
      y: 0,
      w: W,
      h: H,
      leaf: true,
      icon: false,
      flow: true,
      virtual: false,
      semantic: rootEls.length === 1 ? semanticScore(rootTag, rootCls, rootOwn) : 0,
      clip: null,
    },
  ];
  const rootDraft = drafts[0]!;

  const localRect = (r: ViewRect): { x: number; y: number; w: number; h: number } => ({
    x: r.left - rootRect.left,
    y: r.top - rootRect.top,
    w: r.width,
    h: r.height,
  });

  /** A text run almost coincident with its parent box adds no information (padding > tolerance keeps it). */
  const fillsParent = (r: { x: number; y: number; w: number; h: number }, parent: BoxDraft, tol: number): boolean =>
    Math.abs(r.x - parent.x) <= tol &&
    Math.abs(r.y - parent.y) <= tol &&
    Math.abs(r.x + r.w - (parent.x + parent.w)) <= tol &&
    Math.abs(r.y + r.h - (parent.y + parent.h)) <= tol;

  const rootClip = (() => {
    if (rootEls.length !== 1) return null;
    const el = rootEls[0]!;
    const cs = getComputedStyle(el);
    return clipRectOf(el, cs, rootRect);
  })();

  const localClipOf = (clip: ClipRect | null): BoxDraft['clip'] =>
    clip
      ? {
          x1: clip.left - rootRect.left,
          y1: clip.top - rootRect.top,
          x2: clip.right - rootRect.left,
          y2: clip.bottom - rootRect.top,
        }
      : null;

  const walkText = (node: Text, parent: BoxDraft, flow: boolean, clip: ClipRect | null): void => {
    const raw = node.textContent ?? '';
    const text = collapse(raw);
    if (!text) return;
    const tr = textRectOf(node);
    if (!tr) return;
    if (clip && !intersectsClip(tr, clip)) return;
    const lr = localRect(tr);
    if (lr.w < 0.5 || lr.h < 0.5) return;
    if (fillsParent(lr, parent, TEXT_CONTAIN_TOL)) return;
    const draft: BoxDraft = {
      index: drafts.length,
      depth: parent.depth + 1,
      kind: 'text',
      name: 'texto',
      tag: '#text',
      cls: '',
      text: text.slice(0, 40),
      ownText: text.slice(0, 40),
      ...lr,
      leaf: true,
      icon: false,
      flow,
      virtual: true,
      semantic: 1,
      clip: localClipOf(clip),
    };
    drafts.push(draft);
    parent.leaf = false;
  };

  const walkElement = (el: Element, parent: BoxDraft, parentFlow: boolean, parentClip: ClipRect | null): void => {
    const tag = el.tagName.toLowerCase();
    if (SKIP_TAGS.has(tag)) return;
    if (el.getAttribute('aria-hidden') === 'true' && tag === 'input') return;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.visibility === 'collapse') return;
    if (cs.contentVisibility === 'hidden') return;
    const opacity = Number.parseFloat(cs.opacity);
    if (Number.isFinite(opacity) && opacity < 0.05) return;

    // Closed <details>: only its first <summary> is rendered.
    const closedDetails = tag === 'details' && !el.hasAttribute('open');

    if (isSvgElement(el)) {
      if (tag !== 'svg') return;
      const r = el.getBoundingClientRect();
      if (r.width < 0.5 || r.height < 0.5) return;
      if (parentClip && !intersectsClip(r, parentClip)) return;
      const lr = localRect(r);
      const cls = collapse(el.getAttribute('class') ?? '');
      const draft: BoxDraft = {
        index: drafts.length,
        depth: parent.depth + 1,
        kind: 'icon',
        name: 'icono',
        tag: 'svg',
        cls,
        text: '',
        ownText: '',
        ...lr,
        leaf: true,
        icon: true,
        flow: parentFlow,
        virtual: false,
        semantic: 5,
        clip: localClipOf(parentClip),
      };
      drafts.push(draft);
      parent.leaf = false;
      return;
    }

    const ownText = ownTextOf(el);
    const cls = collapse(el.getAttribute('class') ?? '');
    const flow = parentFlow && cs.position !== 'absolute' && cs.position !== 'fixed';
    const rect = el.getBoundingClientRect();
    const ownClip = clipRectOf(el, cs, rect);
    const clip = ownClip ? intersectClip(parentClip, ownClip) : parentClip;
    if (ownClip && clip === null) return;

    const recurseChildren = (kept: BoxDraft, childFlow: boolean, childClip: ClipRect | null): void => {
      let summarySeen = false;
      for (const node of Array.from(el.childNodes)) {
        if (node.nodeType === Node.TEXT_NODE) {
          if (!closedDetails) walkText(node as Text, kept, childFlow, childClip);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          const child = node as Element;
          if (closedDetails) {
            if (summarySeen || child.tagName.toLowerCase() !== 'summary') continue;
            summarySeen = true;
          }
          walkElement(child, kept, childFlow, childClip);
        }
      }
    };

    if (cs.display === 'contents') {
      recurseChildren(parent, flow, parentClip);
      return;
    }

    if (rect.width < 0.5 || rect.height < 0.5) {
      // Zero-size wrapper may still hold positioned children.
      recurseChildren(parent, flow, parentClip);
      return;
    }

    if (parentClip && !intersectsClip(rect, parentClip)) {
      // Completely clipped by an ancestor with overflow hidden/auto/scroll: invisible, skip subtree.
      return;
    }

    const lr = localRect(rect);
    const semantic = semanticScore(tag, cls, ownText);
    const sameAsParent =
      Math.abs(lr.x - parent.x) <= 0.5 &&
      Math.abs(lr.y - parent.y) <= 0.5 &&
      Math.abs(lr.w - parent.w) <= 0.5 &&
      Math.abs(lr.h - parent.h) <= 0.5;

    if (sameAsParent) {
      // Redundant wrapper with identical rect: keep the more semantic node's identity.
      if (semantic > parent.semantic) {
        parent.semantic = semantic;
        parent.tag = tag;
        parent.cls = cls;
        if (parent.index === 0) {
          parent.name = 'elemento';
          parent.kind = 'root';
          parent.ownText = ownText;
        } else {
          const mergedName = deriveName(tag, cls, ownText ? 'text' : 'box');
          parent.kind = classifyKind(el, tag, ownText, mergedName);
          parent.name = mergedName;
          parent.text = ownText;
          parent.ownText = ownText;
          parent.icon = false;
        }
      }
      recurseChildren(parent, flow, clip);
      return;
    }

    const kind = classifyKind(el, tag, ownText, deriveName(tag, cls, ownText ? 'text' : 'box'));
    const draft: BoxDraft = {
      index: drafts.length,
      depth: parent.depth + 1,
      kind,
      name: deriveName(tag, cls, kind),
      tag,
      cls,
      text: ownText,
      ownText,
      ...lr,
      leaf: true,
      icon: false,
      flow,
      virtual: false,
      semantic,
      clip: localClipOf(clip),
    };
    drafts.push(draft);
    parent.leaf = false;

    if (tag === 'input' || tag === 'select' || tag === 'textarea' || tag === 'img' || tag === 'hr' || tag === 'video') {
      return;
    }
    recurseChildren(draft, flow, clip);
  };

  // Root metadata enrichment + walk children of each root element.
  for (const rootEl of rootEls) {
    if (rootEls.length === 1) {
      const semantic = semanticScore(rootTag, rootCls, rootOwn);
      if (semantic > rootDraft.semantic) rootDraft.semantic = semantic;
    }
    // Root's own position is the reference frame: children inherit flow from the root (true).
    const rootClosedDetails = rootEl.tagName.toLowerCase() === 'details' && !rootEl.hasAttribute('open');
    let summarySeen = false;
    for (const node of Array.from(rootEl.childNodes)) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!rootClosedDetails) walkText(node as Text, rootDraft, true, rootClip);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const child = node as Element;
        if (rootClosedDetails) {
          if (summarySeen || child.tagName.toLowerCase() !== 'summary') continue;
          summarySeen = true;
        }
        walkElement(child, rootDraft, true, rootClip);
      }
    }
  }

  const rootCx = W / 2;
  const rootCy = H / 2;

  const boxes: LayoutBoxModel[] = drafts.map((d) => {
    const cx = d.x + d.w / 2;
    const cy = d.y + d.h / 2;
    const dx = round2(cx - rootCx);
    const dy = round2(cy - rootCy);
    const roundedCx = round2(cx);
    const roundedCy = round2(cy);
    return {
      index: d.index,
      depth: d.depth,
      kind: d.kind,
      name: d.name,
      tag: d.tag,
      cls: d.cls,
      text: d.text,
      x: round2(d.x),
      y: round2(d.y),
      w: round2(d.w),
      h: round2(d.h),
      cx: roundedCx,
      cy: roundedCy,
      dx,
      dy,
      centered: d.index === 0 ? true : Math.abs(dx) <= LAYOUT_TOLERANCE_PX && Math.abs(dy) <= LAYOUT_TOLERANCE_PX,
      insets: {
        l: round2(d.x),
        t: round2(d.y),
        r: round2(W - (d.x + d.w)),
        b: round2(H - (d.y + d.h)),
      },
      leaf: d.leaf,
      icon: d.icon,
      flow: d.flow,
      virtual: d.virtual,
      annotated: false,
      number: null,
    };
  });

  // Root box values (already zeroed by construction, rounded for consistency).
  boxes[0] = {
    ...boxes[0]!,
    x: 0,
    y: 0,
    w: round2(W),
    h: round2(H),
    cx: round2(rootCx),
    cy: round2(rootCy),
    dx: 0,
    dy: 0,
    centered: true,
    insets: { l: 0, t: 0, r: 0, b: 0 },
    annotated: true,
    number: 0,
  };

  // Content bbox: union of in-flow leaf boxes (text runs, icons, controls, track parts…).
  // If every leaf is out of flow (absolutely positioned sliders/carousels), fall back to all leaves.
  let contributors = boxes.filter((b) => b.index > 0 && b.leaf && b.flow);
  if (contributors.length === 0) contributors = boxes.filter((b) => b.index > 0 && b.leaf);
  let contentModel: LayoutContentModel;
  if (contributors.length === 0) {
    contentModel = {
      x: 0,
      y: 0,
      w: round2(W),
      h: round2(H),
      cx: round2(rootCx),
      cy: round2(rootCy),
      dx: 0,
      dy: 0,
      centered: true,
      count: 0,
    };
  } else {
    let left = Number.POSITIVE_INFINITY;
    let top = Number.POSITIVE_INFINITY;
    let right = Number.NEGATIVE_INFINITY;
    let bottom = Number.NEGATIVE_INFINITY;
    let count = 0;
    for (const b of contributors) {
      // Boxes clipped by an overflow ancestor contribute only their visible part.
      const clip = drafts[b.index]?.clip ?? null;
      let x1 = b.x;
      let y1 = b.y;
      let x2 = b.x + b.w;
      let y2 = b.y + b.h;
      if (clip) {
        x1 = Math.max(x1, clip.x1);
        y1 = Math.max(y1, clip.y1);
        x2 = Math.min(x2, clip.x2);
        y2 = Math.min(y2, clip.y2);
      }
      if (x2 - x1 < 0.01 || y2 - y1 < 0.01) continue;
      count++;
      left = Math.min(left, x1);
      top = Math.min(top, y1);
      right = Math.max(right, x2);
      bottom = Math.max(bottom, y2);
    }
    if (count === 0) {
      contentModel = {
        x: 0,
        y: 0,
        w: round2(W),
        h: round2(H),
        cx: round2(rootCx),
        cy: round2(rootCy),
        dx: 0,
        dy: 0,
        centered: true,
        count: 0,
      };
    } else {
      const w = round2(right - left);
      const h = round2(bottom - top);
      const cx = round2(left + w / 2);
      const cy = round2(top + h / 2);
      const dx = round2(cx - rootCx);
      const dy = round2(cy - rootCy);
      contentModel = {
        x: round2(left),
        y: round2(top),
        w,
        h,
        cx,
        cy,
        dx,
        dy,
        centered: Math.abs(dx) <= LAYOUT_TOLERANCE_PX && Math.abs(dy) <= LAYOUT_TOLERANCE_PX,
        count,
      };
    }
  }

  // Annotated selection (root + up to MAX_ANNOTATED highest-scoring boxes, numbered in DOM order).
  const candidates = drafts
    .slice(1)
    .map((d) => ({ draft: d, score: scoreBox(d, drafts) }))
    .sort((a, b) => b.score - a.score || a.draft.index - b.draft.index)
    .slice(0, MAX_ANNOTATED)
    .sort((a, b) => a.draft.index - b.draft.index);
  for (let i = 0; i < candidates.length; i++) {
    const box = boxes[candidates[i]!.draft.index]!;
    box.annotated = true;
    box.number = i + 1;
  }
  const annotated = boxes.filter((b) => b.annotated);

  return {
    origin: { x: round2(rootRect.left), y: round2(rootRect.top) },
    root: boxes[0]!,
    boxes,
    annotated,
    content: contentModel,
    tolerancePx: LAYOUT_TOLERANCE_PX,
  };
}

/** Serializable layout summary stored per component in `manifest.json`. */
export function layoutToManifest(model: LayoutModel): LayoutManifest {
  return {
    origin: model.origin,
    size: { width: model.root.w, height: model.root.h },
    tolerancePx: model.tolerancePx,
    content: model.content,
    boxes: model.boxes,
  };
}
