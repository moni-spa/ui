/** Dialogs and sheets. */

import {
  confirmDialog,
  enhanceBottomSheet,
  enhanceMorph,
  enhanceSideSheet,
  showSnackbar,
} from '../../../../packages/core/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { mediaImg, type MediaKey } from '../media.ts';
import { amountRow, appCard, appScreen, fromTo, glyphRow, iconBtn, marked, markedRow, mediaRow, optionGroup, photoBlock, slot, snackAt, svgCallout } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

/* ============================================================================
 * Layout and preview helpers
 * ========================================================================== */


const SCRIM = 'color-mix(in srgb, var(--mn-color-scrim) 32%, transparent)';

const DIVIDER = '<hr class="mn-divider" aria-hidden="true" />';

const stillClose = `<span class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s" aria-hidden="true">${icon(ICONS.close, 24)}</span>`;

/** Button that only appears in a picture. */
const stillButton = (label: string, variant = 'text', size = 's', path = ''): string =>
  `<span class="mn-button" data-mn-variant="${variant}" data-mn-size="${size}" aria-hidden="true">${path ? icon(path, 18) : ''}${label}</span>`;

const liveButton = (label: string, variant: string, attrs: string, path = ''): string =>
  `<button type="button" class="mn-button" data-mn-variant="${variant}" data-mn-size="s" ${attrs}>${path ? icon(path, 18) : ''}${label}</button>`;

/** Two specimens with an arrow between them: what you touch and what comes out of it. */
/* ── Dialogs: a timer, its sound and its settings ───────────────────── */

const ALERT_SOUNDS = ['Silencio', 'Alba', 'Brisa', 'Cristal'] as const;

const TIMERS = [
  { id: 'focus', name: 'Concentración', meta: '25 min', path: ICONS.schedule },
  { id: 'pasta', name: 'Pasta', meta: '9 min', path: ICONS.restaurant },
  { id: 'nap', name: 'Siesta', meta: '20 min', path: ICONS.dark },
] as const;

const soundOptions = (name: string, row = 44): string =>
  `<div role="radiogroup" aria-label="Sonido de aviso" style="display: flex; flex-direction: column">${ALERT_SOUNDS.map(
    (sound) =>
      `<label class="mn-radio" style="display: flex; inline-size: 100%; min-block-size: ${row}px"><input type="radio" name="${name}" value="${sound}"${sound === 'Alba' ? ' checked' : ''} /><span>${sound}</span></label>`,
  ).join('')}</div>`;

interface DialogBoxOptions {
  title: string;
  body?: string;
  /** Goes between the text and the actions: a list, a stepper… */
  content?: string;
  actions: string;
  /** Glyph above a centred title. */
  glyph?: string;
  dividers?: boolean;
  stacked?: boolean;
  /** Smaller type and padding, for dialogs inside a small screen. */
  compact?: boolean;
}

/** Dialog drawn in place with the type, spacing and colours of the real one. */
function dialogBox(o: DialogBoxOptions): string {
  const pad = o.compact ? 18 : 24;
  const line = o.dividers ? `<hr class="mn-divider" aria-hidden="true" data-dlg-divider style="margin-inline: -${pad}px; inline-size: calc(100% + ${pad * 2}px)" />` : '';
  const title = o.compact ? ' font-size: 1.12rem; line-height: 1.35; margin-block-end: 8px;' : '';
  return `
    <div style="box-sizing: border-box; inline-size: 100%; padding: ${pad}px; border-radius: ${o.compact ? '24px' : 'var(--mn-shape-xl)'}; background: var(--mn-color-surface-container-high); color: var(--mn-color-on-surface); box-shadow: var(--mn-elevation-3); text-align: start">
      ${o.glyph ? `<span class="mn-dialog-icon" aria-hidden="true">${icon(o.glyph, 24)}</span>` : ''}
      <div class="mn-dialog-title" style="${o.glyph ? 'text-align: center;' : ''}${title}">${o.title}</div>
      ${o.body ? `<p class="mn-dialog-body"${o.compact ? ' style="margin-block-end: 16px"' : ''}>${o.body}</p>` : ''}
      ${line}
      ${o.content ? `<div style="padding-block: ${o.dividers ? 8 : 0}px ${o.dividers ? 8 : 20}px">${o.content}</div>` : ''}
      ${line}
      <div class="mn-dialog-actions" style="${o.dividers ? 'padding-block-start: 16px;' : ''}${o.stacked ? 'flex-direction: column; align-items: stretch;' : ''}">${o.actions}</div>
    </div>`;
}

/**
 * Dimmed layer and dialog laid over a screen. Both come and go together; `away` is where the
 * dialog waits while it is closed and `at` the height (%) of its centre.
 */
function dialogOver(dialog: string, opts: { pad?: number; at?: number; away?: string; scale?: number } = {}): string {
  return `
    <div data-dlg-layer="scrim" data-doc-float style="--doc-away: 0 0; position: absolute; inset: 0; z-index: 2; background: ${SCRIM}"></div>
    <div data-dlg-layer="box" data-doc-float style="--doc-away: ${opts.away ?? '0 16px'}; --doc-away-scale: ${opts.scale ?? 0.9}; position: absolute; inset: auto 0; inset-block-start: ${opts.at ?? 50}%; z-index: 2; margin-inline: ${opts.pad ?? 20}px; transform: translateY(-50%)">${dialog}</div>`;
}

/** The timer behind every dialog of the page; `below` closes the screen. */
function timerScreen(below: string, opts: { ring?: number; title?: boolean } = {}): string {
  const ring = opts.ring ?? 164;
  return `
    ${opts.title === false ? '' : `<div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap; min-block-size: 40px"><span class="mn-title-large">Concentración</span>${iconBtn('Más opciones', ICONS.moreVert)}</div>`}
    <div style="position: relative; display: grid; place-items: center; margin-block: ${opts.title === false ? '4px 14px' : '10px 18px'}">
      <mn-progress variant="circular" wavy value="72" max="100" thick aria-label="Tiempo restante" size="${ring}px"></mn-progress>
      <span class="mn-stack" style="position: absolute; align-items: center; gap: 0"><span class="${ring > 140 ? 'mn-display-small' : 'mn-headline-small'} mn-tabular-nums">18:24</span><span class="mn-body-small mn-text-muted">de 25 min</span></span>
    </div>
    ${below}`;
}

const soundRow = (attrs = ''): string => `
  <button type="button" class="mn-list-item" ${attrs} style="inline-size: 100%; border-radius: 16px; background: var(--mn-color-surface-container)">
    ${icon(ICONS.notifications, 24)}
    <span class="mn-list-item-body"><span class="mn-list-item-headline">Sonido de aviso</span><span class="mn-list-item-supporting" data-dlg-sound>Alba</span></span>
    <span class="mn-list-item-trailing">${icon(ICONS.chevronRight, 20)}</span>
  </button>`;

/** Same three timers, as rows; `end` adds the control at the end of each one. */
const timerRows = (end: (timer: (typeof TIMERS)[number]) => string = () => ''): string =>
  TIMERS.map((timer) => `<div data-dlg-timer="${timer.id}">${glyphRow(timer.path, timer.name, timer.meta, end(timer))}</div>`).join('');

/** Fields of a new timer, shared by the picture and the real dialog. */
const timerForm = (id = ''): string => {
  const field = (key: string, label: string, control: (attrs: string) => string) =>
    `<div class="mn-field"><div class="mn-field-box">${control(`class="mn-field-input"${id ? ` id="${id}-${key}"` : ' tabindex="-1"'} aria-label="${label}"`)}<label class="mn-field-label"${id ? ` for="${id}-${key}"` : ''}>${label}</label></div></div>`;
  return `
    ${field('name', 'Nombre', (attrs) => `<input type="text" value="Lectura" placeholder=" " ${attrs} />`)}
    ${field('time', 'Duración', (attrs) => `<input type="text" value="40 min" placeholder=" " ${attrs} />`)}
    ${field('repeat', 'Repetir', (attrs) => `<select ${attrs}><option selected>Laborables</option><option>Cada día</option><option>Fines de semana</option></select>`)}
    ${field('sound', 'Sonido', (attrs) => `<select ${attrs}>${ALERT_SOUNDS.map((sound) => `<option${sound === 'Alba' ? ' selected' : ''}>${sound}</option>`).join('')}</select>`)}
    <label class="mn-switch mn-justify-between" style="display: flex; inline-size: 100%"><span class="mn-body-large">Vibrar al terminar</span><input type="checkbox" role="switch" checked${id ? '' : ' tabindex="-1"'} /></label>`;
};

const formHead = (close: string, title: string, save: string): string =>
  `<div class="mn-row" style="align-items: center; gap: 4px; flex-wrap: nowrap; margin-inline: -8px">${close}<span style="flex: 1 1 auto; min-inline-size: 0">${title}</span>${save}</div>`;

const durationStepper = (value: string, live = false): string => `
  <div class="mn-row" style="align-items: center; justify-content: center; gap: 16px; flex-wrap: nowrap">
    ${iconBtn('Quitar 5 minutos', ICONS.remove, { variant: 'tonal', attrs: live ? 'data-dlg-step="-5"' : 'tabindex="-1"' })}
    <span class="mn-stack" style="align-items: center; gap: 0; min-inline-size: 84px">${value}<span class="mn-body-small mn-text-muted">minutos</span></span>
    ${iconBtn('Añadir 5 minutos', ICONS.add, { variant: 'tonal', attrs: live ? 'data-dlg-step="5"' : 'tabindex="-1"' })}
  </div>`;

/** Chips that share a row in equal parts. */
const EQUAL_CHIP = 'flex: 1 1 0; min-inline-size: 0; justify-content: center; padding-inline: 4px; white-space: nowrap';

/* ── Hojas: un mapa con restaurantes cerca ────────────────────────────────── */

const NEARBY = [
  { id: 'mirador', name: 'Bistró Mirador', meta: 'Mediterráneo · 350 m', far: '350 m', photo: 'botanicalStudio', tags: 'open terrace booking' },
  { id: 'horno', name: 'Horno central', meta: 'Panadería · 500 m', far: '500 m', photo: 'artisanBread', tags: 'open cheap' },
  { id: 'tilo', name: 'Café Tilo', meta: 'Cafetería · 650 m', far: '650 m', photo: 'coffeePour', tags: 'open terrace cheap' },
  { id: 'te', name: 'Casa del té', meta: 'Té y dulces · 800 m', far: '800 m', photo: 'matchaCeremonial', tags: 'booking cheap' },
] as const satisfies ReadonlyArray<{ id: string; name: string; meta: string; far: string; photo: MediaKey; tags: string }>;

const PLACE_FILTERS = [
  ['open', 'Abierto ahora'],
  ['terrace', 'Con terraza'],
  ['booking', 'Admite reservas'],
  ['cheap', 'Menos de 20 €'],
] as const;

/** Street map: ground and streets take the theme's colours, park and water keep their own. */
function streetMap(opts: { pin?: boolean } = {}): string {
  const street = (d: string, width: number) => `<path d="${d}" style="fill: none; stroke: var(--mn-color-surface); stroke-width: ${width}; stroke-linecap: round"/>`;
  const spot = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="8" style="fill: var(--mn-color-tertiary); stroke: var(--mn-color-surface); stroke-width: 3"/>`;
  return `
    <svg viewBox="0 0 320 420" preserveAspectRatio="xMidYMin slice" aria-hidden="true" style="position: absolute; inset: 0; inline-size: 100%; block-size: 100%; background: var(--mn-color-surface-container-highest)">
      <path d="M206 -10C196 34 242 58 256 92C268 124 300 134 332 134V-10Z" style="fill: light-dark(#bfdceb, #1f3d4d)"/>
      <path d="M22 92H104V186H22Z" style="fill: light-dark(#cde5c8, #263f2b); stroke: light-dark(#cde5c8, #263f2b); stroke-width: 16; stroke-linejoin: round"/>
      ${[[38, 112], [66, 104], [88, 128], [44, 146], [74, 160], [94, 178], [30, 176]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" style="fill: light-dark(#a5cf9f, #3b6143)"/>`).join('')}
      ${street('M-10 62L176 30L232 -10', 7)}${street('M56 206L84 430', 7)}${street('M236 84L286 430', 7)}${street('M-10 300L330 262', 7)}${street('M-10 372L330 344', 7)}
      ${street('M-10 192L330 128', 15)}${street('M140 -10L190 430', 15)}
      ${spot(266, 226)}${spot(92, 268)}${spot(222, 316)}
      ${opts.pin === false ? '' : `<g transform="translate(159 118)"><path d="M0 40C-6 30-19 19-19 3A19 19 0 1 1 19 3C19 19 6 30 0 40Z" style="fill: var(--mn-color-primary); stroke: var(--mn-color-surface); stroke-width: 3; paint-order: stroke"/><g transform="translate(-10 -7) scale(.84)" style="fill: var(--mn-color-on-primary)"><path d="${ICONS.restaurant}"/></g></g>`}
    </svg>`;
}

const stillHandle = (margin: string): string =>
  `<span aria-hidden="true" style="display: block; inline-size: 32px; block-size: 4px; margin: ${margin}; border-radius: 2px; background: var(--mn-color-on-surface-variant); opacity: 0.4"></span>`;

/** Bottom sheet drawn in place over a screen. */
function bottomSheet(body: string, opts: { height?: number; handle?: string; padding?: string } = {}): string {
  return `
    <div style="position: absolute; inset-inline: 0; inset-block-end: 0; z-index: 2; ${opts.height ? `block-size: ${opts.height}px; ` : ''}box-sizing: border-box; overflow: hidden; padding: ${opts.padding ?? '0 18px 28px'}; border-radius: 28px 28px 0 0; background: var(--mn-color-surface-container-low); color: var(--mn-color-on-surface); box-shadow: 0 -1px 6px light-dark(rgb(0 0 0 / 0.16), rgb(0 0 0 / 0.5)); text-align: start">
      ${opts.handle ?? stillHandle('12px auto 14px')}
      ${body}
    </div>`;
}

const dimmed = `<div aria-hidden="true" style="position: absolute; inset: 0; z-index: 1; background: ${SCRIM}"></div>`;

/** Place card of the map app: name first, then what you can do, then the details. */
function placeDetails({ size = 's' }: { size?: 'xs' | 's' } = {}): string {
  const act = (label: string, path: string, variant: string) => stillButton(label, variant, size, size === 's' ? path : '');
  const photo = (key: MediaKey) => `<span style="flex: 1 1 0; min-inline-size: 0">${photoBlock(key, 64, { radius: 12 })}</span>`;
  return `
    <div class="mn-row mn-justify-between" style="align-items: flex-start; gap: 12px; flex-wrap: nowrap">
      <span class="mn-stack" style="gap: 1px; min-inline-size: 0"><span class="${size === 's' ? 'mn-title-large' : 'mn-title-medium'} mn-emphasized mn-truncate">Bistró Mirador</span><span class="${size === 's' ? 'mn-body-medium' : 'mn-body-small'} mn-text-muted">Mediterráneo · 350 m</span></span>
      <span class="mn-label-large" style="display: inline-flex; align-items: center; gap: 4px; padding-block-start: 5px">${icon(ICONS.star, 16)}4,7</span>
    </div>
    <div class="mn-row" style="gap: 8px; flex-wrap: nowrap; margin-block: 12px">${act('Reservar', ICONS.calendar, 'filled')}${act('Llamar', ICONS.call, 'tonal')}</div>
    <div class="mn-row" style="gap: 6px; flex-wrap: nowrap">${photo('botanicalStudio')}${photo('artisanBread')}${photo('coffeePour')}</div>
    <p class="${size === 's' ? 'mn-body-medium' : 'mn-body-small'}" style="margin: 14px 0 12px">Cocina de temporada y una terraza con vistas a la bahía.</p>
    <div class="mn-stack" style="gap: 6px">${amountRow('Hoy', '13:00 – 22:30')}${amountRow('Mañana', '13:00 – 23:00')}</div>`;
}

const checkRow = (label: string, checked: boolean, attrs = 'tabindex="-1"', row = 36): string =>
  `<label class="mn-checkbox" style="display: flex; gap: ${row < 40 ? 10 : 14}px; inline-size: 100%; min-block-size: ${row}px"><input type="checkbox" ${attrs}${checked ? ' checked' : ''} /><span class="mn-body-medium">${label}</span></label>`;

const filterChecks = (attrs?: (key: string) => string, row?: number, on = 2): string =>
  PLACE_FILTERS.map(([key, label], i) => checkRow(label, i < on, attrs?.(key), row)).join('');

/** Desktop window with the list of places and its filters in a side sheet. */
function sideScene(kind: 'end' | 'start' | 'modal' | 'detached', opts: { width?: number; height?: number; panel?: number } = {}): string {
  const side = opts.panel ?? 176;
  const over = kind === 'modal' || kind === 'detached';
  const list = `
    <div class="mn-stack" style="flex: 1 1 0; min-inline-size: 0; gap: 12px; padding: 18px 8px 18px 14px">
      <span class="mn-title-medium mn-emphasized">Cerca de ti</span>
      ${NEARBY.slice(0, 3).map((place) => mediaRow(place.photo, place.name, place.far, '', { size: 34 })).join('')}
    </div>`;
  const place = {
    end: 'border-inline-start: 1px solid var(--mn-color-outline-variant)',
    start: 'border-inline-end: 1px solid var(--mn-color-outline-variant)',
    modal: 'position: absolute; inset-block: 0; inset-inline-end: 0; z-index: 2; background: var(--mn-color-surface-container-low); border-start-start-radius: 20px; border-end-start-radius: 20px; box-shadow: var(--mn-elevation-1)',
    detached: 'position: absolute; inset-block: 12px; inset-inline-end: 12px; z-index: 2; background: var(--mn-color-surface-container-low); border-radius: 22px; box-shadow: var(--mn-elevation-2)',
  }[kind];
  const panel = `
    <div class="mn-stack" style="box-sizing: border-box; flex: 0 0 ${side}px; inline-size: ${side}px; gap: 2px; padding: 12px 8px 12px 16px; ${place}">
      <div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap; min-block-size: 32px"><span class="mn-title-medium mn-emphasized">Filtros</span>${kind === 'start' ? '' : iconBtn('Cerrar', ICONS.close, { size: 'xs', attrs: 'tabindex="-1"' })}</div>
      ${filterChecks(undefined, 32)}
      ${over ? `<div class="mn-row" style="justify-content: flex-end; gap: 4px; margin-block-start: auto; padding-inline-end: 8px">${stillButton('Aplicar', 'filled', 'xs')}</div>` : ''}
    </div>`;
  return `
    <div class="doc-mini-app doc-mini-app--window" aria-hidden="true" style="position: relative; flex-direction: row; max-inline-size: ${opts.width ?? 368}px; block-size: ${opts.height ?? 252}px; border-radius: 18px; background: var(--doc-demo-card); pointer-events: none">
      ${kind === 'start' ? panel + list : list + (kind === 'modal' ? dimmed : '') + panel}
    </div>`;
}

const sheetRow = (path: string, label: string): string =>
  `<div class="mn-row" style="align-items: center; gap: 16px; flex-wrap: nowrap; min-block-size: 44px"><span aria-hidden="true" style="display: inline-flex; color: var(--mn-color-on-surface-variant)">${icon(path, 22)}</span><span class="mn-body-large">${label}</span></div>`;

/** Four circles with a label, in equal columns. */
const bubbleRow = (bubbles: string, space: string): string => `<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); ${space}">${bubbles}</div>`;

