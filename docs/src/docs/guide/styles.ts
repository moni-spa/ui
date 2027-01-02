/** Styles of “Get started” and “Develop”. They travel with the cover of each page, so the rest of the docs do not carry them. */
export const GUIDE_STYLES = `
[data-guide] {
  --doc-gap-section: clamp(80px, 8.4vw, 124px);
  --doc-gap-topic: 64px;
  --doc-gap-block: 32px;
  --doc-gap-text: 18px;
  --guide-r: 28px;
  --guide-r-in: 8px;
  /* The accents of the blocks. In dark the containers of the palette are too bright for something this large */
  --guide-rose: light-dark(var(--mn-color-tertiary-container), color-mix(in srgb, var(--mn-color-tertiary-container) 24%, var(--mn-color-surface)));
  --guide-on-rose: light-dark(var(--mn-color-on-tertiary-container), var(--mn-color-tertiary-container));
  --guide-strong: light-dark(var(--mn-color-primary), var(--mn-color-primary-container));
  --guide-on-strong: light-dark(var(--mn-color-on-primary), var(--mn-color-on-primary-container));
}
/* Figures and words in the typeface of Material, with its width, its weight and its roundness */
.guide-big { display: inline-block; font-family: 'Google Sans Flex', var(--mn-font-brand); line-height: 1; letter-spacing: -0.02em; }

/* ---------- cover ---------- */

.guide-cover { grid-template-columns: minmax(0, 1fr) minmax(0, 1.04fr); min-block-size: clamp(400px, 54vh, 540px); }
.guide-cover .doc-m3-hero-copy { gap: 24px; padding: clamp(32px, 4.4vw, 72px); border-radius: 32px; }
.guide-cover .doc-m3-hero-title { font-size: clamp(2.75rem, 5.4vw, 5.25rem); line-height: 1; letter-spacing: -0.045em; text-wrap: balance; }
.guide-cover .doc-m3-hero-title[data-long] { font-size: clamp(2.5rem, 4.3vw, 4.25rem); }
.guide-cover .doc-m3-hero-desc { max-inline-size: 34ch; font-size: clamp(1.05rem, 1.4vw, 1.3rem); line-height: 1.5; text-wrap: balance; }
.guide-cover .doc-m3-hero-art { border-radius: 32px; background: none; }
.guide-cover-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-block-start: 8px; }

/* ---------- pictures: a poster of 600 x 440 that fits wherever it goes ---------- */

/* It fills its frame without taking part in its size: with \`block-size: 100%\` the units of the container read 0 */
:is(.guide-cover .doc-m3-hero-art, .guide-card-art, .guide-pager-art) { position: relative; }
.guide-scene { position: absolute; inset: 0; overflow: hidden; container-type: size; border-radius: inherit; }
.guide-scene-art {
  position: absolute;
  inset-block-start: 50%;
  inset-inline-start: 50%;
  inline-size: 600px;
  block-size: 440px;
  margin: -220px 0 0 -300px;
  direction: ltr;
  /* How much larger or smaller than 600 x 440 its place is, with a little air around */
  scale: min(tan(atan2(100cqw, 640px)), tan(atan2(100cqh, 452px)));
}
.guide-at, .guide-at-start { position: absolute; translate: -50% -50%; }
.guide-at-start { translate: 0 -50%; }
.guide-at > .mn-shape, .guide-at .guide-tag { display: grid; }
.guide-scene :is(.mn-shape > svg, .mn-shape > .guide-big) { grid-area: 1 / 1; }
.guide-paper { box-sizing: border-box; overflow: hidden; }
.guide-mono { display: block; font-family: var(--mn-font-mono); font-weight: 500; line-height: 1.5; white-space: nowrap; }
.guide-mono > span { opacity: 0.55; }
.guide-mono :is(em, b) { font-style: normal; font-weight: 500; }
.guide-mono em { color: var(--mn-color-inverse-primary); }
.guide-mono b { color: light-dark(var(--mn-color-tertiary-container), var(--mn-color-on-tertiary-container)); }
.guide-mono i { display: inline-block; inline-size: 2px; block-size: 1.2em; vertical-align: -0.22em; background: currentColor; }
.guide-tag { display: grid; padding: 12px 20px; border-radius: 99px; font-family: var(--mn-font-mono); font-weight: 600; line-height: 1.3; white-space: nowrap; }
span.guide-tag { font-family: var(--mn-font-brand); font-weight: 500; }
.guide-words { display: grid; gap: 9px; inline-size: 100%; }
.guide-words > i { block-size: 9px; border-radius: 9px; background: color-mix(in srgb, currentColor 18%, transparent); }
.guide-key { display: grid; place-items: center; box-sizing: border-box; block-size: 92px; padding-inline: 20px; border-radius: 28px; font: 500 30px/1 var(--mn-font-brand); box-shadow: inset 0 -7px color-mix(in srgb, currentColor 16%, transparent); }
.guide-focus { display: inline-grid; padding: 9px; border: 7px solid var(--mn-color-tertiary); border-radius: 99px; }
.guide-say { display: flex; align-items: center; gap: 14px; padding: 20px 28px; border-radius: 40px 40px 40px 8px; font: 500 23px/1.2 var(--mn-font-brand); white-space: nowrap; }
.guide-plain { box-sizing: border-box; inline-size: 218px; block-size: 262px; padding: 26px; background: #fff; color: #1b1b1b; font-family: 'Times New Roman', serif; }
.guide-plain b { font-size: 36px; }
.guide-plain p { margin: 12px 0 18px; font-size: 18px; }
.guide-plain span { display: inline-block; padding: 3px 9px; border: 1px solid #767676; border-radius: 3px; background: #efefef; font: 14px Arial, sans-serif; }
.guide-old { display: grid; gap: 20px; box-sizing: border-box; inline-size: 232px; padding: 32px 26px; background: #f1f1f1; color: #333; font: 15px Arial, sans-serif; }
.guide-old > span { padding: 12px; border-radius: 3px; background: #8a8f98; color: #fff; text-align: center; }
.guide-old > label { display: flex; align-items: center; gap: 9px; }
.guide-old i { inline-size: 15px; block-size: 15px; box-sizing: border-box; border: 1px solid #888; background: #fff; }
.guide-old em { padding: 11px; border: 1px solid #b5b5b5; background: #fff; font-style: normal; }
.guide-layer { display: block; inline-size: 232px; block-size: 232px; border-radius: 52px; transform: rotateX(62deg) rotateZ(45deg); }
.guide-column { display: grid; align-content: space-between; justify-items: center; box-sizing: border-box; inline-size: 176px; padding: 44px 0 64px; border-radius: 88px; font: 500 23px/1 var(--mn-font-brand); }
.guide-strip { position: absolute; display: flex; align-items: center; justify-content: space-between; box-sizing: border-box; block-size: 78px; padding-inline: 30px 26px; border-radius: 39px; white-space: nowrap; }
.guide-strip > code { font: 600 21px/1 var(--mn-font-mono); }
.guide-strip > b { font: 500 21px/1 var(--mn-font-brand); }
.guide-prefix { display: block; padding: 18px 44px 24px; border-radius: 99px; white-space: nowrap; }
.guide-prefix .guide-big > span { opacity: 0.62; }
.guide-search { display: flex; align-items: center; gap: 16px; box-sizing: border-box; inline-size: 470px; padding: 24px 30px; border-radius: 99px; font: 400 27px/1 var(--mn-font-brand); }
.guide-search > i { inline-size: 2px; block-size: 30px; margin-inline-start: -12px; background: var(--mn-color-primary); }
.guide-name { display: flex; align-items: center; gap: 16px; padding: 13px 20px; border-radius: 24px; }
.guide-name > b { font: 500 22px/1 var(--mn-font-mono); opacity: 0.6; }
.guide-name > code { font: 500 20px/1.3 var(--mn-font-mono); }
.guide-name > small { margin-inline-start: auto; font-size: 17px; }
.guide-name mark { background: none; color: inherit; opacity: 0.6; }
.guide-cell { display: grid; place-items: center; inline-size: 272px; block-size: 112px; }
.guide-lens { position: relative; display: grid; place-items: center; inline-size: 392px; block-size: 392px; border: 22px solid var(--mn-color-inverse-surface); border-radius: 50%; box-sizing: border-box; }
.guide-lens > i { position: absolute; font: 600 18px/1 var(--mn-font-mono); color: var(--mn-color-tertiary); }
.guide-lens > i::before { content: ''; position: absolute; background: currentColor; }
.guide-lens > [data-side='top'] { inset-block-start: 74px; }
.guide-lens > [data-side='start'] { display: none; }
.guide-lens > [data-side='top']::before { inset: 26px -96px auto; block-size: 3px; border-radius: 3px; }

/* ---------- titles and texts ---------- */

[data-guide] .doc-showcase-title { font-size: clamp(2rem, 3.4vw, 3rem); font-weight: 500; line-height: 1.08; letter-spacing: -0.035em; text-wrap: balance; }
[data-guide] .doc-showcase-desc { max-inline-size: 62ch; font-size: clamp(1rem, 1.2vw, 1.1rem); line-height: 1.6; text-wrap: pretty; }
[data-guide] .doc-showcase-title[data-step] { display: flex; align-items: center; gap: 20px; }
.guide-step { display: grid; place-items: center; flex-shrink: 0; inline-size: 76px; block-size: 76px; border-radius: 28px; background: var(--mn-color-primary); color: var(--mn-color-on-primary); font: 700 2.5rem/1 'Google Sans Flex', var(--mn-font-brand); font-variation-settings: 'ROND' 100; letter-spacing: 0; }
.guide-step > i { position: absolute; opacity: 0; }
[id='paso-2'] .guide-step { border-radius: 50%; background: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container); }
[id='paso-3'] .guide-step { border-radius: 28px 28px 28px 8px; background: var(--mn-color-inverse-surface); color: var(--mn-color-inverse-on-surface); }
[id='paso-4'] .guide-step { border-radius: 50% 50% 28px 28px; background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container); }

.guide-figure { --mn-shape-size: 56px; flex-shrink: 0; background: var(--guide-tone, var(--mn-color-primary)); color: var(--guide-ink, var(--mn-color-on-primary)); }

[data-guide] .doc-bullet-list { display: grid; gap: 3px; margin-block-end: 0; padding: 0; list-style: none; border-radius: var(--guide-r); overflow: hidden; }
[data-guide] .doc-bullet-list > li { display: flex; align-items: flex-start; gap: 20px; padding: 22px 28px; border-radius: var(--guide-r-in); background: var(--doc-panel-bg); font-size: 1rem; line-height: 1.6; }
[data-guide] .doc-bullet-list > li > span:last-child { min-inline-size: 0; }
.doc-bullet-list .guide-figure { --mn-shape-size: 16px; margin-block-start: 5px; }
.doc-bullet-list > li:nth-child(3n + 2) .guide-figure { --guide-tone: var(--mn-color-tertiary); }
.doc-bullet-list > li:nth-child(3n) .guide-figure { --guide-tone: var(--mn-color-secondary); }

.guide-facts { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 8px; margin-block-end: 0; padding: 0; list-style: none; }
.guide-facts > li { display: flex; flex-direction: column; gap: 48px; justify-content: space-between; padding: 30px 28px 28px; border-radius: var(--guide-r); background: var(--doc-lavender); line-height: 1.55; }
.guide-facts > li:nth-child(3n + 2) { background: var(--guide-rose); color: var(--guide-on-rose); }
.guide-facts > li:nth-child(3n) { background: var(--guide-strong); color: var(--guide-on-strong); }
.guide-facts .guide-big { font-size: clamp(2.5rem, 4.4vw, 3.75rem); font-weight: 750; letter-spacing: -0.04em; font-variation-settings: 'ROND' 100, 'wdth' 92; }
.guide-facts .mn-link { color: inherit; }

.guide-choices { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 8px; margin-block-end: 0; padding: 0; list-style: none; }
.guide-choices > li { display: flex; flex-direction: column; gap: 40px; padding: 28px; border-radius: var(--guide-r); background: var(--doc-panel-bg); line-height: 1.55; }

[data-guide] .mn-callout { --guide-note: var(--mn-color-secondary-container); --guide-on-note: var(--mn-color-on-secondary-container); background: var(--guide-note); color: var(--guide-on-note); display: flex; flex-direction: row; align-items: center; gap: 20px; padding: 20px 28px 20px 20px; border-radius: var(--guide-r); }
[data-guide] .mn-callout[data-mn-variant='warning'] { --guide-note: var(--guide-rose); --guide-on-note: var(--guide-on-rose); }
[data-guide] .mn-callout::before { display: none; }
[data-guide] .mn-callout p { font-size: 0.97rem; line-height: 1.6; }
.mn-callout .guide-figure { --mn-shape-size: 44px; --guide-tone: var(--guide-on-note); --guide-ink: var(--guide-note); }
[data-guide] .mn-callout .mn-link { color: inherit; }

[data-guide] [id='de-un-vistazo'] .guide-tile h3 { font: 750 clamp(2.75rem, 4.8vw, 4.25rem)/1 'Google Sans Flex', var(--mn-font-brand); font-variation-settings: 'ROND' 100, 'wdth' 92; letter-spacing: -0.045em; }

/* What is supported and the numbers of a version, as large as they matter */
.guide-browsers { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.guide-browsers > article { display: flex; flex-direction: column; justify-content: space-between; gap: 72px; padding: 28px; border-radius: var(--guide-r); background: var(--doc-lavender); }
.guide-browsers > :nth-child(2) { background: var(--guide-rose); color: var(--guide-on-rose); }
.guide-browsers > :nth-child(3) { background: var(--guide-strong); color: var(--guide-on-strong); }
.guide-browsers h3 { margin: 0; font: 500 1.25rem/1.2 var(--mn-font-brand); }
.guide-browsers strong { font: 750 clamp(3.5rem, 8.4vw, 7rem)/0.84 'Google Sans Flex', var(--mn-font-brand); font-variation-settings: 'ROND' 100, 'wdth' 88; letter-spacing: -0.05em; }
[data-guide] [id='versiones'] .doc-props dt > code { padding: 0; background: none; color: var(--mn-color-primary); font: 750 clamp(2.75rem, 4.6vw, 4rem)/1 'Google Sans Flex', var(--mn-font-brand); font-variation-settings: 'ROND' 100; letter-spacing: -0.045em; }
.guide-status { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px 24px; padding: 24px 24px 24px 32px; border-radius: var(--guide-r); background: var(--mn-color-primary-container); color: var(--mn-color-on-primary-container); font-size: 1.25rem; }

/* ---------- cards ---------- */

.guide-tiles { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 8px; }
:is(.guide-tiles, .guide-facts, .guide-choices, [data-look='tiles']) > * { grid-column: span var(--span, 4); box-sizing: border-box; min-inline-size: 0; }
.guide-tile { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; box-sizing: border-box; padding: 28px 28px 32px; border-radius: var(--guide-r); background: var(--doc-panel-bg); }
.guide-tile h3, .guide-card strong { margin: 0; font: 500 1.5rem/1.2 var(--mn-font-brand); letter-spacing: -0.02em; }
.guide-tile p, .guide-card p { margin: 0; line-height: 1.55; color: var(--mn-color-on-surface-variant); text-wrap: pretty; }
.guide-tile .guide-figure { margin-block-end: 36px; }
.guide-tile:nth-child(4n + 2) { background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container); }
.guide-tile:nth-child(4n + 2) .guide-figure { --guide-tone: var(--mn-color-on-secondary-container); --guide-ink: var(--mn-color-secondary-container); }
.guide-tile:nth-child(4n + 3) { background: var(--guide-rose); color: var(--guide-on-rose); }
.guide-tile:nth-child(4n + 3) .guide-figure { --guide-tone: var(--guide-on-rose); --guide-ink: var(--guide-rose); }
.guide-tile:is(:nth-child(4n + 2), :nth-child(4n + 3)) p { color: inherit; }

[data-guide] .guide-card { display: flex; flex-direction: column; gap: 8px; box-sizing: border-box; padding: 0 28px 28px; border-radius: var(--guide-r) !important; color: inherit; outline-offset: 3px; }
.guide-card-art { display: block; block-size: clamp(210px, 21vw, 300px); margin: 0 -28px 20px; border-radius: var(--guide-r); overflow: hidden; transition: border-radius var(--mn-motion-spatial-default); }
.guide-card .guide-scene-art { transition: transform var(--mn-motion-spatial-slow); }
.guide-card > .guide-figure { margin-block: 28px 36px; }
@media (hover: hover) {
  [data-guide] .guide-card:hover { background: var(--doc-panel-strong) !important; }
  .guide-card:hover .guide-card-art { border-radius: 64px; }
  .guide-card:hover .guide-scene-art { transform: scale(1.06); }
}
.guide-card:active .guide-card-art { border-radius: 64px; }

.guide-beside { display: grid; grid-template-columns: minmax(0, 2.2fr) minmax(0, 1fr); gap: 8px; }
.guide-beside-code { display: grid; gap: 8px; min-inline-size: 0; }
.guide-live { display: grid; place-items: center; box-sizing: border-box; min-block-size: 220px; padding: 32px; border-radius: var(--guide-r); background: var(--doc-lavender); }

/* ---------- boards of “Themes” ---------- */

.guide-board { display: grid; gap: 28px; padding: clamp(20px, 2.6vw, 36px); border-radius: var(--guide-r); background: light-dark(var(--mn-color-primary-container), var(--mn-color-surface-container-high)); color: light-dark(var(--mn-color-on-primary-container), var(--mn-color-primary)); transition: background-color 0.3s; }
.guide-board-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px 32px; }
.guide-board .guide-big { font-size: clamp(2.5rem, 5vw, 4.25rem); font-weight: 750; letter-spacing: -0.05em; font-variation-settings: 'ROND' 100; font-variant-numeric: tabular-nums; }
.guide-swatches { display: flex; flex-wrap: wrap; gap: 2px; }
.guide-swatch { position: relative; display: grid; place-items: center; inline-size: 52px; block-size: 52px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; }
.guide-swatch > .mn-shape { --mn-shape-size: 40px; background: var(--guide-swatch); color: var(--mn-color-on-surface); pointer-events: none; transition: clip-path var(--mn-motion-spatial-default), scale var(--mn-motion-spatial-fast); }
.guide-swatch[aria-pressed='true'] > .mn-shape { scale: 1.2; }
.guide-swatch[aria-pressed='true']::after { content: ''; position: absolute; inline-size: 14px; block-size: 14px; border-radius: 50%; background: #fff; }
.guide-swatch > input { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; margin: 0; opacity: 0; cursor: pointer; }
:is(.guide-swatch, .guide-photos > button):focus-visible, .guide-swatch:has(> :focus-visible) { outline: 3px solid currentColor; outline-offset: 2px; }
@media (hover: hover) { .guide-swatch:hover > .mn-shape { scale: 1.12; } }
.guide-palette { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.guide-palette-side { padding: 24px; border-radius: 24px; background: var(--mn-color-surface); color: var(--mn-color-on-surface); }
.guide-palette-side > strong { font: 500 1.25rem/1.2 var(--mn-font-brand); }
.guide-palette-side > ul { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 4px; margin: 20px 0 0; padding: 0; list-style: none; border-radius: 20px; overflow: hidden; }
.guide-palette-side li { display: flex; align-items: flex-end; box-sizing: border-box; min-block-size: 76px; padding: 12px 14px; border-radius: 6px; grid-column: span 2; transition: background-color 0.3s; }
.guide-palette-side li:first-child { grid-column: 1 / -1; min-block-size: 124px; }
.guide-palette-side li:is(:nth-child(2), :nth-child(3), :nth-child(7), :nth-child(8)) { grid-column: span 3; }
.guide-palette-side code { font: 500 0.75rem/1.35 var(--mn-font-plain); overflow-wrap: anywhere; }
.guide-board--photo { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); align-items: stretch; }
.guide-photos { display: flex; gap: 8px; block-size: clamp(240px, 24vw, 340px); }
.guide-photos > button { flex: 1; min-inline-size: 0; padding: 0; border: 0; border-radius: 99px; background: none; overflow: hidden; cursor: pointer; transition: flex-grow var(--mn-motion-spatial-default), border-radius var(--mn-motion-spatial-default); }
.guide-photos > [aria-pressed='true'] { flex-grow: 3.6; border-radius: 28px; }
.guide-photos img { display: block; inline-size: 100%; block-size: 100%; object-fit: cover; }
.guide-photo-out { display: flex; flex-direction: column; justify-content: space-between; gap: 24px; min-inline-size: 0; }
.guide-photo-strip { display: flex; gap: 6px; flex: 1; max-block-size: 190px; }
.guide-photo-strip > i { flex: 1; border-radius: 99px; transition: background-color 0.3s; }
.guide-photo-strip > i:nth-child(2) { margin-block-start: 28%; }
.guide-photo-strip > i:nth-child(3) { margin-block-end: 20%; }
.guide-photo-strip > i:nth-child(4) { margin-block: 14%; }

/* ---------- code ---------- */

[data-guide] .doc-code-panel { position: relative; border-radius: var(--guide-r); }
[data-guide] .doc-pre { font-size: 0.875rem; line-height: 1.8; }
[data-guide] .doc-code-panel-head { padding: 16px 16px 0 30px; border: 0; }
[data-guide] .doc-code-panel .doc-pre { padding: 12px 30px 30px; }
[data-guide] .doc-code-panel-head > .mn-text-muted { font: 500 0.8125rem/1.4 var(--mn-font-plain); letter-spacing: 0; }
[data-guide] .doc-code-panel [data-doc-copy] { block-size: 40px; padding-inline: 14px; gap: 8px; background: var(--doc-page-bg); color: var(--mn-color-on-surface); }
/* The tabs and the button to copy share one line: what language it is already is in the tab */
[data-guide] .doc-code-tabs-bar { display: flex; padding: 16px 148px 0 16px; border: 0; }
[data-guide] .doc-code-tabs-bar .mn-tabs { flex: 0 1 auto; min-inline-size: 0; max-inline-size: 100%; margin: 0; background: var(--doc-page-bg); }
[data-guide] .doc-code-tabs-bar .mn-tab { min-block-size: 40px; gap: 8px; padding-inline: 16px; }
[data-guide] .doc-code-tabs-bar .mn-tab[aria-selected='true'] { background: var(--mn-color-primary); color: var(--mn-color-on-primary); }
[data-guide] .doc-code-tab-panel > .doc-code-panel-head { position: absolute; inset-block-start: 20px; inset-inline-end: 16px; padding: 0; }
[data-guide] .doc-code-tab-panel > .doc-code-panel-head > .mn-text-muted { display: none; }
[data-guide] .doc-code-tab-panel > .doc-pre { padding-block-start: 24px; }

[data-guide] .doc-showcase-frame { --doc-frame-r: var(--guide-r); --doc-frame-r-in: var(--guide-r-in); gap: 4px !important; }
[data-guide] .doc-stage:not(.doc-stage--board) { min-block-size: 300px; }
[data-guide] .doc-stage--dotted:not(.doc-stage--board) { min-block-size: 280px; border-radius: 20px; background: var(--doc-sheet); }
[data-guide] .doc-showcase-frame > .doc-code-details .doc-code-panel { border-radius: var(--guide-r-in) var(--guide-r-in) var(--guide-r) var(--guide-r); }
[data-guide] #ov-log { color: inherit; }
[data-guide] #dev-touch .doc-labeled-item { text-align: center; }
[data-guide] #dev-touch .doc-cap { justify-items: center; text-align: center; }

/* ---------- playground and demos: blocks without lines ---------- */

[data-guide] .guide-play { display: grid; gap: 4px; background: none !important; border-radius: var(--guide-r) !important; }
.guide-play-pick { display: flex; flex-wrap: wrap; gap: 8px; padding: 20px 24px; border-radius: 0 0 var(--guide-r-in) var(--guide-r-in); background: var(--doc-panel-bg); }
.guide-play-body { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; }
.guide-play-stage { display: flex; align-items: center; justify-content: center; box-sizing: border-box; min-inline-size: 0; min-block-size: 300px; padding: 32px 20px; border-radius: var(--guide-r-in); background: var(--doc-lavender); color: var(--mn-color-on-surface); }
.guide-play-knobs { min-inline-size: 0; padding: 24px; border-radius: var(--guide-r-in); background: var(--doc-panel-bg); }
[data-guide] .guide-play .doc-code-panel { border-radius: var(--guide-r-in) var(--guide-r-in) 0 0; }

.guide-demos { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
[data-guide] .guide-demos > .doc-mini-app { max-inline-size: none; border: 0; border-radius: var(--guide-r); background: var(--doc-lavender); }
[data-guide] .guide-demos > :nth-child(2) { background: var(--guide-rose); color: var(--guide-on-rose); }
[data-guide] .guide-demos > :nth-child(3) { background: var(--doc-panel-strong); }
.guide-demos .doc-mini-canvas { justify-content: center; gap: 6px; min-block-size: 172px; padding: 24px; background: none; }
.guide-demos .doc-mini-canvas .mn-text-muted { color: inherit; opacity: 0.78; }
.guide-demos .doc-mini-footer { padding: 16px 16px 16px 24px; border: 0; background: none; }
.guide-demos .doc-mini-footer > strong { font: 500 1.5rem/1.2 var(--mn-font-brand); letter-spacing: -0.02em; }
[data-guide] :is(#demo-inbox, #demo-settings, #demo-player) h2 { font-size: clamp(2rem, 3.4vw, 3rem); font-weight: 500; line-height: 1.08; letter-spacing: -0.035em; }
[data-guide] :is(#demo-inbox, #demo-settings, #demo-player) h2 + p { max-inline-size: 52ch; margin-block-start: 10px; font-size: clamp(1rem, 1.2vw, 1.1rem); line-height: 1.6; }
[data-guide] .doc-demo-card { border-radius: var(--guide-r) !important; }
[data-guide] .doc-demo-card > .mn-card[data-mn-variant='outlined'], [data-guide] .doc-demo-card > * > .mn-card[data-mn-variant='outlined'] { border-color: transparent; border-radius: 20px; }

[data-guide] .doc-names { padding: 22px 28px; border-radius: var(--guide-r); background: var(--doc-panel-bg); }

/* The prefix that is being written, as it will be read */
.guide-try { display: grid; gap: 36px; padding: clamp(24px, 3vw, 40px); border-radius: var(--guide-r); background: var(--doc-panel-bg); overflow: hidden; }
.guide-try > .guide-big { font-size: clamp(2.5rem, 7.4vw, 6rem); font-weight: 750; letter-spacing: -0.05em; font-variation-settings: 'ROND' 100; white-space: nowrap; }
.guide-try > .guide-big > span { color: var(--mn-color-primary); }
.guide-try > .guide-big > i { font-style: normal; color: var(--mn-color-outline); }

/* ---------- names, tables and questions: rows in one block, each one apart ---------- */

[data-guide] .doc-props { display: grid; gap: 3px; border: 0; border-radius: var(--guide-r); background: none; overflow: hidden; }
[data-guide] .doc-props > div { padding: 24px 28px; border: 0; border-radius: var(--guide-r-in); background: var(--doc-panel-bg); }
[data-guide] .doc-props dt > code { font-size: 0.9375rem; }
[data-guide] .doc-props dd { font-size: 0.97rem; }
[data-guide] .doc-props[data-look='tiles'] { grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 8px; border-radius: 0; overflow: visible; }
[data-guide] .doc-props[data-look='tiles'] > div { display: flex; flex-direction: column; justify-content: space-between; gap: 28px; padding: 26px 28px 28px; border-radius: var(--guide-r); }

[data-guide] .doc-props[data-look='tiles'] dt { display: flex; flex-direction: column; gap: 10px; }
[data-guide] .doc-props dt a { color: inherit; text-decoration: none; }
[data-guide] .doc-props[data-look='tiles'] > div:has(> dt > a) { position: relative; transition: border-radius var(--mn-motion-spatial-default), background-color var(--mn-motion-effects-default); }
[data-guide] .doc-props[data-look='tiles'] dt > a::after { content: ''; position: absolute; inset: 0; border-radius: inherit; }
[data-guide] .doc-props[data-look='tiles'] dt > a:focus-visible { outline: none; }
[data-guide] .doc-props[data-look='tiles'] > div:has(> dt > a:focus-visible) { outline: 3px solid var(--mn-color-secondary); outline-offset: 2px; }
[data-guide] .doc-props[data-look='tiles'] dt > a > code { font-size: 1.0625rem; color: var(--mn-color-primary); }
@media (hover: hover) { [data-guide] .doc-props[data-look='tiles'] > div:has(> dt > a):hover { border-radius: 44px; background: var(--doc-panel-strong); } }
/* What each stylesheet weighs, large */
[data-guide] [id='hojas'] .doc-props-type { order: -1; margin: 0 0 22px; color: var(--mn-color-primary); font: 750 clamp(2.5rem, 4vw, 3.5rem)/1 'Google Sans Flex', var(--mn-font-brand); font-variation-settings: 'ROND' 100, 'wdth' 92; letter-spacing: -0.045em; }
/* What a mask is written with, as keys */
[data-guide] [id='mascaras'] .doc-props dt { display: flex; flex-wrap: wrap; gap: 8px; }
[data-guide] [id='mascaras'] .doc-props dt > code { display: grid; place-items: center; box-sizing: border-box; min-inline-size: 52px; block-size: 52px; padding: 0 14px 4px; border-radius: 16px; background: var(--mn-color-surface); color: var(--mn-color-on-surface); font-size: 1.25rem; box-shadow: inset 0 -4px color-mix(in srgb, currentColor 14%, transparent); }

[data-guide] .mn-table-container { border: 0; background: none; border-radius: var(--guide-r); }
[data-guide] .doc-table { border-collapse: separate; border-spacing: 0 3px; margin-block: -3px; background: none; }
[data-guide] .doc-table :is(th, td) { border: 0; background: none; }
[data-guide] .doc-table thead th { padding-block: 10px 14px; font-weight: 500; color: var(--mn-color-on-surface-variant); }
[data-guide] .doc-table tbody td { padding: 20px 24px; background: var(--doc-panel-bg); font-size: 0.97rem; }
[data-guide] .doc-table tbody td:first-child { border-start-start-radius: var(--guide-r-in); border-end-start-radius: var(--guide-r-in); padding-inline-start: 28px; }
[data-guide] .doc-table tbody td:last-child { border-start-end-radius: var(--guide-r-in); border-end-end-radius: var(--guide-r-in); padding-inline-end: 28px; }
[data-guide] .doc-table tbody tr:first-child td:first-child { border-start-start-radius: var(--guide-r); }
[data-guide] .doc-table tbody tr:first-child td:last-child { border-start-end-radius: var(--guide-r); }
[data-guide] .doc-table tbody tr:last-child td:first-child { border-end-start-radius: var(--guide-r); }
[data-guide] .doc-table tbody tr:last-child td:last-child { border-end-end-radius: var(--guide-r); }
[data-guide] .doc-table code { font-size: 0.875rem; }
[data-guide] .doc-table .doc-pill-tag { margin-inline-start: 6px; }
/* Every component in every state: the same rows, closer together */
[data-guide] .doc-state-table > table { border-collapse: separate; border-spacing: 0 3px; margin-block: -3px; background: none; }
[data-guide] .doc-state-table :is(th, td) { border: 0; background: none; }
[data-guide] .doc-state-table td { padding-block: 16px; background: var(--doc-panel-bg); }
[data-guide] .doc-state-table :is(th, td):first-child { padding-inline-start: 24px; }
[data-guide] .doc-state-table td:first-child { border-start-start-radius: var(--guide-r-in); border-end-start-radius: var(--guide-r-in); }
[data-guide] .doc-state-table td:last-child { border-start-end-radius: var(--guide-r-in); border-end-end-radius: var(--guide-r-in); }
[data-guide] .doc-state-table tr:first-child > td:first-child { border-start-start-radius: var(--guide-r); }
[data-guide] .doc-state-table tr:first-child > td:last-child { border-start-end-radius: var(--guide-r); }
[data-guide] .doc-state-table tr:last-child > td:first-child { border-end-start-radius: var(--guide-r); }
[data-guide] .doc-state-table tr:last-child > td:last-child { border-end-end-radius: var(--guide-r); }
/* The bar of each weight, beside its figure */
[data-guide] .guide-weights td:last-child { position: relative; inline-size: 34%; min-inline-size: 200px; font-weight: 600; font-variant-numeric: tabular-nums; }
[data-guide] .guide-weights td:last-child::after { content: ''; position: absolute; inset-block-start: calc(50% - 6px); inset-inline-start: 92px; inset-inline-end: 28px; block-size: 12px; border-radius: 12px; background: linear-gradient(var(--mn-color-primary) 0 0) 0 0 / calc(100% * var(--part)) 100% no-repeat, color-mix(in srgb, var(--mn-color-primary) 14%, transparent); }

[data-guide] .guide-questions { display: grid; gap: 3px; border-radius: var(--guide-r); overflow: hidden; }
[data-guide] .mn-accordion { border: 0; border-radius: var(--guide-r); background: var(--doc-panel-bg); }
[data-guide] .guide-questions > .mn-accordion { border-radius: var(--guide-r-in); }
[data-guide] .guide-questions > .mn-accordion[open] { border-radius: var(--guide-r); background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container); }
[data-guide] .mn-accordion > summary { padding: 24px 28px; font-size: 1.0625rem; font-weight: 500; }
[data-guide] .mn-accordion > .mn-accordion-body { padding: 0 28px 28px; font-size: 1rem; line-height: 1.6; }
[data-guide] .guide-questions > .mn-accordion[open] > .mn-accordion-body { max-inline-size: 72ch; color: inherit; }
[data-guide] .guide-questions .mn-link { color: inherit; }

/* ---------- the index and the pages around ---------- */

[data-guide] .doc-toc-list { border: 0; gap: 2px; }
[data-guide] .doc-toc-btn { margin: 0; padding: 9px 16px; border: 0; border-radius: 99px; }
[data-guide] .doc-toc-btn[data-level='3'] { padding-inline-start: 30px; }
[data-guide] .doc-toc-btn[aria-current='location'] { background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container); font-weight: 500; }
[data-guide] :is(.doc-toc-eyebrow, .doc-toc-page-title) { padding-inline-start: 16px; }

[data-guide] .guide-pager { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); gap: 8px; padding: 0; border: 0; }
.guide-pager > :only-child { grid-column: 1 / -1; }
[data-guide] .guide-pager .doc-pager-card { position: relative; display: grid; align-items: stretch; justify-content: stretch; justify-items: stretch; min-block-size: 236px; box-sizing: border-box; padding: 0 !important; border-radius: var(--guide-r) !important; overflow: hidden; color: inherit; text-align: start; outline-offset: 3px; transition: border-radius var(--mn-motion-spatial-default); }
[data-guide] .guide-pager .doc-pager-next { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); background: var(--mn-color-secondary-container) !important; color: var(--mn-color-on-secondary-container); }
.guide-pager-text { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; min-inline-size: 0; padding: 28px; }
.guide-pager-text > strong { font: 500 clamp(1.4rem, 2.1vw, 1.9rem)/1.15 var(--mn-font-brand); letter-spacing: -0.025em; text-wrap: balance; }
.guide-pager .doc-pager-dir { font-size: 0.875rem; }
.guide-pager-arrow { display: grid; place-items: center; inline-size: 56px; block-size: 56px; margin-block-start: auto; border-radius: 50%; background: var(--doc-page-bg); color: var(--mn-color-on-surface); transition: inline-size var(--mn-motion-spatial-fast); }
.doc-pager-next .guide-pager-arrow { background: var(--mn-color-primary); color: var(--mn-color-on-primary); }
.guide-pager-art { display: block; margin: 8px 8px 8px 0; border-radius: 22px; overflow: hidden; }
@media (hover: hover) { .guide-pager .doc-pager-card:hover .guide-pager-arrow { inline-size: 84px; } }

@media (max-width: 1180px) {
  .guide-palette-side { padding: 20px 16px 16px; }
  .guide-palette-side li { padding: 10px 8px; }
  .guide-palette-side code { font-size: 0.6875rem; letter-spacing: -0.01em; }
  :is(.guide-tiles, .guide-facts, .guide-choices, [data-look='tiles']) > * { --span: 6 !important; }
  :is(.guide-tiles, .guide-facts, .guide-choices, [data-look='tiles']) > :nth-child(odd):last-child { --span: 12 !important; }
}
@media (max-width: 960px) {
  .guide-cover { min-block-size: 0; }
  .guide-cover .doc-m3-hero-art { min-block-size: 340px; }
}
@media (max-width: 760px) {
  [data-guide] { --guide-r: 24px; --doc-gap-section: 80px; --doc-gap-block: 24px; --doc-gap-text: 14px; }
  .guide-cover { grid-template-columns: minmax(0, 1fr); }
  .guide-cover .doc-m3-hero-copy { padding: 36px 24px; border-radius: 28px; gap: 18px; }
  .guide-cover .doc-m3-hero-art { min-block-size: 0 !important; aspect-ratio: 600 / 430; border-radius: 28px; }
  :is(.guide-tiles, .guide-facts, .guide-choices, [data-look='tiles']) > * { --span: 12 !important; }
  .guide-beside, .guide-palette, .guide-board--photo { grid-template-columns: minmax(0, 1fr); }
  .guide-swatches { display: grid; grid-template-columns: repeat(7, minmax(0, 48px)); inline-size: 100%; }
  .guide-swatch { inline-size: 100%; block-size: 48px; }
  .guide-swatch > .mn-shape { --mn-shape-size: 34px; }
  .guide-photo-strip { min-block-size: 110px; }
  [data-guide] .guide-pager { grid-template-columns: minmax(0, 1fr); }
  [data-guide] .guide-pager .doc-pager-card { min-block-size: 0; }
  [data-guide] .guide-pager .doc-pager-next { order: -1; min-block-size: 200px; }
  .guide-pager-text { padding: 24px; }
  .guide-pager-arrow { margin-block-start: 24px; }
  [data-guide] .doc-bullet-list > li { gap: 16px; padding: 20px; }
  [data-guide] .doc-props > div { padding: 20px; }
  [data-guide] .doc-table tbody td { padding: 16px 12px; }
  [data-guide] .doc-table tbody td:first-child { padding-inline-start: 20px; }
  [data-guide] .doc-table tbody td:last-child { padding-inline-end: 20px; }
  /* No room beside the figure: the bar goes under it */
  [data-guide] .guide-weights { inline-size: 100%; min-inline-size: 0; table-layout: fixed; }
  [data-guide] .guide-weights td { overflow-wrap: break-word; hyphens: auto; font-size: 0.875rem; }
  [data-guide] .guide-weights td > code { white-space: normal; font-size: 0.8125rem; }
  [data-guide] .guide-weights th:first-child { inline-size: 40%; }
  [data-guide] .guide-weights th:last-child { inline-size: 27%; }
  [data-guide] .guide-weights td:last-child { inline-size: auto; min-inline-size: 0; white-space: nowrap; }
  [data-guide] .guide-weights td:last-child::after { inset-block-start: auto; inset-block-end: 8px; inset-inline: 12px 20px; block-size: 4px; }
  [data-guide] .doc-code-tabs-bar { padding: 12px 12px 0; }
  [data-guide] .doc-code-tab-panel > .doc-code-panel-head { position: static; justify-content: flex-end; padding: 12px 12px 0; }
  [data-guide] .doc-code-tab-panel > .doc-pre { padding-block-start: 8px; }
  [data-guide] .doc-code-panel .doc-pre { padding-inline: 20px; }
  [data-guide] .doc-code-panel-head { padding: 12px 12px 0 20px; }
  .guide-browsers, .guide-play-body, .guide-demos { grid-template-columns: minmax(0, 1fr); }
  .guide-play-stage { min-block-size: 220px; }
  .guide-play-knobs, .guide-play-pick { padding: 16px; }
  .guide-browsers > article { flex-direction: row; align-items: center; gap: 16px; }
  .guide-step { inline-size: 60px; block-size: 60px; font-size: 2rem; }
  [data-guide] .doc-showcase-title[data-step] { gap: 14px; font-size: clamp(1.5rem, 7.6vw, 2rem); }
}
@media (prefers-reduced-motion: reduce) { .guide-card:hover .guide-scene-art { transform: none; } }
@media (forced-colors: active) {
  .guide-scene { border: 1px solid CanvasText; }
  .guide-swatch > .mn-shape, .guide-palette-side li, .guide-photo-strip > i, .guide-weights td::after { forced-color-adjust: none; }
}
`;
