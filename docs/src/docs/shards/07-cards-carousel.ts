/** Pages of the docs: cards and carousel. */

import {
  enhanceCarousel,
  showSnackbar,
  type CarouselHandle,
  type CarouselVariant,
  type ChipSetDetail,
} from '../../../../packages/core/src/index.ts';
import type { MoniCarouselElement } from '../../../../packages/elements/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { mediaImg, type MediaKey } from '../media.ts';
import { appScreen, iconBtn, marked, markedRow, optionGroup, slot, svgAnchorDot, svgCallout, toggleGlyph } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

/* ==========================================================================
 * PHOTOS, from docs/media
 * ========================================================================== */

const PHOTO_SCRIM = 'linear-gradient(to top, rgba(16, 14, 22, 0.72), transparent 58%)';

type Slide = {
  readonly title: string;
  readonly sub: string;
  readonly photo: MediaKey;
  readonly bg: string;
};

const CAROUSEL_SLIDES: readonly Slide[] = [
  { title: 'Cala del faro', sub: 'Costa · a 20 minutos', photo: 'coastalSunset', bg: '#262030' },
  { title: 'Café del invernadero', sub: 'Cafetería · abierta', photo: 'botanicalStudio', bg: '#1c261e' },
  { title: 'Mirador del alba', sub: 'Montaña · 2 h a pie', photo: 'mountainDawn', bg: '#1d2230' },
  { title: 'Dunas del oeste', sub: 'Desierto · al atardecer', photo: 'desertDunes', bg: '#33251a' },
  { title: 'Lago de los pinos', sub: 'Bosque · a 4 km', photo: 'pineLake', bg: '#192629' },
  { title: 'Horno de la plaza', sub: 'Panadería · desde las 8', photo: 'artisanBread', bg: '#2c2119' },
  { title: 'Casa del viento', sub: 'Arquitectura · visita libre', photo: 'modernPavilion', bg: '#222129' },
  { title: 'Sendero del robledal', sub: 'Ruta · 6 km', photo: 'forestTrail', bg: '#1b241d' },
];

/** A photo of a carousel. With `open`, it is a button; with `ratio`, that is what it says. */
function slideItem(slide: Slide, opts: { open?: boolean; ratio?: string } = {}): string {
  const tag = opts.open ? 'button' : 'div';
  const attrs = `${opts.open ? ` type="button" data-car-open="${slide.title}"` : ''}${opts.ratio ? ` data-mn-aspect="${opts.ratio}"` : ''}`;
  return `<${tag} class="mn-carousel-item"${attrs}>
    <span class="mn-carousel-media" style="background: ${slide.bg}">${mediaImg(slide.photo)}</span>
    <span class="mn-carousel-caption">
      <span class="mn-title-medium mn-emphasized" style="display: block">${opts.ratio ?? slide.title}</span>
      ${opts.ratio ? '' : `<span class="mn-body-small" style="display: block">${slide.sub}</span>`}
    </span>
  </${tag}>`;
}

/** Photo of a row that does not move: for the introduction and the advice. */
function staticStripItem(slide: Slide, opts: { flex: string; caption?: boolean; radius?: number }): string {
  return `<div class="mn-carousel-item" style="flex: ${opts.flex}; border-radius: ${opts.radius ?? 28}px; background: ${slide.bg}">
    ${mediaImg(slide.photo, '', { style: 'position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover' })}
    ${
      opts.caption === false
        ? ''
        : `<div class="mn-carousel-caption" style="padding: 40px 14px 12px"><div class="mn-title-small mn-emphasized">${slide.title}</div><div class="mn-label-small">${slide.sub}</div></div>`
    }
  </div>`;
}

interface Article {
  photo: MediaKey;
  alt: string;
  kicker: string;
  title: string;
  text: string;
  meta: string;
}

/** Articles of "Habitar", the magazine every card scene belongs to. */
const ARTICLES = {
  house: {
    photo: 'modernPavilion',
    alt: 'Casa de hormigón y madera al atardecer',
    kicker: 'Arquitectura',
    title: 'La casa que mira al oeste',
    text: 'Hormigón, madera y una sola planta para seguir la luz de la tarde.',
    meta: '6 min',
  },
  garden: {
    photo: 'botanicalStudio',
    alt: 'Comedor dentro de un invernadero',
    kicker: 'Interiores',
    title: 'Comer entre plantas',
    text: 'Un invernadero que ahora es un comedor.',
    meta: '4 min',
  },
  clay: {
    photo: 'ceramicVases',
    alt: 'Jarrones de barro sobre una mesa',
    kicker: 'Talleres',
    title: 'Formas de barro',
    text: 'Tres talleres que siguen trabajando a mano.',
    meta: '5 min',
  },
  lake: {
    photo: 'alpineCamp',
    alt: 'Tienda de campaña junto a un lago',
    kicker: 'Escapadas',
    title: 'Dormir junto al lago',
    text: 'Una noche fuera con lo justo.',
    meta: '7 min',
  },
  sound: {
    photo: 'vinylTurntable',
    alt: 'Tocadiscos sobre un mueble de madera',
    kicker: 'Pódcast · 18 min',
    title: 'El salón que suena',
    text: 'Dónde colocar los altavoces para escuchar mejor.',
    meta: '18 min',
  },
  coffee: {
    photo: 'coffeePour',
    alt: 'Café recién hecho en una cafetera de filtro',
    kicker: 'Cocina',
    title: 'La primera taza',
    text: 'Café de filtro, paso a paso.',
    meta: '3 min',
  },
} as const satisfies Record<string, Article>;

type CardVariant = 'elevated' | 'filled' | 'outlined';

const cardPhoto = (a: Article, height: number, eager = false): string =>
  `<div class="mn-card-media" style="position: relative; overflow: hidden; aspect-ratio: auto; block-size: ${height}px">${mediaImg(a.photo, a.alt, { eager })}</div>`;

const cardText = (a: Article, opts: { kicker?: boolean; text?: boolean; large?: boolean } = {}): string => `
  <div class="mn-card-body" style="gap: 4px">
    ${opts.kicker === false ? '' : `<span class="mn-label-medium mn-text-primary mn-emphasized">${a.kicker}</span>`}
    <h3 class="${opts.large ? 'mn-title-large' : 'mn-title-medium'} mn-emphasized mn-m-0">${a.title}</h3>
    ${opts.text === false ? '' : `<p class="mn-body-medium mn-text-muted mn-m-0">${a.text}</p>`}
  </div>`;

/** Magazine card: photo, text and, if given, the row of actions. */
const articleCard = (a: Article, variant: CardVariant, opts: { photo?: number; actions?: string; attrs?: string; style?: string } = {}): string => `
  <article class="mn-card" data-mn-variant="${variant}"${opts.attrs ? ` ${opts.attrs}` : ''} style="inline-size: 100%; text-align: start${opts.style ? `; ${opts.style}` : ''}">
    ${cardPhoto(a, opts.photo ?? 136)}
    ${cardText(a)}
    ${opts.actions ? `<div class="mn-card-actions" data-mn-end>${opts.actions}</div>` : ''}
  </article>`;

/** Save and read, wired in the mount. */
const cardActions = (a: Article): string => `
  <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="s" data-card-save>Guardar</button>
  <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" data-card-read="${a.title}">Leer</button>`;

const stillButton = (label: string, variant = 'filled', size = 's'): string =>
  `<span class="mn-button" data-mn-variant="${variant}" data-mn-size="${size}" aria-hidden="true">${label}</span>`;

/** Small card of a group: photo, title and reading time. */
const miniCard = (a: Article, photo = 76): string => `
  <article class="mn-card" data-mn-variant="filled" style="inline-size: 100%; block-size: 100%; text-align: start">
    ${cardPhoto(a, photo)}
    <div class="mn-card-body" style="gap: 1px; padding: 10px 12px 12px">
      <span class="mn-title-small mn-emphasized">${a.title}</span>
      <span class="mn-body-small mn-text-muted">${a.meta}</span>
    </div>
  </article>`;

/** Title over a light photo, with or without the gradient that keeps it readable. */
const photoTitle = (scrim: boolean): string => `
  <article class="mn-card" data-mn-variant="elevated" style="inline-size: 300px; max-inline-size: 100%; text-align: start">
    <div class="mn-card-media" style="position: relative; overflow: hidden; aspect-ratio: auto; block-size: 196px">
      ${mediaImg(ARTICLES.clay.photo, ARTICLES.clay.alt)}
      ${scrim ? `<div aria-hidden="true" style="position: absolute; inset: 0; background: ${PHOTO_SCRIM}"></div>` : ''}
      <span class="mn-title-large mn-emphasized" style="position: absolute; inset-block-end: 14px; inset-inline-start: 16px; color: #ffffff">${ARTICLES.clay.title}</span>
    </div>
  </article>`;



/* ==========================================================================
 * TARJETAS — datos compartidos
 * ========================================================================== */

const CARD_VARIANTS = ['elevated', 'filled', 'outlined'] as const;

/** Looks of an interactive card, held still with the same variables the library moves. */
const CARD_STATES = [
  '--_card-state: var(--mn-state-hover); box-shadow: var(--_shadow-hover)',
  '--_card-state: var(--mn-state-focus); outline: var(--mn-focus-width) solid var(--mn-focus-color); outline-offset: var(--mn-focus-offset)',
  '--_card-state: var(--mn-state-press); --_ripple-press: 14%; --_ripple-grow: 0.29; --mn-rx: 66%; --mn-ry: 72%; border-radius: var(--mn-shape-sm)',
  '--_card-state: var(--mn-state-drag); box-shadow: var(--_shadow-drag); translate: 0 -6px',
  '',
] as const;

const TOPICS = [
  { article: ARTICLES.house, name: 'Arquitectura' },
  { article: ARTICLES.garden, name: 'Interiores' },
  { article: ARTICLES.clay, name: 'Talleres' },
  { article: ARTICLES.coffee, name: 'Cocina' },
] as const;

const READING_LIST = [
  { article: ARTICLES.house, fav: true },
  { article: ARTICLES.garden, fav: false },
  { article: ARTICLES.lake, fav: true },
  { article: ARTICLES.clay, fav: false },
] as const;

