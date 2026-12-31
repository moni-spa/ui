/**
 * Estilos (Styles) documentation section — 8 interactive bilingual ES/EN pages for Moni UI:
 * Overview, Color (61 roles + OKLCH vs `<mn-theme>`), Typography (30 roles + helpers),
 * Shapes (10 corner tokens + 35 morphing shapes), Motion (12 `linear()` springs race track),
 * Elevation & surfaces, Spacing/density & layout, Icons (29 built-in SVG registry + RTL).
 */

import {
  compileSpring,
  getIconPath,
  getWindowSizeClass,
  listRegisteredIcons,
  M3E_SHAPE_NAMES,
  M3E_SHAPES,
  M3E_SPRINGS,
  morphShapesToPolygon,
  morphShapesToSvgPath,
  observeWindowSizeClass,
  showSnackbar,
  transformCssPrefix,
  type M3EShapeName,
} from '../../../packages/core/src/index.ts';
import {
  generateThemeTokens,
  THEME_VARIANTS,
  type ThemeVariant,
} from '../../../packages/theme/src/index.ts';
import { icon, ICONS } from '../icons.ts';
import { COLOR_GROUPS } from './color-roles.ts';
import { isEnglish } from './i18n.ts';
import { mediaImg } from './media.ts';
import { renderReference } from './reference.ts';
import { photoBlock, px } from './scene.ts';
import {
  codeBlock,
  codeTabsCard,
  dataTable,
  docHero,
  escapeHtml,
  formatCodeForPrefix,
  hubCardGrid,
  propList,
  routeHref,
  showcaseCard,
  withCode,
} from './templates.ts';
import type { DocPage } from './types.ts';

/* -------------------------------------------------------------------------- */
/* Shared clipboard helper                                                    */
/* -------------------------------------------------------------------------- */

const copiedBtnState = new WeakMap<HTMLButtonElement, { html: string; timer: ReturnType<typeof setTimeout> }>();

function flashCopied(btn: HTMLButtonElement | null, label = 'Copiado'): void {
  if (!btn) return;
  const prev = copiedBtnState.get(btn);
  const originalHtml = prev ? prev.html : btn.innerHTML;
  if (prev) clearTimeout(prev.timer);
  btn.innerHTML = `${icon(ICONS.check, 15)} ${escapeHtml(label)}`;
  const timer = setTimeout(() => {
    btn.innerHTML = originalHtml;
    copiedBtnState.delete(btn);
  }, 1800);
  copiedBtnState.set(btn, { html: originalHtml, timer });
}

async function copyText(text: string, label = `Copiado "${text}"`): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    showSnackbar(label, { durationMs: 1800 });
  } catch {
    showSnackbar(text, { durationMs: 2000 });
  }
}

/* -------------------------------------------------------------------------- */
/* Static reference datasets (aligned 1:1 with core CSS & theme tokens)       */
/* -------------------------------------------------------------------------- */

const TOTAL_COLOR_ROLES = COLOR_GROUPS.reduce((sum, g) => sum + g.roles.length, 0);
const SOLID_COLOR_ROLES = COLOR_GROUPS.reduce((sum, g) => sum + g.roles.filter(([, fg]) => fg !== 'chip').length, 0);
const CHIP_COLOR_ROLES = TOTAL_COLOR_ROLES - SOLID_COLOR_ROLES;

const SEED_SWATCHES: ReadonlyArray<readonly [hex: string, nameEs: string, nameEn: string]> = [
  ['#006874', 'Turquesa', 'Teal'],
  ['#2E6C00', 'Bosque', 'Forest'],
  ['#B3261E', 'Carmesí', 'Crimson'],
  ['#005AC1', 'Cobalto', 'Cobalt'],
  ['#6750A4', 'Violeta', 'Violet'],
];

const VARIANT_NOTES: Record<ThemeVariant, readonly [es: string, en: string]> = {
  expressive: ['Colores vivos que se alejan del original. Es la de serie.', 'Lively colors that move away from the original. The default.'],
  'tonal-spot': ['Suave y equilibrada, la clásica de Material You.', 'Soft and balanced, the Material You classic.'],
  vibrant: ['El color elegido, con más intensidad.', 'The chosen color, turned up.'],
  neutral: ['Casi gris, con un toque de color.', 'Almost gray, with a hint of color.'],
  monochrome: ['Solo blanco, negro y grises.', 'Black, white and grays only.'],
  fidelity: ['El color elegido, tal cual.', 'The chosen color, exactly as it is.'],
  content: ['Para colores que salen de una foto o una portada.', 'For colors taken from a photo or a cover.'],
  rainbow: ['Un acento distinto para cada uso.', 'A different accent for each use.'],
  'fruit-salad': ['Acentos juguetones y muy distintos entre sí.', 'Playful accents, far from one another.'],
};

interface TypeRoleDef {
  readonly cls: string;
  readonly label: string;
  readonly sizeRem: string;
  readonly sizePx: string;
  readonly lineRem: string;
  readonly linePx: string;
  readonly tracking: string;
  readonly weight: string;
  readonly emphWeight: string;
  readonly family: 'brand' | 'plain';
}

const TYPE_ROLES: readonly TypeRoleDef[] = [
  { cls: 'display-large', label: 'Display Large', sizeRem: '3.5625rem', sizePx: '57px', lineRem: '4rem', linePx: '64px', tracking: '-0.015625rem', weight: '400', emphWeight: '500', family: 'brand' },
  { cls: 'display-medium', label: 'Display Medium', sizeRem: '2.8125rem', sizePx: '45px', lineRem: '3.25rem', linePx: '52px', tracking: '0rem', weight: '400', emphWeight: '500', family: 'brand' },
  { cls: 'display-small', label: 'Display Small', sizeRem: '2.25rem', sizePx: '36px', lineRem: '2.75rem', linePx: '44px', tracking: '0rem', weight: '400', emphWeight: '500', family: 'brand' },
  { cls: 'headline-large', label: 'Headline Large', sizeRem: '2rem', sizePx: '32px', lineRem: '2.5rem', linePx: '40px', tracking: '0rem', weight: '400', emphWeight: '500', family: 'brand' },
  { cls: 'headline-medium', label: 'Headline Medium', sizeRem: '1.75rem', sizePx: '28px', lineRem: '2.25rem', linePx: '36px', tracking: '0rem', weight: '400', emphWeight: '500', family: 'brand' },
  { cls: 'headline-small', label: 'Headline Small', sizeRem: '1.5rem', sizePx: '24px', lineRem: '2rem', linePx: '32px', tracking: '0rem', weight: '400', emphWeight: '500', family: 'brand' },
  { cls: 'title-large', label: 'Title Large', sizeRem: '1.375rem', sizePx: '22px', lineRem: '1.75rem', linePx: '28px', tracking: '0rem', weight: '400', emphWeight: '500', family: 'brand' },
  { cls: 'title-medium', label: 'Title Medium', sizeRem: '1rem', sizePx: '16px', lineRem: '1.5rem', linePx: '24px', tracking: '0.009375rem', weight: '500', emphWeight: '600', family: 'plain' },
  { cls: 'title-small', label: 'Title Small', sizeRem: '0.875rem', sizePx: '14px', lineRem: '1.25rem', linePx: '20px', tracking: '0.00625rem', weight: '500', emphWeight: '600', family: 'plain' },
  { cls: 'body-large', label: 'Body Large', sizeRem: '1rem', sizePx: '16px', lineRem: '1.5rem', linePx: '24px', tracking: '0.03125rem', weight: '400', emphWeight: '500', family: 'plain' },
  { cls: 'body-medium', label: 'Body Medium', sizeRem: '0.875rem', sizePx: '14px', lineRem: '1.25rem', linePx: '20px', tracking: '0.015625rem', weight: '400', emphWeight: '500', family: 'plain' },
  { cls: 'body-small', label: 'Body Small', sizeRem: '0.75rem', sizePx: '12px', lineRem: '1rem', linePx: '16px', tracking: '0.025rem', weight: '400', emphWeight: '500', family: 'plain' },
  { cls: 'label-large', label: 'Label Large', sizeRem: '0.875rem', sizePx: '14px', lineRem: '1.25rem', linePx: '20px', tracking: '0.00625rem', weight: '500', emphWeight: '600', family: 'plain' },
  { cls: 'label-medium', label: 'Label Medium', sizeRem: '0.75rem', sizePx: '12px', lineRem: '1rem', linePx: '16px', tracking: '0.03125rem', weight: '500', emphWeight: '600', family: 'plain' },
  { cls: 'label-small', label: 'Label Small', sizeRem: '0.6875rem', sizePx: '11px', lineRem: '1rem', linePx: '16px', tracking: '0.03125rem', weight: '500', emphWeight: '600', family: 'plain' },
];

const CORNER_SCALE: ReadonlyArray<{
  token: string;
  value: string;
  helper: string;
}> = [
  { token: 'shape-none', value: '0px', helper: 'round-none' },
  { token: 'shape-xs', value: '4px', helper: 'round-xs' },
  { token: 'shape-sm', value: '8px', helper: 'round-sm' },
  { token: 'shape-md', value: '12px', helper: 'round-md' },
  { token: 'shape-lg', value: '16px', helper: 'round-lg' },
  { token: 'shape-lg-inc', value: '20px', helper: 'round-lg-inc' },
  { token: 'shape-xl', value: '28px', helper: 'round-xl' },
  { token: 'shape-xl-inc', value: '32px', helper: 'round-xl-inc' },
  { token: 'shape-xxl', value: '48px', helper: 'round-xxl' },
  { token: 'shape-full', value: '9999px', helper: 'round-full' },
];

const SPACE_TOKENS: ReadonlyArray<readonly [name: string, px: string]> = [
  ['space-0', '0px'],
  ['space-0-5', '2px'],
  ['space-1', '4px'],
  ['space-1-5', '6px'],
  ['space-2', '8px'],
  ['space-3', '12px'],
  ['space-4', '16px'],
  ['space-5', '20px'],
  ['space-6', '24px'],
  ['space-8', '32px'],
  ['space-10', '40px'],
  ['space-12', '48px'],
  ['space-16', '64px'],
];

const ELEVATION_SPECS: ReadonlyArray<readonly [lvl: number, dp: string, surface: string, shadow: string]> = [
  [0, '0dp', 'surface', 'none'],
  [1, '1dp', 'surface-container-low', '0 1px 2px · 0 1px 3px 1px'],
  [2, '3dp', 'surface-container', '0 1px 2px · 0 2px 6px 2px'],
  [3, '6dp', 'surface-container-high', '0 1px 3px · 0 4px 8px 3px'],
  [4, '8dp', 'surface-container-highest', '0 2px 3px · 0 6px 10px 4px'],
  [5, '12dp', 'surface-container-highest', '0 4px 4px · 0 8px 12px 6px'],
];

const DENSITY_HEIGHTS: Record<string, { btnS: number; btnM: number; field: number; chip: number; list: number; label: string; labelEn: string }> = {
  '0': { btnS: 40, btnM: 56, field: 56, chip: 32, list: 56, label: 'Normal (0)', labelEn: 'Default (0)' },
  '-1': { btnS: 36, btnM: 52, field: 52, chip: 30, list: 52, label: 'Compacta (-1)', labelEn: 'Compact (-1)' },
  '-2': { btnS: 32, btnM: 48, field: 48, chip: 28, list: 48, label: 'Densa (-2)', labelEn: 'Dense (-2)' },
  '-3': { btnS: 32, btnM: 48, field: 48, chip: 28, list: 44, label: 'Muy densa (-3)', labelEn: 'Very dense (-3)' },
};

/* -------------------------------------------------------------------------- */
/* 8 Documentation Pages (`section: 'estilos'`)                               */
/* -------------------------------------------------------------------------- */

