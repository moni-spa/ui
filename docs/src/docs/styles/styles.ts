/**
 * Encapsulated styles for the Estilos (Styles) hub and all 8 subsections.
 * Travels with the Styles pages so the rest of the docs do not carry them.
 */

const FLEX_LETTERS = [
  ...new Set('0123456789.,pxms−+AaGgExpresivaExpressiveFormaShapeColorTipoType'),
].join('');

export const ST_FLEX_FONT = `https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wdth,wght,ROND@25..151,100..900,0..100&amp;text=${encodeURIComponent(FLEX_LETTERS)}&amp;display=swap`;

export const ST_STYLES = `
/* ---------- shared typography & helpers ---------- */

.st-flex {
  font-family: 'Google Sans Flex', var(--mn-font-brand);
  font-variation-settings: 'ROND' 100;
  line-height: 1;
}

.st-section {
  display: flex;
  flex-direction: column;
  gap: 24px;
  min-inline-size: 0;
  scroll-margin-block-start: 32px;
}

.st-head {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-inline-size: 0;
}

.st-head h2,
.doc-editorial-main .doc-showcase-title,
.doc-editorial-main .doc-section-block > h2 {
  margin: 0;
  font-family: var(--mn-font-brand);
  font-size: clamp(1.8rem, 2.85vw, 2.45rem);
  line-height: 1.08;
  font-weight: 500;
  letter-spacing: -0.03em;
  text-wrap: balance;
}

.st-head p,
.doc-editorial-main .doc-showcase-desc,
.doc-editorial-main .doc-section-block > p.mn-body-medium {
  margin: 0;
  max-inline-size: 62ch;
  font-size: clamp(0.95rem, 1.1vw, 1.05rem);
  line-height: 1.55;
  color: var(--mn-color-on-surface-variant);
  text-wrap: pretty;
}

.st-head-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px 20px;
}

/* ---------- split cover (edge-to-edge [data-doc-hero]) ---------- */

.st-cover {
  display: grid;
  grid-template-columns: minmax(0, 0.94fr) minmax(0, 1.06fr);
  gap: 8px;
  block-size: clamp(384px, 44dvh, 456px);
}

.st-cover--hub {
  block-size: clamp(448px, 52dvh, 540px);
}

.st-cover-copy {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 20px;
  box-sizing: border-box;
  min-inline-size: 0;
  padding: clamp(28px, 3.6vw, 52px);
  border-radius: 32px;
  background: var(--doc-panel-bg);
}

.st-cover-text {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
  margin-block: auto;
}

.st-cover h1 {
  margin: 0;
  max-inline-size: 13ch;
  font-family: var(--mn-font-brand);
  font-size: clamp(2.35rem, 4.1vw, 4rem);
  line-height: 0.99;
  font-weight: 500;
  letter-spacing: -0.045em;
  text-wrap: balance;
}

.st-cover h1[data-long] {
  font-size: clamp(2.05rem, 3.3vw, 3.25rem);
  max-inline-size: 15ch;
  line-height: 1.03;
}

.st-cover--hub h1 {
  font-size: clamp(2.6rem, 4.8vw, 4.65rem);
}

.st-cover .doc-m3-hero-desc {
  margin: 0;
  max-inline-size: 42ch;
  font-size: clamp(1rem, 1.25vw, 1.18rem);
  line-height: 1.5;
  color: var(--mn-color-on-surface-variant);
  text-wrap: balance;
}

.st-cover-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-block-start: 6px;
}

.st-cover-facts {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.st-fact-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: var(--doc-page-bg);
  color: var(--mn-color-on-surface-variant);
  font: 500 0.78rem/1.2 var(--mn-font-plain);
  font-variant-numeric: tabular-nums;
}

.st-cover-art {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  place-items: center;
  min-inline-size: 0;
  block-size: 100%;
  box-sizing: border-box;
  padding: clamp(20px, 2.6vw, 34px);
  border-radius: 32px;
  overflow: clip;
  container-type: inline-size;
  background: light-dark(
    var(--mn-color-primary-container),
    color-mix(in srgb, var(--mn-color-primary-container) 34%, var(--mn-color-surface-container))
  );
  color: light-dark(var(--mn-color-on-primary-container), var(--mn-color-on-surface));
}

.st-cover-art > :not(.st-cover-ctrl) {
  justify-self: stretch;
}

.st-cover-art[data-canvas='dark'] {
  background: color-mix(in srgb, var(--mn-color-primary-container) 26%, #0d0a14);
  color: #f4effa;
}

.st-cover-art[data-canvas='primary'] {
  background: light-dark(
    var(--mn-color-primary),
    color-mix(in srgb, var(--mn-color-primary) 22%, var(--mn-color-surface-container-low))
  );
  color: light-dark(var(--mn-color-on-primary), var(--mn-color-primary));
}

.st-cover-art[data-canvas='tertiary'] {
  background: light-dark(
    var(--mn-color-tertiary-container),
    color-mix(in srgb, var(--mn-color-tertiary-container) 22%, var(--mn-color-surface-container-low))
  );
  color: light-dark(var(--mn-color-on-tertiary-container), var(--mn-color-tertiary-container));
}

.st-cover-art[data-canvas='secondary'] {
  background: light-dark(
    var(--mn-color-secondary-container),
    color-mix(in srgb, var(--mn-color-secondary-container) 62%, var(--mn-color-surface-container-low))
  );
  color: var(--mn-color-on-secondary-container);
}

.st-cover-art[data-canvas='lavender'] {
  background: var(--doc-lavender);
  color: var(--mn-color-on-surface);
}

.st-cover-art > .st-cover-ctrl {
  position: absolute;
  z-index: 3;
  inset-block-end: 16px;
  inset-inline-end: 16px;
}

/* ---------- cover artworks ---------- */

/* Hub cover: live 2x2 sculptural composition (scales cleanly from 390px to 2560px) */
.st-art-hub {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-template-rows: repeat(2, minmax(0, 1fr));
  gap: 10px;
  inline-size: 100%;
  block-size: 100%;
  min-block-size: 320px;
}

.st-art-hub-cell {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  min-inline-size: 0;
  min-block-size: 0;
  padding: clamp(14px, 2cqi, 22px);
  border-radius: 24px;
  overflow: clip;
  container-type: inline-size;
  text-decoration: none;
  transition: scale var(--mn-motion-spatial-fast);
}

.st-art-hub-cell:hover { scale: 1.015; }
.st-art-hub-cell:focus-visible { outline: var(--mn-focus-width) solid var(--mn-focus-color); outline-offset: 2px; }

.st-art-hub-cell--color { background: var(--mn-color-surface); color: var(--mn-color-on-surface); }
.st-art-hub-cell--type {
  background: light-dark(
    var(--mn-color-primary),
    color-mix(in srgb, var(--mn-color-primary) 26%, var(--mn-color-surface-container-low))
  );
  color: light-dark(var(--mn-color-on-primary), var(--mn-color-primary));
}
.st-art-hub-cell--shapes { background: color-mix(in srgb, var(--mn-color-primary-container) 24%, #0d0914); color: #f6f1fc; }
.st-art-hub-cell--motion {
  background: light-dark(
    var(--mn-color-tertiary-container),
    color-mix(in srgb, var(--mn-color-tertiary-container) 24%, var(--mn-color-surface-container-low))
  );
  color: light-dark(var(--mn-color-on-tertiary-container), var(--mn-color-tertiary-container));
}

.st-art-hub-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-shrink: 0;
  font: 500 0.94rem/1.2 var(--mn-font-plain);
}

.st-art-hub-swatches {
  flex: 1 1 auto;
  display: flex;
  gap: 5px;
  min-block-size: 68px;
}

.st-art-hub-swatches > span {
  flex: 1;
  border-radius: 10px;
}
.st-art-hub-swatches > :first-child { border-start-start-radius: 20px; border-end-start-radius: 20px; }
.st-art-hub-swatches > :last-child { border-start-end-radius: 20px; border-end-end-radius: 20px; }

.st-art-hub-aa {
  flex: 1 1 auto;
  display: grid;
  place-items: center;
  font-size: clamp(3.6rem, 34cqi, 6.8rem);
  font-weight: 700;
  font-stretch: 64%;
  letter-spacing: -0.04em;
}

.st-art-hub-shapes {
  flex: 1 1 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: clamp(6px, 4.5cqi, 18px);
}

.st-art-hub-shapes > .mn-shape {
  --mn-shape-size: clamp(34px, 24cqi, 82px);
  transition: clip-path var(--mn-motion-spatial-slow);
}

.st-art-hub-motion {
  flex: 1 1 auto;
  display: grid;
  place-items: center;
  min-block-size: 0;
  inline-size: 100%;
}

.st-art-hub-motion svg {
  inline-size: 100%;
  max-inline-size: 320px;
  block-size: 100%;
  max-block-size: 132px;
  overflow: visible;
}

/* Color cover: live chromatic sculpture + quick seed switcher */
.st-art-color {
  display: flex;
  flex-direction: column;
  gap: 14px;
  inline-size: 100%;
  max-inline-size: 620px;
  margin-inline: auto;
  block-size: 100%;
  justify-content: center;
}

.st-art-color-stage {
  display: grid;
  grid-template-columns: 1.25fr 1fr;
  gap: 8px;
  min-block-size: clamp(190px, 24dvh, 236px);
}

.st-art-color-hero {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 20px 22px;
  border-radius: 24px;
  background: light-dark(var(--mn-color-primary), color-mix(in srgb, var(--mn-color-primary) 24%, var(--mn-color-surface)));
  color: light-dark(var(--mn-color-on-primary), var(--mn-color-primary));
  transition: background-color 420ms, color 420ms;
}

.st-art-color-hero .st-flex {
  font-size: clamp(2.8rem, 11cqi, 4.4rem);
  font-weight: 700;
  font-stretch: 65%;
  letter-spacing: -0.04em;
}

.st-art-color-stack {
  display: grid;
  grid-template-rows: 1fr 1fr;
  gap: 8px;
}

.st-art-color-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 14px 18px;
  border-radius: 22px;
  transition: background-color 420ms, color 420ms;
}

.st-art-color-card--sec {
  background: var(--mn-color-secondary-container);
  color: var(--mn-color-on-secondary-container);
}

.st-art-color-card--ter {
  background: light-dark(
    var(--mn-color-tertiary-container),
    color-mix(in srgb, var(--mn-color-tertiary-container) 24%, var(--mn-color-surface))
  );
  color: light-dark(var(--mn-color-on-tertiary-container), var(--mn-color-tertiary-container));
}

.st-art-color-strip {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 3px;
  block-size: 46px;
}

.st-art-color-strip > span {
  display: grid;
  place-items: center;
  border-radius: 6px;
  font: 500 0.72rem/1 var(--mn-font-mono);
  transition: background-color 420ms, color 420ms;
}
.st-art-color-strip > :first-child { border-start-start-radius: 18px; border-end-start-radius: 18px; }
.st-art-color-strip > :last-child { border-start-end-radius: 18px; border-end-end-radius: 18px; }

.st-art-color-dots {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.st-art-seed-btn {
  position: relative;
  display: grid;
  place-items: center;
  inline-size: 40px;
  block-size: 40px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
}

.st-art-seed-btn > .mn-shape {
  --mn-shape-size: 32px;
  background: var(--st-dot);
  transition: clip-path var(--mn-motion-spatial-default), scale var(--mn-motion-spatial-fast);
}

.st-art-seed-btn:hover > .mn-shape { scale: 1.1; }
.st-art-seed-btn[aria-pressed='true'] > .mn-shape { scale: 1.2; }
.st-art-seed-btn[aria-pressed='true']::after {
  content: '';
  position: absolute;
  inline-size: 11px;
  block-size: 11px;
  border-radius: 50%;
  background: #fff;
}

.st-art-seed-btn:focus-visible {
  outline: var(--mn-focus-width) solid var(--mn-focus-color);
  outline-offset: 2px;
}

/* Typography cover: monumental living variable-axis specimen */
.st-art-type {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 18px;
  inline-size: 100%;
  block-size: 100%;
  padding-block: 12px 36px;
}

.st-art-word {
  display: flex;
  justify-content: center;
  align-items: baseline;
  font-size: clamp(3.2rem, 16.5cqi, 8.2rem);
  white-space: nowrap;
}

.st-art-word > span {
  font-variation-settings: 'wdth' 52, 'wght' 350, 'ROND' 100;
  transition: font-variation-settings 850ms cubic-bezier(0.3, 1.3, 0.5, 1);
  transition-delay: calc(var(--i) * 42ms);
}

.st-art-word > :nth-child(3n + 1) { font-variation-settings: 'wdth' 96, 'wght' 900, 'ROND' 100; }
.st-art-word[data-look='1'] > span { font-variation-settings: 'wdth' 92, 'wght' 860, 'ROND' 100; }
.st-art-word[data-look='1'] > :nth-child(2n) { font-variation-settings: 'wdth' 38, 'wght' 480, 'ROND' 0; }
.st-art-word[data-look='2'] > span { font-variation-settings: 'wdth' 66, 'wght' 720, 'ROND' 100; }
.st-art-word[data-look='3'] > span { font-variation-settings: 'wdth' calc(108 - var(--i) * 8), 'wght' calc(900 - var(--i) * 70), 'ROND' 100; }

.st-art-type-axes {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}

.st-art-type-axes > span {
  padding: 6px 12px;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 14%, transparent);
  font: 500 0.76rem/1 var(--mn-font-mono);
}

/* Shapes cover: dark dramatic morphing sculpture (6x2 landscape on wide, 4x3 on compact) */
.st-art-shapes {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: clamp(12px, 2cqi, 20px);
  inline-size: 100%;
  max-inline-size: 640px;
  margin-inline: auto;
}

.st-art-shapes > .mn-shape {
  --mn-shape-size: 100%;
  block-size: auto;
  transition: clip-path var(--mn-motion-spatial-slow);
}

.st-art-shapes > [data-tone='0'] { background: var(--mn-color-primary); }
.st-art-shapes > [data-tone='1'] { background: var(--mn-color-tertiary); }
.st-art-shapes > [data-tone='2'] { background: var(--mn-color-tertiary-container); }
.st-art-shapes > [data-tone='3'] { background: var(--mn-color-secondary); }
.st-art-shapes > [data-tone='4'] { background: var(--mn-color-primary-fixed-dim, var(--mn-color-primary)); }

/* Motion cover: live M3E_SPRINGS curve + toggle */
.st-art-motion {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  inline-size: 100%;
  block-size: 100%;
}

.st-art-motion svg {
  inline-size: 100%;
  max-inline-size: 600px;
  block-size: auto;
  max-block-size: 256px;
  overflow: visible;
}

.st-art-motion line {
  stroke: currentColor;
  stroke-width: 1;
  stroke-dasharray: 2 6;
  opacity: 0.48;
}

.st-plot-line, .st-plot-ghost {
  fill: none;
  stroke: currentColor;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.st-plot-line { stroke-width: 5; stroke-dasharray: 1; }
.st-plot-ghost { stroke-width: 2; opacity: 0.28; }
.st-art-motion circle { fill: light-dark(var(--mn-color-tertiary), var(--mn-color-tertiary-container)); }

/* Elevation cover: stepped architectural layers */
.st-art-elev {
  display: flex;
  flex-direction: column;
  gap: 10px;
  inline-size: 100%;
  max-inline-size: 560px;
  margin-inline: auto;
}

.st-art-elev-layer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 22px;
  border-radius: 20px;
  margin-inline-start: calc(var(--step) * 14px);
  color: var(--mn-color-on-surface);
  transition: translate var(--mn-motion-spatial-fast);
}

.st-art-elev-layer:hover { translate: 6px -2px; }

/* Spacing cover: rhythmic bar ruler + density chips */
.st-art-space {
  display: flex;
  flex-direction: column;
  gap: 12px;
  inline-size: 100%;
  max-inline-size: 560px;
  margin-inline: auto;
}

.st-art-space-bars {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: clamp(8px, 2cqi, 16px);
  block-size: 196px;
  padding: 24px 26px 18px;
  border-radius: 24px;
  background: var(--mn-color-surface);
  color: var(--mn-color-on-surface);
}

.st-art-space-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  block-size: 100%;
}

.st-art-space-col > i {
  display: block;
  inline-size: 100%;
  max-inline-size: 40px;
  border-radius: 999px;
  background: var(--mn-color-primary);
}

.st-art-space-col:nth-child(even) > i {
  background: var(--mn-color-tertiary);
}

.st-art-space-col > span {
  font: 500 0.76rem/1 var(--mn-font-mono);
  color: var(--mn-color-on-surface-variant);
}

.st-art-space-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 6px;
  padding: 14px;
  border-radius: 20px;
  background: var(--mn-color-surface);
}

.st-art-space-grid > i {
  display: block;
  block-size: 34px;
  border-radius: 8px;
  background: var(--mn-color-primary-container);
}

/* Icons cover: vibrant glyph matrix in M3 shapes */
.st-art-icons {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: clamp(10px, 2.2cqi, 16px);
  inline-size: 100%;
  max-inline-size: 480px;
  margin-inline: auto;
}

.st-art-icon-cell {
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  min-block-size: 76px;
  border-radius: 26px;
  background: var(--mn-color-surface);
  color: var(--mn-color-on-surface);
  transition: scale var(--mn-motion-spatial-fast), background-color var(--mn-motion-effects-fast);
}

.st-art-icon-cell[data-accent='primary'] { background: var(--mn-color-primary); color: var(--mn-color-on-primary); }
.st-art-icon-cell[data-accent='tertiary'] { background: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container); }
.st-art-icon-cell[data-accent='pill'] { border-radius: 999px; background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container); }
.st-art-icon-cell:hover { scale: 1.07; }

/* CSS Reference cover: token & selector matrix */
.st-art-ref {
  display: flex;
  flex-direction: column;
  gap: 10px;
  inline-size: 100%;
  max-inline-size: 560px;
  margin-inline: auto;
}

.st-art-ref-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 15px 20px;
  border-radius: 20px;
  background: var(--mn-color-surface);
  color: var(--mn-color-on-surface);
  font: 500 0.86rem/1.2 var(--mn-font-mono);
}

.st-art-ref-tag {
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--mn-color-secondary-container);
  color: var(--mn-color-on-secondary-container);
  font: 500 0.72rem/1 var(--mn-font-plain);
}

.st-art-ref-swatch {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.st-art-ref-swatch > i {
  inline-size: 18px;
  block-size: 18px;
  border-radius: 50%;
}

/* ---------- hub poster bento grid ---------- */

.st-posters {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 12px;
}

.st-poster {
  grid-column: span 4;
  display: flex;
  flex-direction: column;
  min-inline-size: 0;
  border-radius: 28px;
  overflow: clip;
  background: var(--doc-panel-bg);
  color: inherit;
  text-decoration: none;
  transition: background-color var(--mn-motion-effects-fast);
}

.st-poster--wide {
  grid-column: span 6;
}

.st-poster:hover {
  background: var(--mn-color-secondary-container);
}

.st-poster:focus-visible {
  outline: var(--mn-focus-width) solid var(--mn-focus-color);
  outline-offset: 2px;
}

.st-poster-stage {
  position: relative;
  display: grid;
  place-items: center;
  min-block-size: 204px;
  box-sizing: border-box;
  padding: 22px;
  border-radius: 28px;
  overflow: clip;
  container-type: inline-size;
  transition: border-radius var(--mn-motion-spatial-default);
}

.st-poster-stage > * {
  transition: transform var(--mn-motion-spatial-slow);
}

@media (hover: hover) {
  .st-poster:hover .st-poster-stage { border-radius: 56px; }
  .st-poster:hover .st-poster-stage > * { transform: scale(1.04); }
}

.st-poster:active .st-poster-stage { border-radius: 56px; }

/* Segmented borderless prop lists on Estilos pages */
.doc-editorial-main .doc-props {
  display: grid;
  gap: 3px;
  border: 0;
  border-radius: 24px;
  background: none;
  overflow: hidden;
}

.doc-editorial-main .doc-props > div {
  padding: 18px 22px;
  border: 0;
  border-radius: 8px;
  background: var(--doc-panel-bg);
}

.st-poster--wide .st-poster-stage {
  min-block-size: 236px;
}

.st-poster-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 20px 22px 24px;
}

.st-poster-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.st-poster-title h3 {
  margin: 0;
  font-family: var(--mn-font-brand);
  font-size: 1.32rem;
  font-weight: 500;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.st-poster-badge {
  flex-shrink: 0;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--doc-page-bg);
  color: var(--mn-color-on-surface-variant);
  font: 500 0.74rem/1 var(--mn-font-plain);
  font-variant-numeric: tabular-nums;
}

.st-poster-body p {
  margin: 0;
  color: var(--mn-color-on-surface-variant);
  font-size: 0.94rem;
  line-height: 1.48;
  text-wrap: pretty;
}

.st-poster:hover .st-poster-body p {
  color: var(--mn-color-on-secondary-container);
}

/* Poster stages — harmonious light & dark contrast across all 8 cards */
.st-ps-color {
  background: light-dark(
    var(--mn-color-primary-container),
    color-mix(in srgb, var(--mn-color-primary-container) 26%, #16131c)
  );
  color: light-dark(var(--mn-color-on-primary-container), var(--mn-color-primary-container));
}

.st-ps-color-bars {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 4px;
  inline-size: 100%;
  block-size: 144px;
}

.st-ps-color-bars > span {
  display: flex;
  align-items: flex-end;
  padding: 10px 8px;
  border-radius: 8px;
  font: 500 0.7rem/1 var(--mn-font-mono);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.st-ps-color-bars > :first-child { border-start-start-radius: 22px; border-end-start-radius: 22px; }
.st-ps-color-bars > :last-child { border-start-end-radius: 22px; border-end-end-radius: 22px; }

.st-ps-type {
  background: light-dark(
    var(--mn-color-primary),
    color-mix(in srgb, var(--mn-color-primary) 24%, #14121d)
  );
  color: light-dark(var(--mn-color-on-primary), var(--mn-color-primary));
}

.st-ps-type-glyph {
  font-size: clamp(4.5rem, 24cqi, 7.4rem);
  font-weight: 800;
  font-stretch: 66%;
  letter-spacing: -0.04em;
}

.st-ps-shapes {
  background: color-mix(in srgb, var(--mn-color-primary-container) 22%, #0e0a16);
}

.st-ps-shapes-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 70px));
  gap: 12px;
  justify-content: center;
  inline-size: 100%;
}

.st-ps-shapes-grid > .mn-shape { --mn-shape-size: 100%; block-size: auto; }

.st-ps-motion {
  background: light-dark(
    var(--mn-color-tertiary-container),
    color-mix(in srgb, var(--mn-color-tertiary-container) 24%, #17130d)
  );
  color: light-dark(var(--mn-color-on-tertiary-container), var(--mn-color-tertiary-container));
}

.st-ps-motion svg {
  inline-size: 100%;
  max-inline-size: 320px;
  block-size: 132px;
  overflow: visible;
}

.st-ps-elev {
  background: light-dark(
    var(--mn-color-primary-container),
    color-mix(in srgb, var(--mn-color-primary-container) 24%, #111521)
  );
  color: light-dark(var(--mn-color-on-primary-container), var(--mn-color-on-surface));
}

.st-ps-elev-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
  inline-size: 100%;
  max-inline-size: 300px;
}

.st-ps-elev-stack > span {
  display: flex;
  justify-content: space-between;
  padding: 11px 16px;
  border-radius: 14px;
  font: 500 0.8rem/1 var(--mn-font-mono);
}

.st-ps-space {
  background: light-dark(
    var(--mn-color-secondary-container),
    color-mix(in srgb, var(--mn-color-secondary-container) 56%, #121611)
  );
  color: var(--mn-color-on-secondary-container);
}

.st-ps-space-bars {
  display: flex;
  align-items: flex-end;
  gap: 10px;
  block-size: 124px;
}

.st-ps-space-bars > i {
  display: block;
  inline-size: 28px;
  border-radius: 999px;
  background: var(--mn-color-secondary);
}

.st-ps-space-bars > :nth-child(even) {
  background: var(--mn-color-primary);
}

.st-ps-icons {
  background: light-dark(
    var(--mn-color-primary-container),
    color-mix(in srgb, var(--mn-color-primary-container) 26%, #1a1118)
  );
  color: light-dark(var(--mn-color-on-primary-container), var(--mn-color-on-surface));
}

.st-ps-icons-grid {
  display: grid;
  grid-template-columns: repeat(4, 52px);
  gap: 10px;
}

.st-ps-icons-grid > span {
  display: grid;
  place-items: center;
  inline-size: 52px;
  block-size: 52px;
  border-radius: 16px;
  background: var(--mn-color-surface);
  color: var(--mn-color-on-surface);
}

.st-ps-ref {
  background: color-mix(in srgb, var(--mn-color-secondary-container) 36%, #14121b);
  color: #f3effa;
}

.st-ps-ref-lines {
  display: flex;
  flex-direction: column;
  gap: 8px;
  inline-size: 100%;
  max-inline-size: 300px;
  font: 500 0.8rem/1.2 var(--mn-font-mono);
}

.st-ps-ref-lines > span {
  padding: 9px 12px;
  border-radius: 12px;
  background: rgb(255 255 255 / 0.1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------- subsection upgraded surfaces & labs ---------- */

.st-lab {
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-sizing: border-box;
  padding: clamp(18px, 2.6vw, 28px);
  border-radius: 32px;
  background: var(--doc-panel-bg);
  min-inline-size: 0;
}

.st-lab-inner {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: clamp(16px, 2.2vw, 24px);
  border-radius: 24px;
  background: var(--doc-page-bg);
  min-inline-size: 0;
}

.st-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
}

.st-toolbar > .mn-field {
  flex: 1 1 200px;
  max-inline-size: 260px;
}

/* Segmented semantic strip (Color) */
.st-semantic-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 4px;
}

.st-semantic-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 18px;
  border-radius: 8px;
  font: 500 0.9rem/1.2 var(--mn-font-plain);
}

.st-semantic-cell:first-child { border-start-start-radius: 22px; border-end-start-radius: 22px; }
.st-semantic-cell:last-child { border-start-end-radius: 22px; border-end-end-radius: 22px; }

/* Variant gallery cards */
.st-variant-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px;
  border-radius: 24px;
  background: var(--doc-panel-bg);
  transition: background-color var(--mn-motion-effects-fast);
}

.st-variant-card:has([aria-pressed='true']) {
  background: var(--mn-color-secondary-container);
  color: var(--mn-color-on-secondary-container);
  box-shadow: inset 0 0 0 2px var(--mn-color-primary);
}

.st-variant-card:has([aria-pressed='true']) p {
  color: inherit;
}

.st-variant-bar {
  display: flex;
  gap: 2px;
  block-size: 58px;
  margin-block-end: 8px;
}

.st-variant-bar > span { flex: 1; border-radius: 5px; }
.st-variant-bar > :first-child { border-start-start-radius: 16px; border-end-start-radius: 16px; }
.st-variant-bar > :last-child { border-start-end-radius: 16px; border-end-end-radius: 16px; }

/* Concentric corner visual explainer (Shapes) */
.st-concentric {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 20px 28px;
  padding: 24px;
  border-radius: 28px;
  background: var(--doc-panel-bg);
}

.st-concentric-demo {
  display: grid;
  place-items: center;
  inline-size: 136px;
  block-size: 108px;
  padding: 12px;
  box-sizing: border-box;
  border-radius: 28px;
  background: var(--mn-color-secondary-container);
}

.st-concentric-demo > span {
  display: grid;
  place-items: center;
  inline-size: 100%;
  block-size: 100%;
  border-radius: 16px;
  background: var(--mn-color-primary);
  color: var(--mn-color-on-primary);
  font: 500 0.78rem/1 var(--mn-font-mono);
}

/* Spacing visual ruler */
.st-ruler {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.st-ruler-row {
  display: grid;
  grid-template-columns: minmax(144px, 176px) 56px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  padding: 10px 16px;
  border-radius: 10px;
  background: var(--doc-panel-bg);
}

.st-ruler-row:first-child { border-start-start-radius: 22px; border-start-end-radius: 22px; }
.st-ruler-row:last-child { border-end-start-radius: 22px; border-end-end-radius: 22px; }

.st-ruler-bar {
  display: block;
  block-size: 12px;
  border-radius: 999px;
  background: var(--mn-color-primary);
}

/* Window size classes segmented track */
.st-wsc-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 4px;
}

.st-wsc-cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  border-radius: 10px;
  background: var(--doc-panel-bg);
  transition: background-color var(--mn-motion-effects-fast), color var(--mn-motion-effects-fast);
}

.st-wsc-cell:first-child { border-start-start-radius: 22px; border-end-start-radius: 22px; }
.st-wsc-cell:last-child { border-start-end-radius: 22px; border-end-end-radius: 22px; }

.st-wsc-cell[data-active='true'] {
  background: var(--mn-color-primary-container);
  color: var(--mn-color-on-primary-container);
}

.st-wsc-cell[data-active='true'] .mn-text-muted {
  color: inherit;
}

/* Stylesheets band on Hub */
.st-sheets-band {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
  gap: 12px;
  align-items: stretch;
}

.st-sheets-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.st-sheet-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 20px;
  border-radius: 10px;
  background: var(--doc-panel-bg);
}

.st-sheet-item:first-child { border-start-start-radius: 24px; border-start-end-radius: 24px; }
.st-sheet-item:last-child { border-end-start-radius: 24px; border-end-end-radius: 24px; }

/* Icon tiles upgraded */
.st-icon-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-block-size: 92px;
  padding: 14px 10px;
  border: 0;
  border-radius: 20px;
  background: var(--doc-page-bg);
  color: var(--mn-color-on-surface);
  cursor: pointer;
  transition: background-color var(--mn-motion-effects-fast), scale var(--mn-motion-spatial-fast);
}

.st-icon-tile:hover {
  background: var(--mn-color-secondary-container);
  color: var(--mn-color-on-secondary-container);
  scale: 1.03;
}

.st-icon-tile:focus-visible {
  outline: var(--mn-focus-width) solid var(--mn-focus-color);
  outline-offset: 2px;
}

/* Shape workbench stage upgraded */
.st-shape-stage-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 24px 18px;
  border-radius: 24px;
  background: color-mix(in srgb, var(--mn-color-primary-container) 36%, var(--doc-page-bg));
}

/* ---------- responsive breakpoints ---------- */

@media (max-width: 1180px) {
  .st-poster { grid-column: span 6; }
  .st-poster--wide { grid-column: span 6; }
  .st-art-shapes { grid-template-columns: repeat(4, minmax(0, 1fr)); max-inline-size: 320px; gap: 10px; }
  .st-wsc-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .st-wsc-cell:first-child, .st-wsc-cell:last-child { border-radius: 14px; }
  .st-sheets-band { grid-template-columns: minmax(0, 1fr); }
}

@media (max-width: 959.98px) {
  .st-cover,
  .st-cover--hub {
    grid-template-columns: minmax(0, 1fr);
    block-size: auto;
  }
  .st-cover-art { min-block-size: 280px; }
  .st-art-shapes { max-inline-size: 380px; gap: 12px; }
  .st-semantic-strip { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .st-semantic-cell:first-child, .st-semantic-cell:last-child { border-radius: 16px; }
  .st-semantic-cell { border-radius: 16px; }
}

@media (max-width: 719.98px) {
  .st-cover-copy, .st-cover-art { border-radius: 28px; }
  .st-cover-art:has(.st-cover-ctrl) { padding-block-end: 68px; }
  .st-cover-copy { padding: 28px 22px 24px; }
  .st-poster, .st-poster--wide { grid-column: 1 / -1; }
  .st-art-hub { grid-template-columns: repeat(2, minmax(0, 1fr)); min-block-size: 260px; }
  .st-art-color-stage { grid-template-columns: minmax(0, 1fr); }
  .st-art-color-strip { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .st-art-color-strip > span { font-size: 0.62rem; }
  .st-concentric { grid-template-columns: minmax(0, 1fr); }
  .st-wsc-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .st-ruler-row { grid-template-columns: minmax(112px, 136px) 48px minmax(0, 1fr); padding: 10px 12px; }
  .st-lab { padding: 16px; border-radius: 26px; }
  .st-lab-inner { padding: 14px; border-radius: 20px; }
  .st-art-elev-layer { margin-inline-start: calc(var(--step) * 8px); }
}

@media (max-width: 399.98px) {
  .st-semantic-strip { grid-template-columns: minmax(0, 1fr); }
  .st-wsc-grid { grid-template-columns: minmax(0, 1fr); }
}

@media (max-width: 339.98px) {
  .st-art-hub { grid-template-columns: minmax(0, 1fr); }
}

@media (prefers-reduced-motion: reduce) {
  .st-art-word > span,
  .st-art-shapes > .mn-shape,
  .st-art-hub-shapes > .mn-shape,
  .st-art-seed-btn > .mn-shape {
    transition: none;
  }
}
`;
