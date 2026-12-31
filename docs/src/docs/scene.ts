/**
 * Building blocks shared by the showcase scenes: numbered specimens, app cards and the
 * rows people read inside them. Texts are emitted tight (`>text<`) so the English
 * overlay can replace them.
 */

import { icon, ICONS } from '../icons.ts';
import type { BoardOptions } from './board.ts';
import { mediaImg, type MediaKey } from './media.ts';
import type { ShowcaseLegendItem } from './types.ts';

/** Contour of a closed glyph: the unselected face of a toggle. */
export function outlineGlyph(path: string, size = 20): string {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" style="fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0"><path d="${path}"/></svg>`;
}

/** Both faces of a toggle glyph; the pressed state shows one (`[data-mn-when="on"]` / `[data-mn-when="off"]`). */
export function toggleGlyph(path: string, size = 20, onPath = path): string {
  const off = onPath === path ? outlineGlyph(path, size) : icon(path, size);
  return off.replace('<svg', '<svg data-mn-when="off"') + icon(onPath, size).replace('<svg', '<svg data-mn-when="on"');
}

/** Loose number of a legend, for a part of the scene itself. */
export const marker = (n?: number): string => (n ? `<span class="doc-marker" data-doc-marker="${n}" aria-hidden="true">${n}</span>` : '');

/**
 * Name of a specimen, written right under it: `showcaseCard()` puts here the text of legend item
 * `n`. When the legend also explains loose parts of the scene, it stays outside and this is its number.
 */
export const caption = (n: number, note = ''): string =>
  `<span class="doc-cap"><span class="doc-cap-name">${marker(n)}${note}</span><i data-doc-cap="${n}" hidden></i></span>`;

/** Puts each legend item under its specimen. Gives back the legend that is still needed outside. */
export function captionSpecimens(preview: string, legend: readonly ShowcaseLegendItem[] = []): { readonly preview: string; readonly legend: readonly ShowcaseLegendItem[] } {
  const slot = (n: number): string => `<i data-doc-cap="${n}" hidden></i>`;
  const bare = (html: string): string => html.replace(/<i data-doc-cap="\d+" hidden><\/i>/g, '');
  if (!legend.length || !legend.every((item) => preview.includes(slot(item.num)))) return { preview: bare(preview), legend };
  const named = legend.reduce((html, { num, label, detail }) => {
    const text = legendDetail(detail);
    return html
      .replaceAll(`<span class="doc-cap-name">${marker(num)}`, `<span class="doc-cap-name"><strong>${escapeText(label)}</strong>`)
      .replaceAll(slot(num), text ? `<span class="doc-cap-detail">${escapeText(text)}</span>` : '');
  }, preview);
  return { preview: bare(named), legend: [] };
}

/** Legends are written as «name · what it is for»: on a line of its own the dot is not needed. */
export const legendDetail = (detail = ''): string => detail.replace(/^\s*·\s*/, '');

const escapeText = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Specimen with its name under it; `note` adds a short measure beside the name. */
export function marked(n: number, specimen: string, note = ''): string {
  return `
    <div class="doc-labeled-item">
      <div class="doc-specimen">${specimen}</div>
      ${caption(n, note)}
    </div>`;
}

/** Measure printed beside a marker. */
export const px = (n: number | string): string => `<span class="mn-label-small mn-text-muted">${n} px</span>`;

/** Slot of a fixed width that still shrinks on phones. */
export const slot = (width: number, specimen: string): string => `<div style="inline-size: ${width}px; max-inline-size: 100%">${specimen}</div>`;

/** Named specimen that fills its cell, `width` px at least: fields, lists, bars. */
export const filling = (n: number, specimen: string, width = 236, note = ''): string => `
    <div class="doc-labeled-item" data-fill style="--doc-fill: ${width}px">
      <div class="doc-specimen">${specimen}</div>
      ${caption(n, note)}
    </div>`;

