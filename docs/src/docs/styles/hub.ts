/**
 * Estilos hub landing page (`route: 'estilos'`):
 * - Edge-to-edge split cover with live 4-quadrant M3 Expressive Styles canvas
 * - Visual poster bento grid for all 8 subsections
 * - Modular stylesheets band
 */

import { listRegisteredIcons } from '../../../../packages/core/src/index.ts';
import { generateThemeTokens } from '../../../../packages/theme/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { isEnglish } from '../i18n.ts';
import { codeBlock, routeHref, withCode } from '../templates.ts';
import type { DocPage } from '../types.ts';
import { coverArtHub, mountStyleCover, springPlotPath, stCover } from './covers.ts';

/** Generates an inline M3 Expressive token block for a bespoke poster card palette. */
function posterPalette(seed: string, forceDark = false): string {
  const { light, dark } = generateThemeTokens({ seed, variant: 'expressive' });
  const roles = [
    'primary',
    'on-primary',
    'primary-container',
    'on-primary-container',
    'secondary',
    'on-secondary',
    'secondary-container',
    'on-secondary-container',
    'tertiary',
    'on-tertiary',
    'tertiary-container',
    'on-tertiary-container',
    'surface',
    'on-surface',
    'surface-container-low',
    'surface-container',
    'surface-container-high',
  ] as const;
  return roles
    .map((r) => `--mn-color-${r}:${forceDark ? dark[r] : `light-dark(${light[r]},${dark[r]})`}`)
    .join(';');
}

interface PosterItem {
  readonly route: string;
  readonly title: string;
  readonly description: string;
  readonly badge: string;
  readonly stageClass: string;
  readonly stageHtml: string;
  readonly seed?: string;
  readonly darkStage?: boolean;
  readonly wide?: boolean;
}

const posterCard = (item: PosterItem): string => `
  <a class="st-poster${item.wide ? ' st-poster--wide' : ''}" href="${routeHref(item.route)}">
    <div class="st-poster-stage ${item.stageClass}"${item.darkStage ? ' data-mn-scheme="dark"' : ''}${item.seed ? ` style="${posterPalette(item.seed, Boolean(item.darkStage))}"` : ''} aria-hidden="true">${item.stageHtml}</div>
    <div class="st-poster-body">
      <div class="st-poster-title">
        <h3>${item.title}</h3>
        <span class="st-poster-badge">${item.badge}</span>
      </div>
      <p>${item.description}</p>
    </div>
  </a>
`;

