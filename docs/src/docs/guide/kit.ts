/**
 * Pieces of the pages of “Get started” and “Develop”. They say the same as the ones in `templates.ts` and keep its
 * classes, which the text version of the docs reads, and they add the pictures, the shapes and the colors.
 */
import { icon, ICONS } from '../../icons.ts';
import { STACKS } from '../home/stacks.ts';
import { t } from '../i18n.ts';
import * as shared from '../templates.ts';
import type { ApiRow, CodeVariantTab, PagerLink, PropertyExample } from '../types.ts';
import { GUIDE_FONT, hasScene, sceneOf } from './scenes.ts';
import { GUIDE_STYLES } from './styles.ts';

export { dataTable, docSection, escapeHtml, formatCodeForPrefix, richText, routeHref, showCode, withCode } from '../templates.ts';

const { codeBlock: plainCode, escapeHtml, richText, routeHref, showcaseCard: plainShowcase } = shared;

/** One of the 35 shapes, with a glyph inside or not. */
const figure = (name: string, glyph = '', size = 24): string =>
  `<span class="mn-shape guide-figure" data-mn-shape="${name}" aria-hidden="true">${glyph ? icon(glyph, size) : ''}</span>`;
/** The shapes that are read well when they are small, in the order that they are used. */
const SHAPES = ['cookie-9', 'clover-4', 'sunny', 'cookie-4', 'pentagon', 'flower', 'cookie-7', 'gem', 'soft-burst', 'cookie-12'] as const;
const shapeAt = (i: number): string => SHAPES[i % SHAPES.length]!;

/** In twelve columns, how many card `i` of `count` takes: thirds, and halves where a row would be left with holes. */
const spanOf = (count: number, i: number): string => {
  if (count === 1) return '--span: 12';
  const halves = [0, 4, 2][count % 3]!;
  return `--span: ${i < 2 && halves ? 6 : i >= count - (halves - 2) && halves > 2 ? 6 : 4}`;
};

/* ---------- cover ---------- */

/** The cover of a page: what it is about on one side, and its picture on the other. */
export const docHero = (route: string, title: string, description: string, actions = ''): string => `
  <header class="doc-m3-hero guide-cover" data-doc-hero>
    <link rel="stylesheet" href="${GUIDE_FONT}">
    <style>${GUIDE_STYLES}</style>
    <div class="doc-m3-hero-copy">
      <h1 class="doc-m3-hero-title"${title.length > 20 ? ' data-long' : ''}>${escapeHtml(title)}</h1>
      <p class="doc-m3-hero-desc">${escapeHtml(description)}</p>
      ${actions ? `<div class="guide-cover-actions">${actions.replaceAll('class="mn-button"', 'class="mn-button" data-mn-size="m"')}</div>` : ''}
    </div>
    <div class="doc-m3-hero-art">${sceneOf(route)}</div>
  </header>`;

/* ---------- texts ---------- */

/** Sentences that can be read in any order, each one with its shape. */
export const docList = (items: readonly string[]): string =>
  `<ul class="doc-bullet-list">${items.map((item, i) => `<li>${figure(shapeAt(i))}<span>${richText(item)}</span></li>`).join('')}</ul>`;

/** The same, when each one is about a figure or a name that says it all. */
export const docFacts = (items: readonly (readonly [figure: string, text: string])[]): string =>
  `<ul class="guide-facts">${items.map(([value, text], i) => `<li style="${spanOf(items.length, i)}"><b class="guide-big" aria-hidden="true">${escapeHtml(value)}</b><span>${richText(text)}</span></li>`).join('')}</ul>`;

/** The same, when one of them has to be chosen: each one with its glyph. */
export const docChoices = (items: readonly (readonly [glyph: string, text: string])[]): string =>
  `<ul class="guide-choices">${items.map(([glyph, text], i) => `<li style="${spanOf(items.length, i)}">${figure(shapeAt(i + 1), glyph, 28)}<span>${richText(text)}</span></li>`).join('')}</ul>`;

/** Something to keep in mind, set apart from the text. */
export const docNote = (text: string, variant: 'info' | 'warning' = 'info'): string =>
  `<div class="mn-callout" data-mn-variant="${variant}">${figure(variant === 'warning' ? 'soft-burst' : 'cookie-9', variant === 'warning' ? ICONS.warning : ICONS.sparkles, 20)}<p class="mn-m-0">${richText(text)}</p></div>`;

/** What people ask, each with its answer folded under it. */
export const docQuestions = (items: Parameters<typeof shared.docQuestions>[0]): string => shared.docQuestions(items).replace('mn-stack mn-gap-2', 'guide-questions');

/* ---------- cards ---------- */

/** What there is to know, one tile for each thing. */
export const docCards = (items: Parameters<typeof shared.docCards>[0]): string => `
  <div class="guide-tiles">
    ${items
      .map(
        ([glyph, title, text], i) => `
          <article class="guide-tile" style="${spanOf(items.length, i)}">
            ${figure(shapeAt(i), glyph, 28)}
            <h3>${escapeHtml(title)}</h3>
            <p>${richText(text)}</p>
          </article>`,
      )
      .join('')}
  </div>`;