/* ==========================================================================
 * CARRUSEL — datos compartidos
 * ========================================================================== */

const MULTI_ASPECT_ITEMS = [
  { slide: 0, ratio: '16:9' },
  { slide: 7, ratio: '3:4' },
  { slide: 2, ratio: '1:1' },
  { slide: 1, ratio: '9:16' },
  { slide: 6, ratio: '16:9' },
  { slide: 5, ratio: '1:1' },
] as const;

/** Looks of a photo that can be pressed, held still: its style, and what goes over the picture. */
const CAROUSEL_STATES = [
  ['', ''],
  ['box-shadow: var(--mn-elevation-1)', 'background: color-mix(in srgb, var(--mn-color-on-surface) var(--mn-state-hover), transparent)'],
  [
    '',
    'outline: var(--mn-focus-width) solid var(--mn-focus-color); outline-offset: calc(var(--mn-focus-width) * -1); box-shadow: inset 0 0 0 calc(var(--mn-focus-width) + 2px) var(--mn-color-surface)',
  ],
  ['border-radius: var(--mn-shape-lg); --_ripple-press: 24%; --_ripple-grow: 0.2; --mn-rx: 42%; --mn-ry: 26%', ''],
  ['opacity: var(--mn-state-disabled-content)', ''],
] as const;

const CAROUSEL_LAYOUTS: ReadonlyArray<readonly [CarouselVariant, string, string, string]> = [
  ['multi-browse', 'Multi-browse', 'Varias fotos a la vez, para comparar y elegir.', 'Several photos at once, to compare and choose.'],
  ['hero', 'Hero', 'Una foto protagonista y un anticipo de la siguiente.', 'One featured photo and a peek at the next.'],
  ['hero-centered', 'Center hero', 'La protagonista en el centro, con una a cada lado.', 'The featured photo in the center, one on each side.'],
  ['uncontained', 'Uncontained', 'Todas del mismo ancho, hasta salirse por el borde.', 'All the same width, running off the edge.'],
  ['fullscreen', 'Full-screen', 'Una sola foto cada vez, a pantalla completa.', 'One photo at a time, filling the screen.'],
];

/** The buttons of the library, which go in a row below. */
const CAROUSEL_BUTTONS = (
  [
    ['prev', 'Anterior', ICONS.arrowBack],
    ['next', 'Siguiente', ICONS.arrowForward],
  ] as const
)
  .map(([side, label, path]) => `<button type="button" class="mn-button mn-icon-button mn-carousel-${side}" data-mn-variant="tonal" aria-label="${label}">${icon(path, 24)}</button>`)
  .join('');

