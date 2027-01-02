/**
 * Bespoke edge-to-edge split covers (`[data-doc-hero]`) for the Estilos hub and its 8 subsections.
 * Every artwork uses real Moni UI tokens, shapes, springs, and icons, and responds live to theme changes.
 */

import { M3E_SPRINGS, springStep, type MotionScheme } from '../../../../packages/core/src/springs.ts';
import { applyTheme } from '../../../../packages/theme/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { MEDIA, type PhotoMediaKey } from '../media.ts';
import { escapeHtml, routeHref } from '../templates.ts';
import { ST_FLEX_FONT, ST_STYLES } from './styles.ts';

export type StyleCoverCanvas = 'default' | 'dark' | 'primary' | 'tertiary' | 'secondary' | 'lavender';

export interface StyleCoverOptions {
  readonly title: string;
  readonly description: string;
  readonly art: string;
  readonly canvas?: StyleCoverCanvas;
  readonly actions?: string;
  readonly facts?: readonly string[];
  readonly hub?: boolean;
}

/** Wraps the per-page styles + Google Sans Flex subset alongside an edge-to-edge split cover. */
export function stCover(opts: StyleCoverOptions): string {
  const canvasAttr = opts.canvas && opts.canvas !== 'default' ? ` data-canvas="${opts.canvas}"` : '';
  const schemeAttr = opts.canvas === 'dark' ? ' data-mn-scheme="dark"' : '';
  const longAttr = !opts.hub && opts.title.length > 14 ? ' data-long' : '';
  return `
    <link rel="stylesheet" href="${ST_FLEX_FONT}">
    <style>${ST_STYLES}</style>
    <header class="st-cover${opts.hub ? ' st-cover--hub' : ''}" data-doc-hero>
      <div class="st-cover-copy">
        <div class="st-cover-text">
          <h1${longAttr}>${escapeHtml(opts.title)}</h1>
          <p class="doc-m3-hero-desc">${escapeHtml(opts.description)}</p>
          ${opts.actions ? `<div class="st-cover-actions">${opts.actions}</div>` : ''}
        </div>
        ${
          opts.facts?.length
            ? `<div class="st-cover-facts">${opts.facts.map((fact) => `<span class="st-fact-pill">${escapeHtml(fact)}</span>`).join('')}</div>`
            : ''
        }
      </div>
      <div class="st-cover-art doc-hero-live"${canvasAttr}${schemeAttr}>
        ${opts.art}
      </div>
    </header>
  `;
}

/* ---------- shared spring SVG helper ---------- */

const PLOT = { w: 460, h: 196, left: 12, right: 32, top: 42, bottom: 16 } as const;

export function springPlotPoint(scheme: MotionScheme, part: number): readonly [x: number, y: number] {
  const { damping, stiffness } = M3E_SPRINGS[scheme].spatial.fast;
  const value = springStep(damping, stiffness, part * 400);
  return [
    PLOT.left + part * (PLOT.w - PLOT.left - PLOT.right),
    PLOT.h - PLOT.bottom - value * (PLOT.h - PLOT.top - PLOT.bottom),
  ];
}

export function springPlotPath(scheme: MotionScheme): string {
  return `M${Array.from({ length: 81 }, (_, i) =>
    springPlotPoint(scheme, i / 80)
      .map((n) => n.toFixed(1))
      .join(' '),
  ).join('L')}`;
}

const shapedPhoto = (shape: string, photo: PhotoMediaKey): string =>
  `<span class="mn-shape" data-mn-shape="${shape}"><img src="${MEDIA[photo]}" alt="" style="inline-size:100%;block-size:100%;object-fit:cover;display:block"></span>`;

/* ---------- 9 bespoke cover artworks ---------- */

