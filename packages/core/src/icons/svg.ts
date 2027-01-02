import { dataAttr } from '../prefix.ts';

const SVG_NS = 'http://www.w3.org/2000/svg';

export const ICON_PREV = 'M15.4 7.4 14 6l-6 6 6 6 1.4-1.4-4.6-4.6Z';
export const ICON_NEXT = 'M10 6 8.6 7.4l4.6 4.6-4.6 4.6L10 18l6-6Z';
export const ICON_DOWN = 'M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6Z';
/** The arrow of a field that opens a list. */
export const ICON_DROP = 'm7 10 5 5 5-5Z';
export const ICON_CHECK = 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4Z';
export const ICON_CLOSE = 'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4l5.6 5.6L5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6Z';
export const ICON_ADD = 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6Z';
export const ICON_REMOVE = 'M19 13H5v-2h14Z';
export const ICON_CALENDAR = 'M5 22a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1V2h2v2h8V2h2v2h1a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5Zm0-2h14V10H5v10Z';
export const ICON_SORT = 'M4 12l1.4 1.4L11 7.8V20h2V7.8l5.6 5.6L20 12l-8-8Z';
export const ICON_COLUMNS = 'M10 18h5V5h-5v13Zm-6 0h5V5H4v13ZM16 5v13h5V5h-5Z';
export const ICON_MORE = 'M6 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm6 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z';
export const ICON_SEARCH =
  'M15.5 14h-.8l-.3-.3A6.5 6.5 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.6 0 3.1-.6 4.2-1.6l.3.3v.8l5 5 1.5-1.5Zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Z';

/** Decorative 24x24 `<svg>` from a path (internal; `createIconElement` is the public API). */
export function svgIcon(d: string, flipRtl = false): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  if (flipRtl) svg.setAttribute(dataAttr('flip-rtl'), '');
  const path = document.createElementNS(SVG_NS, 'path');
  path.setAttribute('d', d);
  svg.appendChild(path);
  return svg;
}
