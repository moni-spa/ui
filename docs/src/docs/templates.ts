/**
 * Shared documentation templates aligned to the official m3.material.io visual design system:
 * - Compact 2-panel 28px rounded Split Hero on every page
 * - Sleek pill-segmented 4-tab bar with icons + direct Workbench / Capture / Visual Lab actions
 * - Syntax-highlighted code blocks, inline "Copiado" state, per-example Framework Code Drawer
 * - Known Issues callouts, searchable/filterable Catalog (grid + compact list), and ES/EN i18n
 */

import { showSnackbar } from '../../../packages/core/src/index.ts';
import { icon, ICONS } from '../icons.ts';
import { bindBackdrops } from './backdrops.ts';
import { bindBoards } from './board.ts';
import { VERSION } from './facts.ts';
import { renderSectionHeroArt, type HeroTone } from './hero-art.ts';
import { formatSnippetForPrefix, highlightCode } from './highlight.ts';
import { componentCatalog } from './component-order.ts';
import { getLang, type I18nKey, t, translateCategory, translateTab, translateTabShort } from './i18n.ts';
import { localizeComponentDef } from './i18n-content.ts';
import { heroBackdrop, type HeroArtKey } from './media.ts';
import { coverPlays, hasGuide, motionButton, officialCover, renderGuide } from './official/index.ts';
import { COMPONENTS_OF, renderReference } from './reference.ts';
import { captionSpecimens, legendDetail } from './scene.ts';
import {
  COMPONENT_TABS,
  type AnatomyDiagram,
  type ApiRow,
  type CodeVariantTab,
  type ComponentCategory,
  type ComponentDocDef,
  type ComponentTabId,
  type DocsContext,
  type GuidelineItem,
  type PagerLink,
  type PropertyExample,
  type ShowcaseLegendItem,
  type SpecRow,
} from './types.ts';

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Code in a text: what goes between backticks, and the names that cannot be anything else. */
const CODE =
  /`([^`]+)`|(?:\.mn-|data-mn-|--mn-|@moni-labs\/|\baria-)[\w*/-]*[\w*](?:="[^"]*")?|<\/?[a-z][\w-]*(?: [^<>]*)?>|\b[a-z]\w*\(\)|\brole="[^"]*"|\b(?:[\w-]+\/)+[\w-]+\.(?:ts|css|json)\b/g;

/** A text as HTML, with its code in the font of the code. Code of up to `whole` letters stays on one line. */
export function withCode(text: string, whole = 24): string {
  let html = '';
  let done = 0;
  for (const match of text.matchAll(CODE)) {
    // A long name may go on in the next line after any of its hyphens, but not between the two it starts with
    const raw = match[1] ?? match[0];
    const short = raw.length <= whole;
    const code = short ? escapeHtml(raw) : escapeHtml(raw).replace(/^--\w+/, '<span style="white-space: nowrap">$&</span>');
    html += `${escapeHtml(text.slice(done, match.index))}<code${short ? ' style="white-space: nowrap"' : ''}>${code}</code>`;
    done = match.index + match[0].length;
  }
  return html + escapeHtml(text.slice(done));
}

/** The same, and what is written `[Temas](#/empezar/temas)` is a link. */
export function richText(text: string): string {
  return text
    .split(/(\[[^\]]+\]\([^)\s]+\))/)
    .map((part) => {
      const [, label, href] = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part) ?? [];
      if (!label || !href) return withCode(part);
      const away = /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : '';
      return `<a class="mn-link" href="${escapeHtml(href)}"${away}>${withCode(label)}</a>`;
    })
    .join('');
}

/** The same for a text that is not HTML: with backticks around all of its code. */
export function markCode(text: string): string {
  return text
    .split(/(\]\([^)\s]+\))/)
    .map((part, i) => (i % 2 ? part : part.replace(CODE, (whole, inner?: string) => `\`${inner ?? whole}\``)))
    .join('');
}

export function formatCodeForPrefix(code: string, prefix: string, lang?: string): string {
  return formatSnippetForPrefix(code, prefix, lang);
}