export function coverArtHub(en: boolean): string {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  return `
    <div class="st-art-hub" data-st-hub-art>
      <a class="st-art-hub-cell st-art-hub-cell--color" href="${routeHref('estilos/color')}">
        <div class="st-art-hub-swatches" aria-hidden="true">
          <span style="background: var(--mn-color-primary)"></span>
          <span style="background: var(--mn-color-primary-container)"></span>
          <span style="background: var(--mn-color-secondary)"></span>
          <span style="background: var(--mn-color-tertiary)"></span>
        </div>
        <span class="st-art-hub-label"><span>Color</span>${icon(ICONS.arrowForward, 16)}</span>
      </a>
      <a class="st-art-hub-cell st-art-hub-cell--type" href="${routeHref('estilos/tipografia')}">
        <span class="st-art-hub-aa st-flex" aria-hidden="true">Aa</span>
        <span class="st-art-hub-label"><span>${tr('Tipografía', 'Typography')}</span>${icon(ICONS.arrowForward, 16)}</span>
      </a>
      <a class="st-art-hub-cell st-art-hub-cell--shapes" data-mn-scheme="dark" href="${routeHref('estilos/formas')}">
        <div class="st-art-hub-shapes" aria-hidden="true" data-st-morph-row>
          <span class="mn-shape" data-mn-shape="soft-burst" style="background: var(--mn-color-primary)"></span>
          <span class="mn-shape" data-mn-shape="cookie-9" style="background: var(--mn-color-tertiary)"></span>
          <span class="mn-shape" data-mn-shape="clover-4" style="background: var(--mn-color-tertiary-container)"></span>
        </div>
        <span class="st-art-hub-label"><span>${tr('Formas', 'Shapes')}</span>${icon(ICONS.arrowForward, 16)}</span>
      </a>
      <a class="st-art-hub-cell st-art-hub-cell--motion" href="${routeHref('estilos/movimiento')}">
        <div class="st-art-hub-motion" aria-hidden="true">
          <svg viewBox="0 0 ${PLOT.w} ${PLOT.h}" preserveAspectRatio="xMidYMid meet">
            <line x1="${PLOT.left}" y1="${PLOT.top}" x2="${PLOT.w - PLOT.left}" y2="${PLOT.top}" stroke="currentColor" stroke-width="2" stroke-dasharray="4 8" opacity="0.45" />
            <path d="${springPlotPath('standard')}" fill="none" stroke="currentColor" stroke-width="4" opacity="0.28" stroke-linecap="round" />
            <path d="${springPlotPath('expressive')}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" />
            <circle cx="195" cy="24" r="14" fill="currentColor" />
          </svg>
        </div>
        <span class="st-art-hub-label"><span>${tr('Movimiento', 'Motion')}</span>${icon(ICONS.arrowForward, 16)}</span>
      </a>
    </div>
  `;
}

const COVER_SEEDS: ReadonlyArray<readonly [seed: string, es: string, en: string]> = [
  ['#6750a4', 'Malva', 'Mauve'],
  ['#ff6b4a', 'Coral', 'Coral'],
  ['#00897b', 'Mar', 'Sea'],
  ['#3f8f3a', 'Bosque', 'Forest'],
  ['#d98200', 'Ámbar', 'Amber'],
  ['#c2387f', 'Ciruela', 'Plum'],
];

export function coverArtColor(en: boolean): string {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  return `
    <div class="st-art-color" data-st-color-art>
      <div class="st-art-color-stage">
        <div class="st-art-color-hero">
          <span class="mn-label-large">primary</span>
          <span class="st-flex">61</span>
          <span class="mn-label-medium">${tr('roles automáticos', 'generated roles')}</span>
        </div>
        <div class="st-art-color-stack">
          <div class="st-art-color-card st-art-color-card--sec">
            <span class="mn-label-large">secondary</span>
            <span class="mn-body-small">${tr('Acompaña y selecciona', 'Supports and selects')}</span>
          </div>
          <div class="st-art-color-card st-art-color-card--ter">
            <span class="mn-label-large">tertiary</span>
            <span class="mn-body-small">${tr('Contraste expresivo', 'Expressive accent')}</span>
          </div>
        </div>
      </div>
      <div class="st-art-color-strip" aria-hidden="true">
        <span style="background: var(--mn-color-surface-container-lowest); color: var(--mn-color-on-surface)">lowest</span>
        <span style="background: var(--mn-color-surface-container-low); color: var(--mn-color-on-surface)">low</span>
        <span style="background: var(--mn-color-surface-container); color: var(--mn-color-on-surface)">mid</span>
        <span style="background: var(--mn-color-surface-container-high); color: var(--mn-color-on-surface)">high</span>
        <span style="background: var(--mn-color-surface-container-highest); color: var(--mn-color-on-surface)">highest</span>
      </div>
      <div class="st-art-color-dots" role="group" aria-label="${tr('Probar color en la portada', 'Preview cover color')}">
        ${COVER_SEEDS.map(
          ([seed, nameEs, nameEn], i) => `
            <button type="button" class="st-art-seed-btn" data-st-cover-seed="${seed}" aria-pressed="${i === 0}" aria-label="${en ? nameEn : nameEs}" title="${en ? nameEn : nameEs}" style="--st-dot: ${seed}">
              <span class="mn-shape" data-mn-shape="${i === 0 ? 'cookie-9' : 'circle'}"></span>
            </button>
          `,
        ).join('')}
      </div>
    </div>
  `;
}

