/** Live versions of the pictures of m3.material.io: component covers and usage figures. */
import { ICONS, icon } from '../../icons.ts';
import { getLang, t } from '../i18n.ts';
import { motionButton } from './autoplay.ts';
import { guidePlays, PLAYS } from './plays.ts';
import { buttonGroups } from './button-groups.ts';
import { buttons } from './buttons.ts';
import { extendedFabs } from './extended-fabs.ts';
import { fabMenuGuide } from './fab-menu.ts';
import { fabs } from './fabs.ts';
import { iconButtons } from './icon-buttons.ts';
import { splitButtons } from './split-buttons.ts';
import { toolbars } from './toolbars.ts';
import { badges } from './badges.ts';
import { progress } from './progress.ts';
import { snackbar } from './snackbar.ts';
import { tooltips } from './tooltips.ts';
import { cards } from './cards.ts';
import { carousel } from './carousel.ts';
import { dialogs } from './dialogs.ts';
import { sheets } from './sheets.ts';
import { lists } from './lists.ts';
import { dividers } from './dividers.ts';
import { appBars } from './app-bars.ts';
import { navigationBar } from './navigation-bar.ts';
import { navigationDrawer } from './navigation-drawer.ts';
import { tabsGuide } from './tabs.ts';
import { checkbox } from './checkbox.ts';
import { switchGuide } from './switch.ts';
import { chipsGuide } from './chips.ts';
import { menus } from './menus.ts';
import { sliders } from './sliders.ts';
import { dateTimePickers } from './date-time-pickers.ts';
import { textFields } from './text-fields.ts';
import { search } from './search.ts';
import type { OfficialFigure, OfficialGuide } from './types.ts';

export type { OfficialFigure, OfficialGuide } from './types.ts';
export { motionButton };
export { mountOfficial } from './behavior.ts';

export const OFFICIAL_GUIDES: readonly OfficialGuide[] = [buttons, iconButtons, buttonGroups, splitButtons, fabs, extendedFabs, fabMenuGuide, toolbars, badges, progress, snackbar, tooltips, cards, carousel, dialogs, sheets, lists, dividers, appBars, navigationBar, navigationDrawer, tabsGuide, checkbox, switchGuide, chipsGuide, menus, sliders, dateTimePickers, textFields, search];

const BY_SLUG = new Map(OFFICIAL_GUIDES.map((guide) => [guide.slug, guide]));

export const officialGuide = (slug: string): OfficialGuide | undefined => BY_SLUG.get(slug);
/** Whether the component has a guidelines tab. */
export const hasGuide = (slug: string): boolean => (BY_SLUG.get(slug)?.sections.length ?? 0) > 0;
export const officialCover = (slug: string): string | undefined => BY_SLUG.get(slug)?.cover?.();
/** Whether the cover moves on its own, and needs a button to stop it. */
export const coverPlays = (slug: string): boolean => PLAYS[slug]?.cover !== undefined;

const BARS = {
  do: { path: ICONS.check, key: 'comp.guideline.do' },
  dont: { path: ICONS.cancel, key: 'comp.guideline.dont' },
  caution: { path: ICONS.warning, key: 'comp.guideline.caution' },
} as const;

const slugify = (text: string): string =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function renderFigure(figure: OfficialFigure): string {
  const caption = getLang() === 'en' ? figure.en : figure.es;
  const verdict = figure.kind && BARS[figure.kind];
  const reset = t('comp.guideline.reset');
  return `
    <figure class="of-fig${figure.wide ? ' of-fig--wide' : ''}" data-figure="${figure.id}"${figure.kind ? ` data-kind="${figure.kind}"` : ''}>
      <div class="of-stage" data-of data-bg="${figure.bg ?? 'tone'}"${figure.dark ? ' data-mn-scheme="dark"' : ''}${figure.rtl ? ' dir="rtl"' : ''} style="--of-h: ${figure.h ?? 300}px">
        <div class="of-scene">${figure.scene()}</div>
        <button type="button" class="mn-button mn-icon-button of-reset" data-mn-variant="tonal" data-mn-size="xs" data-of-reset hidden aria-label="${reset}" title="${reset}">${icon(ICONS.refresh, 20)}</button>
      </div>
      <figcaption>
        ${verdict ? `<span class="doc-guideline-bar doc-guideline-bar--${figure.kind}">${icon(verdict.path, 16)}<span>${t(verdict.key)}</span></span>` : ''}
        <span class="of-caption">${caption}</span>
      </figcaption>
    </figure>`;
}

/** Body of the guidelines tab. */
export function renderGuide(slug: string): string {
  const guide = BY_SLUG.get(slug);
  if (!guide) return '';
  const en = getLang() === 'en';
  return guide.sections
    .map((section, i) => {
      const title = en ? section.en : section.es;
      return `
      <section class="doc-section-block doc-showcase-section" id="guia-${slugify(title)}">
        <div class="doc-showcase-head"><h2 class="doc-showcase-title mn-m-0">${title}</h2>${i || !guidePlays(slug) ? '' : motionButton(true)}</div>
        <div class="of-grid">${section.figures.map(renderFigure).join('')}</div>
      </section>`;
    })
    .join('');
}