export const STYLES_HUB_PAGE: DocPage = {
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

    const posters: readonly PosterItem[] = [
      {
        route: 'estilos/color',
        title: 'Color',
        description: tr(
          'Una paleta que nace de un solo color, en claro y en oscuro.',
          'A palette that grows from one color, in light and dark.',
        ),
        badge: tr('61 roles', '61 roles'),
        stageClass: 'st-ps-color',
        seed: '#ff6b4a',
        wide: true,
        stageHtml: `
          <div class="st-ps-color-bars">
            <span style="background: var(--mn-color-primary); color: var(--mn-color-on-primary)">primary</span>
            <span style="background: var(--mn-color-secondary); color: var(--mn-color-on-secondary)">secondary</span>
            <span style="background: var(--mn-color-tertiary); color: var(--mn-color-on-tertiary)">tertiary</span>
            <span style="background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container)">container</span>
            <span style="background: var(--mn-color-surface); color: var(--mn-color-on-surface)">surface</span>
          </div>
        `,
      },
      {
        route: 'estilos/tipografia',
        title: tr('Tipografía', 'Typography'),
        description: tr(
          'Quince tamaños con énfasis, fuentes variables y ayudas para leer.',
          'Fifteen sizes with emphasis, variable fonts, and reading helpers.',
        ),
        badge: tr('30 estilos', '30 styles'),
        stageClass: 'st-ps-type',
        seed: '#2f5be8',
        wide: true,
        stageHtml: `<span class="st-ps-type-glyph st-flex">Aa</span>`,
      },
      {
        route: 'estilos/formas',
        title: tr('Formas', 'Shapes'),
        description: tr(
          'Esquinas redondeadas y 35 formas que se transforman sin saltos.',
          'Rounded corners and 35 shapes that morph smoothly.',
        ),
        badge: tr('35 formas', '35 shapes'),
        stageClass: 'st-ps-shapes',
        seed: '#8b46d9',
        darkStage: true,
        stageHtml: `
          <div class="st-ps-shapes-grid">
            <span class="mn-shape" data-mn-shape="soft-burst" style="background: var(--mn-color-primary)"></span>
            <span class="mn-shape" data-mn-shape="cookie-9" style="background: var(--mn-color-tertiary)"></span>
            <span class="mn-shape" data-mn-shape="clover-4" style="background: var(--mn-color-tertiary-container)"></span>
            <span class="mn-shape" data-mn-shape="heart" style="background: var(--mn-color-secondary)"></span>
            <span class="mn-shape" data-mn-shape="sunny" style="background: var(--mn-color-primary)"></span>
            <span class="mn-shape" data-mn-shape="flower" style="background: var(--mn-color-tertiary)"></span>
          </div>
        `,
      },
      {
        route: 'estilos/movimiento',
        title: tr('Movimiento', 'Motion'),
        description: tr(
          'Doce resortes físicos en CSS, con rebote expresivo o estándar.',
          'Twelve CSS physics springs, with expressive bounce or standard.',
        ),
        badge: tr('12 resortes', '12 springs'),
        stageClass: 'st-ps-motion',
        seed: '#00897b',
        stageHtml: `
          <svg viewBox="0 0 460 196">
            <line x1="12" y1="42" x2="448" y2="42" stroke="currentColor" stroke-dasharray="3 7" opacity="0.45" />
            <path d="${springPlotPath('standard')}" fill="none" stroke="currentColor" stroke-width="3" opacity="0.28" stroke-linecap="round" />
            <path d="${springPlotPath('expressive')}" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" />
            <circle cx="195" cy="24" r="13" fill="currentColor" />
          </svg>
        `,
      },
      {
        route: 'estilos/elevacion',
        title: tr('Elevación y superficies', 'Elevation & surfaces'),
        description: tr(
          'Tonos, sombras, capas de estado, onda al tocar y velos sobre fotos.',
          'Tones, shadows, state layers, press ripple, and photo scrims.',
        ),
        badge: tr('Niveles 0–5', 'Levels 0–5'),
        stageClass: 'st-ps-elev',
        seed: '#1b6be5',
        stageHtml: `
          <div class="st-ps-elev-stack">
            <span class="mn-surface-container-low mn-elevation-1"><span>${tr('Nivel 1', 'Level 1')}</span><span>1 dp</span></span>
            <span class="mn-surface-container mn-elevation-2"><span>${tr('Nivel 2', 'Level 2')}</span><span>3 dp</span></span>
            <span class="mn-surface-container-high mn-elevation-3"><span>${tr('Nivel 3', 'Level 3')}</span><span>6 dp</span></span>
          </div>
        `,
      },
      {
        route: 'estilos/espaciado-densidad',
        title: tr('Espaciado y densidad', 'Spacing & density'),
        description: tr(
          'Escala de 4 px, cuatro niveles de densidad y rejilla de 12 columnas.',
          '4 px scale, four density levels, and a 12-column grid.',
        ),
        badge: tr('12 columnas', '12 columns'),
        stageClass: 'st-ps-space',
        seed: '#3f8f3a',
        stageHtml: `
          <div class="st-ps-space-bars">
            <i style="block-size: 24px"></i>
            <i style="block-size: 40px"></i>
            <i style="block-size: 62px"></i>
            <i style="block-size: 86px"></i>
            <i style="block-size: 112px"></i>
          </div>
        `,
      },
      {
        route: 'estilos/iconos',
        title: tr('Iconos', 'Icons'),
        description: tr(
          `${iconCount} iconos listos para copiar, con espejo RTL y paquetes extra.`,
          `${iconCount} icons ready to copy, with RTL mirroring and extra packs.`,
        ),
        badge: tr(`${iconCount} iconos`, `${iconCount} icons`),
        stageClass: 'st-ps-icons',
        seed: '#c2387f',
        stageHtml: `
          <div class="st-ps-icons-grid">
            <span><mn-icon name="search" size="26"></mn-icon></span>
            <span><mn-icon name="favorite" size="26"></mn-icon></span>
            <span><mn-icon name="edit" size="26"></mn-icon></span>
            <span><mn-icon name="star" size="26"></mn-icon></span>
            <span><mn-icon name="calendar" size="26"></mn-icon></span>
            <span><mn-icon name="play" size="26"></mn-icon></span>
            <span><mn-icon name="home" size="26"></mn-icon></span>
            <span><mn-icon name="check" size="26"></mn-icon></span>
          </div>
        `,
      },
      {
        route: 'estilos/clases-y-variables',
        title: tr('Clases y variables', 'Classes and variables'),
        description: tr(
          'Índice completo con buscador de cada clase, atributo y token CSS.',
          'Full searchable index of every CSS class, attribute, and token.',
        ),
        badge: tr('Referencia', 'Reference'),
        stageClass: 'st-ps-ref',
        seed: '#007799',
        darkStage: true,
        stageHtml: `
          <div class="st-ps-ref-lines">
            <span>--${p}-color-primary</span>
            <span>.${p}-surface-container</span>
            <span>data-mn-density="-1"</span>
          </div>
        `,
      },
    ];

    const sheets: ReadonlyArray<readonly [name: string, desc: string]> = [
      [
        '@moni-labs/ui/styles',
        tr(
          'Colores, textos, superficies, filas, rejillas y todos los componentes.',
          'Colors, text, surfaces, rows, grids, and every component.',
        ),
      ],
      [
        '@moni-labs/ui/styles/utilities',
        tr(
          '[Más clases sueltas](#/estilos/clases-y-variables): espacio por lados, bordes, desplazamiento, posición y opacidad.',
          '[More utility classes](#/estilos/clases-y-variables): room at each side, borders, scrolling, position, and opacity.',
        ),
      ],
      [
        'grid-12.min.css',
        tr('La rejilla adaptable de 12 columnas.', 'The responsive 12-column grid.'),
      ],
      [
        'media.min.css',
        tr(
          'Fotos con proporción fija, paneles de cristal y el velo para leer texto sobre fotos.',
          'Fixed-ratio photos, glass panels, and the veil to read text over photos.',
        ),
      ],
    ];

    return `
      ${stCover({
        title: tr('Sistema de estilos', 'Style system'),
        description: tr(
          'Color, tipografía, formas, movimiento y espacio: los cimientos visuales de Material 3 Expressive, listos para cambiar de tema al instante.',
          'Color, typography, shapes, motion, and space: the visual foundations of Material 3 Expressive, ready to retheme on the fly.',
        ),
        art: coverArtHub(en),
        hub: true,
        actions: `
          <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m" data-open-studio>
            ${icon(ICONS.palette, 20)} ${tr('Abrir Theme Studio', 'Open Theme Studio')}
          </button>
          <a href="${routeHref('estilos/color')}" class="mn-button" data-mn-variant="tonal" data-mn-size="m">${tr('Explorar color', 'Explore color')}</a>
        `,
        facts: [
          tr('61 roles de color', '61 color roles'),
          tr('35 formas', '35 shapes'),
          tr('12 resortes', '12 springs'),
          tr(`${iconCount} iconos`, `${iconCount} icons`),
        ],
      })}

      <section class="st-section" id="explorar-estilos">
        <div class="st-head">
          <h2>${tr('Ocho fundamentos', 'Eight foundations')}</h2>
          <p>${tr(
            'Cada página trae ejemplos vivos que reaccionan a tu tema y código listo para copiar.',
            'Each page brings live examples that react to your theme and code ready to copy.',
          )}</p>
        </div>
        <div class="st-posters">${posters.map(posterCard).join('')}</div>
      </section>

      <section class="st-section" id="hojas-de-estilo">
        <div class="st-head">
          <h2>${tr('Hojas de estilo', 'Stylesheets')}</h2>
          <p>${tr(
            'Con la primera basta. Las otras se cargan solo si las usas.',
            'The first one is enough. Load the others only if you use them.',
          )}</p>
        </div>
        <div class="st-sheets-band">
          ${codeBlock(
            `@import '@moni-labs/ui/styles';
@import '@moni-labs/ui/styles/utilities';
@import '@moni-labs/ui/styles/components/grid-12.min.css';
@import '@moni-labs/ui/styles/components/media.min.css';`,
            p,
            'CSS',
          )}
          <div class="st-sheets-list">
            ${sheets
              .map(
                ([name, desc]) => `
                  <div class="st-sheet-item">
                    <code class="mn-label-large mn-emphasized">${name}</code>
                    <span class="mn-body-small mn-text-muted">${withCode(desc)}</span>
                  </div>
                `,
              )
              .join('')}
          </div>
        </div>
      </section>
    `;
  },
  mount: (container, ctx) => {
    const stopCover = mountStyleCover(container);
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest('[data-open-studio]')) ctx.openThemeStudio();
    };
    container.addEventListener('click', onClick);
    return () => {
      stopCover();
      container.removeEventListener('click', onClick);
    };
  },
};