/** Row of named specimens, laid on full lines by `board.ts`. `still` ones are pictures: only their names are read out. */
export function markedRow(items: readonly string[], gap = '24px 36px', align = 'flex-end', opts: BoardOptions & { attrs?: string; style?: string; still?: boolean } = {}): string {
  const cells = opts.still ? items.join('').replaceAll('<div class="doc-specimen">', '<div class="doc-specimen" aria-hidden="true" style="pointer-events: none">') : items.join('');
  const plan = `${opts.cols ? ` data-cols="${opts.cols}"` : ''}${opts.rows ? ` data-rows="${opts.rows.join(' ')}"` : ''}`;
  return `<div class="doc-labeled-grid"${plan}${opts.attrs ? ` ${opts.attrs}` : ''} style="--doc-align: ${align.replace('flex-', '')}; gap: ${gap}${opts.style ? `; ${opts.style}` : ''}">${cells}</div>`;
}

/** Specimens stacked on a common axis, each with its name at the start: sizes, colours, bars. */
export function sizeLadder(specimens: readonly string[], opts: { notes?: readonly string[]; attrs?: string } = {}): string {
  return `<div class="doc-size-ladder"${opts.attrs ? ` ${opts.attrs}` : ''}>${specimens
    .map((specimen, i) => `<div>${caption(i + 1, opts.notes?.[i])}${specimen}</div>`)
    .join('')}</div>`;
}

/** What you touch and what it becomes, with an arrow on the seam between both. */
export const fromTo = (from: string, to: string): string =>
  markedRow([marked(1, from).replace(/<\/div>\s*$/, `<span class="doc-next" aria-hidden="true">${icon(ICONS.arrowForward, 18)}</span></div>`), marked(2, to)], '24px 28px', 'center');

/** Number of a part in a drawing, and the dot on what it points to. */
export const svgCallout = (x: number, y: number, n: number): string =>
  `<circle cx="${x}" cy="${y}" r="12" fill="var(--mn-color-on-surface)"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="var(--mn-color-surface)" font-family="var(--mn-font-plain)" font-size="11.5" font-weight="700">${n}</text>`;
export const svgAnchorDot = (x: number, y: number): string =>
  `<circle cx="${x}" cy="${y}" r="3.4" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.5"/>`;

/** White app card that frames a small, believable piece of UI. */
export function appCard(body: string, opts: { width?: number; height?: number; padding?: string; gap?: number } = {}): string {
  return `
    <div class="doc-mini-app" style="max-inline-size: ${opts.width ?? 312}px; ${opts.height ? `min-block-size: ${opts.height}px; ` : ''}border-radius: 18px; background: var(--doc-demo-card)">
      <div class="mn-stack" style="flex: 1 1 auto; gap: ${opts.gap ?? 12}px; padding: ${opts.padding ?? '16px'}">${body}</div>
    </div>`;
}

/** Photo cropped to a fixed height. */
export function photoBlock(photo: MediaKey, height: number, opts: { radius?: number; eager?: boolean; alt?: string } = {}): string {
  return `<div class="doc-mini-media" style="aspect-ratio: auto; block-size: ${height}px; border-radius: ${opts.radius ?? 16}px; flex-shrink: 0">${mediaImg(photo, opts.alt ?? '', { eager: opts.eager })}</div>`;
}