export function coverArtType(en: boolean): string {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  const word = tr('Expresiva', 'Expressive');
  const letters = [...word].map((ch, i) => `<span style="--i: ${i}">${ch}</span>`).join('');
  return `
    <div class="st-art-type" data-st-type-art>
      <div class="st-art-word st-flex" data-look="0" aria-hidden="true">${letters}</div>
      <div class="st-art-type-axes" aria-hidden="true">
        <span>wdth 25..151</span>
        <span>wght 100..900</span>
        <span>ROND 0..100</span>
      </div>
    </div>
    <button type="button" class="mn-button mn-icon-button st-cover-ctrl" data-mn-variant="tonal" data-mn-size="s" data-st-type-next aria-label="${tr('Cambiar expresión tipográfica', 'Cycle typographic expression')}">${icon(ICONS.sparkles, 20)}</button>
  `;
}

const COVER_SHAPES = [
  'soft-burst', 'cookie-9', 'clover-4', 'arch',
  'flower', 'heart', 'sunny', 'gem',
  'puffy', 'cookie-12', 'very-sunny', 'clover-8',
] as const;

export function coverArtShapes(en: boolean): string {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  return `
    <div class="st-art-shapes" data-st-shapes-art aria-hidden="true">
      ${COVER_SHAPES.map((shape, i) => {
        if (i === 2) return shapedPhoto(shape, 'portraitStudio1');
        if (i === 5) return shapedPhoto(shape, 'oceanWaves');
        if (i === 9) return shapedPhoto(shape, 'ceramicVases');
        return `<span class="mn-shape" data-mn-shape="${shape}" data-tone="${i % 5}"></span>`;
      }).join('')}
    </div>
    <button type="button" class="mn-button mn-icon-button st-cover-ctrl" data-mn-variant="tonal" data-mn-size="s" data-st-shapes-shuffle aria-label="${tr('Transformar formas', 'Morph shapes')}">${icon(ICONS.sparkles, 20)}</button>
  `;
}

export function coverArtMotion(en: boolean): string {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  return `
    <div class="st-art-motion" data-st-motion-art>
      <svg viewBox="0 0 ${PLOT.w} ${PLOT.h}" aria-hidden="true">
        <line x1="${PLOT.left}" y1="${PLOT.top}" x2="${PLOT.w - PLOT.left}" y2="${PLOT.top}" />
        <line x1="${PLOT.left}" y1="${PLOT.h - PLOT.bottom}" x2="${PLOT.w - PLOT.left}" y2="${PLOT.h - PLOT.bottom}" />
        <path class="st-plot-ghost" d="${springPlotPath('standard')}" />
        <path class="st-plot-line" d="${springPlotPath('expressive')}" pathLength="1" />
        <circle r="12" />
      </svg>
      <div class="mn-button-group" data-mn-variant="connected" data-mn-selection-required role="group" aria-label="${tr('Esquema del resorte', 'Spring scheme')}">
        <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-st-spring="expressive" aria-pressed="true">${tr('Expresivo', 'Expressive')}</button>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-st-spring="standard" aria-pressed="false">${tr('Estándar', 'Standard')}</button>
      </div>
    </div>
  `;
}

