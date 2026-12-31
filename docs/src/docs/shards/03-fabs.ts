/** FAB, extended FAB and FAB menu. */

import { icon, ICONS } from '../../icons.ts';
import { mediaImg, type MediaKey } from '../media.ts';
import { appScreen, figurePhone, glyphRow, heroPhone, marked, markedRow, mediaRow, navDock, px, svgCallout } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

type FabMenuTone = 'primary' | 'secondary' | 'tertiary';

const MENU_TONE_TOKENS: Readonly<Record<FabMenuTone, { bg: string; fg: string }>> = {
  primary: { bg: 'var(--mn-color-primary-container)', fg: 'var(--mn-color-on-primary-container)' },
  secondary: { bg: 'var(--mn-color-secondary-container)', fg: 'var(--mn-color-on-secondary-container)' },
  tertiary: { bg: 'var(--mn-color-tertiary-container)', fg: 'var(--mn-color-on-tertiary-container)' },
};

/**
 * Static open FAB menu specimen built from the real `.mn-fab-menu` / `.mn-fab-menu-item` / `.mn-fab`
 * classes (non-interactive, aria-hidden). Forces `overflow: visible` so `:not(:popover-open)` scroll
 * fallback rules never clip the pills.
 */
function staticOpenMenu(
  items: ReadonlyArray<{ label?: string; icon?: string }>,
  opts: {
    variant?: FabMenuTone;
    tintPills?: boolean;
    compact?: boolean;
    gap?: number;
    offset?: number;
    trigger?: boolean;
    pillStyle?: string;
  } = {},
): string {
  const compact = opts.compact === true;
  const variant = opts.variant ?? 'primary';
  const iconSize = compact ? 15 : 24;
  const gap = opts.gap ?? (compact ? 6 : 4);
  const offset = opts.offset ?? 8;
  const toneStyle =
    opts.tintPills && variant !== 'primary'
      ? `background-color: ${MENU_TONE_TOKENS[variant].bg}; color: ${MENU_TONE_TOKENS[variant].fg}`
      : '';

  const basePillStyle = [
    compact
      ? 'min-block-size: 38px; padding-inline: 14px; gap: 7px; font-size: 0.78rem'
      : '',
    toneStyle,
    'pointer-events: none',
    opts.pillStyle ?? '',
  ]
    .filter(Boolean)
    .join('; ');

  const triggerSize = compact ? 40 : 56;
  const triggerIconSize = compact ? 18 : 24;
  const trigger =
    opts.trigger === false
      ? ''
      : `<span class="mn-fab" data-mn-variant="${variant}" aria-expanded="true" aria-hidden="true" style="--_size: ${triggerSize}px; --_icon: ${triggerIconSize}px; padding-inline: 0; pointer-events: none">${icon(ICONS.add, triggerIconSize)}</span>`;

  return `
    <div style="display: flex; flex-direction: column; align-items: flex-end; gap: ${offset}px" aria-hidden="true">
      <div class="mn-fab-menu" data-mn-open role="presentation" style="translate: 0; padding: 0; gap: ${gap}px; inline-size: max-content; align-items: flex-end; overflow: visible; max-block-size: none; pointer-events: none">
        ${items
          .map((it) => {
            const hasIcon = Boolean(it.icon);
            const hasLabel = Boolean(it.label);
            const iconOnlyPad = hasIcon && !hasLabel ? 'justify-content: center; padding-inline: 16px' : '';
            const style = [basePillStyle, iconOnlyPad].filter(Boolean).join('; ');
            return `<span class="mn-fab-menu-item" aria-hidden="true" style="${style}">${it.icon ? icon(it.icon, iconSize) : ''}${it.label ? `<span>${it.label}</span>` : ''}</span>`;
          })
          .join('')}
      </div>
      ${trigger}
    </div>
  `;
}

interface FabOptions {
  variant?: string;
  size?: 'm' | 'l';
  /** Shows the name beside the icon: an extended FAB. */
  text?: boolean;
  /** Puts the icon after the text. */
  glyphEnd?: boolean;
  /** Still picture, out of the tab order. */
  still?: boolean;
  attrs?: string;
}

/** FAB with its official glyph size (24 / 28 / 36 px); with `text`, an extended one. */
function fab(name: string, path: string, o: FabOptions = {}): string {
  const glyph = path ? icon(path, { s: 24, m: 28, l: 36 }[o.size ?? 's']) : '';
  const attrs = [o.variant ? `data-mn-variant="${o.variant}"` : '', o.size ? `data-mn-size="${o.size}"` : '', o.attrs ?? ''].filter(Boolean).map((x) => ` ${x}`).join('');
  const body = !o.text ? glyph : o.glyphEnd ? `<span>${name}</span>${glyph}` : `${glyph}<span>${name}</span>`;
  if (o.still) return `<span class="mn-fab" aria-hidden="true" style="pointer-events: none"${attrs}>${body}</span>`;
  return `<button type="button" class="mn-fab"${attrs}${o.text ? '' : ` aria-label="${name}"`}>${body}</button>`;
}

/** The six Expressive color styles: three tonal and three solid. */
const FAB_COLORS = ['primary-container', 'secondary-container', 'tertiary-container', 'primary', 'secondary', 'tertiary'] as const;

const photoTile = (photo: MediaKey): string => `<div style="position: relative; overflow: hidden; min-inline-size: 0; min-block-size: 0">${mediaImg(photo, '', { eager: true, style: 'position: absolute; inset: 0' })}</div>`;

/** Travel diary: the app behind the FAB page. */
const DIARY = [
  mediaRow('coastalSunset', 'Cala Blanca', 'Jueves · 12 fotos'),
  mediaRow('mountainDawn', 'Refugio del Norte', 'Miércoles · 8 fotos'),
  mediaRow('desertDunes', 'Dunas del sur', 'Martes · 15 fotos'),
  mediaRow('pineLake', 'Lago de los Pinos', 'Lunes · 9 fotos'),
] as const;

/** Weekend itinerary: the app behind the extended FAB page. */
const SATURDAY = [
  mediaRow('coffeePour', 'Cafetería del norte', '08:30', '', { eager: true }),
  mediaRow('forestTrail', 'Mirador del río', '11:00', '', { eager: true }),
  mediaRow('botanicalStudio', 'Galería botánica', '14:30', '', { eager: true }),
  mediaRow('coastalSunset', 'Cena en la terraza', '20:00', '', { eager: true }),
] as const;
const SUNDAY = [
  mediaRow('artisanBread', 'Horno de leña', '09:00'),
  mediaRow('oceanWaves', 'Paseo por la costa', '11:30'),
  mediaRow('ceramicVases', 'Taller de cerámica', '16:00'),
] as const;

const dayTitle = (day: string, meta: string): string => `<div class="mn-row mn-justify-between" style="align-items: baseline"><span class="mn-title-medium mn-emphasized">${day}</span><span class="mn-body-small mn-text-muted">${meta}</span></div>`;

/** Shared files: the app behind the FAB menu page. */
const FILES = [
  glyphRow(ICONS.folder, 'Proyectos', '14 carpetas'),
  glyphRow(ICONS.folder, 'Facturas', '32 archivos'),
  glyphRow(ICONS.book, 'Guía de marca', 'Editada hoy'),
  glyphRow(ICONS.image, 'Bocetos', '24 láminas'),
] as const;

const filesHeader = `<div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap"><span class="mn-title-medium mn-emphasized">Mi espacio</span><span class="doc-mini-avatar doc-mini-avatar--sm" style="overflow: hidden; flex-shrink: 0">${mediaImg('portraitStudio1', '', { eager: true })}</span></div>`;

