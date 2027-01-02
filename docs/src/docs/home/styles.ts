/** Styles of the home page. They travel with it, so the rest of the docs do not carry them. */
export const HOME_STYLES = `
.home { display: flex; flex-direction: column; gap: clamp(88px, 10vw, 144px); inline-size: 100%; min-inline-size: 0; }
.home-section { display: flex; flex-direction: column; gap: 40px; min-inline-size: 0; scroll-margin-block-start: 32px; }
.home-head { display: flex; flex-direction: column; gap: 16px; }
.home-head h2 {
  margin: 0;
  font-family: var(--mn-font-brand);
  font-size: clamp(2.1rem, 3.9vw, 3.5rem);
  line-height: 1.06;
  font-weight: 500;
  letter-spacing: -0.035em;
  text-wrap: balance;
}
.home-head p { margin: 0; max-inline-size: 60ch; font-size: clamp(1rem, 1.25vw, 1.15rem); line-height: 1.55; color: var(--mn-color-on-surface-variant); text-wrap: balance; }
.home-links { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
/* Figures and words in the typeface of Material, with its width, its weight and its roundness */
.home-flex { font-family: 'Google Sans Flex', var(--mn-font-brand); font-variation-settings: 'ROND' 100; line-height: 1; }

/* ---------- 1. cover ---------- */

.home-cover { display: grid; grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr); gap: 8px; block-size: clamp(600px, 100dvh - 16px, 860px); }
.home-cover-copy {
  display: flex;
  flex-direction: column;
  gap: 32px;
  box-sizing: border-box;
  min-inline-size: 0;
  padding: clamp(32px, 4.4vw, 72px);
  border-radius: 32px;
  background: var(--doc-panel-bg);
}
.home-cover-text { display: flex; flex-direction: column; align-items: flex-start; gap: 24px; margin-block: auto; }
.home-cover h1 {
  margin: 0;
  max-inline-size: 11ch;
  font-family: var(--mn-font-brand);
  font-size: clamp(2.75rem, 5.7vw, 5.75rem);
  line-height: 0.98;
  font-weight: 500;
  letter-spacing: -0.05em;
  text-wrap: balance;
}
.home-cover-text > p { margin: 0; max-inline-size: 40ch; font-size: clamp(1.05rem, 1.4vw, 1.3rem); line-height: 1.5; color: var(--mn-color-on-surface-variant); text-wrap: balance; }
.home-cover-actions { display: flex; flex-wrap: wrap; gap: 8px; margin-block-start: 8px; }

.home-install {
  display: flex;
  align-items: center;
  gap: 4px;
  align-self: flex-start;
  max-inline-size: 100%;
  box-sizing: border-box;
  padding: 6px;
  border-radius: 28px;
  background: var(--doc-page-bg);
}
.home-install-pick {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  min-block-size: 44px;
  padding-inline: 18px 12px;
  border: 0;
  border-radius: 22px;
  background: var(--mn-color-secondary-container);
  color: var(--mn-color-on-secondary-container);
  font: 500 0.875rem/1 var(--mn-font-plain);
  cursor: pointer;
}
.home-install-pick:focus-visible, .home-swatch:focus-visible, .home-swatch:focus-within:has(:focus-visible), .home-tile-link:focus-visible, .home-art > a:focus-visible, .home-step:focus-visible, .home-said:focus-visible, .home-chat-btn:focus-visible, .home-weather-sun:focus-visible, .home-weather-hour:focus-visible, .home-light:focus-visible {
  outline: var(--mn-focus-width) solid var(--mn-focus-color);
  outline-offset: 2px;
}
.home-install code { flex: 1 1 auto; min-inline-size: 0; overflow-x: auto; scrollbar-width: none; padding-inline: 12px 4px; white-space: nowrap; direction: ltr; font: 400 0.875rem/1.4 var(--mn-font-mono); }

.home-cover-art { position: relative; min-inline-size: 0; border-radius: 32px; overflow: clip; background: light-dark(var(--mn-color-primary-container), color-mix(in srgb, var(--mn-color-primary-container) 62%, var(--doc-page-bg))); }
.home-cover-art > .mn-button { position: absolute; z-index: 2; inset-block-end: 20px; inset-inline-end: 20px; }
.home-screens { --home-phone: 0.72; container-type: size; position: absolute; inset: 0; display: flex; justify-content: center; gap: 14px; }
.home-drift { display: flex; flex-direction: column; flex-shrink: 0; gap: 14px; block-size: max-content; padding-block: 14px; animation: home-drift 44s ease-in-out -7s infinite alternate; will-change: translate; }
.home-drift:nth-child(2) { animation-duration: 60s; animation-delay: -27s; animation-direction: alternate-reverse; }
.home-drift:nth-child(3) { animation-duration: 48s; animation-delay: -11s; }
.home-cover-art:is([data-paused], [data-away]) .home-drift, .home-cover-art:is([data-paused], [data-away]) .mn-shape-spin, .home-cover-art:is([data-paused], [data-away]) .mn-shape-spin > *, .home-drift:is(:hover, :focus-within), .home-phone--music[data-music-paused] .mn-shape-spin, .home-phone--music[data-music-paused] .mn-shape-spin > * { animation-play-state: paused; }
/* Where three columns would be too small to see, or too short to fill the height */
.home-screens[data-across='2'] > :nth-child(3) { display: none; }
@keyframes home-drift { from { translate: 0 0; } to { translate: 0 calc(100cqh - 100%); } }

.home-phone {
  position: relative;
  zoom: var(--home-phone);
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  inline-size: 300px;
  block-size: 624px;
  border-radius: 40px;
  overflow: clip;
  background: var(--mn-color-surface);
  color: var(--mn-color-on-surface);
}
.home-phone-status { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: 14px 24px 8px; font-size: 0.8rem; font-weight: 600; line-height: 1; }
.home-phone-status > i { inline-size: 18px; block-size: 18px; border-radius: 50%; background: #000; }
.home-phone-status > svg { justify-self: end; }
.home-phone-body { flex: 1 1 0; min-block-size: 0; display: flex; flex-direction: column; gap: 14px; padding: 8px 16px 34px; }
.home-phone-body > * { flex-shrink: 0; }
.home-phone-bar { position: absolute; inset-block-end: 9px; inset-inline: 0; margin-inline: auto; inline-size: 104px; block-size: 4px; border-radius: 4px; background: currentColor; }
.home-phone-title { padding-inline: 4px; font-size: 1.6rem; font-weight: 500; letter-spacing: -0.02em; line-height: 1.2; }
.home-phone-end { display: flex; justify-content: center; margin-block-start: auto; }

.home-phone--music .home-phone-body { align-items: center; gap: 0; }
.home-phone--music .mn-shape { margin-block: 10px 18px; }
.home-phone--music .home-flex { font-size: 68px; font-weight: 800; font-stretch: 62%; color: var(--mn-color-primary); margin-block-end: 6px; }
.home-phone--music .mn-button-group { display: flex; inline-size: calc(100% + 12px); margin-block-start: auto; }
.home-music-wave { inline-size: 100%; margin-block-start: 24px; }
.home-music-wave mn-progress { display: block; }
.home-music-time { display: flex; justify-content: space-between; inline-size: 100%; margin-block-start: 8px; font-size: 0.78rem; font-variant-numeric: tabular-nums; }

.home-alarms { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
.home-alarm { display: flex; flex-direction: column; justify-content: space-between; gap: 10px; block-size: 196px; box-sizing: border-box; padding: 14px 12px 12px; border-radius: 28px; background: var(--mn-color-surface-container-high); color: var(--mn-color-on-surface-variant); text-align: center; cursor: pointer; transition: background-color var(--mn-motion-effects-fast), color var(--mn-motion-effects-fast); }
.home-alarm[data-on] { background: var(--mn-color-primary-container); color: var(--mn-color-on-primary-container); }
.home-alarm > .home-flex { font-size: 64px; font-weight: 600; font-stretch: 25%; letter-spacing: -0.02em; }
.home-alarm-foot { display: flex; align-items: center; justify-content: space-between; font-size: 0.85rem; font-weight: 500; }
.home-alarm-foot .mn-switch { zoom: 0.78; }

.home-phone--chat .home-phone-body { padding-inline: 12px; gap: 12px; }
.home-chat-head { display: flex; flex-direction: column; align-items: center; gap: 10px; padding-block: 2px 6px; }
.home-chat-faces { display: flex; align-items: center; }
.home-chat-faces > :nth-child(2) { margin-inline: -8px; margin-block-start: 30px; z-index: 1; }
.home-chat { flex: 1 1 0; min-block-size: 0; overflow-y: auto; scrollbar-width: none; display: flex; flex-direction: column; gap: 6px; padding-block-end: 4px; }
.home-chat > * { flex-shrink: 0; }
.home-said { position: relative; align-self: flex-start; max-inline-size: 84%; padding: 11px 16px; border: 0; border-radius: 22px 22px 22px 6px; background: var(--mn-color-surface-container-highest); color: var(--mn-color-on-surface); font: 400 0.9rem/1.35 var(--mn-font-plain); text-align: start; cursor: pointer; transition: scale var(--mn-motion-spatial-fast); }
.home-said:active { scale: 0.97; }
.home-said[data-who='me'] { align-self: flex-end; border-radius: 22px 22px 6px 22px; background: var(--mn-color-primary); color: var(--mn-color-on-primary); }
.home-said[aria-pressed='true']::after { content: '♥'; position: absolute; inset-block-end: -6px; inset-inline-end: 8px; padding: 1px 6px; border-radius: 999px; background: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container); font-size: 0.72rem; line-height: 1.3; }
.home-chat-box { display: flex; align-items: center; gap: 4px; margin-block-start: auto; padding: 6px 8px; border-radius: 28px; background: var(--mn-color-surface-container-high); color: var(--mn-color-on-surface-variant); font-size: 0.95rem; }
.home-chat-input { flex: 1 1 0; min-inline-size: 0; border: 0; background: none; color: var(--mn-color-on-surface); font: inherit; outline: none; }
.home-chat-input::placeholder { color: var(--mn-color-on-surface-variant); opacity: 1; }
.home-chat-btn { display: grid; place-items: center; flex-shrink: 0; inline-size: 38px; block-size: 38px; padding: 0; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; transition: background-color var(--mn-motion-effects-fast); }
.home-chat-btn:hover { background: color-mix(in srgb, currentColor 12%, transparent); }

.home-phone--trip .home-flex { font-size: 54px; font-weight: 700; font-stretch: 48%; line-height: 0.94; letter-spacing: -0.01em; color: var(--mn-color-primary); }
.home-trip-facts { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.home-trip-facts > span { display: grid; gap: 2px; }
.home-phone--trip .mn-button-group { margin-block-start: auto; }

.home-steps-ring { position: relative; display: grid; place-items: center; padding-block: 12px; }
.home-steps-ring > span { position: absolute; display: grid; justify-items: center; gap: 4px; }
.home-steps-ring .home-flex { font-size: 62px; font-weight: 700; font-stretch: 52%; }
.home-steps-facts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; }
.home-steps-facts > span { display: grid; justify-items: center; gap: 2px; padding: 14px 4px; border-radius: 22px; background: var(--mn-color-primary-container); color: var(--mn-color-on-primary-container); }
.home-steps-facts > :nth-child(2) { background: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container); }
.home-steps-facts > :nth-child(3) { background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container); }
.home-phone--steps .mn-button-group { margin-block-start: auto; }

.home-phone--weather { background: var(--mn-color-primary-container); color: var(--mn-color-on-primary-container); }
.home-phone--weather .home-phone-body { align-items: center; gap: 4px; }
.home-weather-sun { --mn-shape-size: 190px; margin-block: 14px 22px; padding: 0; border: 0; background: var(--mn-color-primary); cursor: pointer; transition: clip-path var(--mn-motion-spatial-default), scale var(--mn-motion-spatial-fast); }
.home-weather-sun:hover { scale: 1.04; }
.home-weather-sun:active { scale: 0.97; }
.home-phone--weather .home-flex { font-size: 118px; font-weight: 600; font-stretch: 78%; letter-spacing: -0.04em; margin-inline-start: 24px; }
.home-weather-hours { display: grid; grid-template-columns: repeat(5, 1fr); align-items: end; gap: 6px; inline-size: 100%; margin-block-start: auto; text-align: center; font-size: 0.8rem; }
.home-weather-hour { display: grid; gap: 6px; padding: 4px 0; border: 0; border-radius: 14px; background: none; color: inherit; font: inherit; cursor: pointer; }
.home-weather-hour i { border-radius: 16px; background: var(--mn-color-primary); transition: background-color var(--mn-motion-effects-fast), scale var(--mn-motion-spatial-fast); }
.home-weather-hour:hover i { scale: 1.04; }
.home-weather-hour[aria-pressed='true'] i { background: var(--mn-color-on-primary-container); }

.home-phone--lights .of-pic { transition: filter 220ms; filter: brightness(calc(0.45 + var(--home-light-level, 0.68) * 0.55)); }
.home-lights { display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px; margin-block-start: -10px; }
.home-light { display: grid; justify-items: start; gap: 2px; padding: 14px; border: 0; border-radius: 8px 8px 8px 28px; background: var(--mn-color-surface-container-high); color: var(--mn-color-on-surface); font: inherit; text-align: start; cursor: pointer; transition: background-color var(--mn-motion-effects-fast), color var(--mn-motion-effects-fast); }
.home-lights > :last-child { border-radius: 8px 8px 28px; }
.home-light[data-on] { background: var(--mn-color-primary); color: var(--mn-color-on-primary); }
.home-lights svg { margin-block-end: 14px; }

/* ---------- 2. color ---------- */

.home-color {
  display: grid;
  grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.18fr);
  gap: 48px 56px;
  align-items: center;
  box-sizing: border-box;
  padding: clamp(24px, 4.4vw, 56px);
  border-radius: 40px;
  background: var(--mn-color-primary-container);
  color: var(--mn-color-on-primary-container);
  scroll-margin-block-start: 32px;
}
.home-color, .home-color :is(.home-app, .home-app-count, .home-roles > li, .mn-list-item, .mn-chip, .mn-fab) { transition: background-color 500ms, color 500ms; }
.home-color-copy { display: flex; flex-direction: column; gap: 32px; }
.home-color .home-head p { color: inherit; }
.home-swatches { display: flex; flex-wrap: wrap; gap: 4px; margin-inline-start: -4px; }
.home-swatch { position: relative; display: grid; place-items: center; inline-size: 52px; block-size: 52px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; }
.home-swatch > .mn-shape { --mn-shape-size: 40px; background: var(--home-swatch); transition: clip-path var(--mn-motion-spatial-default), scale var(--mn-motion-spatial-fast); }
.home-swatch:hover > .mn-shape { scale: 1.1; }
.home-swatch[aria-pressed='true'] > .mn-shape { scale: 1.25; }
.home-swatch[aria-pressed='true']::after { content: ''; position: absolute; inline-size: 16px; block-size: 16px; border-radius: 50%; background: #fff; }
.home-swatch--own > svg { box-sizing: border-box; inline-size: 40px; block-size: 40px; padding: 9px; border-radius: 50%; background: var(--mn-color-surface); color: var(--mn-color-on-surface); pointer-events: none; }
.home-swatch--own[data-on] > svg { background: var(--home-swatch); color: #fff; }
.home-swatch--own > input { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; opacity: 0; cursor: pointer; }

.home-app { display: flex; min-inline-size: 0; block-size: 540px; border-radius: 32px; overflow: clip; background: var(--mn-color-surface); color: var(--mn-color-on-surface); }
.home-app > .mn-nav-rail { padding-block: 20px; }
.home-app-main { flex: 1 1 0; min-inline-size: 0; display: flex; flex-direction: column; gap: 16px; padding: 16px 16px 16px 0; }
.home-app-main > .of-row { overflow: hidden; }
.home-app-main > .of-row > * { flex-shrink: 0; }
.home-app-photo { position: relative; flex: 1 1 0; min-block-size: 0; border-radius: 24px; overflow: clip; }
.home-app-photo > img { display: block; inline-size: 100%; block-size: 100%; object-fit: cover; }
.home-app-photo > strong { position: absolute; inset-block-end: 0; inset-inline: 0; padding: 64px 24px 20px; background: linear-gradient(transparent, rgb(0 0 0 / 0.55)); color: #fff; font-size: 1.75rem; font-weight: 500; letter-spacing: -0.02em; line-height: 1.15; }
.home-app-cards { display: grid; grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr); gap: 8px; }
.home-app-count { display: flex; flex-direction: column; justify-content: space-between; padding: 18px; border-radius: 24px; background: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container); }
.home-app-count > .home-flex { font-size: 104px; font-weight: 700; font-stretch: 60%; letter-spacing: -0.03em; margin-block-end: auto; }
.home-app-count > mn-progress { display: block; margin-block-start: 12px; }

.home-roles { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 2px; margin: 0; padding: 0; list-style: none; }
.home-roles > li { display: flex; flex-direction: column; justify-content: space-between; gap: 28px; padding: 14px 16px; border-radius: 6px; font-size: 0.82rem; font-weight: 500; line-height: 1.25; }
.home-roles > :first-child { border-start-start-radius: 24px; border-end-start-radius: 24px; }
.home-roles > :last-child { border-start-end-radius: 24px; border-end-end-radius: 24px; }
/* Its outline is never drawn: it keeps the color of the role without the transition of the strip, to read it */
.home-roles code { outline-color: var(--role); font: 400 0.78rem/1 var(--mn-font-mono); }

/* ---------- 3. components ---------- */

.home-tiles {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  grid-template-areas:
    'btn btn btn btn btn load load load menu menu menu menu'
    'date date date date seg seg seg seg menu menu menu menu'
    'date date date date slide slide slide slide set set set set'
    'photo photo photo photo photo photo photo tool tool tool tool tool';
  grid-auto-rows: 272px;
  gap: 8px;
}
.home-tile { position: relative; display: flex; min-inline-size: 0; border-radius: 28px; overflow: clip; background: var(--mn-color-surface-container); color: var(--mn-color-on-surface); }
.home-tile[data-tone='primary'] { background: var(--mn-color-primary); color: var(--mn-color-on-primary); }
.home-tile[data-tone='secondary'] { background: var(--doc-lavender); }
.home-tile[data-tone='container'] { background: var(--mn-color-primary-container); color: var(--mn-color-on-primary-container); }
.home-tile[data-tone='tertiary'] { background: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container); }
.home-tile[data-tone='dark'] { background: var(--mn-color-secondary); color: var(--mn-color-on-secondary); }
.home-tile-stage { flex: 1 1 0; min-inline-size: 0; display: grid; place-items: center; box-sizing: border-box; padding: 24px 20px 56px; }
.home-tile-rows { display: flex; flex-direction: column; align-items: center; gap: 16px; }
.home-tile-rows--wide { align-items: stretch; inline-size: min(100%, 300px); }
.home-tile-link { position: absolute; inset-block-end: 0; inset-inline: 0; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 14px 20px 18px; border-radius: 0 0 28px 28px; color: inherit; font-size: 1rem; font-weight: 500; text-decoration: none; }
.home-tile-link:focus-visible { outline-offset: -4px; }
.home-tile-link > svg { transition: translate var(--mn-motion-spatial-fast); }
.home-tile-link:hover > svg { translate: 5px; }
.home-tile-link:dir(rtl) > svg { scale: -1 1; }
.home-tile-link:dir(rtl):hover > svg { translate: -5px; }
.home-tile[data-tone='primary'] mn-loading-indicator { --mn-color-primary: var(--mn-color-on-primary); }
.home-tile[data-tone='dark'] mn-slider { --mn-color-primary: var(--mn-color-on-secondary); --mn-color-on-primary: var(--mn-color-secondary); --mn-color-secondary-container: color-mix(in srgb, var(--mn-color-on-secondary) 30%, transparent); --mn-color-on-secondary-container: var(--mn-color-on-secondary); }
.home-tile .mn-date-picker { background: none; box-shadow: none; }
.home-tile:has(.mn-date-picker) .home-tile-stage { padding-inline: 4px; }
.home-tile:has(.mn-carousel) .home-tile-stage { padding: 12px 12px 56px; place-items: stretch; }
.home-tile .mn-carousel { inline-size: 100%; block-size: 100%; }
.home-tile .of-fabmenu .mn-fab-menu { display: flex; transition: visibility 0s; }
.home-tile .of-fabmenu .mn-fab-menu:not([data-mn-open]) { display: flex; visibility: hidden; pointer-events: none; transition: visibility 0s 140ms; }

/* ---------- 4. expressive ---------- */

.home-arts { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 8px; }
.home-art { display: flex; flex-direction: column; min-inline-size: 0; border-radius: 28px; overflow: clip; background: var(--doc-panel-bg); }
.home-art--shapes { grid-column: span 7; grid-row: span 2; }
.home-art--motion, .home-art--type { grid-column: span 5; }
.home-art > a { display: grid; gap: 6px; padding: 22px 24px 26px; border-radius: 0 0 28px 28px; color: inherit; text-decoration: none; }
.home-art > a:focus-visible { outline-offset: -4px; }
.home-art h3 { margin: 0; font-size: 1.35rem; font-weight: 500; letter-spacing: -0.02em; line-height: 1.25; }
.home-art > a:hover h3 { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 4px; }
.home-art p { margin: 0; max-inline-size: 60ch; color: var(--mn-color-on-surface-variant); line-height: 1.5; text-wrap: pretty; }
.home-art-stage { position: relative; display: grid; place-items: center; border-radius: 28px; overflow: clip; }
.home-art-stage { flex: 1 0 auto; }
.home-art:not(.home-art--shapes) .home-art-stage { min-block-size: 320px; box-sizing: border-box; container-type: inline-size; }
.home-art--shapes .home-art-stage { background: color-mix(in srgb, var(--mn-color-primary-container) 46%, #0b0710); }
.home-shapes { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: clamp(10px, 1.7vw, 24px); box-sizing: border-box; inline-size: 100%; padding: clamp(16px, 3.4vw, 48px); }
.home-shapes > .mn-shape { --mn-shape-size: 100%; block-size: auto; transition: clip-path var(--mn-motion-spatial-slow); }
.home-shapes > [data-tone='0'] { background: var(--mn-color-primary); }
.home-shapes > [data-tone='1'] { background: var(--mn-color-tertiary); }
.home-shapes > [data-tone='2'] { background: var(--mn-color-primary-container); }
.home-shapes > [data-tone='3'] { background: var(--mn-color-secondary); }
.home-shapes > [data-tone='4'] { background: var(--mn-color-tertiary-container); }

.home-art--motion .home-art-stage { grid-template-rows: 1fr auto; gap: 20px; padding: 24px; background: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container); }
.home-art--motion svg { inline-size: 100%; block-size: auto; max-block-size: 216px; overflow: visible; }
.home-art--motion .mn-button svg { inline-size: auto; }
.home-art--motion line { stroke: currentColor; stroke-width: 1; stroke-dasharray: 2 6; opacity: 0.5; }
.home-plot-line, .home-plot-ghost { fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; }
.home-plot-line { stroke-width: 5; stroke-dasharray: 1; }
.home-plot-ghost { stroke-width: 2; opacity: 0.28; }
.home-art--motion circle { fill: var(--mn-color-tertiary); }

.home-art--type .home-art-stage { background: var(--mn-color-primary); color: var(--mn-color-on-primary); }
.home-word { display: flex; justify-content: center; align-items: baseline; font-size: 19cqi; white-space: nowrap; }
.home-word > span { font-variation-settings: 'wdth' 46, 'wght' 300, 'ROND' 100; transition: font-variation-settings 900ms cubic-bezier(0.3, 1.3, 0.5, 1); transition-delay: calc(var(--i) * 45ms); }
.home-word > :nth-child(3n + 1) { font-variation-settings: 'wdth' 92, 'wght' 900, 'ROND' 100; }
.home-word[data-look='1'] > span { font-variation-settings: 'wdth' 92, 'wght' 900, 'ROND' 100; }
.home-word[data-look='1'] > :nth-child(2n) { font-variation-settings: 'wdth' 36, 'wght' 500, 'ROND' 0; }
.home-word[data-look='2'] > span { font-variation-settings: 'wdth' 60, 'wght' 700, 'ROND' 100; }
.home-word[data-look='3'] > span { font-variation-settings: 'wdth' calc(104 - var(--i) * 8), 'wght' calc(900 - var(--i) * 80), 'ROND' 100; }

/* ---------- 5. stacks ---------- */

.home-stack { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 8px; }
.home-stack-code { position: relative; display: flex; flex-direction: column; min-inline-size: 0; border-radius: 32px; background: var(--doc-panel-bg); }
.home-stack-tabs { padding: 16px 16px 0; overflow-x: auto; scrollbar-width: none; }
.home-stack-tabs > .mn-button-group { inline-size: max-content; }
.home-stack pre, .home-weight pre { margin: 0; overflow-x: auto; direction: ltr; text-align: start; font: 400 0.875rem/1.7 var(--mn-font-mono); }
.home-stack pre { box-sizing: border-box; min-block-size: 364px; padding: 24px 28px 32px; }
.home-stack pre code, .home-weight pre code { font: inherit; white-space: pre; }
.home-stack-code > .mn-button { position: absolute; inset-block-end: 20px; inset-inline-end: 20px; }
.home-stack-result { display: grid; place-items: center; padding: 32px 24px; border-radius: 32px; background: var(--doc-lavender); }
.home-stack-card { display: flex; flex-direction: column; align-items: stretch; gap: 24px; box-sizing: border-box; inline-size: min(100%, 288px); padding: 28px; border-radius: 28px; background: var(--doc-page-bg); }
.home-stack-card > .mn-switch { justify-content: space-between; }

/* ---------- 6. weight ---------- */

.home-weight { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 8px; }
.home-weight-pick { display: flex; flex-direction: column; gap: 28px; min-inline-size: 0; padding: 28px; border-radius: 32px; background: var(--doc-panel-bg); }
.home-weight-chips { display: flex; flex-wrap: wrap; gap: 8px; }
.home-weight pre { min-block-size: 190px; font-size: 0.82rem; }
.home-weight-total { display: flex; flex-direction: column; align-items: flex-start; gap: 20px; padding: 32px; border-radius: 32px; background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container); line-height: 1.5; }
.home-weight-total > p { display: flex; align-items: baseline; gap: 12px; margin: 0 0 auto; font-size: 1.75rem; font-weight: 500; }
.home-weight-total .home-flex { font-size: clamp(96px, 12vw, 168px); font-weight: 700; font-stretch: 66%; letter-spacing: -0.05em; line-height: 0.9; }
.home-weight-total > .mn-button { margin: -8px 0 -8px -12px; }
.home-weight-bar { display: flex; inline-size: 100%; block-size: 20px; border-radius: 10px; overflow: clip; background: color-mix(in srgb, currentColor 14%, transparent); }
.home-weight-bar > i { flex-shrink: 0; box-sizing: border-box; background: var(--mn-color-primary); box-shadow: inset -2px 0 var(--mn-color-secondary-container); transition: inline-size var(--mn-motion-spatial-default); }
.home-weight-bar > :first-child { background: currentColor; }
.home-weight-bar > :nth-child(2n + 3) { background: var(--mn-color-tertiary); }

/* ---------- 7. next ---------- */

.home-steps { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
.home-step { display: flex; flex-direction: column; gap: 6px; padding: 24px; border-radius: 28px; background: var(--doc-panel-bg); color: inherit; text-decoration: none; line-height: 1.5; transition: background-color var(--mn-motion-effects-fast); }
.home-step > .mn-shape { --mn-shape-size: 64px; margin-block-end: 40px; }
.home-step > strong { font-size: 1.25rem; font-weight: 500; letter-spacing: -0.015em; }
.home-step > :last-child { color: var(--mn-color-on-surface-variant); text-wrap: pretty; }
.home-step:hover { background: var(--mn-color-secondary-container); }
.home-step:hover > .mn-shape { clip-path: inset(0 round 18px); background: var(--mn-color-primary); color: var(--mn-color-on-primary); }
.home-step code { font: 400 0.9em/1 var(--mn-font-mono); }

/* ---------- smaller windows ---------- */

@media (max-width: 1180px) {
  .home-install { gap: 0; }
  .home-install code { padding-inline: 8px 0; font-size: 0.75rem; }
  .home-color { grid-template-columns: minmax(0, 1fr); }
  .home-tiles {
    grid-template-areas:
      'btn btn btn btn btn btn btn load load load load load'
      'date date date date date date date menu menu menu menu menu'
      'date date date date date date date menu menu menu menu menu'
      'seg seg seg seg seg seg slide slide slide slide slide slide'
      'set set set set set set tool tool tool tool tool tool'
      'photo photo photo photo photo photo photo photo photo photo photo photo';
  }
  .home-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .home-art--shapes { grid-column: 1 / -1; }
  .home-art--motion, .home-art--type { grid-column: span 6; }
  .home-shapes { grid-template-columns: repeat(7, minmax(0, 1fr)); }
}
@media (max-width: 959.98px) {
  .home-cover { grid-template-columns: minmax(0, 1fr); grid-template-rows: auto clamp(420px, 62vh, 560px); block-size: auto; }
  .home-cover h1 { font-size: clamp(2.75rem, 11.5vw, 5.5rem); }
  .home-stack, .home-weight { grid-template-columns: minmax(0, 1fr); }
  .home-stack-result { padding-block: 48px; }
  .home-weight-total > p { margin-block-end: 12px; }
  .home-roles { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .home-roles > :is(:first-child, :last-child) { border-radius: 6px; }
  .home-roles > :first-child { border-start-start-radius: 24px; }
  .home-roles > :nth-child(3) { border-start-end-radius: 24px; }
  .home-roles > :nth-child(4) { border-end-start-radius: 24px; }
  .home-roles > :last-child { border-end-end-radius: 24px; }
}
@media (max-width: 719.98px) {
  .home-section { gap: 28px; }
  .home-cover-copy { padding: 36px 22px 22px; border-radius: 28px; }
  .home-cover-art, .home-stack-code, .home-stack-result, .home-weight-pick, .home-weight-total { border-radius: 28px; }
  .home-cover-actions > .mn-button { flex: 1 1 auto; }
  .home-install { align-self: stretch; }
  .home-install-pick { padding-inline: 12px 6px; }
  .home-color { gap: 32px; border-radius: 28px; }
  .home-app { block-size: 520px; border-radius: 24px; }
  .home-app > .mn-nav-rail { display: none; }
  .home-app-main { padding: 12px; }
  .home-app-cards { grid-template-columns: minmax(0, 1fr); }
  .home-app-count { display: none; }
  .home-roles > li { gap: 18px; padding: 12px; font-size: 0.76rem; }
  .home-swatches { display: grid; grid-template-columns: repeat(7, minmax(0, 48px)); gap: 2px; }
  .home-swatch { inline-size: 100%; block-size: 44px; }
  .home-swatch > .mn-shape { --mn-shape-size: 32px; }
  .home-swatch--own > svg { inline-size: 32px; block-size: 32px; padding: 6px; }
  .home-tiles { display: flex; flex-direction: column; }
  .home-tile { min-block-size: 260px; }
  .home-tile:has(.mn-carousel) { block-size: 280px; }
  .home-art--motion, .home-art--type { grid-column: 1 / -1; }
  .home-art:not(.home-art--shapes) .home-art-stage { min-block-size: 260px; }
  .home-shapes { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .home-stack pre { min-block-size: 0; padding: 20px 20px 72px; font-size: 0.8rem; }
  .home-weight-pick { padding: 20px; }
  .home-weight-total { padding: 24px; }
  .home-steps { grid-template-columns: minmax(0, 1fr); }
  .home-step { display: grid; grid-template-columns: auto 1fr; column-gap: 18px; row-gap: 2px; align-content: center; }
  .home-step > .mn-shape { --mn-shape-size: 52px; grid-row: span 2; margin: 0; align-self: center; }
}
@media (max-width: 359.98px) {
  .home-tile-stage > :is(.mn-date-picker, .home-tile-rows) { zoom: 0.84; }
  .home-roles > li { padding: 10px 8px; font-size: 0.7rem; }
  .home-roles code { font-size: 0.68rem; }
}
@media (prefers-reduced-motion: reduce) {
  .home-drift { animation-play-state: paused; }
  .home-word > span, .home-color, .home-color *, .home-tile .of-fabmenu .mn-fab-menu { transition: none; }
}
@media (forced-colors: active) {
  .home-tile, .home-art, .home-step, .home-color, .home-stack-code, .home-stack-card, .home-weight-pick, .home-weight-total { border: 1px solid CanvasText; }
  .home-swatch > .mn-shape, .home-roles > li, .home-weight-bar > i { forced-color-adjust: none; }
}
`;
