/** Carousel with the arrangement of Jetpack Compose: how many items fit and how large each one is. */
import { isRtl, prefersReducedMotion } from '../a11y/index.ts';
import { readableText } from '../a11y/typeahead.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitValue } from '../events.ts';
import { createGestureRecognizer, type GestureOptions } from '../gestures/index.ts';
import { observeReducedMotion } from '../observers/index.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';
import { clamp } from './math.ts';

export type CarouselVariant =
  | 'multi-browse'
  | 'hero'
  | 'hero-centered'
  | 'uncontained'
  | 'uncontained-multi-aspect'
  | 'fullscreen';

export interface CarouselArrangement {
  readonly largeCount: number;
  readonly largeSize: number;
  readonly mediumCount: number;
  readonly mediumSize: number;
  readonly smallCount: number;
  readonly smallSize: number;
  readonly cost: number;
}

/**
 * Exact Compose M3 `Arrangement.kt` cost solver (with 10% medium flex) computing optimal
 * Large / Medium / Small keyline slot counts & sizes for a given viewport width.
 */
export function solveCarouselArrangement(
  viewportWidth: number,
  itemCount: number,
  variant: CarouselVariant = 'multi-browse',
  preferredItemWidth = 280,
  gap = 8,
  preferMedium = false,
): CarouselArrangement {
  const minSmall = 40;
  const maxSmall = 56;
  const V = Math.max(minSmall, viewportWidth);
  if (variant === 'fullscreen') {
    return { largeCount: 1, largeSize: V, mediumCount: 0, mediumSize: 0, smallCount: 0, smallSize: 0, cost: 0 };
  }
  const tL = Math.min(preferredItemWidth, V);
  const tS = clamp(tL / 3, minSmall, maxSmall);
  const tM = variant === 'multi-browse' ? (tL + tS) / 2 : 0;

  const smallCounts =
    variant === 'hero-centered' && itemCount >= 3
      ? [2]
      : itemCount <= 1 || V < 2 * minSmall
        ? [0]
        : [1];
  const mediumCounts = variant === 'multi-browse' ? [1, 0] : [0];
  const maxL = variant === 'hero-centered' ? 1 : Math.max(1, Math.ceil(V / Math.max(1, tL)));
  const minL =
    variant === 'hero-centered'
      ? 1
      : Math.max(1, Math.floor((V - tM - maxSmall * (smallCounts[0] ?? 0)) / Math.max(1, tL)));

  const evaluate = (allowedMediums: readonly number[]): CarouselArrangement | null => {
    let best: CarouselArrangement | null = null;
    let priority = 1;

    for (let nL = maxL; nL >= minL; nL--) {
      for (const nM of allowedMediums) {
        for (const nS of smallCounts) {
          const total = nL + nM + nS;
          if (total > Math.max(1, itemCount)) continue;
          const space = V - (total - 1) * gap;
          if (space <= 0) continue;

          const slack = space - nL * tL - nM * tM - nS * tS;
          const s = nS > 0 ? clamp(tS + slack / nS, minSmall, maxSmall) : 0;
          let L = (space - (nS + nM * 0.5) * s) / (nL + nM * 0.5);
          let M = nM > 0 ? (L + s) / 2 : 0;

          // 10% medium flex adjustment per Compose Arrangement.kt
          if (nM > 0 && M > 0) {
            const delta = Math.sign(tL - L) * Math.min(Math.abs(tL - L) * nL, 0.1 * M * nM);
            L += delta / nL;
            M -= delta / nM;
          }

          const valid =
            L > 0 &&
            L <= V &&
            (nM === 0 || L > M) &&
            (nS === 0 || (nM > 0 ? M > s : L > s));
          if (!valid) {
            priority++;
            continue;
          }

          const cost = Math.abs(tL - L) * priority;
          const tieBreak = best && Math.abs(cost - best.cost) < 1e-6 && preferMedium && nM > best.mediumCount;
          if (!best || cost < best.cost || tieBreak) {
            best = {
              largeCount: nL,
              largeSize: L,
              mediumCount: nM,
              mediumSize: M,
              smallCount: nS,
              smallSize: s,
              cost,
            };
          }
          priority++;
        }
      }
    }
    return best;
  };

  const best =
    (preferMedium && variant === 'multi-browse' && itemCount >= 3 ? evaluate([1]) : null) ??
    evaluate(mediumCounts);

  return (
    best ?? {
      largeCount: 1,
      largeSize: V,
      mediumCount: 0,
      mediumSize: 0,
      smallCount: 0,
      smallSize: 0,
      cost: 0,
    }
  );
}