export const SHARD_03_COMPONENTS: readonly ComponentDocDef[] = [
  /* ==========================================================================
   * 1. FABS
   * ========================================================================== */
  {
    slug: 'fabs',
    title: 'FABs',
    category: 'Acciones',
    icon: ICONS.fab,
    summary: 'Botón flotante de solo icono para la acción principal de la pantalla.',
    keywords: [
      'fab',
      'floating',
      'floating action button',
      'lowered',
      'medium',
      'large',
      '56px',
      '80px',
      '96px',
      'elevation',
    ],
    cssModule: 'fab-toolbar.min.css',
    cardPreview: `
      <div class="mn-row mn-gap-3 mn-justify-center" style="align-items: center; pointer-events: none" aria-hidden="true">
        <span class="mn-fab" style="padding-inline: 0; min-inline-size: 0; inline-size: 56px; block-size: 56px">${icon(ICONS.edit, 24)}</span>
        <span class="mn-fab" data-mn-size="m" data-mn-variant="primary" style="padding-inline: 0; min-inline-size: 0; inline-size: 80px; block-size: 80px">${icon(ICONS.edit, 28)}</span>
        <span class="mn-fab" data-mn-size="l" data-mn-variant="tertiary-container" style="padding-inline: 0; min-inline-size: 0; inline-size: 96px; block-size: 96px">${icon(ICONS.edit, 36)}</span>
      </div>
    `,
    heroPreview: '',
        overview: {
      introLead:
        'El FAB lleva la acción más importante de la pantalla: crear, redactar o añadir.',
      introFigure: {
        preview: figurePhone(DIARY.slice(0, 3).join(''), { floating: fab('Nueva entrada', ICONS.edit, { still: true }) }),
        caption: 'En este diario de viaje, el FAB crea una entrada nueva.',
      },
      highlights: [
        'Una sola acción por pantalla, siempre visible y al alcance del pulgar.',
        'Tres tamaños: 56, 80 y 96 px. El mediano sirve para casi todo.',
        'Seis estilos de color: tres tonales y tres sólidos.',
        'Solo icono. Si el símbolo admite dudas, usa un FAB extendido.',
      ],
      examples: [
        {
          id: 'cmp-fab-variants',
          title: 'Color',
          description:
            'Tres tonos suaves y tres sólidos. Elige el que destaque sobre tu contenido.',
          preview: markedRow(FAB_COLORS.map((variant, i) => marked(i + 1, fab('Nueva entrada', ICONS.edit, { size: 'm', variant }))), '28px 30px'),
          legend: [
            { num: 1, label: 'Primary container', detail: '· el de partida' },
            { num: 2, label: 'Secondary container', detail: '· más tranquilo' },
            { num: 3, label: 'Tertiary container', detail: '· un acento distinto' },
            { num: 4, label: 'Primary', detail: '· el que más destaca' },
            { num: 5, label: 'Secondary', detail: '· sólido y sobrio' },
            { num: 6, label: 'Tertiary', detail: '· sólido con acento' },
          ],
          code: `<button class="mn-fab" aria-label="Nueva entrada">
  <svg>...</svg>
</button>

<!-- secondary-container, tertiary-container, primary, secondary o tertiary -->
<button class="mn-fab" data-mn-variant="tertiary-container" aria-label="Nueva entrada">
  <svg>...</svg>
</button>`,
        },
        {
          id: 'cmp-fab-sizes',
          title: 'Tamaños',
          description:
            'Tres tamaños: cuanto más espacio y menos competencia, más grande.',
          preview: markedRow(
            [
              marked(1, fab('Nueva entrada, estándar', ICONS.edit), px(56)),
              marked(2, fab('Nueva entrada, mediano', ICONS.edit, { size: 'm' }), px(80)),
              marked(3, fab('Nueva entrada, grande', ICONS.edit, { size: 'l' }), px(96)),
            ],
            '24px 48px',
          ),
          legend: [
            { num: 1, label: 'Estándar', detail: '· en el móvil, junto a otras acciones' },
            { num: 2, label: 'Mediano', detail: '· el recomendado en casi todo' },
            { num: 3, label: 'Grande', detail: '· tabletas y pantallas amplias' },
          ],
          code: `<button class="mn-fab" aria-label="Nueva entrada">
  <svg>...</svg>
</button>

<button class="mn-fab" data-mn-size="m" aria-label="Nueva entrada">
  <svg>...</svg>
</button>

<button class="mn-fab" data-mn-size="l" aria-label="Nueva entrada">
  <svg>...</svg>
</button>`,
        },
        {
          id: 'cmp-fab-states',
          title: 'Estados',
          description:
            'Acerca el puntero al tercero, púlsalo o llega a él con el tabulador.',
          preview: markedRow(
            [
              marked(1, fab('En reposo', ICONS.edit, { size: 'm' })),
              marked(2, fab('Elevación baja', ICONS.edit, { size: 'm', attrs: 'data-mn-lowered' })),
              marked(3, fab('Pruébalo', ICONS.edit, { size: 'm', variant: 'primary', attrs: 'id="cmp-fab-live"' })),
              marked(4, fab('Deshabilitado', ICONS.edit, { size: 'm', attrs: 'disabled' })),
            ],
            '28px 40px',
          ),
          legend: [
            { num: 1, label: 'En reposo', detail: '· flota sobre el contenido' },
            { num: 2, label: 'Elevación baja', detail: '· para fondos ya elevados' },
            { num: 3, label: 'Pruébalo', detail: '· al pulsarlo se afilan las esquinas' },
            { num: 4, label: 'Deshabilitado', detail: '· mejor, que no aparezca' },
          ],
          controls: `
            <div class="mn-row mn-gap-2" style="align-items: center; flex-wrap: wrap">
              <span class="mn-label-medium">El tercero está</span>
              <span id="cmp-fab-state-status" class="doc-pill-tag mn-label-medium" role="status" aria-live="polite">en reposo</span>
            </div>
          `,
          code: `<!-- Elevación baja -->
<button class="mn-fab" data-mn-lowered aria-label="Nueva entrada">
  <svg>...</svg>
</button>

<!-- Deshabilitado -->
<button class="mn-fab" disabled aria-label="Nueva entrada">
  <svg>...</svg>
</button>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Una sola acción',
          caption: 'Reserva el FAB para lo principal y déjalo flotando en la esquina final.',
          preview: appScreen(DIARY.slice(0, 2).join(''), { height: 224, floating: fab('Nueva entrada', ICONS.edit, { still: true }) }),
        },
        {
          kind: 'dont',
          title: 'Varios a la vez',
          caption: 'Si hay tres, ninguno destaca. Reúne las acciones en un FAB menu y deja borrar para otro sitio.',
          preview: appScreen(DIARY.slice(0, 2).join(''), {
            height: 224,
            floating: `<div class="mn-row" style="gap: 10px; flex-wrap: nowrap">${fab('Borrar', ICONS.delete, { still: true, variant: 'tertiary-container' })}${fab('Añadir foto', ICONS.image, { still: true, variant: 'secondary-container' })}${fab('Nueva entrada', ICONS.edit, { still: true })}</div>`,
          }),
        },
        {
          kind: 'do',
          title: 'Iconos que se entienden',
          caption: 'Acciones que suman y un símbolo claro para cada una: añadir, redactar, compartir.',
          preview: `<div class="mn-row" style="gap: 26px; align-items: flex-start; justify-content: center">${(
            [
              ['Añadir', ICONS.add],
              ['Redactar', ICONS.edit],
              ['Compartir', ICONS.share],
            ] as const
          )
            .map(([name, path]) => `<span class="mn-stack" style="align-items: center; gap: 10px">${fab(name, path, { still: true, size: 'm' })}<span class="mn-label-medium mn-text-muted">${name}</span></span>`)
            .join('')}</div>`,
        },
        {
          kind: 'caution',
          title: 'Contenido tapado',
          caption: 'Deja aire al final de la lista; si no, el FAB esconde la última fila.',
          preview: appScreen(
            [
              ['pineLake', 'Lago de los Pinos', '9 fotos'],
              ['coastalSunset', 'Cala Blanca', '12 fotos'],
              ['mountainDawn', 'Refugio del Norte', '8 fotos'],
            ]
              .map(([photo, title, count]) => mediaRow(photo as MediaKey, title!, count!, `<span class="mn-label-small mn-text-muted" style="flex-shrink: 0">Público</span>`))
              .join(''),
            { height: 188, floating: fab('Nueva entrada', ICONS.edit, { still: true }) },
          ),
        },
      ],
    },
    develop: {
      intro: 'Es HTML con una clase. Tu página lo coloca en su esquina.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<button class="mn-fab" data-mn-size="m" aria-label="Nueva entrada">
  <svg>...</svg>
</button>`,
        },
      ],
      examples: [
        {
          title: 'En su esquina',
          description: 'Fijo, a 16px de los bordes. El contenido deja sitio debajo para que se vea entero.',
          lang: 'HTML',
          code: `<button class="mn-fab create" data-mn-size="m" aria-label="Nueva entrada">
  <svg>...</svg>
</button>
<main>...</main>

<style>
  .create {
    position: fixed;
    inset-block-end: 16px;
    inset-inline-end: 16px;
  }

  main {
    padding-block-end: 112px;
  }
</style>`,
        },
        {
          title: 'En React',
          description: 'El icono va en `icon`.',
          lang: 'TSX',
          code: `import { Fab, Icon } from '@moni-labs/ui-react';

export function NewEntry({ onCreate }: { onCreate: () => void }) {
  return (
    <Fab
      className="create"
      size="m"
      label="Nueva entrada"
      icon={<Icon name="edit" />}
      onClick={onCreate}
    />
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Con `href` es un enlace.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Fab, Icon } from '@moni-labs/ui-vue';
</script>

<template>
  <Fab class="create" size="m" label="Nueva entrada" href="/entries/new">
    <template #icon><Icon name="edit" /></template>
  </Fab>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-fab', type: 'clase', description: 'En un `<button>` o en un `<a>`.' },
        { name: 'aria-label', type: 'texto', description: 'Lo que hace. Hace falta siempre que no tenga texto.' },
        { name: 'data-mn-variant', type: '"primary-container" | "secondary-container" | "tertiary-container" | "primary" | "secondary" | "tertiary"', defaultVal: '"primary-container"', description: 'Su color. Los tres primeros son suaves, y los otros, sólidos.' },
        { name: 'data-mn-size', type: '"s" | "m" | "l"', defaultVal: '"s"', description: 'Mide 56, 80 o 96px.' },
        { name: 'data-mn-lowered', type: 'booleano', description: 'Con menos sombra, para ponerlo sobre algo que ya tiene la suya.' },
        { name: 'disabled', type: 'booleano', description: 'No se puede usar.' },
      ],
      notes: [
        'Si necesita texto, usa un FAB extendido. Si reúne varias acciones, un FAB menu.',
        'Si importas el CSS por componentes: fab-toolbar.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un FAB',
        caption: 'El de 56px, con su icono en el centro.',
        markup: `<svg viewBox="0 11 640 244" role="img" aria-label="Un FAB de 56px con un icono de 24px en el centro">
          <!-- Soft elevation-3 shadow -->
          <rect x="264" y="84" width="112" height="112" rx="32" fill="var(--mn-color-on-surface)" opacity="0.11" />
          <!-- FAB container (56px @2x = 112x112, radius 16px @2x = 32) -->
          <rect x="264" y="76" width="112" height="112" rx="32" fill="var(--mn-color-primary-container)" />
          <!-- Shaded 16px right padding strip & 24px icon box -->
          <rect x="344" y="76" width="32" height="112" rx="0" fill="var(--mn-color-primary)" opacity="0.14" clip-path="inset(0 round 0 32px 32px 0)" />
          <rect x="296" y="108" width="48" height="48" fill="none" stroke="var(--mn-color-on-primary-container)" stroke-width="1" stroke-dasharray="3 3" opacity="0.45" />
          <!-- Centered 24px icon @2x = 48x48 at (296, 108) -->
          <g transform="translate(296 108) scale(2)" fill="var(--mn-color-on-primary-container)">
            <path d="${ICONS.edit}" />
          </g>
          <!-- Dimension: 56px height (left) -->
          <line x1="232" y1="76" x2="232" y2="188" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="226" y1="76" x2="238" y2="76" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="226" y1="188" x2="238" y2="188" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <text x="218" y="137" text-anchor="end" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="13" font-weight="600">56px</text>
          <!-- Dimension: 56px width (bottom) -->
          <line x1="264" y1="214" x2="376" y2="214" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="264" y1="208" x2="264" y2="220" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="376" y1="208" x2="376" y2="220" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <text x="320" y="236" text-anchor="middle" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="13" font-weight="600">56px</text>
          <!-- Dimension: 24px icon & 16px padding (top, side-by-side) -->
          <line x1="296" y1="54" x2="344" y2="54" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="296" y1="48" x2="296" y2="60" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="344" y1="48" x2="344" y2="60" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <text x="320" y="38" text-anchor="middle" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="12.5" font-weight="600">24px</text>
          <line x1="344" y1="54" x2="376" y2="54" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <line x1="376" y1="48" x2="376" y2="60" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <text x="364" y="38" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="12.5" font-weight="600">16px</text>
          <!-- Pin 1: Container (top-left, clear of 56px bracket) -->
          <path d="M168 44 L250 44 L276 82" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="276" cy="82" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <circle cx="156" cy="44" r="12" fill="var(--mn-color-inverse-surface)" />
          <text x="156" y="48" text-anchor="middle" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">1</text>
          <!-- Pin 2: Icon (middle-right) -->
          <line x1="342" y1="132" x2="466" y2="132" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="342" cy="132" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <circle cx="478" cy="132" r="12" fill="var(--mn-color-inverse-surface)" />
          <text x="478" y="136" text-anchor="middle" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">2</text>
          <!-- Pin 3: Padding (upper-right) -->
          <line x1="360" y1="94" x2="466" y2="94" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="360" cy="94" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <circle cx="478" cy="94" r="12" fill="var(--mn-color-inverse-surface)" />
          <text x="478" y="98" text-anchor="middle" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">3</text>
          <!-- Pin 4: Elevation (lower-right) -->
          <line x1="370" y1="186" x2="466" y2="186" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="370" cy="186" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <circle cx="478" cy="186" r="12" fill="var(--mn-color-inverse-surface)" />
          <text x="478" y="190" text-anchor="middle" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">4</text>
        </svg>`,
        parts: [
          { num: 1, label: 'Fondo', detail: '· de 56px, con esquinas de 16px' },
          { num: 2, label: 'Icono', detail: '· de 24px' },
          { num: 3, label: 'Relleno', detail: '· de 16px' },
          { num: 4, label: 'Sombra', detail: '· crece al pasar el cursor' },
        ],
      },
      measurements: [
        { property: 'S', tokenOrAttr: '.mn-fab', value: '56px', note: 'Icono de 24px. Esquinas de 16px' },
        { property: 'M', tokenOrAttr: 'data-mn-size="m"', value: '80px', note: 'Icono de 28px. Esquinas de 20px' },
        { property: 'L', tokenOrAttr: 'data-mn-size="l"', value: '96px', note: 'Icono de 36px. Esquinas de 28px' },
        { property: 'Hasta el borde', tokenOrAttr: 'inset', value: '16px', note: 'Lo pone tu página' },
      ],
      tokens: [
        { property: 'Primary container', tokenOrAttr: '--mn-color-primary-container / --mn-color-on-primary-container', value: 'fondo / icono' },
        { property: 'Secondary container', tokenOrAttr: '--mn-color-secondary-container / --mn-color-on-secondary-container', value: 'fondo / icono' },
        { property: 'Tertiary container', tokenOrAttr: '--mn-color-tertiary-container / --mn-color-on-tertiary-container', value: 'fondo / icono' },
        { property: 'Primary', tokenOrAttr: '--mn-color-primary / --mn-color-on-primary', value: 'fondo / icono' },
        { property: 'Secondary', tokenOrAttr: '--mn-color-secondary / --mn-color-on-secondary', value: 'fondo / icono' },
        { property: 'Tertiary', tokenOrAttr: '--mn-color-tertiary / --mn-color-on-tertiary', value: 'fondo / icono' },
        { property: 'Sombra', tokenOrAttr: '--mn-elevation-3', value: 'sombra', note: 'Con `data-mn-lowered`, la primera' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-lg', value: '16px' },
      ],
      states: [
        { property: 'Al pasar el cursor', tokenOrAttr: ':hover', value: '8%', note: 'Del color del icono. La sombra crece un nivel' },
        { property: 'Al pulsar', tokenOrAttr: ':active', value: '10%', note: 'Las esquinas se cierran a dos tercios' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un anillo, a 2px del botón' },
        { property: 'Deshabilitado', tokenOrAttr: ':disabled', value: '12% / 38%', note: 'El fondo y el icono, de --mn-color-on-surface. Sin sombra' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'En lugar de la sombra' },
      ],
    },

    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Va al botón.' },
        { keys: 'Enter / Espacio', action: 'Lo pulsa.' },
      ],
      focus: [
        'Un anillo de 3px rodea el botón.',
        'Escríbelo antes que el contenido, para que el teclado llegue pronto a él.',
      ],
      aria: [{ part: 'FAB', role: 'button', attributes: 'aria-label', state: '“Nueva entrada”' }],
      touchAndContrast: [
        'Mide 56px como mínimo, más de los 48 que pide Material.',
        'El icono tiene un contraste de 4,5:1 o más con los colores del tema.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la forma cambia sin movimiento.',
      verified: ['Contraste, nombres y tamaños en claro, en oscuro y en alto contraste (scripts/qa-a11y.ts).'],
      considerations: [
        'Si su acción no está disponible, quítalo en lugar de deshabilitarlo.',
        'Deja sitio al final de la página: lo que tenga el foco no puede quedar tapado.',
        'Enseña su nombre en un tooltip, para quien no conozca el símbolo.',
      ],
    },
    knownIssues: [],

    mount: (container) => {
      // Says in words what the third FAB is going through
      const live = container.querySelector<HTMLButtonElement>('#cmp-fab-live');
      const status = container.querySelector<HTMLElement>('#cmp-fab-state-status');
      if (!live || !status) return undefined;
      const say = (es: string, en: string) => () => {
        status.textContent = (document.documentElement.lang || '').toLowerCase().startsWith('en') ? en : es;
      };
      const rest = say('en reposo', 'at rest');
      const hover = say('con el puntero encima', 'hovered');
      const focus = say('con el foco', 'focused');
      const steps: readonly (readonly [string, () => void])[] = [
        ['pointerenter', hover],
        ['pointerleave', rest],
        ['focus', () => live.matches(':focus-visible') && focus()],
        ['blur', rest],
        ['pointerdown', say('pulsado', 'pressed')],
        ['pointerup', hover],
      ];
      steps.forEach(([type, fn]) => live.addEventListener(type, fn));
      return () => steps.forEach(([type, fn]) => live.removeEventListener(type, fn));
    },
  },

  /* ==========================================================================
   * 2. EXTENDED FABS
   * ========================================================================== */
  {
    slug: 'extended-fabs',
    title: 'FABs extendidos',
    category: 'Acciones',
    icon: ICONS.edit,
    summary: 'FAB con etiqueta visible para la acción principal; se contrae al desplazar.',
    keywords: [
      'extended-fab',
      'extended',
      'fab',
      'floating',
      'collapsed',
      'plegar',
    ],
    cssModule: 'fab-toolbar.min.css',
    cardPreview: `
      <div class="mn-row mn-gap-3 mn-justify-center" style="align-items: center; pointer-events: none" aria-hidden="true">
        <span class="mn-fab">${icon(ICONS.edit, 22)}<span>Redactar</span></span>
        <span style="color: var(--mn-color-on-surface-variant); display: inline-flex">${icon(ICONS.arrowForward, 18)}</span>
        <span class="mn-fab" data-mn-collapsed>${icon(ICONS.edit, 22)}<span>Redactar</span></span>
      </div>
    `,
    heroPreview: '',
        overview: {
      introLead:
        'El FAB extendido suma texto al icono: dice qué hace la acción principal de la pantalla.',
      introFigure: {
        preview: figurePhone(
          `<span class="doc-mini-media" style="border-radius: 16px; aspect-ratio: 16 / 8">${mediaImg('botanicalStudio', '')}</span><div class="mn-stack" style="gap: 1px; padding-inline: 2px"><span class="mn-title-medium mn-emphasized">Galería botánica</span><span class="mn-body-small mn-text-muted">A 12 min a pie</span></div>`,
          { floating: fab('Cómo llegar', ICONS.map, { text: true, still: true }), padding: '14px 14px 62px' },
        ),
        caption: 'Con texto, «Cómo llegar» se entiende a la primera.',
      },
      highlights: [
        'Úsalo cuando un icono solo se pueda leer de dos maneras.',
        'Una o dos palabras, con icono o sin él.',
        'Los mismos tamaños y colores que el FAB.',
        'Al bajar por la lista se recoge y deja solo el icono.',
      ],
      examples: [
        {
          id: 'cmp-efab-variants',
          title: 'Color',
          description:
            'Tres tonos suaves y tres sólidos, igual que el FAB.',
          preview: markedRow(FAB_COLORS.map((variant, i) => marked(i + 1, fab('Añadir etapa', ICONS.add, { text: true, variant }))), '24px 28px', 'center', { cols: 3 }),
          legend: [
            { num: 1, label: 'Primary container', detail: '· el de partida' },
            { num: 2, label: 'Secondary container', detail: '· más tranquilo' },
            { num: 3, label: 'Tertiary container', detail: '· un acento distinto' },
            { num: 4, label: 'Primary', detail: '· el que más destaca' },
            { num: 5, label: 'Secondary', detail: '· sólido y sobrio' },
            { num: 6, label: 'Tertiary', detail: '· sólido con acento' },
          ],
          code: `<button class="mn-fab">
  <svg>...</svg>
  <span>Añadir etapa</span>
</button>

<!-- secondary-container, tertiary-container, primary, secondary o tertiary -->
<button class="mn-fab" data-mn-variant="tertiary-container">
  <svg>...</svg>
  <span>Añadir etapa</span>
</button>`,
        },
        {
          id: 'cmp-efab-collapse',
          title: 'Al desplazar',
          description:
            'Baja por el itinerario: el texto se recoge para dejar sitio y vuelve al subir.',
          preview: `
            <div class="doc-mini-app" style="max-inline-size: 348px; block-size: 376px; border-radius: 24px; background: var(--doc-demo-card)">
              <div data-efab-list tabindex="0" role="region" aria-label="Itinerario del fin de semana" style="block-size: 100%; box-sizing: border-box; overflow-y: auto; padding: 20px 20px 88px; border-radius: inherit">
                <div class="mn-stack" style="gap: 14px">
                  ${dayTitle('Sábado', '4 etapas')}
                  <div data-efab-new role="status" hidden>${glyphRow(ICONS.place, 'Etapa nueva', 'Elige lugar y hora', '', { size: 44, tone: 'primary' })}</div>
                  ${SATURDAY.join('')}
                  <div style="block-size: 4px"></div>
                  ${dayTitle('Domingo', '3 etapas')}
                  ${SUNDAY.join('')}
                </div>
              </div>
              <div style="position: absolute; inset-block-end: 16px; inset-inline-end: 16px">${fab('Añadir etapa', ICONS.add, { text: true, attrs: 'id="cmp-fab-ext-demo"' })}</div>
            </div>
          `,
          controls: `
            <div class="mn-row mn-gap-2" style="align-items: center; flex-wrap: wrap">
              <span class="mn-label-medium">Sin desplazar</span>
              <button id="cmp-fab-collapse-toggle" type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" aria-pressed="false">Recogido</button>
            </div>
          `,
          code: `<button class="mn-fab" id="add-stop">
  <svg>...</svg>
  <span>Añadir etapa</span>
</button>

<script>
  const fab = document.querySelector('#add-stop');
  let last = 0;

  addEventListener('scroll', () => {
    fab.toggleAttribute('data-mn-collapsed', scrollY > last);
    last = scrollY;
  }, { passive: true });
</script>`,
        },
        {
          id: 'cmp-efab-sizes',
          title: 'Tamaños',
          description:
            'Los mismos tres tamaños del FAB; el texto crece con el botón.',
          preview: markedRow(
            [
              marked(1, fab('Añadir', ICONS.add, { text: true }), px(56)),
              marked(2, fab('Añadir', ICONS.add, { text: true, size: 'm' }), px(80)),
              marked(3, fab('Añadir', ICONS.add, { text: true, size: 'l' }), px(96)),
            ],
            '24px 36px',
          ),
          legend: [
            { num: 1, label: 'Estándar', detail: '· en el móvil, junto a otras acciones' },
            { num: 2, label: 'Mediano', detail: '· el recomendado en casi todo' },
            { num: 3, label: 'Grande', detail: '· tabletas y pantallas amplias' },
          ],
          code: `<!-- s, m o l -->
<button class="mn-fab" data-mn-size="m">
  <svg>...</svg>
  <span>Añadir</span>
</button>`,
        },
        {
          id: 'cmp-efab-icon-position',
          title: 'Contenido',
          description:
            'El icono va delante, detrás o no va. El texto siempre está.',
          preview: markedRow(
            [
              marked(1, fab('Añadir etapa', ICONS.add, { text: true })),
              marked(2, fab('Continuar', ICONS.arrowForward, { text: true, glyphEnd: true })),
              marked(3, fab('Reservar', '', { text: true })),
            ],
            '24px 36px',
          ),
          legend: [
            { num: 1, label: 'Icono delante', detail: '· lo habitual' },
            { num: 2, label: 'Icono detrás', detail: '· para avanzar o salir' },
            { num: 3, label: 'Solo texto', detail: '· cuando el símbolo no aporta' },
          ],
          code: `<button class="mn-fab">
  <svg>...</svg>
  <span>Añadir etapa</span>
</button>

<button class="mn-fab">
  <span>Continuar</span>
  <svg>...</svg>
</button>

<button class="mn-fab">
  <span>Reservar</span>
</button>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Una o dos palabras',
          caption: 'Empieza por el verbo y quédate ahí: «Añadir etapa», «Reservar».',
          preview: `<div class="mn-stack" style="gap: 16px; align-items: center">${fab('Añadir etapa', ICONS.add, { text: true, still: true })}${fab('Reservar', ICONS.calendar, { text: true, still: true, variant: 'secondary-container' })}</div>`,
        },
        {
          kind: 'dont',
          title: 'Frases largas',
          caption: 'Un texto así tapa el contenido y cuesta más de leer que un botón corto.',
          preview: `<span style="max-inline-size: 100%; display: grid">${fab('Añadir una etapa nueva', ICONS.add, { text: true, still: true })}</span>`,
        },
        {
          kind: 'do',
          title: 'Por encima de la barra',
          caption: 'Colócalo sobre el contenido y deja libre la navegación.',
          preview: appScreen(SATURDAY.slice(0, 2).join(''), {
            width: 288,
            height: 262,
            floating: fab('Añadir etapa', ICONS.add, { text: true, still: true }),
            dock: navDock([
              [ICONS.map, 'Viaje'],
              [ICONS.search, 'Buscar'],
              [ICONS.bookmark, 'Guardado'],
            ]),
          }),
        },
        {
          kind: 'caution',
          title: 'Recogido desde el principio',
          caption: 'Si nadie ha visto el texto, el icono se queda sin explicación. Muéstralo extendido al llegar.',
          preview: appScreen(SATURDAY.slice(0, 3).join(''), { width: 288, height: 262, floating: fab('Añadir etapa', ICONS.add, { text: true, still: true, attrs: 'data-mn-collapsed' }) }),
        },
      ],
    },
    develop: {
      intro: 'Es el mismo `.mn-fab`, con su texto en un `<span>`.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<button class="mn-fab">
  <svg>...</svg>
  <span>Cómo llegar</span>
</button>`,
        },
      ],
      examples: [
        {
          title: 'En React',
          description: 'Al bajar por la página se pliega y deja solo el icono.',
          lang: 'TSX',
          code: `import { Fab, Icon } from '@moni-labs/ui-react';
import { useEffect, useState } from 'react';

export function AddStop() {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      setCollapsed(scrollY > last);
      last = scrollY;
    };
    addEventListener('scroll', onScroll, { passive: true });
    return () => removeEventListener('scroll', onScroll);
  }, []);

  return (
    <Fab icon={<Icon name="add" />} collapsed={collapsed}>
      Añadir etapa
    </Fab>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Con `href` es un enlace.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Fab, Icon } from '@moni-labs/ui-vue';
</script>

<template>
  <Fab size="m" href="/stops/new">
    <template #icon><Icon name="add" /></template>
    Añadir etapa
  </Fab>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-fab', type: 'clase', description: 'En un `<button>` o en un `<a>`, con el texto en un `<span>`.' },
        { name: 'data-mn-collapsed', type: 'booleano', description: 'Pliega el texto y deja el icono. Lo pone y lo quita tu página.' },
        { name: 'data-mn-variant', type: '"primary-container" | "secondary-container" | "tertiary-container" | "primary" | "secondary" | "tertiary"', defaultVal: '"primary-container"', description: 'Su color. Los tres primeros son suaves, y los otros, sólidos.' },
        { name: 'data-mn-size', type: '"s" | "m" | "l"', defaultVal: '"s"', description: 'Mide 56, 80 o 96px de alto.' },
        { name: 'data-mn-lowered', type: 'booleano', description: 'Con menos sombra, para ponerlo sobre algo que ya tiene la suya.' },
        { name: 'disabled', type: 'booleano', description: 'No se puede usar.' },
      ],
      notes: [
        'El icono va delante o detrás del texto, según el orden en que los escribas.',
        'Plegado conserva su nombre: no necesita `aria-label`.',
        'Si importas el CSS por componentes: fab-toolbar.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un FAB extendido',
        caption: 'El de 56px, con su icono delante del texto.',
        markup: `<svg viewBox="8 4 640 261" role="img" aria-label="Un FAB extendido de 56px de alto, con icono y texto">
          <!-- Soft shadow -->
          <rect x="192" y="92" width="256" height="112" rx="32" fill="var(--mn-color-on-surface)" opacity="0.11" />
          <!-- Container (height 56px @2x = 112, x=192..448) -->
          <rect x="192" y="84" width="256" height="112" rx="32" fill="var(--mn-color-primary-container)" />
          <!-- Spacing highlights: left pad (16px=32), gap (8px=16), right pad (16px=32) -->
          <rect x="192" y="84" width="32" height="112" fill="var(--mn-color-primary)" opacity="0.14" clip-path="inset(0 round 32px 0 0 32px)" />
          <rect x="272" y="84" width="16" height="112" fill="var(--mn-color-primary)" opacity="0.14" />
          <rect x="416" y="84" width="32" height="112" fill="var(--mn-color-primary)" opacity="0.14" clip-path="inset(0 round 0 32px 32px 0)" />
          <!-- Dashed icon & label boxes -->
          <rect x="224" y="116" width="48" height="48" fill="none" stroke="var(--mn-color-on-primary-container)" stroke-width="1" stroke-dasharray="3 3" opacity="0.4" />
          <rect x="288" y="116" width="128" height="48" fill="none" stroke="var(--mn-color-on-primary-container)" stroke-width="1" stroke-dasharray="3 3" opacity="0.4" />
          <!-- Icon 24px @2x = 48x48 at (224, 116) -->
          <g transform="translate(224 116) scale(2)" fill="var(--mn-color-on-primary-container)">
            <path d="${ICONS.edit}" />
          </g>
          <!-- Label centered inside x=288..416 -->
          <text x="352" y="149" text-anchor="middle" fill="var(--mn-color-on-primary-container)" font-family="var(--mn-font-plain)" font-size="25" font-weight="500">Redactar</text>
          <!-- Dimension: 56px height (left) -->
          <line x1="162" y1="84" x2="162" y2="196" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="156" y1="84" x2="168" y2="84" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="156" y1="196" x2="168" y2="196" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <text x="148" y="145" text-anchor="end" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="13" font-weight="600">56px</text>
          <!-- Bottom horizontal dimensions: 16px | 24px | 8px ... 16px -->
          <line x1="192" y1="224" x2="224" y2="224" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <line x1="192" y1="218" x2="192" y2="230" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <line x1="224" y1="218" x2="224" y2="230" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <text x="208" y="246" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">16px</text>
          <line x1="224" y1="224" x2="272" y2="224" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="272" y1="218" x2="272" y2="230" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <text x="248" y="246" text-anchor="middle" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">24px</text>
          <line x1="272" y1="224" x2="288" y2="224" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <line x1="288" y1="218" x2="288" y2="230" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <text x="280" y="246" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">8px</text>
          <line x1="416" y1="224" x2="448" y2="224" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <line x1="416" y1="218" x2="416" y2="230" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <line x1="448" y1="218" x2="448" y2="230" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <text x="432" y="246" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">16px</text>
          <!-- Top vertical callouts (zero crossings!) -->
          <!-- Pin 1: Container -->
          <line x1="204" y1="44" x2="204" y2="90" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="204" cy="90" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          ${svgCallout(204, 32, 1)}
          <!-- Pin 2: Icon -->
          <line x1="248" y1="44" x2="248" y2="116" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="248" cy="116" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          ${svgCallout(248, 32, 2)}
          <!-- Pin 3: Inner gap -->
          <line x1="280" y1="44" x2="280" y2="104" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="280" cy="104" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          ${svgCallout(280, 32, 3)}
          <!-- Pin 4: Label (terminates cleanly at top of label box, never touching glyphs) -->
          <line x1="352" y1="44" x2="352" y2="116" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="352" cy="116" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          ${svgCallout(352, 32, 4)}
          <!-- Pin 5: Padding (right side, horizontal) -->
          <line x1="432" y1="140" x2="514" y2="140" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="432" cy="140" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          ${svgCallout(526, 140, 5)}
        </svg>`,
        parts: [
          { num: 1, label: 'Fondo', detail: '· de 56px de alto, con esquinas de 16px' },
          { num: 2, label: 'Icono', detail: '· opcional, de 24px' },
          { num: 3, label: 'Separación', detail: '· de 8px' },
          { num: 4, label: 'Texto', detail: '· de 16px' },
          { num: 5, label: 'Relleno', detail: '· 16px a cada lado' },
        ],
      },
      measurements: [
        { property: 'S', tokenOrAttr: '.mn-fab', value: '56px', note: 'Relleno de 16px. Icono de 24px, a 8px del texto. Esquinas de 16px' },
        { property: 'M', tokenOrAttr: 'data-mn-size="m"', value: '80px', note: 'Relleno de 26px. Icono de 28px, a 12px del texto. Esquinas de 20px' },
        { property: 'L', tokenOrAttr: 'data-mn-size="l"', value: '96px', note: 'Relleno de 28px. Icono de 36px, a 16px del texto. Esquinas de 28px' },
        { property: 'Plegado', tokenOrAttr: 'data-mn-collapsed', value: '56, 80, 96px', note: 'De ancho, lo mismo que de alto. El icono no se mueve' },
        { property: 'Hasta el borde', tokenOrAttr: 'inset', value: '16px', note: 'Lo pone tu página' },
      ],
      tokens: [
        { property: 'Colores', tokenOrAttr: '--mn-color-primary-container / --mn-color-on-primary-container', value: 'fondo / texto', note: 'Los demás son los mismos del FAB' },
        { property: 'Sombra', tokenOrAttr: '--mn-elevation-3', value: 'sombra', note: 'Con `data-mn-lowered`, la primera' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-lg', value: '16px' },
        { property: 'Letra', tokenOrAttr: '--mn-type-title-medium-size', value: '16px', note: 'En M, 22px. En L, 24px' },
        { property: 'Movimiento', tokenOrAttr: '--mn-motion-spatial-fast', value: '326 ms', note: 'Lo que tarda en plegarse' },
      ],
      states: [
        { property: 'Al pasar el cursor', tokenOrAttr: ':hover', value: '8%', note: 'Del color del texto. La sombra crece un nivel' },
        { property: 'Al pulsar', tokenOrAttr: ':active', value: '10%', note: 'Las esquinas se cierran a dos tercios' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un anillo, a 2px del botón' },
        { property: 'Deshabilitado', tokenOrAttr: ':disabled', value: '12% / 38%', note: 'El fondo y el texto, de --mn-color-on-surface. Sin sombra' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'En lugar de la sombra' },
      ],
    },

    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Va al botón.' },
        { keys: 'Enter / Espacio', action: 'Lo pulsa.' },
      ],
      focus: [
        'Un anillo de 3px rodea el botón, también plegado.',
        'Escríbelo antes que el contenido, para que el teclado llegue pronto a él.',
      ],
      aria: [{ part: 'FAB', role: 'button', attributes: '<span>', state: 'Su nombre es su texto, también plegado' }],
      touchAndContrast: [
        'Mide 56px como mínimo, más de los 48 que pide Material.',
        'El texto tiene un contraste de 4,5:1 o más con los colores del tema.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, se pliega sin movimiento.',
      verified: ['Contraste, nombres y tamaños en claro, en oscuro y en alto contraste (scripts/qa-a11y.ts).'],
      considerations: [
        'Si su acción no está disponible, quítalo en lugar de deshabilitarlo.',
        'Enséñalo desplegado al llegar a la página: plegado, solo se ve un símbolo.',
      ],
    },
    knownIssues: [],

    mount: (container) => {
      const ext = container.querySelector<HTMLElement>('#cmp-fab-ext-demo');
      const toggle = container.querySelector<HTMLButtonElement>('#cmp-fab-collapse-toggle');
      const list = container.querySelector<HTMLElement>('[data-efab-list]');
      const added = container.querySelector<HTMLElement>('[data-efab-new]');
      if (!ext || !list) return undefined;

      const collapse = (on: boolean) => {
        ext.toggleAttribute('data-mn-collapsed', on);
        toggle?.setAttribute('aria-pressed', String(on));
      };
      // Going down the list folds the label away; coming back up unfolds it
      let last = 0;
      const onScroll = () => {
        const y = list.scrollTop;
        if (Math.abs(y - last) < 6) return;
        collapse(y > last && y > 16);
        last = y;
      };
      const onToggle = () => collapse(!ext.hasAttribute('data-mn-collapsed'));
      const onAdd = () => {
        if (added) added.hidden = false;
        list.scrollTo({ top: 0, behavior: 'smooth' });
      };

      list.addEventListener('scroll', onScroll, { passive: true });
      toggle?.addEventListener('click', onToggle);
      ext.addEventListener('click', onAdd);
      return () => {
        list.removeEventListener('scroll', onScroll);
        toggle?.removeEventListener('click', onToggle);
        ext.removeEventListener('click', onAdd);
      };
    },
  },

  /* ==========================================================================
   * 3. FAB MENU
   * ========================================================================== */
  {
    slug: 'fab-menu',
    title: 'FAB menu',
    category: 'Acciones',
    icon: ICONS.add,
    summary: 'Despliega de dos a seis acciones relacionadas desde un FAB.',
    keywords: [
      'fab-menu',
      'fab menu',
      'fab',
      'mn-fab-menu',
      'speed dial',
      'cascada',
    ],
    elements: ['mn-fab-menu'],
    cssModule: 'fab-toolbar.min.css',
    cardPreview: staticOpenMenu(
      [
        { label: 'Documento', icon: ICONS.edit },
        { label: 'Foto', icon: ICONS.image },
      ],
      { compact: true },
    ),
    heroPreview: '',
        overview: {
      introLead:
        'El FAB menu despliega de dos a seis acciones relacionadas desde un FAB.',
      introFigure: {
        preview: `<div aria-hidden="true" class="mn-row" style="gap: 28px; align-items: flex-end; justify-content: center; flex-wrap: nowrap">${fab('Crear', ICONS.add, { still: true })}<span style="block-size: 56px; display: grid; place-items: center; color: var(--mn-color-on-surface-variant)">${icon(ICONS.arrowForward, 20)}</span>${staticOpenMenu([
          { label: 'Carpeta', icon: ICONS.folder },
          { label: 'Foto', icon: ICONS.image },
        ])}</div>`,
        caption: 'Al abrirse, el FAB pasa a ser el botón de cerrar.',
      },
      highlights: [
        'De dos a seis acciones, siempre con texto.',
        'Se abre desde un FAB de cualquier tamaño y toma su color.',
        'Las opciones aparecen en cascada, desde la más cercana al FAB.',
        'Se cierra al elegir, al pulsar fuera o con Esc.',
      ],
      examples: [
        {
          id: 'cmp-fab-menu-demo',
          title: 'En contexto',
          description:
            'Abre el menú y elige qué crear: aparecerá arriba de la lista.',
          preview: appScreen(
            `${filesHeader}
            <div data-fab-menu-new role="status" hidden>${glyphRow(ICONS.folder, 'Carpeta sin título', 'Ahora mismo', '', { tone: 'primary' })}</div>
            ${FILES.join('')}`,
            {
              width: 348,
              height: 344,
              padding: '20px',
              gap: 14,
              floating: `<mn-fab-menu id="cmp-fab-menu-host" direction="up">
                <button type="button" class="mn-fab" aria-label="Crear">${icon(ICONS.add, 24)}</button>
                <div id="cmp-fab-menu-list" class="mn-fab-menu" popover="manual" role="menu">
                  <button type="button" class="mn-fab-menu-item" role="menuitem" data-done="Carpeta sin título">${icon(ICONS.folder, 24)}<span>Carpeta</span></button>
                  <button type="button" class="mn-fab-menu-item" role="menuitem" data-done="Documento sin título">${icon(ICONS.edit, 24)}<span>Documento</span></button>
                  <button type="button" class="mn-fab-menu-item" role="menuitem" data-done="Foto sin título">${icon(ICONS.image, 24)}<span>Foto</span></button>
                  <button type="button" class="mn-fab-menu-item" role="menuitem" data-done="Escaneo sin título">${icon(ICONS.camera, 24)}<span>Escanear</span></button>
                </div>
              </mn-fab-menu>`,
            },
          ),
          code: `<mn-fab-menu>
  <button class="mn-fab" aria-label="Crear">
    <svg>...</svg>
  </button>
  <div class="mn-fab-menu">
    <button class="mn-fab-menu-item"><svg>...</svg> Carpeta</button>
    <button class="mn-fab-menu-item"><svg>...</svg> Documento</button>
    <button class="mn-fab-menu-item"><svg>...</svg> Foto</button>
    <button class="mn-fab-menu-item"><svg>...</svg> Escanear</button>
  </div>
</mn-fab-menu>`,
        },
        {
          id: 'cmp-fab-menu-colors',
          title: 'Color',
          description:
            'Las opciones toman el tono suave del FAB; el botón de cerrar, el sólido.',
          preview: markedRow(
            (['primary', 'secondary', 'tertiary'] as const).map((variant, i) =>
              marked(
                i + 1,
                staticOpenMenu(
                  [
                    { label: 'Carpeta', icon: ICONS.folder },
                    { label: 'Documento', icon: ICONS.edit },
                    { label: 'Foto', icon: ICONS.image },
                  ],
                  { variant, tintPills: true },
                ),
              ),
            ),
            '28px 48px',
          ),
          legend: [
            { num: 1, label: 'Primary', detail: '· el de partida' },
            { num: 2, label: 'Secondary', detail: '· más tranquilo' },
            { num: 3, label: 'Tertiary', detail: '· un acento distinto' },
          ],
          code: `<mn-fab-menu>
  <button class="mn-fab" data-mn-variant="secondary-container" aria-label="Crear">
    <svg>...</svg>
  </button>
  <div class="mn-fab-menu">...</div>
</mn-fab-menu>`,
        },
        {
          id: 'cmp-fab-menu-sizes',
          title: 'Tamaños',
          description:
            'El menú es el mismo con cualquier FAB; los más grandes se encogen al abrirlo.',
          preview: markedRow(
            ([undefined, 'm', 'l'] as const).map((size, i) =>
              marked(
                i + 1,
                `<mn-fab-menu direction="up">
                  ${fab(['Crear, estándar', 'Crear, mediano', 'Crear, grande'][i]!, ICONS.add, { size })}
                  <div class="mn-fab-menu" popover="manual" role="menu">
                    <button type="button" class="mn-fab-menu-item" role="menuitem">${icon(ICONS.folder, 24)}<span>Carpeta</span></button>
                    <button type="button" class="mn-fab-menu-item" role="menuitem">${icon(ICONS.image, 24)}<span>Foto</span></button>
                  </div>
                </mn-fab-menu>`,
                px([56, 80, 96][i]!),
              ),
            ),
            '24px 56px',
            'flex-end',
            { style: '--doc-cell-top: 88px' },
          ),
          legend: [
            { num: 1, label: 'Estándar', detail: '· conserva su tamaño' },
            { num: 2, label: 'Mediano', detail: '· se encoge hacia su esquina' },
            { num: 3, label: 'Grande', detail: '· también, y deja más sitio' },
          ],
          code: `<mn-fab-menu>
  <button class="mn-fab" data-mn-size="m" aria-label="Crear">
    <svg>...</svg>
  </button>
  <div class="mn-fab-menu">...</div>
</mn-fab-menu>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Acciones que van juntas',
          caption: 'De dos a seis, todas con el mismo propósito. Aquí, crear algo nuevo.',
          preview: staticOpenMenu([
            { label: 'Carpeta', icon: ICONS.folder },
            { label: 'Documento', icon: ICONS.edit },
            { label: 'Foto', icon: ICONS.image },
          ]),
        },
        {
          kind: 'dont',
          title: 'Solo iconos',
          caption: 'Cada opción lleva su texto. Sin él, hay que adivinar.',
          preview: staticOpenMenu([{ icon: ICONS.folder }, { icon: ICONS.edit }, { icon: ICONS.image }]),
        },
        {
          kind: 'do',
          title: 'Cada una con su ancho',
          caption: 'El botón se ajusta a su texto y se alinea al borde final, sin cortarlo.',
          preview: staticOpenMenu([
            { label: 'Foto', icon: ICONS.image },
            { label: 'Carpeta compartida', icon: ICONS.group },
            { label: 'Escanear', icon: ICONS.camera },
          ]),
        },
        {
          kind: 'caution',
          title: 'Sin iconos',
          caption: 'Funciona, pero un icono claro ayuda a encontrar cada opción más rápido.',
          preview: staticOpenMenu([{ label: 'Carpeta' }, { label: 'Documento' }, { label: 'Foto' }]),
        },
      ],
    },
    develop: {
      intro: 'Un FAB que abre unas pocas acciones. `<mn-fab-menu>` los envuelve; en HTML se unen por el `id` del menú.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-fab-menu>
  <button class="mn-fab" aria-label="Crear">
    <svg>...</svg>
  </button>
  <div class="mn-fab-menu">
    <button class="mn-fab-menu-item"><svg>...</svg> Nota</button>
    <button class="mn-fab-menu-item"><svg>...</svg> Carpeta</button>
  </div>
</mn-fab-menu>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<button class="mn-fab" aria-label="Crear" data-mn-fab-menu="create-menu">
  <svg>...</svg>
</button>

<div class="mn-fab-menu" id="create-menu">
  <button class="mn-fab-menu-item"><svg>...</svg> Nota</button>
  <button class="mn-fab-menu-item"><svg>...</svg> Carpeta</button>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TypeScript',
          code: `import { enhanceFabMenu } from '@moni-labs/ui';

enhanceFabMenu(button, {
  menu,
  onOpenChange: ({ open }) => {
    main.classList.toggle('dimmed', open);
  },
});`,
        },
      ],
      examples: [
        {
          title: 'Hacia abajo',
          description: 'Para un FAB que está arriba. También se abre hacia un lado.',
          lang: 'HTML',
          code: `<mn-fab-menu direction="down">...</mn-fab-menu>

<!-- En HTML -->
<div class="mn-fab-menu" id="create-menu" data-mn-direction="down">...</div>`,
        },
        {
          title: 'En React',
          description: 'El FAB va en `trigger`, y las acciones, dentro.',
          lang: 'TSX',
          code: `import { Fab, FabMenu, FabMenuItem, Icon } from '@moni-labs/ui-react';

export function CreateMenu({ onCreate }: { onCreate: (what: string) => void }) {
  return (
    <FabMenu trigger={<Fab label="Crear" icon={<Icon name="add" />} />}>
      <FabMenuItem onClick={() => onCreate('note')}>
        <Icon name="edit" /> Nota
      </FabMenuItem>
      <FabMenuItem onClick={() => onCreate('event')}>
        <Icon name="calendar" /> Evento
      </FabMenuItem>
    </FabMenu>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Con `href`, las acciones son enlaces.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Fab, FabMenu, FabMenuItem, Icon } from '@moni-labs/ui-vue';
</script>

<template>
  <FabMenu>
    <template #trigger>
      <Fab label="Crear">
        <template #icon><Icon name="add" /></template>
      </Fab>
    </template>
    <FabMenuItem href="/notes/new"><Icon name="edit" /> Nota</FabMenuItem>
    <FabMenuItem href="/events/new"><Icon name="calendar" /> Evento</FabMenuItem>
  </FabMenu>
</template>`,
        },
      ],
      attributes: [
        { name: 'data-mn-fab-menu', type: 'id', description: 'En el FAB. El `id` de su menú.' },
        { name: '.mn-fab-menu', type: 'clase', description: 'Las acciones, de dos a seis.' },
        { name: '.mn-fab-menu-item', type: 'clase', description: 'Cada acción, en un `<button>` o en un `<a>`.' },
        { name: 'data-mn-direction', type: '"up" | "down" | "start" | "end"', defaultVal: '"up"', description: 'En `.mn-fab-menu`. Hacia dónde se abre, si hay sitio.' },
        { name: 'data-mn-offset', type: 'número', defaultVal: '8', description: 'En `.mn-fab-menu`. Píxeles hasta el FAB.' },
        { name: 'data-mn-variant', type: '"primary" | "secondary" | "tertiary"', description: 'En `.mn-fab-menu`. El color de las acciones. Si no se dice, el de su FAB.' },
      ],
      jsApi: [
        { name: 'enhanceFabMenu(el, options?)', type: '() => void', description: 'Une un FAB con su menú. Opciones: `menu`, `direction`, `offset` y `onOpenChange`. Devuelve cómo quitarlo.' },
      ],
      events: [
        { name: 'openchange', type: 'CustomEvent<OpenDetail>', description: 'En `.mn-fab-menu` o en `<mn-fab-menu>`. Se abre, o empieza a cerrarse. `{ open }`. No sube por la página.' },
        { name: 'click', type: 'MouseEvent', description: 'En la acción que se elige. Después, el menú se cierra.' },
      ],
      notes: [
        'Al abrirse, un FAB mediano o grande se encoge hasta 56px, hacia su esquina.',
        'Si importas el CSS por componentes: fab-toolbar.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un FAB menu abierto',
        caption: 'Las acciones van sobre el botón, alineadas a su borde final.',
        markup: `<svg viewBox="8 -1 640 317" role="img" aria-label="Acciones de 56px de alto, a 4px una de otra, sobre un botón redondo de 56px que las cierra">
          <!-- Dashed: the space around the ring (6px @1.5x = 9px), wrapping ONLY .mn-fab-menu pills -->
          <rect x="193" y="15" width="254" height="192" rx="48" fill="none" stroke="var(--mn-color-primary)" stroke-width="1.5" stroke-dasharray="6 5" opacity="0.65" />
          <!-- Pill 1 shadow + surface (56px @1.5x = 84px high, x=202..438, y=24..108) -->
          <rect x="202" y="30" width="236" height="84" rx="42" fill="var(--mn-color-on-surface)" opacity="0.09" />
          <rect x="202" y="24" width="236" height="84" rx="42" fill="var(--mn-color-primary-container)" />
          <g transform="translate(238 48) scale(1.5)" fill="var(--mn-color-on-primary-container)">
            <path d="${ICONS.edit}" />
          </g>
          <text x="286" y="74" fill="var(--mn-color-on-primary-container)" font-family="var(--mn-font-plain)" font-size="22" font-weight="500">Nueva nota</text>
          <!-- Gap band 4px @1.5x = 6px (y=108..114) -->
          <rect x="224" y="108" width="214" height="6" fill="var(--mn-color-primary)" opacity="0.14" />
          <!-- Pill 2 shadow + surface (content-hugging narrower pill, x=224..438, y=114..198) -->
          <rect x="224" y="120" width="214" height="84" rx="42" fill="var(--mn-color-on-surface)" opacity="0.09" />
          <rect x="224" y="114" width="214" height="84" rx="42" fill="var(--mn-color-primary-container)" />
          <g transform="translate(260 138) scale(1.5)" fill="var(--mn-color-on-primary-container)">
            <path d="${ICONS.share}" />
          </g>
          <text x="308" y="164" fill="var(--mn-color-on-primary-container)" font-family="var(--mn-font-plain)" font-size="22" font-weight="500">Compartir</text>
          <!-- Offset band 8px @1.5x = 12px (y=198..210) -->
          <rect x="354" y="198" width="84" height="12" fill="var(--mn-color-primary)" opacity="0.14" />
          <!-- Open FAB close button (56px @1.5x = 84px diameter, right-aligned at x=438 => cx=396, cy=252, r=42) -->
          <circle cx="396" cy="258" r="42" fill="var(--mn-color-on-surface)" opacity="0.11" />
          <circle cx="396" cy="252" r="42" fill="var(--mn-color-primary)" />
          <path d="M385 241 L407 263 M407 241 L385 263" stroke="var(--mn-color-on-primary)" stroke-width="4.2" stroke-linecap="round" />
          <!-- Dimension: 56px pill height (left of Pill 1) -->
          <line x1="166" y1="24" x2="166" y2="108" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="160" y1="24" x2="172" y2="24" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="160" y1="108" x2="172" y2="108" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <text x="152" y="71" text-anchor="end" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="12.5" font-weight="600">56px</text>
          <!-- Dimension: 4px gap between pills (right) -->
          <line x1="464" y1="108" x2="464" y2="114" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <line x1="458" y1="108" x2="470" y2="108" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <line x1="458" y1="114" x2="470" y2="114" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <text x="478" y="115" text-anchor="start" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">4px</text>
          <!-- Dimension: 8px offset to FAB (right) -->
          <line x1="464" y1="198" x2="464" y2="210" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <line x1="458" y1="198" x2="470" y2="198" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <line x1="458" y1="210" x2="470" y2="210" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <text x="478" y="208" text-anchor="start" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">8px</text>
          <!-- Dimension: 56px close FAB height (right) -->
          <line x1="464" y1="210" x2="464" y2="294" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <line x1="458" y1="294" x2="470" y2="294" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <text x="478" y="257" text-anchor="start" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="12.5" font-weight="600">56px</text>
          <!-- Pin 1: Ring pad 6px (left, cleanly below Pill 1 bracket) -->
          <line x1="124" y1="156" x2="193" y2="156" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="193" cy="156" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <circle cx="112" cy="156" r="12" fill="var(--mn-color-inverse-surface)" />
          <text x="112" y="160" text-anchor="middle" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">1</text>
          <text x="158" y="148" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="11.5" font-weight="600">6px</text>
          <!-- Pin 2: Pill item (upper-right, above 4px gap) -->
          <line x1="438" y1="66" x2="532" y2="66" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="438" cy="66" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <circle cx="544" cy="66" r="12" fill="var(--mn-color-inverse-surface)" />
          <text x="544" y="70" text-anchor="middle" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">2</text>
          <!-- Pin 3: Inline-end edge (middle-right, between 4px and 8px) -->
          <line x1="438" y1="156" x2="532" y2="156" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="438" cy="156" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <circle cx="544" cy="156" r="12" fill="var(--mn-color-inverse-surface)" />
          <text x="544" y="160" text-anchor="middle" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">3</text>
          <!-- Pin 4: Open close FAB (bottom-left of close circle) -->
          <line x1="296" y1="252" x2="354" y2="252" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="354" cy="252" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-on-surface)" stroke-width="1.4" />
          <circle cx="284" cy="252" r="12" fill="var(--mn-color-inverse-surface)" />
          <text x="284" y="256" text-anchor="middle" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">4</text>
        </svg>`,
        parts: [
          { num: 1, label: 'Margen', detail: '· de 6px, para el anillo del foco' },
          { num: 2, label: 'Acción', detail: '· de 56px de alto' },
          { num: 3, label: 'Borde final', detail: '· desde él crece cada acción' },
          { num: 4, label: 'Botón de cerrar', detail: '· un círculo de 56px' },
        ],
      },
      measurements: [
        { property: 'Acción', tokenOrAttr: '.mn-fab-menu-item', value: '56px', note: 'De alto. Relleno de 24px. Icono de 24px, a 8px del texto' },
        { property: 'Entre acciones', tokenOrAttr: '.mn-fab-menu', value: '4px' },
        { property: 'Hasta el botón', tokenOrAttr: 'data-mn-offset', value: '8px' },
        { property: 'Botón de cerrar', tokenOrAttr: 'aria-expanded="true"', value: '56px', note: 'Con un icono de 20px' },
        { property: 'Si no caben', tokenOrAttr: '.mn-fab-menu', value: 'se desplaza', note: 'Quedan a la vista las que están junto al botón' },
      ],
      tokens: [
        { property: 'Acciones, primary', tokenOrAttr: '--mn-color-primary-container / --mn-color-on-primary-container', value: 'fondo / texto' },
        { property: 'Acciones, secondary', tokenOrAttr: '--mn-color-secondary-container / --mn-color-on-secondary-container', value: 'fondo / texto' },
        { property: 'Acciones, tertiary', tokenOrAttr: '--mn-color-tertiary-container / --mn-color-on-tertiary-container', value: 'fondo / texto' },
        { property: 'Botón de cerrar', tokenOrAttr: '--mn-color-primary / --mn-color-on-primary', value: 'fondo / icono', note: 'O el sólido de su color' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-full', value: 'redondas' },
        { property: 'Letra', tokenOrAttr: '--mn-type-title-medium-size', value: '16px' },
        { property: 'Al abrirse', tokenOrAttr: '--mn-motion-spatial-fast-easing', value: '300 ms', note: 'Una tras otra, desde la más cercana al botón. Al cerrarse, 140 ms' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Del color del texto' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un anillo, a 2px de la acción' },
        { property: 'Deshabilitada', tokenOrAttr: ':disabled', value: '12% / 38%', note: 'El fondo y el texto, de --mn-color-on-surface' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde' },
      ],
    },

    accessibility: {
      keyboard: [
        { keys: 'Enter / Espacio', action: 'En el FAB, abre o cierra el menú. En una acción, la elige.' },
        { keys: '↑ / ↓', action: 'Abre el menú y va de una acción a otra.' },
        { keys: 'Inicio / Fin', action: 'Va a la primera o a la última.' },
        { keys: 'Letras', action: 'Va a la acción que empieza por ellas.' },
        { keys: 'Tabulador', action: 'Pasa del FAB a las acciones. Al salir de ellas, el menú se cierra.' },
        { keys: 'Escape', action: 'Cierra el menú.' },
      ],
      focus: ['Al abrirse, se queda en el FAB, que ahora sirve para cerrar.', 'Al elegir una acción o con Escape, vuelve a él.'],
      aria: [
        { part: 'FAB', role: 'button', attributes: 'aria-label, aria-expanded', state: '“Crear”, true / false' },
        { part: 'Menú', role: 'menu', attributes: 'aria-labelledby', state: 'El nombre de su FAB' },
        { part: 'Acción', role: 'menuitem', attributes: 'disabled', state: 'Si no se puede usar' },
      ],
      touchAndContrast: [
        'Cada acción mide 56px de alto.',
        'El texto tiene un contraste de 4,5:1 o más con los colores del tema.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, todas las acciones aparecen a la vez y sin movimiento.',
      verified: [
        'Las teclas, el puntero y dónde queda el foco, en Chromium, Firefox y WebKit (scripts/browser-checks/menus.ts).',
        'Contraste, nombres y tamaños con el menú abierto, en claro, en oscuro y en alto contraste (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Todas las acciones llevan texto.',
        'Lo que hay debajo se sigue pudiendo usar: no tapes del todo otro control.',
      ],
    },
    knownIssues: [],

    mount: (container) => {
      // What you pick shows up at the top of the list
      const menu = container.querySelector<HTMLElement>('#cmp-fab-menu-list');
      const created = container.querySelector<HTMLElement>('[data-fab-menu-new]');
      if (!menu || !created) return undefined;
      const onPick = (e: MouseEvent) => {
        const item = (e.target as Element).closest<HTMLElement>('.mn-fab-menu-item');
        const glyph = item?.querySelector('svg');
        if (!item || !glyph) return;
        created.querySelector('svg')?.replaceWith(glyph.cloneNode(true));
        created.querySelector('.mn-title-small')!.textContent = item.dataset.done ?? '';
        created.hidden = false;
      };
      menu.addEventListener('click', onPick);
      return () => menu.removeEventListener('click', onPick);
    },
  },
];