const bubble = (body: string, label: string, tone = 'secondary'): string =>
  `<span class="mn-stack" style="align-items: center; gap: 6px"><span aria-hidden="true" style="display: grid; place-items: center; inline-size: 42px; block-size: 42px; border-radius: 50%; overflow: hidden; background: var(--mn-color-${tone}-container); color: var(--mn-color-on-${tone}-container)">${body}</span><span class="mn-label-small mn-text-muted">${label}</span></span>`;

const optionChips = (label: string, options: readonly string[], active: number): string => `
  <div class="mn-stack" style="gap: 8px">
    <span class="mn-label-large">${label}</span>
    <div class="mn-row" style="gap: 6px; flex-wrap: nowrap">${options.map((option, i) => `<span class="mn-chip" aria-pressed="${i === active}">${option}</span>`).join('')}</div>
  </div>`;

/* ============================================================================
 * Componentes
 * ========================================================================== */

export const SHARD_08_COMPONENTS: readonly ComponentDocDef[] = [
  {
    slug: 'dialogs',
    title: 'Diálogos',
    category: 'Contención',
    icon: ICONS.overlay,
    summary: 'Ventanas que piden una decisión antes de seguir.',
    keywords: ['dialog', 'modal', 'confirmDialog', 'morph', 'container transform', 'enhanceMorph', 'openMorph', 'fullscreen', 'closedby', 'alertdialog'],
    cssModule: 'overlays.min.css',
    cardPreview: `
      <div aria-hidden="true" style="pointer-events: none; inline-size: min(248px, 100%)">
        ${dialogBox({
          title: '¿Detener ahora?',
          body: 'Quedan 18 minutos.',
          actions: `${stillButton('Seguir', 'text', 'xs')}${stillButton('Detener', 'filled', 'xs')}`,
          compact: true,
        })}
      </div>
    `,
    heroPreview: '',
    overview: {
      introLead:
        'Un diálogo interrumpe para pedir una decisión o un dato, y se va en cuanto respondes.',
      introFigure: {
        preview: `
          <div aria-hidden="true" style="inline-size: 100%; pointer-events: none">
            ${appScreen(`<span class="mn-title-large">Temporizadores</span>${timerRows()}`, {
              width: 316,
              height: 332,
              gap: 16,
              padding: '18px',
              overlay: dialogOver(
                dialogBox({
                  title: '¿Borrar «Siesta»?',
                  body: 'No podrás recuperarlo.',
                  actions: `${stillButton('Cancelar')}${stillButton('Borrar', 'error')}`,
                }),
                { pad: 18, at: 63 },
              ),
            })}
          </div>
        `,
        caption: 'El fondo se oscurece: lo demás espera hasta que respondes.',
      },
      highlights: [
        'Básico para preguntas cortas; a pantalla completa para rellenar varios datos en el móvil.',
        'Crece con su contenido: solo texto, un icono o una lista de opciones.',
        'Se cierra con sus botones, con Escape o tocando fuera.',
        'Puede salir de una tarjeta o de un botón y volver a ellos al cerrarse.',
      ],
      examples: [
        {
          id: 'cmp-dlg-native',
          title: 'Tipos',
          description: 'El básico flota sobre la pantalla; el de pantalla completa la ocupa entera. Abre los dos.',
          preview: `
            ${markedRow(
                [
                  marked(
                    1,
                    slot(
                      304,
                      appScreen(timerScreen(soundRow('tabindex="-1"')), {
                        width: 304,
                        height: 420,
                        gap: 0,
                        overlay: dialogOver(
                          dialogBox({
                            title: 'Sonido de aviso',
                            content: soundOptions('cmp-dlg-type-tone', 40),
                            actions: `${stillButton('Cancelar')}${stillButton('Aceptar')}`,
                            dividers: true,
                          }),
                          { pad: 16, at: 55 },
                        ),
                      }),
                    ),
                  ),
                  marked(
                    2,
                    slot(
                      304,
                      appScreen(
                        `${formHead(
                          `<span class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s">${icon(ICONS.close, 24)}</span>`,
                          '<span class="mn-title-large">Temporizador</span>',
                          stillButton('Guardar'),
                        )}${timerForm()}`,
                        { width: 304, height: 420, gap: 14 },
                      ),
                    ),
                  ),
                ],
                '28px 40px',
                'flex-end',
                { still: true },
              )}
            <dialog id="cmp-dlg-nat" class="mn-dialog" closedby="any" aria-labelledby="cmp-dlg-nat-t" style="inline-size: 320px">
              <h2 id="cmp-dlg-nat-t" class="mn-dialog-title">Sonido de aviso</h2>
              ${DIVIDER}
              <div style="padding-block: 8px">${soundOptions('cmp-dlg-nat-tone', 48)}</div>
              ${DIVIDER}
              <div class="mn-dialog-actions" style="padding-block-start: 16px">${liveButton('Cancelar', 'text', 'data-dlg-close')}${liveButton('Aceptar', 'text', 'data-dlg-close="ok"')}</div>
            </dialog>
            <dialog id="cmp-dlg-fs" class="mn-dialog" closedby="any" data-mn-fullscreen aria-labelledby="cmp-dlg-fs-t" style="inline-size: 420px">
              <div class="mn-stack" style="gap: 16px">
                ${formHead(
                  `<button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s" data-dlg-close aria-label="Cerrar">${icon(ICONS.close, 24)}</button>`,
                  '<h2 id="cmp-dlg-fs-t" class="mn-title-large mn-m-0">Nuevo temporizador</h2>',
                  liveButton('Guardar', 'filled', 'data-dlg-close="ok"'),
                )}
                ${timerForm('cmp-dlg-fs')}
              </div>
            </dialog>
          `,
          controls: `
            <div class="mn-row" style="gap: 8px; flex-wrap: wrap; align-items: center">
              ${liveButton('Abrir básico', 'filled', 'id="cmp-dlg-nat-open"')}
              ${liveButton('Abrir a pantalla completa', 'tonal', 'id="cmp-dlg-fs-open"')}
            </div>
          `,
          legend: [
            { num: 1, label: 'Básico', detail: '· para una pregunta o una elección' },
            { num: 2, label: 'Pantalla completa', detail: '· en el móvil, para rellenar varios datos' },
          ],
          code: `<button type="button" class="mn-button" commandfor="sound" command="show-modal">
  Sonido de aviso
</button>

<!-- Básico -->
<dialog class="mn-dialog" id="sound" closedby="any" aria-labelledby="sound-title">
  <h2 class="mn-dialog-title" id="sound-title">Sonido de aviso</h2>
  <div class="mn-dialog-body">...</div>
  <div class="mn-dialog-actions">
    <button type="button" class="mn-button" data-mn-variant="text"
            commandfor="sound" command="close">Cancelar</button>
    <button type="button" class="mn-button" data-mn-variant="text"
            commandfor="sound" command="close" value="ok">Aceptar</button>
  </div>
</dialog>

<!-- A pantalla completa en el móvil; si hay más sitio, centrado -->
<dialog class="mn-dialog" id="timer" data-mn-fullscreen aria-labelledby="timer-title">
  ...
</dialog>`,
        },
        {
          id: 'cmp-dlg-alertdialog',
          title: 'Contenido',
          description: 'El título basta para muchas preguntas. Añade un icono o una lista solo si ayudan a decidir.',
          preview: `
            ${markedRow(
              [
                marked(
                  1,
                  slot(
                    288,
                    dialogBox({
                      title: '¿Detener ahora?',
                      body: 'Quedan 18 minutos. El tiempo hecho se guarda.',
                      actions: `${stillButton('Seguir')}${stillButton('Detener', 'filled')}`,
                    }),
                  ),
                ),
                marked(
                  2,
                  slot(
                    288,
                    dialogBox({
                      glyph: ICONS.volumeOff,
                      title: 'Sin sonido',
                      body: 'El móvil está en silencio y el aviso solo vibrará.',
                      actions: `${stillButton('Ahora no')}${stillButton('Activar sonido', 'filled')}`,
                    }),
                  ),
                ),
                marked(
                3,
                slot(
                  312,
                  dialogBox({
                    title: 'Sonido de aviso',
                    content: soundOptions('cmp-dlg-list-tone', 48),
                    actions: `${stillButton('Cancelar')}${stillButton('Aceptar')}`,
                    dividers: true,
                  }),
                ),
              ),
              ],
              '28px 40px',
              'center',
              { still: true, rows: [2, 1] },
            )}
          `,
          controls: `<label class="mn-switch" style="min-block-size: 40px"><input type="checkbox" role="switch" id="cmp-dlg-dividers-toggle" checked /> Divisores en la lista</label>`,
          legend: [
            { num: 1, label: 'Solo texto', detail: '· la pregunta y su consecuencia' },
            { num: 2, label: 'Con icono', detail: '· el título se centra debajo' },
            { num: 3, label: 'Con opciones', detail: '· los divisores separan la lista' },
          ],
          code: `<dialog class="mn-dialog" id="muted" closedby="any" aria-labelledby="muted-title">
  <!-- El icono centra el título -->
  <span class="mn-dialog-icon" aria-hidden="true"><svg>...</svg></span>
  <h2 class="mn-dialog-title" id="muted-title">Sin sonido</h2>
  <p class="mn-dialog-body">El móvil está en silencio y el aviso solo vibrará.</p>
  <div class="mn-dialog-actions">
    <button type="button" class="mn-button" data-mn-variant="text">Ahora no</button>
    <button type="button" class="mn-button" data-mn-variant="filled">Activar sonido</button>
  </div>
</dialog>

<!-- Antes y después de una lista, de borde a borde -->
<hr class="mn-divider" aria-hidden="true" />`,
        },
        {
          id: 'cmp-dlg-actions',
          title: 'Acciones',
          description: 'Dos respuestas cortas caben en una fila. Con tres, o con textos largos, se apilan.',
          preview: `
            ${markedRow(
                [
                  marked(
                    1,
                    slot(
                      288,
                      dialogBox({
                        title: '¿Guardar los cambios?',
                        body: '«Concentración» pasará a durar 30 minutos.',
                        actions: `${stillButton('Descartar')}${stillButton('Guardar', 'filled')}`,
                      }),
                    ),
                  ),
                  marked(
                    2,
                    slot(
                      288,
                      dialogBox({
                        title: '¿Guardar los cambios?',
                        body: '«Concentración» pasará a durar 30 minutos.',
                        actions: `${stillButton('Guardar', 'filled')}${stillButton('Guardar como nuevo', 'tonal')}${stillButton('Descartar')}`,
                        stacked: true,
                      }),
                    ),
                  ),
                ],
                '28px 40px',
                'center',
                { still: true },
              )}
          `,
          legend: [
            { num: 1, label: 'En fila', detail: '· la principal, al final' },
            { num: 2, label: 'Apiladas', detail: '· la principal, arriba' },
          ],
          code: `<div class="mn-dialog-actions">
  <button type="button" class="mn-button" data-mn-variant="text">Descartar</button>
  <button type="button" class="mn-button" data-mn-variant="filled">Guardar</button>
</div>

<!-- Apiladas, a todo el ancho -->
<div class="mn-dialog-actions" style="flex-direction: column; align-items: stretch">
  <button type="button" class="mn-button" data-mn-variant="filled">Guardar</button>
  <button type="button" class="mn-button" data-mn-variant="tonal">Guardar como nuevo</button>
  <button type="button" class="mn-button" data-mn-variant="text">Descartar</button>
</div>`,
        },
        {
          id: 'cmp-dlg-confirm',
          title: 'Pruébalo',
          description: 'Borra un temporizador: antes de perderlo, te pregunta. Si cancelas, todo sigue igual.',
          lang: 'TS',
          preview: `
            <div id="cmp-dlg-timers" style="inline-size: 400px; max-inline-size: 100%; margin-inline: auto">
              ${appCard(
                `<div class="mn-row mn-justify-between" style="align-items: center; min-block-size: 32px"><span class="mn-title-large">Temporizadores</span><span hidden data-dlg-restore>${liveButton('Recuperar', 'text', 'data-dlg-bring-back')}</span></div>
                ${timerRows((timer) => iconBtn(`Borrar ${timer.name}`, ICONS.delete, { attrs: `data-dlg-delete="${timer.id}"` }))}
                <p hidden data-dlg-empty class="mn-body-medium mn-text-muted" style="margin: 0; padding-block: 18px; text-align: center">No queda ninguno.</p>`,
                { width: 400, padding: '20px', gap: 14 },
              )}
            </div>
          `,
          code: `import { confirmDialog } from '@moni-labs/ui';

const ok = await confirmDialog({
  title: '¿Borrar «Pasta»?',
  body: 'No podrás recuperarlo.',
  confirmLabel: 'Borrar',
  cancelLabel: 'Cancelar',
  destructive: true,
});
if (ok) row.remove();`,
        },
        {
          id: 'cmp-dlg-open-close',
          title: 'Apertura',
          description: 'Tres maneras de entrar y salir. Responde en cada pantalla, o repite las tres a la vez.',
          preview: `
            <div id="cmp-dlg-motion">
              ${markedRow(
                (
                  [
                    ['0 16px', 0.9],
                    ['0 60%', 1],
                    ['0 0', 1],
                  ] as const
                ).map(([away, scale], i) =>
                  marked(
                    i + 1,
                    `<div data-dlg-scene style="inline-size: 232px; max-inline-size: 100%">${appScreen(
                      `<div data-dlg-under>${timerScreen(`<div style="display: grid; justify-items: center">${liveButton('Detener', 'tonal', 'data-dlg-open')}</div>`, { ring: 116, title: false })}</div>`,
                      {
                        width: 232,
                        height: 304,
                        gap: 0,
                        overlay: dialogOver(
                          dialogBox({
                            title: '¿Detener ahora?',
                            body: 'Quedan 18 minutos.',
                            actions: `<button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs" data-dlg-shut>Seguir</button><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="xs" data-dlg-shut>Detener</button>`,
                            compact: true,
                          }),
                          { pad: 14, at: 71, away, scale },
                        ),
                      },
                    )}</div>`,
                  ),
                ),
                '28px 24px',
              )}
            </div>
          `,
          controls: liveButton('Repetir las tres', 'tonal', 'id="cmp-dlg-replay"', ICONS.refresh),
          legend: [
            { num: 1, label: 'Por defecto', detail: '· crece mientras aparece' },
            { num: 2, label: 'Desde abajo', detail: '· sube hasta el centro' },
            { num: 3, label: 'Fundido', detail: '· aparece sin moverse' },
          ],
          code: `<dialog class="mn-dialog from-below">...</dialog>

<style>
  /* La entrada ya viene hecha: aquí solo cambia de dónde sale */
  .from-below[open] {
    @starting-style { scale: 1; translate: 0 60%; }
  }
  .fade[open] {
    @starting-style { scale: 1; translate: none; }
  }
</style>`,
        },
        {
          id: 'cmp-dlg-morph-sec',
          title: 'Desde una tarjeta',
          description: 'Toca la tarjeta: crece hasta ser el diálogo y, al guardar, vuelve a su sitio con el dato nuevo.',
          preview: `
            ${fromTo(
              `<button type="button" class="mn-card" data-mn-variant="filled" data-mn-interactive id="cmp-dlg-morph-btn" style="inline-size: 208px; padding: 20px; gap: 24px; text-align: start">
                <span aria-hidden="true" style="display: grid; place-items: center; inline-size: 40px; block-size: 40px; border-radius: 12px; background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container)">${icon(ICONS.schedule, 22)}</span>
                <span class="mn-stack" style="gap: 2px"><span class="mn-title-medium">Concentración</span><span class="mn-headline-medium mn-tabular-nums"><span data-dlg-minutes>25</span> min</span></span>
              </button>`,
              slot(
                300,
                `<div aria-hidden="true" style="pointer-events: none">${dialogBox({
                  title: 'Concentración',
                  content: durationStepper('<span class="mn-display-medium mn-tabular-nums">30</span>'),
                  actions: `${stillButton('Cancelar')}${stillButton('Guardar', 'filled')}`,
                })}</div>`,
              ),
            )}
            <dialog id="cmp-dlg-morph" class="mn-dialog" closedby="any" aria-labelledby="cmp-dlg-morph-t" style="inline-size: 320px">
              <h2 id="cmp-dlg-morph-t" class="mn-dialog-title">Concentración</h2>
              <div style="padding-block-end: 24px">${durationStepper('<span class="mn-display-medium mn-tabular-nums" id="cmp-dlg-morph-min" aria-live="polite">25</span>', true)}</div>
              <div class="mn-dialog-actions">
                <button type="button" class="mn-button" data-mn-variant="text" commandfor="cmp-dlg-morph" command="close">Cancelar</button>
                <button type="button" class="mn-button" data-mn-variant="filled" id="cmp-dlg-morph-save" commandfor="cmp-dlg-morph" command="close">Guardar</button>
              </div>
            </dialog>
          `,
          legend: [
            { num: 1, label: 'La tarjeta', detail: '· de aquí sale y aquí vuelve' },
            { num: 2, label: 'El diálogo', detail: '· cambia la duración y guarda' },
          ],
          code: `<button type="button" class="mn-card" data-mn-interactive data-mn-morph-for="focus">
  Concentración · 25 min
</button>

<dialog class="mn-dialog" id="focus" data-mn-blur-content closedby="any"
        aria-labelledby="focus-title">
  <h2 class="mn-dialog-title" id="focus-title">Concentración</h2>
  <div class="mn-dialog-body">...</div>
  <div class="mn-dialog-actions">
    <button type="button" class="mn-button" commandfor="focus" command="close">Guardar</button>
  </div>
</dialog>`,
        },
        {
          id: 'cmp-dlg-morph-popover',
          title: 'Desde un botón',
          backdrop: 'sheet',
          description: 'Para elecciones rápidas: el botón se abre en un panel, sin oscurecer lo demás.',
          preview: `
            ${fromTo(
              appCard(
                `<div class="mn-stack" style="align-items: center; gap: 14px">
                  <span class="mn-stack" style="align-items: center; gap: 0"><span class="mn-display-medium mn-tabular-nums" id="cmp-mm-time">18:24</span><span class="mn-body-medium mn-text-muted">Concentración</span></span>
                  ${liveButton('Añadir tiempo', 'tonal', 'id="cmp-mm-btn-trigger"', ICONS.add)}
                </div>`,
                { width: 232, padding: '24px 20px' },
              ),
              slot(
                260,
                `<div aria-hidden="true" class="mn-stack" style="gap: 14px; padding: 18px 20px 20px; border-radius: 24px; background: var(--mn-color-surface-container-high); box-shadow: var(--mn-elevation-3); pointer-events: none">
                  <span class="mn-title-medium">¿Cuánto más?</span>
                  <div class="mn-row" style="gap: 8px; flex-wrap: nowrap">${[1, 5, 10].map((n) => `<span class="mn-chip" style="${EQUAL_CHIP}">${n} min</span>`).join('')}</div>
                </div>`,
              ),
            )}
            <div id="cmp-mm-btn-surface" class="mn-card" popover style="inline-size: 260px; padding: 18px 20px 20px; gap: 14px; border-radius: 24px; background: var(--mn-color-surface-container-high); box-shadow: var(--mn-elevation-3)">
              <span class="mn-title-medium">¿Cuánto más?</span>
              <div class="mn-row" style="gap: 8px; flex-wrap: nowrap">${[1, 5, 10].map((n) => `<button type="button" class="mn-chip" style="${EQUAL_CHIP}" data-mm-add="${n}">${n} min</button>`).join('')}</div>
            </div>
          `,
          legend: [
            { num: 1, label: 'El botón', detail: '· se transforma al pulsarlo' },
            { num: 2, label: 'El panel', detail: '· se cierra al elegir o tocar fuera' },
          ],
          code: `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-morph-for="more-time">
  Añadir tiempo
</button>

<div class="mn-card" id="more-time" popover>
  <span class="mn-title-medium">¿Cuánto más?</span>
  <button type="button" class="mn-chip" popovertarget="more-time" popovertargetaction="hide">
    5 min
  </button>
</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Di qué va a pasar',
          caption: 'El título lo pregunta y el botón lo nombra: se entiende de un vistazo.',
          preview: slot(
            312,
            dialogBox({
              title: '¿Borrar «Siesta»?',
              body: 'No podrás recuperarlo.',
              actions: `${stillButton('Cancelar')}${stillButton('Borrar', 'error')}`,
            }),
          ),
        },
        {
          kind: 'dont',
          title: 'No preguntes «¿Estás seguro?»',
          caption: 'Con Sí y No hay que volver a leer para saber qué se está aceptando.',
          preview: slot(
            312,
            dialogBox({
              title: '¿Estás seguro?',
              body: 'Esta acción no se puede deshacer.',
              actions: `${stillButton('No')}${stillButton('Sí', 'filled')}`,
            }),
          ),
        },
        {
          kind: 'do',
          title: 'Deja la acción principal al final',
          caption: 'Cancelar va justo antes. Si nunca se mueven, la mano aprende dónde están.',
          preview: slot(
            312,
            dialogBox({
              title: '¿Guardar los cambios?',
              body: 'La duración pasará a 30 minutos.',
              actions: `${stillButton('Cancelar')}${stillButton('Guardar', 'filled')}`,
            }),
          ),
        },
        {
          kind: 'dont',
          title: 'No cambies los botones de sitio',
          caption: 'Quien responde de memoria acaba pulsando lo contrario.',
          preview: slot(
            312,
            dialogBox({
              title: '¿Guardar los cambios?',
              body: 'La duración pasará a 30 minutos.',
              actions: `${stillButton('Guardar', 'filled')}${stillButton('Cancelar')}`,
            }),
          ),
        },
        {
          kind: 'do',
          title: 'Informa sin interrumpir',
          caption: 'Un snackbar cuenta que todo ha ido bien y se va solo.',
          preview: appScreen(`<span class="mn-title-large">Temporizadores</span>${timerRows()}`, {
            width: 304,
            height: 312,
            gap: 14,
            overlay: snackAt('Temporizador guardado'),
          }),
        },
        {
          kind: 'dont',
          title: 'No abras un diálogo solo para informar',
          caption: 'Obliga a pulsar Aceptar para volver a lo que se estaba haciendo.',
          preview: appScreen(`<span class="mn-title-large">Temporizadores</span>${timerRows()}`, {
            width: 304,
            height: 312,
            gap: 14,
            overlay: dialogOver(
              dialogBox({
                title: 'Todo listo',
                body: 'El temporizador se ha guardado.',
                actions: stillButton('Aceptar'),
              }),
              { pad: 20, at: 65 },
            ),
          }),
        },
      ],
    },
    develop: {
      intro:
        'El diálogo es un `<dialog>` con sus clases, y un botón con `commandfor` lo abre. Para una pregunta rápida basta con `confirmDialog()`.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<button type="button" class="mn-button" commandfor="delete-file" command="show-modal">
  Eliminar
</button>

<dialog class="mn-dialog" id="delete-file" closedby="any" aria-labelledby="delete-title">
  <h2 class="mn-dialog-title" id="delete-title">¿Eliminar el archivo?</h2>
  <p class="mn-dialog-body">Se moverá a la papelera.</p>
  <div class="mn-dialog-actions">
    <button type="button" class="mn-button" data-mn-variant="text"
            commandfor="delete-file" command="close">Cancelar</button>
    <button type="button" class="mn-button"
            commandfor="delete-file" command="close" value="yes">Eliminar</button>
  </div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'Una pregunta',
          lang: 'TS',
          code: `import { confirmDialog } from '@moni-labs/ui';

const isSure = await confirmDialog({
  title: '¿Eliminar el archivo?',
  body: 'Se moverá a la papelera.',
  confirmLabel: 'Eliminar',
  destructive: true,
});`,
        },
        {
          label: 'Desde un botón',
          lang: 'HTML',
          code: `<button type="button" class="mn-button" data-mn-morph-for="new-note">Nueva nota</button>

<dialog class="mn-dialog" id="new-note" closedby="any" aria-labelledby="note-title">
  <h2 class="mn-dialog-title" id="note-title">Nueva nota</h2>
  <div class="mn-dialog-body">...</div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
      ],
      examples: [
        {
          title: 'Saber qué se ha elegido',
          description:
            '`returnValue` es el `value` del botón que lo cierra. No se borra al abrirlo otra vez: vacíalo después de leerlo.',
          lang: 'TS',
          code: `const dialog = document.querySelector<HTMLDialogElement>('#delete-file')!;

dialog.addEventListener('close', () => {
  if (dialog.returnValue === 'yes') deleteFile();
  dialog.returnValue = '';
});`,
        },
        {
          title: 'Una pregunta que hay que responder',
          description: 'Con `closedby="none"` solo lo cierran sus botones. `role="alertdialog"` hace que un lector de pantalla lea también el texto.',
          lang: 'HTML',
          code: `<dialog class="mn-dialog" id="full" role="alertdialog" closedby="none"
        aria-labelledby="full-title" aria-describedby="full-text">
  <h2 class="mn-dialog-title" id="full-title">No queda espacio</h2>
  <p class="mn-dialog-body" id="full-text">Borra algo para seguir grabando.</p>
  <div class="mn-dialog-actions">
    <button type="button" class="mn-button"
            commandfor="full" command="close">Liberar espacio</button>
  </div>
</dialog>`,
        },
        {
          title: 'A pantalla completa en el móvil',
          description: 'Para rellenar varios datos. Cerrar y Guardar van arriba, en la misma fila que el título.',
          lang: 'HTML',
          code: `<dialog class="mn-dialog" id="timer" data-mn-fullscreen aria-labelledby="timer-title">
  <div class="mn-row" style="align-items: center; margin-block-end: 16px">
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            commandfor="timer" command="close" aria-label="Cerrar">
      <svg viewBox="0 0 24 24" aria-hidden="true">...</svg>
    </button>
    <h2 class="mn-title-large mn-m-0 mn-grow" id="timer-title">Nuevo temporizador</h2>
    <button type="button" class="mn-button" commandfor="timer" command="close" value="save">
      Guardar
    </button>
  </div>
  <div class="mn-dialog-body">...</div>
</dialog>`,
        },
        {
          title: 'Un panel al lado del botón',
          description: 'Con `data-mn-placement`, lo que se abre se queda junto al botón en vez de taparlo.',
          lang: 'HTML',
          code: `<button type="button" class="mn-button" data-mn-morph-for="quick-note">Nueva nota</button>

<div class="mn-card" id="quick-note" data-mn-placement="top-start" popover>
  <strong class="mn-title-medium mn-emphasized">Nota rápida</strong>
  <p class="mn-body-small mn-text-muted">Se cierra con Escape o al tocar fuera.</p>
</div>`,
        },
        {
          title: 'Abrirlo desde el código',
          description: '`openMorph()` lo hace salir de cualquier elemento, y vuelve a él al cerrarse.',
          lang: 'TS',
          code: `import { openMorph } from '@moni-labs/ui';

const card = document.querySelector<HTMLElement>('#trip')!;
const dialog = document.querySelector<HTMLDialogElement>('#trip-details')!;

openMorph(card, dialog, { blurContent: true });
dialog.close(); // vuelve a la tarjeta`,
        },
        {
          title: 'En React',
          lang: 'TSX',
          code: `import { Button, Dialog } from '@moni-labs/ui-react';
import { useState } from 'react';

export function DeleteFile({ onDelete }: { onDelete: () => void }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Eliminar</Button>
      <Dialog
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="¿Eliminar el archivo?"
        actions={
          <>
            <Button variant="text" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button onClick={onDelete}>Eliminar</Button>
          </>
        }
      >
        Se moverá a la papelera.
      </Dialog>
    </>
  );
}`,
        },
        {
          title: 'En Vue',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Button, Dialog } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const isOpen = ref(false);
const emit = defineEmits<{ delete: [] }>();
</script>

<template>
  <Button @click="isOpen = true">Eliminar</Button>
  <Dialog v-model="isOpen" title="¿Eliminar el archivo?">
    Se moverá a la papelera.
    <template #actions>
      <Button variant="text" @click="isOpen = false">Cancelar</Button>
      <Button @click="emit('delete')">Eliminar</Button>
    </template>
  </Dialog>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-dialog', type: 'clase', description: 'El diálogo, en un <dialog>. Se abre con un botón o con `showModal()`.' },
        { name: '.mn-dialog-icon / .mn-dialog-title / .mn-dialog-body / .mn-dialog-actions', type: 'clase', description: 'Sus partes, en este orden: el icono, el título, el texto y los botones. Pon solo las que necesites.' },
        { name: 'commandfor / command', type: 'id / "show-modal" | "close" | "request-close"', description: 'En un botón. El diálogo al que se refiere y lo que hace con él. `request-close` pregunta antes, con `cancel`.' },
        { name: 'closedby', type: '"any" | "closerequest" | "none"', defaultVal: '"closerequest"', description: 'En .mn-dialog. Lo que lo cierra además de sus botones: también pulsar fuera, solo Escape, o nada.' },
        { name: 'data-mn-fullscreen', type: 'booleano', description: 'En .mn-dialog. Ocupa toda la pantalla si la ventana mide menos de 600px.' },
        { name: 'data-mn-morph-for', type: 'id', description: 'En un botón o una tarjeta. El <dialog> o el panel que sale de él.' },
        { name: 'data-mn-placement', type: '"bottom-start" | "bottom-end" | "top-start" | "top-end"', description: 'En lo que sale de un botón. Va a su lado, en vez de en el centro de la ventana o encima del botón.' },
        { name: 'data-mn-blur-content', type: 'booleano', description: 'En lo que sale de un botón. El contenido se enfoca mientras crece.' },
        { name: 'data-mn-hide-trigger', type: 'booleano', description: 'En lo que sale de un botón. El botón no se ve mientras está abierto.' },
        { name: 'data-mn-no-scroll-lock', type: 'booleano', description: 'En <body>. En pantallas táctiles, la página se puede desplazar aunque haya un diálogo abierto.' },
      ],
      jsApi: [
        { name: 'confirmDialog(options)', type: 'Promise<boolean>', description: 'Pregunta algo y espera la respuesta: `true` con el botón que acepta y `false` de cualquier otra manera. Opciones: `title`, `body`, `confirmLabel`, `cancelLabel` y `destructive`.' },
        { name: 'enhanceMorph(trigger, options?)', type: '() => void', description: 'Un botón, una tarjeta o un FAB se convierte en lo que abre. Opciones: `target`, `placement`, `blurContent` y `hideTrigger`. Devuelve cómo quitarlo.' },
        { name: 'openMorph(trigger, target, options?)', type: '() => void', description: 'Lo abre en ese momento. Opciones: `placement`, `blurContent` y `hideTrigger`. Devuelve cómo deshacerlo, por si quitas de la página lo que has abierto.' },
      ],
      events: [
        { name: 'cancel', type: 'Event', description: 'Va a cerrarse porque se ha pulsado Escape o fuera. Con `preventDefault()` se queda abierto.' },
        { name: 'close', type: 'Event', description: 'Se ha cerrado. `returnValue` dice con qué botón.' },
      ],
      notes: [
        'Los navegadores actuales entienden `commandfor` y `closedby` sin JavaScript; `enhanceAll()` los hace funcionar también en los anteriores.',
        'Si el texto no cabe, se desplaza solo `.mn-dialog-body`: el título y los botones se quedan a la vista.',
        'Un calendario o un reloj con `confirm` puede ir solo dentro de un `.mn-dialog`.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía del diálogo',
        caption: 'Entre 280 y 560px de ancho, con 24px alrededor y esquinas de 28px. Lo de detrás se oscurece un 32%.',
        markup: `<svg viewBox="0 -12 680 304" role="img" aria-label="Diálogo de 280 a 560 píxeles de ancho sobre un fondo oscurecido: caja, título, texto y botones, con sus separaciones">
          <defs>
            <clipPath id="dlg-anat-clip"><rect x="148" y="54" width="384" height="202" rx="28"/></clipPath>
          </defs>
          <rect x="24" y="34" width="632" height="242" rx="20" fill="var(--mn-color-scrim)" opacity="0.3"/>
          <line x1="148" y1="22" x2="532" y2="22" stroke="var(--mn-color-on-surface)" stroke-width="1.4"/>
          <line x1="148" y1="17" x2="148" y2="27" stroke="var(--mn-color-on-surface)" stroke-width="1.4"/>
          <line x1="532" y1="17" x2="532" y2="27" stroke="var(--mn-color-on-surface)" stroke-width="1.4"/>
          <text x="340" y="15" text-anchor="middle" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="11.5" font-weight="600">280 – 560 px</text>
          <g clip-path="url(#dlg-anat-clip)">
            <rect x="148" y="54" width="384" height="202" fill="var(--mn-color-surface-container-high)"/>
            <rect x="148" y="54" width="24" height="202" fill="var(--mn-color-primary)" opacity="0.14"/>
            <rect x="508" y="54" width="24" height="202" fill="var(--mn-color-primary)" opacity="0.14"/>
            <rect x="148" y="54" width="384" height="22" fill="var(--mn-color-primary)" opacity="0.14"/>
            <rect x="148" y="234" width="384" height="22" fill="var(--mn-color-primary)" opacity="0.14"/>
            <rect x="172" y="106" width="336" height="14" fill="var(--mn-color-tertiary)" opacity="0.22"/>
            <rect x="172" y="168" width="336" height="24" fill="var(--mn-color-tertiary)" opacity="0.22"/>
            <line x1="148" y1="106" x2="532" y2="106" stroke="var(--mn-color-outline-variant)" stroke-width="1.2"/>
            <line x1="148" y1="192" x2="532" y2="192" stroke="var(--mn-color-outline-variant)" stroke-width="1.2"/>
          </g>
          <rect x="148" y="54" width="384" height="202" rx="28" fill="none" stroke="var(--mn-color-primary)" stroke-width="1.6"/>
          <text x="174" y="96" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="20" font-weight="600">Título del diálogo</text>
          <text x="174" y="140" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="13">Una o dos frases que dicen qué va</text>
          <text x="174" y="158" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="13">a pasar si se acepta.</text>
          <rect x="336" y="198" width="76" height="34" rx="17" fill="transparent"/>
          <text x="374" y="219" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-plain)" font-size="12.5" font-weight="600">Cancelar</text>
          <rect x="412" y="198" width="8" height="34" fill="var(--mn-color-tertiary)" opacity="0.32"/>
          <rect x="420" y="198" width="88" height="34" rx="17" fill="var(--mn-color-primary)"/>
          <text x="464" y="219" text-anchor="middle" fill="var(--mn-color-on-primary)" font-family="var(--mn-font-plain)" font-size="12.5" font-weight="600">Aceptar</text>
          <text x="84" y="196" text-anchor="middle" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="11" font-weight="600">32%</text>
          <text x="160" y="138" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="9.5" font-weight="700">24</text>
          <text x="498" y="116" text-anchor="end" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="9.5" font-weight="700">16px</text>
          <text x="498" y="183" text-anchor="end" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="9.5" font-weight="700">24px</text>
          <line x1="94" y1="68" x2="152" y2="68" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgCallout(82, 68, 1)}
          <line x1="94" y1="158" x2="122" y2="158" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgCallout(82, 158, 2)}
          <line x1="532" y1="96" x2="584" y2="96" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgCallout(596, 96, 3)}
          <line x1="508" y1="154" x2="584" y2="154" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgCallout(596, 154, 4)}
          <line x1="508" y1="213" x2="584" y2="213" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgCallout(596, 213, 5)}
        </svg>`,
        parts: [
          { num: 1, label: 'Caja', detail: '· 24px alrededor y esquinas de 28px' },
          { num: 2, label: 'Fondo', detail: '· se oscurece un 32% y no responde' },
          { num: 3, label: 'Título', detail: '· headline-small, con 16px debajo' },
          { num: 4, label: 'Texto', detail: '· body-medium, con 24px debajo' },
          { num: 5, label: 'Botones', detail: '· al final, con 8px entre ellos' },
        ],
      },
      measurements: [
        { property: 'Ancho', tokenOrAttr: '.mn-dialog', value: '280–560px', note: 'Con 16px libres a cada lado de la ventana' },
        { property: 'Alto', tokenOrAttr: '.mn-dialog', value: 'el de su contenido', note: 'Como mucho, el de la ventana menos 32px' },
        { property: 'Alrededor', tokenOrAttr: 'padding', value: '24px', note: 'A pantalla completa, 16px' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-xl', value: '28px', note: 'A pantalla completa, 0' },
        { property: 'Icono', tokenOrAttr: '.mn-dialog-icon', value: '24px', note: 'Con 16px debajo' },
        { property: 'Del título al texto', tokenOrAttr: '.mn-dialog-title', value: '16px' },
        { property: 'Del texto a los botones', tokenOrAttr: '.mn-dialog-body', value: '24px' },
        { property: 'Entre los botones', tokenOrAttr: '.mn-dialog-actions', value: '8px', note: 'Si no caben en una fila, se apilan, con el último arriba' },
      ],
      tokens: [
        { property: 'Fondo', tokenOrAttr: '--mn-color-surface-container-high', value: 'color' },
        { property: 'Sombra', tokenOrAttr: '--mn-elevation-3', value: 'nivel 3' },
        { property: 'Lo de detrás', tokenOrAttr: '--mn-color-scrim', value: '32%' },
        { property: 'Icono', tokenOrAttr: '--mn-color-secondary', value: 'color' },
        { property: 'Título', tokenOrAttr: '--mn-type-headline-small-size', value: '24px', note: 'En --mn-color-on-surface' },
        { property: 'Texto', tokenOrAttr: '--mn-type-body-medium-size', value: '14px', note: 'En --mn-color-on-surface-variant' },
        { property: 'Líneas al desplazar el texto', tokenOrAttr: '--mn-color-outline-variant', value: '1px', note: 'En el lado en el que queda algo por leer' },
      ],
      states: [
        { property: 'Al abrirse', tokenOrAttr: '--mn-motion-spatial-default', value: '373ms', note: 'Crece desde el 90% y sube 16px' },
        { property: 'Al cerrarse', tokenOrAttr: '--mn-motion-effects-fast', value: '121ms' },
        { property: 'Desde un botón', tokenOrAttr: '[data-mn-morph]', value: '373ms / 326ms', note: 'Al salir y al volver, con la forma y el color del botón' },
        { property: 'A pantalla completa', tokenOrAttr: '[data-mn-fullscreen]', value: '< 600px', note: 'Según el ancho de la ventana' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'En lugar de la sombra' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Recorre lo que hay en el diálogo, sin salir de él.' },
        { keys: 'Escape', action: 'Lo cierra, salvo con `closedby="none"`. Si hay un menú abierto dentro, primero cierra el menú.' },
        { keys: 'Enter / Espacio', action: 'Pulsa el botón que tiene el foco.' },
      ],
      focus: [
        'Al abrirse, el foco va a su primer control o al que lleve `autofocus`. En `confirmDialog()`, a Cancelar.',
        'Al cerrarse, el foco vuelve a donde estaba. Lo de detrás no responde mientras está abierto.',
      ],
      aria: [
        { part: 'Diálogo', role: 'dialog', attributes: 'aria-labelledby, aria-describedby', state: 'open' },
        { part: 'Pregunta que hay que responder', role: 'alertdialog', attributes: 'aria-labelledby, aria-describedby', state: 'open' },
        { part: 'Botón del que sale', role: 'button', attributes: 'aria-haspopup="dialog", aria-controls', state: 'aria-expanded, si abre un panel' },
      ],
      touchAndContrast: [
        'Los botones se pueden tocar en 48px, aunque midan 40.',
        'Al llegar al final del texto, la página de detrás no se desplaza.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, nada crece ni se desplaza: aparece y desaparece en su sitio.',
      verified: [
        'La respuesta de `confirmDialog()`, el foco al abrirse y al cerrarse, y la salida desde un botón, en Chromium, Firefox y WebKit (scripts/browser-checks/overlays.ts).',
        'Los botones con `commandfor` y `closedby="none"` donde el navegador no los conoce (tests/commands.test.ts).',
      ],
      considerations: [
        'Pon siempre un título y enlázalo con `aria-labelledby`. Si no se ve ninguno, usa `aria-label`.',
        'No abras un diálogo sobre otro. Para algo largo, usa una hoja o una pantalla entera.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'dialog',
    workbenchStory: 'dialog',
    mount: (container, tab) => {
      const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
      const t = (es: string, en: string) => (isEn ? en : es);
      const find = <T extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<T>(selector);
      const cleanups: Array<() => void> = [];
      const on = (el: EventTarget | null | undefined, type: string, fn: (e: Event) => void) => {
        el?.addEventListener(type, fn);
        cleanups.push(() => el?.removeEventListener(type, fn));
      };
      const pickedSound = (group: string) => find<HTMLInputElement>(`input[name="${group}"]:checked`)?.value ?? '';

      // Screens with a dialog inside: its buttons, the dimmed area and Escape close it; the screen opens it again
      const isOpen = (scene: HTMLElement) => !scene.querySelector('[data-dlg-layer="box"]')?.hasAttribute('data-doc-away');
      const setOpen = (scene: HTMLElement, open: boolean, focus = true) => {
        for (const layer of scene.querySelectorAll('[data-dlg-layer]')) layer.toggleAttribute('data-doc-away', !open);
        const under = scene.querySelector<HTMLElement>('[data-dlg-under]');
        if (under) under.inert = open;
        if (!focus) return;
        const target = open
          ? scene.querySelector<HTMLElement>('[data-dlg-layer="box"] :is(input:checked, [data-dlg-shut])')
          : scene.querySelector<HTMLElement>('[data-dlg-open]');
        // A hidden element takes no focus: wait until the change of state is painted
        requestAnimationFrame(() => requestAnimationFrame(() => target?.focus({ preventScroll: true })));
      };
      for (const scene of container.querySelectorAll<HTMLElement>('[data-dlg-scene]')) {
        setOpen(scene, true, false);
        on(scene, 'click', (e) => {
          const target = e.target as Element;
          const shut = target.closest('[data-dlg-shut]');
          if (shut || target.closest('[data-dlg-layer="scrim"]')) setOpen(scene, false);
          else if (target.closest('[data-dlg-open]')) setOpen(scene, true);
        });
        on(scene, 'keydown', (e) => {
          if ((e as KeyboardEvent).key === 'Escape' && isOpen(scene)) setOpen(scene, false);
        });
      }

      if (tab !== 'resumen') return () => cleanups.forEach((fn) => fn());

      // Real dialogs
      const sound = find<HTMLDialogElement>('#cmp-dlg-nat');
      const form = find<HTMLDialogElement>('#cmp-dlg-fs');
      const morph = find<HTMLDialogElement>('#cmp-dlg-morph');
      on(find('#cmp-dlg-nat-open'), 'click', () => sound?.showModal());
      on(find('#cmp-dlg-fs-open'), 'click', () => form?.showModal());
      for (const dialog of [sound, form]) {
        on(dialog, 'click', (e) => {
          const button = (e.target as Element).closest('[data-dlg-close]');
          if (button) dialog?.close(button.getAttribute('data-dlg-close') ?? '');
        });
      }
      const report = (dialog: HTMLDialogElement | null, text: () => string) =>
        on(dialog, 'close', () => {
          if (dialog?.returnValue === 'ok') showSnackbar(text(), { durationMs: 2200 });
          if (dialog) dialog.returnValue = '';
        });
      report(sound, () => t(`Sonido de aviso: ${pickedSound('cmp-dlg-nat-tone')}`, `Alert sound: ${pickedSound('cmp-dlg-nat-tone')}`));
      report(form, () => t('Temporizador guardado', 'Timer saved'));
      cleanups.push(() => [sound, form].forEach((dialog) => dialog?.open && dialog.close()));

      // Dividers around the list
      on(find('#cmp-dlg-dividers-toggle'), 'change', (e) => {
        const shown = (e.target as HTMLInputElement).checked;
        for (const line of container.querySelectorAll<HTMLElement>('#cmp-dlg-alertdialog [data-dlg-divider]')) line.style.opacity = shown ? '' : '0';
      });

      // Delete with a question first
      const timers = find('#cmp-dlg-timers');
      const rows = Array.from(timers?.querySelectorAll<HTMLElement>('[data-dlg-timer]') ?? []);
      const syncTimers = () => {
        const left = rows.filter((row) => !row.hidden).length;
        const empty = timers?.querySelector<HTMLElement>('[data-dlg-empty]');
        const restore = timers?.querySelector<HTMLElement>('[data-dlg-restore]');
        if (empty) empty.hidden = left > 0;
        if (restore) restore.hidden = left === rows.length;
      };
      on(timers, 'click', async (e) => {
        const target = e.target as Element;
        if (target.closest('[data-dlg-bring-back]')) {
          for (const row of rows) row.hidden = false;
          syncTimers();
          return;
        }
        const row = target.closest('[data-dlg-delete]')?.closest<HTMLElement>('[data-dlg-timer]');
        if (!row) return;
        const name = row.querySelector('.mn-title-small')?.textContent ?? '';
        const ok = await confirmDialog({
          title: t(`¿Borrar «${name}»?`, `Delete “${name}”?`),
          body: t('No podrás recuperarlo.', 'You won’t be able to get it back.'),
          confirmLabel: t('Borrar', 'Delete'),
          cancelLabel: t('Cancelar', 'Cancel'),
          destructive: true,
        });
        if (!ok) return;
        row.hidden = true;
        syncTimers();
      });

      // Replay the three ways in and out together
      const motion = Array.from(container.querySelectorAll<HTMLElement>('#cmp-dlg-motion [data-dlg-scene]'));
      let replay: ReturnType<typeof setTimeout> | undefined;
      on(find('#cmp-dlg-replay'), 'click', () => {
        clearTimeout(replay);
        for (const scene of motion) setOpen(scene, false, false);
        replay = setTimeout(() => motion.forEach((scene) => setOpen(scene, true, false)), 520);
      });
      cleanups.push(() => clearTimeout(replay));

      // From a card: the dialog edits what the card shows
      const card = find('#cmp-dlg-morph-btn');
      const cardMinutes = card?.querySelector('[data-dlg-minutes]');
      const minutes = find('#cmp-dlg-morph-min');
      if (card && cardMinutes && minutes && morph) {
        // Before it opens, so that it is measured with what it is going to say
        on(card, 'click', () => {
          minutes.textContent = cardMinutes.textContent;
        });
        cleanups.push(enhanceMorph(card, { target: morph, blurContent: true }));
        on(morph, 'click', (e) => {
          const target = e.target as Element;
          const by = Number(target.closest('[data-dlg-step]')?.getAttribute('data-dlg-step') ?? 0);
          if (by) minutes.textContent = String(Math.min(90, Math.max(5, Number(minutes.textContent) + by)));
          if (target.closest('#cmp-dlg-morph-save')) cardMinutes.textContent = minutes.textContent;
        });
        cleanups.push(() => morph.close());
      }

      // From a button: the panel adds minutes to the clock and folds back
      const more = find('#cmp-mm-btn-trigger');
      const panel = find('#cmp-mm-btn-surface');
      const clock = find('#cmp-mm-time');
      if (more && panel && clock) {
        cleanups.push(enhanceMorph(more, { target: panel }));
        on(panel, 'click', (e) => {
          const add = Number((e.target as Element).closest('[data-mm-add]')?.getAttribute('data-mm-add') ?? 0);
          if (!add) return;
          const [min = 0, sec = 0] = (clock.textContent ?? '').split(':').map(Number);
          clock.textContent = `${min + add}:${String(sec).padStart(2, '0')}`;
          panel.hidePopover();
        });
      }

      return () => cleanups.forEach((fn) => fn());
    },
  },

  {
    slug: 'sheets',
    title: 'Sheets',
    category: 'Contención',
    icon: ICONS.overlay,
    summary: 'Paneles que salen de abajo o de un lado con algo complementario.',
    keywords: ['sheet', 'bottom-sheet', 'side-sheet', 'detents', 'detached', 'resizable', 'standard', 'modal', 'drag handle'],
    cssModule: 'overlays.min.css',
    cardPreview: `
      <div aria-hidden="true" style="pointer-events: none; inline-size: min(248px, 100%); box-sizing: border-box; overflow: hidden; padding: 0 16px 16px; border-radius: 26px 26px 18px 18px; background: var(--mn-color-surface-container-low); color: var(--mn-color-on-surface); box-shadow: var(--mn-elevation-2); text-align: start">
        ${stillHandle('10px auto 12px')}
        ${mediaRow('botanicalStudio', 'Bistró Mirador', 'Mediterráneo · 350 m')}
        <div class="mn-row" style="gap: 6px; margin-block-start: 12px; flex-wrap: nowrap">${stillButton('Reservar', 'filled', 'xs', ICONS.calendar)}${stillButton('Llamar', 'tonal', 'xs', ICONS.call)}</div>
      </div>
    `,
    heroPreview: '',
    overview: {
      introLead:
        'Una hoja enseña contenido extra sin sacarte de donde estás: sube desde abajo en el móvil o se abre a un lado en pantallas anchas.',
      introFigure: {
        preview: sideScene('end', { width: 340, height: 226, panel: 164 }),
        caption: 'En pantallas anchas va al lado: la lista sigue a la vista mientras filtras.',
      },
      highlights: [
        'Estándar, si lo de detrás sigue en uso; modal, si antes hay que elegir.',
        'La inferior se para en tres alturas: baja, media y completa.',
        'La lateral se acopla, flota o se abre encima, y se puede ensanchar.',
        'Se cierra arrastrando, con su botón o con Escape.',
      ],
      examples: [
        {
          id: 'cmp-sh-overview',
          title: 'Tipos',
          description: 'La estándar deja usar lo que hay detrás; la modal lo oscurece hasta que eliges. Abre las dos.',
          preview: `
            ${markedRow(
                [
                  marked(1, slot(300, appScreen(streetMap(), { width: 300, height: 380, padding: '0', overlay: bottomSheet(placeDetails(), { height: 224 }) }))),
                  marked(
                    2,
                    slot(
                      300,
                      appScreen(
                        `<div class="mn-row mn-justify-between" style="align-items: center; min-block-size: 32px"><span class="mn-title-large">Cerca de ti</span>${icon(ICONS.filterList, 24)}</div>${NEARBY.slice(0, 3).map((place) => mediaRow(place.photo, place.name, place.meta)).join('')}`,
                        {
                          width: 300,
                          height: 380,
                          gap: 16,
                          overlay: `${dimmed}${bottomSheet(
                            `<span class="mn-title-medium mn-emphasized">Ordenar por</span><div class="mn-stack" style="gap: 0; margin-block-start: 6px">${['Distancia', 'Valoración', 'Precio'].map((label, i) => `<label class="mn-radio" style="display: flex; min-block-size: 44px"><input type="radio" name="cmp-sh-still-sort" tabindex="-1"${i === 0 ? ' checked' : ''} /><span>${label}</span></label>`).join('')}</div>`,
                          )}`,
                        },
                      ),
                    ),
                  ),
                ],
                '28px 40px',
                'flex-end',
                { still: true },
              )}
            <dialog id="cmp-sh-standard" class="mn-sheet" data-mn-variant="standard" data-mn-edge="bottom" aria-labelledby="cmp-sh-standard-t" style="z-index: 45">
              <div class="mn-sheet-header">
                <h2 id="cmp-sh-standard-t" class="mn-title-large mn-m-0">Bistró Mirador</h2>
                <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-sh-close aria-label="Cerrar">${icon(ICONS.close, 24)}</button>
              </div>
              <div class="mn-sheet-content mn-stack" style="gap: 12px">
                <span class="mn-body-medium mn-text-muted">Sigue usando la página: la hoja no la tapa.</span>
                <div class="mn-row" style="gap: 8px">${stillButton('Reservar', 'filled', 's', ICONS.calendar)}${stillButton('Llamar', 'tonal', 's', ICONS.call)}</div>
              </div>
            </dialog>
            <dialog id="cmp-sh-modal-live" class="mn-sheet" data-mn-edge="bottom" closedby="any" aria-labelledby="cmp-sh-modal-live-t">
              <h2 id="cmp-sh-modal-live-t" class="mn-title-large" style="margin: 0 0 8px">Ordenar por</h2>
              <div class="mn-sheet-content" role="radiogroup" aria-labelledby="cmp-sh-modal-live-t">${['Distancia', 'Valoración', 'Precio'].map((label, i) => `<label class="mn-radio" style="display: flex"><input type="radio" name="cmp-sh-sort" value="${label}"${i === 0 ? ' checked' : ''} /><span>${label}</span></label>`).join('')}</div>
            </dialog>
          `,
          controls: `
            <div class="mn-row" style="gap: 8px; flex-wrap: wrap; align-items: center">
              ${liveButton('Abrir estándar', 'tonal', 'id="cmp-sh-standard-open"')}
              ${liveButton('Abrir modal', 'filled', 'id="cmp-sh-modal-open"')}
            </div>
          `,
          legend: [
            { num: 1, label: 'Estándar', detail: '· el mapa sigue a mano' },
            { num: 2, label: 'Modal', detail: '· primero eliges, luego sigues' },
          ],
          code: `<!-- Estándar: se abre con show() y la página sigue activa -->
<dialog class="mn-sheet" id="place" data-mn-variant="standard" aria-labelledby="place-name">
  <div class="mn-sheet-header">
    <h2 class="mn-title-large mn-m-0" id="place-name">Bistró Mirador</h2>
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            commandfor="place" command="close" aria-label="Cerrar"><svg>...</svg></button>
  </div>
  <div class="mn-sheet-content">...</div>
</dialog>

<!-- Modal: oscurece la página hasta que eliges -->
<button type="button" class="mn-button" commandfor="sort" command="show-modal">Ordenar</button>

<dialog class="mn-sheet" id="sort" closedby="any" data-mn-detents="272px"
        aria-labelledby="sort-title">
  <h2 class="mn-title-large" id="sort-title">Ordenar por</h2>
  <div class="mn-sheet-content">...</div>
</dialog>`,
        },
        {
          id: 'cmp-sh-height',
          title: 'Altura',
          description: 'Se para en tres alturas y cada una enseña algo más. Elige con cuál se abre y arrástrala.',
          preview: `
            ${markedRow(
                [80, 206, 324].map((height, i) =>
                  marked(i + 1, slot(236, appScreen(streetMap(), { width: 236, height: 384, padding: '0', overlay: bottomSheet(placeDetails({ size: 'xs' }), { height, padding: '0 16px 20px' }) }))),
                ),
                '28px 26px',
                'flex-end',
                { still: true },
              )}
            <dialog id="cmp-sh-det" class="mn-sheet" data-mn-edge="bottom" closedby="any" aria-labelledby="cmp-sh-det-t">
              <div class="mn-sheet-header">
                <h2 id="cmp-sh-det-t" class="mn-title-large mn-m-0">Bistró Mirador</h2>
                <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-sh-close aria-label="Cerrar">${icon(ICONS.close, 24)}</button>
              </div>
              <div class="mn-sheet-content mn-stack" style="gap: 16px">
                <div class="mn-row" style="gap: 8px">${stillButton('Reservar', 'filled', 's', ICONS.calendar)}${stillButton('Llamar', 'tonal', 's', ICONS.call)}</div>
                <div class="mn-row" style="gap: 8px; flex-wrap: nowrap">${(['botanicalStudio', 'artisanBread', 'coffeePour'] as const).map((key) => `<span style="flex: 1 1 0; min-inline-size: 0">${photoBlock(key, 140)}</span>`).join('')}</div>
                <p class="mn-body-large mn-m-0">Cocina de temporada y una terraza con vistas a la bahía.</p>
                <div class="mn-stack" style="gap: 8px">${amountRow('Hoy', '13:00 – 22:30')}${amountRow('Mañana', '13:00 – 23:00')}</div>
                <h3 class="mn-title-medium" style="margin: 8px 0 0">De la carta</h3>
                ${mediaRow('artisanBread', 'Pan de la casa con higos', 'Para compartir', '<span class="mn-label-large">6 €</span>', { size: 56 })}
                ${mediaRow('coffeePour', 'Café de filtro', 'Recién molido', '<span class="mn-label-large">3 €</span>', { size: 56 })}
                ${mediaRow('matchaCeremonial', 'Matcha', 'Batido a mano', '<span class="mn-label-large">4 €</span>', { size: 56 })}
              </div>
            </dialog>
          `,
          controls: `
            <div class="mn-row" style="gap: 12px 20px; flex-wrap: wrap; align-items: center">
              ${optionGroup('Altura inicial', 'data-sh-detent', [['0', 'Baja'], ['1', 'Media'], ['2', 'Completa']], 1)}
              ${liveButton('Abrir hoja', 'filled', 'id="cmp-sh-det-open"')}
            </div>
          `,
          legend: [
            { num: 1, label: 'Baja', detail: '· lo justo para saber qué hay' },
            { num: 2, label: 'Media', detail: '· las acciones y las fotos' },
            { num: 3, label: 'Completa', detail: '· todo el detalle' },
          ],
          code: `<button type="button" class="mn-button" commandfor="place" command="show-modal">
  Abrir hoja
</button>

<dialog class="mn-sheet" id="place" closedby="any" aria-labelledby="place-name"
        data-mn-detents="collapsed half full" data-mn-detent="half">
  <div class="mn-sheet-header">...</div>
  <div class="mn-sheet-content">...</div>
</dialog>`,
        },
        {
          id: 'cmp-sh-content',
          title: 'Contenido',
          description: 'Acciones en lista, personas a las que enviar o unas pocas opciones que elegir.',
          preview: `
            ${markedRow(
                [
                  bottomSheet(
                    `${mediaRow('botanicalStudio', 'Bistró Mirador', 'Mediterráneo · 350 m')}<div style="margin-block: 12px 6px">${DIVIDER}</div>${sheetRow(ICONS.place, 'Cómo llegar')}${sheetRow(ICONS.bookmark, 'Guardar')}${sheetRow(ICONS.share, 'Compartir')}${sheetRow(ICONS.info, 'Corregir datos')}`,
                    { padding: '0 16px 12px' },
                  ),
                  bottomSheet(
                    `<span class="mn-title-medium mn-emphasized">Compartir con</span>
                    ${bubbleRow(`${bubble(mediaImg('portraitStudio1', ''), 'Clara')}${bubble(mediaImg('portraitStudio2', ''), 'Hugo')}${bubble('<span class="mn-title-small">N</span>', 'Nora', 'tertiary')}${bubble('<span class="mn-title-small">T</span>', 'Teo', 'primary')}`, 'margin-block: 14px')}
                    ${DIVIDER}
                    ${bubbleRow(`${bubble(icon(ICONS.link, 22), 'Enlace')}${bubble(icon(ICONS.mail, 22), 'Correo')}${bubble(icon(ICONS.send, 22), 'Mensaje')}${bubble(icon(ICONS.moreVert, 22), 'Más')}`, 'margin-block-start: 14px')}`,
                    { padding: '0 16px 20px' },
                  ),
                  bottomSheet(
                    `<span class="mn-title-medium mn-emphasized">Reservar mesa</span>
                    <div class="mn-stack" style="gap: 14px; margin-block: 12px 18px">${optionChips('Personas', ['2', '3', '4', '5'], 0)}${optionChips('Hora', ['20:30', '21:00'], 1)}</div>
                    <span class="mn-button" data-mn-variant="filled" data-mn-size="s" style="inline-size: 100%">Reservar</span>`,
                    { padding: '0 16px 20px' },
                  ),
                ].map((sheet, i) =>
                  marked(i + 1, slot(236, appScreen(photoBlock('botanicalStudio', 200, { radius: 0 }), { width: 236, height: 360, padding: '0', overlay: `${dimmed}${sheet}` }))),
                ),
                '28px 26px',
                'flex-end',
                { still: true },
              )}
          `,
          legend: [
            { num: 1, label: 'Lista', detail: '· lo que se puede hacer aquí' },
            { num: 2, label: 'Accesos', detail: '· personas y apps en cuadrícula' },
            { num: 3, label: 'Opciones', detail: '· una elección breve y su botón' },
          ],
          code: `<div class="mn-sheet-content">
  <div class="mn-list">
    <button type="button" class="mn-list-item">
      <svg>...</svg>
      <span class="mn-list-item-body"><span class="mn-list-item-headline">Cómo llegar</span></span>
    </button>
    <button type="button" class="mn-list-item">
      <svg>...</svg>
      <span class="mn-list-item-body"><span class="mn-list-item-headline">Guardar</span></span>
    </button>
  </div>
</div>

<!-- Se queda abajo mientras lo demás se desplaza -->
<div class="mn-sheet-footer">
  <button type="button" class="mn-button">Reservar</button>
</div>`,
        },
        {
          id: 'cmp-sh-side',
          title: 'Hojas laterales',
          description: 'Cuatro maneras de colocarla en una pantalla ancha. Abre una y arrastra su borde.',
          preview: `
            ${markedRow(
              (['end', 'start', 'modal', 'detached'] as const).map((kind, i) => marked(i + 1, slot(364, sideScene(kind, { width: 364 })))),
              '26px 28px',
            )}
            ${(
              [
                ['start', 'data-mn-edge="start"'],
                ['end', 'data-mn-edge="end"'],
                ['detached', 'data-mn-edge="end" data-mn-detached'],
              ] as const
            )
              .map(
                ([id, attrs]) => `
            <dialog id="cmp-sh-${id}" class="mn-sheet" ${attrs} closedby="any" aria-labelledby="cmp-sh-${id}-t">
              <div class="mn-sheet-header">
                <h2 id="cmp-sh-${id}-t" class="mn-title-large mn-m-0">Filtros</h2>
                <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-sh-close aria-label="Cerrar">${icon(ICONS.close, 24)}</button>
              </div>
              <div class="mn-sheet-content">${filterChecks(() => '', 48)}</div>
              <div class="mn-sheet-footer" style="justify-content: flex-end">${liveButton('Limpiar', 'text', 'data-sh-clear')}${liveButton('Aplicar', 'filled', 'data-sh-close')}</div>
            </dialog>`,
              )
              .join('')}
          `,
          controls: `
            <div class="mn-row" style="gap: 12px 20px; flex-wrap: wrap; align-items: center">
              ${optionGroup('Lado', 'data-sh-side', [['start', 'Inicio'], ['end', 'Final'], ['detached', 'Flotante']], 1)}
              ${liveButton('Abrir hoja', 'filled', 'id="cmp-sh-side-open"')}
            </div>
          `,
          legend: [
            { num: 1, label: 'Al final', detail: '· acoplada, comparte el espacio' },
            { num: 2, label: 'Al inicio', detail: '· para filtros que siempre están' },
            { num: 3, label: 'Modal', detail: '· encima, con el resto oscurecido' },
            { num: 4, label: 'Flotante', detail: '· separada de los bordes' },
          ],
          code: `<!-- Acoplada: se abre con show() -->
<dialog class="mn-sheet" data-mn-edge="end" data-mn-variant="standard">...</dialog>

<!-- Modal, con un borde que cambia el ancho -->
<dialog class="mn-sheet" data-mn-edge="end" closedby="any" data-mn-resizable>
  <div class="mn-sheet-header">...</div>
  <div class="mn-sheet-content">...</div>
  <div class="mn-sheet-footer">...</div>
</dialog>

<!-- Flotante -->
<dialog class="mn-sheet" data-mn-edge="end" closedby="any" data-mn-detached>...</dialog>`,
        },
        {
          id: 'cmp-sh-live',
          title: 'En contexto',
          description: 'Marca un filtro y mira la lista: cambia al momento, sin cerrar la hoja.',
          preview: `
            <div id="cmp-sh-app" class="doc-mini-app" style="max-inline-size: 640px; margin-inline: auto; border-radius: 22px; background: var(--doc-demo-card)">
              <div style="display: flex; flex-wrap: wrap; gap: 1px; min-block-size: 330px; background: var(--mn-color-outline-variant)">
                <div class="mn-stack" style="flex: 999 1 260px; background: var(--doc-demo-card); min-inline-size: 0; gap: 14px; padding: 18px 20px 20px">
                  <div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap">
                    <span class="mn-stack" style="gap: 0"><span class="mn-title-large">Cerca de ti</span><span class="mn-body-small mn-text-muted" data-sh-count aria-live="polite">3 lugares</span></span>
                    ${iconBtn('Filtros', ICONS.filterList, { variant: 'tonal', attrs: 'data-sh-toggle aria-expanded="true" aria-controls="cmp-sh-app-panel"' })}
                  </div>
                  ${NEARBY.map((place) => `<div data-sh-place="${place.tags}"${place.id === 'te' ? ' hidden' : ''}>${mediaRow(place.photo, place.name, place.meta, '', { size: 52 })}</div>`).join('')}
                  <p hidden data-sh-none class="mn-body-medium mn-text-muted" style="margin: 0; padding-block: 24px; text-align: center">Nada cumple todos los filtros.</p>
                </div>
                <div id="cmp-sh-app-panel" class="mn-stack" style="flex: 1 1 240px; min-inline-size: 0; gap: 4px; padding: 18px 12px 18px 20px; background: var(--doc-demo-card)">
                  <div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap"><span class="mn-title-large">Filtros</span>${iconBtn('Cerrar filtros', ICONS.close, { attrs: 'data-sh-toggle' })}</div>
                  ${filterChecks((key) => `data-sh-filter="${key}"`, 48, 1)}
                  <div style="margin-block-start: auto">${liveButton('Limpiar', 'text', 'data-sh-clear')}</div>
                </div>
              </div>
            </div>
          `,
          code: `<dialog class="mn-sheet" id="filters" data-mn-edge="end" data-mn-variant="standard"
        aria-label="Filtros">
  <label class="mn-checkbox"><input type="checkbox" name="open" /> Abierto ahora</label>
  <label class="mn-checkbox"><input type="checkbox" name="terrace" /> Con terraza</label>
</dialog>

<script>
  const filters = document.querySelector('#filters');
  filters.show();
  filters.addEventListener('change', filterList);
</script>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Deja ver el tirador',
          caption: 'Dice que la hoja se arrastra, y también se maneja con el teclado.',
          preview: appScreen(streetMap({ pin: false }), {
            width: 304,
            height: 248,
            padding: '0',
            overlay: bottomSheet(
              `<div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap"><span class="mn-title-large mn-emphasized">Bistró Mirador</span>${stillClose}</div><span class="mn-body-medium mn-text-muted">Mediterráneo · 350 m</span><div class="mn-row" style="gap: 8px; margin-block-start: 14px">${stillButton('Reservar', 'filled')}${stillButton('Llamar', 'tonal')}</div>`,
              { padding: '0 18px 20px' },
            ),
          }),
        },
        {
          kind: 'dont',
          title: 'No dejes el gesto como única salida',
          caption: 'Sin tirador ni botón de cerrar, quien no puede deslizar se queda atrapado.',
          preview: appScreen(streetMap({ pin: false }), {
            width: 304,
            height: 248,
            padding: '0',
            overlay: bottomSheet(
              `<span class="mn-title-large mn-emphasized">Bistró Mirador</span><br /><span class="mn-body-medium mn-text-muted">Mediterráneo · 350 m</span><div class="mn-row" style="gap: 8px; margin-block-start: 14px">${stillButton('Reservar', 'filled')}${stillButton('Llamar', 'tonal')}</div>`,
              { padding: '24px 18px 20px', handle: ' ' },
            ),
          }),
        },
        {
          kind: 'do',
          title: 'Pon los filtros al lado',
          caption: 'En pantallas anchas se eligen sin perder de vista los resultados.',
          preview: sideScene('end', { width: 340, height: 226, panel: 164 }),
        },
        {
          kind: 'dont',
          title: 'No tapes lo que cambia',
          caption: 'La hoja esconde justo la lista que se está filtrando.',
          preview: appScreen(`<span class="mn-title-large">Cerca de ti</span>${NEARBY.slice(0, 3).map((place) => mediaRow(place.photo, place.name, place.meta)).join('')}`, {
            width: 304,
            height: 292,
            overlay: `${dimmed}${bottomSheet(`<span class="mn-title-medium mn-emphasized">Filtros</span>${filterChecks()}`, { padding: '0 18px 12px' })}`,
          }),
        },
        {
          kind: 'do',
          title: 'Fija las acciones abajo',
          caption: 'El contenido se desplaza y Reservar sigue siempre a mano.',
          preview: appScreen(streetMap({ pin: false }), {
            width: 304,
            height: 312,
            padding: '0',
            overlay: bottomSheet(
              `<div style="block-size: 168px; overflow: hidden; mask-image: linear-gradient(#000 78%, transparent)"><span class="mn-title-large mn-emphasized">Bistró Mirador</span><div class="mn-row" style="gap: 6px; flex-wrap: nowrap; margin-block: 12px">${(['botanicalStudio', 'artisanBread'] as const).map((key) => `<span style="flex: 1 1 0; min-inline-size: 0">${photoBlock(key, 76, { radius: 12 })}</span>`).join('')}</div><p class="mn-body-medium mn-m-0">Cocina de temporada y una terraza con vistas a la bahía.</p></div><div style="margin-inline: -18px; padding: 12px 18px 16px; border-block-start: 1px solid var(--mn-color-outline-variant); display: flex; justify-content: flex-end; gap: 8px">${stillButton('Llamar')}${stillButton('Reservar', 'filled')}</div>`,
              { padding: '0 18px' },
            ),
          }),
        },
        {
          kind: 'caution',
          title: 'Cuidado con las tareas largas',
          caption: 'Si hay mucho que rellenar, abre una pantalla completa.',
          preview: appScreen(streetMap({ pin: false }), {
            width: 304,
            height: 312,
            padding: '0',
            overlay: `${dimmed}${bottomSheet(
              `<span class="mn-title-medium mn-emphasized">Tus datos</span><div class="mn-stack" style="gap: 12px; margin-block-start: 10px">${['Nombre', 'Correo', 'Teléfono', 'Alergias'].map((label) => `<div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" type="text" placeholder=" " tabindex="-1" aria-label="${label}" /><label class="mn-field-label">${label}</label></div></div>`).join('')}</div>`,
              { height: 288, padding: '0 18px' },
            )}`,
          }),
        },
      ],
    },
    develop: {
      intro:
        'La hoja es un `<dialog>` con la clase `.mn-sheet`. Con `data-mn-detents` se para en varias alturas, y con `data-mn-resizable` se puede ensanchar.',
      usageTabs: [
        {
          label: 'Abajo',
          lang: 'HTML',
          code: `<button type="button" class="mn-button" commandfor="place" command="show-modal">
  Ver lugar
</button>

<dialog class="mn-sheet" id="place" closedby="any" aria-labelledby="place-name"
        data-mn-detents="collapsed half full" data-mn-detent="half">
  <div class="mn-sheet-header">
    <h2 class="mn-title-large mn-m-0" id="place-name">Bistró Mirador</h2>
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            commandfor="place" command="close" aria-label="Cerrar"><svg>...</svg></button>
  </div>
  <div class="mn-sheet-content">...</div>
  <div class="mn-sheet-footer">
    <button type="button" class="mn-button">Reservar</button>
  </div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'A un lado',
          lang: 'HTML',
          code: `<button type="button" class="mn-button" commandfor="filters" command="show-modal">
  Filtros
</button>

<dialog class="mn-sheet" id="filters" data-mn-edge="end" closedby="any"
        data-mn-resizable data-mn-min-width="280" aria-labelledby="filters-title">
  <div class="mn-sheet-header">
    <h2 class="mn-title-large mn-m-0" id="filters-title">Filtros</h2>
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            commandfor="filters" command="close" aria-label="Cerrar"><svg>...</svg></button>
  </div>
  <div class="mn-sheet-content">...</div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceBottomSheet, enhanceSideSheet } from '@moni-labs/ui';

const place = document.querySelector<HTMLDialogElement>('#place')!;
const filters = document.querySelector<HTMLDialogElement>('#filters')!;

enhanceBottomSheet(place, {
  detents: ['collapsed', 'half', 'full'],
  detent: 'half',
  onDetentChange: ({ detent }) => console.log(detent),
});

enhanceSideSheet(filters, {
  resizable: true,
  minWidth: 280,
  onSizeChange: ({ width }) => console.log(width),
});`,
        },
      ],
      examples: [
        {
          title: 'Al lado de la página',
          description: 'Se abre con `show()` y la página sigue activa. No lleva `closedby="any"`: se cerraría al tocar cualquier cosa.',
          lang: 'HTML',
          code: `<dialog class="mn-sheet" id="details" data-mn-edge="end" data-mn-variant="standard"
        aria-labelledby="details-title">
  <div class="mn-sheet-header">
    <h2 class="mn-title-large mn-m-0" id="details-title">Propiedades</h2>
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            commandfor="details" command="close" aria-label="Cerrar"><svg>...</svg></button>
  </div>
  <div class="mn-sheet-content">...</div>
</dialog>

<script>
  document.querySelector('#details').show();
</script>`,
        },
        {
          title: 'Preguntar antes de cerrar',
          description: 'Escape, un toque fuera y el gesto de arrastrarla lanzan `cancel`. Con `command="request-close"`, su botón también.',
          lang: 'TS',
          code: `import { confirmDialog } from '@moni-labs/ui';

const sheet = document.querySelector<HTMLDialogElement>('#note')!;

sheet.addEventListener('cancel', async (event) => {
  if (!hasChanges()) return;
  event.preventDefault();
  if (await confirmDialog({ title: '¿Descartar los cambios?' })) sheet.close();
});`,
        },
        {
          title: 'Con un botón para volver',
          description: '`data-mn-has-back` deja menos sitio al principio, para que el botón quede en línea con el contenido.',
          lang: 'HTML',
          code: `<dialog class="mn-sheet" id="format" data-mn-edge="end" data-mn-has-back closedby="any"
        aria-labelledby="format-title">
  <div class="mn-sheet-header">
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
            aria-label="Volver"><svg>...</svg></button>
    <h2 class="mn-title-large mn-m-0 mn-grow" id="format-title">Formato</h2>
  </div>
  <div class="mn-sheet-content">...</div>
</dialog>`,
        },
        {
          title: 'En React',
          lang: 'TSX',
          code: `import { Button, Sheet } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Place() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Ver lugar</Button>
      <Sheet
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title="Bistró Mirador"
        detents={['collapsed', 'half', 'full']}
        detent="half"
        onDetentChange={(event) => console.log(event.detail.detent)}
        footer={<Button>Reservar</Button>}
      >
        ...
      </Sheet>
    </>
  );
}`,
        },
        {
          title: 'En Vue',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Button, Sheet } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const isOpen = ref(false);
</script>

<template>
  <Button @click="isOpen = true">Filtros</Button>
  <Sheet v-model="isOpen" title="Filtros" edge="end" resizable :min-width="280">
    ...
    <template #footer><Button>Aplicar</Button></template>
  </Sheet>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-sheet', type: 'clase', description: 'La hoja, en un <dialog>. La abren un botón con `commandfor`, `showModal()` o `show()`.' },
        { name: '.mn-sheet-header / .mn-sheet-content / .mn-sheet-footer', type: 'clase', description: 'Sus partes, en este orden: el título y sus botones, lo que se desplaza y las acciones, que no se mueven.' },
        { name: 'data-mn-edge', type: '"bottom" | "top" | "start" | "end"', defaultVal: '"bottom"', description: 'En .mn-sheet. Lado de la pantalla por el que entra.' },
        { name: 'data-mn-variant', type: '"standard"', description: 'En .mn-sheet. Para la que se queda al lado de la página: sin sombra y con una línea.' },
        { name: 'closedby', type: '"any" | "closerequest" | "none"', defaultVal: '"closerequest"', description: 'En una modal. Qué la cierra además de sus botones: también un toque fuera, solo Escape o nada.' },
        { name: 'data-mn-detents', type: 'lista', defaultVal: '"half full"', description: 'En una de abajo. Alturas en las que se para, de menor a mayor: `collapsed`, `half`, `full`, `40%` o `320px`.' },
        { name: 'data-mn-detent', type: 'texto', defaultVal: 'la menor', description: 'En una de abajo. La altura con la que se abre. Mientras está abierta, dice en cuál está.' },
        { name: 'data-mn-hideable', type: '"false"', description: 'En una de abajo. Arrastrarla hacia abajo no la cierra.' },
        { name: 'data-mn-resizable', type: 'booleano', description: 'En una de un lado. Le pone un tirador que cambia el ancho.' },
        { name: 'data-mn-min-width / data-mn-max-width', type: 'número', defaultVal: '260 / 640', description: 'En una de un lado. El ancho menor y el mayor, en píxeles.' },
        { name: 'data-mn-expanded-width', type: 'número', defaultVal: '600', description: 'En una de un lado. El ancho que toma con dos toques en el tirador, en píxeles.' },
        { name: 'data-mn-dismiss-threshold', type: 'número', defaultVal: '120', description: 'En una de un lado. Cuánto hay que arrastrarla hacia fuera para cerrarla, en píxeles.' },
        { name: 'data-mn-sheet-expand', type: 'atributo', description: 'En un botón de dentro de una de un lado. La ensancha y la devuelve a 400px.' },
        { name: 'data-mn-detached', type: 'booleano', description: 'En una de un lado. Queda separada de los bordes. En una ventana de menos de 480px ocupa toda la pantalla.' },
        { name: 'data-mn-has-back', type: 'booleano', description: 'En .mn-sheet. Menos sitio al principio, para un botón de volver.' },
      ],
      jsApi: [
        {
          name: 'enhanceBottomSheet(el, options?)',
          type: '() => void',
          description: 'Le pone el tirador y las alturas. Opciones: `detents`, `detent`, `hideable` y `onDetentChange`. Devuelve cómo quitarlo.',
        },
        {
          name: 'enhanceSideSheet(el, options?)',
          type: '() => void',
          description: 'Deja arrastrarla y cambiar su ancho. Opciones: `resizable`, `minWidth`, `maxWidth`, `expandedWidth`, `dismissThreshold` y `onSizeChange`. Devuelve cómo quitarlo.',
        },
      ],
      events: [
        { name: 'cancel', type: 'Event', description: 'Va a cerrarse por Escape, por un toque fuera o porque la arrastran. Con `preventDefault()` se queda abierta.' },
        { name: 'close', type: 'Event', description: 'Se ha cerrado.' },
        { name: 'detentchange', type: 'CustomEvent<BottomSheetDetail>', description: 'Se ha parado en una altura: `{ index, detent }`. No sube por la página.' },
        { name: 'sizechange', type: 'CustomEvent<SideSheetDetail>', description: 'Ha cambiado su ancho: `{ width, moving }`. Al soltar el tirador, `moving` es `false`. No sube por la página.' },
      ],
      notes: [
        'El tirador se pone solo. Para darle otro nombre, escribe tú el `.mn-sheet-handle-button` con su `aria-label`.',
        'Cada vez que se abre, vuelve a la altura de `data-mn-detent`.',
        'Un gesto rápido la lleva a la altura siguiente. Solo la cierra desde la menor, o si es muy rápido.',
        'Una hoja va encima de la página. Para que el contenido le deje sitio, usa un panel de apoyo (`.mn-scaffold`).',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de la hoja',
        caption: 'La de abajo redondea las dos esquinas de arriba, con 28px. La de un lado, las dos de dentro, con 16px.',
        markup: `<svg viewBox="0 -10 680 298" role="img" aria-label="Una hoja que sale de abajo, con su tirador, su título, sus acciones y las alturas en las que se para, y otra a un lado, con el tirador que cambia su ancho">
          <!-- Escenario Bottom Sheet (izquierda) -->
          <rect x="24" y="24" width="388" height="248" rx="20" fill="var(--mn-color-scrim)" opacity="0.28"/>
          <path d="M56 272 V102 Q56 74 84 74 H352 Q380 74 380 102 V272 Z" fill="var(--mn-color-surface-container-low)" stroke="var(--mn-color-primary)" stroke-width="1.6"/>
          <!-- Banda táctil de 48dp y tirador 32x4 -->
          <rect x="172" y="74" width="92" height="34" fill="none" stroke="var(--mn-color-primary)" stroke-dasharray="4 3" opacity="0.65"/>
          <rect x="202" y="88" width="32" height="4" rx="2" fill="var(--mn-color-on-surface-variant)" opacity="0.72"/>
          <!-- Cabecera -->
          <text x="80" y="132" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="16" font-weight="600">Bistró Mirador</text>
          <text x="356" y="132" text-anchor="end" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="16">×</text>
          <!-- Cuerpo desplazable -->
          <rect x="80" y="148" width="224" height="10" rx="5" fill="var(--mn-color-surface-container-highest)"/>
          <rect x="80" y="166" width="184" height="10" rx="5" fill="var(--mn-color-surface-container-highest)"/>
          <rect x="80" y="184" width="208" height="10" rx="5" fill="var(--mn-color-surface-container-highest)"/>
          <!-- Pie fijo -->
          <line x1="56" y1="214" x2="380" y2="214" stroke="var(--mn-color-outline-variant)" stroke-width="1.2"/>
          <text x="256" y="247" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-plain)" font-size="12" font-weight="600">Cancelar</text>
          <rect x="292" y="227" width="68" height="30" rx="15" fill="var(--mn-color-primary)"/>
          <text x="326" y="246" text-anchor="middle" fill="var(--mn-color-on-primary)" font-family="var(--mn-font-plain)" font-size="12" font-weight="600">Aplicar</text>
          <!-- Guías de paradas (detents) -->
          <line x1="392" y1="44" x2="392" y2="272" stroke="var(--mn-color-on-surface-variant)" stroke-dasharray="3 3" stroke-width="1.2"/>
          <circle cx="392" cy="74" r="3" fill="var(--mn-color-primary)"/>
          <circle cx="392" cy="158" r="3" fill="var(--mn-color-primary)"/>
          <circle cx="392" cy="226" r="3" fill="var(--mn-color-primary)"/>
          <!-- Escenario Side Sheet (derecha) -->
          <rect x="444" y="24" width="212" height="248" rx="18" fill="var(--mn-color-scrim)" opacity="0.28"/>
          <path d="M656 24 V272 H524 Q508 272 508 256 V40 Q508 24 524 24 Z" fill="var(--mn-color-surface-container-low)" stroke="var(--mn-color-primary)" stroke-width="1.6"/>
          <rect x="515" y="126" width="4" height="44" rx="2" fill="var(--mn-color-primary)" opacity="0.8"/>
          <text x="534" y="60" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="14" font-weight="600">Filtros</text>
          <text x="640" y="60" text-anchor="end" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="14">×</text>
          <rect x="534" y="82" width="96" height="10" rx="5" fill="var(--mn-color-surface-container-highest)"/>
          <rect x="534" y="102" width="84" height="10" rx="5" fill="var(--mn-color-surface-container-highest)"/>
          <rect x="534" y="122" width="90" height="10" rx="5" fill="var(--mn-color-surface-container-highest)"/>
          <line x1="508" y1="214" x2="656" y2="214" stroke="var(--mn-color-outline-variant)" stroke-width="1.2"/>
          <rect x="574" y="228" width="66" height="28" rx="14" fill="var(--mn-color-primary)"/>
          <text x="607" y="246" text-anchor="middle" fill="var(--mn-color-on-primary)" font-family="var(--mn-font-plain)" font-size="11.5" font-weight="600">Aplicar</text>
          <text x="218" y="16" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="11" font-weight="600">Abajo · 28px</text>
          <text x="550" y="16" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="11" font-weight="600">A un lado · 16px</text>
          <!-- Callouts -->
          <line x1="218" y1="48" x2="218" y2="74" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgCallout(218, 40, 1)}
          <line x1="48" y1="126" x2="76" y2="126" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgCallout(36, 126, 2)}
          <line x1="48" y1="234" x2="76" y2="234" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgCallout(36, 234, 3)}
          <line x1="392" y1="158" x2="416" y2="158" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgCallout(426, 158, 4)}
          <line x1="484" y1="148" x2="515" y2="148" stroke="var(--mn-color-on-surface)" stroke-width="1.3"/>
          ${svgCallout(472, 148, 5)}
        </svg>`,
        parts: [
          { num: 1, label: 'Tirador', detail: '· de 32 × 4px; se toca en 48' },
          { num: 2, label: 'Título y botones', detail: '· siempre a la vista' },
          { num: 3, label: 'Acciones', detail: '· abajo, mientras lo demás se desplaza' },
          { num: 4, label: 'Alturas', detail: '· los sitios en los que se para' },
          { num: 5, label: 'Tirador de un lado', detail: '· de 4 × 44px; cambia el ancho' },
        ],
      },
      measurements: [
        { property: 'Ancho, abajo', tokenOrAttr: '[data-mn-edge="bottom"]', value: 'hasta 640px', note: 'Si la ventana mide más de 640px, deja 56px libres a cada lado' },
        { property: 'Alto, abajo', tokenOrAttr: 'max-block-size', value: 'hasta el 90%', note: 'Si la ventana mide más de 640px de ancho, hasta 56px del borde de arriba' },
        { property: 'Alturas', tokenOrAttr: '[data-mn-detents]', value: '112px · 50% · 100%', note: 'collapsed, half y full. El 100% deja 72px libres arriba' },
        { property: 'Ancho, a un lado', tokenOrAttr: '[data-mn-edge]', value: '320px / 400px', note: 'Al inicio y al final. Como mucho, el 86% y el 90% de la ventana' },
        { property: 'Ancho que se puede cambiar', tokenOrAttr: '[data-mn-resizable]', value: '260–640px', note: 'Con dos toques en el tirador va de 400 a 600px, y vuelve' },
        { property: 'Tirador, abajo', tokenOrAttr: '.mn-sheet-handle-button', value: '32 × 4px', note: 'Se toca en 48px de alto' },
        { property: 'Tirador, a un lado', tokenOrAttr: '.mn-sheet-side-handle', value: '4 × 44px', note: 'Se toca en 48 × 64px' },
        { property: 'Alrededor', tokenOrAttr: 'padding', value: '24px', note: 'Con tirador, 16px arriba' },
        { property: 'Título y botones', tokenOrAttr: '.mn-sheet-header', value: '12px', note: 'Entre ellos y hasta el contenido' },
        { property: 'Acciones', tokenOrAttr: '.mn-sheet-footer', value: '16px', note: 'Encima y debajo de su línea, con 8px entre los botones' },
        { property: 'Flotante', tokenOrAttr: '[data-mn-detached]', value: '16px', note: 'Libres alrededor. Si la ventana mide menos de 480px, ninguno' },
      ],
      tokens: [
        { property: 'Fondo', tokenOrAttr: '--mn-color-surface-container-low', value: 'color' },
        { property: 'Fondo, al lado de la página', tokenOrAttr: '--mn-color-surface', value: 'color' },
        { property: 'Líneas', tokenOrAttr: '--mn-color-outline-variant', value: '1px', note: 'Encima de las acciones, en la flotante y en la que está al lado de la página' },
        { property: 'Esquinas, abajo', tokenOrAttr: '--mn-shape-xl', value: '28px', note: 'La flotante, en las cuatro' },
        { property: 'Esquinas, a un lado', tokenOrAttr: '--mn-shape-lg', value: '16px', note: 'Al lado de la página, 0' },
        { property: 'Sombra', tokenOrAttr: '--mn-elevation-1', value: 'nivel 1', note: 'La flotante, nivel 2. Al lado de la página, ninguna' },
        { property: 'Tirador', tokenOrAttr: '--mn-color-on-surface-variant', value: '40%', note: 'Al pasar el cursor, 70%. El de un lado toma el color principal' },
        { property: 'Lo de detrás', tokenOrAttr: '--mn-color-scrim', value: '32%', note: 'Solo con una modal' },
      ],
      states: [
        { property: 'Al abrirse', tokenOrAttr: '--mn-motion-spatial-default', value: '373ms', note: 'Entra por su lado de la pantalla' },
        { property: 'Al cerrarse', tokenOrAttr: '--mn-motion-effects-fast', value: '121ms', note: 'Sale por donde ha entrado' },
        { property: 'Al arrastrarla', tokenOrAttr: '[data-mn-dragging]', value: 'sin espera', note: 'Sigue al dedo. Más allá de la altura mayor, se resiste' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'En lugar de la sombra, y el tirador del mismo color' },
      ],
    },

    accessibility: {
      keyboard: [
        { keys: '↑ / ↓', action: 'En el tirador de la hoja inferior, una altura más o una menos.' },
        { keys: 'Inicio / Fin', action: 'En el tirador, la altura más baja o la más alta; en el lateral, el ancho mínimo o el máximo.' },
        { keys: 'Enter / Espacio', action: 'En el tirador de la hoja inferior, la altura siguiente; desde la más alta vuelve a la más baja.' },
        { keys: '← / →', action: 'En el tirador lateral, 24px más o menos; con Mayús, 48px.' },
        { keys: 'Enter', action: 'En el tirador lateral, alterna entre 400px y el ancho ampliado.' },
        { keys: 'Escape', action: 'Cierra una modal, salvo con `closedby="none"` o si la página lo impide en `cancel`.' },
      ],
      focus: [
        'Al abrirse una modal, el foco va a su primer control; al cerrarse, vuelve a donde estaba.',
        'Con una al lado de la página, el foco puede salir de ella: lo demás se sigue usando.',
      ],
      aria: [
        { part: 'Hoja', role: 'dialog', attributes: 'aria-labelledby', state: 'open' },
        { part: 'Tirador, abajo', role: 'button', attributes: 'aria-label', state: 'al cambiar, se oye la altura' },
        { part: 'Tirador, a un lado', role: 'separator', attributes: 'aria-label, aria-orientation, aria-valuemin, aria-valuemax', state: 'aria-valuenow' },
      ],
      touchAndContrast: [
        'Los dos tiradores se tocan en 48px, aunque se vean más finos.',
        'Todo lo que se hace arrastrando se puede hacer también con un toque en el tirador o con un botón.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la hoja aparece y se va al momento.',
      verified: [
        'Las alturas y el ancho, con el teclado y arrastrando, y la salida con su movimiento, en Chromium, Firefox y WebKit (scripts/browser-checks).',
        'Las hojas abiertas, con axe, en claro, oscuro y colores del sistema (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Ponle un título y enlázalo con `aria-labelledby`. Si no se ve ninguno, usa `aria-label`.',
        'Las de un lado llevan siempre un botón de cerrar: sin él no se sabe si se van a quedar.',
        'Si impides el cierre en `cancel`, di por qué con una pregunta o con un texto.',
      ],
    },
    knownIssues: [],
    mount: (container, tab) => {
      const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
      const t = (es: string, en: string) => (isEn ? en : es);
      const find = <T extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<T>(selector);
      const cleanups: Array<() => void> = [];
      const on = (el: EventTarget | null | undefined, type: string, fn: (e: Event) => void) => {
        el?.addEventListener(type, fn);
        cleanups.push(() => el?.removeEventListener(type, fn));
      };

      if (tab !== 'resumen') return () => cleanups.forEach((fn) => fn());

      // Real sheets
      const real = (id: string) => find<HTMLDialogElement>(`#cmp-sh-${id}`);
      const [standard, sort, heightSheet, start, end, detached] = ['standard', 'modal-live', 'det', 'start', 'end', 'detached'].map(real);
      const sheets = [standard, sort, heightSheet, start, end, detached];
      for (const dialog of sheets) {
        on(dialog, 'click', (e) => {
          const target = e.target as Element;
          if (target.closest('[data-sh-close]')) dialog?.close();
          if (target.closest('[data-sh-clear]')) dialog?.querySelectorAll<HTMLInputElement>('input[type="checkbox"]').forEach((box) => (box.checked = false));
        });
      }
      cleanups.push(() => sheets.forEach((dialog) => dialog?.open && dialog.close()));

      on(find('#cmp-sh-standard-open'), 'click', () => (standard?.open ? standard.close() : standard?.show()));
      if (sort) {
        cleanups.push(enhanceBottomSheet(sort, { detents: ['272px'] }));
        on(find('#cmp-sh-modal-open'), 'click', () => sort.showModal());
        on(sort, 'change', (e) => {
          sort.close();
          showSnackbar(t(`Ordenado por ${(e.target as HTMLInputElement).value.toLowerCase()}`, `Sorted by ${(e.target as HTMLInputElement).value.toLowerCase()}`), { durationMs: 1800 });
        });
      }

      // Height: the sheet is set up again with the chosen one before it opens
      if (heightSheet) {
        const detents = ['collapsed', 'half', 'full'] as const;
        let dispose: (() => void) | undefined;
        let at = 1;
        on(find('[data-sh-detent]')?.closest('.mn-button-group'), 'change', (e) => {
          at = Number((e as CustomEvent<{ button?: HTMLElement }>).detail?.button?.getAttribute('data-sh-detent') ?? at);
        });
        on(find('#cmp-sh-det-open'), 'click', () => {
          dispose?.();
          dispose = enhanceBottomSheet(heightSheet, { detents, detent: detents[at] });
          heightSheet.showModal();
        });
        cleanups.push(() => dispose?.());
      }

      // Side sheets
      const sides = { start, end, detached } as const;
      let side: keyof typeof sides = 'end';
      for (const [name, dialog] of Object.entries(sides)) {
        if (dialog) cleanups.push(enhanceSideSheet(dialog, { resizable: name !== 'detached' }));
      }
      on(find('[data-sh-side]')?.closest('.mn-button-group'), 'change', (e) => {
        const value = (e as CustomEvent<{ button?: HTMLElement }>).detail?.button?.getAttribute('data-sh-side');
        if (value && value in sides) side = value as keyof typeof sides;
      });
      on(find('#cmp-sh-side-open'), 'click', () => sides[side]?.showModal());

      // In context: every filter narrows the list at once
      const app = find('#cmp-sh-app');
      if (app) {
        const panel = find('#cmp-sh-app-panel');
        const toggle = app.querySelector<HTMLElement>('[data-sh-toggle][aria-expanded]');
        const places = Array.from(app.querySelectorAll<HTMLElement>('[data-sh-place]'));
        const boxes = Array.from(app.querySelectorAll<HTMLInputElement>('[data-sh-filter]'));
        const sync = () => {
          const wanted = boxes.filter((box) => box.checked).map((box) => box.dataset.shFilter ?? '');
          for (const place of places) place.hidden = !wanted.every((tag) => (place.dataset.shPlace ?? '').split(' ').includes(tag));
          const left = places.filter((place) => !place.hidden).length;
          const count = app.querySelector('[data-sh-count]');
          const none = app.querySelector<HTMLElement>('[data-sh-none]');
          if (count) count.textContent = left === 1 ? t('1 lugar', '1 place') : t(`${left} lugares`, `${left} places`);
          if (none) none.hidden = left > 0;
        };
        on(app, 'change', sync);
        on(app, 'click', (e) => {
          const target = e.target as Element;
          if (target.closest('[data-sh-clear]')) {
            for (const box of boxes) box.checked = false;
            sync();
          }
          if (target.closest('[data-sh-toggle]') && panel) {
            panel.style.display = panel.style.display === 'none' ? '' : 'none';
            const open = panel.style.display !== 'none';
            toggle?.setAttribute('aria-expanded', String(open));
            if (!open) toggle?.focus({ preventScroll: true });
          }
        });
        sync();
      }

      return () => cleanups.forEach((fn) => fn());
    },
  },
];