export function routeHref(route: string): string {
  const clean = route.replace(/^#?\/?/, '');
  return clean ? `#/${clean}` : '#/';
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

type HeroBackdropTone = HeroTone;

/**
 * Curated per-category sculptural hero backdrops for component Overview (`framed`)
 * and sub-tab (`compact`) headers.
 */
const HERO_BACKDROP_BY_CATEGORY: Readonly<Record<ComponentCategory, HeroArtKey>> = {
  Acciones: 'backdropActions',
  Navegación: 'backdropActions',
  Comunicación: 'backdropContainment',
  Contención: 'backdropContainment',
  Selección: 'backdropContainment',
  'Entradas de texto': 'backdropContainment',
};

function componentHeroArtTone(category: ComponentDocDef['category']): HeroBackdropTone {
  switch (category) {
    case 'Acciones':
      return 'components';
    case 'Comunicación':
      return 'motion';
    case 'Contención':
      return 'develop';
    case 'Navegación':
      return 'type';
    case 'Selección':
      return 'styles';
    case 'Entradas de texto':
      return 'elevation';
    default:
      return 'components';
  }
}

function componentHeroBackdropPhoto(
  category: ComponentCategory,
  tone: HeroBackdropTone,
  compact = false,
): string {
  const art: HeroArtKey = HERO_BACKDROP_BY_CATEGORY[category];
  return heroBackdrop(art, {
    variant: compact ? 'compact' : 'framed',
    tone,
  });
}

function resolveSectionHeroTone(eyebrow: string, title = ''): HeroTone {
  const key = `${eyebrow} ${title}`.toLowerCase();
  if (key.includes('web component')) return 'develop';
  if (key.includes('component')) return 'components';
  if (key.includes('color') || /\btema/.test(key) || /\btheme/.test(key)) return 'color';
  if (key.includes('tipograf') || key.includes('typograph')) return 'type';
  if (key.includes('forma') || key.includes('shape')) return 'shapes';
  if (key.includes('movimiento') || key.includes('motion')) return 'motion';
  if (key.includes('icono') || key.includes('icon')) return 'icons';
  if (key.includes('elevaci') || key.includes('elevat')) return 'elevation';
  if (key.includes('espaciado') || key.includes('spacing')) return 'layout';
  if (key.includes('demo') || key.includes('estado') || key.includes('state')) {
    return 'demos';
  }
  if (key.includes('estilo') || key.includes('style')) {
    return 'styles';
  }
  if (
    key.includes('desarrollar') ||
    key.includes('develop') ||
    key.includes('código') ||
    key.includes('api') ||
    key.includes('prefijo') ||
    key.includes('prefix') ||
    key.includes('css') ||
    key.includes('enhancer') ||
    key.includes('ecosistema') ||
    key.includes('ecosystem') ||
    key.includes('evento') ||
    key.includes('event') ||
    key.includes('overlay') ||
    key.includes('herramienta') ||
    key.includes('tool') ||
    key.includes('formulario') ||
    key.includes('form') ||
    key.includes('layout') ||
    key.includes('framework') ||
    key.includes('tailwind') ||
    key.includes('ssr') ||
    key.includes('rendimiento') ||
    key.includes('perf') ||
    key.includes('mcp')
  ) {
    return 'develop';
  }
  return 'default';
}

/** Purpose-built live M3E UI specimens for section & guide Split Heroes. */
function heroArtMarkup(eyebrow: string, title = ''): string {
  const tone = resolveSectionHeroTone(eyebrow, title);
  return renderSectionHeroArt(tone);
}

/**
 * Compact m3.material.io 2-panel Split Hero for sections & guide pages.
 */
export function docHero(eyebrow: string, title: string, description: string, actionsHtml = ''): string {
  const isLongTitle = title.length > 18;
  const showEyebrow = Boolean(eyebrow) && eyebrow.trim().toLowerCase() !== title.trim().toLowerCase();
  return `
    <header class="doc-m3-hero" data-doc-hero>
      <div class="doc-m3-hero-copy">
        ${showEyebrow ? `<span class="doc-m3-hero-eyebrow">${escapeHtml(eyebrow)}</span>` : ''}
        <h1 class="doc-m3-hero-title ${isLongTitle ? 'doc-m3-hero-title--compact' : ''}">${escapeHtml(title)}</h1>
        ${description ? `<p class="doc-m3-hero-desc">${escapeHtml(description)}</p>` : ''}
        ${actionsHtml ? `<div class="mn-row mn-gap-2" style="margin-block-start: 6px">${actionsHtml}</div>` : ''}
      </div>
      <div class="doc-m3-hero-art">
        ${heroArtMarkup(eyebrow, title)}
      </div>
    </header>
  `;
}

/** A section of a guide: its title, a sentence or two, and what comes under them. */
export function docSection(id: string, title: string, description: string, ...content: readonly string[]): string {
  return `
    <section class="doc-section-block mn-stack mn-gap-4" id="${id}">
      <div class="doc-showcase-head">
        <h2 class="doc-showcase-title mn-m-0">${escapeHtml(title)}</h2>
        ${description ? `<p class="doc-showcase-desc mn-m-0">${richText(description)}</p>` : ''}
      </div>
      ${content.join('')}
    </section>
  `;
}

/** Sentences that can be read in any order. */
export function docList(items: readonly string[]): string {
  return `<ul class="doc-bullet-list">${items.map((item) => `<li>${richText(item)}</li>`).join('')}</ul>`;
}

/** Something to keep in mind, set apart from the text. */
export function docNote(text: string, variant: 'info' | 'success' | 'warning' = 'info'): string {
  return `<div class="mn-callout" data-mn-variant="${variant}"><p class="mn-m-0">${richText(text)}</p></div>`;
}

export interface HubCardItem {
  readonly route?: string;
  /** Another address, that opens apart. */
  readonly href?: string;
  readonly title: string;
  readonly description: string;
  readonly icon?: string;
  readonly badge?: string;
}

export function hubCardGrid(items: readonly HubCardItem[], minCol = 290): string {
  return `
    <div class="doc-hub-grid" style="--_min-col: ${minCol}px">
      ${items
        .map(
          (item) => `
            <a href="${item.href ? `${escapeHtml(item.href)}" target="_blank" rel="noopener` : routeHref(item.route ?? '')}" class="mn-card doc-hub-card">
              <div class="mn-row mn-justify-between mn-gap-2">
                ${item.icon ? `<span class="doc-hub-icon">${icon(item.icon, 22)}</span>` : ''}
                ${item.badge ? `<span class="doc-pill-tag mn-label-small">${escapeHtml(item.badge)}</span>` : ''}
              </div>
              <strong class="mn-title-large mn-emphasized">${escapeHtml(item.title)}</strong>
              <p class="mn-body-medium mn-m-0 mn-text-muted">${escapeHtml(item.description)}</p>
            </a>
          `,
        )
        .join('')}
    </div>
  `;
}

export function codeBlock(code: string, prefix: string, lang = 'HTML', title = ''): string {
  const rendered = formatCodeForPrefix(code, prefix, lang);
  const rawEncoded = encodeURIComponent(code.trim());
  const prefixNote = prefix !== 'mn' ? ` · <span class="doc-pill-tag mn-label-small">${escapeHtml(prefix)}</span>` : '';
  return `
    <div class="doc-code-panel">
      <div class="doc-code-panel-head">
        <span class="mn-label-small mn-text-muted">${title && title !== lang ? `${escapeHtml(title)} · ` : ''}${escapeHtml(lang)}${prefixNote}</span>
        <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs" data-doc-copy="${rawEncoded}" data-doc-lang="${escapeHtml(lang)}" aria-label="${escapeHtml(t('code.copyAria'))}">
          ${icon(ICONS.copy, 15)} <span>${escapeHtml(t('code.copy'))}</span>
        </button>
      </div>
      <pre class="doc-pre doc-pre-flush"><code data-doc-code="${rawEncoded}" data-doc-lang="${escapeHtml(lang)}">${highlightCode(rendered, lang)}</code></pre>
    </div>
  `;
}

let codeTabsSeq = 0;

export function codeTabsCard(tabs: readonly CodeVariantTab[], prefix: string, heading = ''): string {
  if (tabs.length === 0) return '';
  if (tabs.length === 1) {
    const only = tabs[0]!;
    return codeBlock(only.code, prefix, only.lang ?? 'HTML', heading || only.label);
  }
  const groupId = `doc-ct-${++codeTabsSeq}`;
  return `
    <div class="doc-code-panel doc-code-tabs-wrap">
      <div class="doc-code-tabs-bar">
        <div class="mn-tabs" data-mn-variant="secondary">
          ${tabs
            .map(
              (tab, idx) => `
                <button type="button" class="mn-tab" aria-selected="${idx === 0 ? 'true' : 'false'}" aria-controls="${groupId}-${idx}">
                  ${escapeHtml(tab.label)}
                </button>
              `,
            )
            .join('')}
        </div>
      </div>
      ${tabs
        .map((tab, idx) => {
          const lang = tab.lang ?? tab.label;
          const rawEncoded = encodeURIComponent(tab.code.trim());
          const rendered = formatCodeForPrefix(tab.code, prefix, lang);
          return `
            <div id="${groupId}-${idx}" class="doc-code-tab-panel" ${idx === 0 ? '' : 'hidden'}>
              <div class="doc-code-panel-head">
                <span class="mn-label-small mn-text-muted">${escapeHtml(lang)}</span>
                <div class="doc-code-panel-actions">
                  <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs" data-doc-copy="${rawEncoded}" data-doc-lang="${escapeHtml(lang)}" aria-label="${escapeHtml(t('code.copyAria'))}">
                    ${icon(ICONS.copy, 15)} <span>${escapeHtml(t('code.copy'))}</span>
                  </button>
                </div>
              </div>
              <pre class="doc-pre doc-pre-flush"><code data-doc-code="${rawEncoded}" data-doc-lang="${escapeHtml(lang)}">${highlightCode(rendered, lang)}</code></pre>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

/** What people ask, each with its answer folded under it. */
export const docQuestions = (items: readonly (readonly [question: string, answer: string])[]): string => `
  <div class="mn-stack mn-gap-2">
    ${items
      .map(
        ([question, answer]) => `
          <details class="mn-accordion">
            <summary><span>${richText(question)}</span></summary>
            <div class="mn-accordion-body">${richText(answer)}</div>
          </details>`,
      )
      .join('')}
  </div>`;

/** Cards with an icon, a title and a sentence, side by side. */
export const docCards = (items: readonly (readonly [glyph: string, title: string, text: string])[], min = 240): string => `
  <div class="mn-grid" style="--mn-grid-min: min(${min}px, 100%)">
    ${items
      .map(
        ([glyph, title, text]) => `
          <article class="mn-card" data-mn-variant="filled" style="gap: 10px; padding: 24px">
            <span class="doc-hub-icon">${icon(glyph, 22)}</span>
            <h3 class="mn-title-large mn-emphasized mn-m-0">${escapeHtml(title)}</h3>
            <p class="mn-body-medium mn-m-0 mn-text-muted">${richText(text)}</p>
          </article>`,
      )
      .join('')}
  </div>`;

/** An app or a window already is a picture; a loose component needs a sheet of paper under it. */
const PICTURE = /doc-mini-app|doc-phone-frame|data-doc-intro-bleed/;

/** A row of named specimens: each one gets a sheet of its own. */
const BOARD = /^\s*(?:<(?:div|form)[^>]* class="doc-board"[^>]*>\s*)?<div class="doc-(?:labeled-grid|size-ladder)"/;

export const backdropOf = (preview: string): 'sheet' | 'tone' => (PICTURE.test(preview) ? 'tone' : 'sheet');

/** Numbered notes under a picture, for the parts that cannot be named in place. */
function legendList(items: readonly ShowcaseLegendItem[] = []): string {
  return items.length
    ? `
      <ol class="doc-showcase-legend" data-count="${items.length}">
        ${items
          .map((item) => {
            const detail = legendDetail(item.detail);
            return `
              <li>
                <span class="doc-marker" aria-hidden="true">${item.num}</span>
                <span><strong>${escapeHtml(item.label)}</strong>${detail ? ` <span class="doc-legend-detail"${/^[\w¿¡]/.test(detail) ? '' : ' data-code-first'}>${withCode(detail)}</span>` : ''}</span>
              </li>
            `;
          })
          .join('')}
      </ol>
    `
    : '';
}

/**
 * Showcase of a component: the stage, a foot with its live options and the code actions, and the code,
 * stacked as one segmented block. Each specimen carries its name; what cannot be named in place goes in a legend.
 */
export function showcaseCard(opts: PropertyExample & { prefix?: string; scheme?: 'light' | 'dark' }): string {
  const prefix = opts.prefix ?? 'mn';
  const lang = opts.lang ?? 'HTML';
  const scheme = opts.scheme;
  const schemeAttr = scheme ? ` data-mn-scheme="${scheme}"` : '';
  const isDark = scheme === 'dark';
  const { preview, legend } = captionSpecimens(opts.preview, opts.legend);
  const backdrop = opts.backdrop ?? backdropOf(preview);
  const renderedCode = formatCodeForPrefix(opts.code, prefix, lang);
  const rawEncoded = encodeURIComponent(opts.code.trim());
  const stageClasses = [
    'doc-stage',
    backdrop === 'sheet' ? 'doc-stage--dotted' : '',
    backdrop === 'sheet' && BOARD.test(preview) ? 'doc-stage--board' : '',
    opts.centered === false ? 'doc-stage-block' : '',
  ]
    .filter(Boolean)
    .join(' ');
  const headingId = opts.id || slugifyHeading(opts.title);
  const codeLabel = opts.lang ?? t('code.label');

  const codeToggleLabel = opts.openCode ? t('code.hide') : t('code.show');

  return `
    <section class="doc-section-block doc-showcase-section" id="${escapeHtml(headingId)}">
      <div class="doc-showcase-head">
        <h2 class="doc-showcase-title mn-m-0">${escapeHtml(opts.title)}</h2>
        ${opts.description ? `<p class="doc-showcase-desc mn-m-0">${withCode(opts.description)}</p>` : ''}
      </div>
      <article class="doc-demo-card doc-showcase-frame" data-backdrop="${backdrop}" data-code-open="${opts.openCode ? 'true' : 'false'}">
        <div class="doc-stage-shell"${schemeAttr}>
          <div class="${stageClasses}" data-doc-stage${schemeAttr}>${preview}</div>
        </div>
        <div class="doc-stage-foot">
          ${opts.controls ? `<div class="doc-controls">${opts.controls}</div>` : ''}
          <div class="doc-stage-actions">
            <button
              type="button"
              class="mn-button"
              data-mn-variant="text"
              data-mn-size="xs"
              data-doc-code-toggle
              aria-expanded="${opts.openCode ? 'true' : 'false'}"
              aria-label="${escapeHtml(codeToggleLabel)}"
              title="${escapeHtml(codeToggleLabel)}"
            >
              ${icon(ICONS.code, 18)}<span>${escapeHtml(t('code.label'))}</span>
            </button>
            <button
              type="button"
              class="mn-button mn-icon-button"
              data-mn-variant="standard"
              data-mn-size="xs"
              data-doc-copy="${rawEncoded}"
              data-doc-lang="${escapeHtml(lang)}"
              aria-label="${escapeHtml(t('code.copyAria'))}"
              title="${escapeHtml(t('code.copy'))}"
            >
              ${icon(ICONS.copy, 17)}
            </button>
            <button
              type="button"
              class="mn-button mn-icon-button"
              data-mn-variant="standard"
              data-mn-size="xs"
              data-doc-backdrop-toggle
              aria-expanded="false"
              aria-label="${escapeHtml(t('code.backdropAria'))}"
              title="${escapeHtml(t('code.backdropTitle'))}"
            >
              ${icon(ICONS.palette, 18)}
            </button>
            <button
              type="button"
              class="mn-button mn-icon-button"
              data-mn-variant="standard"
              data-mn-size="xs"
              data-doc-stage-scheme
              aria-pressed="${isDark ? 'true' : 'false'}"
              aria-label="${escapeHtml(t('code.invertStageAria'))}"
              title="${escapeHtml(t('code.invertStageTitle'))}"
            >
              ${icon(isDark ? ICONS.light : ICONS.dark, 18)}
            </button>
          </div>
        </div>
        <div class="doc-code-collapse">
          <details class="doc-code-details" ${opts.openCode ? 'open' : ''}>
            <summary class="doc-code-summary mn-sr-only">${escapeHtml(codeLabel)}</summary>
            <div class="doc-code-expand-body">
              <pre class="doc-pre doc-pre-flush"><code data-doc-code="${rawEncoded}" data-doc-lang="${escapeHtml(lang)}">${highlightCode(renderedCode, lang)}</code></pre>
            </div>
          </details>
        </div>
      </article>
      ${legendList(legend)}
    </section>
  `;
}

export function renderGuidelinesBlock(items?: readonly GuidelineItem[]): string {
  if (!items?.length) return '';
  const meta: Readonly<Record<GuidelineItem['kind'], { icon: string; label: string }>> = {
    do: { icon: ICONS.check, label: t('comp.guideline.do') },
    dont: { icon: ICONS.cancel, label: t('comp.guideline.dont') },
    caution: { icon: ICONS.warning, label: t('comp.guideline.caution') },
  };
  return `
    <section class="doc-section-block doc-showcase-section" id="guia-uso">
      <div class="doc-showcase-head">
        <h2 class="doc-showcase-title mn-m-0">${escapeHtml(t('comp.guidelines'))}</h2>
      </div>
      <div class="doc-guidelines-grid" data-count="${items.length}">
        ${items
          .map((g) => {
            const m = meta[g.kind];
            return `
              <article class="doc-guideline-card doc-guideline-card--${g.kind}">
                <div class="doc-guideline-stage" data-backdrop="${backdropOf(g.preview)}">${g.preview}</div>
                <div class="doc-guideline-bar doc-guideline-bar--${g.kind}">
                  ${icon(m.icon, 16)}
                  <span>${escapeHtml(m.label)}</span>
                </div>
                <div class="doc-guideline-copy">
                  <strong class="mn-label-large mn-emphasized">${escapeHtml(g.title)}</strong>
                  <p class="mn-body-small mn-m-0 mn-text-muted">${withCode(g.caption)}</p>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    </section>
  `;
}

export function renderAnatomyBlock(anatomy?: AnatomyDiagram): string {
  if (!anatomy) return '';
  return `
    <section class="doc-section-block doc-showcase-section" id="anatomia">
      <div class="doc-showcase-head">
        <h2 class="doc-showcase-title mn-m-0">${escapeHtml(anatomy.title || t('comp.anatomy'))}</h2>
        ${anatomy.caption ? `<p class="doc-showcase-desc mn-m-0">${withCode(anatomy.caption)}</p>` : ''}
      </div>
      <div class="doc-anatomy-card">
        <div class="doc-anatomy-stage">${anatomy.markup}</div>
        ${legendList(anatomy.parts)}
      </div>
    </section>
  `;
}

/** Lets long paths and code in a cell wrap after a slash or between two tags, so the table keeps to its container. */
function softBreaks(html: string): string {
  return html
    .split(/(<[^>]*>)/)
    .map((part, i) => (i % 2 ? part : part.replace(/([\w)-]\/)(?=\w)|(&gt;)(?=[\w&])|(=)(?=&quot;)|(\w)(?=&lt;\/)/g, '$&<wbr>')))
    .join('');
}

export function dataTable(headers: readonly string[], rows: readonly (readonly string[])[], rawCells = false, className = ''): string {
  return `
    <div class="mn-table-container">
      <table class="mn-table doc-table${className && ` ${className}`}">
        <thead>
          <tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${rows
            .map(
              (r) =>
                `<tr>${r
                  .map((cell) => `<td>${softBreaks(rawCells ? cell : escapeHtml(cell))}</td>`)
                  .join('')}</tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>
  `;
}

/** What something takes, one after another: its name and its type on one side, what it does on the other. */
export function propList(rows: readonly ApiRow[], prefix: string): string {
  if (!rows.length) return '';
  const initial = (value: string): string => (/`|^\p{L}+ \p{L}/u.test(value) ? withCode(value) : `<code>${escapeHtml(value)}</code>`);
  return `
    <dl class="doc-props">
      ${rows
        .map(
          ({ name, kind, type, defaultVal, description }) => `
            <div>
              <dt>
                ${formatCodeForPrefix(name, prefix, 'CSS')
                  .split(' / ')
                  .map((one) => `<code>${escapeHtml(one)}</code>`)
                  .join('')}
                ${kind || type ? `<span class="doc-props-type">${[kind && escapeHtml(kind), type && `<code>${escapeHtml(type)}</code>`].filter(Boolean).join(' · ')}</span>` : ''}
              </dt>
              <dd>
                ${richText(description)}
                ${defaultVal ? `<span class="doc-props-default">${t('comp.default')}: ${initial(defaultVal)}</span>` : ''}
              </dd>
            </div>`,
        )
        .join('')}
    </dl>
  `;
}

/** A variable with what it looks like next to its name: a color, a shadow, or some corners. */
const LOOKS = { color: 'background', elevation: 'box-shadow', shape: 'border-radius' } as const;
const SEEN = /^--mn-(color|elevation|shape)-[a-z0-9-]+$/;
const tokenPill = (name: string, prefix: string): string => {
  const kind = SEEN.exec(name)![1] as keyof typeof LOOKS;
  return `<span class="doc-token-pill"><span class="doc-token-${kind}" style="${LOOKS[kind]}: var(${name})" aria-hidden="true"></span><span>${escapeHtml(formatCodeForPrefix(name, prefix, 'CSS'))}</span></span>`;
};

export function specsTable(rows: readonly SpecRow[], prefix: string): string {
  if (rows.length === 0) return '';
  const body = rows.map((r) => {
    const names = r.tokenOrAttr.split(' / ');
    // A short value, or a figure and its unit, stay on one line
    const value = escapeHtml(r.value.replace(r.value.length <= 12 ? / /g : / (?=(?:ms|s|px)\b)/g, '\u00a0'));
    return [
      `<strong>${escapeHtml(r.property)}</strong>`,
      names.every((name) => SEEN.test(name))
        ? `<div class="doc-token-list">${names.map((name) => tokenPill(name, prefix)).join('')}</div>`
        : `<code>${escapeHtml(formatCodeForPrefix(r.tokenOrAttr, prefix, 'CSS'))}</code>`,
      /\d/.test(value) ? `<code>${value}</code>` : value,
      r.note ? withCode(r.note, 14) : '<span data-none>—</span>',
    ];
  });
  // On a phone its rows are no longer drawn as a table: the roles keep it one for a screen reader
  return `
    <div class="mn-table-container">
      <table class="mn-table doc-table doc-specs-table" role="table">
        <thead role="rowgroup">
          <tr role="row">${[t('table.property'), t('table.tokenOrAttr'), t('table.value'), t('table.notes')].map((h) => `<th role="columnheader">${escapeHtml(h)}</th>`).join('')}</tr>
        </thead>
        <tbody role="rowgroup">
          ${body.map((r) => `<tr role="row">${r.map((td) => `<td role="cell">${softBreaks(td)}</td>`).join('')}</tr>`).join('')}
        </tbody>
      </table>
    </div>
  `;
}

export function renderPager(prev?: PagerLink | null, next?: PagerLink | null): string {
  if (!prev && !next) return '';
  return `
    <nav class="doc-pager" aria-label="${escapeHtml(t('pager.aria'))}">
      ${
        prev
          ? `<a href="${routeHref(prev.route)}" class="mn-card doc-pager-card" data-mn-interactive>
              <span class="doc-pager-dir mn-label-small mn-text-muted">${icon(ICONS.arrowBack, 15)} ${escapeHtml(t('pager.prev'))} · ${escapeHtml(prev.meta)}</span>
              <strong class="mn-title-medium mn-emphasized">${escapeHtml(prev.label)}</strong>
            </a>`
          : '<div></div>'
      }
      ${
        next
          ? `<a href="${routeHref(next.route)}" class="mn-card doc-pager-card doc-pager-next" data-mn-interactive>
              <span class="doc-pager-dir mn-label-small mn-text-muted">${escapeHtml(next.meta)} · ${escapeHtml(t('pager.next'))} ${icon(ICONS.arrowForward, 15)}</span>
              <strong class="mn-title-medium mn-emphasized">${escapeHtml(next.label)}</strong>
            </a>`
          : '<div></div>'
      }
    </nav>
  `;
}

const FOOTER: readonly (readonly [title: I18nKey, links: readonly (readonly [route: string, label: I18nKey])[]])[] = [
  [
    'footer.guides',
    [
      ['empezar', 'nav.empezar'],
      ['desarrollar', 'nav.desarrollar'],
      ['estilos', 'nav.estilos'],
      ['componentes', 'nav.componentes'],
    ],
  ],
  [
    'footer.project',
    [
      ['empezar/por-que-moni-ui', 'footer.why'],
      ['empezar/soporte-faq', 'footer.browsers'],
      ['desarrollar/accesibilidad', 'footer.accessibility'],
      ['empezar/changelog-roadmap', 'footer.news'],
      ['empezar/creditos-privacidad', 'footer.license'],
    ],
  ],
  [
    'footer.tools',
    [
      ['desarrollar/demos', 'footer.demos'],
      ['desarrollar/galeria-estados', 'footer.playground'],
      ['desarrollar/workbench', 'footer.workbench'],
      ['desarrollar/lab', 'footer.lab'],
      ['desarrollar/mcp', 'footer.assistants'],
    ],
  ],
];

export function renderM3Footer(): string {
  return `
    <svg class="doc-wave-divider" viewBox="0 0 1200 24" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 12 Q 30 2 60 12 T 120 12 T 180 12 T 240 12 T 300 12 T 360 12 T 420 12 T 480 12 T 540 12 T 600 12 T 660 12 T 720 12 T 780 12 T 840 12 T 900 12 T 960 12 T 1020 12 T 1080 12 T 1140 12 T 1200 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" />
    </svg>
    <footer class="doc-m3-footer">
      <div class="doc-m3-footer-col">
        <strong class="mn-title-large mn-emphasized">Moni UI <span class="doc-pill-tag mn-label-small">v${VERSION}</span></strong>
        <p class="mn-body-small mn-m-0 mn-text-muted" style="max-inline-size: 36ch">
          ${escapeHtml(t('footer.tagline'))}
        </p>
      </div>
      ${FOOTER.map(
        ([title, links]) => `
          <div class="doc-m3-footer-col">
            <span class="mn-label-medium mn-text-muted">${escapeHtml(t(title))}</span>
            ${links.map(([route, label]) => `<a href="${routeHref(route)}">${escapeHtml(t(label))}</a>`).join('')}
          </div>`,
      ).join('')}
    </footer>
  `;
}

function getComponentTechKind(c: ComponentDocDef): 'wc' | 'css-js' | 'css' {
  if (c.elements?.length) return 'wc';
  if (c.develop.jsApi?.length) return 'css-js';
  return 'css';
}

const getComponentTechLabel = (kind: 'wc' | 'css-js' | 'css'): string =>
  t(kind === 'wc' ? 'catalog.filter.wc' : kind === 'css-js' ? 'catalog.filter.cssJs' : 'catalog.filter.css');

/**
 * Renders the `/componentes` catalog overview with live search, category/tech filter chips,
 * Grid vs Compact List view switcher, and live interactive preview cards.
 */
export function renderComponentsOverview(components: readonly ComponentDocDef[]): string {
  const lang = getLang();
  const groups = componentCatalog(components.map((c) => localizeComponentDef(c, lang)));

  return `
    ${docHero(
      t('nav.componentes'),
      t('nav.componentes'),
      t('catalog.description', { count: components.length }),
    )}

    <div class="doc-catalog-toolbar mn-stack mn-gap-3" data-doc-catalog-toolbar>
      <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap">
        <label class="mn-search-bar" style="flex: 1 1 280px; max-inline-size: 440px; min-block-size: 46px">
          ${icon(ICONS.search, 18)}
          <input type="search" data-doc-catalog-search placeholder="${escapeHtml(t('catalog.searchPlaceholder'))}" aria-label="${escapeHtml(t('catalog.searchPlaceholder'))}" autocomplete="off" />
        </label>

        <div class="doc-catalog-actions mn-row mn-gap-2" style="flex-wrap: wrap; align-items: center">
          <div class="doc-catalog-tech-scroll">
            <div class="mn-button-group" data-mn-variant="connected" role="group" aria-label="${escapeHtml(t('catalog.techGroupAria'))}">
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-doc-catalog-tech="all" aria-pressed="true">${escapeHtml(t('catalog.filter.all'))}</button>
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-doc-catalog-tech="css" aria-pressed="false">${escapeHtml(t('catalog.filter.css'))}</button>
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-doc-catalog-tech="css-js" aria-pressed="false">${escapeHtml(t('catalog.filter.cssJs'))}</button>
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-doc-catalog-tech="wc" aria-pressed="false">${escapeHtml(t('catalog.filter.wc'))}</button>
            </div>
          </div>

          <div class="mn-button-group" data-mn-variant="connected" role="group" aria-label="${escapeHtml(t('catalog.viewGroupAria'))}">
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-doc-catalog-view="grid" aria-pressed="true" title="${escapeHtml(t('catalog.view.grid'))}">
              ${icon(ICONS.apps, 16)}
            </button>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-doc-catalog-view="list" aria-pressed="false" title="${escapeHtml(t('catalog.view.list'))}">
              ${icon(ICONS.list, 16)}
            </button>
          </div>

          <span class="mn-label-medium mn-text-muted" data-doc-catalog-count aria-live="polite">
            ${escapeHtml(t('catalog.resultsCount', { shown: components.length, total: components.length }))}
          </span>
        </div>
      </div>

      <div class="doc-cat-pills mn-row mn-gap-2" role="group" aria-label="${escapeHtml(t('catalog.categoriesAria'))}">
        <button type="button" class="mn-chip" data-doc-catalog-cat="all" aria-pressed="true">
          ${escapeHtml(t('catalog.filter.all'))} (${components.length})
        </button>
        ${groups
          .map(
            ({ id, components: items }) =>
              `<button type="button" class="mn-chip" data-doc-catalog-cat="${id}" aria-pressed="false">${escapeHtml(t(`compGroup.${id}`))} (${items.length})</button>`,
          )
          .join('')}
      </div>
    </div>

    <div class="doc-catalog-empty mn-card" data-mn-variant="filled" data-doc-catalog-empty hidden style="padding: 32px; align-items: center; text-align: center; gap: 12px">
      <p class="mn-body-large mn-m-0 mn-text-muted">${escapeHtml(t('catalog.empty'))}</p>
      <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-doc-catalog-reset>
        ${escapeHtml(t('catalog.clearFilters'))}
      </button>
    </div>

    <div class="mn-stack mn-gap-6" data-doc-catalog-root data-view="grid">
      ${groups
        .map(
          ({ id, components: items }) => `
            <section class="mn-stack mn-gap-4" id="cat-${id}" data-doc-catalog-section="${id}">
              <div class="mn-row mn-justify-between">
                <h2 class="doc-m3-section-heading">${escapeHtml(t(`compGroup.${id}`))}</h2>
                <span class="mn-label-medium mn-text-muted" data-doc-cat-count>${escapeHtml(items.length === 1 ? t('catalog.countOne', { count: items.length }) : t('catalog.countMany', { count: items.length }))}</span>
              </div>
              <div class="doc-comp-catalog-grid" data-count="${items.length}">
                ${items
                  .map((c) => {
                    const tech = getComponentTechKind(c);
                    const haystack = `${c.title} ${c.slug} ${c.summary} ${c.category} ${c.cssModule} ${(c.elements ?? []).join(' ')} ${c.keywords.join(' ')}`.toLowerCase();
                    return `
                      <a
                        href="${routeHref(`componentes/${c.slug}`)}"
                        class="mn-card doc-comp-card"
                        data-mn-interactive
                        data-doc-comp-card
                        data-cat="${id}"
                        data-tech="${tech}"
                        data-search="${escapeHtml(haystack)}"
                      >
                        <div class="doc-comp-card-preview" aria-hidden="true">${c.cardPreview}</div>
                        <div class="doc-comp-card-body">
                          <div class="mn-row mn-justify-between mn-gap-2">
                            <strong class="mn-title-large mn-emphasized">${escapeHtml(c.title)}</strong>
                            <span class="doc-pill-tag mn-label-small">${getComponentTechLabel(tech)}</span>
                          </div>
                          <p class="mn-body-medium mn-m-0 mn-text-muted">${escapeHtml(c.summary)}</p>
                        </div>
                      </a>
                    `;
                  })
                  .join('')}
              </div>
            </section>
          `,
        )
        .join('')}
    </div>
  `;
}

const TAB_ICONS: Readonly<Record<ComponentTabId, string>> = {
  resumen: ICONS.info,
  guia: ICONS.book,
  desarrollo: ICONS.code,
  especificaciones: ICONS.tune,
  accesibilidad: ICONS.accessibility,
};

/** Fallback mapping from component slug to verified Workbench story & Capture specimen IDs. */
const FALLBACK_TOOLS_MAP: Readonly<Record<string, { story?: string; specimen?: string }>> = {
  buttons: { story: 'button', specimen: 'button-filled' },
  'icon-buttons': { story: 'icon-button', specimen: 'icon-button-standard' },
  'button-groups': { story: 'button-group', specimen: 'button-group-connected' },
  'split-buttons': { story: 'split-button', specimen: 'split-button-filled' },
  fabs: { story: 'fab', specimen: 'fab-primary' },
  'extended-fabs': { story: 'fab', specimen: 'fab-extended' },
  'fab-menu': { story: 'fab-menu', specimen: 'fab-menu' },
  toolbars: { story: 'toolbar', specimen: 'toolbar-floating' },
  badges: { story: 'badge', specimen: 'badge-large' },
  'progress-indicators': { story: 'progress', specimen: 'progress-linear-wavy' },
  snackbar: { story: 'snackbar', specimen: 'snackbar' },
  tooltips: { story: 'tooltip', specimen: 'tooltip-rich' },
  cards: { story: 'card', specimen: 'card-elevated' },
  carousel: { story: 'carousel-swipe', specimen: 'carousel' },
  dialogs: { story: 'dialog', specimen: 'dialog' },
  sheets: { story: 'sheet', specimen: 'sheet-bottom' },
  lists: { story: 'list', specimen: 'list-standard' },
  'accordion-divider': { story: 'accordion', specimen: 'accordion' },
  'data-table': { story: 'table', specimen: 'table' },
  'avatar-callout': { story: 'extras', specimen: 'callout-info' },
  'layout-containers': { story: 'scene-shell-matrix', specimen: 'card-outlined' },
  'app-bars': { story: 'app-bar', specimen: 'app-bar-small' },
  'navigation-bar': { story: 'nav-bar', specimen: 'nav-bar' },
  'navigation-drawer': { story: 'nav-drawer', specimen: 'nav-drawer' },
  tabs: { story: 'tabs', specimen: 'tabs-primary' },
  'navigation-extras': { story: 'extras', specimen: 'breadcrumb' },
  checkbox: { story: 'checkbox-radio', specimen: 'checkbox' },
  switch: { story: 'switch', specimen: 'switch-on' },
  chips: { story: 'chips', specimen: 'chip-filter' },
  menus: { story: 'menu', specimen: 'menu-standard' },
  sliders: { story: 'slider-range', specimen: 'slider-standard' },
  'date-time-pickers': { story: 'date-picker', specimen: 'date-picker-single' },
  'text-fields': { story: 'text-field', specimen: 'text-field-outlined' },
  combobox: { story: 'combobox', specimen: 'combobox' },
  search: { story: 'search', specimen: 'search-bar' },
};

function renderKnownIssuesBlock(issues?: readonly string[], headingTag: 'h2' | 'h3' = 'h2'): string {
  if (!issues?.length) return '';
  const cls = headingTag === 'h3' ? 'doc-a11y-subhead mn-m-0' : 'doc-showcase-title mn-m-0';
  return `
    <section class="doc-section-block mn-stack mn-gap-3" id="problemas-conocidos">
      <${headingTag} class="${cls}">${escapeHtml(t('comp.knownIssues'))}</${headingTag}>
      <div class="mn-callout" data-mn-variant="warning">
        <ul class="doc-bullet-list">
          ${issues.map((item) => `<li class="mn-body-small">${withCode(item)}</li>`).join('')}
        </ul>
      </div>
    </section>
  `;
}

/**
 * Renders any individual component page matching official m3.material.io/components/<slug>:
 * - Compact 2-panel 28px split hero with direct Workbench / Capture / Visual Lab action links
 * - Full-width pill-segmented 4-tab bar with icons
 * - Clean editorial body (star-bullet highlights, syntax-highlighted playgrounds, API/events/specs, Known Issues)
 */
export function renderComponentPage(rawDef: ComponentDocDef, tab: ComponentTabId, ctx: DocsContext): string {
  const lang = ctx.getLang?.() ?? getLang();
  const def = localizeComponentDef(rawDef, lang);
  const prefix = ctx.getCodePrefix();
  const globalScheme = ctx.getEffectiveScheme();
  const isCompact = tab !== 'resumen';
  const baseRoute = `componentes/${def.slug}`;
  const tabLink = (tabId: ComponentTabId) => (tabId === 'resumen' ? routeHref(baseRoute) : routeHref(`${baseRoute}/${tabId}`));
  const isLongTitle = def.title.length > 16;
  const tabs = COMPONENT_TABS.filter((tabDef) => tabDef.id !== 'guia' || hasGuide(def.slug));

  const fallback = FALLBACK_TOOLS_MAP[def.slug];
  const wbStory = def.workbenchStory ?? fallback?.story;
  const capSpec = def.captureSpecimen ?? fallback?.specimen;
  const techLabel = getComponentTechLabel(getComponentTechKind(def));

  const metaParts = escapeHtml(translateCategory(def.category));

  const quickToolsHtml = `
    <div class="doc-hero-tools">
      ${
        wbStory
          ? `<a href="#/desarrollar/workbench?comp=${encodeURIComponent(wbStory)}" class="mn-button doc-hero-tool-link" data-mn-variant="filled" data-mn-size="xs" aria-label="${escapeHtml(t('comp.openWorkbench'))}" title="${escapeHtml(t('comp.openWorkbench'))}">${icon(ICONS.tune, 18)}<span>${escapeHtml(t('comp.openWorkbenchShort'))}</span></a>`
          : ''
      }
      ${
        capSpec
          ? `<a href="./capture.html?comp=${encodeURIComponent(capSpec)}&amp;preview=1" class="mn-button doc-hero-tool-link" data-mn-variant="tonal" data-mn-size="xs" aria-label="${escapeHtml(t('comp.openCapture'))}" title="${escapeHtml(t('comp.openCapture'))}">${icon(ICONS.openInNew, 18)}<span>${escapeHtml(t('comp.openCaptureShort'))}</span></a>`
          : ''
      }
      <a href="#/desarrollar/lab" class="mn-button doc-hero-tool-link" data-mn-variant="tonal" data-mn-size="xs" aria-label="${escapeHtml(t('comp.openLab'))}" title="${escapeHtml(t('comp.openLab'))}">${icon(ICONS.grid, 18)}<span>${escapeHtml(t('comp.openLabShort'))}</span></a>
    </div>
  `;

  let tabContent = '';

  if (tab === 'resumen') {
    const introLeadHtml = def.overview.introLead
      ? `<p class="doc-overview-lead">${withCode(def.overview.introLead)}</p>`
      : '';
    const highlightsListHtml = `
      <ul class="doc-highlights-list">
        ${def.overview.highlights
          .map(
            (h) => `
              <li>
                <span class="doc-star-bullet" aria-hidden="true">${icon(ICONS.sparkles, 14)}</span>
                <span>${escapeHtml(h)}</span>
              </li>
            `,
          )
          .join('')}
      </ul>
    `;
    const introBodyHtml = def.overview.introFigure
      ? `
        <div class="doc-overview-intro">
          ${highlightsListHtml}
          <figure class="doc-intro-figure">
            <div class="doc-intro-figure-stage" data-backdrop="${backdropOf(def.overview.introFigure.preview)}">${def.overview.introFigure.preview}</div>
            <figcaption class="doc-intro-figure-caption">${withCode(def.overview.introFigure.caption)}</figcaption>
          </figure>
        </div>
      `
      : highlightsListHtml;

    tabContent = `
      <section class="doc-section-block doc-overview-section" id="claves">
        ${introLeadHtml}
        ${introBodyHtml}
      </section>

      ${def.overview.examples.map((ex) => showcaseCard({ ...ex, prefix, scheme: globalScheme })).join('')}
      ${renderGuidelinesBlock(def.overview.guidelines)}
    `;
  } else if (tab === 'guia') {
    tabContent = renderGuide(def.slug);
  } else if (tab === 'desarrollo') {
    tabContent = `
      <section class="doc-section-block mn-stack mn-gap-3" id="uso-basico">
        <div class="doc-showcase-head">
          <h2 class="doc-showcase-title mn-m-0">${escapeHtml(t('comp.usage'))}</h2>
          ${def.develop.intro ? `<p class="doc-showcase-desc mn-m-0">${withCode(def.develop.intro)}</p>` : ''}
        </div>
        ${codeTabsCard(def.develop.usageTabs, prefix)}
      </section>

      ${
        def.develop.examples?.length
          ? `
            <section class="doc-section-block mn-stack mn-gap-4" id="ejemplos-codigo">
              <div class="doc-showcase-head">
                <h2 class="doc-showcase-title mn-m-0">${escapeHtml(t('comp.codeExamples'))}</h2>
              </div>
              ${def.develop.examples
                .map(
                  (ex) => `
                    <div class="mn-stack mn-gap-2" id="${slugifyHeading(ex.title)}">
                      <h3 class="mn-title-large mn-emphasized mn-m-0">${escapeHtml(ex.title)}</h3>
                      ${ex.description ? `<p class="mn-body-medium mn-m-0 mn-text-muted">${withCode(ex.description)}</p>` : ''}
                      ${codeBlock(ex.code, prefix, ex.lang ?? 'HTML')}
                    </div>
                  `,
                )
                .join('')}
            </section>
          `
          : ''
      }

      ${renderReference(def.elements ?? [], COMPONENTS_OF[def.slug] ?? [], prefix)}

      ${
        def.develop.attributes.length
          ? `
            <section class="doc-section-block mn-stack mn-gap-3" id="clases-atributos">
              <h2 class="doc-showcase-title mn-m-0">${escapeHtml(t('comp.classesAttributes'))}</h2>
              ${propList(def.develop.attributes, prefix)}
            </section>
          `
          : ''
      }

      ${
        def.develop.jsApi?.length
          ? `
            <section class="doc-section-block mn-stack mn-gap-3" id="api-js">
              <h2 class="doc-showcase-title mn-m-0">${escapeHtml(t('comp.jsApi'))}</h2>
              ${propList(def.develop.jsApi, prefix)}
            </section>
          `
          : ''
      }

      ${
        def.develop.events?.length
          ? `
            <section class="doc-section-block mn-stack mn-gap-3" id="eventos">
              <h2 class="doc-showcase-title mn-m-0">${escapeHtml(t('comp.events'))}</h2>
              ${propList(def.develop.events, prefix)}
            </section>
          `
          : ''
      }

      ${
        def.develop.notes?.length
          ? `
            <div class="mn-callout" data-mn-variant="info">
              <strong class="mn-label-large mn-emphasized">${escapeHtml(t('comp.notes'))}</strong>
              <ul class="doc-bullet-list">
                ${def.develop.notes.map((n) => `<li class="mn-body-small">${withCode(n)}</li>`).join('')}
              </ul>
            </div>
          `
          : ''
      }

      ${renderKnownIssuesBlock(def.knownIssues, 'h2')}
    `;
  } else if (tab === 'especificaciones') {
    const totalSpecs = def.specs.measurements.length + def.specs.tokens.length + (def.specs.states?.length ?? 0);

    const specGroup = (id: string, title: string, rows: readonly SpecRow[]) =>
      rows.length
        ? `
          <div class="doc-specs-group" id="${id}">
            <h3 class="doc-specs-group-head mn-m-0">
              <span>${escapeHtml(title)}</span>
              <span class="doc-specs-group-count">${rows.length}</span>
            </h3>
            ${specsTable(rows, prefix)}
          </div>
        `
        : '';

    tabContent = `
      <section class="doc-section-block" id="especificaciones-resumen">
        <div class="doc-showcase-head">
          <h2 class="doc-showcase-title mn-m-0">${escapeHtml(t('tab.especificaciones'))}</h2>
          <p class="doc-showcase-desc mn-m-0">${escapeHtml(t('comp.specsIntro'))}</p>
        </div>
      </section>

      ${renderAnatomyBlock(def.specs.anatomy)}

      <section class="doc-section-block doc-showcase-section" id="tokens-y-especificaciones">
        <div class="doc-showcase-head">
          <h2 class="doc-showcase-title mn-m-0">${escapeHtml(t('comp.specsPanelTitle'))}</h2>
          <p class="doc-showcase-desc mn-m-0">${escapeHtml(t('comp.specsPanelSubtitle'))}</p>
        </div>

        <div class="doc-specs-panel">
          <div class="doc-specs-panel-head">
            <label class="mn-search-bar doc-specs-search">
              ${icon(ICONS.search, 18)}
              <input type="search" data-doc-spec-filter placeholder="${escapeHtml(t('comp.filterSpecsPlaceholder'))}" aria-label="${escapeHtml(t('comp.filterSpecsAria'))}" />
            </label>
            <span class="doc-pill-tag mn-label-small" data-doc-spec-count>${escapeHtml(totalSpecs === 1 ? t('comp.rowOne', { count: totalSpecs }) : t('comp.rowMany', { count: totalSpecs }))}</span>
          </div>

          ${specGroup('medidas', t('comp.measurements'), def.specs.measurements)}
          ${specGroup('tokens', t('comp.tokens'), def.specs.tokens)}
          ${specGroup('estados-densidad', t('comp.statesDensity'), def.specs.states ?? [])}
        </div>
      </section>
    `;
  } else {
    tabContent = `
      <div class="doc-showcase-head">
        <h2 class="doc-showcase-title mn-m-0">${escapeHtml(t('tab.accesibilidad'))}</h2>
        <p class="doc-showcase-desc mn-m-0">${richText(t('comp.a11yIntro'))}</p>
      </div>

      <section class="doc-section-block mn-stack mn-gap-4" id="teclado">
        <h3 class="doc-a11y-subhead mn-m-0">${escapeHtml(t('comp.keyboard'))}</h3>
        ${dataTable(
          [t('table.key'), t('table.behavior')],
          def.accessibility.keyboard.map((k) => [`<kbd class="doc-kbd">${escapeHtml(k.keys)}</kbd>`, withCode(k.action)]),
          true,
        )}
      </section>

      <section class="doc-section-block mn-stack mn-gap-4" id="foco">
        <h3 class="doc-a11y-subhead mn-m-0">${escapeHtml(t('comp.focus'))}</h3>
        <ul class="doc-highlights-list">
          ${def.accessibility.focus
            .map((f) => `<li><span class="doc-star-bullet" aria-hidden="true">${icon(ICONS.sparkles, 14)}</span><span>${withCode(f)}</span></li>`)
            .join('')}
        </ul>
      </section>

      <section class="doc-section-block mn-stack mn-gap-4" id="aria">
        <h3 class="doc-a11y-subhead mn-m-0">${escapeHtml(t('comp.aria'))}</h3>
        ${dataTable(
          [t('table.part'), t('table.role'), t('table.attributes'), t('table.state')],
          def.accessibility.aria.map((a) => [
            `<strong>${escapeHtml(a.part)}</strong>`,
            `<code>${escapeHtml(a.role)}</code>`,
            `<code>${escapeHtml(a.attributes)}</code>`,
            withCode(a.state ?? '—'),
          ]),
          true,
        )}
      </section>

      <section class="doc-section-block mn-stack mn-gap-4" id="contraste-tactil">
        <h3 class="doc-a11y-subhead mn-m-0">${escapeHtml(t('comp.touchContrast'))}</h3>
        <ul class="doc-highlights-list">
          ${def.accessibility.touchAndContrast
            .map((item) => `<li><span class="doc-star-bullet" aria-hidden="true">${icon(ICONS.sparkles, 14)}</span><span>${withCode(item)}</span></li>`)
            .join('')}
        </ul>
      </section>

      <section class="doc-section-block mn-stack mn-gap-3" id="movimiento-reducido">
        <h3 class="doc-a11y-subhead mn-m-0">${escapeHtml(t('comp.reducedMotion'))}</h3>
        <p class="doc-showcase-desc mn-m-0">${withCode(def.accessibility.reducedMotion)}</p>
      </section>

      <section class="doc-section-block mn-stack mn-gap-4" id="verificacion">
        <h3 class="doc-a11y-subhead mn-m-0">${escapeHtml(t('comp.verified'))}</h3>
        <div class="mn-callout" data-mn-variant="success">
          <ul class="doc-bullet-list">
            ${def.accessibility.verified.map((v) => `<li class="mn-body-small">${withCode(v)}</li>`).join('')}
          </ul>
        </div>
        ${
          def.accessibility.considerations?.length
            ? `
              <div class="mn-callout" data-mn-variant="warning">
                <strong class="mn-label-large mn-emphasized">${escapeHtml(t('comp.considerations'))}</strong>
                <ul class="doc-bullet-list">
                  ${def.accessibility.considerations.map((c) => `<li class="mn-body-small">${withCode(c)}</li>`).join('')}
                </ul>
              </div>
            `
            : ''
        }
      </section>

      ${renderKnownIssuesBlock(def.knownIssues, 'h3')}
    `;
  }

  const artTone = componentHeroArtTone(def.category);
  const cover = isCompact ? undefined : officialCover(def.slug);

  const heroArtHtml = isCompact
    ? `
      <div class="doc-m3-hero-art doc-m3-hero-art--compact" data-art-tone="${artTone}">
        ${componentHeroBackdropPhoto(def.category, artTone, true)}
        <div class="doc-hero-compact-pill">
          <code class="doc-hero-compact-module">${escapeHtml(def.cssModule)}</code>
          <span class="doc-pill-tag mn-label-small">${escapeHtml(techLabel)}</span>
        </div>
      </div>
    `
    : `
      <div class="doc-m3-hero-art">
        <div class="doc-m3-comp-art" data-art-tone="${artTone}" data-mn-scheme="${globalScheme}">
          ${cover ? '' : componentHeroBackdropPhoto(def.category, artTone, false)}
          <div class="doc-m3-comp-inner doc-stage-shell" data-doc-stage data-mn-scheme="${globalScheme}">
            ${cover ?? def.heroPreview}
            <div class="doc-stage-tools">
              ${cover && coverPlays(def.slug) ? motionButton() : ''}
              <button
                type="button"
                class="mn-button mn-icon-button"
                data-mn-variant="standard"
                data-mn-size="xs"
                data-doc-stage-scheme
                aria-pressed="${globalScheme === 'dark' ? 'true' : 'false'}"
                aria-label="${escapeHtml(t('code.invertHeroAria'))}"
                title="${escapeHtml(t('code.invertHeroTitle'))}"
              >
                ${icon(globalScheme === 'dark' ? ICONS.light : ICONS.dark, 18)}
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

  return `
    <header class="doc-m3-hero doc-m3-hero--comp${isCompact ? ' doc-m3-hero--compact' : ''}" data-doc-hero>
      <div class="doc-m3-hero-copy">
        <span class="doc-m3-hero-eyebrow">${metaParts}</span>
        <h1 class="doc-m3-hero-title ${isLongTitle ? 'doc-m3-hero-title--compact' : ''}">${escapeHtml(def.title)}</h1>
        <p class="doc-m3-hero-desc">${escapeHtml(def.summary)}</p>
        ${quickToolsHtml}
      </div>
      ${heroArtHtml}
    </header>

    <nav class="doc-comp-tabs" data-doc-hero aria-label="${escapeHtml(t('comp.tabsAria'))}">
      <div class="doc-pill-tabs" style="--doc-tabs: ${tabs.length}">
        ${tabs.map(
          (tabDef) => `
            <a
              href="${tabLink(tabDef.id)}"
              class="doc-pill-tab"
              aria-current="${tabDef.id === tab ? 'page' : 'false'}"
              aria-label="${escapeHtml(translateTab(tabDef.id))}"
            >
              ${icon(TAB_ICONS[tabDef.id], 20)}
              <span class="doc-tab-label-long">${escapeHtml(translateTab(tabDef.id))}</span>
              <span class="doc-tab-label-short" aria-hidden="true">${escapeHtml(translateTabShort(tabDef.id))}</span>
            </a>
          `,
        ).join('')}
      </div>
    </nav>

    <div class="doc-tab-body" data-tab="${tab}">
      ${tabContent}
    </div>
  `;
}

const COPY_RESTORE_TIMERS = new WeakMap<HTMLButtonElement, ReturnType<typeof setTimeout>>();

/** Flashes an inline "Copiado" / "Copied" check state on a copy button for 1.8s. */
export function flashCopiedButton(btn: HTMLButtonElement): void {
  const prevTimer = COPY_RESTORE_TIMERS.get(btn);
  if (prevTimer) clearTimeout(prevTimer);
  if (!btn.dataset.origHtml) {
    btn.dataset.origHtml = btn.innerHTML;
  }
  if (!btn.dataset.origTitle) {
    btn.dataset.origTitle = btn.getAttribute('title') ?? '';
  }
  if (!btn.dataset.origAriaLabel) {
    btn.dataset.origAriaLabel = btn.getAttribute('aria-label') ?? '';
  }
  const copiedLabel = t('code.copied');
  btn.setAttribute('data-doc-copied', 'true');
  if (btn.classList.contains('mn-icon-button')) {
    btn.innerHTML = icon(ICONS.check, 15);
    btn.setAttribute('title', copiedLabel);
    btn.setAttribute('aria-label', copiedLabel);
  } else {
    btn.innerHTML = `${icon(ICONS.check, 15)} <span>${escapeHtml(copiedLabel)}</span>`;
  }
  const timer = setTimeout(() => {
    if (btn.dataset.origHtml) btn.innerHTML = btn.dataset.origHtml;
    if (btn.dataset.origTitle) btn.setAttribute('title', btn.dataset.origTitle);
    else btn.removeAttribute('title');
    if (btn.dataset.origAriaLabel) btn.setAttribute('aria-label', btn.dataset.origAriaLabel);
    btn.removeAttribute('data-doc-copied');
    COPY_RESTORE_TIMERS.delete(btn);
  }, 1800);
  COPY_RESTORE_TIMERS.set(btn, timer);
}

/** Wires copy buttons, inline "Copiado" feedback, per-stage Light/Dark toggles, spec filters, and catalog filters. */
export function bindTemplateInteractions(
  container: HTMLElement,
  getPrefix: () => string,
  getGlobalScheme: () => 'light' | 'dark',
): () => void {
  let activeCatalogCat = 'all';
  let activeCatalogTech = 'all';
  let activeCatalogQuery = '';

  const applyCatalogFilters = () => {
    const root = container.querySelector<HTMLElement>('[data-doc-catalog-root]');
    if (!root) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-doc-comp-card]'));
    const total = cards.length;
    let shown = 0;

    for (const card of cards) {
      const cat = card.dataset.cat ?? '';
      const tech = card.dataset.tech ?? '';
      const haystack = card.dataset.search ?? '';
      const matchCat = activeCatalogCat === 'all' || cat === activeCatalogCat;
      const matchTech = activeCatalogTech === 'all' || tech === activeCatalogTech;
      const matchQuery = !activeCatalogQuery || haystack.includes(activeCatalogQuery);
      const visible = matchCat && matchTech && matchQuery;
      card.hidden = !visible;
      if (visible) shown += 1;
    }

    root.querySelectorAll<HTMLElement>('[data-doc-catalog-section]').forEach((sec) => {
      const visibleInSec = sec.querySelectorAll<HTMLElement>('[data-doc-comp-card]:not([hidden])').length;
      sec.hidden = visibleInSec === 0;
      const catCountEl = sec.querySelector<HTMLElement>('[data-doc-cat-count]');
      if (catCountEl) {
        catCountEl.textContent =
          visibleInSec === 1
            ? t('catalog.countOne', { count: visibleInSec })
            : t('catalog.countMany', { count: visibleInSec });
      }
    });

    const countEl = container.querySelector<HTMLElement>('[data-doc-catalog-count]');
    if (countEl) countEl.textContent = t('catalog.resultsCount', { shown, total });
    const emptyEl = container.querySelector<HTMLElement>('[data-doc-catalog-empty]');
    if (emptyEl) emptyEl.hidden = shown > 0;
  };

  const onClick = async (e: MouseEvent) => {
    const target = e.target as Element | null;

    const codeToggleBtn = target?.closest?.<HTMLButtonElement>('[data-doc-code-toggle]');
    if (codeToggleBtn && container.contains(codeToggleBtn)) {
      const frame = codeToggleBtn.closest<HTMLElement>('.doc-showcase-frame');
      const details = frame?.querySelector<HTMLDetailsElement>('details.doc-code-details');
      if (frame && details) {
        const nextOpen = !details.open;
        details.open = nextOpen;
        syncShowcaseCodeState(frame, nextOpen);
      }
      return;
    }

    const copyBtn = target?.closest?.<HTMLButtonElement>('[data-doc-copy]');
    if (copyBtn && container.contains(copyBtn)) {
      const raw = decodeURIComponent(copyBtn.dataset.docCopy ?? '');
      const lang = copyBtn.dataset.docLang;
      const text = formatCodeForPrefix(raw, getPrefix(), lang);
      try {
        await navigator.clipboard.writeText(text);
        flashCopiedButton(copyBtn);
        showSnackbar(t('code.copySuccess'), { durationMs: 1800, immediate: true });
      } catch {
        showSnackbar(t('code.copyError'), { durationMs: 2000, immediate: true });
      }
      return;
    }

    const schemeBtn = target?.closest?.<HTMLButtonElement>('[data-doc-stage-scheme]');
    if (schemeBtn && container.contains(schemeBtn)) {
      const shell =
        schemeBtn.closest<HTMLElement>('.doc-stage-shell') ??
        schemeBtn.closest('.doc-showcase-frame')?.querySelector<HTMLElement>('.doc-stage-shell');
      const stage = shell?.matches('[data-doc-stage]')
        ? shell
        : shell?.querySelector<HTMLElement>('[data-doc-stage]');
      if (stage) {
        const current = stage.getAttribute('data-mn-scheme') ?? getGlobalScheme();
        const next = current === 'dark' ? 'light' : 'dark';
        stage.setAttribute('data-mn-scheme', next);
        stage.setAttribute('data-doc-scheme-pinned', 'true');
        if (shell && shell !== stage) shell.setAttribute('data-mn-scheme', next);
        const compArt = shell?.closest<HTMLElement>('.doc-m3-comp-art');
        if (compArt) compArt.setAttribute('data-mn-scheme', next);
        schemeBtn.setAttribute('aria-pressed', String(next === 'dark'));
        schemeBtn.innerHTML = icon(next === 'dark' ? ICONS.light : ICONS.dark, 18);
      }
      return;
    }

    const jumpBtn = target?.closest?.<HTMLElement>('[data-doc-jump]');
    if (jumpBtn && container.contains(jumpBtn)) {
      const dest = container.querySelector<HTMLElement>(`#${CSS.escape(jumpBtn.dataset.docJump ?? '')}`);
      dest?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const catChip = target?.closest?.<HTMLButtonElement>('[data-doc-catalog-cat]');
    if (catChip && container.contains(catChip)) {
      activeCatalogCat = catChip.dataset.docCatalogCat ?? 'all';
      container.querySelectorAll<HTMLButtonElement>('[data-doc-catalog-cat]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === catChip));
      });
      applyCatalogFilters();
      return;
    }

    const techBtn = target?.closest?.<HTMLButtonElement>('[data-doc-catalog-tech]');
    if (techBtn && container.contains(techBtn)) {
      activeCatalogTech = techBtn.dataset.docCatalogTech ?? 'all';
      container.querySelectorAll<HTMLButtonElement>('[data-doc-catalog-tech]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === techBtn));
      });
      applyCatalogFilters();
      return;
    }

    const viewBtn = target?.closest?.<HTMLButtonElement>('[data-doc-catalog-view]');
    if (viewBtn && container.contains(viewBtn)) {
      const mode = viewBtn.dataset.docCatalogView === 'list' ? 'list' : 'grid';
      container.querySelectorAll<HTMLButtonElement>('[data-doc-catalog-view]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b === viewBtn));
      });
      container.querySelector<HTMLElement>('[data-doc-catalog-root]')?.setAttribute('data-view', mode);
      return;
    }

    const resetBtn = target?.closest?.<HTMLButtonElement>('[data-doc-catalog-reset]');
    if (resetBtn && container.contains(resetBtn)) {
      activeCatalogCat = 'all';
      activeCatalogTech = 'all';
      activeCatalogQuery = '';
      const searchEl = container.querySelector<HTMLInputElement>('[data-doc-catalog-search]');
      if (searchEl) searchEl.value = '';
      container.querySelectorAll<HTMLButtonElement>('[data-doc-catalog-cat]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.docCatalogCat === 'all'));
      });
      container.querySelectorAll<HTMLButtonElement>('[data-doc-catalog-tech]').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.docCatalogTech === 'all'));
      });
      applyCatalogFilters();
    }
  };

  const onInput = (e: Event) => {
    const target = e.target as Element | null;

    const specInput = target?.closest?.<HTMLInputElement>('[data-doc-spec-filter]');
    if (specInput && container.contains(specInput)) {
      const q = specInput.value.trim().toLowerCase();
      let visible = 0;
      container.querySelectorAll<HTMLTableRowElement>('.doc-table tbody tr').forEach((tr) => {
        const match = !q || (tr.textContent ?? '').toLowerCase().includes(q);
        tr.hidden = !match;
        if (match) visible++;
      });
      const counter = container.querySelector<HTMLElement>('[data-doc-spec-count]');
      if (counter) {
        counter.textContent = visible === 1 ? t('comp.rowOne', { count: visible }) : t('comp.rowMany', { count: visible });
      }
      return;
    }

    const catalogInput = target?.closest?.<HTMLInputElement>('[data-doc-catalog-search]');
    if (catalogInput && container.contains(catalogInput)) {
      activeCatalogQuery = catalogInput.value.trim().toLowerCase();
      applyCatalogFilters();
    }
  };

  const syncShowcaseCodeState = (frame: HTMLElement, open: boolean) => {
    frame.setAttribute('data-code-open', String(open));
    const toggleBtn = frame.querySelector<HTMLButtonElement>('[data-doc-code-toggle]');
    if (toggleBtn) {
      const label = open ? t('code.hide') : t('code.show');
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.setAttribute('aria-label', label);
      toggleBtn.setAttribute('title', label);
    }
  };

  const onToggle = (e: Event) => {
    const details = e.target as HTMLDetailsElement | null;
    if (!details || !details.matches('details.doc-code-details')) return;
    const frame = details.closest<HTMLElement>('.doc-showcase-frame');
    if (frame && container.contains(frame)) {
      syncShowcaseCodeState(frame, details.open);
    }
  };

  container.addEventListener('click', onClick);
  container.addEventListener('input', onInput);
  container.addEventListener('toggle', onToggle, true);
  const freeBoards = bindBoards(container);
  const freeBackdrops = bindBackdrops(container);
  return () => {
    freeBoards();
    freeBackdrops();
    container.removeEventListener('click', onClick);
    container.removeEventListener('input', onInput);
    container.removeEventListener('toggle', onToggle, true);
  };
}

/** Changes the code of a demo when one of its options does. */
export function showCode(container: HTMLElement, code: string, prefix: string): void {
  const raw = encodeURIComponent(code.trim());
  for (const el of container.querySelectorAll<HTMLElement>('[data-doc-code]')) el.dataset.docCode = raw;
  for (const el of container.querySelectorAll<HTMLElement>('[data-doc-copy]')) el.dataset.docCopy = raw;
  syncAllCodeBlocks(container, prefix);
}

/** Writes every `[data-doc-code]` block on screen again, with the chosen prefix and its colors. */
export function syncAllCodeBlocks(container: ParentNode, prefix: string): void {
  container.querySelectorAll<HTMLElement>('[data-doc-code]').forEach((el) => {
    const raw = decodeURIComponent(el.dataset.docCode ?? '');
    const lang = el.dataset.docLang;
    const formatted = formatCodeForPrefix(raw, prefix, lang);
    el.innerHTML = highlightCode(formatted, lang);
  });
}
