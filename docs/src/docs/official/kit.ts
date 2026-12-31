/**
 * Pieces shared by the scenes that recreate the pictures of m3.material.io with real
 * components: device frames, app bars, rows, menus… Every helper returns HTML.
 * Texts go through `tr(es, en)`, so a scene is a function that runs at render time.
 */
import { outlineGlyph, toggleGlyph } from '../scene.ts';
import { getLang } from '../i18n.ts';
import { icon } from '../../icons.ts';
import { mediaImg, type PhotoMediaKey } from '../media.ts';
import { FULL, G, LINED } from './glyphs.ts';

export { G, icon, outlineGlyph, toggleGlyph };
export type Html = string;

export const tr = (es: string, en: string): string => (getLang() === 'en' ? en : es);

let serial = 0;
/** Id that stays unique when a scene shows up twice in the page. */
export const uid = (name: string): string => `of-${name}-${(serial += 1)}`;

const css = (style?: string): string => (style ? ` style="${style}"` : '');

/* ---------- layout ---------- */

export const col = (items: readonly Html[], gap = 8, style = ''): Html => `<div class="of-col" style="gap: ${gap}px${style ? `; ${style}` : ''}">${items.join('')}</div>`;
export const row = (items: readonly Html[], gap = 8, style = ''): Html => `<div class="of-row" style="gap: ${gap}px${style ? `; ${style}` : ''}">${items.join('')}</div>`;
export const grow = '<span style="flex: 1 1 0"></span>';
export const box = (body: Html, style: string, attrs = ''): Html => `<div${attrs ? ` ${attrs}` : ''}${css(style)}>${body}</div>`;
/** Text in a type role, e.g. `tx('title-large', 'Hola')`. `muted` takes the quieter colour. */
export const tx = (role: string, text: string, style = ''): Html => `<span class="${role.split(' ').map((r) => `mn-${r}`).join(' ')}"${css(style)}>${text}</span>`;
export const mute = (role: string, text: string, style = ''): Html => tx(`${role} text-muted`, text, style);
export const divider = (inset = ''): Html => `<hr class="mn-divider"${inset ? ` style="margin-inline-start: ${inset}; inline-size: auto"` : ''} aria-hidden="true">`;

/* ---------- pictures ---------- */

export interface PicOptions {
  w?: number | string;
  h?: number | string;
  r?: number | string;
  style?: string;
}
const unit = (n: number | string): string => (typeof n === 'number' ? `${n}px` : n);
export const pic = (key: PhotoMediaKey, o: PicOptions = {}): Html =>
  `<span class="of-pic" style="inline-size: ${unit(o.w ?? '100%')}; block-size: ${unit(o.h ?? 120)}; border-radius: ${unit(o.r ?? 12)}${o.style ? `; ${o.style}` : ''}">${mediaImg(key)}</span>`;

/** Round face: a photo, or an initial on a tint. */
export const face = (who: 1 | 2 | string, size = 40, tone: 'primary' | 'secondary' | 'tertiary' = 'tertiary'): Html =>
  typeof who === 'number'
    ? pic(who === 1 ? 'portraitStudio1' : 'portraitStudio2', { w: size, h: size, r: '50%' })
    : `<span class="of-face" aria-hidden="true" style="inline-size: ${size}px; block-size: ${size}px; font-size: ${Math.round(size * 0.42)}px; background: var(--mn-color-${tone}-container); color: var(--mn-color-on-${tone}-container)">${who}</span>`;

/** Street map drawn in SVG, with an optional pin. */
export const map = (h: number | string = '100%', pins: readonly (readonly [x: number, y: number])[] = []): Html =>
  `<span class="of-map" aria-hidden="true" style="block-size: ${unit(h)}"><svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice"><path class="w" d="M250 0c-8 60 30 90 70 110s60 60 80 60V0Z"/><path class="p" d="M20 176c40-20 90-14 110 14s4 70-30 84-80 14-100-6V190Zm180-130c20-14 46-8 50 12s-20 34-40 30-26-30-10-42Z"/><path class="s" d="M-10 60 420 210M60-10 150 310M-10 150 220 110 410 40M210-10 260 310M-10 250 410 262M330 130 300 310M100 60 40 200"/><path class="m" d="M-10 110C90 90 160 160 220 170s120-20 200 60M170-10c-10 90 40 140 30 320"/></svg>${pins
    .map(([x, y]) => `<span class="of-pin" style="inset-inline-start: ${x}%; inset-block-start: ${y}%">${icon(G.place, 32)}</span>`)
    .join('')}</span>`;