export function coverArtElevation(en: boolean): string {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  const layers = [
    [0, 'surface', '0 dp', tr('Base', 'Base')],
    [1, 'surface-container-low', '1 dp', tr('Tarjeta', 'Card')],
    [2, 'surface-container', '3 dp', tr('Menú', 'Menu')],
    [3, 'surface-container-high', '6 dp', tr('Botón flotante', 'FAB')],
    [4, 'surface-container-highest', '8 dp', tr('Diálogo', 'Dialog')],
  ] as const;
  return `
    <div class="st-art-elev" aria-hidden="true">
      ${layers
        .map(
          ([lvl, surf, dp, label]) => `
            <div class="st-art-elev-layer mn-${surf} mn-elevation-${lvl}" style="--step: ${lvl}">
              <span class="mn-label-large mn-emphasized">${tr('Nivel', 'Level')} ${lvl} · ${label}</span>
              <code class="mn-label-small mn-text-muted">${dp}</code>
            </div>
          `,
        )
        .join('')}
    </div>
  `;
}

export function coverArtSpacing(): string {
  const bars = [
    ['4', 18],
    ['8', 28],
    ['12', 40],
    ['16', 54],
    ['24', 76],
    ['32', 98],
    ['48', 118],
    ['64', 136],
  ] as const;
  return `
    <div class="st-art-space" aria-hidden="true">
      <div class="st-art-space-bars">
        ${bars.map(([px, h]) => `<div class="st-art-space-col"><i style="block-size: ${h}px"></i><span>${px}</span></div>`).join('')}
      </div>
      <div class="st-art-space-grid">
        ${Array.from({ length: 12 }, () => `<i></i>`).join('')}
      </div>
    </div>
  `;
}

export function coverArtIcons(): string {
  const cells: ReadonlyArray<readonly [name: string, accent?: string]> = [
    ['search', 'primary'],
    ['favorite', 'tertiary'],
    ['calendar'],
    ['play', 'pill'],
    ['edit'],
    ['home', 'pill'],
    ['star', 'tertiary'],
    ['check', 'primary'],
  ];
  return `
    <div class="st-art-icons" aria-hidden="true">
      ${cells
        .map(
          ([name, accent]) =>
            `<span class="st-art-icon-cell"${accent ? ` data-accent="${accent}"` : ''}><mn-icon name="${name}" size="36"></mn-icon></span>`,
        )
        .join('')}
    </div>
  `;
}

export function coverArtReference(prefix: string): string {
  const p = escapeHtml(prefix);
  return `
    <div class="st-art-ref" aria-hidden="true">
      <div class="st-art-ref-row">
        <span>--${p}-color-primary</span>
        <span class="st-art-ref-swatch">
          <i style="background: var(--mn-color-primary)"></i>
          <i style="background: var(--mn-color-secondary)"></i>
          <i style="background: var(--mn-color-tertiary)"></i>
        </span>
      </div>
      <div class="st-art-ref-row">
        <span>.${p}-row .${p}-gap-4</span>
        <span class="st-art-ref-tag">layout</span>
      </div>
      <div class="st-art-ref-row">
        <span>data-mn-shape="cookie-9"</span>
        <span class="mn-shape" data-mn-shape="cookie-9" style="--mn-shape-size: 28px; background: var(--mn-color-primary)"></span>
      </div>
      <div class="st-art-ref-row">
        <span>--${p}-motion-spatial-default</span>
        <span class="st-art-ref-tag">linear()</span>
      </div>
    </div>
  `;
}

/* ---------- lightweight interactive cover lifecycle ---------- */

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function playWhileSeen(el: Element, ms: number, step: () => void): () => void {
  let timer = 0;
  let seen = false;
  const start = () => {
    if (!timer && seen && !reducedMotion()) timer = window.setInterval(step, ms);
  };
  const stop = () => {
    clearInterval(timer);
    timer = 0;
  };
  const io = new IntersectionObserver(
    ([entry]) => {
      seen = Boolean(entry?.isIntersecting);
      seen ? start() : stop();
    },
    { threshold: 0.15 },
  );
  io.observe(el);
  return () => {
    stop();
    io.disconnect();
  };
}

