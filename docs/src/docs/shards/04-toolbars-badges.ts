/** Toolbars and badges. */

import { icon, ICONS } from '../../icons.ts';
import { mediaImg } from '../media.ts';
import { appCard, appScreen, iconBtn, marked, markedRow, mediaRow, navDock, px, sizeLadder, toggleGlyph, svgCallout } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

/**
 * Flush tinted backdrop for `.doc-intro-figure-stage`.
 */
function introStage(innerHtml: string, padding = '28px 20px'): string {
  return `
    <div data-doc-intro-bleed="all" style="inline-size: 100%; padding: ${padding}; box-sizing: border-box; display: flex; align-items: center; justify-content: center; background: transparent">
      ${innerHtml}
    </div>
  `;
}

/** Actions of the trail mail: the message behind the toolbars page. */
const MAIL_ACTIONS = [
  ['Archivar', ICONS.archive, false],
  ['Eliminar', ICONS.delete, false],
  ['Marcar como no leído', ICONS.mail, true],
  ['Silenciar', ICONS.notifications, true],
] as const;

const mailActions = (n = 4): string =>
  MAIL_ACTIONS.slice(0, n)
    .map(([label, path, toggles]) => iconBtn(label, path, toggles ? { attrs: 'data-doc-toggle aria-pressed="false"' } : {}))
    .join('');

const toolbar = (name: string, actions: string, attrs = ''): string => `<div class="mn-toolbar" role="toolbar" aria-label="${name}"${attrs ? ` ${attrs}` : ''}>${actions}</div>`;
const docked = (name: string, actions: string, style = 'justify-content: space-around'): string => toolbar(name, actions, `data-mn-docked style="min-inline-size: 0; ${style}"`);

const replyButton = `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">${icon(ICONS.reply, 20)}<span>Responder</span></button>`;
const replyFab = `<button type="button" class="mn-fab" data-mn-variant="tertiary-container" aria-label="Responder">${icon(ICONS.reply, 24)}</button>`;

const mailHead = (eager = false): string =>
  mediaRow('portraitStudio1', 'Lucía Vega', 'para mí', '<span class="mn-label-medium mn-text-muted" style="flex-shrink: 0">9:24</span>', { size: 40, round: true, eager });
const mailText = '<p class="mn-body-medium mn-text-muted mn-m-0">El sendero abre a las nueve. Llevo el termo y la brújula; tú solo trae las botas y el mapa.</p>';

const mailBody = `${mailHead()}<strong class="mn-title-large mn-emphasized">Ruta del mirador</strong>${mailText}`;
const mailPhoto = (key: 'forestTrail' | 'pineLake' | 'mountainDawn', alt: string, height = 128, radius = 16): string =>
  `<div class="doc-mini-media" style="block-size: ${height}px; aspect-ratio: auto; border-radius: ${radius}px; flex-shrink: 0">${mediaImg(key, alt)}</div>`;

/** Foot of a screen: just enough to see where a docked bar rests. */
const screenFoot = (bar: string): string =>
  `<div class="doc-mini-app" style="flex: 1 1 300px; max-inline-size: 460px; border-radius: 20px; background: var(--doc-demo-card)"><div style="block-size: 24px"></div>${bar}</div>`;

const formatBtn = (key: string, label: string, glyph: string, pressed = false): string =>
  iconBtn(label, '', { glyph, attrs: `data-tb-fmt="${key}" aria-pressed="${pressed}"` });

/** Icon (or whatever the badge hangs from) with its badge. */
const badged = (host: string, badge: string, attrs = ''): string =>
  `<span class="mn-badge-anchor">${host}<span class="mn-badge"${badge === '' ? ' data-mn-dot' : ''} data-mn-position="top-end"${attrs ? ` ${attrs}` : ''} aria-hidden="true">${badge}</span></span>`;

/** Enlarged specimen: badges are tiny and the page needs to show their shape. */
const enlarged = (specimen: string, by = 2): string => `<div style="zoom: ${by}; display: grid; place-items: center; color: var(--mn-color-on-surface-variant)">${specimen}</div>`;

/** Destination with its badge, as in a navigation bar. */
const destination = (path: string, label: string, badge: string | null, attrs = ''): string =>
  `<button type="button" class="mn-nav-item"${attrs ? ` ${attrs}` : ''}><span class="mn-nav-item-pill">${badge === null ? icon(path, 24) : badged(icon(path, 24), badge)}</span><span>${label}</span></button>`;

const chatRow = (avatar: string, name: string, text: string, time: string): string => `
  <div class="mn-row" style="align-items: center; gap: 12px; flex-wrap: nowrap; min-inline-size: 0">
    <span class="mn-avatar" aria-hidden="true" style="flex-shrink: 0">${avatar}</span>
    <span class="mn-stack" style="gap: 1px; min-inline-size: 0; flex: 1 1 auto"><span class="mn-title-small mn-emphasized mn-truncate">${name}</span><span class="mn-body-small mn-text-muted mn-truncate">${text}</span></span>
    <span class="mn-label-small mn-text-muted" style="flex-shrink: 0; align-self: flex-start">${time}</span>
  </div>`;