export interface CarouselOptions extends EnhanceOptions {
  /** How many items show at once and how large each one is. By default, `multi-browse`. */
  variant?: CarouselVariant;
  /** `vertical` is only for `fullscreen`. */
  orientation?: 'horizontal' | 'vertical';
  /** The item in front at the start. By default, 0. */
  index?: number;
  /** Width to aim for in the large items, in pixels. By default, 280. */
  itemWidth?: number;
  /** Pixels between items. By default, 8, and 16 with `fullscreen`. */
  gap?: number;
  /** After the last one comes the first. */
  loop?: boolean;
  /** Scrolls endlessly in both directions, repeating items seamlessly when the end is reached. */
  infinite?: boolean;
  /** Milliseconds between slides. Without it, it only moves when asked to. */
  autoplayMs?: number;
  /** How soon a flick stops: more is sooner. By default, 2.6. */
  friction?: number;
  /** It moves with the trackpad, and with the wheel and Shift. By default, it does. */
  wheel?: boolean;
  /** Another item is in front. */
  onChange?: (detail: CarouselDetail) => void;
}

/** Detail of the `change` event of a carousel: the item in front. */
export interface CarouselDetail {
  index: number;
}

export type CarouselHandle = (() => void) & {
  /** Slides to an item, or jumps to it with `instant` or reduced motion. It fires `change` unless `silent`. */
  goTo: (index: number, how?: { instant?: boolean; silent?: boolean }) => void;
  /** Position of the item in front. The last ones never get there: they are in full view before. */
  getIndex: () => number;
  /** Measures everything again. A change of size, or of the items, already does it. */
  refresh: () => void;
};

/**
 * The arrows, Home and End go from item to item, and so does Tab when they have links or buttons. The one with
 * the focus always comes into view. Items can be added, removed or replaced at any time.
 */