/** Pages to go to, each one with its picture, or with the one of `scene` when it is not a page of the docs. */
export const hubCardGrid = (items: readonly (shared.HubCardItem & { scene?: string })[]): string => `
  <div class="guide-tiles">
    ${items
      .map((item, i) => {
        const art = item.scene ?? item.route ?? '';
        return `
          <a href="${item.href ? `${escapeHtml(item.href)}" target="_blank" rel="noopener` : routeHref(item.route ?? '')}" class="doc-hub-card guide-card" style="${spanOf(items.length, i)}">
            ${hasScene(art) ? `<span class="guide-card-art">${sceneOf(art)}</span>` : figure(shapeAt(i), item.icon ?? ICONS.arrowForward, 28)}
            <strong>${escapeHtml(item.title)}</strong>
            <p>${escapeHtml(item.description)}</p>
          </a>`;
      })
      .join('')}
  </div>`;

/* ---------- names and what they do ---------- */

/** `tiles` puts them in cards instead of rows. */
export function propList(rows: readonly ApiRow[], prefix: string, look?: 'tiles'): string {
  const html = shared.propList(rows, prefix);
  return look ? inTiles(html) : html;
}
/** A list of names in cards instead of rows. */
export function inTiles(list: string): string {
  const count = list.split('<dt>').length - 1;
  let i = 0;
  return list.replace('class="doc-props"', 'class="doc-props" data-look="tiles"').replace(/<div>(?=\s*<dt>)/g, () => `<div style="${spanOf(count, i++)}">`);
}

/** Weights, one bar for each. `[name, what it is, KB, text of the weight, mark]` */
export const weightBars = (rows: readonly (readonly [name: string, about: string, weight: number, text: string, mark?: string])[], headers: readonly [string, string, string]): string => {
  const most = Math.max(...rows.map((row) => row[2]));
  return `
    <div class="mn-table-container">
      <table class="mn-table doc-table guide-weights">
        <thead><tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join('')}</tr></thead>
        <tbody>
          ${rows
            .map(
              ([name, about, weight, text, mark]) =>
                `<tr style="--part: ${(weight / most).toFixed(3)}"><td>${name}</td><td>${escapeHtml(about)}${mark ? ` <span class="doc-pill-tag mn-label-small">${escapeHtml(mark)}</span>` : ''}</td><td>${text}</td></tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>`;
};

/* ---------- code ---------- */

const logoOf = (label: string): string => {
  const stack = STACKS.find((one) => one.label === label || (one.id === 'tags' && /^(Etiquetas|Tags)$/.test(label)));
  if (stack) return `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="${stack.logo}"/></svg>`;
  const glyph = { CDN: ICONS.link, npm: ICONS.terminal, Terminal: ICONS.terminal, JavaScript: ICONS.code, CSS: ICONS.palette, TypeScript: ICONS.code }[label];
  return glyph ? icon(glyph, 18) : '';
};

/** A snippet. With `label`, the button to copy says so only to whoever cannot see its icon. */
export const codeBlock = plainCode;

/** The same in several ways, each one in its tab. */
export function codeTabsCard(tabs: readonly CodeVariantTab[], prefix: string): string {
  const logos = tabs.map((tab) => logoOf(tab.label));
  const withLogos = tabs.length > 1 && logos.every(Boolean);
  let i = 0;
  return shared
    .codeTabsCard(tabs, prefix)
    .replace('class="mn-tabs" data-mn-variant="secondary"', 'class="mn-tabs" data-mn-variant="segmented"')
    .replace(/(<button type="button" class="mn-tab"[^>]*>)\s*([^<]*?)\s*<\/button>/g, (_, open: string, label: string) => `${open}${withLogos ? logos[i++] : ''}<span>${label}</span></button>`);
}

/** A live example. A title that starts with its number, as in “1. CSS alone”, shows it large. */
export const showcaseCard = (opts: PropertyExample & { prefix?: string }): string =>
  plainShowcase(opts).replace(/(<h2 class="doc-showcase-title mn-m-0")>(\d)\. /, '$1 data-step><span class="guide-step">$2<i>.</i></span> ');

/** Something live, on its own. */
export const live = (body: string): string => `<div class="guide-live" data-doc-live>${body}</div>`;

/** The same, beside the code that makes it. */
export const besideCode = (code: string, body: string): string => `<div class="guide-beside"><div class="guide-beside-code">${code}</div>${live(body)}</div>`;

/* ---------- the pages around ---------- */

/** The page before and the one after, which shows its picture. */
export function renderGuidePager(prev?: PagerLink | null, next?: PagerLink | null): string {
  if (!prev && !next) return '';
  const link = (to: PagerLink, dir: 'prev' | 'next'): string => `
    <a href="${routeHref(to.route)}" class="doc-pager-card${dir === 'next' ? ' doc-pager-next' : ''}">
      <span class="guide-pager-text">
        <span class="doc-pager-dir">${escapeHtml(t(dir === 'next' ? 'pager.next' : 'pager.prev'))}</span>
        <strong>${escapeHtml(to.label)}</strong>
        <span class="guide-pager-arrow" aria-hidden="true">${icon(dir === 'next' ? ICONS.arrowForward : ICONS.arrowBack, 24)}</span>
      </span>
      ${dir === 'next' && hasScene(to.route) ? `<span class="guide-pager-art">${sceneOf(to.route)}</span>` : ''}
    </a>`;
  return `<nav class="doc-pager guide-pager" aria-label="${escapeHtml(t('pager.aria'))}">${prev ? link(prev, 'prev') : ''}${next ? link(next, 'next') : ''}</nav>`;
}