export const SHARD_04_COMPONENTS: readonly ComponentDocDef[] = [
  /* ==========================================================================
   * 1. TOOLBARS
   * ========================================================================== */
  {
    slug: 'toolbars',
    title: 'Toolbars',
    category: 'Acciones',
    icon: ICONS.tune,
    summary: 'Barras flotantes o acopladas que reúnen acciones de la vista actual.',
    keywords: [
      'toolbar',
      'floating',
      'docked',
      'vibrant',
      'vertical',
      'collapsed',
      'scroll-exit',
      'fab',
      'acciones',
    ],
    cssModule: 'fab-toolbar.min.css',
    cardPreview: `
      <div class="mn-row mn-justify-center" style="align-items: center; gap: 8px; flex-wrap: nowrap; pointer-events: none" aria-hidden="true">
        <div class="mn-toolbar" data-mn-variant="vibrant" style="gap: 4px; padding-inline: 10px; min-block-size: 56px">
          <span class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s">${icon(ICONS.archive, 22)}</span>
          <span class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s" aria-pressed="true">${icon(ICONS.star, 22)}</span>
          <span class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s">${icon(ICONS.mail, 22)}</span>
        </div>
        <span class="mn-fab" data-mn-variant="tertiary-container" style="--_size: 52px; --_icon: 22px; padding-inline: 0">${icon(ICONS.reply, 22)}</span>
      </div>
    `,
    heroPreview: '',
        overview: {
      introLead:
        'La barra de herramientas reúne las acciones que más se usan en la vista actual.',
      introFigure: {
        preview: introStage(
          `
            <div class="doc-mini-app" style="max-inline-size: 316px; border-radius: 20px; text-align: start">
              <div class="mn-stack" style="gap: 8px; padding: 18px 20px 20px">
                <span class="mn-title-medium mn-emphasized">Cuaderno de viaje</span>
                <p class="mn-body-medium mn-text-muted mn-m-0"><span data-tb-selection style="border-radius: 4px; background: color-mix(in srgb, var(--mn-color-primary) 18%, transparent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--mn-color-primary) 18%, transparent)">Botas de montaña</span>, una capa para la tarde y la tienda pequeña. Pregúntale a Sam por la cocina.</p>
              </div>
              ${docked(
                'Formato de la nota',
                [
                  formatBtn('bold', 'Negrita', '<strong style="font-weight: 800">B</strong>', true),
                  formatBtn('italic', 'Cursiva', '<em>I</em>'),
                  formatBtn('underline', 'Subrayado', '<span style="text-decoration: underline; text-underline-offset: 3px">U</span>'),
                  formatBtn('accent', 'Color de texto', '<span style="font-weight: 700; line-height: 1.1; border-block-end: 3px solid var(--mn-color-tertiary)">A</span>'),
                  formatBtn('link', 'Insertar enlace', icon(ICONS.link, 22)),
                ].join(''),
              )}
            </div>
          `,
          '26px 20px',
        ),
        caption: 'Da formato a las palabras marcadas: la barra acoplada queda siempre a mano.',
      },
      highlights: [
        'Acciones de la página, o de lo que está seleccionado, siempre a mano.',
        'Dos variantes: acoplada de lado a lado o flotante en forma de píldora.',
        'Dos estilos de color: estándar y vibrante.',
        'Admite un FAB a su lado y puede esconderse al desplazar.',
      ],
      examples: [
        {
          id: 'cmp-tb-variant',
          title: 'Variantes',
          description: 'La acoplada ocupa todo el borde inferior; la flotante se separa y deja ver el contenido.',
          preview: markedRow(
            [
              marked(1, `<div style="inline-size: 300px; max-inline-size: 100%">${appScreen(mailBody, { width: 300, height: 280, dock: docked('Acciones del mensaje', mailActions()) })}</div>`),
              marked(2, `<div style="inline-size: 300px; max-inline-size: 100%">${appScreen(mailBody, { width: 300, height: 280, place: 'center', floating: toolbar('Acciones del mensaje', mailActions()) })}</div>`),
            ],
            '28px 40px',
          ),
          legend: [
            { num: 1, label: 'Acoplada', detail: '· siempre en el mismo sitio' },
            { num: 2, label: 'Flotante', detail: '· más ligera, sobre el contenido' },
          ],
          code: `<!-- Acoplada -->
<div class="mn-toolbar" data-mn-docked aria-label="Acciones del mensaje">
  <button class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Eliminar"><svg>...</svg></button>
</div>

<!-- Flotante -->
<div class="mn-toolbar" aria-label="Acciones del mensaje">
  <button class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Eliminar"><svg>...</svg></button>
</div>`,
        },
        {
          id: 'cmp-tb-color',
          title: 'Color',
          description: 'Pulsa la estrella: lo activo se marca en las dos.',
          preview: markedRow(
            ['', 'data-mn-variant="vibrant"'].map((attrs, i) =>
              marked(
                i + 1,
                toolbar(
                  i ? 'Barra vibrante' : 'Barra estándar',
                  iconBtn('Destacar', ICONS.star, { attrs: 'data-doc-toggle aria-pressed="true"', glyph: toggleGlyph(ICONS.star, 24) }) + mailActions(3),
                  attrs,
                ),
              ),
            ),
            '28px 56px',
          ),
          legend: [
            { num: 1, label: 'Estándar', detail: '· deja el protagonismo al contenido' },
            { num: 2, label: 'Vibrante', detail: '· pone el foco en las acciones' },
          ],
          code: `<div class="mn-toolbar" aria-label="Acciones del mensaje">
  <button class="mn-button mn-icon-button" aria-label="Destacar" aria-pressed="true">
    <svg>...</svg>
  </button>
  <button class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
</div>

<div class="mn-toolbar" data-mn-variant="vibrant" aria-label="Acciones del mensaje">
  <button class="mn-button mn-icon-button" aria-label="Destacar" aria-pressed="true">
    <svg>...</svg>
  </button>
  <button class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
</div>`,
        },
        {
          id: 'cmp-tb-orientation',
          title: 'Orientación',
          description: 'La flotante también puede ir en vertical, junto al borde de una pantalla amplia.',
          preview: markedRow(
            [
              marked(1, `<div style="inline-size: 252px; max-inline-size: 100%">${appScreen(mailPhoto('forestTrail', 'Sendero entre árboles', 284, 0), { width: 252, height: 284, padding: '0', place: 'center', floating: toolbar('Acciones del mensaje', mailActions()) })}</div>`),
              marked(
                2,
                `<div style="inline-size: 452px; max-inline-size: 100%">${appScreen(mailPhoto('forestTrail', 'Sendero entre árboles', 284, 0), { width: 452, height: 284, padding: '0', place: 'side', floating: toolbar('Acciones del mensaje', mailActions(), 'data-mn-orientation="vertical"') })}</div>`,
              ),
            ],
            '28px 32px',
          ),
          legend: [
            { num: 1, label: 'Horizontal', detail: '· abajo, cerca del pulgar' },
            { num: 2, label: 'Vertical', detail: '· al lado, en pantallas amplias' },
          ],
          code: `<div class="mn-toolbar" aria-label="Acciones del mensaje">
  <button class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Eliminar"><svg>...</svg></button>
</div>

<div class="mn-toolbar" data-mn-orientation="vertical" aria-label="Acciones del mensaje">
  <button class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Eliminar"><svg>...</svg></button>
</div>`,
        },
        {
          id: 'cmp-tb-arrangement',
          title: 'Distribución',
          description: 'La acoplada reparte sus acciones, las centra o deja una al final.',
          backdrop: 'sheet',
          preview: sizeLadder([
            screenFoot(docked('Acciones repartidas', mailActions(), 'justify-content: space-between; padding-inline: 20px')),
            screenFoot(docked('Acciones centradas', mailActions(), 'justify-content: center; gap: 24px')),
            screenFoot(docked('Acciones y respuesta', `<div class="mn-toolbar-group">${mailActions(3)}</div>${replyButton}`, 'justify-content: flex-start; padding-inline: 14px')),
          ]),
          legend: [
            { num: 1, label: 'Repartidas', detail: '· en pantallas estrechas' },
            { num: 2, label: 'Centradas', detail: '· en pantallas amplias' },
            { num: 3, label: 'Con acción principal', detail: '· separada, al final' },
          ],
          code: `<div class="mn-toolbar" data-mn-docked aria-label="Acciones del mensaje">
  <div class="mn-toolbar-group">
    <button class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
    <button class="mn-button mn-icon-button" aria-label="Eliminar"><svg>...</svg></button>
  </div>
  <button class="mn-button">Responder</button>
</div>`,
        },
        {
          id: 'cmp-tb-fab',
          title: 'Con FAB',
          description: 'Un FAB al lado reserva el sitio más visible para la acción principal.',
          preview: markedRow(
            [
              marked(1, `<div class="mn-row" style="align-items: center; gap: 8px; flex-wrap: nowrap">${toolbar('Acciones del mensaje', mailActions(3), 'data-mn-variant="vibrant"')}${replyFab}</div>`),
              marked(2, `<div class="mn-row" style="align-items: center; gap: 8px; flex-wrap: nowrap">${replyFab}${toolbar('Acciones del mensaje', mailActions(3), 'data-mn-variant="vibrant"')}</div>`),
            ],
            '28px 56px',
          ),
          legend: [
            { num: 1, label: 'Al final', detail: '· lo habitual' },
            { num: 2, label: 'Al inicio', detail: '· cuando ese lado queda más a mano' },
          ],
          code: `<div class="mn-row mn-gap-2">
  <div class="mn-toolbar" data-mn-variant="vibrant" aria-label="Acciones del mensaje">
    <button class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
    <button class="mn-button mn-icon-button" aria-label="Eliminar"><svg>...</svg></button>
  </div>
  <button class="mn-fab" data-mn-variant="tertiary-container" aria-label="Responder">
    <svg>...</svg>
  </button>
</div>`,
        },
        {
          id: 'cmp-tb-compact',
          title: 'Compacta',
          description: 'Más baja y sin textos, para devolver espacio al contenido.',
          preview: markedRow(
            [marked(1, toolbar('Barra normal', mailActions(2) + replyButton), px(64)), marked(2, toolbar('Barra compacta', mailActions(2) + replyButton, 'data-mn-collapsed'), px(48))],
            '28px 56px',
          ),
          legend: [
            { num: 1, label: 'Normal', detail: '· con texto en la acción principal' },
            { num: 2, label: 'Compacta', detail: '· solo iconos' },
          ],
          code: `<div class="mn-toolbar" data-mn-collapsed aria-label="Acciones del mensaje">
  <button class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
  <button class="mn-button">
    <svg>...</svg>
    <span>Responder</span>
  </button>
</div>`,
        },
        {
          id: 'cmp-tb-scroll-exit',
          title: 'Al desplazar',
          description: 'Baja por el correo: la barra se aparta mientras lees. Vuelve al subir, o al llegar a ella con el teclado.',
          centered: false,
          preview: `
            <div class="doc-mini-app" style="max-inline-size: 372px; margin-inline: auto; border-radius: 24px; background: var(--doc-demo-card)">
              <div id="cmp-tb-scroller" tabindex="0" role="region" aria-label="Correo de Lucía Vega" style="block-size: 348px; overflow-y: auto; scrollbar-width: thin">
                <div class="mn-stack" style="gap: 14px; padding: 18px 20px 104px">
                  ${mailBody}
                  ${mailPhoto('forestTrail', 'Sendero entre árboles')}
                  <p class="mn-body-medium mn-text-muted mn-m-0">La primera hora es bosque y sombra. Después hay un puente y empieza la subida.</p>
                  ${mailPhoto('pineLake', 'Lago rodeado de pinos')}
                  <p class="mn-body-medium mn-text-muted mn-m-0">Comemos en el refugio, arriba del todo. Si el día está claro, se ve el mar.</p>
                  ${mailPhoto('mountainDawn', 'Montañas al amanecer')}
                  <p class="mn-body-medium mn-text-muted mn-m-0">Volvemos antes de las seis. ¿Te recojo a las ocho y media?</p>
                </div>
              </div>
              ${toolbar('Acciones del mensaje', mailActions(3) + replyButton, 'id="cmp-tb-exit-bar" data-mn-variant="vibrant" data-mn-scroll-target="cmp-tb-scroller" style="position: absolute; inset-block-end: 16px; inset-inline: 0; margin-inline: auto; inline-size: fit-content"')}
            </div>
          `,
          controls: `
            <div class="mn-row mn-gap-2" style="flex-wrap: wrap">
              <button id="cmp-tb-collapse-btn" type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="xs" aria-pressed="false">Compacta</button>
              <button id="cmp-tb-reset-btn" type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">Volver arriba</button>
            </div>
          `,
          code: `<main id="message" style="overflow-y: auto">...</main>

<div
  class="mn-toolbar"
  data-mn-variant="vibrant"
  data-mn-scroll-target="message"
  aria-label="Acciones del mensaje"
>
  <button class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Eliminar"><svg>...</svg></button>
</div>`,
        },
        {
          id: 'cmp-tb-overflow',
          title: 'Desbordamiento',
          description: 'Mueve el control para estrechar la barra: las acciones sobrantes se recogen en un menú.',
          centered: false,
          preview: `
            <div style="display: grid; justify-items: center; inline-size: 100%">
              <div id="cmp-tb-ov-box" style="inline-size: min(300px, 100%); max-inline-size: 100%; padding: 14px 16px; border: 1px dashed var(--mn-color-outline-variant); border-radius: 16px; background: var(--doc-demo-card)">
                <div class="mn-toolbar" data-mn-overflow data-mn-overflow-label="Más acciones" aria-label="Acciones rápidas" style="inline-size: 100%">
                  <button type="button" class="mn-button" data-mn-variant="text">${icon(ICONS.copy, 20)}<span>Copiar</span></button>
                  <button type="button" class="mn-button" data-mn-variant="text">${icon(ICONS.share, 20)}<span>Compartir</span></button>
                  <button type="button" class="mn-button" data-mn-variant="text">${icon(ICONS.archive, 20)}<span>Archivar</span></button>
                  <button type="button" class="mn-button" data-mn-variant="text">${icon(ICONS.delete, 20)}<span>Eliminar</span></button>
                </div>
              </div>
            </div>
          `,
          controls: `<mn-slider id="cmp-tb-ov-slider" value="300" min="180" max="480" aria-label="Ancho de la barra"></mn-slider>`,
          code: `<div class="mn-toolbar" data-mn-overflow data-mn-overflow-label="Más acciones" aria-label="Acciones rápidas">
  <button type="button" class="mn-button" data-mn-variant="text">Copiar</button>
  <button type="button" class="mn-button" data-mn-variant="text">Compartir</button>
  <button type="button" class="mn-button" data-mn-variant="text">Archivar</button>
  <button type="button" class="mn-button" data-mn-variant="text">Eliminar</button>
</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Una acción destacada',
          caption: 'Una sola con color y nombre; las demás, solo con su icono.',
          preview: appScreen(mailBody, { width: 300, height: 268, place: 'center', floating: toolbar('Acciones del mensaje', mailActions(2) + replyButton) }),
        },
        {
          kind: 'dont',
          title: 'Todo a la vez',
          caption: 'Si todas llevan color y texto, nada destaca y cuesta elegir.',
          preview: appScreen(mailBody, {
            width: 300,
            height: 268,
            place: 'center',
            floating: toolbar(
              'Demasiadas acciones destacadas',
              `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="xs">Responder</button><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="xs">Archivar</button><button type="button" class="mn-button" data-mn-variant="error" data-mn-size="xs">Eliminar</button>`,
              'style="padding-inline: 12px"',
            ),
          }),
        },
        {
          kind: 'do',
          title: 'Separada del borde',
          caption: 'La flotante necesita aire: 16 px hasta el borde, 24 si va en vertical.',
          preview: appScreen(mailBody, { width: 300, height: 268, place: 'center', floating: toolbar('Acciones del mensaje', mailActions()) }),
        },
        {
          kind: 'dont',
          title: 'Encima de la navegación',
          caption: 'Dos barras en el mismo borde compiten entre sí. Quédate con una.',
          preview: appScreen(mailBody, {
            width: 300,
            height: 268,
            place: 'center',
            floating: toolbar('Acciones del mensaje', mailActions()),
            dock: navDock([
              [ICONS.mail, 'Correo'],
              [ICONS.group, 'Salas'],
              [ICONS.calendar, 'Agenda'],
            ]),
          }),
        },
      ],
    },
    develop: {
      intro: 'Es HTML con clases. El código añade las flechas del teclado y, si se lo pides, la aparta al bajar.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<div class="mn-toolbar" aria-label="Acciones del mensaje">
  <button class="mn-button mn-icon-button" aria-label="Archivar"><svg>...</svg></button>
  <button class="mn-button mn-icon-button" aria-label="Eliminar"><svg>...</svg></button>
  <button class="mn-button">Responder</button>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceToolbar } from '@moni-labs/ui';

enhanceToolbar(element, { scrollExit: true });`,
        },
      ],
      examples: [
        {
          title: 'Solo cuando hay algo elegido',
          description: 'Con `data-mn-hidden` sale de la pantalla, y nadie llega a sus acciones por error.',
          lang: 'HTML',
          code: `<div class="mn-list" id="photos" data-mn-selectable data-mn-multiple>...</div>
<div class="mn-toolbar" id="actions" data-mn-hidden aria-label="Fotos elegidas">...</div>

<script type="module">
  const actions = document.querySelector('#actions');

  document.querySelector('#photos').addEventListener('change', (event) => {
    actions.toggleAttribute('data-mn-hidden', event.detail.values.length === 0);
  });
</script>`,
        },
        {
          title: 'En React',
          description: 'Se aparta al bajar por la página.',
          lang: 'TSX',
          code: `import { Button, Icon, IconButton, Toolbar } from '@moni-labs/ui-react';

export function MessageActions({ message }) {
  return (
    <Toolbar label="Acciones del mensaje" scrollExit>
      <IconButton label="Archivar" onClick={() => archive(message)}>
        <Icon name="archive" />
      </IconButton>
      <IconButton label="Eliminar" onClick={() => remove(message)}>
        <Icon name="delete" />
      </IconButton>
      <Button onClick={() => reply(message)}>Responder</Button>
    </Toolbar>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Un botón se queda marcado con `pressed`.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { ref } from 'vue';
import { Icon, IconButton, Toolbar } from '@moni-labs/ui-vue';

const isStarred = ref(false);
</script>

<template>
  <Toolbar label="Acciones del mensaje" scroll-exit>
    <IconButton label="Destacar" :pressed="isStarred" @click="isStarred = !isStarred">
      <Icon name="star" />
    </IconButton>
    <IconButton label="Archivar" @click="archive">
      <Icon name="archive" />
    </IconButton>
  </Toolbar>
</template>`,
        },
        {
          title: 'Acciones en menú automático',
          description: 'Con `data-mn-overflow`, la barra observa su ancho y agrupa las acciones que no caben en un menú.',
          lang: 'TS',
          code: `import { enhanceToolbar } from '@moni-labs/ui';

const toolbar = document.querySelector<HTMLElement>('.mn-toolbar')!;
enhanceToolbar(toolbar, {
  overflow: true,
  overflowLabel: 'Más acciones',
});`,
        },
      ],
      attributes: [
        { name: '.mn-toolbar', type: 'clase', description: 'La barra. Es flotante si no se dice otra cosa. Necesita un `aria-label`.' },
        { name: '.mn-toolbar-group', type: 'clase', description: 'Varias acciones que van juntas.' },
        { name: 'data-mn-variant', type: '"standard" | "vibrant"', defaultVal: '"standard"', description: 'En `.mn-toolbar`. `vibrant` destaca más.' },
        { name: 'data-mn-orientation', type: '"horizontal" | "vertical"', defaultVal: '"horizontal"', description: 'En `.mn-toolbar`. En fila o en columna.' },
        { name: 'data-mn-docked', type: 'booleano', description: 'En `.mn-toolbar`. Ocupa todo el ancho, pegada al borde de la página.' },
        { name: 'data-mn-collapsed', type: 'booleano', description: 'En `.mn-toolbar`. Más baja y solo con los iconos. Los textos que van en un `<span>` no se ven, pero se siguen leyendo en voz alta.' },
        { name: 'data-mn-flat', type: 'booleano', description: 'En `.mn-toolbar`. Sin sombra.' },
        { name: 'data-mn-scroll-exit', type: 'booleano', description: 'En `.mn-toolbar`. Se aparta al bajar. Vuelve al subir, o al llegar a ella con el teclado.' },
        { name: 'data-mn-scroll-target', type: 'id', description: 'En `.mn-toolbar`. Lo que se desplaza; con él ya no hace falta `data-mn-scroll-exit`. Si no se dice, es la caja que la rodea o la página.' },
        { name: 'data-mn-exit-direction', type: '"bottom" | "top" | "start" | "end"', defaultVal: '"bottom"', description: 'En `.mn-toolbar`. Por dónde se aparta.' },
        { name: 'data-mn-overflow', type: 'booleano', description: 'En `.mn-toolbar`. Recoge las acciones que no caben en un menú automático.' },
        { name: 'data-mn-overflow-label', type: 'texto', defaultVal: '"More"', description: 'En `.mn-toolbar`. Nombre accesible del botón de desbordamiento.' },
        { name: 'data-mn-hidden', type: 'booleano', description: 'En `.mn-toolbar`. La esconde tu página.' },
      ],
      jsApi: [
        { name: 'enhanceToolbar(el, options?)', type: '() => void', description: 'Opciones: `scrollExit`, `scrollTarget` (un elemento, `window` o un `id`), `exitDirection`, `overflow` y `overflowLabel`. Devuelve cómo quitarlo.' },
      ],
      notes: [
        'La flotante no se coloca sola: ponla donde quieras con `position: sticky` o `fixed`.',
        'Cuando se pulsa un botón que se queda marcado, `aria-pressed` lo cambia tu página.',
        'Sin JavaScript, añade `role="toolbar"`: sin él no se lee su `aria-label`.',
        'Si importas el CSS por componentes: button.min.css y fab-toolbar.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de la barra flotante',
        caption: 'Tres acciones con su icono, la principal con su nombre y un FAB al lado.',
        markup: `<svg viewBox="0 12 680 220" role="img" aria-label="Partes de una barra flotante">
          <defs>
            <clipPath id="tb-anat-pill">
              <rect x="162" y="70" width="292" height="64" rx="32" />
            </clipPath>
          </defs>
          <!-- The page around -->
          <rect x="44" y="28" width="592" height="148" rx="20" fill="var(--mn-color-surface-container-low)" opacity="0.55" />
          <rect x="44" y="28" width="592" height="148" rx="20" fill="none" stroke="var(--mn-color-outline-variant)" stroke-width="1.4" stroke-dasharray="5 5" />

          <!-- The bar: 64px tall, with 8px inside at each end -->
          <rect x="162" y="70" width="292" height="64" rx="32" fill="var(--mn-color-surface-container)" stroke="var(--mn-color-outline-variant)" stroke-width="1.5" />
          <g clip-path="url(#tb-anat-pill)" fill="var(--mn-color-primary)" opacity="0.28">
            <rect x="162" y="70" width="8" height="64" />
            <rect x="446" y="70" width="8" height="64" />
          </g>

          <!-- Three actions of 40px, 4px apart -->
          <rect x="170" y="82" width="128" height="40" rx="20" fill="none" stroke="var(--mn-color-primary)" stroke-dasharray="3 3" stroke-width="1.1" opacity="0.7" />
          <g fill="var(--mn-color-on-surface-variant)">
            <circle cx="190" cy="102" r="20" opacity="0.12" />
            <circle cx="234" cy="102" r="20" opacity="0.12" />
            <circle cx="278" cy="102" r="20" opacity="0.12" />
            <path transform="translate(50 0)" d="M135 107h10v-1.6h-10v1.6Zm5-11v6.2l2.4-2.4 1.1 1.1-4.3 4.3-4.3-4.3 1.1-1.1 2.4 2.4V96h1.6Z" />
            <path transform="translate(46 0)" d="M184 107a1.5 1.5 0 0 0 1.5 1.5h5a1.5 1.5 0 0 0 1.5-1.5v-8h-8v8Zm9-10.5h-2.5l-.8-.8h-3.4l-.8.8H183v1.5h10v-1.5Z" />
            <path transform="translate(42 0)" d="M236 96l1.7 3.5 3.8.6-2.8 2.7.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.7 3.8-.6L236 96Z" />
          </g>

          <!-- The main action -->
          <rect x="302" y="82" width="144" height="40" rx="20" fill="var(--mn-color-primary)" />
          <path d="M340 102h10M345 97v10" stroke="var(--mn-color-on-primary)" stroke-width="2" stroke-linecap="round" />
          <text x="382" y="107" text-anchor="middle" fill="var(--mn-color-on-primary)" font-family="var(--mn-font-plain)" font-size="14" font-weight="600">Nuevo</text>

          <!-- 8px up to the FAB -->
          <rect x="454" y="82" width="8" height="40" fill="var(--mn-color-tertiary)" opacity="0.22" />
          <text x="458" y="62" text-anchor="middle" fill="var(--mn-color-tertiary)" font-family="var(--mn-font-mono)" font-size="10.5" font-weight="700">8px</text>
          <rect x="462" y="74" width="56" height="56" rx="16" fill="var(--mn-color-tertiary-container)" stroke="var(--mn-color-outline-variant)" stroke-width="1" />
          <path d="M494 95l-7 7 7 7M487 102h12" fill="none" stroke="var(--mn-color-on-tertiary-container)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />

          <!-- Height -->
          <path d="M144 70v64M139 70h10M139 134h10" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.3" />
          <text x="132" y="106" text-anchor="end" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">64px</text>

          <!-- Up to the edge of the page -->
          <path d="M566 134v42M562 139l4-5 4 5M562 171l4 5 4-5" fill="none" stroke="var(--mn-color-primary)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          <text x="578" y="159" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">16px</text>

          <line x1="200" y1="70" x2="200" y2="51" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="200" cy="70" r="2.6" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(200, 40, 1)}
          <line x1="166" y1="114" x2="166" y2="192" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="166" cy="114" r="2.6" fill="var(--mn-color-primary)" />
          ${svgCallout(166, 204, 2)}
          <line x1="234" y1="82" x2="234" y2="51" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="234" cy="82" r="2.6" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(234, 40, 3)}
          <line x1="490" y1="130" x2="374" y2="192" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" stroke-dasharray="3 3" />
          <circle cx="490" cy="130" r="2.6" fill="var(--mn-color-on-surface-variant)" />
          <line x1="374" y1="122" x2="374" y2="192" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="374" cy="122" r="2.6" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(374, 204, 4)}
          <line x1="566" y1="176" x2="566" y2="192" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="566" cy="176" r="2.6" fill="var(--mn-color-primary)" />
          ${svgCallout(566, 204, 5)}
        </svg>`,
        parts: [
          { num: 1, label: 'Barra', detail: '· una píldora con sombra' },
          { num: 2, label: 'Relleno', detail: '· 8px a cada lado' },
          { num: 3, label: 'Acciones', detail: '· de 40px, a 4px una de otra' },
          { num: 4, label: 'Acción principal', detail: '· dentro, o en un FAB a 8px' },
          { num: 5, label: 'Margen', detail: '· como mínimo, 16px hasta el borde' },
        ],
      },
      measurements: [
        { property: 'Alto', tokenOrAttr: '.mn-toolbar', value: '64px', note: 'Con 8px de relleno' },
        { property: 'Entre acciones', tokenOrAttr: '.mn-toolbar', value: '4px' },
        { property: 'Compacta', tokenOrAttr: 'data-mn-collapsed', value: '48px' },
        { property: 'En vertical', tokenOrAttr: 'data-mn-orientation="vertical"', value: '64px', note: 'De ancho. Crece con el botón más ancho' },
        { property: 'Acoplada', tokenOrAttr: 'data-mn-docked', value: '100%', note: 'De ancho, con 16px a cada lado' },
        { property: 'Entre acciones, acoplada', tokenOrAttr: 'data-mn-docked', value: '8px', note: 'Desde 600px de pantalla, 12px y centradas' },
        { property: 'Hasta el borde', tokenOrAttr: 'margin', value: '16px', note: 'La flotante. En vertical, 24px. Lo pone tu página' },
        { property: 'Hasta el FAB', tokenOrAttr: 'gap', value: '8px', note: 'Lo pone tu página' },
      ],
      tokens: [
        { property: 'Fondo', tokenOrAttr: '--mn-color-surface-container', value: 'color' },
        { property: 'Iconos', tokenOrAttr: '--mn-color-on-surface-variant', value: 'color' },
        { property: 'Acción marcada', tokenOrAttr: '--mn-color-secondary-container', value: 'color' },
        { property: 'Fondo, vibrante', tokenOrAttr: '--mn-color-primary-container', value: 'color' },
        { property: 'Iconos, vibrante', tokenOrAttr: '--mn-color-on-primary-container', value: 'color' },
        { property: 'Acción marcada, vibrante', tokenOrAttr: '--mn-color-surface-container', value: 'color' },
        { property: 'Sombra', tokenOrAttr: '--mn-elevation-3', value: 'sombra', note: 'La acoplada, ninguna' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-full', value: 'redondas', note: 'La acoplada, rectas' },
      ],
      states: [
        { property: 'Acción marcada', tokenOrAttr: '[aria-pressed="true"]', value: 'color de fondo' },
        { property: 'Al bajar', tokenOrAttr: '[data-mn-scroll-exit]', value: 'sigue al desplazamiento', note: 'Si se queda a medias, termina de irse o vuelve' },
        { property: 'Escondida', tokenOrAttr: '[data-mn-hidden]', value: 'fuera de la pantalla', note: 'Tampoco se llega a ella con el teclado' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'En lugar de la sombra' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Pasa por cada acción.' },
        { keys: '← / →', action: 'Va a la acción anterior o a la siguiente. De la última pasa a la primera. En vertical, ↑ / ↓.' },
        { keys: 'Inicio / Fin', action: 'Va a la primera o a la última.' },
        { keys: 'Enter / Espacio', action: 'Pulsa la acción.' },
      ],
      focus: [
        'Si se había apartado al bajar, vuelve al llegar a ella con el teclado, y no se va mientras la usas.',
        'En un campo de texto dentro de la barra, las flechas mueven el cursor.',
      ],
      aria: [
        { part: 'Barra', role: 'toolbar', attributes: 'aria-label, aria-orientation' },
        { part: 'Acción solo con icono', role: 'button', attributes: 'aria-label' },
        { part: 'Acción que se queda marcada', role: 'button', attributes: 'aria-pressed' },
      ],
      touchAndContrast: ['Cada acción responde en 48px, también en la compacta.', 'En alto contraste, la barra y la acción marcada tienen borde.'],
      reducedMotion: 'Con prefers-reduced-motion, sigue al desplazamiento, pero no se anima al terminar.',
      verified: [
        'Teclado, y cómo se aparta y vuelve, en Chromium, Firefox y WebKit (scripts/browser-checks/controls.ts y layouts.ts).',
        'Nombres, roles y contraste, en claro, en oscuro y en alto contraste (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Di en `aria-label` para qué son sus acciones: “Acciones del mensaje”, no “Barra”.',
        'No la pongas junto a una barra de navegación: las dos quieren el mismo borde.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'toolbar-standard',
    workbenchStory: 'toolbar',
    mount: (container) => {
      const disposers: Array<() => void> = [];
      const on = (el: HTMLElement | null | undefined, type: string, fn: (e: Event) => void) => {
        el?.addEventListener(type, fn);
        disposers.push(() => el?.removeEventListener(type, fn));
      };

      // The formatting bar changes the selected words of the note
      const words = container.querySelector<HTMLElement>('[data-tb-selection]');
      const formats = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-tb-fmt]'));
      const format = () => {
        if (!words) return;
        const is = (key: string) => formats.some((b) => b.dataset.tbFmt === key && b.getAttribute('aria-pressed') === 'true');
        words.style.fontWeight = is('bold') ? '700' : '';
        words.style.fontStyle = is('italic') ? 'italic' : '';
        words.style.textDecoration = is('underline') || is('link') ? 'underline' : '';
        words.style.color = is('link') ? 'var(--mn-color-primary)' : is('accent') ? 'var(--mn-color-tertiary)' : '';
      };
      formats.forEach((b) =>
        on(b, 'click', () => {
          b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
          format();
        }),
      );
      format();

      const scroller = container.querySelector<HTMLElement>('#cmp-tb-scroller');
      const bar = container.querySelector<HTMLElement>('#cmp-tb-exit-bar');
      const compact = container.querySelector<HTMLButtonElement>('#cmp-tb-collapse-btn');
      on(compact, 'click', () => compact?.setAttribute('aria-pressed', String(Boolean(bar?.toggleAttribute('data-mn-collapsed')))));
      on(container.querySelector<HTMLElement>('#cmp-tb-reset-btn'), 'click', () => scroller?.scrollTo({ top: 0, behavior: 'smooth' }));

      const ovBox = container.querySelector<HTMLElement>('#cmp-tb-ov-box');
      const ovSlider = container.querySelector<HTMLElement & { valueAsNumber: number }>('#cmp-tb-ov-slider');
      on(ovSlider, 'input', () => {
        if (ovBox && ovSlider) ovBox.style.inlineSize = `min(${ovSlider.valueAsNumber}px, 100%)`;
      });

      return () => disposers.forEach((d) => d());
    },
  },

  /* ==========================================================================
   * 2. BADGES
   * ========================================================================== */
  {
    slug: 'badges',
    title: 'Badges',
    category: 'Comunicación',
    icon: ICONS.notifications,
    summary: 'Un punto o un número que avisa de que hay algo nuevo.',
    keywords: ['badge', 'dot', 'counter', 'notification', 'anchor', 'outlined', 'position', '999+'],
    cssModule: 'containment.min.css',
    cardPreview: `
      <div class="mn-row mn-justify-center" style="align-items: center; gap: 24px; --mn-badge-ring-color: light-dark(#eae3f8, #262333); pointer-events: none" aria-hidden="true">
        <span class="mn-badge-anchor">
          <span class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="s">${icon(ICONS.notifications, 22)}</span>
          <span class="mn-badge" data-mn-position="top-end" data-mn-outlined>4</span>
        </span>
        <span class="mn-badge-anchor">
          <span class="mn-button mn-icon-button" data-mn-variant="outlined" data-mn-size="s">${icon(ICONS.mail, 22)}</span>
          <span class="mn-badge" data-mn-dot data-mn-position="top-end" data-mn-outlined></span>
        </span>
        <span class="mn-badge-anchor">
          <span class="mn-avatar">${mediaImg('portraitStudio1', '')}</span>
          <span class="mn-badge" data-mn-position="top-end" data-mn-outlined>12</span>
        </span>
      </div>
    `,
    heroPreview: '',
        overview: {
      introLead:
        'Un badge avisa de que hay algo nuevo: un punto o un número sobre un icono.',
      introFigure: {
        preview: introStage(
          `
            <div class="mn-nav-bar" aria-hidden="true" style="inline-size: 100%; max-inline-size: 330px; border-radius: 22px; background: var(--mn-color-surface); box-shadow: var(--mn-elevation-1); pointer-events: none">
              ${destination(ICONS.mail, 'Correo', '999+')}
              ${destination(ICONS.notifications, 'Avisos', '10')}
              ${destination(ICONS.group, 'Salas', '')}
              ${destination(ICONS.calendar, 'Agenda', '3')}
            </div>
          `,
          '40px 20px',
        ),
        caption: 'Correo, Avisos y Agenda dicen cuánto hay; Salas solo dice que hay algo.',
      },
      highlights: [
        'Un punto para novedades; un número cuando la cantidad importa.',
        'Cuatro caracteres como máximo: a partir de mil, 999+.',
        'En la esquina superior del icono, creciendo hacia fuera.',
        'Desaparece al abrir el destino o cuando no queda nada pendiente.',
      ],
      examples: [
        {
          id: 'cmp-badge-sizes',
          title: 'Tamaños',
          description: 'El punto avisa sin decir cuánto; el número, en dos alturas, lo cuenta.',
          preview: markedRow(
            [
              marked(1, enlarged(badged(icon(ICONS.notifications, 24), '')), px(6)),
              marked(2, enlarged(badged(icon(ICONS.notifications, 24), '3')), px(16)),
              marked(3, enlarged(badged(icon(ICONS.notifications, 24), '3', 'data-mn-size="l"')), px(20)),
            ],
            '24px 88px',
          ),
          legend: [
            { num: 1, label: 'Punto', detail: '· solo dice que hay novedades' },
            { num: 2, label: 'Número', detail: '· el de siempre, con su cifra' },
            { num: 3, label: 'Número grande', detail: '· para leerlo de lejos' },
          ],
          code: `<!-- Punto -->
<span class="mn-badge" data-mn-dot></span>

<!-- Número -->
<span class="mn-badge">3</span>

<!-- Número grande -->
<span class="mn-badge" data-mn-size="l">3</span>`,
        },
        {
          id: 'cmp-badge-label',
          title: 'Contenido',
          description: 'El número crece hacia fuera para no tapar el icono, hasta un máximo de cuatro caracteres.',
          preview: markedRow(
            (
              [
                [ICONS.star, '3'],
                [ICONS.history, '10'],
                [ICONS.calendar, '99+'],
                [ICONS.mail, '999+'],
              ] as const
            ).map(([path, count], i) => marked(i + 1, enlarged(badged(icon(path, 24), count)))),
            '24px 72px',
          ),
          legend: [
            { num: 1, label: 'Un dígito', detail: '· un círculo' },
            { num: 2, label: 'Dos dígitos', detail: '· se alarga hacia el final' },
            { num: 3, label: '99+', detail: '· cuando basta con saber que son muchos' },
            { num: 4, label: '999+', detail: '· el máximo' },
          ],
          code: `<span class="mn-badge">3</span>
<span class="mn-badge">10</span>
<span class="mn-badge">99+</span>
<span class="mn-badge">999+</span>`,
        },
        {
          id: 'cmp-badge-colors',
          title: 'Color',
          description: 'El rojo es el de partida. Cambia de color solo si el aviso significa otra cosa.',
          preview: markedRow(
            ['error', 'primary', 'secondary', 'tertiary', 'success', 'warning', 'info'].map((role, i) =>
              marked(i + 1, enlarged(badged(icon(ICONS.notifications, 24), '3', i ? `style="background-color: var(--mn-color-${role}); color: var(--mn-color-on-${role})"` : ''), 1.75)),
            ),
            '24px 44px',
          ),
          legend: [
            { num: 1, label: 'Error', detail: '· el de partida: pide atención' },
            { num: 2, label: 'Primary', detail: '· una novedad sin urgencia' },
            { num: 3, label: 'Secondary', detail: '· un recuento neutro' },
            { num: 4, label: 'Tertiary', detail: '· un acento distinto' },
            { num: 5, label: 'Success', detail: '· algo ya está listo' },
            { num: 6, label: 'Warning', detail: '· conviene revisarlo' },
            { num: 7, label: 'Info', detail: '· solo informa' },
          ],
          code: `<span class="mn-badge">3</span>
<span class="mn-badge calm">3</span>

<style>
  .calm {
    background: var(--mn-color-primary);
    color: var(--mn-color-on-primary);
  }
</style>`,
        },
        {
          id: 'cmp-badge-outlined',
          title: 'Contorno',
          description: 'Un anillo del color del fondo separa el badge del botón o de la foto.',
          preview: markedRow(
            (
              [
                ['primary-container', iconBtn('Avisos, con novedades', ICONS.notifications, { variant: 'filled' }), ''],
                ['secondary-container', iconBtn('Mensajes, 7 sin leer', ICONS.mail, { variant: 'filled' }), '7'],
                ['surface-container-high', `<span class="mn-avatar">${mediaImg('portraitStudio1', '')}</span>`, '12'],
              ] as const
            ).map(([surface, host, count], i) =>
              marked(
                i + 1,
                enlarged(
                  `<div style="display: grid; padding: 20px 26px; border-radius: 20px; background: var(--mn-color-${surface}); --mn-badge-ring-color: var(--mn-color-${surface})">${badged(host, count, 'data-mn-outlined')}</div>`,
                  1.4,
                ),
              ),
            ),
            '28px 32px',
          ),
          legend: [
            { num: 1, label: 'Punto', detail: '· no se pierde sobre el botón' },
            { num: 2, label: 'Número', detail: '· se lee aunque sobresalga' },
            { num: 3, label: 'Foto', detail: '· el retrato conserva su borde' },
          ],
          code: `<div class="panel">
  <span class="mn-badge-anchor">
    <button class="mn-button mn-icon-button" aria-label="Mensajes, 7 sin leer">
      <svg>...</svg>
    </button>
    <span
      class="mn-badge"
      data-mn-position="top-end"
      data-mn-outlined
      aria-hidden="true"
    >7</span>
  </span>
</div>

<style>
  .panel {
    background: var(--mn-color-secondary-container);
    --mn-badge-ring-color: var(--mn-color-secondary-container);
  }
</style>`,
        },
        {
          id: 'cmp-badge-contexts',
          title: 'En contexto',
          description: 'Abre Mensajes, Avisos o Favoritos: al entrar, su badge desaparece.',
          preview: markedRow(
            [
              marked(
                1,
                `<nav data-badge-nav class="mn-nav-bar" aria-label="Barra de navegación" style="inline-size: 288px; max-inline-size: 100%; border-radius: 22px; box-shadow: var(--mn-elevation-1)">
                  ${destination(ICONS.home, 'Inicio', null, 'aria-current="page"')}
                  ${destination(ICONS.mail, 'Mensajes', '6', 'aria-label="Mensajes, 6 sin leer"')}
                  ${destination(ICONS.favorite, 'Favoritos', '', 'aria-label="Favoritos, con novedades"')}
                </nav>`,
              ),
              marked(
                2,
                `<nav data-badge-nav aria-label="Rail de navegación" style="display: flex; flex-direction: column; gap: 8px; inline-size: 92px; box-sizing: border-box; padding: 14px 6px; border-radius: 24px; background: var(--mn-color-surface-container); box-shadow: var(--mn-elevation-1)">
                  ${destination(ICONS.home, 'Inicio', null, 'aria-current="page" style="flex: 0 0 auto; inline-size: 100%"')}
                  ${destination(ICONS.notifications, 'Avisos', '3', 'aria-label="Avisos, 3 sin leer" style="flex: 0 0 auto; inline-size: 100%"')}
                  ${destination(ICONS.mail, 'Mensajes', '999+', 'aria-label="Mensajes, más de 999 sin leer" style="flex: 0 0 auto; inline-size: 100%"')}
                </nav>`,
              ),
              marked(
                3,
                `<div style="border-radius: 18px; overflow: hidden; background: var(--doc-demo-card); box-shadow: var(--mn-elevation-1)">
                  <div data-badge-nav class="mn-tabs" data-mn-variant="secondary" role="tablist" aria-label="Pestañas" style="background: transparent">
                    <button type="button" class="mn-tab" role="tab" aria-selected="true">Todo</button>
                    <button type="button" class="mn-tab" role="tab" aria-selected="false" aria-label="Avisos, 5 sin leer"><span>Avisos</span><span class="mn-badge" aria-hidden="true">5</span></button>
                  </div>
                </div>`,
              ),
              marked(4, `<div style="padding: 14px 18px; border-radius: 20px; background: var(--doc-demo-card); box-shadow: var(--mn-elevation-1); --mn-badge-ring-color: var(--doc-demo-card)">${badged(iconBtn('Mensajes, 4 sin leer', ICONS.mail, { variant: 'tonal' }), '4', 'data-mn-variant="outlined"')}</div>`),
            ],
            '28px 36px',
            'center',
          ),
          legend: [
            { num: 1, label: 'Barra de navegación', detail: '· sobre el icono' },
            { num: 2, label: 'Rail', detail: '· igual, en vertical' },
            { num: 3, label: 'Pestaña', detail: '· detrás del texto' },
            { num: 4, label: 'Botón de icono', detail: '· en su borde, con contorno' },
          ],
          code: `<nav class="mn-nav-bar" aria-label="Secciones">
  <a class="mn-nav-item" href="/messages" aria-label="Mensajes, 6 sin leer">
    <span class="mn-nav-item-pill">
      <span class="mn-badge-anchor">
        <svg>...</svg>
        <span class="mn-badge" data-mn-position="top-end">6</span>
      </span>
    </span>
    <span>Mensajes</span>
  </a>
  ...
</nav>`,
        },
        {
          id: 'cmp-badge-positions',
          title: 'Posición',
          description: 'Arriba y al final es lo habitual. Cambia de esquina si ese sitio ya está ocupado.',
          preview: markedRow(
            [
              marked(1, enlarged(badged(`<span class="mn-avatar">${mediaImg('portraitStudio1', '')}</span>`, '4', 'data-badge-pos-target data-mn-outlined'), 1.5)),
              marked(2, enlarged(badged(iconBtn('Mensajes, 12 sin leer', ICONS.mail, { variant: 'tonal' }), '12', 'data-badge-pos-target data-mn-outlined'), 1.5)),
              marked(3, enlarged(badged('<span class="mn-avatar">S</span>', '', 'data-badge-pos-target data-mn-outlined'), 1.5)),
            ],
            '28px 72px',
            'center',
            { style: '--mn-badge-ring-color: var(--doc-sheet)' },
          ),
          legend: [
            { num: 1, label: 'Foto', detail: '· mensajes de esa persona' },
            { num: 2, label: 'Botón de icono', detail: '· total sin leer' },
            { num: 3, label: 'Iniciales', detail: '· hay algo nuevo' },
          ],
          controls: `
            <div class="mn-row mn-gap-2" style="align-items: center; flex-wrap: wrap; min-inline-size: 0; max-inline-size: 100%">
              <span class="mn-label-medium">Esquina</span>
              <div style="max-inline-size: 100%; min-inline-size: 0; overflow: auto hidden; scrollbar-width: none">
                <div id="cmp-badge-pos-group" class="mn-button-group" data-mn-variant="connected" data-mn-selection-required data-mn-size="xs" role="group" aria-label="Esquina del badge">
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-badge-pos="top-end" aria-pressed="true">Arriba, al final</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-badge-pos="top-start" aria-pressed="false">Arriba, al inicio</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-badge-pos="bottom-end" aria-pressed="false">Abajo, al final</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-badge-pos="bottom-start" aria-pressed="false">Abajo, al inicio</button>
                </div>
              </div>
            </div>
          `,
          code: `<span class="mn-badge-anchor">
  <span class="mn-avatar">AR</span>
  <span class="mn-badge" data-mn-position="bottom-end" data-mn-outlined>4</span>
</span>`,
        },
        {
          id: 'cmp-badge-live',
          title: 'Contador',
          description: 'Recibe avisos y léelos: el número crece, se detiene en 999+ y desaparece al llegar a cero.',
          preview: `
            <div class="doc-mini-app" style="max-inline-size: 348px; margin-inline: auto; border-radius: 24px; background: var(--doc-demo-card)">
              <div class="mn-stack" style="gap: 16px; padding: 18px 18px 20px; --mn-badge-ring-color: var(--doc-demo-card)">
                <div class="mn-row mn-justify-between" style="align-items: center; gap: 12px; flex-wrap: nowrap; padding-inline-end: 14px">
                  <span class="mn-stack" style="gap: 1px"><span class="mn-title-medium mn-emphasized">Hola, Elena</span><span id="cmp-badge-live-copy" class="mn-body-small mn-text-muted" role="status">12 sin leer</span></span>
                  ${badged(iconBtn('Avisos, 12 sin leer', ICONS.notifications, { variant: 'tonal', attrs: 'data-badge-live-host data-badge-live-clear' }), '12', 'data-mn-outlined data-badge-live-value')}
                </div>
                ${mediaRow('mountainDawn', 'Ruta del mirador', 'Sábado · 9:00')}
              </div>
              <nav class="mn-nav-bar" aria-label="Destinos" style="inline-size: 100%">
                ${destination(ICONS.home, 'Inicio', null, 'aria-current="page"')}
                <button type="button" class="mn-nav-item" data-badge-live-host data-badge-live-clear aria-label="Avisos, 12 sin leer"><span class="mn-nav-item-pill">${badged(icon(ICONS.notifications, 24), '12', 'data-badge-live-value')}</span><span>Avisos</span></button>
                ${destination(ICONS.mail, 'Mensajes', null)}
              </nav>
            </div>
          `,
          controls: `
            <div class="mn-row mn-gap-2" style="flex-wrap: wrap" role="group" aria-label="Probar el contador">
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-badge-live-add="1">Llega uno</button>
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-badge-live-add="1000">Llegan mil</button>
              <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="xs" data-badge-live-clear>Leer todos</button>
            </div>
          `,
          lang: 'TS',
          code: `function setUnread(count: number) {
  badge.textContent = count > 999 ? '999+' : String(count);
  badge.hidden = count === 0;
  bell.setAttribute('aria-label', count ? \`Avisos, \${count} sin leer\` : 'Avisos');
}`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Corto y en su esquina',
          caption: 'Un número breve, arriba y al final del icono, que se siga reconociendo.',
          preview: `<div class="mn-nav-bar" aria-hidden="true" style="inline-size: 300px; max-inline-size: 100%; border-radius: 22px; background: var(--doc-demo-card); box-shadow: var(--mn-elevation-1); pointer-events: none">${destination(ICONS.home, 'Inicio', null, 'aria-current="page" tabindex="-1"')}${destination(ICONS.mail, 'Mensajes', '12', 'tabindex="-1"')}${destination(ICONS.notifications, 'Avisos', '', 'tabindex="-1"')}</div>`,
        },
        {
          kind: 'dont',
          title: 'Frases enteras',
          caption: 'Un badge no es una etiqueta: con más de cuatro caracteres tapa el icono.',
          preview: `<div class="mn-nav-bar" aria-hidden="true" style="inline-size: 300px; max-inline-size: 100%; border-radius: 22px; background: var(--doc-demo-card); box-shadow: var(--mn-elevation-1); pointer-events: none">${destination(ICONS.home, 'Inicio', null, 'aria-current="page" tabindex="-1"')}<button type="button" class="mn-nav-item" tabindex="-1"><span class="mn-nav-item-pill">${badged(icon(ICONS.mail, 24), '12 nuevos', 'style="left: 50%; right: auto; translate: -50% 0"')}</span><span>Mensajes</span></button>${destination(ICONS.notifications, 'Avisos', '', 'tabindex="-1"')}</div>`,
        },
        {
          kind: 'do',
          title: 'Un punto si hay poco sitio',
          caption: 'En una cabecera estrecha, el punto avisa sin chocar con nada.',
          preview: appCard(
            `<div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap"><span class="mn-title-large mn-emphasized">Mensajes</span><span class="mn-row" style="gap: 22px; padding-inline-end: 4px; color: var(--mn-color-on-surface-variant)">${badged(icon(ICONS.notifications, 24), '')}${badged(icon(ICONS.group, 24), '')}</span></div>
            ${chatRow(mediaImg('portraitStudio2', ''), 'Mateo Gil', 'Fotos del embalse', '8:10')}`,
            { width: 300, padding: '18px', gap: 16 },
          ),
        },
        {
          kind: 'dont',
          title: 'Encima del texto',
          caption: 'Si el número tapa la palabra, se pierden los dos. Ponlo detrás.',
          preview: appCard(
            `<div class="mn-tabs" data-mn-variant="secondary" aria-hidden="true" style="background: transparent; pointer-events: none">
              <span class="mn-tab" aria-selected="true">Todo</span>
              <span class="mn-tab"><span class="mn-badge-anchor"><span>Avisos</span><span class="mn-badge" style="position: absolute; inset-block-start: 2px; inset-inline-start: 22px">999+</span></span></span>
            </div>
            <div style="padding: 0 18px 18px">${chatRow('S', 'Sofía León', 'Te espero en la estación', 'Jue')}</div>`,
            { width: 300, padding: '0', gap: 16 },
          ),
        },
      ],
    },
    develop: {
      intro: 'Es HTML con clases, sin JavaScript. El número lo escribe tu página.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<button class="mn-button mn-icon-button" aria-label="Avisos, 5 sin leer">
  <span class="mn-badge-anchor">
    <svg>...</svg>
    <span class="mn-badge" data-mn-position="top-end">5</span>
  </span>
</button>`,
        },
      ],
      examples: [
        {
          title: 'En React',
          description: 'Sin `content` no se ve nada, así que no hace falta quitarlo.',
          lang: 'TSX',
          code: `import { Badge, Icon, IconButton } from '@moni-labs/ui-react';

export function Favorites({ added }: { added: number }) {
  return (
    <IconButton label={added ? \`Favoritos, \${added} nuevos\` : 'Favoritos'}>
      <Badge content={added > 0 && added}>
        <Icon name="favorite" />
      </Badge>
    </IconButton>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'Un punto, sin número.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Badge, Icon, IconButton } from '@moni-labs/ui-vue';

defineProps<{ hasNews: boolean }>();
</script>

<template>
  <IconButton :label="hasNews ? 'Favoritos, con novedades' : 'Favoritos'">
    <Badge :dot="hasNews">
      <Icon name="favorite" />
    </Badge>
  </IconButton>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-badge', type: 'clase', description: 'El badge, con su número dentro. Vacío es un punto.' },
        { name: '.mn-badge-anchor', type: 'clase', description: 'Rodea un icono, una foto o un botón junto con su badge, para que vaya en una esquina.' },
        { name: 'data-mn-position', type: '"top-end" | "top-start" | "bottom-end" | "bottom-start"', description: 'En `.mn-badge`. La esquina en la que va. Si no se dice, va detrás, como un texto más.' },
        { name: 'data-mn-dot', type: 'booleano', description: 'En `.mn-badge`. Solo un punto, sin texto.' },
        { name: 'data-mn-size', type: '"l"', description: 'En `.mn-badge`. Mide 20px de alto, en lugar de 16.' },
        { name: 'data-mn-outlined', type: 'booleano', description: 'En `.mn-badge`. Un anillo del color de la página lo separa de lo que tiene debajo.' },
        { name: '--mn-badge-ring-color', type: 'color', defaultVal: '--mn-color-surface', description: 'El color de ese anillo. Vale para todos los que haya dentro.' },
        { name: '--mn-badge-dot-size', type: 'medida', defaultVal: '6px', description: 'El tamaño del punto.' },
      ],
      notes: [
        'Cuando no quede nada pendiente, escóndelo con `hidden`: si lo vacías, se ve un punto.',
        'El número no se recorta solo: a partir de mil, escribe `999+`.',
        'Di también el número en el `aria-label` del botón o del enlace. Si el badge va fuera de él, añádele `aria-hidden="true"`.',
        'Si importas el CSS por componentes: containment.min.css.',
      ],
    },
    specs: {
      anatomy: {
        caption: 'Un número en la esquina de un icono, un punto y el número más largo.',
        markup: `<svg viewBox="0 11 680 191" role="img" aria-label="Partes de un badge con número y de un punto">
          <!-- Host: 24px icon box at 3.5x -->
          <rect x="128" y="86" width="84" height="84" fill="none" stroke="var(--mn-color-outline)" stroke-width="1.2" stroke-dasharray="3 3" />
          <path transform="translate(128 86) scale(3.5)" d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2Zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2Z" fill="var(--mn-color-on-surface-variant)" />

          <!-- 16px counter with its 2px ring, 12x14px inside the icon box -->
          <rect x="163" y="72" width="70" height="70" rx="35" fill="var(--mn-color-surface)" />
          <rect x="170" y="79" width="56" height="56" rx="28" fill="var(--mn-color-error)" />
          <text x="198" y="115" text-anchor="middle" fill="var(--mn-color-on-error)" font-family="var(--mn-font-plain)" font-size="24" font-weight="700">4</text>

          <!-- Overlap brackets -->
          <g stroke="var(--mn-color-primary)" stroke-width="1.4" fill="none">
            <path d="M170 56v10M212 56v10M170 61h42" />
            <path d="M242 86h10M242 135h10M247 86v49" />
          </g>
          <text x="191" y="50" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">12px</text>
          <text x="258" y="115" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="11" font-weight="700">14px</text>

          <!-- Middle specimen: 6px dot -->
          <circle cx="374" cy="114" r="15" fill="var(--mn-color-surface)" />
          <circle cx="374" cy="114" r="10" fill="var(--mn-color-error)" />
          <line x1="364" y1="136" x2="384" y2="136" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <line x1="364" y1="132" x2="364" y2="140" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <line x1="384" y1="132" x2="384" y2="140" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <text x="374" y="156" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="11" font-weight="600">6px</text>

          <!-- Right specimen: 999+ max 4 chars (16x34px scaled 2x) -->
          <rect x="466" y="90" width="88" height="48" rx="24" fill="var(--mn-color-surface)" />
          <rect x="472" y="96" width="76" height="36" rx="18" fill="var(--mn-color-error)" />
          <text x="510" y="120" text-anchor="middle" fill="var(--mn-color-on-error)" font-family="var(--mn-font-plain)" font-size="16" font-weight="700">999+</text>
          <line x1="454" y1="96" x2="454" y2="132" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <line x1="450" y1="96" x2="458" y2="96" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <line x1="450" y1="132" x2="458" y2="132" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <text x="446" y="118" text-anchor="end" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="10.5" font-weight="700">16px</text>
          <text x="510" y="156" text-anchor="middle" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-mono)" font-size="11" font-weight="600">hasta 4 caracteres</text>

          <!-- Callout 1: host -->
          <line x1="128" y1="140" x2="88" y2="140" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="128" cy="140" r="2.6" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(76, 140, 1)}

          <!-- Callout 2: ring -->
          <line x1="221" y1="134" x2="252" y2="166" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="221" cy="134" r="2.6" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(260, 174, 2)}

          <!-- Callout 3: distance to the corner -->
          <line x1="212" y1="61" x2="244" y2="44" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="212" cy="61" r="2.6" fill="var(--mn-color-primary)" />
          ${svgCallout(254, 39, 3)}

          <!-- Callout 4: Size scales (6px dot & 16px/20px pill) -->
          <line x1="548" y1="114" x2="594" y2="114" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          <circle cx="548" cy="114" r="2.6" fill="var(--mn-color-on-surface-variant)" />
          ${svgCallout(606, 114, 4)}
        </svg>`,
        parts: [
          { num: 1, label: 'Icono', detail: '· de 24px' },
          { num: 2, label: 'Anillo', detail: '· opcional, de 2px' },
          { num: 3, label: 'Esquina', detail: '· tapa 12 × 14px del icono' },
          { num: 4, label: 'Tamaños', detail: '· un punto de 6px o un número de 16px de alto' },
        ],
      },
      measurements: [
        { property: 'Punto', tokenOrAttr: 'data-mn-dot', value: '6px' },
        { property: 'Número', tokenOrAttr: '.mn-badge', value: '16px', note: 'De alto. Con una cifra es un círculo; con 999+ mide 34px de ancho' },
        { property: 'Número grande', tokenOrAttr: 'data-mn-size="l"', value: '20px' },
        { property: 'Sobre un icono', tokenOrAttr: 'data-mn-position', value: '12 × 14px', note: 'Lo que tapa de él. El punto, 6 × 6px. Lo demás crece hacia fuera' },
        { property: 'Sobre una foto', tokenOrAttr: '.mn-avatar', value: 'en su borde', note: 'Igual en un botón de icono' },
        { property: 'Anillo', tokenOrAttr: 'data-mn-outlined', value: '2px' },
      ],
      tokens: [
        { property: 'Fondo', tokenOrAttr: '--mn-color-error', value: 'color' },
        { property: 'Texto', tokenOrAttr: '--mn-color-on-error', value: 'color' },
        { property: 'Letra', tokenOrAttr: '--mn-type-label-small-size', value: '11px' },
        { property: 'Anillo', tokenOrAttr: '--mn-badge-ring-color', value: 'color', note: 'El de la página, si no se dice otro' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-full', value: 'redondas' },
      ],
      states: [
        { property: 'Al pulsar', tokenOrAttr: 'data-mn-position', value: 'deja pasar', note: 'La pulsación llega a lo que tiene debajo' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'El punto, además, va relleno' },
      ],
    },
    accessibility: {
      keyboard: [{ keys: 'Ninguna', action: 'No es un control.' }],
      focus: ['El foco va al botón o al enlace que lo lleva.'],
      aria: [
        { part: 'Botón o enlace', role: 'button / link', attributes: 'aria-label', state: '“Avisos, 5 sin leer”' },
        { part: 'Badge fuera de él', role: 'ninguno', attributes: 'aria-hidden="true"', state: 'Para que el número no se lea dos veces' },
      ],
      touchAndContrast: ['El número tiene un contraste de 4,5:1 o más con los colores del tema.', 'Si cambias el color, usa una pareja del tema, como `primary` y `on-primary`.'],
      reducedMotion: 'No tiene movimiento.',
      verified: ['Contraste y nombres en claro, en oscuro y en alto contraste (scripts/qa-a11y.ts).'],
      considerations: [
        'Un punto no dice qué ha pasado: dilo en el `aria-label`.',
        'Si el número cambia mientras alguien mira la página, dilo también en un texto con `role="status"`.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'badge-large',
    workbenchStory: 'badge',
    mount: (container) => {
      const disposers: Array<() => void> = [];
      const on = (el: HTMLElement | null, type: string, fn: (e: Event) => void) => {
        el?.addEventListener(type, fn);
        disposers.push(() => el?.removeEventListener(type, fn));
      };
      const isEn = () => (document.documentElement.lang || '').toLowerCase().startsWith('en');

      // Opening a destination clears its badge
      container.querySelectorAll<HTMLElement>('[data-badge-nav]').forEach((nav) =>
        on(nav, 'click', (e) => {
          const item = (e.target as Element).closest<HTMLElement>('.mn-nav-item, .mn-tab');
          if (!item) return;
          if (item.matches('.mn-nav-item')) {
            nav.querySelectorAll('.mn-nav-item').forEach((it) => it.toggleAttribute('aria-current', false));
            item.setAttribute('aria-current', 'page');
          }
          const badge = item.querySelector<HTMLElement>('.mn-badge');
          if (badge) badge.hidden = true;
        }),
      );

      // Corner switcher
      const targets = container.querySelectorAll<HTMLElement>('[data-badge-pos-target]');
      on(container.querySelector<HTMLElement>('#cmp-badge-pos-group'), 'change', (e) => {
        const pos = (e as CustomEvent<{ button: HTMLElement }>).detail?.button?.dataset.badgePos;
        if (pos) targets.forEach((el) => el.setAttribute('data-mn-position', pos));
      });

      // Counter: hidden at zero, capped at 999+
      const badges = container.querySelectorAll<HTMLElement>('[data-badge-live-value]');
      const hosts = container.querySelectorAll<HTMLElement>('[data-badge-live-host]');
      const copy = container.querySelector<HTMLElement>('#cmp-badge-live-copy');
      let count = 12;
      const render = () => {
        const label = count > 999 ? '999+' : String(count);
        const en = isEn();
        badges.forEach((b) => {
          b.textContent = label;
          b.hidden = count === 0;
        });
        const unread = count === 0 ? (en ? 'You are all caught up' : 'Estás al día') : en ? `${label} unread` : `${label} sin leer`;
        if (copy) copy.textContent = unread;
        const name = en ? 'Alerts' : 'Avisos';
        hosts.forEach((h) => h.setAttribute('aria-label', count === 0 ? name : `${name}, ${unread}`));
      };
      container.querySelectorAll<HTMLElement>('[data-badge-live-add], [data-badge-live-clear]').forEach((b) =>
        on(b, 'click', () => {
          count = b.hasAttribute('data-badge-live-clear') ? 0 : count + Number(b.dataset.badgeLiveAdd);
          render();
        }),
      );
      if (badges.length) render();

      return () => disposers.forEach((d) => d());
    },
  },
];