export function mountStyleCover(container: HTMLElement): () => void {
  const cleanups: Array<() => void> = [];

  // 1. Color cover seed switcher (local preview scoped to the cover panel)
  const colorArt = container.querySelector<HTMLElement>('[data-st-color-art]');
  if (colorArt) {
    const coverArtHost = colorArt.closest<HTMLElement>('.st-cover-art');
    const buttons = [...colorArt.querySelectorAll<HTMLButtonElement>('[data-st-cover-seed]')];
    const onSeedClick = (btn: HTMLButtonElement) => () => {
      const seed = btn.dataset.stCoverSeed;
      if (!seed || !coverArtHost) return;
      const scheme = document.documentElement.getAttribute('data-mn-scheme') === 'dark' ? 'dark' : 'light';
      applyTheme({ seed, scheme, target: coverArtHost });
      for (const other of buttons) {
        const active = other === btn;
        other.setAttribute('aria-pressed', String(active));
        other.querySelector('.mn-shape')?.setAttribute('data-mn-shape', active ? 'cookie-9' : 'circle');
      }
    };
    buttons.forEach((btn) => {
      const handler = onSeedClick(btn);
      btn.addEventListener('click', handler);
      cleanups.push(() => btn.removeEventListener('click', handler));
    });
  }

  // 2. Typography cover living variable-font cycle
  const typeArt = container.querySelector<HTMLElement>('[data-st-type-art]');
  if (typeArt) {
    const word = typeArt.querySelector<HTMLElement>('.st-art-word');
    const nextBtn = container.querySelector<HTMLButtonElement>('[data-st-type-next]');
    let look = 0;
    const step = () => {
      look = (look + 1) % 4;
      word?.setAttribute('data-look', String(look));
    };
    if (word) cleanups.push(playWhileSeen(word, 2400, step));
    if (nextBtn) {
      nextBtn.addEventListener('click', step);
      cleanups.push(() => nextBtn.removeEventListener('click', step));
    }
  }

  // 3. Shapes cover morphing rotation + hub mini shapes
  const shapesArt = container.querySelector<HTMLElement>('[data-st-shapes-art], [data-st-morph-row]');
  if (shapesArt) {
    const items = [...shapesArt.querySelectorAll<HTMLElement>('.mn-shape')];
    const pool = ['soft-burst', 'cookie-9', 'clover-4', 'arch', 'flower', 'heart', 'sunny', 'gem', 'puffy', 'cookie-12', 'very-sunny', 'clover-8', 'pill', 'bun', 'fan'];
    let offset = 0;
    const shuffle = () => {
      offset = (offset + 3) % pool.length;
      items.forEach((el, i) => el.setAttribute('data-mn-shape', pool[(i + offset) % pool.length]!));
    };
    cleanups.push(playWhileSeen(shapesArt, 3200, shuffle));
    const btn = container.querySelector<HTMLButtonElement>('[data-st-shapes-shuffle]');
    if (btn) {
      btn.addEventListener('click', shuffle);
      cleanups.push(() => btn.removeEventListener('click', shuffle));
    }
  }

  // 4. Motion cover live spring curve animation
  const motionArt = container.querySelector<HTMLElement>('[data-st-motion-art]');
  if (motionArt) {
    const line = motionArt.querySelector<SVGPathElement>('.st-plot-line');
    const ghost = motionArt.querySelector<SVGPathElement>('.st-plot-ghost');
    const dot = motionArt.querySelector<SVGCircleElement>('circle');
    const buttons = [...motionArt.querySelectorAll<HTMLButtonElement>('[data-st-spring]')];
    let scheme: MotionScheme = 'expressive';
    let frame = 0;
    const at = (part: number) => {
      const [x, y] = springPlotPoint(scheme, part);
      line?.style.setProperty('stroke-dashoffset', String(1 - part));
      dot?.setAttribute('cx', x.toFixed(1));
      dot?.setAttribute('cy', y.toFixed(1));
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (reducedMotion()) {
        at(1);
        return;
      }
      const start = performance.now();
      const tick = (now: number) => {
        const part = Math.min(1, (now - start) / 720);
        at(part);
        if (part < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };
    buttons.forEach((button) => {
      const handler = () => {
        const next = button.dataset.stSpring as MotionScheme;
        scheme = next;
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        line?.setAttribute('d', springPlotPath(scheme));
        ghost?.setAttribute('d', springPlotPath(scheme === 'expressive' ? 'standard' : 'expressive'));
        run();
      };
      button.addEventListener('click', handler);
      cleanups.push(() => button.removeEventListener('click', handler));
    });
    at(1);
    cleanups.push(playWhileSeen(motionArt, 3400, run));
    cleanups.push(() => cancelAnimationFrame(frame));
  }

  return () => cleanups.forEach((fn) => fn());
}