export function enhanceCarousel(container: HTMLElement, options: CarouselOptions = {}): CarouselHandle {
  const prefix = options.prefix ?? getPrefix();
  const noop = Object.assign(() => {}, { goTo: () => {}, getIndex: () => 0, refresh: () => {} }) as CarouselHandle;
  const track = container.querySelector<HTMLElement>(sel('carousel-track', prefix));
  if (!track || !claim(container, 'carousel')) return noop;

  const { variant, orientation, index, itemWidth: preferred, loop, infinite, autoplayMs, wheel, ...given } = readOptions(
    container,
    options,
    {
      variant: 'multi-browse',
      orientation: 'horizontal',
      index: 0,
      itemWidth: 280,
      gap: Number,
      loop: false,
      infinite: false,
      autoplayMs: 0,
      friction: 2.6,
      wheel: true,
    },
    prefix,
  );
  const friction = clamp(given.friction, 0.8, 12);
  const gap = given.gap ?? (variant === 'fullscreen' ? 16 : 8);
  const freeScroll = variant === 'uncontained';
  const vertical = variant === 'fullscreen' && orientation === 'vertical';
  /** The browser is the one that scrolls: each item has its own size, or they go up and down. */
  const native = vertical || variant === 'uncontained-multi-aspect';
  const mod = (n: number, m: number) => ((n % m) + m) % m;

  const enhancedAttr = dataAttr('enhanced', prefix);
  const draggingAttr = dataAttr('dragging', prefix);
  container.setAttribute(enhancedAttr, '');
  track.style.gap = `${gap}px`;

  /** The attributes put on each element, to take them off at the end. */
  const written = new Map<HTMLElement, Set<string>>();
  /** Puts an attribute, unless the page has its own. */
  const write = (el: HTMLElement, name: string, value: string): boolean => {
    const ours = written.get(el) ?? new Set<string>();
    if (el.hasAttribute(name) && !ours.has(name)) return false;
    if (el.getAttribute(name) !== value) el.setAttribute(name, value);
    written.set(el, ours.add(name));
    return true;
  };
  const forget = (el: HTMLElement) => {
    written.get(el)?.forEach((name) => el.removeAttribute(name));
    written.delete(el);
    for (const property of ['width', 'order', '--_item-natural-w', '--_fade']) el.style.removeProperty(property);
  };

  write(container, 'role', 'region');
  write(container, 'aria-roledescription', getLabels().carousel);
  if (!container.hasAttribute('aria-labelledby')) write(container, 'aria-label', getLabels().carousel);

  let items: HTMLElement[] = [];
  let count = 0;
  /** Visual clones created only when `infinite` needs extra copies to keep the viewport seamless. */
  const clones = new Set<HTMLElement>();
  const cloneSource = new WeakMap<HTMLElement, HTMLElement>();
  let pool: HTMLElement[] = [];
  let firstAfterClone: HTMLElement | null = null;
  let nativeSpan = 0;
  let syncingClones = false;
  const cyclic = () => Boolean(infinite && !native && count > 1);
  const nativeInf = () => Boolean(infinite && native && count > 1);
  const wraps = () => Boolean(loop || (infinite && count > 1));
  const realIndexOf = (el: HTMLElement | null): number => (el ? items.indexOf(cloneSource.get(el) ?? el) : -1);
  const clearClones = () => {
    if (!clones.size) return;
    syncingClones = true;
    for (const c of clones) c.remove();
    clones.clear();
    firstAfterClone = null;
    nativeSpan = 0;
    pool = items;
    syncingClones = false;
  };
  const makeClone = (src: HTMLElement): HTMLElement => {
    const copy = src.cloneNode(true) as HTMLElement;
    copy.removeAttribute('id');
    for (const d of copy.querySelectorAll('[id]')) d.removeAttribute('id');
    copy.setAttribute('aria-hidden', 'true');
    copy.tabIndex = -1;
    clones.add(copy);
    cloneSource.set(copy, src);
    return copy;
  };
  /** Widths of the items at both ends of the step being drawn. */
  let wA: number[] = [];
  let wB: number[] = [];
  /** The item in front. */
  let focal = 0;
  let lastSelected = 0;

  /** The item that Tab gets to. */
  const setStop = (index: number) => {
    items.forEach((item, i) => {
      item.tabIndex = i === index ? 0 : -1;
      written.get(item)?.add('tabindex');
    });
  };

  /** A link or a button goes on being one, and only says its place. The rest say what they show as well. */
  const name = (item: HTMLElement, i: number) => {
    const place = getLabels().position(i + 1, count);
    const plain = !item.matches('a, button') && write(item, 'role', 'group');
    if (plain) write(item, 'aria-roledescription', getLabels().slide);
    const caption = item.querySelector(sel('carousel-caption', prefix));
    const text = (caption ? readableText(caption) : (item.querySelector('img')?.alt ?? '')).replace(/\s+/g, ' ').trim();
    const label = text ? `${text}, ${place}` : place;
    if (!plain || item.hasAttribute('aria-labelledby') || !write(item, 'aria-label', label)) write(item, 'aria-description', place);
  };

  /** Reads the items, and says whether they are not the ones it knew. */
  const collect = (): boolean => {
    const now = Array.from(track.querySelectorAll<HTMLElement>(sel('carousel-item', prefix))).filter((el) => !clones.has(el));
    const same = now.length === count && now.every((item, i) => item === items[i]);
    if (!same) {
      clearClones();
      for (const item of items) if (!now.includes(item)) forget(item);
      items = now;
      pool = now;
      count = now.length;
      wA = new Array<number>(count);
      wB = new Array<number>(count);
      focal = lastSelected = clamp(focal, 0, Math.max(0, count - 1));
    }
    items.forEach(name);
    if (!same) setStop(focal);
    return !same;
  };
  collect();

  let cachedVw = 640;
  let cachedRtl = false;
  let cachedArr = solveCarouselArrangement(cachedVw, count, variant, preferred, gap, variant === 'multi-browse');
  let maxPos = 0;
  let stepPx = 288;
  /** Width of every item while they all have the same one, which is also so for who asks for less motion. */
  let evenWidth = 0;

  const measureSpan = () =>
    nativeInf() && firstAfterClone && items[0]
      ? vertical
        ? firstAfterClone.offsetTop - items[0].offsetTop
        : Math.abs(firstAfterClone.offsetLeft - items[0].offsetLeft)
      : 0;

  const syncPool = () => {
    if (!infinite || count <= 1) {
      clearClones();
      pool = items;
      return;
    }
    if (native) {
      if (clones.size !== count * 2) {
        clearClones();
        syncingClones = true;
        const before = items.map(makeClone);
        const after = items.map(makeClone);
        track.prepend(...before);
        track.append(...after);
        firstAfterClone = after[0] ?? null;
        syncingClones = false;
      }
      nativeSpan = measureSpan();
      return;
    }
    const visible = evenWidth ? Math.max(1, Math.ceil(cachedVw / stepPx)) : cachedArr.largeCount + cachedArr.mediumCount + cachedArr.smallCount;
    const reps = Math.max(1, Math.ceil((visible + 1) / count));
    if (pool.length === reps * count && (reps === 1 ? clones.size === 0 : clones.size === (reps - 1) * count)) return;
    clearClones();
    if (reps === 1) {
      pool = items;
      return;
    }
    syncingClones = true;
    pool = [...items];
    for (let r = 1; r < reps; r++) {
      for (const src of items) {
        const copy = makeClone(src);
        track.append(copy);
        pool.push(copy);
      }
    }
    syncingClones = false;
  };

  const measure = () => {
    // The items go over the padding that the page gives it, but they stop inside
    const { paddingLeft, paddingRight } = getComputedStyle(container);
    cachedVw = container.clientWidth - (Number.parseFloat(paddingLeft) || 0) - (Number.parseFloat(paddingRight) || 0) || 640;
    cachedRtl = isRtl(container);
    cachedArr = solveCarouselArrangement(cachedVw, count, variant, preferred, gap, variant === 'multi-browse');
    evenWidth = freeScroll
      ? Math.min(preferred, cachedVw)
      : prefersReducedMotion() && variant !== 'fullscreen'
        ? cachedArr.largeSize
        : 0;
    stepPx = Math.max(80, (evenWidth || (variant === 'fullscreen' ? cachedVw : cachedArr.largeSize)) + gap);
    maxPos = Math.max(0, evenWidth ? (count * (evenWidth + gap) - gap - cachedVw) / stepPx : count - cachedArr.largeCount);
    syncPool();
  };

  const along = vertical ? 'scrollTop' : 'scrollLeft';
  /** How much the browser has to scroll to put an item in front. */
  const startOf = (i: number): number => {
    const first = (track.firstElementChild as HTMLElement | null) ?? items[0]!;
    const item = items[i]!;
    if (vertical) return item.offsetTop - first.offsetTop;
    const left = item.offsetLeft - first.offsetLeft;
    return cachedRtl ? first.offsetWidth - item.offsetWidth - left : left;
  };
  const room = () => (vertical ? track.scrollHeight - track.clientHeight : track.scrollWidth - track.clientWidth);

  /** The last item that can be in front: with it, the end is in view. */
  const last = (): number => {
    if (cyclic() || nativeInf()) return Math.max(0, count - 1);
    if (!native) return Math.ceil(maxPos - 0.001);
    const end = items.findIndex((_, i) => startOf(i) >= room() - 1);
    return end < 0 ? Math.max(0, count - 1) : end;
  };
  const indexAt = (at: number): number => (cyclic() ? mod(Math.round(at), count) : at > maxPos - 0.01 ? last() : Math.round(at));
  const nearest = (scrolled: number): number => {
    const end = last();
    if (!nativeInf() && scrolled >= room() - 1) return end;
    let best = 0;
    for (let i = 1; i <= end; i++) if (Math.abs(startOf(i) - scrolled) < Math.abs(startOf(best) - scrolled)) best = i;
    return best;
  };

  let pos = 0;
  let dragging = false;
  let dragStartPos = 0;

  // Animation state (0: idle, 1: decay, 2: spring)
  let animMode = 0;
  let vel = 0;
  let targetPos = 0;
  let springK = 260;
  let springD = 0.9;
  let rafId: number | null = null;
  let lastFrameMs = 0;
  let wheelTimer: ReturnType<typeof setTimeout> | null = null;

  const prevBtn = container.querySelector<HTMLElement>(sel('carousel-prev', prefix));
  const nextBtn = container.querySelector<HTMLElement>(sel('carousel-next', prefix));
  /** At each end, the button that goes no further is off. */
  const updateButtons = () => {
    for (const [button, end] of [[prevBtn, 0], [nextBtn, last()]] as const) {
      if (!button) continue;
      if (!wraps() && focal === end) button.setAttribute('aria-disabled', 'true');
      else button.removeAttribute('aria-disabled');
    }
  };

  const emitSelect = (nextIdx: number, silent = false) => {
    if (count === 0) return;
    const idx = clamp(nextIdx, 0, count - 1);
    focal = idx;
    if (!track.contains(document.activeElement)) setStop(idx);
    updateButtons();
    if (idx !== lastSelected) {
      lastSelected = idx;
      if (!silent) emitValue<CarouselDetail>(container, 'change', { index: idx }, options.onChange);
    }
  };

  const fillAnchor = (out: number[], k: number): number => {
    const arr = cachedArr;
    if (variant === 'fullscreen') {
      out.fill(cachedVw);
      return k * (cachedVw + gap);
    }
    const sW = Math.max(40, arr.smallSize || 48);
    const lW = Math.max(40, arr.largeSize);
    let startIdx: number;
    if (variant === 'hero-centered' && arr.smallCount >= 2) {
      out.fill(sW);
      out[k] = lW;
      startIdx = clamp(k - 1, 0, Math.max(0, count - 3));
    } else {
      const { largeCount: nL, mediumCount: nM, smallCount: nS } = arr;
      out.fill(sW);
      for (let i = k; i < Math.min(count, k + nL); i++) out[i] = lW;
      const after = count - (k + nL);
      if (nM > 0) {
        const mW = Math.max(40, arr.mediumSize);
        if (after >= 1 && k + nL < count) out[k + nL] = mW;
        else if (k > 0) out[k - 1] = mW;
      }
      startIdx = after >= nM + nS ? k : Math.max(0, count - (nL + nM + nS));
    }
    let off = 0;
    for (let i = 0; i < startIdx; i++) off += out[i]! + gap;
    return off;
  };

  const bound = (v: number) => (cyclic() ? v : clamp(v, 0, maxPos));
  const paint = (el: HTMLElement, w: number, natStr: string, fade: string, order = '') => {
    const st = el.style;
    if (order) st.order = order;
    st.width = `${w.toFixed(2)}px`;
    st.setProperty('--_item-natural-w', natStr);
    st.setProperty('--_fade', fade);
  };

  const render = () => {
    const arr = cachedArr;
    const rtlSign = cachedRtl ? 1 : -1;
    const largeW = variant === 'fullscreen' ? cachedVw : arr.largeSize;
    const sW = Math.max(40, arr.smallSize || 48);
    const natStr = `${(evenWidth || largeW).toFixed(1)}px`;
    const fadeLo = (variant === 'fullscreen' ? 0 : sW) * 1.15;
    const fadeSpan = Math.max(1, largeW - fadeLo);
    const fadeFor = (w: number) => (evenWidth || variant === 'fullscreen' ? '1' : clamp((w - fadeLo) / fadeSpan, 0, 1).toFixed(2));

    if (cyclic()) {
      const P = pool.length;
      const k0 = Math.floor(pos);
      const frac = pos - k0;
      const centered = !evenWidth && variant === 'hero-centered' && arr.smallCount >= 2;
      const lead = centered ? 1 : 0;
      const mW = Math.max(40, arr.mediumSize || sW);
      const slotW = (r: number) =>
        evenWidth || (variant === 'fullscreen' ? cachedVw : centered ? (r === 0 ? largeW : sW) : r >= 0 && r < arr.largeCount ? largeW : arr.mediumCount > 0 && r === arr.largeCount ? mW : sW);

      for (let s = 0; s < P; s++) {
        const r0 = s - lead;
        const w0 = slotW(r0);
        const w = frac > 1e-4 ? w0 + (slotW(r0 - 1) - w0) * frac : w0;
        paint(pool[mod(k0 - lead + s, P)]!, w, natStr, fadeFor(w), String(s));
      }

      track.style.transform = `translate3d(${(rtlSign * frac * (slotW(-lead - 1) + gap)).toFixed(2)}px, 0, 0)`;
      return;
    }

    const clampedPos = clamp(pos, 0, maxPos);
    let leadingOffset: number;

    if (evenWidth) {
      leadingOffset = clampedPos * (evenWidth + gap);
      for (let i = 0; i < count; i++) paint(items[i]!, evenWidth, natStr, '1');
    } else {
      const maxK = Math.max(0, Math.floor(maxPos));
      const k0 = clamp(Math.floor(clampedPos), 0, maxK);
      const k1 = Math.min(maxK, k0 + 1);
      const frac = clampedPos - k0;
      const off0 = fillAnchor(wA, k0);
      const blend = frac > 1e-4 && k1 !== k0;
      leadingOffset = blend ? off0 + (fillAnchor(wB, k1) - off0) * frac : off0;

      for (let i = 0; i < count; i++) {
        const w = blend ? wA[i]! + (wB[i]! - wA[i]!) * frac : wA[i]!;
        paint(items[i]!, w, natStr, fadeFor(w));
      }
    }

    const tx = rtlSign * (leadingOffset + (pos - clampedPos) * stepPx);
    track.style.transform = `translate3d(${tx.toFixed(2)}px, 0, 0)`;
  };

  const stopAnim = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    animMode = 0;
    vel = 0;
  };

  const applyRubberBand = (raw: number): number => {
    if (cyclic() || (raw >= 0 && raw <= maxPos)) return raw;
    const edge = raw < 0 ? 0 : maxPos;
    const over = Math.abs(raw - edge);
    const maxOver = Math.min(0.45, (cachedVw * 0.18) / stepPx);
    return edge + Math.sign(raw - edge) * maxOver * (1 - Math.exp((-over * 0.55) / Math.max(0.05, maxOver)));
  };

  const normalizePos = () => {
    if (cyclic() && pool.length > 0) pos = mod(freeScroll ? pos : Math.round(pos), pool.length);
  };

  const tick = (now: number) => {
    rafId = null;
    const dt = clamp((now - lastFrameMs) / 1000, 0.001, 0.05);
    lastFrameMs = now;

    if (animMode === 1) {
      vel *= Math.exp(-friction * dt);
      pos += vel * dt;
      if (freeScroll) {
        if (!cyclic() && (pos < 0 || pos > maxPos)) {
          targetPos = clamp(pos, 0, maxPos);
          animMode = 2;
        } else if (Math.abs(vel) < 0.04) {
          stopAnim();
          normalizePos();
          render();
          emitSelect(indexAt(pos));
          return;
        }
      } else {
        const dist = targetPos - pos;
        const handoff = Math.max(0.18, Math.abs(vel) * ((2 * springD) / Math.sqrt(springK)));
        if ((!cyclic() && (pos < 0 || pos > maxPos)) || dist * vel <= 0 || Math.abs(dist) <= handoff || Math.abs(vel) < 0.9) {
          animMode = 2;
        }
      }
      render();
      if (animMode) rafId = requestAnimationFrame(tick);
      return;
    }

    if (animMode === 2) {
      const c = 2 * springD * Math.sqrt(springK);
      const h = dt / 4;
      for (let i = 0; i < 4; i++) {
        vel += (-springK * (pos - targetPos) - c * vel) * h;
        pos += vel * h;
      }
      if (Math.abs(pos - targetPos) < 0.002 && Math.abs(vel) < 0.02) {
        pos = targetPos;
        stopAnim();
        normalizePos();
        render();
        emitSelect(indexAt(pos));
        return;
      }
      render();
      rafId = requestAnimationFrame(tick);
    }
  };

  const startAnim = (mode: 1 | 2, target: number, initialVel = vel, k = 260, d = 0.9) => {
    stopAnim();
    if (prefersReducedMotion()) {
      pos = bound(target);
      normalizePos();
      render();
      emitSelect(indexAt(pos));
      return;
    }
    animMode = mode;
    targetPos = target;
    vel = initialVel;
    springK = k;
    springD = d;
    lastFrameMs = performance.now();
    rafId = requestAnimationFrame(tick);
  };

  const resolveIndex = (next: number): number => {
    const end = last();
    return wraps() && end > 0 ? mod(next, end + 1) : clamp(next, 0, end);
  };

  const goTo: CarouselHandle['goTo'] = (next, { instant = false, silent = false } = {}) => {
    if (count === 0) return;
    cachedRtl = isRtl(container);
    const idx = resolveIndex(Math.round(next));
    const jump = instant || prefersReducedMotion();
    emitSelect(idx, silent);
    if (native) {
      const to = Math.min(startOf(idx), room());
      track.scrollTo({
        [vertical ? 'top' : 'left']: !vertical && cachedRtl ? -to : to,
        behavior: jump ? 'instant' : 'smooth',
      });
    } else if (cyclic()) {
      if (jump) {
        stopAnim();
        pos = idx;
        render();
      } else {
        const base = animMode ? targetPos : pos;
        const cur = mod(Math.round(base), count);
        let delta = mod(idx - cur, count);
        if (delta > count / 2) delta -= count;
        startAnim(2, Math.round(base) + delta, vel, 360, 0.88);
      }
    } else if (jump) {
      stopAnim();
      pos = Math.min(idx, maxPos);
      render();
    } else {
      startAnim(2, Math.min(idx, maxPos), vel, 360, 0.88);
    }
  };

  const stepBy = (delta: number) => {
    if (!cyclic()) {
      goTo(focal + delta);
      return;
    }
    const base = animMode ? targetPos : pos;
    const nextPos = Math.round(base) + delta;
    emitSelect(mod(nextPos, count));
    if (prefersReducedMotion()) {
      stopAnim();
      pos = mod(nextPos, pool.length);
      render();
    } else {
      startAnim(2, nextPos, vel, 360, 0.88);
    }
  };

  /** Whether an item is in full view, or will be when the carousel stops. */
  const inView = (i: number): boolean => {
    const at = animMode ? targetPos : pos;
    if (cyclic()) {
      const dist = mod(i - Math.round(at), count);
      return evenWidth ? dist * stepPx + evenWidth < cachedVw + 1 : dist < cachedArr.largeCount;
    }
    return evenWidth
      ? i > at - 0.01 && (i - at) * stepPx + evenWidth < cachedVw + 1
      : i > at - 0.01 && i < at + cachedArr.largeCount - 0.01;
  };

  const onPointerDownCatch = (e: PointerEvent) => {
    if (e.pointerType !== 'touch' && e.button) return;
    if (animMode) {
      stopAnim();
      if (!freeScroll) focal = cyclic() ? mod(Math.round(pos), count) : clamp(Math.round(pos), 0, Math.round(maxPos));
    }
  };

  const onPointerUpCatch = () => {
    if (dragging || animMode || freeScroll) return;
    const nearestPos = bound(Math.round(pos));
    if (Math.abs(pos - nearestPos) > 0.005) startAnim(2, nearestPos, 0);
  };

  const interactiveSel = `${sel('carousel-prev', prefix)}, ${sel('carousel-next', prefix)}, input, textarea, select, [contenteditable]`;
  const canDrag = (e: PointerEvent) => !(e.target as Element | null)?.closest?.(interactiveSel);

  let settleTimer: ReturnType<typeof setTimeout> | undefined;
  /** Where the mouse holds it. Safari scrolls on its own when the mouse goes past the edge. */
  let held = 0;
  const recenterNative = () => {
    if (!nativeInf() || nativeSpan <= 0) return;
    const sign = !vertical && cachedRtl ? -1 : 1;
    const cur = track[along] * sign;
    const shift = cur < nativeSpan * 0.5 ? nativeSpan * sign : cur >= nativeSpan * 1.5 ? -nativeSpan * sign : 0;
    if (!shift) return;
    track[along] += shift;
    dragStartPos += shift;
    held += shift;
  };
  /** Once the browser has stopped scrolling, it says which item is in front. */
  const settle = () => {
    recenterNative();
    clearTimeout(settleTimer);
    if (dragging) {
      track[along] = held;
      return;
    }
    settleTimer = setTimeout(() => {
      container.removeAttribute(draggingAttr);
      cachedRtl = isRtl(container);
      if (count > 0) emitSelect(nearest(Math.abs(track[along])));
    }, 120);
  };

  /** The browser already scrolls with a finger or the wheel: only dragging with the mouse is missing. */
  const scrollGesture: GestureOptions = {
    axis: vertical ? 'y' : 'x',
    suppressClickAfterDrag: true,
    shouldStart: (e) => e.pointerType === 'mouse' && canDrag(e),
    onStart: () => {
      cachedRtl = isRtl(container);
      dragging = true;
      dragStartPos = held = track[along];
      container.setAttribute(draggingAttr, '');
    },
    onMove: (d) => {
      held = dragStartPos - (vertical ? d.dy : d.dx);
      track[along] = held;
      recenterNative();
    },
    onEnd: (d) => {
      // Let go past the edge, Safari may have scrolled it since the last move
      track[along] = held;
      dragging = false;
      const speed = vertical ? d.vy : cachedRtl ? -d.vx : d.vx;
      goTo(nearest(Math.abs(track[along]) - speed / friction));
      settle();
    },
    onCancel: () => {
      dragging = false;
      settle();
    },
  };

  const slideGesture: GestureOptions = {
    axis: 'x',
    suppressClickAfterDrag: true,
    shouldStart: canDrag,
    onStart: () => {
      cachedRtl = isRtl(container);
      stopAnim();
      dragging = true;
      dragStartPos = pos;
      container.setAttribute(draggingAttr, '');
    },
    onMove: (d) => {
      const dx = cachedRtl ? -d.dx : d.dx;
      pos = applyRubberBand(dragStartPos - dx / stepPx);
      render();
    },
    onEnd: (d) => {
      dragging = false;
      container.removeAttribute(draggingAttr);
      const vx = cachedRtl ? -d.vx : d.vx;
      const dx = cachedRtl ? -d.dx : d.dx;
      const velItems = -vx / stepPx;

      if (prefersReducedMotion()) {
        const moved = pos - dragStartPos;
        const step = Math.abs(moved) >= 0.5 ? Math.round(moved) : Math.abs(dx) > stepPx * 0.2 ? (dx < 0 ? 1 : -1) : 0;
        pos = bound(freeScroll ? pos : cyclic() ? Math.round(dragStartPos) + step : resolveIndex(Math.round(dragStartPos) + step));
        normalizePos();
        render();
        emitSelect(indexAt(pos));
        return;
      }

      if (freeScroll) {
        if (!cyclic() && (pos < 0 || pos > maxPos)) startAnim(2, clamp(pos, 0, maxPos), velItems * 0.4);
        else if (Math.abs(velItems) > 0.25) startAnim(1, bound(pos + velItems / friction), velItems);
        else {
          normalizePos();
          render();
          emitSelect(indexAt(pos));
        }
        return;
      }

      if (!cyclic() && loop && maxPos > 0) {
        if ((pos < -0.18 && velItems <= 0) || (dragStartPos <= 0.01 && velItems < -2.2)) { goTo(Math.round(maxPos)); return; }
        if ((pos > maxPos + 0.18 && velItems >= 0) || (dragStartPos >= maxPos - 0.01 && velItems > 2.2)) { goTo(0); return; }
      }

      const target = bound(Math.round(pos + velItems / friction));
      emitSelect(indexAt(target));
      const overscrolled = !cyclic() && (pos < 0 || pos > maxPos);
      if (!overscrolled && Math.abs(velItems) >= 1.2 && Math.abs(target - pos) > 0.35) {
        startAnim(1, target, velItems);
      } else {
        startAnim(2, target, overscrolled ? velItems * 0.3 : velItems);
      }
    },
    onCancel: () => {
      dragging = false;
      container.removeAttribute(draggingAttr);
      startAnim(2, bound(freeScroll ? pos : Math.round(pos)), 0);
    },
    onTap: (d) => {
      const t = d.originalEvent.target as Element | null;
      if (t?.closest?.('button, a, input, textarea, select, [contenteditable]')) return;
      const itemEl = t?.closest?.<HTMLElement>(sel('carousel-item', prefix));
      const idx = itemEl && track.contains(itemEl) ? realIndexOf(itemEl) : -1;
      if (idx >= 0 && !freeScroll && !inView(idx)) goTo(idx);
    },
  };

  const disposeGesture = createGestureRecognizer(container, native ? scrollGesture : slideGesture);

  const onWheel = (e: WheelEvent) => {
    if (!wheel || (!cyclic() && maxPos <= 0)) return;
    const isHoriz = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    if (!isHoriz && !(e.shiftKey && Math.abs(e.deltaY) > 0)) return;
    cachedRtl = isRtl(container);
    let delta = isHoriz ? e.deltaX : e.deltaY;
    if (e.deltaMode === 1) delta *= 40;
    else if (e.deltaMode === 2) delta *= cachedVw;
    const signed = cachedRtl ? -delta : delta;
    if (!wraps() && ((signed < 0 && pos <= 0.001) || (signed > 0 && pos >= maxPos - 0.001))) return;

    e.preventDefault();
    stopAnim();
    pos = bound(pos + signed / stepPx);
    render();
    if (wheelTimer !== null) clearTimeout(wheelTimer);
    if (freeScroll) {
      emitSelect(indexAt(pos));
    } else {
      wheelTimer = setTimeout(() => {
        wheelTimer = null;
        const snapped = bound(Math.round(pos));
        emitSelect(indexAt(snapped));
        startAnim(2, snapped, 0);
      }, 140);
    }
  };

  const itemOf = (target: EventTarget | null): number => items.findIndex((item) => item.contains(target as Node | null));

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const at = itemOf(e.target);
    if (at < 0 || (e.target as Element).closest('input, textarea, select, audio, video, [contenteditable]')) return;
    const forward = vertical ? 'ArrowDown' : isRtl(container) ? 'ArrowLeft' : 'ArrowRight';
    const back = vertical ? 'ArrowUp' : isRtl(container) ? 'ArrowRight' : 'ArrowLeft';
    const dir = e.key === forward ? 1 : e.key === back ? -1 : 0;
    const to = dir ? at + dir : e.key === 'Home' ? 0 : e.key === 'End' ? count - 1 : null;
    if (to === null) return;
    e.preventDefault();
    const next = wraps() ? mod(to, count) : clamp(to, 0, count - 1);
    items[next]!.focus({ preventScroll: true });
    if (cyclic() && dir) stepBy(dir);
    else goTo(Math.min(next, last()));
  };

  /** Tab can lead to a link that is out of view. With the pointer it stays still, so as not to slip away. */
  const onFocusIn = (e: FocusEvent) => {
    const at = itemOf(e.target);
    if (at < 0) return;
    setStop(at);
    if (!native && !inView(at) && (e.target as Element).matches(':focus-visible')) goTo(Math.min(at, last()));
  };
  /** The browser scrolls the box to show what has the focus. It is the items that move here, never the box. */
  const holdStill = () => {
    container.scrollLeft = 0;
    container.scrollTop = 0;
  };
  const onCloneClick = (e: MouseEvent) => {
    const item = (e.target as Element | null)?.closest<HTMLElement>(sel('carousel-item', prefix));
    const src = item && cloneSource.get(item);
    if (!src) return;
    e.preventDefault();
    e.stopPropagation();
    src.click();
  };

  const onPrevClick = () => stepBy(-1);
  const onNextClick = () => stepBy(1);
  prevBtn?.addEventListener('click', onPrevClick);
  nextBtn?.addEventListener('click', onNextClick);

  let autoplayTimer: ReturnType<typeof setInterval> | null = null;
  const stopAutoplay = () => {
    if (autoplayTimer !== null) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  };
  const startAutoplay = () => {
    if (autoplayMs > 0 && !prefersReducedMotion() && autoplayTimer === null) {
      autoplayTimer = setInterval(() => {
        if (!dragging) stepBy(1);
      }, Math.max(1200, autoplayMs));
    }
  };
  const autoEvs: Array<[string, EventListener]> = autoplayMs > 0
    ? [['mouseenter', stopAutoplay], ['mouseleave', startAutoplay], ['focusin', stopAutoplay], ['focusout', startAutoplay]]
    : [];
  for (const [ev, fn] of autoEvs) container.addEventListener(ev, fn);
  if (autoplayMs > 0) startAutoplay();

  let nativeCentered = false;
  const refresh = () => {
    if (!native) {
      measure();
      if (!cyclic()) pos = clamp(pos, 0, maxPos);
      render();
    } else if (nativeInf()) {
      cachedRtl = isRtl(container);
      syncPool();
      if (!nativeCentered && nativeSpan > 0) {
        nativeCentered = true;
        track[along] = (!vertical && cachedRtl ? -1 : 1) * nativeSpan;
      }
    }
    updateButtons();
  };

  let ro: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(refresh);
    ro.observe(container);
  }
  const mo =
    typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver(() => {
          if (syncingClones || !collect()) return;
          stopAnim();
          nativeCentered = false;
          refresh();
        });
  mo?.observe(track, { childList: true, characterData: true, subtree: true });

  if (native) {
    track.addEventListener('scroll', settle, { passive: true });
  } else {
    container.addEventListener('pointerdown', onPointerDownCatch);
    container.addEventListener('pointerup', onPointerUpCatch);
    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('scroll', holdStill);
  }
  if (infinite) track.addEventListener('click', onCloneClick);
  container.addEventListener('keydown', onKeyDown);
  container.addEventListener('focusin', onFocusIn);
  refresh();
  if (index) goTo(index, { instant: true, silent: true });
  const stopWatchingMotion = observeReducedMotion(refresh);

  const dispose = (() => {
    stopAnim();
    stopAutoplay();
    stopWatchingMotion();
    clearTimeout(settleTimer);
    if (wheelTimer !== null) {
      clearTimeout(wheelTimer);
      wheelTimer = null;
    }
    prevBtn?.removeEventListener('click', onPrevClick);
    nextBtn?.removeEventListener('click', onNextClick);
    for (const [ev, fn] of autoEvs) container.removeEventListener(ev, fn);
    container.removeEventListener('pointerdown', onPointerDownCatch);
    container.removeEventListener('pointerup', onPointerUpCatch);
    container.removeEventListener('wheel', onWheel);
    container.removeEventListener('scroll', holdStill);
    container.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('focusin', onFocusIn);
    track.removeEventListener('scroll', settle);
    track.removeEventListener('click', onCloneClick);
    disposeGesture();
    ro?.disconnect();
    mo?.disconnect();
    clearClones();
    for (const el of Array.from(written.keys())) forget(el);
    for (const property of ['transform', 'gap']) track.style.removeProperty(property);
    prevBtn?.removeAttribute('aria-disabled');
    nextBtn?.removeAttribute('aria-disabled');
    container.removeAttribute(enhancedAttr);
    container.removeAttribute(draggingAttr);
    release(container, 'carousel');
  }) as CarouselHandle;
  dispose.goTo = goTo;
  dispose.getIndex = () => focal;
  dispose.refresh = refresh;
  return dispose;
}
