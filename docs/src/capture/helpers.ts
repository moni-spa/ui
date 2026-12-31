/** Tiny authoring helpers for bare specimens (no docs/workbench chrome). */

import { ICONS, icon } from '../icons.ts';

export { ICONS, icon };

export function ico(name: keyof typeof ICONS, size = 20): string {
  return icon(ICONS[name], size);
}

/** Minimal square/16:9-friendly gradient placeholder used by media specimens (carousel, cards). */
export function gradientDataUri(label: string, c1: string, c2: string, w = 640, h = 420): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w * 0.78}" cy="${w * 0.24}" r="${h * 0.24}" fill="rgba(255,255,255,0.18)"/><circle cx="${w * 0.22}" cy="${h * 0.74}" r="${h * 0.3}" fill="rgba(0,0,0,0.14)"/><text x="${w / 2}" y="${h / 2}" text-anchor="middle" dominant-baseline="middle" fill="rgba(255,255,255,0.9)" font-family="system-ui,sans-serif" font-size="34" font-weight="600">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function q<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`[capture] Missing element: ${selector}`);
  return el;
}

export function qa<T extends Element = HTMLElement>(root: ParentNode, selector: string): T[] {
  return Array.from(root.querySelectorAll<T>(selector));
}