/** Labelled choice under a demo; `attr` carries the value of each option. */
export function optionGroup(label: string, attr: string, options: readonly (readonly [value: string, label: string])[], active = 0): string {
  return `
    <div class="mn-row mn-gap-2" style="align-items: center; flex-wrap: wrap; min-inline-size: 0">
      <span class="mn-label-medium">${label}</span>
      <div class="mn-button-group" data-mn-variant="connected" data-mn-selection-required data-mn-size="xs" role="group" aria-label="${label}">${options
        .map(([value, text], i) => `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" ${attr}="${value}" aria-pressed="${i === active}">${text}</button>`)
        .join('')}</div>
    </div>`;
}

/** Label on one side, amount on the other. */
export function amountRow(label: string, amount: string, total = false): string {
  return total
    ? `<div class="mn-row mn-justify-between" style="align-items: baseline; padding-block-start: 10px; border-block-start: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 60%, transparent)"><span class="mn-label-large">${label}</span><strong class="mn-title-medium mn-emphasized" style="font-variant-numeric: tabular-nums">${amount}</strong></div>`
    : `<div class="mn-row mn-justify-between mn-body-small mn-text-muted" style="font-variant-numeric: tabular-nums"><span>${label}</span><span>${amount}</span></div>`;
}

/** Photo, two lines of text and an optional trailing control. */
export function mediaRow(photo: MediaKey, title: string, meta: string, end = '', opts: { size?: number; round?: boolean; eager?: boolean } = {}): string {
  const size = opts.size ?? 44;
  return `
    <div class="mn-row" style="align-items: center; gap: 12px; flex-wrap: nowrap; min-inline-size: 0">
      <span class="doc-mini-media" style="inline-size: ${size}px; block-size: ${size}px; aspect-ratio: 1; border-radius: ${opts.round ? '50%' : '12px'}; flex-shrink: 0">${mediaImg(photo, '', { eager: opts.eager })}</span>
      <span class="mn-stack" style="gap: 1px; min-inline-size: 0; flex: 1 1 auto"><span class="mn-title-small mn-emphasized mn-truncate">${title}</span><span class="mn-body-small mn-text-muted mn-truncate">${meta}</span></span>
      ${end}
    </div>`;
}

export interface IconBtnOptions {
  variant?: 'standard' | 'filled' | 'tonal' | 'outlined' | 'error';
  size?: 'xs' | 's' | 'm' | 'l' | 'xl';
  width?: 'narrow' | 'wide';
  square?: boolean;
  /** Extra attributes, e.g. `aria-pressed="true"` or an `id`. */
  attrs?: string;
  /** Replaces the default glyph, e.g. with `toggleGlyph()`. */
  glyph?: string;
}

/** Icon button whose glyph follows the official scale (20 / 24 / 24 / 32 / 40 px). */
export function iconBtn(label: string, path: string, opts: IconBtnOptions = {}): string {
  const size = opts.size ?? 's';
  const px = { xs: 20, s: 24, m: 24, l: 32, xl: 40 }[size];
  const extra = [
    opts.width ? `data-mn-width="${opts.width}"` : '',
    opts.square ? 'data-mn-shape="square"' : '',
    opts.attrs ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return `<button type="button" class="mn-button mn-icon-button" data-mn-variant="${opts.variant ?? 'standard'}" data-mn-size="${size}"${extra ? ` ${extra}` : ''} aria-label="${label}">${opts.glyph ?? icon(path, px)}</button>`;
}

/** Icon in a soft tile, two lines of text and an optional trailing control. */
export function glyphRow(path: string, title: string, meta: string, end = '', opts: { size?: number; tone?: 'primary' | 'secondary' | 'tertiary'; round?: boolean } = {}): string {
  const size = opts.size ?? 40;
  const tone = opts.tone ?? 'secondary';
  return `
    <div class="mn-row" style="align-items: center; gap: 12px; flex-wrap: nowrap; min-inline-size: 0">
      <span aria-hidden="true" style="inline-size: ${size}px; block-size: ${size}px; border-radius: ${opts.round ? '50%' : '12px'}; flex-shrink: 0; display: grid; place-items: center; background: var(--mn-color-${tone}-container); color: var(--mn-color-on-${tone}-container)">${icon(path, Math.round(size / 2))}</span>
      <span class="mn-stack" style="gap: 1px; min-inline-size: 0; flex: 1 1 auto"><span class="mn-title-small mn-emphasized mn-truncate">${title}</span><span class="mn-body-small mn-text-muted mn-truncate">${meta}</span></span>
      ${end}
    </div>`;
}

/** Snackbar resting at the bottom of a scene (still picture). */
export function snackAt(text: string, action = ''): string {
  return `
    <div style="position: absolute; inset: auto 12px 12px">
      <div class="mn-snackbar" data-mn-open role="presentation" style="position: static; inset: auto; margin: 0; translate: 0 0; opacity: 1; scale: 1; inline-size: 100%; min-inline-size: 0; max-inline-size: none"><span style="flex: 1 1 0">${text}</span>${action ? `<span class="mn-snackbar-action">${action}</span>` : ''}</div>
    </div>`;
}

const PLACES = {
  end: 'inset-block-end: 14px; inset-inline-end: 14px',
  center: 'inset-block-end: 16px; inset-inline: 0; display: grid; justify-content: center',
  side: 'inset-block: 0; inset-inline-end: 24px; display: grid; align-content: center',
} as const;

/** App screen cut by its own frame: `floating` sits over the end corner (or the bottom centre, or the side), `dock` closes it and `overlay` covers it whole. */
export function appScreen(body: string, opts: { width?: number; height?: number; padding?: string; gap?: number; floating?: string; place?: keyof typeof PLACES; dock?: string; overlay?: string; scroll?: boolean } = {}): string {
  // In dark the card has the tone of the bars, so a screen with a dock sits one step below them.
  const paper = opts.dock ? 'light-dark(var(--doc-demo-card), var(--mn-color-surface))' : 'var(--doc-demo-card)';
  return `
    <div class="doc-mini-app" style="position: relative; max-inline-size: ${opts.width ?? 272}px; ${opts.height ? `block-size: ${opts.height}px; ` : ''}border-radius: 22px; background: ${paper}">
      <div${opts.scroll ? ' class="doc-app-scroll"' : ''} style="position: relative; flex: 1 1 auto; min-block-size: 0${opts.scroll ? '' : '; overflow: hidden'}">
        <div class="mn-stack" style="gap: ${opts.gap ?? 12}px; padding: ${opts.padding ?? '16px'}">${body}</div>
        ${opts.floating ? `<div style="position: absolute; ${PLACES[opts.place ?? 'end']}">${opts.floating}</div>` : ''}
      </div>
      ${opts.dock ?? ''}
      ${opts.overlay ?? ''}
    </div>`;
}

/** Bottom navigation that closes an app screen (still picture). */
export function navDock(items: readonly (readonly [path: string, label: string])[], active = 0): string {
  return `<div class="mn-nav-bar" aria-hidden="true" style="inline-size: 100%; flex-shrink: 0; pointer-events: none">${items
    .map(([path, label], i) => `<span class="mn-nav-item"${i === active ? ' aria-current="page"' : ''}><span class="mn-nav-item-pill">${icon(path, 24)}</span><span>${label}</span></span>`)
    .join('')}</div>`;
}

const HANDLE = (width: number) =>
  `<div style="position: relative; z-index: 3; pointer-events: none; flex-shrink: 0; inline-size: ${width}px; block-size: 4px; border-radius: 999px; background: color-mix(in srgb, var(--mn-color-on-surface) 74%, transparent); margin: 12px auto 10px"></div>`;

/** Clock and signals, for a phone whose top edge is in view. */
const STATUS_BAR = `
        <div aria-hidden="true" style="display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; padding: 12px 20px 6px; font-size: 0.75rem; line-height: 1; font-weight: 600">
          <span>9:41</span>
          <span style="display: inline-flex; align-items: center; gap: 5px">
            <svg viewBox="0 0 16 12" width="14" height="11" fill="currentColor"><path d="M8 9.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm-3.6-2a5.2 5.2 0 0 1 7.2 0l-1.1 1.1a3.6 3.6 0 0 0-5 0L4.4 7.6ZM1.6 4.8a9 9 0 0 1 12.8 0l-1.1 1.1a7.4 7.4 0 0 0-10.6 0L1.6 4.8Z"/></svg>
            <svg viewBox="0 0 12 12" width="11" height="11" fill="currentColor"><path d="M1 11h10V1L1 11Z"/></svg>
            <svg viewBox="0 0 10 14" width="9" height="12" fill="currentColor"><path d="M3 0h4v1.5h1.5A1.5 1.5 0 0 1 10 3v9.5A1.5 1.5 0 0 1 8.5 14h-7A1.5 1.5 0 0 1 0 12.5V3a1.5 1.5 0 0 1 1.5-1.5H3V0Z"/></svg>
          </span>
        </div>`;

/**
 * Phone that hangs from the top edge of the hero artwork, or `rise`s from the bottom one with its
 * status bar in view. `height` is how much of it shows, so every phone ends at the same place
 * whatever it holds. `overlay` covers the screen whole, under the home bar. `live` lets people use it.
 */
export function heroPhone(screen: string, opts: { width?: number; height?: number; padding?: string; floating?: string; dock?: string; overlay?: string; live?: boolean; rise?: boolean; attrs?: string } = {}): string {
  const edge = opts.rise ? { bleed: 'bottom', radius: '34px 34px 0 0', open: 'border-block-end' } : { bleed: 'top', radius: '0 0 34px 34px', open: 'border-block-start' };
  return `
    <div ${opts.attrs ?? ''}${opts.live ? '' : ' aria-hidden="true"'} data-doc-hero-bleed="${edge.bleed}" style="inline-size: min(100%, ${opts.width ?? 328}px); text-align: start${opts.live ? '' : '; pointer-events: none'}">
      <div style="position: relative; display: flex; flex-direction: column; block-size: ${opts.height ?? 416}px; border-radius: ${edge.radius}; border: 5px solid color-mix(in srgb, var(--mn-color-on-surface) 24%, var(--mn-color-surface)); ${edge.open}: 0; background: var(--mn-color-surface); color: var(--mn-color-on-surface); box-shadow: var(--mn-elevation-3); overflow: hidden">${opts.rise ? STATUS_BAR : ''}
        <div style="position: relative; flex: 1 1 auto; min-block-size: 0">
          <div style="block-size: 100%; box-sizing: border-box; overflow: hidden; padding: ${opts.padding ?? '26px 18px 0'}">${screen}</div>
          ${opts.floating ? `<div style="position: absolute; inset-block-end: 6px; inset-inline-end: 16px">${opts.floating}</div>` : ''}
        </div>
        ${opts.dock ?? ''}
        ${opts.overlay ?? ''}
        ${opts.rise ? '' : HANDLE(96)}
      </div>
    </div>`;
}

/** Smaller phone for the key figure, cropped by the top edge of its stage. */
export function figurePhone(screen: string, opts: { floating?: string; padding?: string; width?: number } = {}): string {
  return `
    <div aria-hidden="true" data-doc-intro-bleed="all" style="inline-size: 100%; padding: 0 22px 20px; box-sizing: border-box; overflow: hidden; background: transparent; pointer-events: none">
      <div style="display: flex; flex-direction: column; inline-size: min(100%, ${opts.width ?? 268}px); margin-inline: auto; margin-block-start: -1px; border-radius: 0 0 26px 26px; border: 4px solid color-mix(in srgb, var(--mn-color-on-surface) 26%, var(--mn-color-surface)); border-block-start: 0; background: var(--mn-color-surface); color: var(--mn-color-on-surface); overflow: hidden">
        <div style="position: relative; display: flex; flex-direction: column; gap: 12px; padding: ${opts.padding ?? '20px 14px 30px'}">
          ${screen}
          ${opts.floating ? `<div style="position: absolute; inset-block-end: 2px; inset-inline-end: 12px">${opts.floating}</div>` : ''}
        </div>
        ${HANDLE(76)}
      </div>
    </div>`;
}