/** Lines of a text nobody has to read. */
export const lorem = (n: number, last = 60): Html =>
  `<span class="of-lorem" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="inline-size: ${i === n - 1 ? last : 100 - ((i * 7) % 12)}%"></i>`).join('')}</span>`;

export const stars = (n: number, size = 16): Html =>
  `<span class="of-row" role="img" aria-label="${n} / 5" style="gap: 1px; color: var(--of-star, currentColor)">${Array.from({ length: 5 }, (_, i) => (i < Math.round(n) ? icon(G.star, size) : outlineGlyph(G.star, size))).join('')}</span>`;

/* ---------- actions ---------- */

export type Size = 'xs' | 's' | 'm' | 'l' | 'xl';
export interface BtnOptions {
  v?: 'filled' | 'tonal' | 'elevated' | 'outlined' | 'text' | 'error';
  s?: Size;
  /** Leading glyph. */
  i?: string;
  /** Trailing glyph. */
  end?: string;
  sq?: boolean;
  /** `true` / `false` turns it into a toggle. */
  on?: boolean;
  /** Label and glyph while pressed. */
  alt?: string;
  altIcon?: string;
  w?: string;
  a?: string;
  style?: string;
}
const GLYPH: Record<Size, number> = { xs: 20, s: 20, m: 24, l: 32, xl: 40 };
export const btn = (label: string, o: BtnOptions = {}): Html => {
  const s = o.s ?? 's';
  const style = [o.w ? `inline-size: ${o.w}` : '', o.style ?? ''].filter(Boolean).join('; ');
  return `<button type="button" class="mn-button" data-mn-variant="${o.v ?? 'filled'}" data-mn-size="${s}"${o.sq ? ' data-mn-shape="square"' : ''}${o.on === undefined ? '' : ` data-doc-toggle aria-pressed="${o.on}"`}${o.a ? ` ${o.a}` : ''}${css(style)}>${o.i ? (o.altIcon ? toggleGlyph(o.i, GLYPH[s], o.altIcon) : icon(o.i, GLYPH[s])) : ''}${o.alt ? `<span data-mn-when="off">${label}</span><span data-mn-when="on">${o.alt}</span>` : `<span>${label}</span>`}${o.end ? icon(o.end, GLYPH[s]) : ''}</button>`;
};

export interface IbOptions {
  v?: 'standard' | 'filled' | 'tonal' | 'outlined' | 'error';
  s?: Size;
  w?: 'narrow' | 'wide';
  sq?: boolean;
  on?: boolean;
  /** Glyph for the pressed state. */
  onPath?: string;
  /** Contour instead of the closed glyph. */
  line?: boolean;
  a?: string;
  style?: string;
}
const IB_GLYPH: Record<Size, number> = { xs: 20, s: 24, m: 24, l: 32, xl: 40 };
export const ib = (label: string, path: string, o: IbOptions = {}): Html => {
  const s = o.s ?? 's';
  const size = IB_GLYPH[s];
  const glyph = o.on === undefined ? (o.line ? outlineGlyph(path, size) : icon(path, size)) : o.onPath || o.line ? toggleGlyph(path, size, o.onPath ?? path) : icon(path, size);
  return `<button type="button" class="mn-button mn-icon-button" data-mn-variant="${o.v ?? 'standard'}" data-mn-size="${s}"${o.w ? ` data-mn-width="${o.w}"` : ''}${o.sq ? ' data-mn-shape="square"' : ''}${o.on === undefined ? '' : ` data-doc-toggle aria-pressed="${o.on}"`}${o.a ? ` ${o.a}` : ''} aria-label="${label}"${css(o.style)}>${glyph}</button>`;
};
/** Play / pause drawn inside a ring, as in a list of songs. */
export const playRing = (on = false, o: IbOptions = {}): Html => ib(tr('Reproducir', 'Play'), G.playCircle, { s: 'xs', ...o, on, onPath: G.pauseCircle });
/** Play / pause toggle. */
export const play = (on = false, o: IbOptions = {}): Html => ib(tr('Reproducir', 'Play'), G.play, { v: 'filled', ...o, on, onPath: G.pause });
export const fav = (on = false, o: IbOptions = {}): Html => ib(tr('Favorito', 'Favorite'), G.favorite, { line: true, ...o, on });
export const starBtn = (on = false, o: IbOptions = {}): Html => ib(tr('Destacar', 'Star'), G.star, { line: true, ...o, on });
export const more = (o: IbOptions = {}): Html => ib(tr('Más opciones', 'More options'), G.moreVert, o);

export const group = (items: readonly Html[], label: string, o: { v?: 'connected'; s?: Size; a?: string; style?: string } = {}): Html =>
  `<div class="mn-button-group"${o.v ? ` data-mn-variant="${o.v}"` : ''} data-mn-size="${o.s ?? 's'}" ${o.a ?? ''} role="group" aria-label="${label}"${css(o.style)}>${items.join('')}</div>`;
/** Connected group where one option is always picked. Options: text, or [text, glyph]. */
export const seg = (label: string, options: readonly (string | readonly [label: string, path: string, iconOnly?: boolean])[], on: number | readonly number[] = 0, o: { s?: Size; v?: 'tonal' | 'outlined' | 'filled'; style?: string; w?: string } = {}): Html => {
  const picked = typeof on === 'number' ? [on] : on;
  const s = o.s ?? 's';
  return `<div class="mn-button-group" data-mn-variant="connected" ${typeof on === 'number' ? 'data-mn-selection-required' : 'data-mn-multiple'} data-mn-size="${s}" role="group" aria-label="${label}"${css([o.w ? `inline-size: ${o.w}` : '', o.style ?? ''].filter(Boolean).join('; '))}>${options
    .map((opt, i) => {
      const [text, path, only] = typeof opt === 'string' ? [opt, '', false] : [opt[0], opt[1], opt[2]];
      return `<button type="button" class="mn-button${only ? ' mn-icon-button' : ''}" data-mn-variant="${o.v ?? 'tonal'}" data-mn-size="${s}" aria-pressed="${picked.includes(i)}"${only ? ` aria-label="${text}"` : ''}${o.w ? ' style="flex: 1 1 0"' : ''}>${path ? icon(path, IB_GLYPH[s] - (only ? 0 : 4)) : ''}${only ? '' : `<span>${text}</span>`}</button>`;
    })
    .join('')}</div>`;
};
export const split = (label: string, path: string, items: readonly string[], o: { v?: string; s?: Size; leadIcon?: boolean; open?: boolean; place?: string } = {}): Html => {
  const id = uid('split');
  const s = o.s ?? 's';
  const more = tr('Más opciones', 'More options');
  return `<div class="mn-split-button" data-mn-variant="${o.v ?? 'filled'}" data-mn-size="${s}">
    <button type="button" class="mn-button${o.leadIcon ? ' mn-icon-button' : ''}"${o.leadIcon ? ` aria-label="${label}"` : ''}>${path ? icon(path, GLYPH[s]) : ''}${o.leadIcon ? '' : `<span>${label}</span>`}</button>
    <button type="button" class="mn-button" popovertarget="${id}" aria-haspopup="menu" aria-expanded="false" aria-label="${more}">${icon(G.chevronDown, GLYPH[s])}</button>
  </div><div id="${id}" class="mn-menu" data-mn-placement="${o.place ?? 'bottom-end'}" popover="auto" role="menu">${items.map((text) => `<button type="button" class="mn-menu-item" role="menuitem">${text}</button>`).join('')}</div>`;
};
export interface FabOptions {
  /** Visible label: makes it an extended FAB. */
  text?: string;
  v?: 'primary-container' | 'secondary-container' | 'tertiary-container' | 'primary' | 'secondary' | 'tertiary';
  s?: 'm' | 'l';
  a?: string;
  low?: boolean;
  end?: boolean;
  style?: string;
}
export const fab = (label: string, path: string, o: FabOptions = {}): Html => {
  const size = o.s === 'l' ? 36 : o.s === 'm' ? 28 : 24;
  const glyph = path ? icon(path, size) : '';
  const text = o.text === undefined ? '' : `<span>${o.text}</span>`;
  return `<button type="button" class="mn-fab"${o.v ? ` data-mn-variant="${o.v}"` : ''}${o.s ? ` data-mn-size="${o.s}"` : ''}${o.low ? ' data-mn-lowered' : ''}${o.a ? ` ${o.a}` : ''} aria-label="${label}"${css(o.style)}>${o.end ? text + glyph : glyph + text}</button>`;
};
/** FAB that opens its menu on the page. `open` shows it already open. */
export const fabMenu = (items: readonly (readonly [label: string, path: string])[], o: { open?: boolean; v?: 'secondary' | 'tertiary'; s?: 'm' | 'l'; direction?: string; path?: string; a?: string } = {}): Html => {
  const label = tr('Crear', 'Create');
  return `<div class="of-fabmenu" data-of-fabmenu${o.open ? ' data-of-on' : ''} ${o.a ?? ''}>
    <div class="mn-fab-menu"${o.open ? ' data-mn-open' : ''}${o.v ? ` data-mn-variant="${o.v}"` : ''} role="menu" aria-label="${label}">${items.map(([text, path]) => `<button type="button" class="mn-fab-menu-item"${o.v ? ` data-mn-variant="${o.v}"` : ''} role="menuitem">${path ? icon(path, 24) : ''}<span>${text}</span></button>`).join('')}</div>
    <button type="button" class="mn-fab" aria-haspopup="menu" aria-expanded="${o.open ? 'true' : 'false'}"${o.v ? ` data-mn-variant="${o.v}"` : ''}${o.s ? ` data-mn-size="${o.s}"` : ''} aria-label="${label}"><span class="of-fab-x" aria-hidden="true">${icon(o.path ?? G.add, 24)}${icon(G.close, 24)}</span></button>
  </div>`;
};
export const toolbar = (items: readonly Html[], label: string, o: { v?: 'vibrant'; docked?: boolean; vertical?: boolean; a?: string; style?: string } = {}): Html =>
  `<div class="mn-toolbar"${o.v ? ' data-mn-variant="vibrant"' : ''}${o.docked ? ' data-mn-docked' : ''}${o.vertical ? ' data-mn-orientation="vertical"' : ''} ${o.a ?? ''} role="toolbar" aria-label="${label}" style="position: relative${o.style ? `; ${o.style}` : ''}">${items.join('')}</div>`;

/* ---------- chips, badges, controls ---------- */

export interface ChipOptions {
  on?: boolean;
  i?: string;
  /** Trailing glyph. */
  end?: string;
  /** Leading picture or glyph HTML. */
  lead?: Html;
  /** Shows a remove button. */
  x?: boolean;
  v?: 'filled' | 'tonal';
  up?: boolean;
  a?: string;
  style?: string;
}
/** Checkmark that shows up when what holds it is picked. */
export const tick = (size = 18): Html => icon(G.check, size).replace('<svg', '<svg class="of-tick"');
export const chip = (label: string, o: ChipOptions = {}): Html => {
  const attrs = `${o.v ? ` data-mn-variant="${o.v}"` : ''}${o.up ? ' data-mn-elevated' : ''}${o.a ? ` ${o.a}` : ''}${css(o.style)}`;
  const inner = `${o.lead ?? ''}${o.i ? icon(o.i, 18) : ''}<span>${label}</span>${o.end ? icon(o.end, 18) : ''}`;
  if (o.x) return `<div class="mn-chip" role="group" aria-label="${label}"${attrs}>${inner}<button type="button" class="mn-chip-remove" data-of-remove aria-label="${tr('Quitar', 'Remove')} ${label}">${icon(G.close, 18)}</button></div>`;
  return `<button type="button" class="mn-chip"${o.on === undefined ? '' : ` data-doc-toggle aria-pressed="${o.on}"`}${attrs}>${inner}</button>`;
};
export const chips = (items: readonly Html[], o: { scroll?: boolean; style?: string } = {}): Html => `<div class="of-chips"${o.scroll ? ' data-scroll' : ''}${css(o.style)}>${items.join('')}</div>`;
export const badge = (text = '', o: { pos?: boolean; style?: string } = {}): Html => `<span class="mn-badge"${text ? '' : ' data-mn-dot'}${o.pos === false ? '' : ' data-mn-position="top-end"'} aria-hidden="true"${css(o.style)}>${text}</span>`;
export const badged = (inner: Html, text = ''): Html => `<span class="mn-badge-anchor">${inner}${badge(text)}</span>`;
export const check = (label: string, on = false, o: { end?: boolean; bare?: boolean; a?: string; wrap?: string; cls?: string } = {}): Html =>
  `<label class="mn-checkbox${o.cls ? ` ${o.cls}` : ''}"${o.end ? ' data-of-end' : ''}${o.wrap ? ` ${o.wrap}` : ''}><input type="checkbox"${on ? ' checked' : ''}${o.bare ? ` aria-label="${label}"` : ''}${o.a ? ` ${o.a}` : ''}>${o.bare ? '' : ` <span>${label}</span>`}</label>`;
export const radio = (label: string, name: string, on = false, o: { bare?: boolean; end?: boolean; a?: string; wrap?: string; cls?: string } = {}): Html =>
  `<label class="mn-radio${o.cls ? ` ${o.cls}` : ''}"${o.end ? ' data-of-end' : ''}${o.wrap ? ` ${o.wrap}` : ''}><input type="radio" name="${name}"${on ? ' checked' : ''}${o.bare ? ` aria-label="${label}"` : ''}${o.a ? ` ${o.a}` : ''}>${o.bare ? '' : ` <span>${label}</span>`}</label>`;
export const sw = (label: string, on = false, o: { icons?: 'both' | 'selected'; bare?: boolean; a?: string } = {}): Html =>
  `<label class="mn-switch"${o.icons ? ` data-mn-icons="${o.icons}"` : ''}${o.bare ? '' : ' data-mn-label="end"'}><input type="checkbox" role="switch"${on ? ' checked' : ''}${o.bare ? ` aria-label="${label}"` : ''}${o.a ? ` ${o.a}` : ''}>${o.bare ? '' : `<span class="mn-body-large">${label}</span>`}</label>`;
export const slider = (label: string, value: number, o: { s?: Size; icon?: string; min?: number; max?: number; a?: string; color?: string } = {}): Html =>
  `<mn-slider value="${value}" min="${o.min ?? 0}" max="${o.max ?? 100}"${o.s ? ` size="${o.s}"` : ''}${o.icon ? ` icon="${o.icon}"` : ''}${o.color ? ` color="${o.color}"` : ''} label="${label}" ${o.a ?? ''}></mn-slider>`;
/** Slider with ticks, centred, range or vertical modes. */
export const slider2 = (label: string, attrs: string, style = '', glyph = '', talks = false): Html => `<div class="mn-slider${talks ? ' of-talk' : ''}" ${attrs} aria-label="${label}"${css(style)}>${glyph ? `<span class="mn-slider-icon" aria-hidden="true">${icon(glyph, 24)}</span>` : ''}</div>`;

/* ---------- progress ---------- */

/** Linear indicator. `null`: nobody knows how long it takes. */
export const bar = (value: number | null, label: string, o: { wavy?: boolean; thick?: boolean; a?: string; style?: string } = {}): Html =>
  `<mn-progress ${value === null ? 'indeterminate' : `value="${Math.round(value * 100)}"`} max="100"${o.wavy ? ' wavy' : ''}${o.thick ? ' thick' : ''} aria-label="${label}" ${o.a ?? ''}${css(o.style)}></mn-progress>`;
export const ring = (value: number | null, label: string, size = 48, a = ''): Html =>
  `<mn-progress variant="circular" wavy ${value === null ? 'indeterminate' : `value="${Math.round(value * 100)}" max="100"`} aria-label="${label}" size="${size}px" ${a}></mn-progress>`;
export const loader = (label: string, o: { contained?: boolean; size?: number; style?: string } = {}): Html =>
  `<mn-loading-indicator${o.contained ? ' contained' : ''} label="${label}"${o.size ? ` size="${o.size}px"` : ''}${css(o.style)}></mn-loading-indicator>`;
/** Scene that loads something: it starts on its own when seen, or with a `data-of-run` button if `manual`. */
export const job = (ms: number, html: Html, manual = false): Html => `<div class="of-job" data-of-job="${ms}"${manual ? ' data-of-manual' : ''} data-of-state="${manual ? 'idle' : 'wait'}">${html}</div>`;
/** Part of a job shown only in those states: `idle`, `wait` or `ready`. */
export const when = (states: string, html: Html): Html => `<div class="of-job" data-of-when="${states}">${html}</div>`;

/* ---------- lists ---------- */

export interface LiOptions {
  lead?: Html;
  over?: string;
  sup?: string;
  end?: Html;
  /** Trailing text. */
  meta?: string;
  /** Selected row of a list where one can be picked. */
  on?: boolean;
  a?: string;
  style?: string;
  /** Renders a plain row instead of a button. */
  still?: boolean;
}
export const li = (head: string, o: LiOptions = {}): Html => {
  const inner = `${o.lead ?? ''}<span class="mn-list-item-body">${o.over ? `<span class="mn-list-item-overline">${o.over}</span>` : ''}<span class="mn-list-item-headline">${head}</span>${o.sup ? `<span class="mn-list-item-supporting">${o.sup}</span>` : ''}</span>${o.meta ? `<span class="mn-list-item-trailing">${o.meta}</span>` : ''}${o.end ?? ''}`;
  const picked = o.on ? ' data-mn-selected' : '';
  if (o.end || o.still) return `<div class="mn-list-item"${picked}${o.a ? ` ${o.a}` : ''}${css(o.style)}>${inner}</div>`;
  return `<button type="button" class="mn-list-item"${picked}${o.a ? ` ${o.a}` : ''}${css(o.style)}>${inner}</button>`;
};
export const list = (items: readonly Html[], o: { seg?: boolean; white?: boolean; label?: string; pick?: boolean; style?: string; a?: string } = {}): Html =>
  `<div class="mn-list"${o.seg ? ' data-mn-variant="segmented"' : ''}${o.white ? ' data-mn-surface="surface"' : ''}${o.pick ? ` data-mn-selectable aria-label="${o.label ?? ''}"` : ''}${o.a ? ` ${o.a}` : ''}${css(o.style)}>${items.join('')}</div>`;
export const thumb = (key: PhotoMediaKey, size = 56, r = 8): Html => pic(key, { w: size, h: size, r });
/** Glyph on a tinted tile. */
export const tile = (path: string, size = 40, tone = 'secondary', r: number | string = 12): Html =>
  `<span class="of-tile" aria-hidden="true" style="inline-size: ${size}px; block-size: ${size}px; border-radius: ${unit(r)}; background: var(--mn-color-${tone}-container); color: var(--mn-color-on-${tone}-container)">${icon(path, Math.round(size * 0.55))}</span>`;

/* ---------- bars and navigation ---------- */

export interface BarOptions {
  lead?: Html | null;
  sub?: string;
  end?: readonly Html[];
  v?: 'medium' | 'large';
  center?: boolean;
  a?: string;
  style?: string;
}
export const back = (): Html => ib(tr('Volver', 'Back'), G.arrowBack);
export const burger = (): Html => ib(tr('Menú', 'Menu'), G.menu);
export const appBar = (title: string, o: BarOptions = {}): Html => {
  const lead = o.lead === undefined ? back() : (o.lead ?? '');
  const titles = `<div class="mn-app-bar-titles"><span class="mn-app-bar-title">${title}</span>${o.sub ? `<span class="mn-app-bar-subtitle">${o.sub}</span>` : ''}</div>`;
  const attrs = `${o.v ? ` data-mn-variant="${o.v}"` : ''}${o.center ? ' data-mn-centered' : ''}${o.a ? ` ${o.a}` : ''} style="position: relative${o.style ? `; ${o.style}` : ''}"`;
  if (o.v)
    return `<header class="mn-app-bar"${attrs}><div class="mn-app-bar-top-row">${lead}<span style="flex: 1"></span>${(o.end ?? []).join('')}</div><div class="mn-app-bar-bottom-row">${titles}</div></header>`;
  return `<header class="mn-app-bar"${attrs}>${lead}${titles}${(o.end ?? []).join('')}</header>`;
};
/** App bar with a search field instead of a title. */
export const seekBar = (hint: string, o: { lead?: Html; inside?: Html; end?: readonly Html[]; bright?: boolean; style?: string } = {}): Html =>
  `<header class="mn-app-bar" style="position: relative${o.style ? `; ${o.style}` : ''}">${o.lead ?? burger()}<label class="mn-search-bar"${o.bright ? ' style="background-color: var(--mn-color-surface-bright)"' : ''}><input type="search" placeholder="${hint}" aria-label="${hint}">${o.inside ?? ''}</label>${(o.end ?? []).join('')}</header>`;
/** Menu button that opens and closes a rail. */
export const railMenu = (id: string): Html =>
  ib(tr('Menú', 'Menu'), G.menu, { a: `commandfor="${id}" command="--toggle"` }).replace(/<svg.*<\/svg>/, icon(G.menu, 24).replace('<svg', '<svg data-mn-when="off"') + icon(G.menuOpen, 24).replace('<svg', '<svg data-mn-when="on"'));
export const searchField = (hint: string, o: { lead?: Html; end?: Html; value?: string; style?: string; in?: string } = {}): Html =>
  `<label class="mn-search-bar"${css(o.style)}>${o.lead ?? icon(G.search, 24)}<input type="search" placeholder="${hint}" aria-label="${hint}"${o.value ? ` value="${o.value}"` : ''}${o.in ? ` data-of-search="${o.in}"` : ''}>${o.end ?? ''}</label>`;

/** Button that empties the search box it sits in. */
export const wipe = (): Html => ib(tr('Borrar', 'Clear'), G.close, { a: 'data-of-clear' });

/** Contour that fills up when its destination is the current one. */
export const navGlyph = (path: string, size = 24): Html => {
  const full = FULL.get(path);
  if (!full && !LINED.has(path)) return icon(path, size);
  return (full ? icon(path, size) : outlineGlyph(path, size)).replace('<svg', '<svg data-mn-when="off"') + icon(full ?? path, size).replace('<svg', '<svg data-mn-when="on"');
};
export type NavItem = readonly [label: string, path: string, badge?: string | true];
const navItem = ([label, path, mark]: NavItem, on: boolean, extra = ''): Html =>
  `<button type="button" class="mn-nav-item"${on ? ' aria-current="page"' : ''}${extra}><span class="mn-nav-item-pill">${mark ? badged(navGlyph(path), mark === true ? '' : mark) : navGlyph(path)}</span><span>${label}</span></button>`;
export const nav = (items: readonly NavItem[], on = 0, o: { style?: string; a?: string; label?: string } = {}): Html =>
  `<nav class="mn-nav-bar" aria-label="${o.label ?? tr('Secciones', 'Sections')}" ${o.a ?? ''} style="position: relative; inline-size: 100%; flex-shrink: 0${o.style ? `; ${o.style}` : ''}">${items.map((item, i) => navItem(item, i === on)).join('')}</nav>`;
export const rail = (items: readonly NavItem[], on = 0, o: { top?: Html; foot?: Html; a?: string; style?: string; expanded?: boolean; label?: string } = {}): Html =>
  `<nav class="mn-nav-rail"${o.expanded ? ' data-mn-expanded' : ''} aria-label="${o.label ?? tr('Secciones', 'Sections')}" ${o.a ?? ''} style="position: relative; block-size: 100%; flex-shrink: 0; background: none; box-shadow: none${o.style ? `; ${o.style}` : ''}">${o.top ?? ''}${items.map((item, i) => navItem(item, i === on)).join('')}${o.foot ?? ''}</nav>`;
export type DrawerItem = readonly [label: string, path?: string, count?: string] | string;
/** Drawer rows; a plain string opens a new group with that title (empty for a bare divider). */
export const drawer = (items: readonly DrawerItem[], on = 0, o: { title?: string; w?: number | string; style?: string; a?: string } = {}): Html => {
  let n = -1;
  return `<nav class="mn-nav-drawer" aria-label="${o.title ?? tr('Secciones', 'Sections')}" ${o.a ?? ''} style="position: relative; inline-size: ${unit(o.w ?? 300)}; block-size: auto; max-block-size: none; flex-shrink: 0${o.style ? `; ${o.style}` : ''}">${o.title ? `<div class="mn-nav-drawer-header"><strong class="mn-title-small">${o.title}</strong></div>` : ''}${items
    .map((item) => {
      if (typeof item === 'string') return `<hr class="mn-divider" data-mn-inset>${item ? `<strong class="mn-title-small" style="padding: 12px 16px 6px">${item}</strong>` : ''}`;
      n += 1;
      return `<button type="button" class="mn-nav-drawer-item"${n === on ? ' aria-current="page"' : ''}>${item[1] ? navGlyph(item[1]) : ''}<span>${item[0]}</span>${item[2] ? `<span style="margin-inline-start: auto">${item[2]}</span>` : ''}</button>`;
    })
    .join('')}</nav>`;
};
export type TabItem = string | readonly [label: string, path: string, badge?: string | true, iconOnly?: boolean];
export const tabs = (items: readonly TabItem[], on = 0, o: { v?: 'secondary' | 'segmented'; scroll?: boolean; label?: string; style?: string } = {}): Html =>
  `<div class="mn-tabs"${o.v ? ` data-mn-variant="${o.v}"` : ''}${o.scroll ? ' data-mn-scrollable' : ''} aria-label="${o.label ?? tr('Secciones', 'Sections')}"${css(o.style)}>${items
    .map((item, i) => {
      const [label, path, mark, only] = typeof item === 'string' ? [item, '', undefined, false] : item;
      const glyph = path ? (LINED.has(path) ? outlineGlyph(path, 24) : icon(path, 24)) : '';
      return `<button type="button" class="mn-tab" aria-selected="${i === on}"${only ? ` aria-label="${label}"` : ''}>${glyph}${only ? '' : `<span>${label}</span>`}${mark ? badge(mark === true ? '' : mark, { pos: false }) : ''}</button>`;
    })
    .join('')}</div>`;

/* ---------- overlays, shown in place ---------- */

export interface MenuItem {
  t: string;
  i?: string;
  /** Trailing text or glyph HTML. */
  end?: Html;
  sup?: string;
  /** Checkable row. */
  on?: boolean;
  /** One of several, instead of any of them. */
  one?: boolean;
  off?: boolean;
  a?: string;
}
const menuItem = (item: string | MenuItem): Html => {
  const it: MenuItem = typeof item === 'string' ? { t: item } : item;
  const role = it.on === undefined ? 'role="menuitem"' : `role="${it.one ? 'menuitemradio' : 'menuitemcheckbox'}" aria-checked="${it.on}"`;
  return `<button type="button" class="mn-menu-item" ${role}${it.off ? ' disabled' : ''}${it.a ? ` ${it.a}` : ''}>${it.i ? icon(it.i, 20) : it.on === undefined ? '' : tick(20)}<span>${it.t}${it.sup ? ` <span class="mn-menu-item-supporting">${it.sup}</span>` : ''}</span>${it.end ? `<span class="mn-menu-item-trailing">${it.end}</span>` : it.i && it.on !== undefined ? `<span class="mn-menu-item-trailing">${tick(20)}</span>` : ''}</button>`;
};
/** Open menu. Pass groups (arrays) to get the version with gaps; `'-'` draws a divider. */
export const menu = (items: readonly (string | MenuItem | readonly (string | MenuItem)[])[], o: { v?: 'vibrant'; w?: number; panel?: string; hidden?: boolean; style?: string; a?: string } = {}): Html =>
  `<div class="mn-menu" data-mn-open${o.v ? ' data-mn-variant="vibrant"' : ''} role="menu"${o.panel ? ` data-of-panel="${o.panel}"` : ''}${o.hidden ? ' hidden' : ''} ${o.a ?? ''} style="inline-size: ${o.w ?? 200}px; max-block-size: none; flex-shrink: 0; ${o.style ?? 'position: static; max-inline-size: 100%'}">${items
    .map((item) => (Array.isArray(item) ? `<div class="mn-menu-group" role="group">${item.map(menuItem).join('')}</div>` : item === '-' ? '<hr class="mn-menu-divider">' : menuItem(item as string | MenuItem)))
    .join('')}</div>`;
export const dlg = (o: { title?: string; body?: Html; actions?: readonly Html[]; icon?: string; w?: number; panel?: string; style?: string; stack?: boolean; hidden?: boolean; align?: string }): Html =>
  `<div class="mn-dialog of-dialog" role="dialog" aria-label="${(o.title ?? '').replace(/<[^>]*>/g, '')}"${o.panel ? ` data-of-panel="${o.panel}"` : ''}${o.hidden ? ' hidden' : ''} style="inline-size: ${o.w ?? 300}px${o.style ? `; ${o.style}` : ''}">${o.icon ? `<span class="mn-dialog-icon" aria-hidden="true">${icon(o.icon, 24)}</span>` : ''}${o.title ? `<h4 class="mn-dialog-title">${o.title}</h4>` : ''}${o.body ?? ''}${o.actions ? `<div class="mn-dialog-actions"${o.stack ? ' style="flex-direction: column; align-items: stretch"' : o.align ? ` style="justify-content: ${o.align}"` : ''}>${o.actions.join('')}</div>` : ''}</div>`;
/** Text of a dialog. */
export const say = (text: string): Html => `<p class="mn-dialog-body">${text}</p>`;
/** Button that closes the panel it sits in. */
export const done = (label: string, o: BtnOptions = {}): Html => btn(label, { v: 'text', ...o, a: `data-of-close ${o.a ?? ''}` });
/** Dark veil with something on top, over a whole screen. */
export const veil = (body: Html, o: { panel?: string; align?: string; pad?: string } = {}): Html =>
  `<div class="of-veil"${o.panel ? ` data-of-panel="${o.panel}"` : ''} style="align-items: ${o.align ?? 'center'}; padding: ${o.pad ?? '20px'}">${body}</div>`;
export const snack = (text: string, o: { action?: string; close?: boolean; style?: string; panel?: string; longer?: boolean } = {}): Html =>
  `<div class="mn-snackbar" data-mn-open data-of-panel="${o.panel ?? 'snack'}" role="status" style="position: relative; inset: auto; margin: 0; min-inline-size: 0; max-inline-size: 100%; inline-size: 100%${o.style ? `; ${o.style}` : ''}"><span>${text}</span>${o.action ? `<button type="button" class="mn-snackbar-action" data-of-close>${o.action}</button>` : ''}${o.close ? `<button type="button" class="mn-snackbar-close" data-of-close aria-label="${tr('Cerrar', 'Close')}">${icon(G.close, 20)}</button>` : ''}</div>`;
export const tip = (text: string, style = ''): Html => `<div class="mn-tooltip" data-mn-open role="tooltip" style="position: static; opacity: 1; scale: 1; margin: 0; inline-size: max-content${style ? `; ${style}` : ''}">${text}</div>`;
/** Icon button whose name shows up on hover or focus. */
export const named = (label: string, path: string, o: IbOptions = {}, side = 'top'): Html => {
  const id = uid('tip');
  return `${ib(label, path, { ...o, a: `data-mn-tooltip="${id}" ${o.a ?? ''}` })}<div id="${id}" class="mn-tooltip" data-mn-placement="${side}" popover="manual">${label}</div>`;
};
/** Something with its tooltip already open. The trigger takes `TIP` to toggle it. */
export const tipped = (trigger: Html, tooltip: Html, side: 'top' | 'bottom' | 'end-down' | 'end-up' | 'start-down' | 'start-up' = 'top'): Html => `<span class="of-tipped" data-side="${side}">${trigger}${tooltip.replace('<div class="mn-tooltip"', '<div data-of-panel="tip" class="mn-tooltip"')}</span>`;
export const TIP = { a: 'data-of-open="tip"' } as const;
export const richTip = (body: string, o: { title?: string; actions?: readonly Html[]; w?: number; style?: string; panel?: string } = {}): Html =>
  `<div class="mn-tooltip" data-mn-variant="rich" data-mn-open role="tooltip"${o.panel ? ` data-of-panel="${o.panel}"` : ''} style="position: static; opacity: 1; scale: 1; margin: 0; inline-size: ${o.w ?? 280}px; max-inline-size: 100%${o.style ? `; ${o.style}` : ''}">${o.title ? `<div class="mn-tooltip-title">${o.title}</div>` : ''}<div>${body}</div>${o.actions ? `<div class="mn-tooltip-actions">${o.actions.join('')}</div>` : ''}</div>`;
export interface SheetOptions {
  handle?: boolean;
  h?: number | string;
  /** Heights in px that the handle goes through. */
  stops?: readonly number[];
  panel?: string;
  style?: string;
  pad?: string;
}
/** Bottom sheet resting in a screen. */
export const sheet = (body: Html, o: SheetOptions = {}): Html => {
  const grip = o.stops
    ? `<button type="button" class="of-grip" data-of-grip="${o.stops.join(' ')}" aria-label="${tr('Cambiar la altura', 'Change height')}"></button>`
    : '<span class="of-grip" aria-hidden="true"></span>';
  const h = o.h ?? o.stops?.[0];
  return `<div class="mn-sheet of-sheet" data-mn-edge="bottom" open${o.panel ? ` data-of-panel="${o.panel}"` : ''} style="${h ? `block-size: ${unit(h)}; ` : ''}${o.style ?? ''}">${o.handle === false ? '' : grip}<div class="of-col" style="gap: 12px; min-block-size: 0; padding: ${o.pad ?? `${o.handle === false ? '16px' : '0'} 16px 16px`}">${body}</div></div>`;
};
/** Sheet with a handle over the page of a phone. The page only leaves room for the lowest height, so it does not move with it. */
export const dockSheet = (body: Html, o: SheetOptions & { stops: readonly number[] }): Html => `<div class="of-dock" style="block-size: ${unit(o.stops[0]!)}">${sheet(body, o)}</div>`;
/** Side sheet at the end edge: standard, or modal when it goes inside a `veil`. */
export const sideSheet = (title: string, body: Html, o: { w?: number; back?: boolean; close?: boolean; modal?: boolean; foot?: readonly Html[]; end?: Html; panel?: string; style?: string } = {}): Html =>
  `<aside class="mn-sheet of-sheet of-sheet--side" data-mn-edge="end"${o.modal ? '' : ' data-mn-variant="standard"'}${o.back ? ' data-mn-has-back' : ''} open data-of-panel="${o.panel ?? 'side'}" aria-label="${title}" style="inline-size: ${o.w ?? 300}px${o.style ? `; ${o.style}` : ''}"><div class="mn-sheet-header">${o.back ? back() : ''}<span class="mn-title-large" style="flex: 1">${title}</span>${o.end ?? ''}${o.close === false ? '' : ib(tr('Cerrar', 'Close'), G.close, { a: 'data-of-close' })}</div><div class="mn-sheet-content of-col" style="gap: 12px">${body}</div>${o.foot ? `<div class="mn-sheet-footer">${o.foot.join('')}</div>` : ''}</aside>`;

/* ---------- dates and times ---------- */

const json = (value: unknown): string => JSON.stringify(value).replace(/"/g, '&quot;');
/** Working calendar. Dates as `yyyy-mm-dd`. */
export const calendar = (o: { value?: string; from?: string; to?: string; range?: boolean; docked?: boolean; head?: string; actions?: boolean; w?: number; style?: string; a?: string; turn?: boolean } = {}): Html =>
  `<div class="mn-date-picker" data-mn-manual data-of-date="${json({ value: o.value, from: o.from, to: o.to })}"${o.docked ? ' data-mn-variant="docked"' : ''}${o.range ? ' data-mn-mode="range"' : ''} ${o.a ?? ''} style="flex-shrink: 0${o.w ? `; --_cell: ${Math.floor((o.w - 24) / 7)}px; inline-size: ${o.w}px` : ''}${o.style ? `; ${o.style}` : ''}">${o.head ? `<div class="mn-date-picker-headline"><span>${o.head}</span><output></output>${ib(tr('Escribir la fecha', 'Type the date'), G.edit, o.turn ? { a: 'data-of-turn' } : {})}</div>` : ''}${o.actions === false ? '' : `<div class="mn-date-picker-actions">${done(tr('Cancelar', 'Cancel'))}${done(tr('Aceptar', 'OK'))}</div>`}</div>`;
/** Working time picker, `time` as `h:mm` in 24 hours. */
export const clockPick = (time: string, o: { input?: boolean; across?: boolean; h24?: boolean; actions?: boolean; style?: string; a?: string } = {}): Html =>
  `<div class="mn-time-picker" data-mn-manual data-of-pick="${json({ time, input: o.input, across: o.across, h24: o.h24 })}" ${o.a ?? ''} style="flex-shrink: 0${o.style ? `; ${o.style}` : ''}">${o.actions === false ? '' : `<div class="mn-time-picker-actions">${done(tr('Cancelar', 'Cancel'))}${done(tr('Aceptar', 'OK'))}</div>`}</div>`;
/** Scroll field. */
export const wheel = (label: string, items: readonly string[], index: number, o: { loop?: boolean; style?: string; a?: string } = {}): Html =>
  `<div class="mn-scroll-field" aria-label="${label}" data-mn-manual data-of-wheel="${json({ items, index, loop: o.loop ?? false })}" ${o.a ?? ''}${css(o.style)}></div>`;

/** Two faces of the same picker; a `data-of-turn` button inside shows the other one. */
export const flip = (a: Html, b: Html): Html => `<div class="of-flip" data-of-flip><div>${a}</div><div hidden>${b}</div></div>`;
/** Dialog to type a date instead of looking for it. `name` ties it to a calendar. */
export const dateInput = (o: { title?: string; hint?: string; value?: string; head?: string; name?: string; w?: number } = {}): Html =>
  `<div class="mn-date-picker" data-mn-manual style="flex-shrink: 0; inline-size: ${o.w ?? 316}px"><div class="mn-date-picker-headline"><span>${o.title ?? tr('Elige un día', 'Select date')}</span><output${o.name ? ` data-of-heard="${o.name}"` : ''}>${o.head ?? tr('Escríbela', 'Enter dates')}</output>${ib(tr('Abrir el calendario', 'Open the calendar'), G.calendar, { a: 'data-of-turn' })}</div><div style="padding: 20px 24px 8px">${field(tr('Fecha', 'Date'), { value: o.value ?? '', ph: tr('dd/mm/aaaa', 'mm/dd/yyyy'), a: `inputmode="numeric"${o.name ? ` data-of-dates="${o.name}" data-of-heard="${o.name}"` : ''}` })}</div><div class="mn-date-picker-actions">${done(tr('Cancelar', 'Cancel'))}${done(tr('Aceptar', 'OK'))}</div></div>`;
/** Hour and minutes on two scroll fields. `name` ties them to the text that shows the time. */
export const timeWheels = (hour: number, minute: number, o: { h24?: boolean; name?: string; style?: string; bare?: boolean } = {}): Html => {
  const two = (n: number) => String(n).padStart(2, '0');
  const hours = Array.from({ length: o.h24 ? 24 : 12 }, (_, i) => two(o.h24 ? i : i + 1));
  const minutes = Array.from({ length: 60 }, (_, i) => two(i));
  const pm = hour >= 12;
  const period = o.h24 ? '' : `<div class="mn-time-picker-period" role="radiogroup" aria-label="AM / PM" data-of-radio>${['AM', 'PM'].map((t, i) => `<button type="button" role="radio" aria-checked="${(i === 1) === pm}">${t}</button>`).join('')}</div>`;
  return `<div class="mn-scroll-time-picker of-wheels"${o.name ? ` data-of-says="${o.name}"` : ''} data-of-wheels${css(o.style)}>${wheel(tr('Hora', 'Hour'), hours, o.h24 ? hour : (hour + 11) % 12, { loop: true })}<span class="mn-time-picker-sep" aria-hidden="true">:</span>${wheel(tr('Minutos', 'Minutes'), minutes, minute, { loop: true })}${o.bare ? '' : `<div class="mn-scroll-time-picker-controls">${period}${ib(tr('Escribir', 'Type'), G.keyboard, { s: 'xs', a: 'data-of-write' })}</div>`}</div>`;
};
/** Numbers from `a` to `b`. */
export const numbers = (a: number, b: number, step = 1, text: (n: number) => string = String): string[] => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => text(a + i * step));

export const card = (body: Html, o: { v?: 'elevated' | 'filled' | 'outlined'; tap?: boolean; style?: string; a?: string } = {}): Html =>
  `<div class="mn-card"${` data-mn-variant="${o.v ?? 'outlined'}"`}${o.tap ? ' data-mn-interactive tabindex="0" role="button"' : ''}${o.a ? ` ${o.a}` : ''}${css(o.style)}>${body}</div>`;
export interface FieldOptions {
  v?: 'filled' | 'outlined';
  value?: string;
  help?: string;
  error?: string;
  lead?: Html;
  end?: Html;
  prefix?: string;
  suffix?: string;
  area?: boolean;
  type?: string;
  count?: number;
  off?: boolean;
  ph?: string;
  style?: string;
  a?: string;
}
export const field = (label: string, o: FieldOptions = {}): Html => {
  const id = uid('field');
  const attrs = `id="${id}" class="mn-field-input" placeholder="${o.ph ?? ' '}"${o.count ? ` maxlength="${o.count}"` : ''}${o.off ? ' disabled' : ''}${o.error ? ' aria-invalid="true"' : ''}${o.a ? ` ${o.a}` : ''}`;
  const input = o.area ? `<textarea ${attrs}>${o.value ?? ''}</textarea>` : `<input ${attrs} type="${o.type ?? 'text'}"${o.value ? ` value="${o.value}"` : ''}>`;
  const foot = o.help || o.error || o.count
    ? `<div class="mn-field-supporting">${o.help ? `<span data-mn-helper-msg>${o.help}</span>` : ''}${o.error ? `<span data-mn-error-msg role="alert">${o.error}</span>` : ''}${o.count ? `<span data-mn-counter style="margin-inline-start: auto">${(o.value ?? '').length} / ${o.count}</span>` : ''}</div>`
    : '';
  return `<div class="mn-field"${o.v === 'filled' ? ' data-mn-variant="filled"' : ''}${o.error ? ' data-mn-error' : ''}${css(o.style)}><div class="mn-field-box">${o.lead ?? ''}${o.prefix ? `<span class="mn-field-prefix">${o.prefix}</span>` : ''}${input}<label class="mn-field-label" for="${id}">${label}</label>${o.suffix ? `<span class="mn-field-suffix">${o.suffix}</span>` : ''}${o.end ?? ''}</div>${foot}</div>`;
};

/** Something with a menu hanging from it. */
export const hang = (trigger: Html, panel: Html, style = ''): Html => `<span class="of-hang"${css(style)}>${trigger}${panel}</span>`;
/** Where a hanging menu goes. */
export const UNDER = 'position: absolute; z-index: 5; inset-block-start: calc(100% + 4px); inset-inline-start: 0';
export const UNDER_END = 'position: absolute; z-index: 5; inset-block-start: calc(100% + 4px); inset-inline-end: 0';
/** Field that opens a menu to pick one option, or several when `on` is a list. */
export const pickField = (label: string, options: readonly (string | MenuItem)[], on: number | readonly number[], o: FieldOptions & { open?: boolean; w?: number; name?: string; menuStyle?: string } = {}): Html => {
  const { open = false, w = 240, name = uid('pick'), menuStyle, style, ...rest } = o;
  const picked = typeof on === 'number' ? [on] : on;
  const items = options.map((item, i): MenuItem => ({ ...(typeof item === 'string' ? { t: item } : item), on: picked.includes(i), one: typeof on === 'number' }));
  return `<span class="of-hang of-pick" style="inline-size: ${w}px${style ? `; ${style}` : ''}">${field(label, { ...rest, value: picked.map((i) => items[i]!.t).join(', '), end: icon(G.chevronDown, 24), a: `readonly role="combobox" aria-haspopup="menu" aria-expanded="${open}" data-of-open="${name}" data-of-shows="${name}"`, style: 'inline-size: 100%' })}${menu(items, { w, panel: name, hidden: !open, style: menuStyle ?? UNDER })}</span>`;
};

/* ---------- devices ---------- */

const STATUS = `<div class="of-status" aria-hidden="true"><span>9:30</span><svg viewBox="0 0 46 16" width="46" height="16" fill="currentColor"><path d="M0 5.2a11.5 11.5 0 0 1 15 0L7.5 14Z"/><path d="M17 14V13L28 2v12Z"/><path d="M35 3h2V1.5h3V3h2v11h-7Z"/></svg></div>`;
const HOME = '<span class="of-home" aria-hidden="true"></span>';

export interface PhoneOptions {
  /** Edge of the device in view: its bottom, its top, neither, or both. */
  at?: 'bottom' | 'top' | 'mid' | 'full';
  w?: number;
  /** App bar or tabs over the content. */
  top?: Html;
  /** Navigation bar, docked toolbar or sheet under it. */
  dock?: Html;
  /** Sits over the end corner (`end`), the bottom centre (`center`) or the start corner. */
  float?: Html;
  place?: 'end' | 'center' | 'start' | 'side';
  /** Covers the whole screen. */
  over?: Html;
  pad?: string;
  gap?: number;
  /** Navigation rail or drawer beside the content. */
  side?: Html;
  home?: boolean;
  status?: boolean;
  /** Pushes the device sideways so one of its edges leaves the picture, in px. */
  shift?: number;
  scroll?: boolean;
  bg?: string;
  a?: string;
  align?: string;
  /** Vertical place of the content (`justify-content`). */
  just?: string;
  tablet?: boolean;
  h?: number;
}
export const phone = (body: Html, o: PhoneOptions = {}): Html => {
  const at = o.at ?? 'bottom';
  const showsTop = at === 'top' || at === 'full';
  const showsBottom = at === 'bottom' || at === 'full';
  return `<div class="of-device${o.tablet ? ' of-tablet' : (o.w ?? 360) >= 500 ? ' of-broad' : ''}" data-at="${at}" ${o.a ?? ''} style="--of-w: ${o.w ?? 360}px${o.shift ? `; --of-shift: ${o.shift}px` : ''}${o.h ? `; --of-dh: ${o.h}px` : ''}${o.bg ? `; background: ${o.bg}` : ''}">
    ${o.side ? `<div class="of-side">${o.side}</div>` : ''}
    <div class="of-main">
      ${showsTop && o.status !== false ? STATUS : ''}${o.top ?? ''}
      <div class="of-screen"${o.scroll ? ' data-of-scroller tabindex="0"' : ''} style="padding: ${o.pad ?? '16px'}; gap: ${o.gap ?? 12}px${o.align ? `; align-items: ${o.align}` : ''}${o.just ? `; justify-content: ${o.just}` : ''}">${body}</div>
      ${o.float ? `<div class="of-float" data-place="${o.place ?? 'end'}">${o.float}</div>` : ''}
      ${o.dock ?? ''}${showsBottom && o.home !== false ? HOME : ''}
    </div>
    ${o.over ?? ''}
  </div>`;
};
export const tablet = (body: Html, o: PhoneOptions = {}): Html => phone(body, { w: 760, tablet: true, ...o });
/** Loose surface: a cropped corner of a page or a card without a device. */
export const panel = (body: Html, o: { w?: number | string; pad?: string; gap?: number; r?: number | string; style?: string; bg?: string } = {}): Html =>
  `<div class="of-panel" style="inline-size: ${unit(o.w ?? 340)}; padding: ${o.pad ?? '20px'}; gap: ${o.gap ?? 12}px; border-radius: ${unit(o.r ?? 24)}${o.bg ? `; background: ${o.bg}` : ''}${o.style ? `; ${o.style}` : ''}">${body}</div>`;
/** Things side by side on the bare stage. */
export const free = (items: readonly Html[], gap = 24, style = ''): Html => `<div class="of-free" style="gap: ${gap}px${style ? `; ${style}` : ''}">${items.join('')}</div>`;

/* ---------- covers ---------- */

const BLOBS = {
  actions: ['#55f5fe', '<path fill="#4b5cfb" d="M42 500C28 350 48 170 150 169c72-1 64 93 118 111l292 220Z"/><path fill="#4b5cfb" d="M320 0c0 60 60 100 160 100s130-50 130-100h288c-34 140-30 360 6 500H330Z"/><path fill="#55f5fe" d="M262 500c24-60 80-100 150-100 70 0 120 50 128 100ZM610 0h146c6 100 8 230-14 300Z"/><circle fill="#ff6a00" cx="720" cy="522" r="56"/>'],
  communication: ['#ff72ff', '<path fill="#ffb320" d="M116 0c60 60 130 60 190 100l440 200c60-46 140-62 254-66V0ZM350 500c70-60 70-140 180-160 100-20 110 100 162 160Z"/><path fill="#b65cf5" d="M752 0c0 34 10 50 30 66 14 12 16 58 26 58s10-36 26-30 14 34 28 28 4-48 24-46 26 30 38 20-10-40 12-46 30 28 46 14-8-34-2-64Z"/>'],
  containment: ['#88f8ff', '<path fill="#99c8ff" d="M0 0c20 82 110 98 113 180C114 252 40 250 0 276Zm0 420c50 0 90 36 95 80H0Z"/><path fill="#ff8d1b" d="M820 500c-30-34-18-80-50-110-36-34-60-60-60-124 0-60 92-70 110-120-10-64 16-112 78-112 60 0 70 56 58 98-6 38 30 56 44 62v172c-40 6-44 46-58 88-10 34-24 46-40 46Z"/>'],
  navigation: ['#5e48e5', '<path fill="#343300" d="M700 0h165c-10 196-66 330-176 400-90 46-150 40-214 100H268c60-100 170-172 252-250C610 166 690 120 700 0ZM0 255c30-30 74-20 82 35 8 68-6 146 4 210H0Zm408-165c24-46 36-82 66-82 44 0 66 50 78 82Z"/>'],
  selection: ['#c45cf7', '<path fill="#5e48e5" d="M110 0c22 60-78 66-70 104 12 36 78-34 118-14 34 20-4 78 4 104 8 18 32 14 40-6 14-40 28-60 70-64l276-26C550 46 500 30 490 0Z"/><path fill="#99ccff" d="M700 360c110-40 210-46 300-104v244H680Z"/>'],
  search: ['#c45cf7', '<path fill="#99ccff" d="M0 0h90c20 220 40 330 180 440l60 60H0Z"/><path fill="#ff8d1b" d="M84 0h356c30 34 60 40 80 90v360H270C130 360 90 200 84 0Z"/>'],
  lilac: ['#e2e0f9', ''],
  pink: ['#ffd7f5', ''],
  pale: ['#f3edf7', ''],
  violet: ['#c9b6fb', ''],
  plum: ['#6b3b63', ''],
} as const;
export type Backdrop = keyof typeof BLOBS;
/** Cover of a component page: organic shapes with a working screen in front. */
export const cover = (backdrop: Backdrop, scene: Html): Html => {
  const [bg, shapes] = BLOBS[backdrop];
  return `<div class="of-cover" data-of data-of-cover style="background: ${bg}">${shapes ? `<svg class="of-blobs" viewBox="0 0 1000 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${shapes}</svg>` : ''}${scene}</div>`;
};
/** Inline colours of a container role, for the pink and lilac buttons of the pictures. */
export const tone = (role: 'primary' | 'secondary' | 'tertiary' | 'error', solid = false): string =>
  solid ? `background-color: var(--mn-color-${role}); color: var(--mn-color-on-${role})` : `background-color: var(--mn-color-${role}-container); color: var(--mn-color-on-${role}-container)`;
/** Small label with a tinted background. */
export const tag = (text: string, role: 'primary' | 'secondary' | 'tertiary' | 'error' = 'tertiary', glyph = ''): Html =>
  `<span class="mn-label-medium of-tag" style="${tone(role)}">${glyph ? icon(glyph, 16) : ''}${text}</span>`;
/** Devices one behind the other, from the front one to the last. */
export const stack = (items: readonly Html[], over = 70): Html =>
  `<div class="of-duo" style="--of-small: 0.7">${items.map((item, i) => `<div style="position: relative; z-index: ${items.length - i}; display: flex; justify-content: center; flex-shrink: 0; inline-size: 358px; block-size: calc(100% - ${i * 18}px)${i ? `; margin-inline-start: -${over}px` : ''}">${item}</div>`).join('')}</div>`;
/** Two devices next to each other: before and after, or two sizes. */
export const duo = (a: Html, b: Html, gap = 16): Html => `<div class="of-duo" style="gap: ${gap}px">${a}${b}</div>`;