export const SHARD_07_COMPONENTS: readonly ComponentDocDef[] = [
  /* ========================================================================
   * CARDS
   * ====================================================================== */
  {
    slug: 'cards',
    title: 'Tarjetas',
    category: 'Contención',
    icon: ICONS.layers,
    summary: 'Las tarjetas muestran contenido y acciones sobre un único tema.',
    keywords: ['card', 'tarjeta', 'elevated', 'filled', 'outlined', 'media', 'horizontal', 'interactive', 'selectable', 'collection', 'estados'],
    cssModule: 'containment.min.css',
    cardPreview: `
      <article class="mn-card" data-mn-variant="elevated" style="inline-size: min(226px, 100%); text-align: start">
        ${cardPhoto(ARTICLES.house, 96)}
        <div class="mn-card-body" style="padding: 12px 16px 14px; gap: 2px">
          <span class="mn-title-small mn-emphasized">La casa que mira al oeste</span>
          <span class="mn-body-small mn-text-muted">6 min</span>
        </div>
      </article>
    `,
    heroPreview: '',
    overview: {
      introLead:
        'Las tarjetas reúnen la foto, el texto y las acciones de un mismo tema.',
      introFigure: {
        preview: `
          ${appScreen(
            `
              <div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap"><span class="mn-title-medium mn-emphasized">Habitar</span>${iconBtn('Buscar', ICONS.search)}</div>
              <div class="mn-stack" style="gap: 8px">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">${miniCard(ARTICLES.garden)}${miniCard(ARTICLES.clay)}</div>
                <article class="mn-card" data-mn-variant="filled" data-mn-orientation="horizontal" style="inline-size: 100%; text-align: start">
                  <div class="mn-card-media" style="position: relative; overflow: hidden">${mediaImg(ARTICLES.lake.photo, ARTICLES.lake.alt)}</div>
                  <div class="mn-card-body" style="gap: 1px; padding: 14px 12px">
                    <span class="mn-title-small mn-emphasized">${ARTICLES.lake.title}</span>
                    <span class="mn-body-small mn-text-muted">${ARTICLES.lake.meta}</span>
                  </div>
                </article>
              </div>
            `,
            { width: 304, height: 332 },
          )}
        `,
        caption: 'Cada tarjeta resume un artículo: foto, título y lo que tardas en leerlo.',
      },
      highlights: [
        'Una tarjeta trata un solo tema.',
        'Hay tres tipos: Elevated, Filled y Outlined.',
        'Admite foto, título, texto y una o dos acciones.',
        'La tarjeta entera puede tocarse, como un botón grande.',
      ],
      examples: [
        {
          id: 'cmp-card-variants',
          title: 'Tipos',
          description: 'La misma tarjeta en tres superficies. Solo cambia cómo se separa del fondo.',
          preview: `
            ${markedRow(
              CARD_VARIANTS.map((variant, i) => marked(i + 1, slot(240, articleCard(ARTICLES.garden, variant, { actions: cardActions(ARTICLES.garden) })))),
              '32px 20px',
            )}
          `,
          legend: [
            { num: 1, label: 'Elevated', detail: '· con sombra, la que más se separa' },
            { num: 2, label: 'Filled', detail: '· con color, para grupos de tarjetas' },
            { num: 3, label: 'Outlined', detail: '· con borde, la más discreta' },
          ],
          code: `<!-- elevated, filled u outlined -->
<article class="mn-card" data-mn-variant="filled">
  <img class="mn-card-media" src="greenhouse.webp" alt="Comedor con plantas" />
  <div class="mn-card-body">
    <span class="mn-label-medium">Interiores</span>
    <h3 class="mn-title-medium">Comer entre plantas</h3>
    <p class="mn-body-medium">Un invernadero que ahora es un comedor.</p>
  </div>
  <div class="mn-card-actions" data-mn-end>
    <button class="mn-button" data-mn-variant="text">Guardar</button>
    <button class="mn-button">Leer</button>
  </div>
</article>`,
        },
        {
          id: 'cmp-card-media',
          title: 'Contenido',
          description: 'De menos a más: solo texto, con foto o con acciones. Pon lo justo para decidir si abrirla.',
          preview: `
            ${markedRow(
              [
                marked(
                  1,
                  slot(
                    240,
                    `<article class="mn-card" data-mn-variant="filled" style="inline-size: 100%; text-align: start">
                      <div class="mn-card-body" style="gap: 4px">
                        <span class="mn-label-medium mn-text-primary mn-emphasized">Este número</span>
                        <h3 class="mn-title-medium mn-emphasized mn-m-0">Casas pequeñas</h3>
                        <p class="mn-body-medium mn-text-muted mn-m-0">Doce viviendas de menos de cincuenta metros que no lo parecen.</p>
                      </div>
                    </article>`,
                  ),
                ),
                marked(2, slot(240, articleCard(ARTICLES.clay, 'filled'))),
                marked(3, slot(240, articleCard(ARTICLES.coffee, 'filled', { actions: cardActions(ARTICLES.coffee) }))),
              ],
              '32px 20px',
              'center',
            )}
          `,
          legend: [
            { num: 1, label: 'Solo texto', detail: '· notas y avisos' },
            { num: 2, label: 'Con foto', detail: '· se reconoce de un vistazo' },
            { num: 3, label: 'Con acciones', detail: '· para actuar sin abrirla' },
          ],
          code: `<!-- 1. Solo texto -->
<article class="mn-card" data-mn-variant="filled">
  <h3 class="mn-title-medium">Casas pequeñas</h3>
  <p class="mn-body-medium">Doce viviendas de menos de cincuenta metros.</p>
</article>

<!-- 2. Con foto -->
<article class="mn-card" data-mn-variant="filled">
  <img class="mn-card-media" src="clay.webp" alt="Jarrones de barro" />
  <div class="mn-card-body">...</div>
</article>

<!-- 3. Con acciones -->
<article class="mn-card" data-mn-variant="filled">
  <img class="mn-card-media" src="coffee.webp" alt="Café recién hecho" />
  <div class="mn-card-body">...</div>
  <div class="mn-card-actions" data-mn-end>
    <button class="mn-button" data-mn-variant="text">Guardar</button>
    <button class="mn-button">Leer</button>
  </div>
</article>`,
        },
        {
          id: 'cmp-card-horizontal',
          title: 'Orientación',
          description: 'De pie manda la foto. Tumbada ocupa menos alto y caben más en la pantalla.',
          preview: `
            ${markedRow(
              [
                marked(
                  1,
                  slot(
                    236,
                    articleCard(ARTICLES.sound, 'elevated', {
                      photo: 148,
                      actions: `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-card-play>${icon(ICONS.play, 20)}<span>Escuchar</span></button>`,
                    }),
                  ),
                ),
                marked(
                  2,
                  slot(
                    452,
                    `<article class="mn-card" data-mn-variant="elevated" data-mn-orientation="horizontal" style="inline-size: 100%; text-align: start">
                      <div class="mn-card-media" style="position: relative; overflow: hidden">${mediaImg(ARTICLES.sound.photo, ARTICLES.sound.alt)}</div>
                      <div style="flex: 1 1 auto; min-inline-size: 0">
                        ${cardText(ARTICLES.sound)}
                        <div class="mn-card-actions"><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-card-play>${icon(ICONS.play, 20)}<span>Escuchar</span></button></div>
                      </div>
                    </article>`,
                  ),
                ),
              ],
              '32px 40px',
              'center',
            )}
          `,
          legend: [
            { num: 1, label: 'Vertical', detail: '· una foto que atrae' },
            { num: 2, label: 'Horizontal', detail: '· listas y resultados' },
          ],
          code: `<article class="mn-card" data-mn-orientation="horizontal">
  <img class="mn-card-media" src="turntable.webp" alt="Tocadiscos" />
  <div class="mn-card-body">
    <h3 class="mn-title-medium">El salón que suena</h3>
    <p class="mn-body-medium">Dónde colocar los altavoces para escuchar mejor.</p>
    <div class="mn-card-actions">
      <button class="mn-button" data-mn-variant="tonal">Escuchar</button>
    </div>
  </div>
</article>`,
        },
        {
          id: 'cmp-card-states',
          title: 'Estados',
          description: 'Las tarjetas que se tocan responden al cursor, al foco, a la pulsación y al arrastre.',
          preview: `
              ${markedRow(
                CARD_STATES.map((style, i) =>
                  marked(
                    i + 1,
                    `<div style="inline-size: 136px"><article class="mn-card" data-mn-variant="elevated" data-mn-interactive${i === 4 ? ' aria-disabled="true"' : ''} style="inline-size: 100%; text-align: start; ${style}">
                      ${cardPhoto(ARTICLES.clay, 112)}
                      <div class="mn-card-body" style="gap: 1px; padding: 10px 12px 12px"><span class="mn-title-small mn-emphasized mn-truncate">Formas de barro</span><span class="mn-body-small mn-text-muted">5 min</span></div>
                    </article></div>`,
                  ),
                ),
                '28px 18px',
                'center',
                { still: true, attrs: 'data-card-states' },
              )}
          `,
          controls: `${optionGroup('Tipo', 'data-card-type', CARD_VARIANTS.map((v) => [v, v[0]!.toUpperCase() + v.slice(1)] as const))}`,
          legend: [
            { num: 1, label: 'Con el cursor', detail: '· se eleva un poco' },
            { num: 2, label: 'Con el foco', detail: '· un contorno la señala' },
            { num: 3, label: 'Al pulsar', detail: '· la onda nace del dedo' },
            { num: 4, label: 'Al arrastrar', detail: '· se despega del fondo' },
            { num: 5, label: 'Deshabilitada', detail: '· se atenúa y no responde' },
          ],
          code: `<!-- 1, 2 y 3. Un enlace ya responde al cursor, al foco y al dedo -->
<a class="mn-card" href="/clay">...</a>

<!-- 4. Mientras se arrastra -->
<a class="mn-card" href="/clay" data-mn-dragging>...</a>

<!-- 5. Deshabilitada -->
<article class="mn-card">
  ...
  <button class="mn-card-action" aria-label="Formas de barro" disabled></button>
</article>`,
        },
        {
          id: 'cmp-card-interactive',
          title: 'Selección',
          description: 'Elige tus temas tocando cualquier parte de la tarjeta. El último aún no está disponible.',
          preview: `
            <div data-card-topics class="mn-stack" style="gap: 16px; inline-size: 760px; max-inline-size: 100%; margin-inline: auto">
              <div class="mn-row mn-justify-between" style="align-items: baseline; gap: 12px">
                <span class="mn-title-medium mn-emphasized">Tus temas</span>
                <span class="mn-body-medium mn-text-muted" data-card-count aria-live="polite">1 elegido</span>
              </div>
              <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(146px, 1fr)); gap: 12px">
                ${TOPICS.map(({ article, name }, i) => {
                  const on = i === 0;
                  const off = i === TOPICS.length - 1;
                  return `
                    <article class="mn-card" data-mn-variant="outlined" data-card-topic style="text-align: start">
                      ${cardPhoto(article, 124)}
                      <button type="button" class="mn-card-action" aria-label="${name}" aria-pressed="${on}"${off ? ' disabled' : ''}></button>
                      <div class="mn-card-body" style="padding: 12px 14px 14px; gap: 1px"><span class="mn-title-small mn-emphasized">${name}</span><span class="mn-body-small mn-text-muted">${off ? 'Muy pronto' : ['24 artículos', '18 artículos', '9 artículos'][i]}</span></div>
                    </article>`;
                }).join('')}
              </div>
            </div>
          `,
          code: `<article class="mn-card" data-mn-variant="outlined">
  <img class="mn-card-media" src="house.webp" alt="" />
  <div class="mn-card-body">
    <strong class="mn-title-small">Arquitectura</strong>
    <span class="mn-body-small">24 artículos</span>
  </div>
  <!-- Cubre la tarjeta. Al pulsarlo, la página cambia aria-pressed -->
  <button class="mn-card-action" aria-label="Arquitectura" aria-pressed="true"></button>
</article>`,
        },
        {
          id: 'cmp-card-collection',
          title: 'En contexto',
          description: 'Las tarjetas de un grupo comparten tipo y separación. El filtro queda fuera, encima de ellas.',
          preview: `
            <div data-card-list class="mn-stack" style="gap: 16px; inline-size: 760px; max-inline-size: 100%; margin-inline: auto">
              <div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: wrap; gap: 12px">
                <span class="mn-title-medium mn-emphasized">Para leer</span>
                <div class="mn-chip-set" data-card-filter data-mn-selectable data-mn-selection-required aria-label="Filtrar la lista">
                  <button type="button" class="mn-chip" value="all" aria-checked="true">Todos</button>
                  <button type="button" class="mn-chip" value="favorites">Favoritos</button>
                </div>
              </div>
              <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(146px, 1fr)); gap: 8px">
                ${READING_LIST.map(
                  ({ article, fav }) => `
                    <div data-card-item style="position: relative">
                      ${miniCard(article, 124)}
                      <span style="position: absolute; inset-block-start: 8px; inset-inline-end: 8px">${iconBtn(`Favorito: ${article.title}`, ICONS.favorite, { variant: 'filled', size: 'xs', attrs: `data-card-fav aria-pressed="${fav}"`, glyph: toggleGlyph(ICONS.favorite, 18) })}</span>
                    </div>`,
                ).join('')}
              </div>
              <p class="mn-body-medium mn-text-muted mn-m-0" data-card-none hidden>Aún no tienes favoritos. Toca el corazón de una tarjeta.</p>
            </div>
          `,
          code: `<div
  class="mn-chip-set"
  data-mn-selectable
  data-mn-selection-required
  aria-label="Filtrar la lista"
>
  <button class="mn-chip" value="all" aria-checked="true">Todos</button>
  <button class="mn-chip" value="favorites">Favoritos</button>
</div>

<div class="mn-grid" style="gap: 8px">
  <article class="mn-card" data-mn-variant="filled">...</article>
  <article class="mn-card" data-mn-variant="filled">...</article>
</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Un tema por tarjeta',
          caption: 'Foto, título y una o dos acciones que hablen de lo mismo.',
          preview: slot(264, articleCard(ARTICLES.garden, 'elevated', { photo: 112, actions: `${stillButton('Guardar', 'text')}${stillButton('Leer')}` })),
        },
        {
          kind: 'dont',
          title: 'No amontones acciones',
          caption: 'Si todas destacan, nadie sabe cuál es la importante.',
          preview: slot(
            264,
            articleCard(ARTICLES.garden, 'elevated', {
              photo: 112,
              actions: ['Leer', 'Guardar', 'Enviar', 'Votar'].map((label) => stillButton(label, 'filled', 'xs')).join(''),
            }),
          ),
        },
        {
          kind: 'do',
          title: 'Iguala las que van juntas',
          caption: 'Mismo tipo, misma altura y poca separación: se leen como un grupo.',
          preview: `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; inline-size: 316px; max-inline-size: 100%">${miniCard(ARTICLES.lake, 108)}${miniCard(ARTICLES.coffee, 108)}</div>`,
        },
        {
          kind: 'dont',
          title: 'No encierres cada fila',
          caption: 'Para una lista sencilla bastan el espacio y un divisor.',
          preview: `<div class="mn-stack" style="inline-size: 300px; max-inline-size: 100%; gap: 8px; text-align: start">
            ${[ARTICLES.lake, ARTICLES.coffee, ARTICLES.clay]
              .map(
                (a) =>
                  `<div class="mn-card" data-mn-variant="outlined" style="flex-direction: row; align-items: center; justify-content: space-between; padding: 12px 16px"><span class="mn-title-small mn-emphasized">${a.title}</span><span class="mn-body-small mn-text-muted">${a.meta}</span></div>`,
              )
              .join('')}
          </div>`,
        },
        {
          kind: 'do',
          title: 'Protege el texto sobre la foto',
          caption: 'Un degradado oscuro lo mantiene legible con cualquier imagen.',
          preview: photoTitle(true),
        },
        {
          kind: 'dont',
          title: 'No escribas en una zona clara',
          caption: 'El texto se pierde y la foto deja de contar nada.',
          preview: photoTitle(false),
        },
      ],
    },
    develop: {
      intro: 'Es solo HTML y CSS. Para que se toque entera, lleva dentro un botón o un enlace que la cubre.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<article class="mn-card" data-mn-variant="outlined">
  <img class="mn-card-media" src="clay.webp" alt="Jarrones de barro" />
  <div class="mn-card-body">
    <h3 class="mn-title-medium">Formas de barro</h3>
    <p class="mn-body-medium">Tres talleres que siguen trabajando a mano.</p>
  </div>
  <div class="mn-card-actions" data-mn-end>
    <button class="mn-button" data-mn-variant="text">Guardar</button>
    <button class="mn-button">Leer</button>
  </div>
</article>`,
        },
      ],
      examples: [
        {
          title: 'Que se toque entera',
          description: 'El enlace la cubre, y sus otros botones siguen funcionando. Si no tiene más, la tarjeta puede ser el enlace: `<a class="mn-card">`.',
          lang: 'HTML',
          code: `<article class="mn-card">
  <a class="mn-card-action" href="/clay" aria-label="Formas de barro"></a>
  <img class="mn-card-media" src="clay.webp" alt="" />
  <div class="mn-card-body">
    <h3 class="mn-title-medium">Formas de barro</h3>
    <p class="mn-body-medium">Tres talleres que siguen trabajando a mano.</p>
  </div>
</article>`,
        },
        {
          title: 'Que se pueda elegir',
          description: 'Con `aria-pressed`, la elegida lleva un borde y una marca. La página lo cambia al pulsar.',
          lang: 'HTML',
          code: `<article class="mn-card" data-mn-variant="outlined">
  <button class="mn-card-action" aria-label="Talleres" aria-pressed="false"></button>
  <h3 class="mn-title-medium">Talleres</h3>
</article>

<script type="module">
  const action = document.querySelector('.mn-card-action');

  action.addEventListener('click', () => {
    const chosen = action.getAttribute('aria-pressed') === 'true';
    action.setAttribute('aria-pressed', String(!chosen));
  });
</script>`,
        },
        {
          title: 'En React',
          description: 'Lo que no es de la tarjeta, como `onClick`, va en `CardAction`. Con `as`, la tarjeta puede ser el enlace de un router.',
          lang: 'TSX',
          code: `import { Card, CardAction, CardBody, CardMedia } from '@moni-labs/ui-react';

interface Props {
  name: string;
  photo: string;
  chosen: boolean;
  onToggle: () => void;
}

export function TopicCard({ name, photo, chosen, onToggle }: Props) {
  return (
    <Card variant="outlined">
      <CardAction label={name} pressed={chosen} onClick={onToggle} />
      <CardMedia src={photo} alt="" />
      <CardBody>
        <h3 className="mn-title-small">{name}</h3>
      </CardBody>
    </Card>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Las mismas piezas, con los mismos nombres.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Card, CardAction, CardBody, CardMedia } from '@moni-labs/ui-vue';

defineProps<{ name: string; photo: string }>();
const chosen = defineModel<boolean>({ default: false });
</script>

<template>
  <Card variant="outlined">
    <CardAction :label="name" :pressed="chosen" @click="chosen = !chosen" />
    <CardMedia :src="photo" alt="" />
    <CardBody>
      <h3 class="mn-title-small">{{ name }}</h3>
    </CardBody>
  </Card>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-card', type: 'clase', description: 'La tarjeta. Si solo lleva texto, no necesita nada más.' },
        { name: 'data-mn-variant', type: '"elevated" | "filled" | "outlined"', defaultVal: '"elevated"', description: 'En `.mn-card`. Con sombra, con color o con borde.' },
        { name: 'data-mn-orientation', type: '"vertical" | "horizontal"', defaultVal: '"vertical"', description: 'En `.mn-card`. Con `"horizontal"`, la foto va al lado del texto.' },
        { name: '.mn-card-media', type: 'clase', description: 'La foto, de borde a borde. Puede ser la imagen, o lo que la contiene.' },
        { name: '.mn-card-body', type: 'clase', description: 'El texto, cuando hay foto o botones.' },
        { name: '.mn-card-actions', type: 'clase', description: 'Los botones.' },
        { name: 'data-mn-end', type: 'booleano', description: 'En `.mn-card-actions`. Los pone al final de la fila.' },
        { name: '.mn-card-action', type: 'clase', description: 'Un botón o un enlace vacío que cubre la tarjeta. Necesita un `aria-label`.' },
        { name: 'aria-pressed', type: '"true" | "false"', description: 'En `.mn-card-action`. La tarjeta se puede elegir, y dice si lo está.' },
        { name: 'disabled / aria-disabled', type: 'booleano / "true"', description: 'En `.mn-card-action`. Apaga la tarjeta entera.' },
        { name: 'data-mn-dragging', type: 'booleano', description: 'En `.mn-card`. El aspecto que tiene mientras se arrastra.' },
        { name: 'data-mn-interactive', type: 'booleano', description: 'En `.mn-card`. Responde al cursor aunque no sea un enlace ni lleve nada que la cubra.' },
      ],
      notes: [
        'La onda que sale del dedo la pone `enhanceAll()`. Sin JavaScript, la tarjeta también cambia de color y de esquinas al pulsarla.',
        'Los títulos y los párrafos de una tarjeta no necesitan que les quites el margen.',
        'Si importas el CSS por componentes: containment.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de una tarjeta',
        caption: 'Solo hace falta el contenedor. Lo demás se pone si ayuda a decidir.',
        markup: `<svg viewBox="-4 -10 680 363" role="img" aria-label="Partes de una tarjeta: contenedor, foto, título, subtítulo, texto y acciones">
          <defs>
            <filter id="card-anat-shadow" x="-12%" y="-10%" width="124%" height="128%">
              <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#000000" flood-opacity="0.12"/>
            </filter>
          </defs>
          <rect x="194" y="26" width="292" height="286" rx="12" fill="var(--mn-color-surface-container-low)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" filter="url(#card-anat-shadow)"/>
          <path d="M194 38 a12 12 0 0 1 12 -12 h268 a12 12 0 0 1 12 12 v92 h-292 Z" fill="var(--mn-color-primary-container)"/>
          <rect x="194" y="130" width="16" height="182" fill="var(--mn-color-tertiary-container)" opacity="0.45"/>
          <rect x="470" y="130" width="16" height="182" fill="var(--mn-color-tertiary-container)" opacity="0.45"/>
          <circle cx="206" cy="38" r="12" fill="none" stroke="var(--mn-color-primary)" stroke-dasharray="3 2" stroke-width="1.2"/>
          <text x="206" y="16" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="10.5" font-weight="600">12px</text>
          <text x="340" y="84" text-anchor="middle" fill="var(--mn-color-on-primary-container)" font-family="var(--mn-font-plain)" font-size="14" font-weight="600">Foto 16:9</text>
          <text x="210" y="162" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="20" font-weight="600">Titular</text>
          <text x="210" y="186" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="13.5" font-weight="500">Subtítulo</text>
          <text x="210" y="212" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12">Explica el tema del titular y</text>
          <text x="210" y="229" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="12">el subtítulo en pocas líneas.</text>
          <rect x="330" y="262" width="66" height="32" rx="16" fill="transparent" stroke="var(--mn-color-outline)"/>
          <text x="363" y="282" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-plain)" font-size="11.5" font-weight="600">Acción</text>
          <rect x="404" y="262" width="66" height="32" rx="16" fill="var(--mn-color-primary)"/>
          <text x="437" y="282" text-anchor="middle" fill="var(--mn-color-on-primary)" font-family="var(--mn-font-plain)" font-size="11.5" font-weight="600">Acción</text>
          <text x="202" y="334" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5">16</text>
          <text x="478" y="334" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5">16</text>
          <line x1="194" y1="318" x2="210" y2="318" stroke="var(--mn-color-on-surface-variant)" stroke-width="1"/>
          <line x1="470" y1="318" x2="486" y2="318" stroke="var(--mn-color-on-surface-variant)" stroke-width="1"/>
          <line x1="138" y1="274" x2="194" y2="274" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgAnchorDot(194, 274)}
          ${svgCallout(126, 274, 1)}
          <line x1="486" y1="80" x2="534" y2="80" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgAnchorDot(486, 80)}
          ${svgCallout(546, 80, 2)}
          <line x1="138" y1="156" x2="205" y2="156" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgAnchorDot(205, 156)}
          ${svgCallout(126, 156, 3)}
          <line x1="138" y1="182" x2="205" y2="182" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgAnchorDot(205, 182)}
          ${svgCallout(126, 182, 4)}
          <line x1="138" y1="216" x2="205" y2="216" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgAnchorDot(205, 216)}
          ${svgCallout(126, 216, 5)}
          <line x1="470" y1="278" x2="534" y2="278" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgAnchorDot(470, 278)}
          ${svgCallout(546, 278, 6)}
        </svg>`,
        parts: [
          { num: 1, label: 'Contenedor', detail: '· esquinas de 12px' },
          { num: 2, label: 'Foto', detail: '· de borde a borde' },
          { num: 3, label: 'Titular', detail: '· una sola idea' },
          { num: 4, label: 'Subtítulo', detail: '· una línea' },
          { num: 5, label: 'Texto de apoyo', detail: '· una frase o dos' },
          { num: 6, label: 'Acciones', detail: '· una o dos' },
        ],
      },
      measurements: [
        { property: 'Margen', tokenOrAttr: '--mn-space-4', value: '16px', note: 'Alrededor del texto, y entre la foto y el titular' },
        { property: 'Entre los textos', tokenOrAttr: '--mn-space-2', value: '8px', note: 'Lo mismo entre los botones. Sin `.mn-card-body`, 12px' },
        { property: 'Foto', tokenOrAttr: '.mn-card-media', value: '16 / 9', note: 'Se recorta para llenar el hueco' },
        { property: 'Foto al lado del texto', tokenOrAttr: 'data-mn-orientation', value: '38%', note: 'Como mínimo, 120px. Tan alta como el texto' },
        { property: 'Entre tarjetas', tokenOrAttr: 'gap', value: '8px', note: 'Como mucho, según Material. Lo pone la página' },
        { property: 'Marca de la elegida', tokenOrAttr: 'aria-pressed', value: '28px', note: 'A 8px de la esquina. El borde es de 2px' },
      ],
      tokens: [
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-md', value: '12px', note: 'Al pulsarla, 8px' },
        { property: 'Elevated', tokenOrAttr: '--mn-color-surface-container-low / --mn-color-on-surface', value: 'fondo / texto' },
        { property: 'Filled', tokenOrAttr: '--mn-color-surface-container-highest / --mn-color-on-surface', value: 'fondo / texto' },
        { property: 'Outlined', tokenOrAttr: '--mn-color-surface / --mn-color-outline-variant', value: 'fondo / borde' },
        { property: 'Sombra', tokenOrAttr: '--mn-elevation-1', value: 'sombra', note: 'Solo en Elevated. Con el cursor encima, un nivel más en las tres' },
        { property: 'Elegida', tokenOrAttr: '--mn-color-primary', value: 'color', note: 'El borde y la marca' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Del color del texto, por encima de todo, también de la foto' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un anillo alrededor de la tarjeta' },
        { property: 'Mientras se arrastra', tokenOrAttr: 'data-mn-dragging', value: '16%', note: 'Con la sombra más alta' },
        { property: 'Deshabilitada', tokenOrAttr: ':disabled', value: '38%', note: 'La tarjeta entera' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'En las tres. La elegida usa el color de resaltado del sistema' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Va a la tarjeta, si se toca entera, y a cada uno de sus botones y enlaces.' },
        { keys: 'Enter / Espacio', action: 'Pulsa la tarjeta o el botón que tiene el foco. Un enlace, solo con Enter.' },
      ],
      focus: [
        'Una tarjeta que solo reúne cosas no recibe el foco: lo reciben sus botones.',
        'Si se toca entera, un anillo de 3px la rodea.',
      ],
      aria: [
        { part: 'Tarjeta', role: 'article', attributes: '<article>', state: 'Con un título dentro' },
        { part: 'Lo que la cubre', role: 'button o link', attributes: 'aria-label', state: 'aria-pressed, si se puede elegir' },
        { part: 'Foto', role: 'img', attributes: 'alt', state: 'alt="", si solo adorna' },
      ],
      touchAndContrast: [
        'Cuando se toca entera, toda la tarjeta responde.',
        'La elegida se distingue por el borde y por la marca, y no solo por el color.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, las esquinas, la sombra y la onda cambian sin movimiento.',
      verified: [
        'Pulsarla entera, elegirla, apagarla y usar otro botón dentro, en Chrome, Firefox y Safari (scripts/browser-checks/controls.ts).',
        'Los nombres y el contraste de los tres tipos, también con colores forzados (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Escribe lo que la cubre antes que sus otros botones: el tabulador sigue ese orden.',
        'No pongas un botón ni un enlace dentro de un `<a class="mn-card">`.',
        'Si se puede arrastrar, ofrece lo mismo en un menú.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'card-elevated',
    workbenchStory: 'card',
    mount: (container) => {
      const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
      const t = (es: string, en: string) => (isEn ? en : es);
      const isOn = (el: Element | null) => el?.getAttribute('aria-pressed') === 'true';
      const all = <T extends HTMLElement = HTMLElement>(selector: string) => Array.from(container.querySelectorAll<T>(selector));

      const players = all<HTMLButtonElement>('[data-card-play]');
      let playing = false;
      const togglePlay = () => {
        playing = !playing;
        for (const btn of players) {
          btn.innerHTML = playing
            ? `${icon(ICONS.pause, 20)}<span>${t('Pausar', 'Pause')}</span>`
            : `${icon(ICONS.play, 20)}<span>${t('Escuchar', 'Listen')}</span>`;
        }
      };

      const items = all('[data-card-item]');
      const filter = container.querySelector<HTMLElement>('[data-card-filter]');
      const none = container.querySelector<HTMLElement>('[data-card-none]');
      let onlyFavs = false;
      const syncList = () => {
        for (const item of items) item.hidden = onlyFavs && !isOn(item.querySelector('[data-card-fav]'));
        if (none) none.hidden = items.some((item) => !item.hidden);
      };

      const count = container.querySelector<HTMLElement>('[data-card-count]');
      const toggleTopic = (action: HTMLElement) => {
        action.setAttribute('aria-pressed', String(!isOn(action)));
        const n = all('[data-card-topic] > [aria-pressed="true"]').length;
        if (count) count.textContent = n === 0 ? t('Ninguno elegido', 'None selected') : n === 1 ? t('1 elegido', '1 selected') : t(`${n} elegidos`, `${n} selected`);
      };

      const onClick = (e: Event) => {
        const target = e.target as Element;
        const hit = (selector: string) => target.closest<HTMLElement>(selector);
        const save = hit('[data-card-save]');
        const read = hit('[data-card-read]');
        const fav = hit('[data-card-fav]');
        const topic = hit('.mn-card-action');
        if (save) {
          const saved = save.dataset.cardSave !== 'saved';
          save.dataset.cardSave = saved ? 'saved' : '';
          save.textContent = saved ? t('Guardado', 'Saved') : t('Guardar', 'Save');
        } else if (read) {
          showSnackbar(t(`Abriendo «${read.dataset.cardRead}»`, `Opening “${read.dataset.cardRead}”`), { durationMs: 1800 });
        } else if (hit('[data-card-play]')) {
          togglePlay();
        } else if (fav) {
          fav.setAttribute('aria-pressed', String(!isOn(fav)));
          syncList();
        } else if (topic) {
          toggleTopic(topic);
        }
      };
      container.addEventListener('click', onClick);
      const onFilter = (e: Event) => {
        onlyFavs = (e as CustomEvent<ChipSetDetail>).detail.values.includes('favorites');
        syncList();
      };
      filter?.addEventListener('change', onFilter);

      const typeGroup = container.querySelector('[data-card-type]')?.closest('.mn-button-group');
      const onType = (e: Event) => {
        const type = (e as CustomEvent<{ button?: HTMLElement }>).detail?.button?.getAttribute('data-card-type');
        if (type) for (const card of all('[data-card-states] .mn-card')) card.setAttribute('data-mn-variant', type);
      };
      typeGroup?.addEventListener('change', onType);

      return () => {
        container.removeEventListener('click', onClick);
        filter?.removeEventListener('change', onFilter);
        typeGroup?.removeEventListener('change', onType);
      };
    },
  },

  /* ========================================================================
   * CAROUSEL
   * ====================================================================== */
  {
    slug: 'carousel',
    title: 'Carrusel',
    category: 'Contención',
    icon: ICONS.grid,
    summary: 'Imágenes en fila que cambian de tamaño al deslizarlas.',
    keywords: ['carousel', 'carrusel', 'multi-browse', 'hero', 'center hero', 'uncontained', 'fullscreen', 'multi-aspect', 'scroll-snap', 'mn-carousel'],
    elements: ['mn-carousel'],
    cssModule: 'carousel.min.css',
    cardPreview: `
      <div style="display: flex; gap: 8px; inline-size: min(232px, 100%); block-size: 98px" aria-hidden="true">
        ${staticStripItem(CAROUSEL_SLIDES[0]!, { flex: '2.5 1 0', caption: false, radius: 24 })}
        ${staticStripItem(CAROUSEL_SLIDES[1]!, { flex: '1.25 1 0', caption: false, radius: 24 })}
        ${staticStripItem(CAROUSEL_SLIDES[2]!, { flex: '0.55 1 0', caption: false, radius: 24 })}
      </div>
    `,
    heroPreview: '',
    overview: {
      introLead:
        'Los carruseles enseñan una serie de fotos o tarjetas que se recorre de lado.',
      introFigure: {
        preview: `
          <div style="display: flex; gap: 8px; block-size: 190px; inline-size: 100%; max-inline-size: 326px" aria-hidden="true">
            ${staticStripItem(CAROUSEL_SLIDES[0]!, { flex: '2.6 1 0' })}
            ${staticStripItem(CAROUSEL_SLIDES[1]!, { flex: '1.2 1 0', caption: false })}
            ${staticStripItem(CAROUSEL_SLIDES[2]!, { flex: '0.55 1 0', caption: false })}
          </div>
        `,
        caption: 'La foto grande cuenta algo; las que asoman invitan a seguir.',
      },
      highlights: [
        'Las fotos cambian de ancho al moverse: grande, mediana y pequeña.',
        'Se arrastra con el dedo, y también responde a la rueda, al teclado y a los botones.',
        'Al llegar al final puede volver a empezar.',
      ],
      examples: [
        {
          id: 'cmp-car-modes',
          title: 'Distribución',
          description: 'Arrastra las fotos, o usa los botones. Cambia de distribución para ver cómo se reparten.',
          preview: `
            <div class="mn-stack" style="inline-size: 100%; gap: 16px">
              <div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap; gap: 16px">
                <span class="mn-stack" style="gap: 2px; min-inline-size: 0">
                  <span class="mn-title-large mn-emphasized">Cerca de ti</span>
                  <span id="cmp-car-note" class="mn-body-medium mn-text-muted" aria-live="polite">Varias fotos a la vez, para comparar y elegir.</span>
                </span>
                <button type="button" class="mn-button" data-mn-variant="text" id="cmp-car-show-all" aria-expanded="false" aria-controls="cmp-car-all-grid" style="flex-shrink: 0">Ver todo</button>
              </div>
              <div id="cmp-car-main-wrap" style="inline-size: 100%; margin-inline: auto">
                <div id="cmp-car-main" class="mn-carousel" data-mn-variant="multi-browse" aria-label="Cerca de ti" style="block-size: calc(clamp(220px, 28vw, 280px) + 48px)">
                  <div class="mn-carousel-track">${CAROUSEL_SLIDES.map((slide) => slideItem(slide, { open: true })).join('')}</div>
                  ${CAROUSEL_BUTTONS}
                </div>
              </div>
              <div id="cmp-car-all-grid" hidden>
                <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(156px, 1fr)); gap: 8px">
                  ${CAROUSEL_SLIDES.map(
                    (slide, idx) => `
                      <button type="button" data-car-grid-pick="${idx}" class="mn-carousel-item" style="block-size: 128px; inline-size: 100%; border-radius: 20px; cursor: pointer; background: ${slide.bg}">
                        ${mediaImg(slide.photo, '', { style: 'position: absolute; inset: 0' })}
                        <span class="mn-carousel-caption" style="padding: 40px 14px 12px"><span class="mn-title-small mn-emphasized" style="display: block">${slide.title}</span></span>
                      </button>`,
                  ).join('')}
                </div>
              </div>
            </div>
          `,
          controls: `<div style="display: flex; align-items: center; gap: 8px; max-inline-size: 100%; overflow: auto hidden; scrollbar-width: none">${optionGroup('Distribución', 'data-car-layout', CAROUSEL_LAYOUTS.map(([value, label]) => [value, label] as const))}<button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="xs" id="cmp-car-infinite-toggle" aria-pressed="false" style="flex-shrink: 0">Infinito</button></div>`,
          code: `<!-- multi-browse, hero, hero-centered, uncontained o fullscreen -->
<div class="mn-carousel" data-mn-variant="hero" aria-label="Cerca de ti">
  <div class="mn-carousel-track">
    <a class="mn-carousel-item" href="/places/cove">
      <img class="mn-carousel-media" src="cove.webp" alt="" />
      <div class="mn-carousel-caption">
        <div class="mn-title-medium">Cala del faro</div>
        <div class="mn-body-small">Costa · a 20 minutos</div>
      </div>
    </a>
    <!-- Los demás lugares -->
  </div>
  <button class="mn-button mn-icon-button mn-carousel-prev"
          data-mn-variant="tonal" aria-label="Anterior">
    <svg>...</svg>
  </button>
  <button class="mn-button mn-icon-button mn-carousel-next"
          data-mn-variant="tonal" aria-label="Siguiente">
    <svg>...</svg>
  </button>
</div>`,
          centered: false,
        },
        {
          id: 'cmp-car-multi-aspect',
          title: 'Proporciones',
          description: 'Fotos de distinto formato en la misma fila, cada una entera y a la misma altura.',
          preview: `
            <div class="mn-carousel" data-mn-variant="uncontained-multi-aspect" aria-label="Fotos de distinto formato" style="block-size: 304px">
              <div class="mn-carousel-track">${MULTI_ASPECT_ITEMS.map(({ slide, ratio }) => slideItem(CAROUSEL_SLIDES[slide]!, { ratio })).join('')}</div>
              ${CAROUSEL_BUTTONS}
            </div>
          `,
          code: `<div class="mn-carousel" data-mn-variant="uncontained-multi-aspect" aria-label="Álbum">
  <div class="mn-carousel-track">
    <!-- 16:9, 3:4, 1:1 o 9:16 -->
    <div class="mn-carousel-item" data-mn-aspect="16:9">
      <img class="mn-carousel-media" src="cove.webp" alt="Cala al atardecer" />
    </div>
    <div class="mn-carousel-item" data-mn-aspect="3:4">
      <img class="mn-carousel-media" src="trail.webp" alt="Sendero entre robles" />
    </div>
  </div>
</div>`,
          centered: false,
        },
        {
          id: 'cmp-car-wc',
          title: 'Sin fin',
          description: 'Con `infinite`, la fila sigue sin tope en ambos sentidos y las fotos vuelven a aparecer sin rebobinar.',
          preview: `
            <div class="mn-stack" style="inline-size: 720px; max-inline-size: 100%; margin-inline: auto; gap: 16px; align-items: stretch">
              <mn-carousel id="cmp-car-wc-el" variant="hero-centered" item-width="420" index="1" infinite aria-label="Paseo por los lugares" style="block-size: 248px">
                <div class="mn-carousel-track">${CAROUSEL_SLIDES.slice(0, 6).map((slide) => slideItem(slide)).join('')}</div>
              </mn-carousel>
              <div class="mn-row mn-gap-2" style="justify-content: center; align-items: center">
                ${iconBtn('Anterior', ICONS.arrowBack, { variant: 'tonal', attrs: 'data-car-wc-step="-1"' })}
                ${iconBtn('Reproducir', ICONS.play, { variant: 'filled', size: 'm', attrs: 'data-car-wc-play' })}
                ${iconBtn('Siguiente', ICONS.arrowForward, { variant: 'tonal', attrs: 'data-car-wc-step="1"' })}
              </div>
            </div>
          `,
          code: `<mn-carousel variant="hero-centered" item-width="420" infinite aria-label="Paseo">
  <div class="mn-carousel-track">...</div>
</mn-carousel>
<button class="mn-button mn-icon-button" aria-label="Reproducir">
  <svg>...</svg>
</button>

<script type="module">
  const tour = document.querySelector('mn-carousel');
  const play = document.querySelector('.mn-icon-button');

  play.addEventListener('click', () => {
    const start = tour.autoplayMs === null;
    tour.autoplayMs = start ? 3000 : null;
    play.setAttribute('aria-label', start ? 'Pausar' : 'Reproducir');
  });
</script>`,
          centered: false,
        },
        {
          id: 'cmp-car-states',
          title: 'Estados',
          description: 'Cada foto puede ser un enlace: responde al cursor, al foco y a la pulsación.',
          preview: `
            ${markedRow(
              CAROUSEL_STATES.map(([style, layer], i) =>
                marked(
                  i + 1,
                  `<a class="mn-carousel-item" aria-hidden="true" style="inline-size: 130px; block-size: 164px; pointer-events: none; background: ${CAROUSEL_SLIDES[4]!.bg}; ${style}">
                    ${mediaImg(CAROUSEL_SLIDES[4]!.photo, '', { style: 'position: absolute; inset: 0' })}
                    <span style="position: absolute; inset: 0; border-radius: inherit; ${layer}"></span>
                  </a>`,
                ),
              ),
              '28px 22px',
            )}
          `,
          legend: [
            { num: 1, label: 'En reposo', detail: '· lista para tocarse' },
            { num: 2, label: 'Con el cursor', detail: '· un velo suave y una sombra' },
            { num: 3, label: 'Con el foco', detail: '· un anillo por dentro' },
            { num: 4, label: 'Al pulsar', detail: '· las esquinas se cierran' },
            { num: 5, label: 'Deshabilitada', detail: '· se atenúa y no responde' },
          ],
          code: `<div class="mn-carousel" aria-label="Cerca de ti">
  <div class="mn-carousel-track">
    <a class="mn-carousel-item" href="/places/lake">
      <img class="mn-carousel-media" src="lake.webp" alt="Lago de los pinos" />
    </a>
    <button class="mn-carousel-item" disabled>
      <img class="mn-carousel-media" src="dunes.webp" alt="Dunas del oeste" />
    </button>
  </div>
</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Una foto que se entienda',
          caption: 'La grande tiene que reconocerse sin esfuerzo, con su título completo.',
          preview: `<div style="display: flex; gap: 8px; inline-size: 324px; max-inline-size: 100%; block-size: 168px" aria-hidden="true">
            ${staticStripItem(CAROUSEL_SLIDES[4]!, { flex: '2.6 1 0' })}
            ${staticStripItem(CAROUSEL_SLIDES[7]!, { flex: '1.1 1 0', caption: false })}
            ${staticStripItem(CAROUSEL_SLIDES[2]!, { flex: '0.5 1 0', caption: false })}
          </div>`,
        },
        {
          kind: 'dont',
          title: 'No las hagas diminutas',
          caption: 'Si la foto no se reconoce, nadie querrá abrirla.',
          preview: `<div style="display: flex; gap: 6px; inline-size: 324px; max-inline-size: 100%; block-size: 168px" aria-hidden="true">
            ${[...CAROUSEL_SLIDES, ...CAROUSEL_SLIDES.slice(0, 5)].map((slide) => staticStripItem(slide, { flex: '1 1 0', caption: false, radius: 10 })).join('')}
          </div>`,
        },
        {
          kind: 'do',
          title: 'Botones debajo',
          caption: 'No todo el mundo puede arrastrar. Las flechas y «Ver todo» llevan al mismo sitio.',
          preview: `<div class="mn-stack" style="inline-size: 324px; max-inline-size: 100%; gap: 12px" aria-hidden="true">
            <div style="display: flex; gap: 8px; block-size: 128px">
              ${staticStripItem(CAROUSEL_SLIDES[3]!, { flex: '2.6 1 0' })}
              ${staticStripItem(CAROUSEL_SLIDES[4]!, { flex: '1.1 1 0', caption: false })}
            </div>
            <div class="mn-row mn-gap-2" style="justify-content: flex-end; align-items: center">
              <span class="mn-button" data-mn-variant="text">Ver todo</span>
              <span class="mn-button mn-icon-button" data-mn-variant="tonal">${icon(ICONS.arrowBack, 24)}</span>
              <span class="mn-button mn-icon-button" data-mn-variant="tonal">${icon(ICONS.arrowForward, 24)}</span>
            </div>
          </div>`,
        },
        {
          kind: 'dont',
          title: 'Ni encima ni a los lados',
          caption: 'Tapan la foto, y es fácil pulsar una cosa por otra.',
          preview: `<div style="position: relative; display: flex; gap: 8px; inline-size: 324px; max-inline-size: 100%; block-size: 168px" aria-hidden="true">
            ${staticStripItem(CAROUSEL_SLIDES[3]!, { flex: '2.6 1 0', caption: false })}
            ${staticStripItem(CAROUSEL_SLIDES[4]!, { flex: '1.1 1 0', caption: false })}
            <span class="mn-button mn-icon-button" data-mn-variant="tonal" style="position: absolute; inset-block-start: 64px; inset-inline-start: 8px">${icon(ICONS.arrowBack, 24)}</span>
            <span class="mn-button mn-icon-button" data-mn-variant="tonal" style="position: absolute; inset-block-start: 64px; inset-inline-end: 8px">${icon(ICONS.arrowForward, 24)}</span>
          </div>`,
        },
        {
          kind: 'do',
          title: 'Dos líneas como mucho',
          caption: 'Un nombre y un dato. Lo demás, en la página del lugar.',
          preview: `<div style="display: flex; gap: 8px; inline-size: 324px; max-inline-size: 100%; block-size: 196px" aria-hidden="true">
            ${staticStripItem(CAROUSEL_SLIDES[5]!, { flex: '2.6 1 0' })}
            ${staticStripItem(CAROUSEL_SLIDES[1]!, { flex: '1.1 1 0', caption: false })}
          </div>`,
        },
        {
          kind: 'dont',
          title: 'No las dejes a medias',
          caption: 'A pantalla completa, cada foto tiene que encajar entera.',
          preview: `<div class="doc-mini-app" aria-hidden="true" style="max-inline-size: 158px; block-size: 212px; border-radius: 24px; background: var(--doc-demo-card)">
            <div class="mn-stack" style="gap: 10px; block-size: 100%">
              <div style="flex: 1 1 0; position: relative; overflow: hidden; border-radius: 0 0 20px 20px">${mediaImg(CAROUSEL_SLIDES[4]!.photo, '', { style: 'position: absolute; inset-inline: 0; inset-block-end: 0; block-size: 200px' })}</div>
              <div style="flex: 1 1 0; position: relative; overflow: hidden; border-radius: 20px 20px 0 0">${mediaImg(CAROUSEL_SLIDES[6]!.photo, '', { style: 'position: absolute; inset-inline: 0; inset-block-start: 0; block-size: 200px' })}</div>
            </div>
          </div>`,
        },
      ],
    },
    develop: {
      intro: 'Con las clases ya es una fila que se desliza. `<mn-carousel>` o `enhanceAll()` añaden el cambio de tamaño, el impulso al soltarla y el teclado.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-carousel variant="hero" aria-label="Cerca de ti">
  <div class="mn-carousel-track">
    <a class="mn-carousel-item" href="/places/cove">
      <img class="mn-carousel-media" src="cove.webp" alt="" />
      <div class="mn-carousel-caption">
        <div class="mn-title-medium">Cala del faro</div>
        <div class="mn-body-small">Costa · a 20 minutos</div>
      </div>
    </a>
    <!-- Los demás lugares -->
  </div>
</mn-carousel>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<div class="mn-carousel" data-mn-variant="hero" aria-label="Cerca de ti">
  <div class="mn-carousel-track">
    <a class="mn-carousel-item" href="/places/cove">
      <img class="mn-carousel-media" src="cove.webp" alt="" />
      <div class="mn-carousel-caption">
        <div class="mn-title-medium">Cala del faro</div>
        <div class="mn-body-small">Costa · a 20 minutos</div>
      </div>
    </a>
    <!-- Los demás lugares -->
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceCarousel } from '@moni-labs/ui';

const row = document.querySelector<HTMLElement>('.mn-carousel')!;

const places = enhanceCarousel(row, {
  variant: 'hero',
  onChange: ({ index }) => console.log(index),
});
places.goTo(3);
places.getIndex(); // 3`,
        },
      ],
      examples: [
        {
          title: 'Con botones',
          description: 'Van debajo de las fotos, y cada uno se apaga cuando ya no hay más en su lado.',
          lang: 'HTML',
          code: `<mn-carousel aria-label="Cerca de ti">
  <div class="mn-carousel-track">...</div>
  <button class="mn-button mn-icon-button mn-carousel-prev" aria-label="Anterior">
    <svg>...</svg>
  </button>
  <button class="mn-button mn-icon-button mn-carousel-next" aria-label="Siguiente">
    <svg>...</svg>
  </button>
</mn-carousel>`,
        },
        {
          title: 'Decir cuál está delante',
          description: '`change` avisa cada vez que llega otra, e `index` empieza en 0.',
          lang: 'HTML',
          code: `<mn-carousel variant="hero" aria-label="Cerca de ti">...</mn-carousel>
<p><span id="place">1</span> de 8</p>

<script type="module">
  const carousel = document.querySelector('mn-carousel');
  const place = document.querySelector('#place');

  carousel.addEventListener('change', () => {
    place.textContent = String(carousel.index + 1);
  });
</script>`,
        },
        {
          title: 'De arriba abajo',
          description: 'Una foto o un vídeo cada vez, a pantalla completa. El dedo pasa al siguiente y nunca queda a medias.',
          lang: 'HTML',
          code: `<mn-carousel variant="fullscreen" orientation="vertical" aria-label="Vídeos"
              style="block-size: 100dvh">
  <div class="mn-carousel-track">...</div>
</mn-carousel>`,
        },
        {
          title: 'Otro alto y otras esquinas',
          description: 'Se cambian con CSS corriente. Con `padding-inline`, la primera foto se alinea con el texto y las demás llegan hasta el borde.',
          lang: 'CSS',
          code: `.places {
  block-size: 320px;
  padding-inline: 16px;
}
.places .mn-carousel-item {
  border-radius: 16px;
}`,
        },
        {
          title: 'En React',
          description: '`controls` pone los botones. Con `href`, la foto es un enlace.',
          lang: 'TSX',
          code: `import { Carousel, CarouselCaption, CarouselItem, CarouselMedia } from '@moni-labs/ui-react';

interface Place {
  id: string;
  name: string;
  photo: string;
}

export function Nearby({ places }: { places: Place[] }) {
  return (
    <Carousel aria-label="Cerca de ti" controls>
      {places.map(({ id, name, photo }) => (
        <CarouselItem key={id} href={'/places/' + id}>
          <CarouselMedia src={photo} alt="" />
          <CarouselCaption className="mn-title-medium">{name}</CarouselCaption>
        </CarouselItem>
      ))}
    </Carousel>
  );
}`,
        },
        {
          title: 'En Vue',
          description: '`v-model` guarda cuál está delante.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Carousel, CarouselCaption, CarouselItem, CarouselMedia } from '@moni-labs/ui-vue';

defineProps<{ places: { id: string; name: string; photo: string }[] }>();
const front = defineModel<number>({ default: 0 });
</script>

<template>
  <Carousel v-model="front" aria-label="Cerca de ti" controls>
    <CarouselItem v-for="place in places" :key="place.id" :href="'/places/' + place.id">
      <CarouselMedia :src="place.photo" alt="" />
      <CarouselCaption class="mn-title-medium">{{ place.name }}</CarouselCaption>
    </CarouselItem>
  </Carousel>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-carousel', type: 'clase', description: 'El carrusel. Su nombre va en `aria-label`.' },
        { name: 'data-mn-variant', type: '"multi-browse" | "hero" | "hero-centered" | "uncontained" | "uncontained-multi-aspect" | "fullscreen"', defaultVal: '"multi-browse"', description: 'En `.mn-carousel`. Cuántas fotos se ven a la vez y de qué tamaño.' },
        { name: 'data-mn-orientation', type: '"horizontal" | "vertical"', defaultVal: '"horizontal"', description: 'En `.mn-carousel`. Con `"vertical"` va de arriba abajo. Solo a pantalla completa.' },
        { name: 'data-mn-index', type: 'número', defaultVal: '0', description: 'En `.mn-carousel`. La foto que está delante al empezar.' },
        { name: 'data-mn-item-width', type: 'número', defaultVal: '280', description: 'En `.mn-carousel`. El ancho que buscan las fotos grandes, en píxeles.' },
        { name: 'data-mn-gap', type: 'número', defaultVal: '8', description: 'En `.mn-carousel`. Píxeles entre fotos. A pantalla completa, 16.' },
        { name: 'data-mn-loop', type: 'booleano', description: 'En `.mn-carousel`. Después de la última viene la primera.' },
        { name: 'data-mn-infinite', type: 'booleano', description: 'En `.mn-carousel`. Desplazamiento infinito y continuo en ambos sentidos, repitiendo las fotos sin rebobinar.' },
        { name: 'data-mn-autoplay-ms', type: 'número', description: 'En `.mn-carousel`. Avanza solo cada tantos milisegundos, 1200 como mínimo.' },
        { name: 'data-mn-friction', type: 'número', defaultVal: '2.6', description: 'En `.mn-carousel`. Lo pronto que se para al soltarlo: más es antes.' },
        { name: 'data-mn-wheel', type: '"true" | "false"', defaultVal: '"true"', description: 'En `.mn-carousel`. Se mueve con el panel táctil, y con la rueda y Mayús.' },
        { name: '.mn-carousel-track', type: 'clase', description: 'La fila que se desliza, con las fotos dentro.' },
        { name: '.mn-carousel-item', type: 'clase', description: 'Cada foto. Puede ser un enlace o un botón.' },
        { name: 'data-mn-aspect', type: '"16:9" | "9:16" | "1:1" | "3:4"', defaultVal: '"1:1"', description: 'En `.mn-carousel-item`. Su proporción, con `"uncontained-multi-aspect"`.' },
        { name: 'disabled / aria-disabled', type: 'booleano / "true"', description: 'En `.mn-carousel-item`. Se atenúa y no se puede pulsar.' },
        { name: '.mn-carousel-media', type: 'clase', description: 'La imagen, o lo que la contiene. Se recorta para llenar el hueco.' },
        { name: '.mn-carousel-caption', type: 'clase', description: 'El texto sobre la foto. Desaparece cuando la foto se queda pequeña.' },
        { name: '.mn-carousel-prev / .mn-carousel-next', type: 'clase', description: 'Los botones para retroceder y avanzar. Van directamente en `.mn-carousel`.' },
      ],
      jsApi: [
        { name: 'enhanceCarousel(el, options?)', type: 'CarouselHandle', description: 'Opciones: `variant`, `orientation`, `index`, `itemWidth`, `gap`, `loop`, `infinite`, `autoplayMs`, `friction`, `wheel` y `onChange`. Devuelve cómo quitarlo, con `goTo(index)` y `getIndex()`.' },
        { name: 'goTo(index, { instant, silent }?)', type: 'void', description: 'Lleva delante una foto. Con `instant`, de golpe; con `silent`, sin avisar.' },
      ],
      events: [
        { name: 'change', type: 'CustomEvent<CarouselDetail>', description: 'Hay otra foto delante: `{ index }`.' },
      ],
      notes: [
        'Mide 220px de alto, y 268px con los botones. Para cambiarlo, usa `block-size`.',
        'Puedes añadir o quitar fotos en cualquier momento.',
        'Solo responde a los gestos de lado, así que la página baja con normalidad aunque el dedo esté encima.',
        'Si importas el CSS por componentes: carousel.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un carrusel',
        caption: 'Con varias fotos a la vez: la grande manda y la última asoma.',
        markup: `<svg viewBox="0 -10 660 356" role="img" aria-label="Partes de un carrusel: foto grande, mediana y pequeña, separación, texto y botones">
          <rect x="34" y="46" width="592" height="250" rx="22" fill="var(--mn-color-surface-container-low)" stroke="var(--mn-color-outline-variant)" stroke-dasharray="4 4"/>
          <rect x="44" y="56" width="320" height="180" rx="28" fill="var(--mn-color-primary-container)"/>
          <rect x="372" y="56" width="180" height="180" rx="28" fill="var(--mn-color-secondary-container)"/>
          <rect x="560" y="56" width="56" height="180" rx="28" fill="var(--mn-color-tertiary-container)"/>
          <path d="M44 168 H364 V208 A28 28 0 0 1 336 236 H72 A28 28 0 0 1 44 208 Z" fill="var(--mn-color-inverse-surface)" opacity="0.78"/>
          <text x="68" y="198" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-plain)" font-size="13.5" font-weight="600">Título</text>
          <text x="68" y="217" fill="var(--mn-color-inverse-on-surface)" opacity="0.86" font-family="var(--mn-font-plain)" font-size="11">Un dato</text>
          <rect x="364" y="56" width="8" height="180" fill="var(--mn-color-primary)" opacity="0.22"/>
          <rect x="552" y="56" width="8" height="180" fill="var(--mn-color-primary)" opacity="0.22"/>
          <circle cx="548" cy="264" r="20" fill="var(--mn-color-secondary-container)"/>
          <circle cx="596" cy="264" r="20" fill="var(--mn-color-secondary-container)"/>
          <path d="M551.5 258 545.5 264 551.5 270" fill="none" stroke="var(--mn-color-on-secondary-container)" stroke-width="2"/>
          <path d="M592.5 258 598.5 264 592.5 270" fill="none" stroke="var(--mn-color-on-secondary-container)" stroke-width="2"/>
          <line x1="204" y1="30" x2="204" y2="56" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          ${svgAnchorDot(204, 56)}
          ${svgCallout(204, 18, 1)}
          <line x1="462" y1="30" x2="462" y2="56" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          ${svgAnchorDot(462, 56)}
          ${svgCallout(462, 18, 2)}
          <line x1="588" y1="30" x2="588" y2="56" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          ${svgAnchorDot(588, 56)}
          ${svgCallout(588, 18, 3)}
          <line x1="368" y1="236" x2="368" y2="306" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          ${svgAnchorDot(368, 236)}
          ${svgCallout(368, 318, 4)}
          <line x1="204" y1="206" x2="204" y2="306" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          ${svgAnchorDot(204, 206)}
          ${svgCallout(204, 318, 5)}
          <line x1="548" y1="284" x2="548" y2="306" stroke="var(--mn-color-on-surface)" stroke-width="1.2"/>
          ${svgAnchorDot(548, 284)}
          ${svgCallout(548, 318, 6)}
        </svg>`,
        parts: [
          { num: 1, label: 'Foto grande', detail: '· la que se lee' },
          { num: 2, label: 'Foto mediana', detail: '· la que viene después' },
          { num: 3, label: 'Foto pequeña', detail: '· asoma por el borde' },
          { num: 4, label: 'Separación', detail: '· 8px' },
          { num: 5, label: 'Texto', detail: '· una línea o dos' },
          { num: 6, label: 'Botones', detail: '· debajo, al final' },
        ],
      },
      measurements: [
        { property: 'Alto', tokenOrAttr: 'block-size', value: '220px', note: 'Con los botones, 268px' },
        { property: 'Foto grande', tokenOrAttr: 'data-mn-item-width', value: '280px', note: 'Es el ancho que busca: se ajusta para que la fila quede llena' },
        { property: 'Foto pequeña', tokenOrAttr: 'data-mn-variant', value: '40–56px', note: 'En Multi-browse, Hero y Center hero' },
        { property: 'Entre fotos', tokenOrAttr: 'data-mn-gap', value: '8px', note: 'A pantalla completa, 16px' },
        { property: 'A los lados', tokenOrAttr: 'padding-inline', value: '16px', note: 'Según Material. Lo pone la página' },
        { property: 'Margen del texto', tokenOrAttr: '.mn-carousel-caption', value: '16px', note: 'Desde el borde de la foto' },
      ],
      tokens: [
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-xl', value: '28px', note: 'Al pulsar, 16px. A pantalla completa y de arriba abajo, sin redondear' },
        { property: 'Mientras carga la foto', tokenOrAttr: '--mn-color-surface-container-highest', value: 'color' },
        { property: 'Texto', tokenOrAttr: '--mn-color-scrim / --mn-color-on-scrim', value: 'fondo / texto', note: 'El fondo se desvanece hacia arriba' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Solo si es un enlace o un botón. Con el cursor encima, además, una sombra' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Por dentro, para que se vea entero' },
        { property: 'Deshabilitada', tokenOrAttr: ':disabled', value: '38%', note: 'La foto y su texto' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'El texto va sobre un fondo liso' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Entra en la foto de delante, y luego sale del carrusel. Si las fotos llevan enlaces dentro, va de uno a otro.' },
        { keys: '← / →', action: 'Va a la foto de al lado. Si se mueve de arriba abajo, con ↑ y ↓.' },
        { keys: 'Inicio / Fin', action: 'Va a la primera o a la última.' },
        { keys: 'Enter / Espacio', action: 'Pulsa la foto, si es un botón. Un enlace, solo con Enter.' },
      ],
      focus: [
        'El foco va a una foto, no al carrusel, y la trae a la vista.',
        'El anillo lleva dos colores, para que se distinga sobre cualquier foto.',
      ],
      aria: [
        { part: 'Carrusel', role: 'region', attributes: 'aria-label', state: 'Se anuncia como «carrusel»' },
        { part: 'Foto', role: 'group', attributes: 'aria-label', state: 'Su texto y su sitio: «Cala del faro, 1 de 8»' },
        { part: 'Foto que se pulsa', role: 'link o button', attributes: 'aria-description', state: 'Su sitio: «1 de 8»' },
      ],
      touchAndContrast: [
        'Se puede recorrer sin arrastrar: con los botones, con el teclado o con la rueda.',
        'El texto se lee sobre cualquier foto: detrás hay siempre, como poco, un 56% de negro.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, todas las fotos miden lo mismo, la fila cambia de golpe y no avanza sola.',
      verified: [
        'El teclado, el arrastre, los botones y el sitio de cada pieza, en Chrome, Firefox y Safari (scripts/browser-checks/moving.ts).',
        'Los nombres y el contraste, también con colores forzados (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Si la página baja, añade un botón «Ver todo» que abra todas las fotos: así nadie tiene que deslizar de lado.',
        'Si avanza solo, pon un botón para pararlo. También se detiene con el cursor encima o con el foco dentro.',
        'Cuando el texto ya dice lo que se ve, deja el `alt` vacío.',
      ],
    },
    knownIssues: [
      'Con `loop`, al ir de la última a la primera se rebobina la fila entera; usa `infinite` si quieres un bucle continuo en ambos sentidos sin saltos.',
    ],
    captureSpecimen: 'carousel',
    workbenchStory: 'carousel-swipe',
    mount: (container) => {
      const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
      const t = (es: string, en: string) => (isEn ? en : es);
      const find = <T extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<T>(selector);
      const cleanups: Array<() => void> = [];
      const on = (el: EventTarget | null | undefined, type: string, fn: (e: Event) => void) => {
        el?.addEventListener(type, fn);
        cleanups.push(() => el?.removeEventListener(type, fn));
      };
      const hit = (e: Event, attr: string) => (e.target as Element).closest(`[${attr}]`)?.getAttribute(attr);

      // Layouts: the same photos, arranged in five ways
      const wrap = find('#cmp-car-main-wrap');
      const main = find('#cmp-car-main');
      const grid = find('#cmp-car-all-grid');
      const showAll = find('#cmp-car-show-all');
      const note = find('#cmp-car-note');
      const infToggle = find('#cmp-car-infinite-toggle');
      let currentVariant: CarouselVariant = 'multi-browse';
      let isInfinite = false;
      let handle: CarouselHandle | null = null;
      const setGrid = (open: boolean) => {
        if (wrap) wrap.hidden = open;
        if (grid) grid.hidden = !open;
        if (showAll) {
          showAll.setAttribute('aria-expanded', String(open));
          showAll.textContent = open ? t('Volver', 'Back') : t('Ver todo', 'Show all');
        }
        if (!open) handle?.refresh();
      };
      const arrange = (variant: CarouselVariant, infiniteMode = isInfinite) => {
        if (!main || !wrap) return;
        currentVariant = variant;
        isInfinite = infiniteMode;
        handle?.();
        setGrid(false);
        const full = variant === 'fullscreen';
        wrap.style.maxInlineSize = full ? '260px' : '';
        main.setAttribute('data-mn-variant', variant);
        main.toggleAttribute('data-mn-infinite', infiniteMode);
        main.style.blockSize = full ? '428px' : 'calc(clamp(220px, 28vw, 280px) + 48px)';
        const itemWidth = variant === 'hero' ? 680 : variant === 'hero-centered' ? 460 : wrap.clientWidth < 480 ? 186 : 280;
        handle = enhanceCarousel(main, { itemWidth, index: variant === 'hero-centered' ? 1 : 0, infinite: infiniteMode });
        const layout = CAROUSEL_LAYOUTS.find(([value]) => value === variant);
        if (note && layout) note.textContent = t(layout[2], layout[3]);
      };
      arrange('multi-browse');
      cleanups.push(() => handle?.());
      on(find('[data-car-layout]')?.closest('.mn-button-group'), 'change', (e) => {
        const layout = (e as CustomEvent<{ button?: HTMLElement }>).detail?.button?.getAttribute('data-car-layout');
        if (layout) arrange(layout as CarouselVariant);
      });
      on(infToggle, 'click', () => {
        const next = infToggle?.getAttribute('aria-pressed') !== 'true';
        infToggle?.setAttribute('aria-pressed', String(next));
        arrange(currentVariant, next);
      });
      on(main, 'click', (e) => {
        const name = hit(e, 'data-car-open');
        if (name) showSnackbar(t(`Abriendo «${name}»`, `Opening “${name}”`), { durationMs: 1800 });
      });
      on(showAll, 'click', () => setGrid(Boolean(grid?.hidden)));
      on(grid, 'click', (e) => {
        const pick = hit(e, 'data-car-grid-pick');
        if (!pick) return;
        setGrid(false);
        handle?.goTo(Number(pick));
      });

      // Endless: the web component, with buttons of the page
      const tour = find<MoniCarouselElement>('#cmp-car-wc-el');
      const play = find('[data-car-wc-play]');
      on(find('#cmp-car-wc'), 'click', (e) => {
        const by = hit(e, 'data-car-wc-step');
        if (by) tour?.goTo(tour.index + Number(by));
      });
      on(play, 'click', () => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          showSnackbar(t('Tu sistema pide menos movimiento: usa las flechas', 'Your system asks for less motion: use the arrows'), { durationMs: 2600 });
          return;
        }
        const start = tour?.autoplayMs === null;
        if (tour) tour.autoplayMs = start ? 2400 : null;
        if (play) {
          play.setAttribute('aria-label', start ? t('Pausar', 'Pause') : t('Reproducir', 'Play'));
          play.innerHTML = icon(start ? ICONS.pause : ICONS.play, 24);
        }
      });

      return () => {
        for (const c of cleanups) c();
      };
    },
  },
];