export const STYLE_PAGES: readonly DocPage[] = [
  /* ======================================================================== */
  /* 1. Estilos — Hub resumen                                                 */
  /* ======================================================================== */
  {
    route: 'estilos',
    section: 'estilos',
    title: 'Estilos',
    titleEn: 'Styles',
    shortTitle: 'Resumen',
    shortTitleEn: 'Overview',
    icon: ICONS.palette,
    summary: 'Color, tipografía, formas, movimiento, elevación, espaciado e iconos.',
    summaryEn: 'Color, typography, shapes, motion, elevation, spacing, and icons.',
    keywords: ['estilos', 'styles', 'fundamentos', 'foundations', 'tokens', 'design system', 'layers'],
    keywordsEn: ['styles', 'foundations', 'tokens', 'design system', 'layers', 'theme', 'color', 'typography'],
    hideToc: true,
    render: (ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const p = ctx.getCodePrefix();
      const iconCount = listRegisteredIcons().length;
      return `
        ${docHero(
          tr('Estilos', 'Styles'),
          tr('Sistema de estilos', 'Style system'),
          tr(
            'Fundamentos visuales de color, tipografía, forma, movimiento y espacio.',
            'Visual foundations for color, typography, shape, motion, and space.',
          ),
          `
            <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" data-open-studio>
              ${icon(ICONS.palette, 18)} ${tr('Abrir Theme Studio', 'Open Theme Studio')}
            </button>
            <a href="${routeHref('estilos/color')}" class="mn-button" data-mn-variant="tonal" data-mn-size="s">${tr('Explorar color', 'Explore color')}</a>
          `,
        )}

        <section class="doc-section-block mn-stack mn-gap-4" id="explorar-estilos">
          <h2 class="doc-showcase-title mn-m-0">${tr('Explorar estilos', 'Explore styles')}</h2>
          ${hubCardGrid(
          [
            {
              route: 'estilos/color',
              title: tr('Color', 'Color'),
              description: tr(
                'Una paleta que nace de un solo color, en claro y en oscuro.',
                'A palette that grows from one color, in light and dark.',
              ),
              icon: ICONS.color,
              badge: tr('61 roles', '61 roles'),
            },
            {
              route: 'estilos/tipografia',
              title: tr('Tipografía', 'Typography'),
              description: tr(
                'Tamaños para titulares, texto y etiquetas.',
                'Sizes for headlines, body text and labels.',
              ),
              icon: ICONS.type,
              badge: tr('30 estilos', '30 styles'),
            },
            {
              route: 'estilos/formas',
              title: tr('Formas', 'Shapes'),
              description: tr(
                'Esquinas redondeadas y 35 formas que se transforman.',
                'Rounded corners and 35 shapes that change into one another.',
              ),
              icon: ICONS.shapes,
              badge: tr('35 formas', '35 shapes'),
            },
            {
              route: 'estilos/movimiento',
              title: tr('Movimiento', 'Motion'),
              description: tr(
                'Resortes que dan vida a cada cambio, con rebote o sin él.',
                'Springs that bring each change to life, with or without bounce.',
              ),
              icon: ICONS.motion,
              badge: tr('12 resortes', '12 springs'),
            },
            {
              route: 'estilos/elevacion',
              title: tr('Elevación y superficies', 'Elevation & surfaces'),
              description: tr(
                'Qué queda por encima de qué: tonos, sombras y velos.',
                'What sits above what: tones, shadows and scrims.',
              ),
              icon: ICONS.layers,
              badge: tr('Niveles 0–5', 'Levels 0–5'),
            },
            {
              route: 'estilos/espaciado-densidad',
              title: tr('Espaciado y densidad', 'Spacing & density'),
              description: tr(
                'El aire entre las cosas, tres niveles más compactos y una rejilla.',
                'The room between things, three tighter levels and a grid.',
              ),
              icon: ICONS.grid,
              badge: tr('12 columnas', '12 columns'),
            },
            {
              route: 'estilos/iconos',
              title: tr('Iconos', 'Icons'),
              description: tr(
                `Los ${iconCount} iconos incluidos, listos para buscar y copiar.`,
                `The ${iconCount} included icons, ready to search and copy.`,
              ),
              icon: ICONS.sparkles,
              badge: tr(`${iconCount} iconos`, `${iconCount} icons`),
            },
            {
              route: 'estilos/clases-y-variables',
              title: tr('Clases y variables', 'Classes and variables'),
              description: tr(
                'Todos los nombres del CSS, con un buscador.',
                'Every name of the CSS, with a search box.',
              ),
              icon: ICONS.code,
              badge: tr('Referencia', 'Reference'),
            },
          ],
          250,
        )}
        </section>

        <section class="doc-section-block mn-stack mn-gap-4" id="hojas-de-estilo">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('Hojas de estilo', 'Stylesheets')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr(
              'Con la primera basta. Las otras se cargan solo si las usas.',
              'The first one is enough. Load the others only if you use them.',
            )}</p>
          </div>
          ${codeBlock(
            `@import '@moni-labs/ui/styles';
@import '@moni-labs/ui/styles/utilities';
@import '@moni-labs/ui/styles/components/grid-12.min.css';
@import '@moni-labs/ui/styles/components/media.min.css';`,
            p,
            'CSS',
          )}
          ${propList(
            [
              {
                name: '@moni-labs/ui/styles',
                description: tr('Colores, textos, superficies, filas, rejillas y todos los componentes.', 'Colors, text, surfaces, rows, grids, and every component.'),
              },
              {
                name: '@moni-labs/ui/styles/utilities',
                description: tr(
                  '[Más clases sueltas](#/estilos/clases-y-variables): espacio por lados, bordes, desplazamiento, posición y opacidad.',
                  '[More utility classes](#/estilos/clases-y-variables): room at each side, borders, scrolling, position, and opacity.',
                ),
              },
              {
                name: 'grid-12.min.css',
                description: tr('La rejilla de 12 columnas.', 'The 12-column grid.'),
              },
              {
                name: 'media.min.css',
                description: tr('Fotos con una proporción fija, paneles de cristal y el velo para leer un texto sobre una foto.', 'Photos with a fixed ratio, glass panels, and the veil to read text on a photo.'),
              },
            ],
            p,
          )}
        </section>
      `;
    },
    mount: (container, ctx) => {
      const onClick = (e: MouseEvent) => {
        if ((e.target as Element | null)?.closest('[data-open-studio]')) ctx.openThemeStudio();
      };
      container.addEventListener('click', onClick);
      return () => container.removeEventListener('click', onClick);
    },
  },

  /* ======================================================================== */
  /* 2. Styles / Color                                                        */
  /* ======================================================================== */
  {
    route: 'estilos/color',
    section: 'estilos',
    group: 'Fundamentos',
    groupEn: 'Foundations',
    title: 'Color',
    titleEn: 'Color',
    icon: ICONS.color,
    summary: 'Qué dice cada color, cómo usarlo en tu CSS, zonas con otro tema y contraste.',
    summaryEn: 'What each color says, how to use it in your CSS, areas with another theme, and contrast.',
    keywords: ['color', 'paleta', 'roles', 'claro', 'oscuro', 'light-dark', 'contraste', 'variante', 'seed', 'mn-theme'],
    keywordsEn: ['color', 'palette', 'roles', 'light', 'dark', 'light-dark', 'contrast', 'variant', 'seed', 'mn-theme'],
    render: (ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          tr('Estilos · Fundamentos', 'Styles · Foundations'),
          'Color',
          tr(
            'Cada color tiene un papel. Elige por el papel y el tema hará el resto, en claro y en oscuro.',
            'Every color has a role. Pick the role and the theme does the rest, in light and dark.',
          ),
          `
            <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" data-open-studio>
              ${icon(ICONS.palette, 18)} ${tr('Probar mi color', 'Try my color')}
            </button>
          `,
        )}

        <section class="doc-section-block mn-stack mn-gap-4" id="vista-previa-roles">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('Para qué sirve cada uno', 'What each one is for')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr('Tres acentos para guiar la mirada y cuatro colores que siempre dicen lo mismo.', 'Three accents to guide the eye and four colors that always say the same thing.')}</p>
          </div>
          <div class="mn-grid" style="--mn-grid-min: min(220px, 100%); gap: 14px">
            ${(
              [
                ['primary', tr('Primario', 'Primary'), tr('Lo más importante de la pantalla.', 'The most important thing on screen.'), `<span class="mn-button" data-mn-variant="filled" data-mn-size="s">${tr('Reservar', 'Book')}</span>`],
                ['secondary', tr('Secundario', 'Secondary'), tr('Lo que está elegido o acompaña.', 'What is selected or plays along.'), `<span class="mn-row mn-label-large" style="gap: 8px; padding: 8px 16px; border-radius: 999px; background: var(--mn-color-secondary); color: var(--mn-color-on-secondary)">${icon(ICONS.check, 18)} ${tr('Mensual', 'Monthly')}</span>`],
                ['tertiary', tr('Terciario', 'Tertiary'), tr('Un toque distinto que destaca.', 'A different note that stands out.'), `<span class="mn-row mn-label-large" style="gap: 8px; padding: 8px 16px; border-radius: 999px; background: var(--mn-color-tertiary); color: var(--mn-color-on-tertiary)">${icon(ICONS.star, 18)} ${tr('Nuevo', 'New')}</span>`],
              ] as const
            )
              .map(
                ([role, name, use, specimen]) => `
                  <div class="mn-stack" style="gap: 8px; align-items: flex-start; padding: 26px; border-radius: 24px; background: var(--mn-color-${role}-container); color: var(--mn-color-on-${role}-container)">
                    <strong class="mn-title-medium mn-emphasized">${name}</strong>
                    <span class="mn-body-medium">${use}</span>
                    <span aria-hidden="true" style="margin-block-start: auto; padding-block-start: 20px">${specimen}</span>
                  </div>
                `,
              )
              .join('')}
          </div>
          <div class="mn-grid" style="--mn-grid-min: min(180px, 40%); gap: 14px" data-doc-visual>
            ${(
              [
                ['success', ICONS.check, tr('Guardado', 'Saved')],
                ['warning', ICONS.warning, tr('Poco espacio', 'Low on space')],
                ['error', ICONS.errorOutline, tr('Sin conexión', 'No connection')],
                ['info', ICONS.info, tr('Cambia mañana', 'Changes tomorrow')],
              ] as const
            )
              .map(
                ([role, glyph, text]) => `
                  <div class="mn-row mn-label-large" style="gap: 10px; flex-wrap: nowrap; padding: 14px 16px; border-radius: 18px; background: var(--mn-color-${role}-container); color: var(--mn-color-on-${role}-container)">${icon(glyph, 20)} <span>${text}</span></div>
                `,
              )
              .join('')}
          </div>
        </section>

        <section class="doc-section-block mn-stack mn-gap-4" id="uso-programatico">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('En tu CSS', 'In your CSS')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr(
              'Cada fondo tiene su color de texto: se llama igual, con «on» delante. Juntos siempre se leen bien.',
              'Every background has its text color: the same name with “on” in front. Together they always read well.',
            )}</p>
          </div>
          ${codeTabsCard(
            [
              {
                label: 'CSS',
                lang: 'CSS',
                code: `.price {
  background: var(--mn-color-tertiary-container);
  color: var(--mn-color-on-tertiary-container);
}`,
              },
              {
                label: 'Tailwind',
                lang: 'HTML',
                code: `<span class="bg-tertiary-container text-on-tertiary-container">$12</span>`,
              },
            ],
            p,
          )}
          ${propList(
            [
              {
                name: 'primary / on-primary',
                description: tr(
                  'Fuerte, para lo que más destaca. También hay `secondary`, `tertiary`, `error`, `success`, `warning` e `info`.',
                  'Strong, for what stands out the most. There are `secondary`, `tertiary`, `error`, `success`, `warning` and `info` too.',
                ),
              },
              {
                name: 'primary-container / on-primary-container',
                description: tr('Suave, para zonas más grandes: una tarjeta, un aviso, lo que está elegido.', 'Soft, for larger areas: a card, a notice, what is selected.'),
              },
              {
                name: 'surface / on-surface',
                description: tr('El fondo de la página y sus textos. `on-surface-variant` es para los secundarios.', 'The background of the page and its text. `on-surface-variant` is for the secondary one.'),
              },
              {
                name: 'surface-container-lowest … surface-container-highest',
                description: tr('Cinco fondos para poner uno sobre otro sin líneas ni sombras.', 'Five backgrounds to place one on top of another without lines or shadows.'),
              },
              {
                name: 'outline / outline-variant',
                description: tr('Bordes que tienen que verse, como el de un campo, y líneas que solo separan.', 'Borders that must be seen, such as that of a field, and lines that only separate.'),
              },
              {
                name: 'inverse-surface / inverse-on-surface',
                description: tr('Al revés que la página, para avisos breves. Sus enlaces van en `inverse-primary`.', 'The opposite of the page, for short notices. Their links use `inverse-primary`.'),
              },
              {
                name: 'primary-fixed / on-primary-fixed',
                description: tr('Se quedan claros también en oscuro.', 'They stay light in dark mode too.'),
              },
            ],
            p,
          )}
        </section>

        <section class="doc-section-block mn-stack mn-gap-4" id="roles-spec-2025">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('Todos los roles', 'Every role')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr('Pulsa una muestra para copiarla.', 'Click a swatch to copy it.')}</p>
          </div>
          <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap">
            <label class="mn-search-bar" style="flex: 1 1 240px; max-inline-size: 360px; min-block-size: 42px">
              ${icon(ICONS.search, 18)}
              <input id="color-search" type="search" placeholder="${tr('Buscar: primary, surface, fixed…', 'Search: primary, surface, fixed…')}" aria-label="${tr('Buscar roles de color', 'Search color roles')}" />
            </label>
            <div class="mn-row mn-gap-2" role="group" aria-label="${tr('Exportar tokens de color', 'Export color tokens')}" style="flex-wrap: wrap">
              <button type="button" id="color-export-css" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">${icon(ICONS.copy, 15)} ${tr('Copiar CSS', 'Copy CSS')}</button>
              <button type="button" id="color-export-json" class="mn-button" data-mn-variant="outlined" data-mn-size="xs">${icon(ICONS.copy, 15)} ${tr('Copiar JSON', 'Copy JSON')}</button>
              <button type="button" id="color-export-tw" class="mn-button" data-mn-variant="outlined" data-mn-size="xs">${icon(ICONS.copy, 15)} ${tr('Copiar Tailwind', 'Copy Tailwind')}</button>
            </div>
          </div>
          <div class="mn-row mn-justify-between mn-gap-2" style="flex-wrap: wrap">
            <div class="mn-row mn-gap-2 doc-chip-scroll" role="group" aria-label="${tr('Filtrar roles de color', 'Filter color roles')}">
              <button type="button" class="mn-chip" data-color-filter="all" aria-pressed="true">${tr('Todos', 'All')} (${TOTAL_COLOR_ROLES})</button>
              <button type="button" class="mn-chip" data-color-filter="solid" aria-pressed="false">${tr('Fondos', 'Fills')} (${SOLID_COLOR_ROLES})</button>
              <button type="button" class="mn-chip" data-color-filter="chip" aria-pressed="false">${tr('Textos y bordes', 'Text and borders')} (${CHIP_COLOR_ROLES})</button>
            </div>
            <span id="color-count" class="mn-label-small mn-text-muted">${TOTAL_COLOR_ROLES} ${tr('roles', 'roles')}</span>
          </div>

          <div class="mn-stack mn-gap-6">
            ${COLOR_GROUPS.map(
              (g) => `
                <div class="mn-stack mn-gap-3" data-color-group>
                  <div class="mn-row mn-justify-between">
                    <h3 class="mn-title-medium mn-emphasized mn-m-0">${escapeHtml(en ? g.titleEn : g.title)}</h3>
                    <span class="doc-pill-tag mn-label-small">${g.roles.length} ${tr('roles', 'roles')}</span>
                  </div>
                  <div class="mn-grid" style="--mn-grid-min: 156px; gap: 14px">
                    ${g.roles
                      .map(([role, fg]) => {
                        if (fg === 'chip') {
                          return `
                            <button
                              type="button"
                              class="doc-swatch-card"
                              data-color-kind="chip"
                              data-copy-color-role="${escapeHtml(role)}"
                              style="background: var(--mn-color-surface-container-lowest); color: var(--mn-color-on-surface)"
                            >
                              <span class="doc-swatch-chip" style="background: var(--mn-color-${escapeHtml(role)}); border: 1px solid color-mix(in srgb, currentColor 14%, transparent)"></span>
                              <span class="mn-label-large mn-emphasized">${escapeHtml(role)}</span>
                              <code class="mn-label-small mn-text-muted" data-color-label="${escapeHtml(role)}">--${escapeHtml(p)}-color-${escapeHtml(role)}</code>
                            </button>
                          `;
                        }
                        const fgCss = fg.startsWith('#') ? fg : `var(--mn-color-${fg})`;
                        return `
                          <button
                            type="button"
                            class="doc-swatch-card"
                            data-color-kind="solid"
                            data-copy-color-role="${escapeHtml(role)}"
                            style="background: var(--mn-color-${escapeHtml(role)}); color: ${fgCss}"
                          >
                            <span class="mn-label-large mn-emphasized">${escapeHtml(role)}</span>
                            <code class="mn-label-small" data-color-label="${escapeHtml(role)}">--${escapeHtml(p)}-color-${escapeHtml(role)}</code>
                          </button>
                        `;
                      })
                      .join('')}
                  </div>
                </div>
              `,
            ).join('')}
          </div>
        </section>

        ${showcaseCard({
          id: 'sub-temas',
          backdrop: 'tone',
          title: tr('Un tema dentro de otro', 'A theme inside another'),
          description: tr(
            'Una zona puede tener su propio color sin tocar el resto de la página.',
            'One area can have its own color and leave the rest of the page alone.',
          ),
          prefix: p,
          centered: false,
          controls: `
            <div class="mn-row mn-gap-2" role="group" aria-label="${tr('Color del taller', 'Color of the workshop')}" style="align-items: center">
              <span class="mn-label-medium">${tr('Color del taller', 'Color of the workshop')}</span>
              ${SEED_SWATCHES.map(([hex, nameEs, nameEn]) => {
                const lbl = en ? nameEn : nameEs;
                return `<button type="button" class="doc-swatch-dot" data-oklch-seed="${hex}" style="inline-size: 28px; block-size: 28px; background: ${hex}" aria-label="${lbl}" title="${lbl}"></button>`;
              }).join('')}
            </div>
          `,
          preview: `
            <div class="mn-grid mn-w-full" style="--mn-grid-min: 260px; gap: 16px">
              ${(() => {
                const eventCard = (photo: 'ceramicVases' | 'concertStage', title: string, when: string, main: string, second: string) => `
                  <div class="mn-stack" style="gap: 14px; block-size: 100%; box-sizing: border-box; padding: 16px; border-radius: 24px; background: var(--mn-color-surface-container-low); color: var(--mn-color-on-surface)">
                    ${photoBlock(photo, 148)}
                    <div class="mn-stack" style="gap: 2px">
                      <strong class="mn-title-medium mn-emphasized">${title}</strong>
                      <span class="mn-body-medium mn-text-muted">${when}</span>
                    </div>
                    <div class="mn-row mn-gap-2" style="flex-wrap: wrap">
                      <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">${main}</button>
                      <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s">${second}</button>
                    </div>
                    <div class="mn-row" style="gap: 6px; flex-wrap: nowrap" aria-hidden="true">
                      ${['primary', 'primary-container', 'secondary-container', 'tertiary-container']
                        .map((role) => `<span style="flex: 1; block-size: 14px; border-radius: 999px; background: var(--mn-color-${role})"></span>`)
                        .join('')}
                    </div>
                  </div>`;
                return `
                  <section id="oklch-demo" data-mn-seed-tint style="--mn-seed: #006874">
                    ${eventCard('ceramicVases', tr('Taller de cerámica', 'Pottery workshop'), tr('Sábado, 10:00', 'Saturday, 10 AM'), tr('Reservar', 'Book'), tr('Ver más', 'See more'))}
                  </section>
                  <mn-theme seed="#006874" variant="vibrant" scheme="dark">
                    ${eventCard('concertStage', tr('Concierto de noche', 'Evening concert'), tr('Viernes, 21:00', 'Friday, 9 PM'), tr('Comprar entrada', 'Buy ticket'), tr('Compartir', 'Share'))}
                  </mn-theme>`;
              })()}
            </div>
          `,
          code: en
            ? `<!-- With CSS alone: close to your color -->
<section class="mn-surface-container-low" data-mn-seed-tint style="--mn-seed: #006874">
  <h2>Pottery workshop</h2>
  <button class="mn-button">Book</button>
</section>

<!-- With its tag, from @moni-labs/ui-theme: the whole palette -->
<mn-theme seed="#006874" variant="vibrant" scheme="dark">
  <section class="mn-surface-container-low">
    <h2>Evening concert</h2>
    <button class="mn-button">Buy ticket</button>
  </section>
</mn-theme>`
            : `<!-- Solo con CSS: se acerca a tu color -->
<section class="mn-surface-container-low" data-mn-seed-tint style="--mn-seed: #006874">
  <h2>Taller de cerámica</h2>
  <button class="mn-button">Reservar</button>
</section>

<!-- Con su etiqueta, de @moni-labs/ui-theme: la paleta entera -->
<mn-theme seed="#006874" variant="vibrant" scheme="dark">
  <section class="mn-surface-container-low">
    <h2>Concierto de noche</h2>
    <button class="mn-button">Comprar entrada</button>
  </section>
</mn-theme>`,
        })}

        <section class="doc-section-block mn-stack mn-gap-4" id="esquema-y-contraste">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('Claro, oscuro y contraste', 'Light, dark and contrast')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr(
              'Sin hacer nada, la página sigue lo que cada persona eligió en su sistema. Si quieres otra cosa, dilo en `<html>` o en una zona.',
              'Without doing anything, the page follows what each person chose in their system. To change that, say so on `<html>` or on one area.',
            ).replace(/`([^`]+)`/g, (_, code: string) => `<code>${escapeHtml(code)}</code>`)}</p>
          </div>
          ${codeBlock(`<html data-mn-scheme="dark" data-mn-contrast="medium">`, p, 'HTML')}
          ${propList(
            [
              {
                name: 'data-mn-scheme',
                type: '"auto" | "light" | "dark"',
                defaultVal: '"auto"',
                description: tr('Claro, oscuro, o el del sistema.', 'Light, dark, or that of the system.'),
              },
              {
                name: 'data-mn-contrast',
                type: '"standard" | "medium" | "high"',
                description: tr(
                  'Cuánto se separan los textos de su fondo. Quien pide más contraste en su sistema recibe el alto; con `standard` o `medium` en `<html>`, el que tú digas.',
                  'How far text stands from its background. People who ask their system for more contrast get the high one; with `standard` or `medium` on `<html>`, the one you say.',
                ),
              },
              {
                name: 'light-dark()',
                kind: 'CSS',
                description: tr('Un color para cada modo en los tuyos: `light-dark(white, black)`.', 'One color for each mode in your own: `light-dark(white, black)`.'),
              },
              {
                name: '--mn-color-on-scrim',
                description: tr('Blanco en los dos modos, para textos sobre una foto oscurecida.', 'White in both modes, for text on a darkened photo.'),
              },
            ],
            p,
          )}
        </section>

        <section class="doc-section-block mn-stack mn-gap-4" id="variantes-hct">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('Nueve variantes', 'Nine variants')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr(
              'El mismo color da nueve paletas. Aplica una para verla en toda la documentación; en <a class="mn-link" href="#/empezar/temas">Temas</a> está cómo llevarla a tu proyecto.',
              'The same color gives nine palettes. Apply one to see it across these docs; <a class="mn-link" href="#/empezar/temas">Themes</a> says how to take it to your project.',
            )}</p>
          </div>
          <div class="mn-grid" style="--mn-grid-min: min(230px, 100%); gap: 14px">
            ${THEME_VARIANTS.map((variant) => {
              const palette = generateThemeTokens({ variant })[ctx.getEffectiveScheme()];
              return `
                <article class="mn-card" data-mn-variant="outlined" style="gap: 6px">
                  <button type="button" class="mn-card-action" aria-label="${variant}" aria-pressed="false" data-apply-variant="${variant}"></button>
                  <div aria-hidden="true" style="display: flex; block-size: 56px; margin-block-end: 12px; overflow: hidden; border-radius: 12px">
                    ${['primary', 'primary-container', 'secondary', 'tertiary', 'surface-container'].map((role) => `<span style="flex: 1; background: ${palette[role]}"></span>`).join('')}
                  </div>
                  <code class="mn-title-small mn-emphasized">${variant}</code>
                  <p class="mn-body-medium mn-text-muted">${VARIANT_NOTES[variant][en ? 1 : 0]}</p>
                </article>
              `;
            }).join('')}
          </div>
        </section>
      `;
    },
    mount: (container, ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const copiedLbl = tr('Copiado', 'Copied');
      const oklchBox = container.querySelector<HTMLElement>('#oklch-demo');
      const countEl = container.querySelector<HTMLElement>('#color-count');
      const searchInput = container.querySelector<HTMLInputElement>('#color-search');
      let activeMode = 'all';

      const showVariant = () => {
        const current = ctx.getThemeVariant?.();
        container.querySelectorAll<HTMLButtonElement>('[data-apply-variant]').forEach((button) => {
          button.ariaPressed = String(button.dataset.applyVariant === current);
        });
      };
      showVariant();

      const applyFilters = () => {
        const q = searchInput?.value.trim().toLowerCase() ?? '';
        let visible = 0;
        container.querySelectorAll<HTMLElement>('[data-color-kind]').forEach((card) => {
          const role = (card.dataset.copyColorRole ?? '').toLowerCase();
          const modeOk = activeMode === 'all' || card.dataset.colorKind === activeMode;
          const queryOk = !q || role.includes(q);
          const match = modeOk && queryOk;
          card.hidden = !match;
          if (match) visible++;
        });
        container.querySelectorAll<HTMLElement>('[data-color-group]').forEach((grp) => {
          const anyVisible = grp.querySelector('[data-color-kind]:not([hidden])') !== null;
          grp.hidden = !anyVisible;
        });
        if (countEl) {
          countEl.textContent = en
            ? `${visible} ${visible === 1 ? 'role' : 'roles'}`
            : `${visible} ${visible === 1 ? 'rol' : 'roles'}`;
        }
      };

      const readActiveColorTokens = () => {
        const p = ctx.getCodePrefix();
        const cs = getComputedStyle(document.documentElement);
        const out: Array<[string, string]> = [];
        for (const group of COLOR_GROUPS) {
          for (const [role] of group.roles) {
            const val =
              cs.getPropertyValue(`--mn-color-${role}`).trim() ||
              cs.getPropertyValue(`--${p}-color-${role}`).trim() ||
              `var(--${p}-color-${role})`;
            out.push([role, val]);
          }
        }
        return { p, out };
      };

      const onClick = async (e: MouseEvent) => {
        const target = e.target as Element | null;
        if (target?.closest?.('[data-open-studio]')) {
          ctx.openThemeStudio();
          return;
        }

        const exportCss = target?.closest?.<HTMLButtonElement>('#color-export-css');
        if (exportCss) {
          const { p, out } = readActiveColorTokens();
          const css = `:root {\n${out.map(([r, v]) => `  --${p}-color-${r}: ${v};`).join('\n')}\n}`;
          await copyText(css, tr(`CSS (${out.length} roles) copiado`, `Copied CSS (${out.length} roles)`));
          flashCopied(exportCss, copiedLbl);
          return;
        }
        const exportJson = target?.closest?.<HTMLButtonElement>('#color-export-json');
        if (exportJson) {
          const { out } = readActiveColorTokens();
          const obj: Record<string, string> = {};
          for (const [r, v] of out) obj[r] = v;
          await copyText(JSON.stringify(obj, null, 2), tr(`JSON (${out.length} roles) copiado`, `Copied JSON (${out.length} roles)`));
          flashCopied(exportJson, copiedLbl);
          return;
        }
        const exportTw = target?.closest?.<HTMLButtonElement>('#color-export-tw');
        if (exportTw) {
          const { p, out } = readActiveColorTokens();
          const tw = `@theme inline {\n${out.map(([r]) => `  --color-${r}: var(--${p}-color-${r});`).join('\n')}\n}`;
          await copyText(tw, tr(`Bloque Tailwind @theme (${out.length} roles) copiado`, `Copied Tailwind @theme block (${out.length} roles)`));
          flashCopied(exportTw, copiedLbl);
          return;
        }

        const variantBtn = target?.closest?.<HTMLButtonElement>('[data-apply-variant]');
        if (variantBtn?.dataset.applyVariant) {
          const variant = variantBtn.dataset.applyVariant as ThemeVariant;
          ctx.setThemeVariant?.(variant);
          showVariant();
          showSnackbar(tr(`Variante ${variant} aplicada`, `${variant} variant applied`), { durationMs: 2200 });
          return;
        }

        const swatch = target?.closest?.<HTMLElement>('[data-copy-color-role]');
        if (swatch?.dataset.copyColorRole) {
          const token = `var(--${ctx.getCodePrefix()}-color-${swatch.dataset.copyColorRole})`;
          await copyText(token, tr(`Copiado ${token}`, `Copied ${token}`));
          return;
        }

        const filterBtn = target?.closest?.<HTMLButtonElement>('[data-color-filter]');
        if (filterBtn?.dataset.colorFilter) {
          activeMode = filterBtn.dataset.colorFilter;
          container.querySelectorAll<HTMLButtonElement>('[data-color-filter]').forEach((b) => {
            b.setAttribute('aria-pressed', String(b === filterBtn));
          });
          applyFilters();
          return;
        }

        const seedBtn = target?.closest?.<HTMLButtonElement>('[data-oklch-seed]');
        if (seedBtn?.dataset.oklchSeed && oklchBox) {
          oklchBox.style.setProperty('--mn-seed', seedBtn.dataset.oklchSeed);
        }
      };

      searchInput?.addEventListener('input', applyFilters);
      container.addEventListener('click', onClick);
      return () => {
        searchInput?.removeEventListener('input', applyFilters);
        container.removeEventListener('click', onClick);
      };
    },
  },

  /* ======================================================================== */
  /* 3. Styles / Typography                                                 */
  /* ======================================================================== */
  {
    route: 'estilos/tipografia',
    section: 'estilos',
    group: 'Fundamentos',
    groupEn: 'Foundations',
    title: 'Tipografía',
    titleEn: 'Typography',
    icon: ICONS.type,
    summary: 'Los quince tamaños, cómo cambiar la letra y ayudas para textos largos.',
    summaryEn: 'The fifteen sizes, how to change the typeface, and helpers for long texts.',
    keywords: ['tipografía', 'letra', 'fuente', 'tamaños', 'google sans flex', 'emphasized', 'type-expressive', 'type-round', 'tabular-nums', 'line-clamp', 'prose', 'artículo'],
    keywordsEn: ['typography', 'typeface', 'font', 'type scale', 'google sans flex', 'emphasized', 'type-expressive', 'type-round', 'tabular-nums', 'line-clamp', 'prose', 'article'],
    render: (ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const p = ctx.getCodePrefix();
      const sampleDefault = tr('Un taller abierto a la calle', 'A studio open to the street');
      return `
        ${docHero(
          tr('Estilos · Fundamentos', 'Styles · Foundations'),
          tr('Tipografía', 'Typography'),
          tr(
            'Una escala de quince tamaños para que cada texto pese lo que debe.',
            'A scale of fifteen sizes so every text weighs what it should.',
          ),
        )}

        <section class="doc-section-block mn-stack mn-gap-4" id="tarjeta-editorial-tipo">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('Jerarquía', 'Hierarchy')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr('Etiqueta, titular, entradilla y texto: cuatro tamaños bastan para un artículo.', 'Label, headline, lead and text: four sizes are enough for an article.')}</p>
          </div>
          <div class="mn-grid" style="--mn-grid-min: min(260px, 100%); gap: 20px; padding: clamp(20px, 3vw, 32px); border-radius: 26px; background: var(--doc-panel-bg); align-items: stretch" data-doc-visual>
            <div style="position: relative; overflow: hidden; border-radius: 20px; min-block-size: 240px; background: var(--mn-color-surface-container-highest)">
              ${mediaImg('ceramicVases', '', { style: 'position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover' })}
              <div class="mn-scrim mn-label-large">${tr('Jarrones recién salidos del horno', 'Vases fresh out of the kiln')}</div>
            </div>
            <div class="mn-stack" style="gap: 12px; justify-content: center; min-inline-size: 0">
              <span class="mn-label-medium" style="color: var(--mn-color-primary)">${tr('Oficios', 'Crafts')}</span>
              <div class="mn-headline-medium mn-m-0 doc-type-live-sample" role="presentation">${tr('Un taller abierto a la calle', 'A studio open to the street')}</div>
              <p class="mn-title-medium mn-m-0 mn-text-muted doc-type-live-sample">${tr('Cuatro tornos, un horno y las puertas siempre abiertas.', 'Four wheels, one kiln and doors that never close.')}</p>
              <p class="mn-body-large mn-m-0" style="max-inline-size: 62ch">${tr('Bruma empezó en un garaje, con un torno prestado. Hoy enseña a veinte alumnos y sigue cociendo los martes, como el primer día.', 'Bruma began in a garage, with a borrowed wheel. Today it teaches twenty students and still fires on Tuesdays, just like the first day.')}</p>
              <div class="mn-row mn-justify-between mn-gap-3" style="padding-block-start: 14px; border-block-start: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 50%, transparent)">
                <span class="mn-label-medium mn-text-muted">${tr('4 min de lectura', '4 min read')}</span>
                <span class="mn-button" data-mn-variant="tonal" data-mn-size="xs" aria-hidden="true">${tr('Leer más', 'Read more')}</span>
              </div>
            </div>
          </div>
        </section>

        <section class="doc-section-block mn-stack mn-gap-3" id="escala-30-roles">
          <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap">
            <div class="doc-showcase-head" style="margin-block-end: 0">
              <h2 class="doc-showcase-title mn-m-0">${tr('La escala', 'The scale')}</h2>
              <p class="doc-showcase-desc mn-m-0">${tr('Escribe tu texto y míralo en los quince tamaños.', 'Type your text and see it in all fifteen sizes.')}</p>
            </div>
            <div class="mn-row mn-gap-2" style="flex-wrap: wrap">
              <button type="button" id="ty-copy-css" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">${icon(ICONS.copy, 15)} ${tr('Copiar CSS', 'Copy CSS')}</button>
              <button type="button" id="ty-copy-json" class="mn-button" data-mn-variant="outlined" data-mn-size="xs">${icon(ICONS.copy, 15)} ${tr('Copiar JSON', 'Copy JSON')}</button>
            </div>
          </div>
          <article class="mn-card doc-mini-app doc-mini-app--flat" data-mn-variant="outlined" style="max-inline-size: none; padding: 0; background: var(--mn-color-surface-container-low)">
            <div class="doc-mini-canvas" style="background: var(--doc-page-bg); gap: 14px; padding: clamp(14px, 2.2vw, 22px)">
            <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap">
              <div class="mn-row mn-gap-4" style="flex-wrap: wrap">
                <label class="mn-switch"><input id="ty-emph" type="checkbox" /> ${tr('Destacado', 'Emphasized')}</label>
                <label class="mn-switch"><input id="ty-exp" type="checkbox" /> ${tr('Redondeado', 'Rounded')}</label>
                <div class="mn-button-group" data-mn-variant="connected" data-mn-selection-required id="ty-zoom-group" role="group" aria-label="${tr('Zoom del texto', 'Text zoom')}">
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-ty-zoom="1" aria-pressed="true">100%</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-ty-zoom="1.5" aria-pressed="false">150%</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-ty-zoom="2" aria-pressed="false">200%</button>
                </div>
              </div>
              <div class="mn-field" style="max-inline-size: 300px">
                <div class="mn-field-box">
                  <input id="ty-sample" class="mn-field-input" value="${escapeHtml(sampleDefault)}" placeholder="${tr('Texto de prueba', 'Sample text')}" />
                  <label class="mn-field-label" for="ty-sample">${tr('Tu texto', 'Your text')}</label>
                </div>
              </div>
            </div>
            <hr class="mn-divider" />
            <div id="ty-list" class="mn-stack" style="gap: 14px; overflow-x: auto">
              ${TYPE_ROLES.map(
                (r) => `
                  <div class="doc-type-row">
                    <div class="doc-type-meta" style="min-inline-size: 0; gap: 3px">
                      <span class="mn-label-medium mn-emphasized">${escapeHtml(r.label)}</span>
                      <span class="mn-label-small mn-text-muted mn-tabular-nums" style="white-space: nowrap">${r.sizeRem} (${r.sizePx}) / ${r.linePx}</span>
                      <span class="mn-label-small mn-text-muted mn-tabular-nums">w<span data-ty-weight data-base="${r.weight}" data-emph="${r.emphWeight}">${r.weight}</span> · ${r.tracking} · ${r.family}</span>
                      <div class="mn-row mn-gap-1" style="margin-block-start:4px">
                        <button type="button" class="mn-chip" data-copy-type-cls="${r.cls}" style="min-block-size:24px;padding-inline:8px;font-family:var(--mn-font-mono);font-size:0.7rem">.${escapeHtml(p)}-${r.cls}</button>
                      </div>
                    </div>
                    <div class="mn-${r.cls} doc-type-preview" data-base-size="${r.sizeRem}" data-base-line="${r.lineRem}" style="min-inline-size: 0; overflow-wrap: break-word">${escapeHtml(sampleDefault)}</div>
                  </div>
                `,
              ).join('')}
            </div>
            </div>
          </article>
        </section>

        <section class="doc-section-block mn-stack mn-gap-3" id="tokens-tipograficos">
          <h2 class="mn-title-large mn-emphasized mn-m-0">${tr('Cambiar la letra', 'Changing the typeface')}</h2>
          <p class="mn-body-medium mn-text-muted">${tr(
            'Carga la fuente que quieras en tu página y di aquí cómo se llama. Si no, se usa Google Sans Flex, Roboto Flex o Roboto, la primera que tenga el dispositivo.',
            'Load the font you want in your page and say its name here. Otherwise it uses Google Sans Flex, Roboto Flex or Roboto, the first one the device has.',
          )}</p>
          ${codeBlock(
            `:root {
  --mn-font-brand: 'Fraunces', serif;
  --mn-font-plain: 'Inter', sans-serif;
}`,
            p,
            'CSS',
          )}
          ${propList(
            [
              {
                name: '--mn-font-brand',
                type: tr('fuente', 'font'),
                description: tr('La de los titulares, desde `title-large` hasta `display-large`.', 'The one of headlines, from `title-large` to `display-large`.'),
              },
              {
                name: '--mn-font-plain',
                type: tr('fuente', 'font'),
                description: tr('La del texto y las etiquetas.', 'The one of text and labels.'),
              },
              {
                name: '--mn-font-mono',
                type: tr('fuente', 'font'),
                description: tr('La del código.', 'The one of code.'),
              },
              {
                name: '--mn-type-body-large-size',
                type: tr('medida', 'length'),
                description: tr(
                  'Cada estilo se puede cambiar por separado. Terminan en `-size`, `-line-height`, `-tracking`, `-weight` y `-emphasized-weight`.',
                  'Each style can be changed on its own. They end in `-size`, `-line-height`, `-tracking`, `-weight` and `-emphasized-weight`.',
                ),
              },
              {
                name: '.mn-emphasized',
                type: tr('clase', 'class'),
                description: tr('Junto a un estilo. El mismo tamaño, con más peso.', 'Next to a style. The same size, with more weight.'),
              },
              {
                name: '.mn-type-round',
                type: tr('clase', 'class'),
                description: tr('Letras redondeadas, si la fuente es Google Sans Flex.', 'Rounded letters, when the font is Google Sans Flex.'),
              },
              {
                name: '.mn-type-expressive',
                type: tr('clase', 'class'),
                description: tr(
                  'Con una fuente variable, ajusta su anchura, su grosor, su redondez y su inclinación con `--mn-font-wdth`, `--mn-font-grad`, `--mn-font-rond` y `--mn-font-slnt`.',
                  'With a variable font, sets its width, its grade, its roundness and its slant with `--mn-font-wdth`, `--mn-font-grad`, `--mn-font-rond` and `--mn-font-slnt`.',
                ),
              },
              {
                name: '.mn-prose',
                type: tr('clase', 'class'),
                description: tr('Un texto en HTML normal: sus títulos, párrafos, listas, tablas y citas toman su estilo.', 'A text in plain HTML: its headings, paragraphs, lists, tables and quotes take their style.'),
              },
              {
                name: 'data-mn-script-height',
                type: '"small" | "medium" | "large" | "extra-large"',
                description: tr(
                  'El alto de línea que pide cada escritura. Se pone solo según el `lang` de la página, o de una parte: el árabe, el chino o el hindi van más altos, y el urdu todavía más.',
                  'The line height that each script needs. It is set from the `lang` of the page, or of a part of it: Arabic, Chinese or Hindi are taller, and Urdu even more.',
                ),
              },
            ],
            p,
          )}
        </section>

        ${showcaseCard({
          id: 'helpers-tipograficos',
          backdrop: 'tone',
          title: tr('Ayudas para el texto', 'Text helpers'),
          description: tr(
            'Cifras que se alinean y textos que se cortan a tiempo. Pulsa uno para copiar su clase.',
            'Figures that line up and text that stops in time. Press one to copy its class.',
          ),
          prefix: p,
          centered: false,
          preview: `
            <div class="mn-stack mn-w-full" style="gap: 14px">
              <div class="mn-grid mn-w-full" style="--mn-grid-min: min(210px, 44%); gap: 14px">
                ${(
                  [
                    ['tabular-nums', `<div class="mn-title-large mn-tabular-nums">${tr('48,00 €<br />11,50 €', '€48.00<br />€11.50')}</div>`],
                    ['truncate', `<div class="mn-title-medium mn-truncate">${tr('Billetes de ida y vuelta a Lisboa para dos personas', 'Return tickets to Lisbon for two people')}</div>`],
                    ['line-clamp', `<div class="mn-body-medium mn-line-clamp" style="--mn-line-clamp: 2">${tr('El taller abre de martes a sábado. Los lunes se enciende el horno y no se puede entrar hasta la tarde.', 'The studio opens Tuesday to Saturday. On Mondays the kiln is on and nobody can come in until the afternoon.')}</div>`],
                    ['text-trim', `<div class="mn-headline-medium mn-emphasized mn-text-trim">${tr('Lisboa', 'Lisbon')}</div>`],
                    ['uppercase', `<div class="mn-label-large mn-uppercase">${tr('Novedades', 'New arrivals')}</div>`],
                    ['display-fluid', `<div class="mn-display-fluid mn-emphasized" style="font-size: clamp(1.35rem, 3vw, 2.25rem)">${tr('Buen viaje', 'Safe travels')}</div>`],
                  ] as const
                )
                  .map(
                    ([name, sample]) => `
                      <button type="button" class="mn-stack mn-justify-between" data-copy-cls="${name}" style="gap: 14px; align-items: stretch; min-inline-size: 0; min-block-size: 112px; padding: 16px; border: 0; border-radius: 20px; background: var(--doc-demo-card); color: var(--mn-color-on-surface); text-align: start; cursor: pointer">
                        ${sample}
                        <code class="mn-label-small mn-text-muted">.${escapeHtml(p)}-${name}</code>
                      </button>
                    `,
                  )
                  .join('')}
              </div>
            </div>
          `,
          code: `<!-- ${tr('Cifras del mismo ancho', 'Figures of the same width')} -->
<span class="mn-tabular-nums">${tr('48,00 €', '€48.00')}</span>

<!-- ${tr('Una línea, con puntos suspensivos', 'One line, with an ellipsis')} -->
<p class="mn-truncate">${tr('Billetes de ida y vuelta a Lisboa', 'Return tickets to Lisbon')}</p>

<!-- ${tr('Tres líneas como mucho', 'Three lines at most')} -->
<p class="mn-line-clamp" style="--mn-line-clamp: 3">${tr('El taller abre de martes a sábado...', 'The studio opens Tuesday to Saturday...')}</p>

<!-- ${tr('Sin el hueco de encima y de debajo de las letras', 'Without the gap above and below the letters')} -->
<h2 class="mn-headline-medium mn-text-trim">${tr('Lisboa', 'Lisbon')}</h2>

<!-- ${tr('Un titular que crece con la ventana', 'A headline that grows with the window')} -->
<h1 class="mn-display-fluid">${tr('Buen viaje', 'Safe travels')}</h1>`,
        })}

        ${showcaseCard({
          id: 'articulo-tipografico',
          backdrop: 'tone',
          title: tr('Un artículo entero', 'A whole article'),
          description: tr(
            'Con `.mn-prose`, el HTML de siempre toma la letra, los colores y los espacios. Lo que tiene su propia clase no cambia.',
            'With `.mn-prose`, plain HTML takes the type, the colors and the spacing. What has a class of its own does not change.',
          ),
          prefix: p,
          centered: false,
          preview: `
            <div class="mn-w-full" style="box-sizing: border-box; padding: clamp(20px, 4vw, 40px); border-radius: 24px; background: var(--doc-demo-card)">
              <article class="mn-prose" style="margin-inline: auto">
                <h1>${tr('Un taller abierto a la calle', 'A studio open to the street')}</h1>
                <p>${tr('Bruma empezó en un garaje, con un torno prestado. Hoy enseña a veinte alumnos y sigue cociendo los martes, <a href="#/estilos/tipografia">como el primer día</a>.', 'Bruma began in a garage, with a borrowed wheel. Today it teaches twenty students and still fires on Tuesdays, <a href="#/estilos/tipografia">as on the first day</a>.')}</p>
                <figure>
                  ${mediaImg('ceramicVases', '', { style: 'inline-size: 100%; aspect-ratio: 16 / 9; object-fit: cover' })}
                  <figcaption>${tr('Jarrones recién salidos del horno.', 'Vases fresh out of the kiln.')}</figcaption>
                </figure>
                <h2>${tr('Cómo se cuece una pieza', 'How a piece is fired')}</h2>
                <ol>
                  <li>${tr('Se deja secar una semana.', 'It dries for a week.')}</li>
                  <li>${tr('Pasa ocho horas en el horno.', 'It spends eight hours in the kiln.')}</li>
                  <li>${tr('Se esmalta y vuelve a entrar.', 'It is glazed and goes in again.')}</li>
                </ol>
                <blockquote>${tr('El barro enseña a esperar.', 'Clay teaches you to wait.')}</blockquote>
              </article>
            </div>
          `,
          code: `<article class="mn-prose">
  <h1>${tr('Un taller abierto a la calle', 'A studio open to the street')}</h1>
  <p>${tr('Bruma empezó en un garaje, con un torno prestado.', 'Bruma began in a garage, with a borrowed wheel.')}</p>
  <figure>
    <img src="/vases.webp" alt="${tr('Jarrones blancos en una mesa', 'White vases on a table')}">
    <figcaption>${tr('Jarrones recién salidos del horno.', 'Vases fresh out of the kiln.')}</figcaption>
  </figure>

  <h2>${tr('Cómo se cuece una pieza', 'How a piece is fired')}</h2>
  <ol>
    <li>${tr('Se deja secar una semana.', 'It dries for a week.')}</li>
    <li>${tr('Pasa ocho horas en el horno.', 'It spends eight hours in the kiln.')}</li>
  </ol>
  <blockquote>${tr('El barro enseña a esperar.', 'Clay teaches you to wait.')}</blockquote>
</article>`,
        })}
      `;
    },
    mount: (container, ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const copiedLbl = tr('Copiado', 'Copied');
      const toggle = container.querySelector<HTMLInputElement>('#ty-emph');
      const expToggle = container.querySelector<HTMLInputElement>('#ty-exp');
      const input = container.querySelector<HTMLInputElement>('#ty-sample');

      const syncToggles = () => {
        const isEmph = Boolean(toggle?.checked);
        const isExp = Boolean(expToggle?.checked);
        container.querySelectorAll<HTMLElement>('.doc-type-preview, .doc-type-live-sample').forEach((el) => {
          el.classList.toggle('mn-emphasized', isEmph);
          el.classList.toggle('mn-type-expressive', isExp);
        });
        container.querySelectorAll<HTMLElement>('[data-ty-weight]').forEach((el) => {
          el.textContent = (isEmph ? el.dataset.emph : el.dataset.base) ?? '';
        });
      };

      const onInput = () => {
        const val = input?.value.trim() || tr('Texto de muestra', 'Sample text');
        container.querySelectorAll<HTMLElement>('.doc-type-preview').forEach((el) => {
          el.textContent = val;
        });
      };

      const onClick = async (e: MouseEvent) => {
        const target = e.target as Element | null;
        const zoomBtn = target?.closest?.<HTMLButtonElement>('[data-ty-zoom]');
        if (zoomBtn?.dataset.tyZoom) {
          const factor = Number(zoomBtn.dataset.tyZoom) || 1;
          container.querySelectorAll<HTMLButtonElement>('[data-ty-zoom]').forEach((b) => {
            b.setAttribute('aria-pressed', String(b === zoomBtn));
          });
          container.querySelectorAll<HTMLElement>('.doc-type-preview').forEach((el) => {
            const baseSize = el.dataset.baseSize;
            const baseLine = el.dataset.baseLine;
            if (factor === 1) {
              el.style.removeProperty('font-size');
              el.style.removeProperty('line-height');
            } else if (baseSize && baseLine) {
              el.style.fontSize = `calc(${baseSize} * ${factor})`;
              el.style.lineHeight = `calc(${baseLine} * ${factor})`;
            }
          });
          return;
        }
        const cssBtn = target?.closest?.<HTMLButtonElement>('#ty-copy-css');
        if (cssBtn) {
          const prefix = ctx.getCodePrefix();
          const lines = TYPE_ROLES.flatMap((r) => [
            `  --${prefix}-type-${r.cls}-size: ${r.sizeRem};`,
            `  --${prefix}-type-${r.cls}-line-height: calc(${r.lineRem} * var(--${prefix}-line-height-scale));`,
            `  --${prefix}-type-${r.cls}-tracking: ${r.tracking};`,
            `  --${prefix}-type-${r.cls}-weight: ${r.weight};`,
            `  --${prefix}-type-${r.cls}-emphasized-weight: ${r.emphWeight};`,
          ]);
          await copyText(`:root {\n${lines.join('\n')}\n}`, tr('Tokens tipográficos CSS copiados', 'Typography CSS tokens copied'));
          flashCopied(cssBtn, copiedLbl);
          return;
        }
        const jsonBtn = target?.closest?.<HTMLButtonElement>('#ty-copy-json');
        if (jsonBtn) {
          const json: Record<string, Record<string, string>> = {};
          for (const r of TYPE_ROLES) {
            json[r.cls] = {
              size: r.sizeRem,
              lineHeight: r.lineRem,
              tracking: r.tracking,
              weight: r.weight,
              emphasizedWeight: r.emphWeight,
              family: r.family,
            };
          }
          await copyText(JSON.stringify(json, null, 2), tr('Tokens tipográficos JSON copiados', 'Typography JSON tokens copied'));
          flashCopied(jsonBtn, copiedLbl);
          return;
        }
        const typeBtn = target?.closest?.<HTMLElement>('[data-copy-type-cls]');
        if (typeBtn?.dataset.copyTypeCls) {
          const prefix = ctx.getCodePrefix();
          const clsText = toggle?.checked
            ? `${prefix}-${typeBtn.dataset.copyTypeCls} ${prefix}-emphasized`
            : `${prefix}-${typeBtn.dataset.copyTypeCls}`;
          await copyText(clsText, tr(`Copiado "${clsText}"`, `Copied "${clsText}"`));
          return;
        }
        const clsBtn = target?.closest?.<HTMLElement>('[data-copy-cls]');
        if (clsBtn?.dataset.copyCls) {
          const full = `${ctx.getCodePrefix()}-${clsBtn.dataset.copyCls}`;
          await copyText(full, tr(`Copiado "${full}"`, `Copied "${full}"`));
        }
      };

      toggle?.addEventListener('change', syncToggles);
      expToggle?.addEventListener('change', syncToggles);
      input?.addEventListener('input', onInput);
      container.addEventListener('click', onClick);
      return () => {
        toggle?.removeEventListener('change', syncToggles);
        expToggle?.removeEventListener('change', syncToggles);
        input?.removeEventListener('input', onInput);
        container.removeEventListener('click', onClick);
      };
    },
  },

  /* ======================================================================== */
  /* 4. Styles / Shapes                                                      */
  /* ======================================================================== */
  {
    route: 'estilos/formas',
    section: 'estilos',
    group: 'Fundamentos',
    groupEn: 'Foundations',
    title: 'Formas',
    titleEn: 'Shapes',
    icon: ICONS.shapes,
    summary: 'Las esquinas de los componentes y 35 formas que se transforman.',
    summaryEn: 'The corners of the components, and 35 shapes that turn into one another.',
    keywords: ['formas', 'shapes', 'shape', 'mn-shape', 'morphShapesToPolygon', 'morphShapesToSvgPath', 'radius', 'round', 'squircle', 'morph', 'clip-path', 'svg', 'cookie', 'burst'],
    keywordsEn: ['shapes', 'shape', 'mn-shape', 'morphShapesToPolygon', 'morphShapesToSvgPath', 'radius', 'round', 'squircle', 'morph', 'clip-path', 'svg', 'cookie', 'burst', 'corners'],
    render: (ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          tr('Estilos · Fundamentos', 'Styles · Foundations'),
          tr('Formas', 'Shapes'),
          tr(
            'Esquinas para los contenedores y 35 formas que se transforman unas en otras.',
            'Corners for containers and 35 shapes that change into one another.',
          ),
        )}

        <section class="doc-section-block mn-stack mn-gap-3" id="escala-esquinas">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('Esquinas', 'Corners')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr(
              'De recta a cápsula. Pulsa una para copiarla.',
              'From straight to pill. Click one to copy it.',
            )}</p>
          </div>
          <div class="mn-grid" style="--mn-grid-min: min(120px, 44%); gap: 12px">
            ${CORNER_SCALE.map((c) => {
              const whole = c.token === 'shape-full';
              return `
                <button
                  type="button"
                  class="mn-stack mn-border-0"
                  data-copy-var="${c.token}"
                  style="gap: 16px; padding: 16px; border-radius: 20px; background: var(--doc-panel-bg); color: var(--mn-color-on-surface); cursor: pointer; text-align: start; align-items: stretch; min-inline-size: 0"
                >
                  <span style="display: block; container-type: size; ${whole ? 'block-size: 40px; margin-block: 16px' : 'block-size: 72px'}">
                    <span style="display: block; block-size: 100%; background: var(--mn-color-primary-container); ${whole ? `border-radius: var(--mn-${c.token})` : `border-start-start-radius: var(--mn-${c.token})`}"></span>
                  </span>
                  <span class="mn-stack" style="gap: 5px; min-inline-size: 0">
                    <strong class="mn-title-small mn-emphasized">${c.token.replace('shape-', '')}</strong>
                    <span class="mn-label-small mn-text-muted">${whole ? tr('Cápsula', 'Pill') : c.value.replace('px', ' px')}</span>
                    <code class="mn-label-small mn-text-muted" style="overflow-wrap: anywhere">.${escapeHtml(p)}-${c.helper}</code>
                  </span>
                </button>
              `;
            }).join('')}
            <button type="button" class="mn-stack mn-border-0" data-copy-cls="circle" style="gap: 16px; padding: 16px; border-radius: 20px; background: var(--doc-panel-bg); color: var(--mn-color-on-surface); cursor: pointer; text-align: start; align-items: stretch; min-inline-size: 0">
              <span class="mn-circle" style="display: block; inline-size: 72px; block-size: 72px; background: var(--mn-color-primary-container)"></span>
              <span class="mn-stack" style="gap: 5px">
                <strong class="mn-title-small mn-emphasized">circle</strong>
                <span class="mn-label-small mn-text-muted">${tr('Círculo', 'Circle')}</span>
                <code class="mn-label-small mn-text-muted">.${escapeHtml(p)}-circle</code>
              </span>
            </button>
          </div>

          <div class="mn-grid" style="--mn-grid-min: min(150px, 44%); gap: 12px">
            ${(
              [
                ['round-top', tr('Solo arriba', 'Top only')],
                ['round-bottom', tr('Solo abajo', 'Bottom only')],
                ['round-start', tr('Solo al inicio', 'Start only')],
                ['round-end', tr('Solo al final', 'End only')],
              ] as const
            )
              .map(
                ([c, name]) => `
                  <button type="button" class="mn-secondary-container mn-${c} mn-border-0" data-copy-cls="${c}" style="cursor: pointer; padding: 18px 20px; text-align: start; min-inline-size: 0">
                    <span class="mn-label-large">${name}</span>
                    <code class="mn-label-small" style="display: block; margin-block-start: 5px; opacity: 0.8">.${escapeHtml(p)}-${c}</code>
                  </button>
                `,
              )
              .join('')}
          </div>

          <div class="mn-grid" style="--mn-grid-min: 240px">
            ${(
              [
                ['round', 'primary', tr('Redonda', 'Round'), tr('La de siempre: un cuarto de círculo.', 'The usual one: a quarter circle.')],
                ['squircle', 'secondary', 'Squircle', tr('Una curva más suave, donde el navegador la admite.', 'A softer curve, where the browser supports it.')],
              ] as const
            )
              .map(
                ([family, tone, name, note]) => `
                  <div class="mn-stack" style="gap: 20px; padding: 22px; border-radius: 24px; background: var(--doc-panel-bg)">
                    <div style="block-size: 112px; border-radius: 44px; corner-shape: ${family}; background: var(--mn-color-${tone}-container)"></div>
                    <div class="mn-stack" style="gap: 6px">
                      <strong class="mn-title-small mn-emphasized">${name}</strong>
                      <span class="mn-body-small mn-text-muted">${note}</span>
                    </div>
                  </div>
                `,
              )
              .join('')}
          </div>

          ${propList(
            [
              {
                name: '--mn-shape-lg',
                type: tr('medida', 'length'),
                description: tr(
                  'Cada esquina de arriba es una variable. Si cambias una, cambian los componentes que la usan.',
                  'Each corner above is a variable. If you change one, the components that use it change too.',
                ),
              },
              {
                name: '--mn-shape-lg-top',
                type: tr('medida', 'length'),
                description: tr(
                  'Redondea solo un lado. También hay `--mn-shape-xs-top`, `--mn-shape-xl-top`, `--mn-shape-lg-start` y `--mn-shape-lg-end`.',
                  'Rounds one side only. There are also `--mn-shape-xs-top`, `--mn-shape-xl-top`, `--mn-shape-lg-start` and `--mn-shape-lg-end`.',
                ),
              },
              {
                name: '--mn-corner-family',
                type: 'round | squircle',
                defaultVal: 'round',
                description: tr('La curva de las esquinas en botones y tarjetas.', 'The curve of the corners of buttons and cards.'),
              },
            ],
            p,
          )}
          <p class="mn-body-medium mn-text-muted mn-m-0">${tr(
            'Si pones una esquina dentro de otra, réstale el hueco que las separa: en una tarjeta de 28px con 12px de relleno, la foto lleva 16px.',
            'When you put one corner inside another, take away the gap between them: in a 28px card with 12px of padding, the photo gets 16px.',
          )}</p>
        </section>

        <section class="doc-section-block mn-stack mn-gap-3" id="banco-35-formas">
          <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap">
            <div class="doc-showcase-head" style="margin-block-end: 0">
              <h2 class="doc-showcase-title mn-m-0">${tr('35 formas', '35 shapes')}</h2>
              <p class="doc-showcase-desc mn-m-0">${tr('Elige una y mira cómo la anterior se convierte en ella.', 'Choose one and watch the last one turn into it.')}</p>
            </div>
          </div>
          <article class="mn-card doc-mini-app doc-mini-app--flat" data-mn-variant="outlined" style="max-inline-size: none; padding: 0; background: var(--mn-color-surface-container-low)">
            <div class="doc-mini-canvas" style="background: var(--doc-page-bg); padding: clamp(14px, 2.2vw, 22px)">
            <div class="doc-shape-workbench">
              <div class="mn-stack" style="align-items: center; gap: 12px; min-inline-size: 0" data-doc-visual>
                <div id="sh-stage" class="mn-shape" data-mn-shape="soft-burst" style="--mn-shape-size: 120px; background-color: var(--mn-color-primary-container); color: var(--mn-color-on-primary-container)">
                  ${icon(ICONS.favorite, 32)}
                </div>
                <strong id="sh-current-name" class="mn-title-medium mn-emphasized">soft-burst</strong>
                <div class="mn-row mn-gap-2" style="justify-content: center" aria-hidden="true">
                  <div class="doc-mini-media doc-mini-media--thumb mn-shape" data-sh-sync-shape data-mn-shape="soft-burst" style="--mn-shape-size: 48px; inline-size: 48px; block-size: 48px; border-radius: 0; overflow: hidden">${mediaImg('botanicalStudio', '')}</div>
                  <div class="doc-mini-media doc-mini-media--thumb mn-shape" data-sh-sync-shape data-mn-shape="soft-burst" style="--mn-shape-size: 48px; inline-size: 48px; block-size: 48px; border-radius: 0; overflow: hidden">${mediaImg('ceramicVases', '')}</div>
                  <div class="doc-mini-media doc-mini-media--thumb mn-shape" data-sh-sync-shape data-mn-shape="soft-burst" style="--mn-shape-size: 48px; inline-size: 48px; block-size: 48px; border-radius: 0; overflow: hidden">${mediaImg('coffeePour', '')}</div>
                </div>
                <div class="mn-button-group" data-mn-variant="connected" data-mn-selection-required role="group" aria-label="${tr('Tamaño de forma', 'Shape size')}">
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-sh-size="64px" aria-pressed="false">64px</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-sh-size="120px" aria-pressed="true">120px</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-sh-size="180px" aria-pressed="false">180px</button>
                </div>
                <div class="mn-row" style="justify-content: center; flex-wrap: wrap">
                  <label class="mn-switch"><input id="sh-spin" type="checkbox" /> ${tr('Rotar', 'Spin')}</label>
                  <button id="sh-rand" type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s">${tr('Aleatorio', 'Random')}</button>
                  <button id="sh-copy-svg" type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="s">${tr('Copiar SVG', 'Copy SVG')}</button>
                </div>
              </div>

              <div class="mn-stack" style="gap: 12px; min-inline-size: 0">
                <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap">
                  <label class="mn-search-bar" style="flex: 1 1 220px; max-inline-size: 320px; min-block-size: 40px">
                    ${icon(ICONS.search, 18)}
                    <input id="sh-search" type="search" placeholder="${tr('Buscar: cookie, burst…', 'Search: cookie, burst…')}" aria-label="${tr('Buscar una forma', 'Search shapes')}" />
                  </label>
                  <span id="sh-count" class="mn-label-medium mn-text-muted" aria-live="polite">${M3E_SHAPE_NAMES.length} ${tr('formas', 'shapes')}</span>
                </div>
                <div id="sh-grid" class="doc-shape-grid">
                  ${M3E_SHAPE_NAMES.map(
                    (name) => `
                      <button type="button" class="doc-shape-tile" data-pick-shape="${name}" aria-pressed="${name === 'soft-burst'}">
                        <span class="mn-shape" data-mn-shape="${name}" style="--mn-shape-size: 36px; pointer-events: none"></span>
                        <span class="mn-label-small">${name}</span>
                      </button>
                    `,
                  ).join('')}
                </div>
              </div>
            </div>
            </div>
          </article>
        </section>

        ${showcaseCard({
          id: 'uso-formas-html',
          title: tr('Con algo dentro', 'With something inside'),
          description: tr(
            'Un retrato, un icono o un precio: la forma recorta lo que lleva dentro.',
            'A portrait, an icon or a price: the shape crops whatever is inside.',
          ),
          prefix: p,
          preview: `
            <div class="mn-row mn-justify-center" style="gap: 28px; flex-wrap: wrap">
              <div class="mn-shape" data-mn-shape="clover-4" style="--mn-shape-size: 104px; overflow: hidden">${mediaImg('portraitStudio1', '', { style: 'inline-size: 100%; block-size: 100%; object-fit: cover' })}</div>
              <div class="mn-shape" data-mn-shape="soft-burst" style="--mn-shape-size: 104px; background-color: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container)"><strong class="mn-headline-small mn-emphasized">−20%</strong></div>
              <mn-shape shape="heart" size="104px">${icon(ICONS.star, 32)}</mn-shape>
              <div class="mn-shape mn-shape-spin" data-mn-shape="sunny" style="--mn-shape-size: 104px; background-color: var(--mn-color-primary); color: var(--mn-color-on-primary)"><span>${icon(ICONS.light, 36)}</span></div>
            </div>
          `,
          code: `<div class="mn-shape" data-mn-shape="clover-4">
  <img src="/marta.webp" alt="Marta Gómez">
</div>

<!-- ${tr('Más grande y con otro color', 'Larger and in another color')} -->
<div
  class="mn-shape"
  data-mn-shape="soft-burst"
  style="--mn-shape-size: 104px; background-color: var(--mn-color-tertiary-container)"
>
  −20%
</div>

<!-- ${tr('Gira despacio, y lo de dentro se queda derecho', 'Turns slowly, and what is inside stays upright')} -->
<div class="mn-shape mn-shape-spin" data-mn-shape="sunny">
  <svg>...</svg>
</div>`,
        })}

        <section class="doc-section-block mn-stack mn-gap-3" id="atributos-formas">
          <h2 class="mn-title-large mn-emphasized mn-m-0">${tr('Clases y atributos', 'Classes and attributes')}</h2>
          ${propList(
            [
              {
                name: '.mn-shape',
                type: tr('clase', 'class'),
                description: tr('La forma. Una foto dentro la llena entera.', 'The shape. A photo inside fills it.'),
              },
              {
                name: 'data-mn-shape',
                type: tr('nombre', 'name'),
                description: tr('Una de las 35. Al cambiarla, la forma se transforma en la nueva.', 'One of the 35. When it changes, the shape turns into the new one.'),
              },
              {
                name: '--mn-shape-size',
                type: tr('medida', 'length'),
                defaultVal: '3rem',
                description: tr('Su lado.', 'Its side.'),
              },
              {
                name: '.mn-shape-spin',
                type: tr('clase', 'class'),
                description: tr(
                  'Junto a `.mn-shape`. La hace girar. Con prefers-reduced-motion se queda quieta.',
                  'Next to `.mn-shape`. Makes it turn. With prefers-reduced-motion it stays still.',
                ),
              },
            ],
            p,
          )}
        </section>

        ${showcaseCard({
          id: 'morpher-programatico-formas',
          title: tr('De una forma a otra', 'From one shape to another'),
          description: tr(
            'Mueve la barra para ver los pasos intermedios o deja que un resorte haga el camino.',
            'Move the slider to see the steps in between, or let a spring make the trip.',
          ),
          prefix: p,
          centered: false,
          preview: `
            <div class="mn-stack mn-w-full" style="max-inline-size: 620px; margin-inline: auto; gap: 14px">
              <div class="mn-row mn-gap-6 mn-justify-center">
                <div class="doc-labeled-item">
                  <div id="sh-morph-poly" class="mn-shape" style="--mn-shape-size: 132px; background-color: var(--mn-color-primary); transition: none"></div>
                  <span class="mn-label-medium mn-text-muted">${tr('En CSS', 'In CSS')}</span>
                </div>
                <div class="doc-labeled-item">
                  <svg viewBox="0 0 100 100" width="132" height="132" role="img" aria-label="${tr('La misma forma en SVG', 'The same shape in SVG')}">
                    <path id="sh-morph-svg" d="${M3E_SHAPES['soft-burst'].path}" fill="var(--mn-color-tertiary)" />
                  </svg>
                  <span class="mn-label-medium mn-text-muted">${tr('En SVG', 'In SVG')}</span>
                </div>
              </div>
              <div class="mn-grid" style="--mn-grid-min: 170px; gap: 10px">
                <div class="mn-field">
                  <div class="mn-field-box">
                    <select id="sh-morph-from" class="mn-field-input">
                      ${M3E_SHAPE_NAMES.map((n) => `<option value="${n}" ${n === 'soft-burst' ? 'selected' : ''}>${n}</option>`).join('')}
                    </select>
                    <label class="mn-field-label" for="sh-morph-from">${tr('Desde', 'From')}</label>
                  </div>
                </div>
                <div class="mn-field">
                  <div class="mn-field-box">
                    <select id="sh-morph-to" class="mn-field-input">
                      ${M3E_SHAPE_NAMES.map((n) => `<option value="${n}" ${n === 'heart' ? 'selected' : ''}>${n}</option>`).join('')}
                    </select>
                    <label class="mn-field-label" for="sh-morph-to">${tr('Hasta', 'To')}</label>
                  </div>
                </div>
              </div>
              <div class="mn-row mn-gap-3" style="align-items: center">
                <span class="mn-label-large mn-tabular-nums" id="sh-morph-t-lbl" style="min-inline-size: 48px">0%</span>
                <mn-slider id="sh-morph-t" min="-0.15" max="1.15" step="0.01" value="0" size="xs" label="${tr('Avance', 'Progress')}" style="flex: 1 1 160px; min-inline-size: 0"></mn-slider>
                <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" id="sh-morph-anim">${tr('Animar', 'Animate')}</button>
              </div>
            </div>
          `,
          code: `import { morphShapesToPolygon, morphShapesToSvgPath } from '@moni-labs/ui';

// ${tr('A medio camino entre las dos', 'Half way between the two')}
photo.style.clipPath = morphShapesToPolygon('soft-burst', 'heart', 0.5);

// ${tr('Lo mismo, para un <path> en una caja de 100 × 100', 'The same, for a <path> in a box of 100 × 100')}
path.setAttribute('d', morphShapesToSvgPath('soft-burst', 'heart', 0.5));`,
        })}

        <section class="doc-section-block mn-stack mn-gap-3" id="funciones-formas">
          <h2 class="mn-title-large mn-emphasized mn-m-0">JavaScript</h2>
          <p class="mn-body-medium mn-text-muted">${tr(
            'Solo hace falta si quieres llevar tú el movimiento, por ejemplo al arrastrar.',
            'You only need it to drive the movement yourself, for example while dragging.',
          )}</p>
          ${propList(
            [
              {
                name: 'morphShapesToPolygon(from, to, progress, inset?)',
                type: 'string',
                description: tr(
                  'Un `polygon()` para `clip-path`. El avance va de 0 a 1, y puede pasarse un poco si quieres rebote. `inset` deja aire alrededor: `0.05` es un 5%.',
                  'A `polygon()` for `clip-path`. Progress goes from 0 to 1, and may go a little beyond for a bounce. `inset` leaves room around: `0.05` is 5%.',
                ),
              },
              {
                name: 'morphShapesToSvgPath(from, to, progress, inset?)',
                type: 'string',
                description: tr('Lo mismo para el atributo `d` de un `<path>`.', 'The same for the `d` attribute of a `<path>`.'),
              },
              {
                name: 'M3E_SHAPE_NAMES',
                type: 'readonly string[]',
                description: tr('Los 35 nombres.', 'The 35 names.'),
              },
              {
                name: 'M3E_SHAPES',
                type: 'Record<M3EShapeName, M3EShapeData>',
                description: tr(
                  'Los datos de cada una: `M3E_SHAPES.heart.path` es su `d` para un `<path>`, en una caja de 100 × 100.',
                  'The data of each one: `M3E_SHAPES.heart.path` is its `d` for a `<path>`, in a box of 100 × 100.',
                ),
              },
            ],
            p,
          )}
        </section>

        ${renderReference(['mn-shape'], ['Shape'], p)}
      `;
    },
    mount: (container, ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const copiedLbl = tr('Copiado', 'Copied');
      const stage = container.querySelector<HTMLElement>('#sh-stage');
      const label = container.querySelector<HTMLElement>('#sh-current-name');
      const spin = container.querySelector<HTMLInputElement>('#sh-spin');
      const randBtn = container.querySelector<HTMLButtonElement>('#sh-rand');
      const svgBtn = container.querySelector<HTMLButtonElement>('#sh-copy-svg');
      const search = container.querySelector<HTMLInputElement>('#sh-search');
      const countEl = container.querySelector<HTMLElement>('#sh-count');
      let active: M3EShapeName = 'soft-burst';

      const select = (name: M3EShapeName) => {
        active = name;
        stage?.setAttribute('data-mn-shape', name);
        container.querySelectorAll<HTMLElement>('[data-sh-sync-shape]').forEach((el) => {
          el.setAttribute('data-mn-shape', name);
        });
        if (label) label.textContent = name;
        container.querySelectorAll<HTMLButtonElement>('[data-pick-shape]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.pickShape === name));
        });
      };

      const onSearch = () => {
        const q = search?.value.trim().toLowerCase() ?? '';
        let visible = 0;
        container.querySelectorAll<HTMLButtonElement>('[data-pick-shape]').forEach((tile) => {
          const name = (tile.dataset.pickShape ?? '').toLowerCase();
          const match = !q || name.includes(q);
          tile.hidden = !match;
          if (match) visible++;
        });
        if (countEl) {
          countEl.textContent = en
            ? `${visible} ${visible === 1 ? 'shape' : 'shapes'}`
            : `${visible} ${visible === 1 ? 'forma' : 'formas'}`;
        }
      };

      const onClick = async (e: MouseEvent) => {
        const target = e.target as Element | null;
        const sizeBtn = target?.closest?.<HTMLButtonElement>('[data-sh-size]');
        if (sizeBtn?.dataset.shSize && stage) {
          stage.style.setProperty('--mn-shape-size', sizeBtn.dataset.shSize);
          container.querySelectorAll<HTMLButtonElement>('[data-sh-size]').forEach((b) => {
            b.setAttribute('aria-pressed', String(b === sizeBtn));
          });
          return;
        }
        const tile = target?.closest?.<HTMLButtonElement>('[data-pick-shape]');
        if (tile?.dataset.pickShape) {
          select(tile.dataset.pickShape as M3EShapeName);
          return;
        }
        const varBtn = target?.closest?.<HTMLElement>('[data-copy-var]');
        if (varBtn?.dataset.copyVar) {
          const token = `var(--${ctx.getCodePrefix()}-${varBtn.dataset.copyVar})`;
          await copyText(token, tr(`Copiado ${token}`, `Copied ${token}`));
          return;
        }
        const clsBtn = target?.closest?.<HTMLElement>('[data-copy-cls]');
        if (clsBtn?.dataset.copyCls) {
          const full = `${ctx.getCodePrefix()}-${clsBtn.dataset.copyCls}`;
          await copyText(full, tr(`Copiado "${full}"`, `Copied "${full}"`));
        }
      };

      const onSpin = () => stage?.classList.toggle('mn-shape-spin', Boolean(spin?.checked));
      const onRand = () => {
        const pick = M3E_SHAPE_NAMES[Math.floor(Math.random() * M3E_SHAPE_NAMES.length)];
        if (pick) select(pick);
      };
      const onCopySvg = async () => {
        const svg = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><path d="${M3E_SHAPES[active].path}" fill="currentColor"/></svg>`;
        await copyText(svg, tr(`SVG de "${active}" copiado`, `Copied SVG for "${active}"`));
        flashCopied(svgBtn, copiedLbl);
      };

      search?.addEventListener('input', onSearch);
      container.addEventListener('click', onClick);
      spin?.addEventListener('change', onSpin);
      randBtn?.addEventListener('click', onRand);
      svgBtn?.addEventListener('click', onCopySvg);

      // Programmatic morpher controls
      const polyTarget = container.querySelector<HTMLElement>('#sh-morph-poly');
      const svgTarget = container.querySelector<SVGPathElement>('#sh-morph-svg');
      const fromSel = container.querySelector<HTMLSelectElement>('#sh-morph-from');
      const toSel = container.querySelector<HTMLSelectElement>('#sh-morph-to');
      const tInput = container.querySelector<HTMLElement & { value: string }>('#sh-morph-t');
      const tLabel = container.querySelector<HTMLElement>('#sh-morph-t-lbl');
      const animBtn = container.querySelector<HTMLButtonElement>('#sh-morph-anim');
      let morphRaf = 0;
      const applyMorphT = (t: number) => {
        if (!polyTarget || !svgTarget || !fromSel || !toSel || !tLabel) return;
        const from = fromSel.value as M3EShapeName;
        const to = toSel.value as M3EShapeName;
        polyTarget.style.clipPath = morphShapesToPolygon(from, to, t);
        svgTarget.setAttribute('d', morphShapesToSvgPath(from, to, t));
        tLabel.textContent = `${Math.round(t * 100)}%`;
      };
      const onMorphInput = () => {
        cancelAnimationFrame(morphRaf);
        if (tInput) applyMorphT(Number(tInput.value));
      };
      const onMorphAnimate = () => {
        cancelAnimationFrame(morphRaf);
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 680);
          const val = p >= 1 ? 1 : 1 - Math.exp(-6.5 * p) * Math.cos(p * Math.PI * 2.2);
          if (tInput) tInput.value = val.toFixed(2);
          applyMorphT(val);
          if (p < 1) morphRaf = requestAnimationFrame(tick);
        };
        morphRaf = requestAnimationFrame(tick);
      };
      fromSel?.addEventListener('change', onMorphInput);
      toSel?.addEventListener('change', onMorphInput);
      tInput?.addEventListener('input', onMorphInput);
      animBtn?.addEventListener('click', onMorphAnimate);
      if (tInput) applyMorphT(Number(tInput.value));

      return () => {
        cancelAnimationFrame(morphRaf);
        search?.removeEventListener('input', onSearch);
        container.removeEventListener('click', onClick);
        spin?.removeEventListener('change', onSpin);
        randBtn?.removeEventListener('click', onRand);
        svgBtn?.removeEventListener('click', onCopySvg);
        fromSel?.removeEventListener('change', onMorphInput);
        toSel?.removeEventListener('change', onMorphInput);
        tInput?.removeEventListener('input', onMorphInput);
        animBtn?.removeEventListener('click', onMorphAnimate);
      };
    },
  },

  /* ======================================================================== */
  /* 5. Styles / Motion                                                       */
  /* ======================================================================== */
  {
    route: 'estilos/movimiento',
    section: 'estilos',
    group: 'Fundamentos',
    groupEn: 'Foundations',
    title: 'Movimiento',
    titleEn: 'Motion',
    icon: ICONS.motion,
    summary: 'Los resortes que mueven los componentes y cómo usarlos en tu página.',
    summaryEn: 'The springs that move the components, and how to use them in your page.',
    keywords: ['movimiento', 'motion', 'spring', 'physics', 'linear', 'spatial', 'effects', 'starting-style', 'reduced-motion'],
    keywordsEn: ['motion', 'spring', 'physics', 'linear', 'spatial', 'effects', 'starting-style', 'reduced-motion', 'animation'],
    render: (ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const p = ctx.getCodePrefix();
      const tracks = [
        ['spatial-fast', 'Spatial Fast', M3E_SPRINGS.expressive.spatial.fast, M3E_SPRINGS.standard.spatial.fast],
        ['spatial-default', 'Spatial Default', M3E_SPRINGS.expressive.spatial.default, M3E_SPRINGS.standard.spatial.default],
        ['spatial-slow', 'Spatial Slow', M3E_SPRINGS.expressive.spatial.slow, M3E_SPRINGS.standard.spatial.slow],
        ['effects-fast', 'Effects Fast', M3E_SPRINGS.expressive.effects.fast, M3E_SPRINGS.standard.effects.fast],
        ['effects-default', 'Effects Default', M3E_SPRINGS.expressive.effects.default, M3E_SPRINGS.standard.effects.default],
        ['effects-slow', 'Effects Slow', M3E_SPRINGS.expressive.effects.slow, M3E_SPRINGS.standard.effects.slow],
      ] as const;

      return `
        ${docHero(
          tr('Estilos · Fundamentos', 'Styles · Foundations'),
          tr('Movimiento', 'Motion'),
          tr(
            'Cada cambio se mueve como un resorte: con rebote para jugar, sin él para trabajar.',
            'Every change moves like a spring: with bounce to play, without it to work.',
          ),
        )}

        <section class="doc-section-block mn-stack mn-gap-3" id="pista-resortes">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('Doce resortes', 'Twelve springs')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr('Pulsa Probar: el punto grande se mueve con el esquema expresivo; el pequeño, con el estándar.', 'Press Run: the large dot uses the expressive scheme; the small one, the standard scheme.')}</p>
          </div>
          <article class="mn-card doc-mini-app doc-mini-app--flat" data-mn-variant="outlined" style="max-inline-size: none; padding: 0; background: var(--mn-color-surface-container-low)">
            <div class="doc-mini-canvas" style="background: var(--doc-page-bg); gap: 14px; padding: clamp(14px, 2.2vw, 22px)">
            <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap">
              <div class="mn-row mn-gap-3" style="flex-wrap: wrap">
                <button id="mo-fire" type="button" class="mn-button" data-mn-variant="filled">
                  ${icon(ICONS.play, 18)} ${tr('Probar', 'Run')}
                </button>
                <div class="mn-button-group" data-mn-variant="connected" data-mn-selection-required id="mo-scheme">
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-scheme="compare" aria-pressed="true">${tr('Comparar', 'Compare')}</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-scheme="expressive" aria-pressed="false">${tr('Expresivo', 'Expressive')}</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-scheme="standard" aria-pressed="false">${tr('Estándar', 'Standard')}</button>
                </div>
                <label class="mn-switch"><input id="mo-reduced" type="checkbox" /> ${tr('Movimiento reducido', 'Reduced motion')}</label>
              </div>
              <div id="mo-legend" class="mn-row mn-gap-3 mn-label-small mn-text-muted" data-doc-visual>
                <span class="mn-row mn-gap-1"><span style="inline-size:10px;block-size:10px;border-radius:50%;background:var(--mn-color-primary)"></span>${tr('Expresivo', 'Expressive')}</span>
                <span class="mn-row mn-gap-1"><span style="inline-size:10px;block-size:10px;border-radius:50%;background:var(--mn-color-tertiary)"></span>${tr('Estándar', 'Standard')}</span>
              </div>
            </div>
            <hr class="mn-divider" />
            <div id="mo-arena" class="mn-stack" data-mn-motion="expressive" style="gap: 14px">
              ${tracks
                .map(([token, label, expSpec, stdSpec]) => {
                  const expMs = compileSpring(expSpec).durationMs;
                  const stdMs = compileSpring(stdSpec).durationMs;
                  const isSpatial = token.startsWith('spatial');
                  return `
                    <div class="doc-spring-row">
                      <div class="mn-stack" style="gap: 4px">
                        <div class="mn-row mn-justify-between mn-gap-2">
                          <span class="mn-label-large mn-emphasized">${label}</span>
                          <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs" data-copy-spring="${token}">
                            ${icon(ICONS.copy, 14)} ${tr('Copiar', 'Copy')}
                          </button>
                        </div>
                        <span class="mn-label-small mn-text-muted mn-tabular-nums">
                          ${tr('Expresivo', 'Expressive')} ${expMs} ms · ${tr('Estándar', 'Standard')} ${stdMs} ms
                        </span>
                      </div>
                      <div class="doc-spring-track">
                        <div class="doc-spring-puck" data-mo-puck data-mo-kind="${isSpatial ? 'spatial' : 'effects'}" data-mo-token="${token}" style="transition: translate var(--mn-motion-${token}), border-radius var(--mn-motion-${token})"></div>
                        <div data-mn-motion="standard" data-mo-compare-row>
                          <div class="doc-spring-puck doc-spring-puck--sm" data-mo-puck data-mo-kind="${isSpatial ? 'spatial' : 'effects'}" data-mo-token="${token}" style="transition: translate var(--mn-motion-${token}), border-radius var(--mn-motion-${token})"></div>
                        </div>
                      </div>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
          </article>
        </section>

        ${showcaseCard({
          id: 'panel-starting-style',
          backdrop: 'tone',
          title: tr('Entrar y salir', 'Coming and going'),
          description: tr(
            'Los detalles suben al aparecer y se desvanecen al irse, solo con CSS.',
            'The details rise as they appear and fade as they leave, with CSS alone.',
          ),
          prefix: p,
          preview: `
            <div class="mn-stack" style="gap: 0; inline-size: 340px; max-inline-size: 100%; min-block-size: 214px">
              <div class="mn-stack" style="gap: 16px; padding: 20px; border-radius: 24px; background: var(--doc-demo-card); color: var(--mn-color-on-surface)">
                <div class="mn-row mn-justify-between" style="flex-wrap: nowrap; gap: 12px">
                  <div class="mn-stack" style="gap: 2px; min-inline-size: 0">
                    <strong class="mn-title-medium mn-emphasized">${tr('Tu pedido', 'Your order')}</strong>
                    <span class="mn-body-medium mn-text-muted">${tr('Llega mañana', 'Arrives tomorrow')}</span>
                  </div>
                  <button id="mo-panel-toggle" type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-expanded="true" aria-controls="mo-panel-demo">${tr('Ocultar', 'Hide')}</button>
                </div>
                <div id="mo-panel-demo" class="mn-panel" data-mn-transition="slide-up">
                  <div class="mn-stack mn-body-medium" style="gap: 10px; padding: 16px; border-radius: 16px; background: var(--mn-color-primary-container); color: var(--mn-color-on-primary-container)">
                    <span class="mn-row" style="gap: 10px; flex-wrap: nowrap">${icon(ICONS.schedule, 20)} ${tr('Entre las 10:00 y las 12:00', 'Between 10 AM and noon')}</span>
                    <span class="mn-row" style="gap: 10px; flex-wrap: nowrap">${icon(ICONS.place, 20)} ${tr('Calle Mayor, 12', '12 Main Street')}</span>
                    <span class="mn-row" style="gap: 10px; flex-wrap: nowrap">${icon(ICONS.archive, 20)} ${tr('Dos libros, un paquete', 'Two books, one parcel')}</span>
                  </div>
                </div>
              </div>
            </div>
          `,
          code: `<button class="mn-button" aria-expanded="false" aria-controls="details">${tr('Detalles', 'Details')}</button>

<div class="mn-panel" id="details" data-mn-transition="slide-up" hidden>
  ${tr('Entre las 10:00 y las 12:00', 'Between 10 AM and noon')}
</div>

<script>
  const button = document.querySelector('[aria-controls="details"]');
  const details = document.querySelector('#details');

  button.addEventListener('click', () => {
    details.hidden = !details.hidden;
    button.ariaExpanded = String(!details.hidden);
  });
</script>`,
        })}

        <section class="doc-section-block mn-stack mn-gap-3" id="tokens-movimiento">
          <h2 class="mn-title-large mn-emphasized mn-m-0">${tr('En tu CSS', 'In your CSS')}</h2>
          <p class="mn-body-medium mn-text-muted">${withCode(
            tr(
              'Cada variable trae juntas la duración y la curva. Usa las `spatial` para lo que se mueve o cambia de tamaño, y las `effects` para los colores y la opacidad.',
              'Each variable brings the duration and the curve together. Use the `spatial` ones for what moves or changes size, and the `effects` ones for colors and opacity.',
            ),
          )}</p>
          ${codeBlock(
            `.photo {
  transition:
    scale var(--mn-motion-spatial-default),
    opacity var(--mn-motion-effects-default);
}`,
            p,
            'CSS',
          )}
          ${propList(
            [
              {
                name: '--mn-motion-spatial-default',
                description: tr(
                  'Posición, tamaño y esquinas, con rebote. También `-fast`, para algo pequeño como un botón, y `-slow`, para una pantalla entera.',
                  'Position, size and corners, with a bounce. Also `-fast`, for something small like a button, and `-slow`, for a whole screen.',
                ),
              },
              {
                name: '--mn-motion-effects-default',
                description: tr('Colores, sombras y opacidad, sin rebote. También `-fast` y `-slow`.', 'Colors, shadows and opacity, without a bounce. Also `-fast` and `-slow`.'),
              },
              {
                name: '--mn-motion-spatial-default-duration',
                type: tr('tiempo', 'time'),
                description: tr(
                  'La duración sola. La curva es `--mn-motion-spatial-default-easing`. Las demás se llaman igual.',
                  'The duration alone. The curve is `--mn-motion-spatial-default-easing`. The rest are named the same way.',
                ),
              },
              {
                name: '--mn-duration-medium2',
                type: tr('tiempo', 'time'),
                description: tr('Las duraciones de Material, de `short1` (50 ms) a `extra-long4` (1 s).', 'The durations of Material, from `short1` (50 ms) to `extra-long4` (1 s).'),
              },
              {
                name: '--mn-easing-emphasized',
                type: tr('curva', 'curve'),
                description: tr(
                  'Las curvas de Material: `standard` y `emphasized`, solas o terminadas en `-decelerate` (al entrar) y `-accelerate` (al salir).',
                  'The curves of Material: `standard` and `emphasized`, alone or ending in `-decelerate` (coming in) and `-accelerate` (going out).',
                ),
              },
              {
                name: 'data-mn-motion',
                type: '"expressive" | "standard"',
                defaultVal: '"expressive"',
                description: tr('En la página o en una parte de ella. Con `standard`, nada rebota.', 'On the page or on a part of it. With `standard`, nothing bounces.'),
              },
              {
                name: '.mn-panel',
                type: tr('clase', 'class'),
                description: tr('Entra y sale con suavidad al quitar y poner `hidden`.', 'Comes and goes smoothly as `hidden` is removed and added.'),
              },
              {
                name: 'data-mn-transition',
                type: '"slide-up" | "slide-start" | "slide-end"',
                description: tr('En `.mn-panel`. Hacia dónde se desliza al entrar. Sin él, solo se funde.', 'On `.mn-panel`. Where it slides as it comes in. Without it, it only fades.'),
              },
              {
                name: 'data-mn-no-animate',
                type: tr('booleano', 'boolean'),
                description: tr('Nada se mueve dentro mientras esté puesto.', 'Nothing moves inside while it is there.'),
              },
            ],
            p,
          )}
          <p class="mn-body-medium mn-text-muted mn-m-0">${tr(
            'Si la persona pide menos movimiento en su sistema, nada se desplaza ni rebota: solo quedan fundidos muy cortos. No tienes que hacer nada.',
            'When the person asks their system for less motion, nothing moves or bounces: only very short fades are left. You do not have to do anything.',
          )}</p>
        </section>

        <section class="doc-section-block mn-stack mn-gap-3" id="movimiento-javascript">
          <h2 class="mn-title-large mn-emphasized mn-m-0">${tr('Con JavaScript', 'With JavaScript')}</h2>
          <p class="mn-body-medium mn-text-muted">${tr(
            'Para seguir con el mismo impulso cuando se suelta algo que se estaba arrastrando.',
            'To go on with the same momentum when something that was being dragged is let go.',
          )}</p>
          ${codeBlock(
            `import { advanceSpring, M3E_SPRINGS } from '@moni-labs/ui';

const spring = { value: 40, velocity: 900, target: 0 };

function step() {
  const settled = advanceSpring(spring, M3E_SPRINGS.expressive.spatial.default, 1 / 60);
  card.style.translate = \`\${spring.value}px\`;
  if (!settled) requestAnimationFrame(step);
}

step();`,
            p,
            'TS',
          )}
          ${propList(
            [
              {
                name: 'advanceSpring(state, spring, seconds)',
                type: 'boolean',
                description: tr(
                  'Da un paso y guarda en `state` la posición y la velocidad nuevas. Devuelve `true` cuando ya ha llegado.',
                  'Takes a step and keeps the new position and velocity in `state`. Returns `true` once it has arrived.',
                ),
              },
              {
                name: 'compileSpring(spring)',
                type: 'CompiledSpring',
                description: tr(
                  'El mismo resorte como `durationMs` y `easing`, para `element.animate()`.',
                  'The same spring as `durationMs` and `easing`, for `element.animate()`.',
                ),
              },
              {
                name: 'M3E_SPRINGS',
                description: tr(
                  'Los doce resortes: `expressive` o `standard`, `spatial` o `effects`, y `fast`, `default` o `slow`.',
                  'The twelve springs: `expressive` or `standard`, `spatial` or `effects`, and `fast`, `default` or `slow`.',
                ),
              },
              {
                name: 'prefersReducedMotion()',
                type: 'boolean',
                description: tr('Si la persona ha pedido menos movimiento.', 'Whether the person has asked for less motion.'),
              },
              {
                name: 'observeReducedMotion(callback)',
                type: '() => void',
                description: tr(
                  'Llama a `callback` ahora y cada vez que esa preferencia cambie. Devuelve cómo dejar de hacerlo.',
                  'Calls `callback` now and every time that preference changes. Returns how to stop.',
                ),
              },
            ],
            p,
          )}
        </section>
      `;
    },
    mount: (container, ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const copiedLbl = tr('Copiado', 'Copied');
      const arena = container.querySelector<HTMLElement>('#mo-arena');
      const fireBtn = container.querySelector<HTMLButtonElement>('#mo-fire');
      const schemeGroup = container.querySelector<HTMLElement>('#mo-scheme');
      const reducedToggle = container.querySelector<HTMLInputElement>('#mo-reduced');
      const legend = container.querySelector<HTMLElement>('#mo-legend');
      const panelBtn = container.querySelector<HTMLButtonElement>('#mo-panel-toggle');
      const panelDemo = container.querySelector<HTMLElement>('#mo-panel-demo');
      let toggled = false;

      const onFire = () => {
        toggled = !toggled;
        arena?.toggleAttribute('data-fired', toggled);
      };

      const onReduced = () => {
        const reduced = Boolean(reducedToggle?.checked);
        arena?.querySelectorAll<HTMLElement>('[data-mo-puck]').forEach((puck) => {
          const token = puck.dataset.moToken;
          const kind = puck.dataset.moKind;
          if (!token) return;
          puck.style.transition = reduced
            ? kind === 'spatial'
              ? 'translate 1ms linear, border-radius 1ms linear'
              : 'translate 120ms linear, border-radius 120ms linear'
            : `translate var(--mn-motion-${token}), border-radius var(--mn-motion-${token})`;
        });
      };

      const onCopySpring = async (e: MouseEvent) => {
        const btn = (e.target as Element | null)?.closest?.<HTMLButtonElement>('[data-copy-spring]');
        if (!btn?.dataset.copySpring) return;
        const tok = `var(--${ctx.getCodePrefix()}-motion-${btn.dataset.copySpring})`;
        await copyText(tok, tr(`Copiado ${tok}`, `Copied ${tok}`));
        flashCopied(btn, copiedLbl);
      };

      const onScheme = (e: MouseEvent) => {
        const b = (e.target as Element | null)?.closest?.<HTMLButtonElement>('[data-scheme]');
        const mode = b?.dataset.scheme;
        if (!mode || !arena) return;
        schemeGroup?.querySelectorAll<HTMLButtonElement>('[data-scheme]').forEach((btn) => {
          btn.setAttribute('aria-pressed', String(btn === b));
        });
        const compareRows = arena.querySelectorAll<HTMLElement>('[data-mo-compare-row]');
        if (mode === 'compare') {
          arena.setAttribute('data-mn-motion', 'expressive');
          compareRows.forEach((r) => { r.hidden = false; });
          if (legend) legend.hidden = false;
        } else {
          arena.setAttribute('data-mn-motion', mode);
          compareRows.forEach((r) => { r.hidden = true; });
          if (legend) legend.hidden = true;
        }
      };

      const onPanelToggle = () => {
        if (!panelDemo || !panelBtn) return;
        panelDemo.hidden = !panelDemo.hidden;
        panelBtn.setAttribute('aria-expanded', String(!panelDemo.hidden));
        panelBtn.textContent = panelDemo.hidden ? tr('Ver detalles', 'See details') : tr('Ocultar', 'Hide');
      };

      fireBtn?.addEventListener('click', onFire);
      reducedToggle?.addEventListener('change', onReduced);
      container.addEventListener('click', onCopySpring);
      schemeGroup?.addEventListener('click', onScheme);
      panelBtn?.addEventListener('click', onPanelToggle);
      return () => {
        fireBtn?.removeEventListener('click', onFire);
        reducedToggle?.removeEventListener('change', onReduced);
        container.removeEventListener('click', onCopySpring);
        schemeGroup?.removeEventListener('click', onScheme);
        panelBtn?.removeEventListener('click', onPanelToggle);
      };
    },
  },

  /* ======================================================================== */
  /* 6. Styles / Elevation and surfaces                                       */
  /* ======================================================================== */
  {
    route: 'estilos/elevacion',
    section: 'estilos',
    group: 'Fundamentos',
    groupEn: 'Foundations',
    title: 'Elevación y superficies',
    titleEn: 'Elevation & surfaces',
    shortTitle: 'Elevación',
    shortTitleEn: 'Elevation',
    icon: ICONS.layers,
    summary: 'Sombras, superficies, estados y textos sobre fotos.',
    summaryEn: 'Shadows, surfaces, states, and text over photos.',
    keywords: ['elevacion', 'elevation', 'surface', 'shadow', 'state layer', 'ripple', 'mn-interactive', 'installPress', 'focus', 'glass', 'scrim'],
    keywordsEn: ['elevation', 'surface', 'shadow', 'state layer', 'ripple', 'mn-interactive', 'installPress', 'focus', 'glass', 'scrim'],
    render: (ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          tr('Estilos · Fundamentos', 'Styles · Foundations'),
          tr('Elevación y superficies', 'Elevation & surfaces'),
          tr(
            'Tonos y sombras dicen qué queda por encima y qué se puede tocar.',
            'Tones and shadows say what sits on top and what can be touched.',
          ),
        )}

        <section class="doc-section-block mn-stack mn-gap-4" id="jerarquia-tonal-app">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('Quién va encima', 'What goes on top')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr('Cuanto más sube algo, más sombra lleva. Casi todo se queda en los tres primeros niveles.', 'The higher something sits, the more shadow it has. Almost everything stays on the first three levels.')}</p>
          </div>
          <div class="mn-grid" style="--mn-grid-min: min(220px, 100%); gap: 28px 20px; padding: clamp(24px, 3.4vw, 36px); border-radius: 26px; background: var(--doc-panel-bg)" data-doc-visual>
            ${(
              [
                [
                  tr('Nivel 1', 'Level 1'),
                  tr('Tarjeta', 'Card'),
                  `<div class="mn-surface-container-low mn-elevation-1" style="inline-size: 200px; max-inline-size: 100%; padding: 12px; border-radius: 20px; display: flex; flex-direction: column; gap: 12px">
                    ${photoBlock('pineLake', 92, { radius: 12 })}
                    <div><strong class="mn-title-small mn-emphasized">${tr('Lago del pinar', 'Pine lake')}</strong><div class="mn-body-small mn-text-muted">${tr('A dos horas a pie', 'Two hours on foot')}</div></div>
                  </div>`,
                ],
                [
                  tr('Nivel 2', 'Level 2'),
                  tr('Menú', 'Menu'),
                  `<div class="mn-surface-container mn-elevation-2" style="inline-size: 184px; max-inline-size: 100%; padding: 6px; border-radius: 18px">
                    ${(
                      [
                        [ICONS.share, tr('Compartir', 'Share')],
                        [ICONS.edit, tr('Editar', 'Edit')],
                        [ICONS.archive, tr('Archivar', 'Archive')],
                      ] as const
                    )
                      .map(([glyph, text]) => `<div class="mn-row mn-label-large" style="gap: 12px; padding: 11px 12px; flex-wrap: nowrap">${icon(glyph, 20)} ${text}</div>`)
                      .join('')}
                  </div>`,
                ],
                [
                  tr('Nivel 3', 'Level 3'),
                  tr('Botón flotante', 'Floating button'),
                  `<span class="mn-fab" data-mn-variant="primary">${icon(ICONS.edit, 24)}<span>${tr('Redactar', 'Compose')}</span></span>`,
                ],
              ] as const
            )
              .map(
                ([level, name, specimen]) => `
                  <div class="mn-stack" style="gap: 20px; align-items: center; justify-content: flex-end; text-align: start">
                    <div aria-hidden="true" style="flex: 1 1 auto; display: grid; place-items: center; inline-size: 100%">${specimen}</div>
                    <div style="text-align: center"><strong class="mn-title-small mn-emphasized">${level}</strong><div class="mn-body-small mn-text-muted">${name}</div></div>
                  </div>
                `,
              )
              .join('')}
          </div>
        </section>

        ${showcaseCard({
          id: 'niveles-elevacion',
          backdrop: 'tone',
          title: tr('Niveles', 'Levels'),
          description: tr(
            'De plano a muy alto, cada uno sobre la superficie que le va. Pulsa un nivel para copiar su clase.',
            'From flat to very high, each one on the surface that suits it. Click a level to copy its class.',
          ),
          prefix: p,
          centered: false,
          preview: `
            <div class="mn-w-full">
              <div class="mn-grid" style="--mn-grid-min: min(190px, 40%); gap: 22px; padding: 8px">
                ${ELEVATION_SPECS.map(
                  ([lvl, , surface]) => `
                    <button type="button" class="mn-${surface} mn-elevation-${lvl} mn-round-md mn-p-3 mn-stack mn-items-center mn-justify-center mn-border-0" data-copy-cls="elevation-${lvl}" style="cursor:pointer;min-block-size:104px;border-radius:20px">
                      <strong class="mn-label-large mn-emphasized">${tr('Nivel', 'Level')} ${lvl}</strong>
                      <code class="mn-label-small mn-text-muted">.${escapeHtml(p)}-elevation-${lvl}</code>
                    </button>
                  `,
                ).join('')}
              </div>
            </div>
          `,
          code: en
            ? `<!-- A surface, and the shadow of its level -->
<div class="mn-surface-container-low mn-elevation-1 mn-round-md mn-p-4">Route of the day</div>
<div class="mn-surface-container-high mn-elevation-3 mn-round-lg mn-p-4">Floating panel</div>`
            : `<!-- Una superficie y la sombra de su nivel -->
<div class="mn-surface-container-low mn-elevation-1 mn-round-md mn-p-4">Ruta del día</div>
<div class="mn-surface-container-high mn-elevation-3 mn-round-lg mn-p-4">Panel flotante</div>`,
        })}

        <section class="doc-section-block mn-stack mn-gap-4" id="tokens-elevacion">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('En tu CSS', 'In your CSS')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr(
              'Cada nivel junta una sombra con el tono de su superficie.',
              'Each level pairs a shadow with the tone of its surface.',
            )}</p>
          </div>
          ${propList(
            ELEVATION_SPECS.map(([level, dp, surface, shadow]) => ({
              name: `--mn-elevation-${level}`,
              type: dp,
              description: `${tr('Sobre', 'On')} \`--mn-color-${surface}\`. ${shadow === 'none' ? tr('Sin sombra.', 'No shadow.') : `${tr('Sombra', 'Shadow')}: \`${shadow}\`.`}`,
            })),
            p,
          )}
        </section>

        ${showcaseCard({
          id: 'escalera-superficies',
          title: tr('Superficies y colores', 'Surfaces and colors'),
          description: tr(
            'Fondos listos para usar, con su color de texto incluido. Pulsa uno para copiar su clase.',
            'Ready-made backgrounds with their text color included. Click one to copy its class.',
          ),
          prefix: p,
          centered: false,
          preview: `
            <div class="mn-stack mn-w-full" style="gap: 14px">
              <div class="mn-grid" style="--mn-grid-min: min(150px, 40%); gap: 10px">
                ${(
                  [
                    ['surface-container-lowest', tr('Más baja', 'Lowest')],
                    ['surface-container-low', tr('Baja', 'Low')],
                    ['surface-container', tr('Media', 'Middle')],
                    ['surface-container-high', tr('Alta', 'High')],
                    ['surface-container-highest', tr('Más alta', 'Highest')],
                    ['surface-dim', tr('Tenue', 'Dim')],
                    ['surface-bright', tr('Clara', 'Bright')],
                    ['inverse-surface', tr('Inversa', 'Inverse')],
                  ] as const
                )
                  .map(
                    ([c, lbl]) => `
                      <button type="button" class="mn-${c} mn-border mn-label-large" data-copy-cls="${c}" style="cursor: pointer; text-align: start; display: flex; align-items: flex-end; min-block-size: 72px; padding: 12px 14px; border-radius: 18px">${lbl}</button>
                    `,
                  )
                  .join('')}
              </div>
              <div class="mn-grid" style="--mn-grid-min: min(150px, 40%); gap: 10px">
                ${(
                  [
                    ['primary', tr('Primario', 'Primary')],
                    ['secondary', tr('Secundario', 'Secondary')],
                    ['tertiary', tr('Terciario', 'Tertiary')],
                    ['error', 'Error'],
                    ['success', tr('Éxito', 'Success')],
                    ['warning', tr('Aviso', 'Warning')],
                    ['info', tr('Información', 'Information')],
                  ] as const
                )
                  .map(
                    ([c, lbl]) => `
                      <div style="display: grid; grid-template-columns: 1fr 1fr; overflow: hidden; border-radius: 18px">
                        <button type="button" class="mn-${c} mn-border-0 mn-label-large" data-copy-cls="${c}" aria-label="${lbl}" style="cursor: pointer; min-block-size: 56px">Aa</button>
                        <button type="button" class="mn-${c}-container mn-border-0 mn-label-large" data-copy-cls="${c}-container" aria-label="${lbl} (${tr('contenedor', 'container')})" style="cursor: pointer; min-block-size: 56px">Aa</button>
                        <span class="mn-label-medium" style="grid-column: 1 / -1; padding: 8px 12px; background: var(--doc-demo-card); color: var(--mn-color-on-surface)">${lbl}</span>
                      </div>
                    `,
                  )
                  .join('')}
                <div style="display: grid; overflow: hidden; border-radius: 18px">
                  <button type="button" class="mn-surface-container mn-border-0 mn-text-muted mn-label-large" data-copy-cls="text-muted" aria-label="${tr('Texto atenuado', 'Muted text')}" style="cursor: pointer; min-block-size: 56px">Aa</button>
                  <span class="mn-label-medium" style="padding: 8px 12px; background: var(--doc-demo-card); color: var(--mn-color-on-surface)">${tr('Texto atenuado', 'Muted text')}</span>
                </div>
              </div>
            </div>
          `,
          code: en
            ? `<div class="mn-surface-container-low mn-round-md mn-p-3">Notes from the meeting</div>
<div class="mn-primary-container mn-round-md mn-p-3">Your train leaves at 17:05</div>

<!-- Only the text -->
<p class="mn-text-error">The card has expired</p>`
            : `<div class="mn-surface-container-low mn-round-md mn-p-3">Notas de la reunión</div>
<div class="mn-primary-container mn-round-md mn-p-3">Tu tren sale a las 17:05</div>

<!-- Solo el texto -->
<p class="mn-text-error">La tarjeta ha caducado</p>`,
        })}

        <section class="doc-section-block mn-stack mn-gap-4" id="state-layers-ripple">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('Estados', 'States')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr('Al pasar el cursor, enfocar o pulsar, un velo del color del texto tiñe un poco el fondo.', 'On hover, focus or press, a veil in the text color tints the background a little.')}</p>
          </div>
          <div class="mn-grid" style="--mn-grid-min: min(240px, 40%); gap: 12px">
            ${(
              [
                ['', tr('En reposo', 'At rest'), tr('Sin velo', 'No veil')],
                ['8%', tr('Al pasar el cursor', 'On hover'), ''],
                ['10%', tr('Con el foco', 'With the focus'), ''],
                ['10%', tr('Al pulsar', 'On press'), ''],
                ['16%', tr('Al arrastrar', 'While dragged'), ''],
                ['12%', tr('Deshabilitado', 'Disabled'), tr('Fondo 12%, texto 38%', 'Background 12%, text 38%')],
              ] as const
            )
              .map(([amount, name, note], i) => {
                const veil = amount ? `color-mix(in srgb, var(--mn-color-on-surface) ${amount}, transparent)` : '';
                const look = [
                  veil && (i === 5 ? `background: ${veil}` : `background-image: linear-gradient(${veil}, ${veil})`),
                  i === 2 && 'outline: var(--mn-focus-width) solid var(--mn-focus-color); outline-offset: var(--mn-focus-offset)',
                  i === 5 && 'color: color-mix(in srgb, var(--mn-color-on-surface) 38%, transparent)',
                ]
                  .filter(Boolean)
                  .join('; ');
                return `
                  <div class="mn-surface-container mn-round-md mn-p-4 mn-stack mn-gap-2"${look && ` style="${look}"`}>
                    <strong class="mn-label-large mn-emphasized">${name}</strong>
                    <span class="mn-body-small${i === 5 ? '' : ' mn-text-muted'}">${note || tr(`Velo del ${amount}`, `${amount} veil`)}</span>
                  </div>
                `;
              })
              .join('')}
          </div>
                    <div id="el-focus-stage" class="mn-grid" style="--mn-grid-min: min(240px, 100%); gap: 12px">
            <button type="button" id="el-ripple-pad" class="mn-interactive mn-focus-ring mn-border-0" style="cursor: pointer; min-block-size: 112px; padding: 16px 20px; border-radius: 24px; background: var(--doc-panel-bg); color: var(--mn-color-on-surface); text-align: start">
              <strong class="mn-title-small mn-emphasized">${tr('Pulsa en cualquier punto', 'Press anywhere')}</strong>
              <div id="el-ripple-coords" class="mn-body-small mn-text-muted mn-tabular-nums" style="margin-block-start: 6px">${tr('La onda nace bajo el dedo', 'The ripple starts under your finger')}</div>
            </button>
            <button type="button" class="mn-interactive mn-focus-ring-inner mn-primary-container mn-border-0" style="cursor: pointer; min-block-size: 112px; padding: 16px 20px; border-radius: 24px; text-align: start">
              <strong class="mn-title-small mn-emphasized">${tr('Llega aquí con Tab', 'Get here with Tab')}</strong>
              <div class="mn-body-small" style="margin-block-start: 6px">${tr('El anillo de foco se dibuja por dentro', 'The focus ring is drawn on the inside')}</div>
            </button>
          </div>
          <label class="mn-switch"><input id="el-strong-focus" type="checkbox" /> ${tr('Foco reforzado', 'Strong focus')}</label>
          ${codeTabsCard(
            [
              {
                label: 'HTML',
                lang: 'HTML',
                code: en
                  ? `<!-- Yours reacts as well: veil, ripple, and focus ring -->
<button class="mn-interactive mn-focus-ring">Choose a table</button>

<!-- With the ring inside, when something around it would cut it -->
<button class="mn-interactive mn-focus-ring-inner">Table 4</button>

<!-- A ring that grows as it arrives, on the whole page -->
<html data-mn-strong-focus>`
                  : `<!-- Lo tuyo también reacciona: velo, onda y anillo de foco -->
<button class="mn-interactive mn-focus-ring">Elegir mesa</button>

<!-- Con el anillo por dentro, si lo que hay alrededor lo corta -->
<button class="mn-interactive mn-focus-ring-inner">Mesa 4</button>

<!-- Un anillo que crece al llegar, en toda la página -->
<html data-mn-strong-focus>`,
              },
              {
                label: 'JavaScript',
                lang: 'TS',
                code: en
                  ? `import { installPress } from '@moni-labs/ui';

// Ripples start under the finger. enhanceAll() already includes it.
const remove = installPress();`
                  : `import { installPress } from '@moni-labs/ui';

// La onda sale de donde se toca. enhanceAll() ya lo incluye.
const remove = installPress();`,
              },
            ],
            p,
          )}
          ${propList(
            [
              { name: '--mn-state-hover', defaultVal: '8%', description: tr('Cuánto tiñe el velo al pasar el cursor.', 'How much the veil tints on hover.') },
              { name: '--mn-state-focus', defaultVal: '10%', description: tr('Cuánto tiñe con el foco del teclado.', 'How much it tints with the keyboard focus.') },
              { name: '--mn-state-press', defaultVal: '10%', description: tr('Cuánto tiñe la onda al pulsar.', 'How much the ripple tints on press.') },
              { name: '--mn-state-drag', defaultVal: '16%', description: tr('Cuánto tiñe lo que se está arrastrando.', 'How much something tints while it is dragged.') },
              { name: '--mn-state-disabled-container', defaultVal: '12%', description: tr('Cuánto se ve el fondo de lo deshabilitado.', 'How much of the background shows when disabled.') },
              { name: '--mn-state-disabled-content', defaultVal: '38%', description: tr('Cuánto se ve su texto.', 'How much of its text shows.') },
              { name: '--mn-focus-width', defaultVal: '3px', description: tr('El grosor del anillo de foco.', 'How thick the focus ring is.') },
              { name: '--mn-focus-offset', defaultVal: '2px', description: tr('Lo que se separa del control.', 'How far it stands from the control.') },
              { name: '--mn-focus-color', defaultVal: '`--mn-color-secondary`', description: tr('Su color.', 'Its color.') },
              { name: 'data-mn-strong-focus', type: tr('booleano', 'boolean'), description: tr('En `<html>` o en una parte de la página. El anillo crece al llegar.', 'On `<html>` or on a part of the page. The ring grows as it arrives.') },
              { name: '--mn-rx / --mn-ry', defaultVal: '50%', description: tr('El punto del que sale la onda. Los escribe `installPress()`; sin JavaScript sale del centro.', 'The point where the ripple starts. `installPress()` writes them; without JavaScript it starts from the middle.') },
            ],
            p,
          )}
        </section>

        ${showcaseCard({
          id: 'glass-y-scrim',
          backdrop: 'tone',
          title: tr('Textos sobre fotos', 'Text over photos'),
          description: tr(
            'Un panel translúcido o un degradado bastan para leer un texto sobre una foto.',
            'A translucent panel or a gradient is enough to read text over a photo.',
          ),
          prefix: p,
          centered: false,
          preview: `
            <div class="mn-grid mn-w-full" style="--mn-grid-min: min(260px, 100%); gap: 14px">
              ${(
                [
                  ['s', 'botanicalStudio', tr('Cristal suave', 'Soft glass'), 6],
                  ['', 'coastalSunset', tr('Cristal normal', 'Regular glass'), 12],
                  ['l', 'modernPavilion', tr('Cristal intenso', 'Strong glass'), 20],
                ] as const
              )
                .map(
                  ([blur, photo, name, amount]) => `
                    <div style="position: relative; overflow: hidden; display: flex; align-items: flex-end; min-block-size: 196px; padding: 14px; box-sizing: border-box; border-radius: 24px; background: var(--mn-color-surface-container-highest)">
                      ${mediaImg(photo, '', { style: 'position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; z-index: 0' })}
                      <button type="button" class="mn-glass mn-row mn-justify-between" ${blur ? `data-mn-blur="${blur}"` : ''} data-copy-cls="glass" style="position: relative; z-index: 1; flex: 1 1 auto; padding: 12px 16px; border-radius: 16px; cursor: pointer">
                        <strong class="mn-title-small mn-emphasized">${name}</strong>
                        ${px(amount)}
                      </button>
                    </div>
                  `,
                )
                .join('')}
              <div style="position: relative; overflow: hidden; min-block-size: 196px; border-radius: 24px; background: var(--mn-color-surface-container-highest)">
                ${mediaImg('alpineCamp', '', { className: 'mn-media', style: 'position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover; z-index: 0' })}
                <div class="mn-scrim" style="z-index: 1">
                  <strong class="mn-title-small mn-emphasized">${tr('Velo', 'Veil')}</strong>
                  <p class="mn-body-small">${tr('Un degradado, sin panel', 'A gradient, no panel')}</p>
                </div>
              </div>
            </div>
          `,
          code: en
            ? `<!-- Its stylesheet goes apart: @moni-labs/ui/styles/components/media.min.css -->
<div class="mn-glass mn-round-md mn-p-4">Sunset on the coast</div>

<figure class="mn-round-md mn-m-0" style="position: relative">
  <img class="mn-media" data-mn-aspect="16:9" src="alpine-camp.webp" alt="Tents among mountains">
  <figcaption class="mn-scrim">Camp at 2,400 meters</figcaption>
</figure>`
            : `<!-- Su hoja de estilos va aparte: @moni-labs/ui/styles/components/media.min.css -->
<div class="mn-glass mn-round-md mn-p-4">Atardecer en la costa</div>

<figure class="mn-round-md mn-m-0" style="position: relative">
  <img class="mn-media" data-mn-aspect="16:9" src="alpine-camp.webp" alt="Tiendas entre montañas">
  <figcaption class="mn-scrim">Campamento a 2.400 metros</figcaption>
</figure>`,
        })}

        ${propList(
          [
            { name: '.mn-glass', type: tr('clase', 'class'), description: tr('Un cristal: desenfoca lo que tiene detrás.', 'A pane of glass: it blurs what is behind it.') },
            { name: '.mn-media', type: tr('clase', 'class'), description: tr('Una foto o un vídeo que llena su sitio, recortado si hace falta.', 'A photo or a video that fills its place, cropped if needed.') },
            { name: '.mn-scrim', type: tr('clase', 'class'), description: tr('Un texto sobre una foto, que se oscurece debajo para que se lea.', 'A text on a photo, which darkens under it so that it can be read.') },
            { name: 'data-mn-blur', type: '"s" | "m" | "l"', defaultVal: '"m"', description: tr('En `.mn-glass`. Cuánto se desenfoca lo que hay detrás.', 'In `.mn-glass`. How blurred is what lies behind.') },
            { name: 'data-mn-edge', type: '"bottom" | "top" | "start" | "end"', defaultVal: '"bottom"', description: tr('En `.mn-scrim`. El lado de la foto en el que va el texto.', 'In `.mn-scrim`. The side of the photo where the text goes.') },
            { name: 'data-mn-aspect', type: '"16:9" | "4:3" | "1:1" | "3:4" | "9:16"', description: tr('En `.mn-media`. La proporción de la foto, que se recorta para llenarla.', 'In `.mn-media`. The ratio of the photo, which is cropped to fill it.') },
            { name: 'data-mn-shape', type: '"circle"', description: tr('En `.mn-media`. Una foto redonda.', 'In `.mn-media`. A round photo.') },
          ],
          p,
        )}
      `;
    },
    mount: (container, ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const strongToggle = container.querySelector<HTMLInputElement>('#el-strong-focus');
      const focusStage = container.querySelector<HTMLElement>('#el-focus-stage');
      const ripplePad = container.querySelector<HTMLElement>('#el-ripple-pad');
      const rippleCoords = container.querySelector<HTMLElement>('#el-ripple-coords');
      const onStrong = () => {
        focusStage?.toggleAttribute('data-mn-strong-focus', Boolean(strongToggle?.checked));
      };
      const reportRipple = () => {
        if (!ripplePad || !rippleCoords) return;
        const rx = ripplePad.style.getPropertyValue('--mn-rx') || '50%';
        const ry = ripplePad.style.getPropertyValue('--mn-ry') || '50%';
        const at = (v: string) => `${Math.round(Number.parseFloat(v))}${v.trim().endsWith('px') ? ' px' : '%'}`;
        rippleCoords.textContent = tr(`Desde ${at(rx)} en horizontal y ${at(ry)} en vertical`, `From ${at(rx)} across and ${at(ry)} down`);
      };
      const onRippleDown = () => queueMicrotask(reportRipple);
      const onRippleKey = (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') queueMicrotask(reportRipple);
      };
      const onClick = async (e: MouseEvent) => {
        const clsBtn = (e.target as Element | null)?.closest?.<HTMLElement>('[data-copy-cls]');
        if (clsBtn?.dataset.copyCls) {
          const full = `${ctx.getCodePrefix()}-${clsBtn.dataset.copyCls}`;
          await copyText(full, tr(`Copiado "${full}"`, `Copied "${full}"`));
        }
      };
      strongToggle?.addEventListener('change', onStrong);
      ripplePad?.addEventListener('pointerdown', onRippleDown);
      ripplePad?.addEventListener('keydown', onRippleKey);
      container.addEventListener('click', onClick);
      return () => {
        strongToggle?.removeEventListener('change', onStrong);
        ripplePad?.removeEventListener('pointerdown', onRippleDown);
        ripplePad?.removeEventListener('keydown', onRippleKey);
        container.removeEventListener('click', onClick);
      };
    },
  },

  /* ======================================================================== */
  /* 7. Styles / Spacing, density and layout                                 */
  /* ======================================================================== */
  {
    route: 'estilos/espaciado-densidad',
    section: 'estilos',
    group: 'Fundamentos',
    groupEn: 'Foundations',
    title: 'Espaciado y densidad',
    titleEn: 'Spacing & density',
    shortTitle: 'Espaciado y densidad',
    shortTitleEn: 'Spacing & density',
    icon: ICONS.grid,
    summary: 'Medidas, densidad, columnas y tamaños de ventana.',
    summaryEn: 'Sizes, density, columns, and window sizes.',
    keywords: ['espaciado', 'spacing', 'densidad', 'density', 'layout', 'grid-12', 'padding', 'margin', 'safe-area', 'touch-target'],
    keywordsEn: ['spacing', 'density', 'layout', 'grid-12', 'padding', 'margin', 'safe-area', 'touch-target', 'breakpoints'],
    render: (ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          tr('Estilos · Fundamentos', 'Styles · Foundations'),
          tr('Espaciado y densidad', 'Spacing & density'),
          tr(
            'Cuánto aire dejar entre las cosas y cómo repartirlas en la pantalla.',
            'How much room to leave between things and how to lay them out on screen.',
          ),
        )}

        <section class="doc-section-block mn-stack mn-gap-3" id="escala-espaciado">
          <div class="mn-row mn-justify-between mn-gap-2" style="flex-wrap: wrap">
            <div class="doc-showcase-head" style="margin-block-end: 0">
              <h2 class="doc-showcase-title mn-m-0">${tr('Escala de espaciado', 'Spacing scale')}</h2>
              <p class="doc-showcase-desc mn-m-0">${tr('Trece medidas, casi todas múltiplos de cuatro. Las clases llevan el mismo número que las variables.', 'Thirteen sizes, almost all of them multiples of four. The classes have the same number as the variables.')}</p>
            </div>
            <button type="button" id="sp-copy-css" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">${icon(ICONS.copy, 15)} ${tr('Copiar CSS', 'Copy CSS')}</button>
          </div>
          ${dataTable(
            [tr('Variable', 'Variable'), tr('Medida', 'Size'), tr('Muestra', 'Preview')],
            SPACE_TOKENS.map(([name, px]) => [
              `<button type="button" class="mn-chip" data-copy-var="${name}" style="min-block-size:24px;padding-inline:8px;font-family:var(--mn-font-mono);font-size:0.75rem;white-space:nowrap">--${escapeHtml(p)}-${name}</button>`,
              `<code>${px}</code>`,
              `<span style="display:block;block-size:10px;inline-size:${px === '0px' ? '2px' : px};border-radius:9999px;background:var(--mn-color-${px === '0px' ? 'outline-variant' : 'primary'})"></span>`,
            ]),
            true,
          )}
          ${(
            [
              [tr('En la hoja principal', 'In the main stylesheet'), ['gap-0', 'gap-1', 'gap-2', 'gap-3', 'gap-4', 'gap-5', 'gap-6', 'gap-8', 'p-0', 'p-1', 'p-2', 'p-3', 'p-4', 'p-5', 'p-6', 'p-8', 'm-0']],
              [tr('En `@moni-labs/ui/styles/utilities`, que va aparte', 'In `@moni-labs/ui/styles/utilities`, which goes apart'), ['px-4', 'py-2', 'pt-3', 'ps-6', 'm-2', 'mt-4', 'mb-4', 'mx-auto', 'ms-auto']],
            ] as const
          )
            .map(
              ([where, names]) => `
                <div class="mn-stack" style="gap: 10px">
                  <p class="mn-body-medium mn-m-0 mn-text-muted">${withCode(where)}</p>
                  <div class="mn-row mn-gap-2">
                    ${names.map((name) => `<button type="button" class="mn-chip" data-copy-cls="${name}" style="min-block-size:28px;font-family:var(--mn-font-mono);font-size:0.75rem">.${escapeHtml(p)}-${name}</button>`).join('')}
                  </div>
                </div>
              `,
            )
            .join('')}
        </section>

        ${showcaseCard({
          id: 'filas-pilas-rejillas',
          title: tr('Filas, pilas y rejillas', 'Rows, stacks, and grids'),
          description: tr('Tres clases para poner las cosas en su sitio. La separación se elige con `gap`.', 'Three classes to put things in place. `gap` chooses the room between them.'),
          prefix: p,
          centered: false,
          preview: `
            <div class="mn-grid mn-w-full" style="--mn-grid-min: min(200px, 100%); gap: 28px 24px" aria-hidden="true">
              ${(
                [
                  ['row', tr('Una fila', 'A row'), 'mn-row mn-gap-2', ['72px', '104px', '56px', '88px'], 48],
                  ['stack', tr('Una pila', 'A stack'), 'mn-stack mn-gap-2', ['100%', '100%', '100%'], 32],
                  ['grid', tr('Una rejilla', 'A grid'), 'mn-grid mn-gap-2', ['auto', 'auto', 'auto', 'auto', 'auto', 'auto'], 48],
                ] as const
              )
                .map(
                  ([key, name, classes, widths, height], i) => `
                    <div class="mn-stack" style="gap: 14px; min-inline-size: 0">
                      <strong class="mn-title-small mn-emphasized">${name}</strong>
                      <div class="${classes}"${key === 'grid' ? ' style="--mn-grid-min: 72px"' : ''}>
                        ${widths.map((width) => `<span style="block-size: ${height}px; ${width === 'auto' ? '' : `inline-size: ${width}; `}border-radius: 14px; background: var(--mn-color-${(['primary', 'secondary', 'tertiary'] as const)[i]}-container)"></span>`).join('')}
                      </div>
                    </div>
                  `,
                )
                .join('')}
            </div>
          `,
          code: en
            ? `<!-- Side by side, and on another line when they do not fit -->
<div class="mn-row mn-gap-2">...</div>

<!-- One under another -->
<div class="mn-stack mn-gap-2">...</div>

<!-- As many columns as fit, none narrower than 200px -->
<div class="mn-grid" style="--mn-grid-min: 200px">...</div>`
            : `<!-- Una al lado de otra y, si no caben, en otra línea -->
<div class="mn-row mn-gap-2">...</div>

<!-- Una debajo de otra -->
<div class="mn-stack mn-gap-2">...</div>

<!-- Tantas columnas como quepan, de 200px como poco -->
<div class="mn-grid" style="--mn-grid-min: 200px">...</div>`,
        })}

        ${showcaseCard({
          id: 'densidad-interactiva',
          backdrop: 'tone',
          title: tr('Densidad', 'Density'),
          description: tr(
            'Cada nivel quita 4 px de alto. La zona que se toca nunca baja de 48 px.',
            'Each level takes 4 px off the height. The touch area never drops below 48 px.',
          ),
          prefix: p,
          centered: false,
          controls: `
            <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap">
              <div class="mn-button-group" data-mn-variant="connected" data-mn-selection-required id="den-group" aria-label="${tr('Nivel de densidad', 'Density level')}">
                ${(['0', '-1', '-2', '-3'] as const)
                  .map(
                    (lvl) =>
                      `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-den-pick="${lvl}" aria-pressed="${lvl === '0'}">${lvl}</button>`,
                  )
                  .join('')}
              </div>
              <span id="den-readout" class="mn-label-small mn-text-muted mn-tabular-nums">
                ${tr('Botón 40 · Campo 56 · Chip 32 · Fila 56 px', 'Button 40 · Field 56 · Chip 32 · Row 56 px')}
              </span>
            </div>
          `,
          preview: `
            <div id="den-stage" class="mn-grid mn-w-full" data-mn-density="0" style="--mn-grid-min: min(280px, 100%); gap: 16px; align-items: start">
              <div class="mn-stack" style="gap: 14px; padding: 20px; border-radius: 24px; background: var(--doc-demo-card); color: var(--mn-color-on-surface)">
                <strong class="mn-title-medium mn-emphasized">${tr('Nuevo contacto', 'New contact')}</strong>
                <div class="mn-field" data-mn-variant="outlined">
                  <div class="mn-field-box">
                    <input id="den-field" class="mn-field-input" value="Nora Silva" placeholder=" " />
                    <label class="mn-field-label" for="den-field">${tr('Nombre', 'Name')}</label>
                  </div>
                </div>
                <div class="mn-row mn-gap-2" role="group" aria-label="${tr('Grupo', 'Group')}">
                  <button type="button" class="mn-chip" aria-pressed="true">${tr('Amigos', 'Friends')}</button>
                  <button type="button" class="mn-chip" aria-pressed="false">${tr('Trabajo', 'Work')}</button>
                </div>
                <div class="mn-row mn-gap-2">
                  <button type="button" class="mn-button" data-mn-variant="filled">${tr('Guardar', 'Save')}</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal">${tr('Cancelar', 'Cancel')}</button>
                </div>
              </div>
              <ul class="mn-list" data-mn-variant="segmented" style="margin: 0; padding: 0" aria-label="${tr('Contactos', 'Contacts')}">
                ${(
                  [
                    ['portraitStudio1', 'Marta Gómez', tr('Amigos', 'Friends')],
                    ['portraitStudio2', 'Luis Castro', tr('Trabajo', 'Work')],
                    ['ceramicVases', tr('Taller Bruma', 'Bruma Studio'), tr('Clases', 'Classes')],
                    ['artisanBread', tr('Horno Sol', 'Sol Bakery'), tr('Barrio', 'Neighborhood')],
                  ] as const
                )
                  .map(
                    ([photo, name, group]) => `
                      <li class="mn-list-item">
                        <span class="mn-avatar">${mediaImg(photo, '')}</span>
                        <div class="mn-list-item-body">
                          <div class="mn-body-large">${name}</div>
                          <div class="mn-body-medium mn-text-muted">${group}</div>
                        </div>
                      </li>
                    `,
                  )
                  .join('')}
              </ul>
            </div>
          `,
          code: en
            ? `<section data-mn-density="-2">
  <button class="mn-button">Save</button>
  <button class="mn-chip">Friends</button>
</section>`
            : `<section data-mn-density="-2">
  <button class="mn-button">Guardar</button>
  <button class="mn-chip">Amigos</button>
</section>`,
        })}

        ${propList(
          [
            { name: 'data-mn-density', type: '"0" | "-1" | "-2" | "-3"', defaultVal: '"0"', description: tr('Vale para todo lo que hay dentro. En `<html>`, para la página entera.', 'It applies to everything inside. On `<html>`, to the whole page.') },
            { name: '--mn-density', defaultVal: '0', description: tr('Lo mismo desde tu CSS, por ejemplo solo con ratón: `@media (pointer: fine)`.', 'The same from your CSS, for example only with a mouse: `@media (pointer: fine)`.') },
          ],
          p,
        )}

        ${showcaseCard({
          id: 'layout-y-grid-12',
          title: tr('Rejilla de 12 columnas', '12-column grid'),
          description: tr(
            'El ancho se parte en doce y cada bloque dice cuántas partes ocupa.',
            'The width is split in twelve and each block says how many parts it takes.',
          ),
          prefix: p,
          centered: false,
          controls: `
            <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap">
              <div class="mn-row mn-gap-2" role="group" aria-label="${tr('Separación', 'Gap')}">
                <span class="mn-label-medium">${tr('Separación', 'Gap')}</span>
                ${(['1', '2', '4', '6'] as const)
                  .map(
                    (g) =>
                      `<button type="button" class="mn-chip" data-sp-gap="${g}" aria-pressed="${g === '2'}">${Number(g) * 4} px</button>`,
                  )
                  .join('')}
              </div>
              <code id="sp-gap-readout" class="mn-label-small mn-text-muted">--${escapeHtml(p)}-space-2</code>
            </div>
          `,
          preview: `
            <div id="sp-grid12-demo" class="mn-grid-12 mn-w-full" style="gap: var(--mn-space-2)">
              ${Array.from({ length: 12 }, (_, i) => `<div data-mn-span="1" class="mn-label-small" style="display: grid; place-items: center; block-size: 32px; border-radius: 8px; background: var(--doc-demo-card); color: var(--mn-color-on-surface-variant)" aria-hidden="true">${i + 1}</div>`).join('')}
              ${(
                [
                  [4, 'primary'],
                  [8, 'secondary'],
                  [6, 'tertiary'],
                  [6, 'tertiary'],
                  [12, 'primary'],
                ] as const
              )
                .map(
                  ([span, tone]) => `<div data-mn-span="${span}" class="mn-label-large" style="display: grid; place-items: center; min-block-size: 64px; border-radius: 16px; background: var(--mn-color-${tone}-container); color: var(--mn-color-on-${tone}-container)">${span} ${tr('de 12', 'of 12')}</div>`,
                )
                .join('')}
            </div>
          `,
          code: en
            ? `<!-- Its stylesheet goes apart: @moni-labs/ui/styles/components/grid-12.min.css -->
<div class="mn-grid-12 mn-gap-2">
  <aside data-mn-span-medium="4" data-mn-span-large="3">Filters</aside>
  <main data-mn-span-medium="8" data-mn-span-large="9">Results</main>
</div>`
            : `<!-- Su hoja de estilos va aparte: @moni-labs/ui/styles/components/grid-12.min.css -->
<div class="mn-grid-12 mn-gap-2">
  <aside data-mn-span-medium="4" data-mn-span-large="3">Filtros</aside>
  <main data-mn-span-medium="8" data-mn-span-large="9">Resultados</main>
</div>`,
        })}

        ${propList(
          [
            { name: '.mn-grid-12', type: tr('clase', 'class'), description: tr('Reparte el ancho en doce partes iguales.', 'Shares the width out into twelve equal parts.') },
            { name: 'data-mn-span', type: '"1" – "12"', defaultVal: '"12"', description: tr('En cada bloque. Cuántas de las doce partes ocupa.', 'On each block. How many of the twelve parts it takes.') },
            {
              name: 'data-mn-span-medium / data-mn-span-expanded / data-mn-span-large / data-mn-span-extra-large',
              type: '"1" – "12"',
              description: tr('Las que ocupa desde 600, 840, 1200 y 1600px. Sin ellos, sigue como en el tamaño anterior.', 'How many from 600, 840, 1200, and 1600px. Without them, it stays as in the size before.'),
            },
          ],
          p,
        )}

        <section class="doc-section-block mn-stack mn-gap-3" id="window-size-classes">
          <div class="mn-row mn-justify-between mn-gap-2" style="flex-wrap: wrap">
            <h2 class="doc-showcase-title mn-m-0">${tr('Tamaños de ventana', 'Window sizes')}</h2>
            <span id="sp-wsc-badge" class="doc-m3-meta-pill mn-tabular-nums">${tr('Tu ventana: —', 'Your window: —')}</span>
          </div>
          <p class="doc-showcase-desc mn-m-0">${tr(
            'Cuanto más ancha es la ventana, más paneles caben: uno en el móvil, hasta tres en pantallas grandes.',
            'The wider the window, the more panes fit: one on a phone, up to three on large screens.',
          )}</p>
          ${dataTable(
            [tr('Tamaño', 'Size'), tr('Ancho', 'Width'), tr('Paneles', 'Panes')],
            [
              ['compact', tr('menos de 600px', 'less than 600px'), '1'],
              ['medium', tr('de 600 a 839px', 'from 600 to 839px'), tr('1 o 2', '1 or 2')],
              ['expanded', tr('de 840 a 1199px', 'from 840 to 1199px'), tr('1 o 2', '1 or 2')],
              ['large', tr('de 1200 a 1599px', 'from 1200 to 1599px'), tr('1 o 2', '1 or 2')],
              ['extra-large', tr('desde 1600px', 'from 1600px'), tr('de 1 a 3', '1 to 3')],
            ],
          )}
          ${propList(
            [
              { name: '.mn-only-compact', kind: tr('clase', 'class'), description: tr('Se ve solo en ese tamaño. Hay una para cada uno.', 'Shows only in that size. There is one for each.') },
              { name: '.mn-hide-compact', kind: tr('clase', 'class'), description: tr('Se ve en todos menos en ese. También hay una para cada uno.', 'Shows in all of them but that one. There is one for each too.') },
            ],
            p,
          )}
        </section>

        <section class="doc-section-block mn-stack mn-gap-4" id="bordes-y-capas">
          <div class="doc-showcase-head" style="margin-block-end: 0">
            <h2 class="doc-showcase-title mn-m-0">${tr('Bordes y capas', 'Edges and layers')}</h2>
            <p class="doc-showcase-desc mn-m-0">${tr('El sitio que ocupan la cámara y la barra del teléfono, y qué va encima de qué.', 'The room that the camera and the bar of a phone take, and what goes on top of what.')}</p>
          </div>
          ${codeBlock(
            `.checkout-bar {
  position: sticky;
  bottom: 0;
  padding-bottom: calc(12px + var(--mn-safe-bottom));
  z-index: var(--mn-z-sticky);
}`,
            p,
            'CSS',
          )}
          ${propList(
            [
              { name: '--mn-safe-top / --mn-safe-bottom', description: tr('Lo que hay que dejar libre arriba y abajo. Las clases `.mn-safe-top` y `.mn-safe-bottom` lo ponen de relleno.', 'What to leave free above and below. The classes `.mn-safe-top` and `.mn-safe-bottom` add it as padding.') },
              { name: '--mn-safe-inline-start / --mn-safe-inline-end', description: tr('Lo que hay que dejar a los lados, con el teléfono tumbado. Se cambian solos de lado si el idioma va de derecha a izquierda.', 'What to leave at the sides, with the phone lying down. They swap sides by themselves in languages written from right to left.') },
              { name: '--mn-z-sticky / --mn-z-nav / --mn-z-fab', defaultVal: '10 / 15 / 20', description: tr('El orden de lo que se queda a la vista al desplazar: lo tuyo, la navegación y el botón flotante. Los menús, diálogos y avisos ya salen encima de todo.', 'The order of what stays in sight while the page scrolls: yours, the navigation, and the floating button. Menus, dialogs, and notices already come out on top of everything.') },
            ],
            p,
          )}
        </section>
      `;
    },
    mount: (container, ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const copiedLbl = tr('Copiado', 'Copied');
      const denStage = container.querySelector<HTMLElement>('#den-stage');
      const readout = container.querySelector<HTMLElement>('#den-readout');
      const gridDemo = container.querySelector<HTMLElement>('#sp-grid12-demo');
      const gapReadout = container.querySelector<HTMLElement>('#sp-gap-readout');
      const wscBadge = container.querySelector<HTMLElement>('#sp-wsc-badge');

      const renderWsc = (cls: string, width: number) => {
        if (wscBadge) wscBadge.textContent = `${tr('Tu ventana:', 'Your window:')} ${width} px · ${cls}`;
      };
      const stopWsc = observeWindowSizeClass((cls, width) => renderWsc(cls, width));
      const onResize = () => {
        if (typeof window === 'undefined') return;
        renderWsc(getWindowSizeClass(window.innerWidth), window.innerWidth);
      };

      const onClick = async (e: MouseEvent) => {
        const target = e.target as Element | null;
        const copyCssBtn = target?.closest?.<HTMLButtonElement>('#sp-copy-css');
        if (copyCssBtn) {
          const p = ctx.getCodePrefix();
          const css = `:root {\n${SPACE_TOKENS.map(([name, px]) => `  --${p}-${name}: ${px};`).join('\n')}\n}`;
          await copyText(css, tr('Tokens de espaciado CSS copiados', 'Spacing CSS tokens copied'));
          flashCopied(copyCssBtn, copiedLbl);
          return;
        }
        const gapBtn = target?.closest?.<HTMLButtonElement>('[data-sp-gap]');
        if (gapBtn?.dataset.spGap && gridDemo) {
          const g = gapBtn.dataset.spGap;
          gridDemo.style.gap = `var(--mn-space-${g})`;
          container.querySelectorAll<HTMLButtonElement>('[data-sp-gap]').forEach((b) => {
            b.setAttribute('aria-pressed', String(b === gapBtn));
          });
          if (gapReadout) gapReadout.textContent = `--${ctx.getCodePrefix()}-space-${g}`;
          return;
        }
        const denBtn = target?.closest?.<HTMLButtonElement>('[data-den-pick]');
        if (denBtn?.dataset.denPick && denStage) {
          const lvl = denBtn.dataset.denPick;
          if (lvl === '0') denStage.removeAttribute('data-mn-density');
          else denStage.setAttribute('data-mn-density', lvl);
          container.querySelectorAll<HTMLButtonElement>('[data-den-pick]').forEach((b) => {
            b.setAttribute('aria-pressed', String(b === denBtn));
          });
          const spec = DENSITY_HEIGHTS[lvl];
          if (readout && spec) {
            readout.textContent = tr(
              `Botón ${spec.btnS} · Campo ${spec.field} · Chip ${spec.chip} · Fila ${spec.list} px`,
              `Button ${spec.btnS} · Field ${spec.field} · Chip ${spec.chip} · Row ${spec.list} px`,
            );
          }
          return;
        }
        const varBtn = target?.closest?.<HTMLElement>('[data-copy-var]');
        if (varBtn?.dataset.copyVar) {
          const token = `var(--${ctx.getCodePrefix()}-${varBtn.dataset.copyVar})`;
          await copyText(token, tr(`Copiado ${token}`, `Copied ${token}`));
          return;
        }
        const clsBtn = target?.closest?.<HTMLElement>('[data-copy-cls]');
        if (clsBtn?.dataset.copyCls) {
          const full = `${ctx.getCodePrefix()}-${clsBtn.dataset.copyCls}`;
          await copyText(full, tr(`Copiado "${full}"`, `Copied "${full}"`));
        }
      };

      window.addEventListener('resize', onResize, { passive: true });
      container.addEventListener('click', onClick);
      return () => {
        stopWsc();
        window.removeEventListener('resize', onResize);
        container.removeEventListener('click', onClick);
      };
    },
  },

  /* ======================================================================== */
  /* 8. Styles / Icons                                                        */
  /* ======================================================================== */
  {
    route: 'estilos/iconos',
    section: 'estilos',
    group: 'Fundamentos',
    groupEn: 'Foundations',
    title: 'Iconos',
    titleEn: 'Icons',
    icon: ICONS.sparkles,
    summary: 'Los que ya vienen, y cómo usar los de cualquier otra colección.',
    summaryEn: 'The ones it brings, and how to use those of any other collection.',
    keywords: ['iconos', 'svg', 'material symbols', 'lucide', 'mn-icon', 'registerIcons', 'createIconElement', 'rtl', 'flip-rtl', 'data-mn-when'],
    keywordsEn: ['icons', 'svg', 'material symbols', 'lucide', 'mn-icon', 'registerIcons', 'createIconElement', 'rtl', 'flip-rtl', 'data-mn-when'],
    render: (ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const p = ctx.getCodePrefix();
      const icons = listRegisteredIcons();
      return `
        ${docHero(
          tr('Estilos · Fundamentos', 'Styles · Foundations'),
          tr('Iconos', 'Icons'),
          tr(
            `Hay ${icons.length} incluidos, y puedes pegar los de cualquier otra colección.`,
            `There are ${icons.length} included, and you can paste those of any other collection.`,
          ),
        )}

        <section class="doc-section-block mn-stack mn-gap-3" id="galeria-iconos">
          <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap">
            <label class="mn-search-bar" style="flex:1 1 240px;max-inline-size:360px;min-block-size:40px">
              ${icon(ICONS.search, 18)}
              <input id="ic-search" type="search" placeholder="${tr('Buscar un icono', 'Search icons')}" aria-label="${tr('Buscar un icono', 'Search icons')}" />
            </label>
            <div class="mn-row mn-gap-3" style="flex-wrap: wrap; align-items: center">
              <div class="mn-button-group" data-mn-variant="connected" data-mn-selection-required id="ic-sizes" role="group" aria-label="${tr('Tamaño de vista previa', 'Preview size')}">
                ${(['18', '24', '32'] as const)
                  .map(
                    (sz) =>
                      `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-ic-size="${sz}" aria-pressed="${sz === '24'}">${sz}px</button>`,
                  )
                  .join('')}
              </div>
              <label class="mn-row mn-gap-2 mn-label-small mn-text-muted" style="align-items: center">
                <mn-slider id="ic-size-range" min="16" max="48" step="2" value="24" size="xs" label="${tr('Tamaño personalizado en píxeles', 'Custom pixel size')}" style="inline-size: 128px"></mn-slider>
                <span id="ic-size-val" class="mn-tabular-nums">24px</span>
              </label>
              <span id="ic-count" class="mn-label-small mn-text-muted">${icons.length} ${tr('iconos', 'icons')}</span>
            </div>
          </div>

          <div class="mn-row mn-justify-between mn-gap-2" style="flex-wrap: wrap; align-items: center">
            <p id="ic-copy-hint" class="mn-body-small mn-m-0 mn-text-muted">${tr(
              `Pulsa un icono para copiar <code>${escapeHtml(formatCodeForPrefix('<mn-icon name="..."></mn-icon>', p))}</code>.`,
              `Click an icon to copy <code>${escapeHtml(formatCodeForPrefix('<mn-icon name="..."></mn-icon>', p))}</code>.`,
            )}</p>
            <div class="mn-button-group" data-mn-variant="connected" data-mn-selection-required id="ic-copy-mode" role="group" aria-label="${tr('Formato de copia', 'Copy format')}">
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-ic-mode="wc" aria-pressed="true">&lt;${escapeHtml(p)}-icon&gt;</button>
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-ic-mode="svg" aria-pressed="false">${tr('Copiar SVG', 'Copy SVG')}</button>
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-ic-mode="name" aria-pressed="false">${tr('Copiar nombre', 'Copy name')}</button>
            </div>
          </div>

          <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap; padding: 14px 20px; border-radius: 20px; background: var(--doc-panel-bg)" data-doc-visual>
            <div class="mn-row mn-gap-3" style="align-items: center">
              <mn-icon name="menu" size="24" data-ic-bar-preview></mn-icon>
              <strong class="mn-title-small mn-emphasized">${tr('Mis notas', 'My notes')}</strong>
            </div>
            <div class="mn-row mn-gap-3" style="align-items: center">
              <mn-icon name="search" size="24" data-ic-bar-preview></mn-icon>
              <mn-icon name="edit" size="24" data-ic-bar-preview></mn-icon>
              <mn-icon name="more-vert" size="24" data-ic-bar-preview></mn-icon>
            </div>
          </div>

          <div id="ic-grid" class="mn-grid" style="--mn-grid-min: min(120px, 29%); gap: 10px">
            ${icons
              .map(
                (name) => `
                  <button
                    type="button"
                    class="mn-surface mn-border mn-round-md mn-p-3 mn-stack mn-items-center mn-justify-center mn-gap-2"
                    data-copy-icon="${escapeHtml(name)}"
                    style="cursor:pointer;min-block-size:84px"
                  >
                    <mn-icon name="${escapeHtml(name)}" size="24"></mn-icon>
                    <code class="mn-label-small mn-text-muted">${escapeHtml(name)}</code>
                  </button>
                `,
              )
              .join('')}
          </div>
          <div id="ic-empty" class="mn-body-small mn-text-muted" hidden>${tr('No hay ningún icono con ese nombre.', 'No icon has that name.')}</div>
        </section>

        ${showcaseCard({
          id: 'espejo-rtl',
          backdrop: 'tone',
          title: tr('De derecha a izquierda', 'Right to left'),
          description: tr(
            'Las flechas se giran solas en árabe o hebreo; la lupa se queda como está.',
            'Arrows turn around on their own in Arabic or Hebrew; the magnifier stays as it is.',
          ),
          prefix: p,
          preview: `
            <div class="mn-grid mn-w-full" style="--mn-grid-min: 240px; gap: 16px">
              ${(
                [
                  ['ltr', en ? 'en' : 'es', tr('Página 2 de 8', 'Page 2 of 8'), tr('De izquierda a derecha', 'Left to right')],
                  ['rtl', 'ar', 'صفحة 2 من 8', tr('De derecha a izquierda', 'Right to left')],
                ] as const
              )
                .map(
                  ([dir, lang, text, note]) => `
                    <div class="mn-stack" style="gap: 10px; align-items: center">
                      <div class="mn-row mn-w-full" dir="${dir}" lang="${lang}" style="gap: 14px; flex-wrap: nowrap; padding: 16px 18px; box-sizing: border-box; border-radius: 999px; background: var(--doc-demo-card); color: var(--mn-color-on-surface)">
                        <mn-icon name="search" size="24"></mn-icon>
                        <span class="mn-body-large" style="flex: 1 1 auto; text-align: center">${text}</span>
                        <mn-icon name="chevron-left" size="24" data-mn-flip-rtl></mn-icon>
                        <mn-icon name="chevron-right" size="24" data-mn-flip-rtl></mn-icon>
                      </div>
                      <span class="mn-label-medium mn-text-muted">${note}</span>
                    </div>
                  `,
                )
                .join('')}
            </div>
          `,
          code: `<!-- ${tr('En cualquier <svg>', 'On any <svg>')} -->
<svg data-mn-flip-rtl>...</svg>

<!-- ${tr('En la etiqueta', 'On the tag')} -->
<mn-icon name="chevron-right" flip-rtl></mn-icon>`,
        })}

        <section class="doc-section-block mn-stack mn-gap-3" id="api-iconos">
          <h2 class="mn-title-large mn-emphasized mn-m-0">${tr('Poner un icono', 'Using an icon')}</h2>
          <p class="mn-body-medium mn-text-muted">${withCode(
            tr(
              'Pega el `<svg>` de la colección que quieras: toma el color y el tamaño del componente donde está. Los incluidos también se pueden pedir por su nombre.',
              'Paste the `<svg>` of any collection: it takes the color and the size of the component it is in. The included ones can also be asked for by name.',
            ),
          )}</p>
          ${codeTabsCard(
            [
              {
                label: 'HTML',
                lang: 'HTML',
                code: `<button class="mn-button">
  <svg>...</svg>
  ${tr('Guardar', 'Save')}
</button>`,
              },
              {
                label: 'Web Component',
                lang: 'HTML',
                code: `<button class="mn-button">
  <mn-icon name="check"></mn-icon>
  ${tr('Guardar', 'Save')}
</button>`,
              },
              {
                label: 'React',
                lang: 'TSX',
                code: `import { Button, Icon } from '@moni-labs/ui-react';

<Button>
  <Icon name="check" />
  ${tr('Guardar', 'Save')}
</Button>`,
              },
              {
                label: 'Vue',
                lang: 'VUE',
                code: `<script setup lang="ts">
import { Button, Icon } from '@moni-labs/ui-vue';
</script>

<template>
  <Button>
    <Icon name="check" />
    ${tr('Guardar', 'Save')}
  </Button>
</template>`,
              },
            ],
            p,
          )}
        </section>

        <section class="doc-section-block mn-stack mn-gap-3" id="mas-iconos">
          <h2 class="mn-title-large mn-emphasized mn-m-0">${tr('Más iconos por su nombre', 'More icons by name')}</h2>
          <p class="mn-body-medium mn-text-muted">${withCode(
            tr(
              'Regístralos una vez, antes de usarlos. `@moni-labs/ui-icons` trae siete paquetes y descarga cualquiera de Material Symbols.',
              'Register them once, before you use them. `@moni-labs/ui-icons` brings seven packs, and downloads any of Material Symbols.',
            ),
          )}</p>
          ${codeTabsCard(
            [
              {
                label: tr('Los tuyos', 'Your own'),
                lang: 'TS',
                code: `import { registerIcons } from '@moni-labs/ui';

// ${tr('El atributo d de un dibujo de 24 × 24', 'The d attribute of a 24 × 24 drawing')}
registerIcons({
  bolt: 'M11 21h-1l1-7H7.5L13 3h1l-1 7h3.5Z',
});`,
              },
              {
                label: tr('Paquetes', 'Packs'),
                lang: 'TS',
                code: `import { FILE_ICONS, MEDIA_ICONS, registerIconPack } from '@moni-labs/ui-icons';

registerIconPack(FILE_ICONS, MEDIA_ICONS);`,
              },
              {
                label: 'Material Symbols',
                lang: 'TS',
                code: `import { loadMaterialSymbols } from '@moni-labs/ui-icons';

// ${tr('Los descarga una vez y los guarda en el navegador', 'Downloads them once and keeps them in the browser')}
await loadMaterialSymbols(['rocket-launch', 'rocket-launch-outline']);`,
              },
            ],
            p,
          )}
        </section>

        <section class="doc-section-block mn-stack mn-gap-3" id="atributos-iconos">
          <h2 class="mn-title-large mn-emphasized mn-m-0">${tr('Atributos y funciones', 'Attributes and functions')}</h2>
          ${propList(
            [
              {
                name: 'data-mn-flip-rtl',
                type: tr('booleano', 'boolean'),
                description: tr(
                  'En un `<svg>`. Mira hacia el otro lado en los idiomas que se escriben de derecha a izquierda.',
                  'On an `<svg>`. It looks the other way in languages written from right to left.',
                ),
              },
              {
                name: 'data-mn-when',
                type: '"on" | "off"',
                description: tr(
                  'En un icono dentro de un botón o de un destino. Con `on` solo se ve cuando está elegido; con `off`, el resto del tiempo.',
                  'On an icon inside a button or a destination. With `on` it only shows while it is chosen; with `off`, the rest of the time.',
                ),
              },
              {
                name: 'registerIcons(icons)',
                type: 'void',
                description: tr(
                  'De `@moni-labs/ui`. Añade iconos, cada uno con su nombre y su dibujo. Si el dibujo no es válido, da un error.',
                  'From `@moni-labs/ui`. Adds icons, each with its name and its drawing. If the drawing is not valid, it throws.',
                ),
              },
              {
                name: 'createIconElement(name, options?)',
                type: 'SVGSVGElement | null',
                description: tr(
                  'De `@moni-labs/ui`. Crea el `<svg>` desde JavaScript. Opciones: `size`, `label` y `flipRtl`.',
                  'From `@moni-labs/ui`. Creates the `<svg>` from JavaScript. Options: `size`, `label` and `flipRtl`.',
                ),
              },
              {
                name: 'getIconPath(name)',
                type: 'string | undefined',
                description: tr('De `@moni-labs/ui`. El dibujo de un icono registrado.', 'From `@moni-labs/ui`. The drawing of a registered icon.'),
              },
              {
                name: 'listRegisteredIcons()',
                type: 'string[]',
                description: tr('De `@moni-labs/ui`. Los nombres de todos los registrados.', 'From `@moni-labs/ui`. The names of all the registered ones.'),
              },
              {
                name: 'registerIconPack(...packs)',
                type: 'number',
                description: tr(
                  'De `@moni-labs/ui-icons`. Registra paquetes enteros: `NAVIGATION_ICONS`, `ACTION_ICONS`, `COMMUNICATION_ICONS`, `MEDIA_ICONS`, `FILE_ICONS`, `STATUS_ICONS` y `SOCIAL_COMMERCE_ICONS`.',
                  'From `@moni-labs/ui-icons`. Registers whole packs: `NAVIGATION_ICONS`, `ACTION_ICONS`, `COMMUNICATION_ICONS`, `MEDIA_ICONS`, `FILE_ICONS`, `STATUS_ICONS` and `SOCIAL_COMMERCE_ICONS`.',
                ),
              },
              {
                name: 'registerAllIcons()',
                type: 'number',
                description: tr(
                  'De `@moni-labs/ui-icons`. Los siete paquetes a la vez, que también están en `ALL_ICON_PACKS`.',
                  'From `@moni-labs/ui-icons`. The seven packs at once, which are in `ALL_ICON_PACKS` too.',
                ),
              },
              {
                name: 'loadMaterialSymbols(names, options?)',
                type: 'Promise<string[]>',
                description: tr(
                  'De `@moni-labs/ui-icons`. Opciones: `collection`, `endpoint`, `cacheKey` y `fetch`. Devuelve los nombres que ya se pueden usar.',
                  'From `@moni-labs/ui-icons`. Options: `collection`, `endpoint`, `cacheKey` and `fetch`. Returns the names that can be used.',
                ),
              },
              {
                name: 'registerIconifyCollection(collection, names?)',
                type: 'string[]',
                description: tr(
                  'De `@moni-labs/ui-icons`. Lo mismo desde un paquete instalado, sin descargar nada: `@iconify-json/material-symbols`.',
                  'From `@moni-labs/ui-icons`. The same from an installed package, with nothing to download: `@iconify-json/material-symbols`.',
                ),
              },
            ],
            p,
          )}
        </section>

        ${renderReference(['mn-icon'], ['Icon'], p)}
      `;
    },
    mount: (container, ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const search = container.querySelector<HTMLInputElement>('#ic-search');
      const countEl = container.querySelector<HTMLElement>('#ic-count');
      const emptyEl = container.querySelector<HTMLElement>('#ic-empty');
      const sizeGroup = container.querySelector<HTMLElement>('#ic-sizes');
      const sizeRange = container.querySelector<HTMLElement & { value: string }>('#ic-size-range');
      const sizeVal = container.querySelector<HTMLElement>('#ic-size-val');
      const copyHint = container.querySelector<HTMLElement>('#ic-copy-hint');
      const modeGroup = container.querySelector<HTMLElement>('#ic-copy-mode');
      let copyMode: 'wc' | 'svg' | 'name' = 'wc';
      let iconSize = '24';

      const applySize = (sz: string) => {
        iconSize = sz;
        if (sizeRange) sizeRange.value = sz;
        if (sizeVal) sizeVal.textContent = `${sz}px`;
        sizeGroup?.querySelectorAll<HTMLButtonElement>('[data-ic-size]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.icSize === sz));
        });
        container.querySelectorAll<HTMLElement>('#ic-grid mn-icon, [data-ic-bar-preview]').forEach((el) => {
          el.setAttribute('size', sz);
        });
      };

      const onInput = () => {
        const q = search?.value.trim().toLowerCase() ?? '';
        let visible = 0;
        container.querySelectorAll<HTMLElement>('[data-copy-icon]').forEach((tile) => {
          const name = tile.dataset.copyIcon ?? '';
          const match = !q || name.toLowerCase().includes(q);
          tile.hidden = !match;
          if (match) visible++;
        });
        if (countEl) {
          countEl.textContent = en
            ? `${visible} ${visible === 1 ? 'icon' : 'icons'}`
            : `${visible} ${visible === 1 ? 'icono' : 'iconos'}`;
        }
        if (emptyEl) emptyEl.hidden = visible > 0;
      };

      const onRange = () => {
        if (sizeRange) applySize(sizeRange.value);
      };

      const onClick = async (e: MouseEvent) => {
        const target = e.target as Element | null;
        const sizeBtn = target?.closest?.<HTMLButtonElement>('[data-ic-size]');
        if (sizeBtn?.dataset.icSize) {
          applySize(sizeBtn.dataset.icSize);
          return;
        }

        const modeBtn = target?.closest?.<HTMLButtonElement>('[data-ic-mode]');
        if (modeBtn?.dataset.icMode) {
          copyMode = modeBtn.dataset.icMode as 'wc' | 'svg' | 'name';
          modeGroup?.querySelectorAll<HTMLButtonElement>('[data-ic-mode]').forEach((b) => {
            b.setAttribute('aria-pressed', String(b === modeBtn));
          });
          if (copyHint) {
            const p = ctx.getCodePrefix();
            copyHint.textContent =
              copyMode === 'svg'
                ? tr(
                    'Pulsa un icono para copiar su SVG.',
                    'Click an icon to copy its SVG.',
                  )
                : copyMode === 'name'
                  ? tr(
                      'Pulsa un icono para copiar su nombre.',
                      'Click an icon to copy its name.',
                    )
                  : tr(
                      `Pulsa un icono para copiar <${p}-icon name="..."></${p}-icon>.`,
                      `Click an icon to copy <${p}-icon name="..."></${p}-icon>.`,
                    );
          }
          return;
        }

        const tile = target?.closest?.<HTMLElement>('[data-copy-icon]');
        if (tile?.dataset.copyIcon) {
          const name = tile.dataset.copyIcon;
          if (copyMode === 'name') {
            await copyText(name, tr(`Nombre "${name}" copiado`, `Copied name "${name}"`));
          } else if (copyMode === 'svg') {
            const d = getIconPath(name) ?? '';
            const svg = `<svg viewBox="0 0 24 24" width="${iconSize}" height="${iconSize}" aria-hidden="true" fill="currentColor"><path d="${d}"/></svg>`;
            await copyText(svg, tr(`SVG de "${name}" copiado`, `Copied SVG for "${name}"`));
          } else {
            const tag = `${ctx.getCodePrefix()}-icon`;
            const snippet = `<${tag} name="${name}"></${tag}>`;
            await copyText(snippet, tr(`Copiado ${snippet}`, `Copied ${snippet}`));
          }
        }
      };

      search?.addEventListener('input', onInput);
      sizeRange?.addEventListener('input', onRange);
      container.addEventListener('click', onClick);
      return () => {
        search?.removeEventListener('input', onInput);
        sizeRange?.removeEventListener('input', onRange);
        container.removeEventListener('click', onClick);
      };
    },
  },
];
