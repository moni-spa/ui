/** Component docs: snackbars and tooltips. */

import {
  clearSnackbars,
  enhanceTooltip,
  showSnackbar,
} from '../../../../packages/core/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import {
  appCard,
  appScreen,
  glyphRow,
  iconBtn,
  marked,
  markedRow,
  mediaRow,
  navDock,
  optionGroup,
  photoBlock,
  slot,
  svgAnchorDot,
  svgCallout,
  toggleGlyph,
} from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

const SNACK_STATIC =
  'position:relative;inset:auto;opacity:1;transform:none;margin:0;';

const SNACK_ACTION_INLINE =
  'display:inline-flex;align-items:center;justify-content:center;line-height:1;white-space:nowrap;flex-shrink:0;';

interface StaticSnackOptions {
  text: string;
  action?: string;
  close?: boolean;
  leading?: string;
  style?: string;
  textStyle?: string;
  actionStyle?: string;
  closeStyle?: string;
  closeIcon?: number;
  role?: string;
}

/** A notice that stays where it is drawn. */
function staticSnack(o: StaticSnackOptions): string {
  const action = o.action
    ? `<span class="mn-snackbar-action" style="${SNACK_ACTION_INLINE}${o.actionStyle ?? ''}">${o.action}</span>`
    : '';
  const close = o.close
    ? `<span class="mn-snackbar-close" aria-hidden="true" style="${o.closeStyle ?? ''}">${icon(ICONS.close, o.closeIcon ?? 24)}</span>`
    : '';
  return `<div class="mn-snackbar" data-mn-open role="${o.role ?? 'presentation'}" style="${SNACK_STATIC}${o.style ?? ''}"><span style="${o.textStyle ?? ''}">${o.leading ?? ''}${o.text}</span>${action}${close}</div>`;
}

/** A plain tooltip that stays where it is drawn. */
function staticPlain(text: string, style = ''): string {
  return `<div class="mn-tooltip" data-mn-open role="presentation" style="position:static;margin:0;display:inline-block;line-height:var(--mn-type-body-small-line-height);${style}">${text}</div>`;
}

interface StaticRichOptions {
  title?: string;
  body: string;
  actions?: readonly string[];
  width?: number;
  stacked?: boolean;
  style?: string;
}

/** The same for a rich one. */
function staticRich(o: StaticRichOptions): string {
  const actions = o.actions?.length
    ? `<div class="mn-tooltip-actions"${o.stacked ? ' style="flex-direction:column;align-items:flex-start;gap:0"' : ''}>${o.actions
        .map(
          (label) =>
            `<span class="mn-button" data-mn-variant="text" data-mn-size="s"${o.stacked ? ' style="margin-inline-start:0;padding-inline:0;min-inline-size:0"' : ''}>${label}</span>`,
        )
        .join('')}</div>`
    : '';
  return `<div class="mn-tooltip" data-mn-variant="rich" data-mn-open role="presentation" style="position:static;margin:0;display:block;max-inline-size:${o.width ?? 300}px;text-align:start;${o.style ?? ''}">${o.title ? `<div class="mn-tooltip-title">${o.title}</div>` : ''}<p class="mn-body-medium mn-m-0">${o.body}</p>${actions}</div>`;
}

const SNACK_FILL = 'inline-size: 100%; min-inline-size: 0; max-inline-size: none; ';

/** Snackbar as wide as the scene that holds it, with the action beside the text. */
const snack = (text: string, action = '', close = false): string =>
  staticSnack({ text, action, close, style: SNACK_FILL, textStyle: 'flex: 1 1 0' });

/** Working snackbar kept inside a scene: `part` names its hooks for the mount. */
const liveSnack = (part: string, text: string, action: string, hidden = false): string => `
  <div data-doc-float data-snack-${part}-bar${hidden ? ' data-doc-away' : ''} style="inline-size: 100%">
    <div class="mn-snackbar" data-mn-open role="status" style="${SNACK_STATIC}${SNACK_FILL}">
      <span data-snack-${part}-text style="flex: 1 1 0">${text}</span>
      <button type="button" class="mn-snackbar-action" data-snack-${part}-undo>${action}</button>
    </div>
  </div>`;

/** Where a snackbar rests over a scene. */
const over = (body: string, edge: 'end' | 'start' = 'end', inset = 12): string =>
  `<div style="position: absolute; inset-inline: ${inset}px; inset-block-${edge}: ${inset}px; display: flex; flex-direction: column; align-items: flex-end; gap: 12px">${body}</div>`;

const saveButton = (attrs: string, saved = false): string =>
  iconBtn('Guardar foto', ICONS.bookmark, { variant: 'filled', attrs: `aria-pressed="${saved}" ${attrs}`, glyph: toggleGlyph(ICONS.bookmark, 22) });

const screenHead = (title: string, end = ''): string =>
  `<div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap; min-block-size: 40px"><span class="mn-title-medium mn-emphasized mn-truncate">${title}</span>${end}</div>`;

const COAST_NAV = [
  [ICONS.image, 'Fotos'],
  [ICONS.folder, 'Álbumes'],
  [ICONS.bookmark, 'Guardado'],
] as const;

const addFab = `<span class="mn-fab" aria-hidden="true">${icon(ICONS.add, 24)}</span>`;

/** Coast album with its navigation, the scene of the placement showcase and guides. */
const coastScreen = (over: string, opts: { height: number; fab?: boolean; photo?: number }): string =>
  appScreen(
    `${screenHead('Cuaderno de costa')}
     ${photoBlock('coastalSunset', opts.photo ?? 96)}
     ${photoBlock('oceanWaves', opts.photo ?? 96)}
     ${over}`,
    { width: 288, height: opts.height, dock: navDock(COAST_NAV) },
  );

const plainTip = (text: string, attrs = 'data-mn-open'): string =>
  `<span class="mn-tooltip" ${attrs} role="presentation" style="display: block; margin: 0; white-space: nowrap">${text}</span>`;

const stillIcon = (path: string, variant = 'standard'): string =>
  `<span class="mn-button mn-icon-button" data-mn-variant="${variant}" data-mn-size="s" aria-hidden="true">${icon(path, 24)}</span>`;

/** Tooltip pinned to a control inside a still scene; the box around it only centres the text. */
const tipOver = (control: string, tip: string, edge: 'top' | 'bottom' = 'top'): string =>
  `<span data-tip-spot style="position: relative; display: inline-grid">${control}<span style="position: absolute; z-index: 1; inset-inline: -60px; inset-block-${edge === 'top' ? 'end' : 'start'}: calc(100% + 4px); display: grid; justify-items: center; pointer-events: none">${tip}</span></span>`;

/** Tooltip above the control that opens it. */
const tipStack = (tip: string, control: string): string => `<div style="display: grid; justify-items: center; gap: 4px">${tip}${control}</div>`;

/** Icon button wired to a working plain tooltip. */
const tipButton = (id: string, label: string, path: string, edge: 'top' | 'bottom' = 'top'): string =>
  `${iconBtn(label, path, { attrs: `data-mn-tooltip="${id}"` })}<div id="${id}" class="mn-tooltip" data-mn-placement="${edge}" popover="manual">${label}</div>`;

/** Photo with its floating toolbar, the scene of the tooltip guides. */
const photoTools = (tools: string): string =>
  appScreen(
    `${photoBlock('alpineCamp', 200, { radius: 0 })}<div style="position: absolute; inset-inline: 0; inset-block-end: 16px; display: grid; justify-content: center">${tools}</div>`,
    { width: 304, height: 200, padding: '0' },
  );

const stillToolbar = (tools: string): string =>
  `<div class="mn-toolbar" aria-hidden="true" style="pointer-events: none">${tools}</div>`;

/** Setting with its info icon and the tooltip that hangs from it. */
const settingWithTip = (tip: string): string =>
  `<div style="display: grid; justify-items: end; gap: 4px; inline-size: 312px; max-inline-size: 100%">${appCard(glyphRow(ICONS.image, 'Calidad original', 'Ocupa más espacio', stillIcon(ICONS.info, 'tonal')))}${tip}</div>`;

export const SHARD_06_COMPONENTS: readonly ComponentDocDef[] = [
  {
    slug: 'snackbar',
    title: 'Snackbar',
    category: 'Comunicación',
    icon: ICONS.info,
    summary: 'Avisos breves en pantalla con una acción opcional.',
    keywords: [
      'snackbar',
      'toast',
      'aviso',
      'notificación',
      'mensaje',
      'deshacer',
      'cola',
      'showSnackbar',
      'clearSnackbars',
      'Alt + G',
    ],
    cssModule: 'overlays.min.css',
    cardPreview: `
      <div style="inline-size: 100%; max-inline-size: 268px">${snack('Foto guardada', 'Deshacer')}</div>
    `,
    heroPreview: '',
    overview: {
      introLead:
        'Los snackbars confirman lo que acaba de pasar con un mensaje breve, sin interrumpir ni pedir respuesta.',
      introFigure: {
        preview: `
          ${appScreen(
            `
              ${screenHead('Álbumes')}
              <div data-snack-albums class="mn-stack" style="gap: 12px">
                ${[
                  ['coastalSunset', 'Cala del faro', '12 fotos', false],
                  ['oceanWaves', 'Rompeolas', '8 fotos', false],
                  ['pineLake', 'Pinar del sur', '15 fotos', true],
                ]
                  .map(
                    ([photo, name, count, hidden]) =>
                      `<div data-snack-album${hidden ? ' hidden' : ''}>${mediaRow(photo as 'pineLake', name as string, count as string, iconBtn(`Archivar ${name}`, ICONS.archive, { attrs: 'data-snack-archive' }))}</div>`,
                  )
                  .join('')}
              </div>
              <p data-snack-empty class="mn-body-medium mn-text-muted" style="margin: 0; text-align: center; padding-block: 34px" hidden>No quedan álbumes a la vista</p>
              ${over(liveSnack('album', 'Álbum archivado', 'Deshacer'), 'end', 10)}
            `,
            { width: 304, height: 292 },
          )}
        `,
        caption: 'Archiva un álbum y recupéralo con Deshacer.',
      },
      highlights: [
        'Aparece abajo, por encima de la navegación y del botón flotante.',
        'Dura unos segundos. Si lleva una acción, espera a que la uses o lo cierres.',
        'Admite una sola acción, como Deshacer o Reintentar.',
        'Se muestra de uno en uno: si llegan varios, esperan su turno.',
      ],
      examples: [
        {
          id: 'cmp-snack-configs',
          title: 'Contenido',
          description: 'Una o dos líneas de texto. Puede llevar una acción y un botón para cerrarlo antes.',
          preview: `
            ${markedRow(
              [
                marked(1, slot(344, snack('Foto guardada'))),
                marked(2, slot(344, snack('Álbum archivado', 'Deshacer', true))),
                marked(3, slot(344, snack('Sin conexión. Las fotos se subirán más tarde.', '', true))),
                marked(4, slot(344, staticSnack({ text: 'La foto ya está en «Verano».', action: 'Cambiar de álbum', close: true, style: SNACK_FILL }))),
              ],
              '28px 36px',
            )}
          `,
          legend: [
            { num: 1, label: 'Solo texto', detail: '· confirma y se va' },
            { num: 2, label: 'Con acción', detail: '· espera, y se puede cerrar' },
            { num: 3, label: 'Con cierre', detail: '· para quitarlo antes' },
            { num: 4, label: 'Acción larga', detail: '· baja a su propia línea' },
          ],
          lang: 'TS',
          code: `import { showSnackbar } from '@moni-labs/ui';

// Solo texto: se va a los 4 segundos
showSnackbar('Foto guardada');

// Con una acción: espera a que la uses o lo cierres
showSnackbar('Álbum archivado', {
  actionLabel: 'Deshacer',
  onAction: () => restore(album),
});

// Con un botón para cerrarlo antes
showSnackbar('Sin conexión. Las fotos se subirán más tarde.', {
  closeButton: true,
});`,
        },
        {
          id: 'cmp-snack-live',
          title: 'Pruébalo',
          description: 'Guarda una foto, archiva el álbum o sube las tres. Los avisos salen en el borde de la ventana.',
          preview: `
            <div data-snack-demo style="inline-size: 460px; max-inline-size: 100%; margin-inline: auto">
                ${appCard(
                  `
                    <div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap">
                      <div class="mn-stack" style="gap: 1px; min-inline-size: 0"><span class="mn-title-medium mn-emphasized mn-truncate">Cuaderno de costa</span><span class="mn-body-small mn-text-muted">3 fotos nuevas</span></div>
                      ${iconBtn('Copiar enlace', ICONS.link, { attrs: 'data-snack-link' })}
                    </div>
                    <div data-snack-photos style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; transition: opacity 200ms ease">
                      ${(['coastalSunset', 'oceanWaves', 'desertDunes'] as const)
                        .map(
                          (photo) =>
                            `<div style="position: relative">${photoBlock(photo, 156)}<span style="position: absolute; inset-block-end: 8px; inset-inline-end: 8px">${saveButton('data-snack-save')}</span></div>`,
                        )
                        .join('')}
                    </div>
                    <div class="mn-row mn-gap-2" style="justify-content: flex-end">
                      <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="s" data-snack-archive-all>Archivar</button>
                      <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" data-snack-upload>Subir las tres</button>
                    </div>
                  `,
                  { width: 460, gap: 14 },
                )}
            </div>
          `,
          controls: `
            <div class="mn-row" style="gap: 12px 28px; flex-wrap: wrap">
              ${optionGroup('Posición', 'data-snack-pos', [['bottom', 'Abajo'], ['top', 'Arriba']])}
              ${optionGroup('Duración', 'data-snack-dur', [['auto', 'Automática'], ['8000', '8 segundos'], ['0', 'Sin límite']])}
            </div>
          `,
          lang: 'TS',
          code: `import { showSnackbar } from '@moni-labs/ui';

showSnackbar('Álbum archivado', {
  actionLabel: 'Deshacer',
  onAction: () => restore(album),
});

// Cada aviso espera a que termine el anterior
showSnackbar('Foto 1 de 3 subida');
showSnackbar('Foto 2 de 3 subida');
showSnackbar('Foto 3 de 3 subida');`,
        },
        {
          id: 'cmp-snack-app',
          title: 'Posición',
          description: 'Abajo, se coloca por encima de la navegación y del botón flotante. Arriba, si el pie ya está ocupado.',
          preview: `
            ${markedRow(
              [
                marked(1, slot(288, coastScreen(over(`${snack('Foto guardada', 'Deshacer')}${addFab}`), { height: 420, photo: 116 }))),
                marked(
                  2,
                  slot(
                    288,
                    appScreen(
                      `<div style="position: absolute; inset: 0">${photoBlock('alpineCamp', 340, { radius: 0 })}</div>${over(snack('Cambios guardados', '', true), 'start')}`,
                      {
                        width: 288,
                        height: 420,
                        dock: `<div class="mn-toolbar" data-mn-docked aria-hidden="true" style="inline-size: 100%; flex-shrink: 0; pointer-events: none">${[ICONS.palette, ICONS.tune, ICONS.autoMode, ICONS.share].map((path) => stillIcon(path)).join('')}</div>`,
                      },
                    ),
                  ),
                ),
              ],
              '32px 56px',
            )}
          `,
          legend: [
            { num: 1, label: 'Abajo', detail: '· sin tapar lo que se toca a menudo' },
            { num: 2, label: 'Arriba', detail: '· cuando el pie está ocupado' },
          ],
          lang: 'TS',
          code: `import { showSnackbar } from '@moni-labs/ui';

// Abajo, que es lo normal. Deja libres las barras y el FAB
showSnackbar('Foto guardada');

// Arriba, si el pie ya está ocupado
showSnackbar('Cambios guardados', { position: 'top' });`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Di solo lo que ha pasado',
          caption: 'Un mensaje corto se lee de un vistazo, sin dejar lo que se estaba haciendo.',
          preview: appScreen(`${photoBlock('oceanWaves', 190, { radius: 0 })}${over(snack('Foto guardada'))}`, { width: 304, height: 190, padding: '0' }),
        },
        {
          kind: 'dont',
          title: 'No pongas enlaces en el texto',
          caption: 'Son difíciles de tocar y se pierden cuando el aviso se va. Usa una acción.',
          preview: appScreen(
            `${photoBlock('oceanWaves', 190, { radius: 0 })}${over(
              staticSnack({
                text: 'Foto guardada en <u>Verano</u>. Más opciones en <u>Ajustes</u>.',
                style: SNACK_FILL,
              }),
            )}`,
            { width: 304, height: 190, padding: '0' },
          ),
        },
        {
          kind: 'do',
          title: 'Una acción, en texto',
          caption: 'Deshacer permite corregir al momento sin abrir otra pantalla.',
          preview: appScreen(`${photoBlock('mountainDawn', 190, { radius: 0 })}${over(snack('Foto borrada', 'Deshacer'))}`, { width: 304, height: 190, padding: '0' }),
        },
        {
          kind: 'dont',
          title: 'No uses botones rellenos',
          caption: 'Llaman demasiado la atención para un aviso.',
          preview: appScreen(
            `${photoBlock('mountainDawn', 190, { radius: 0 })}${over(
              `<div class="mn-snackbar" data-mn-open role="presentation" style="${SNACK_STATIC}${SNACK_FILL}padding-inline-end: 10px"><span style="flex: 1 1 0">Foto borrada</span><span class="mn-button" data-mn-variant="filled" data-mn-size="xs" aria-hidden="true" style="margin-inline-start: auto">Deshacer</span></div>`,
            )}`,
            { width: 304, height: 190, padding: '0' },
          ),
        },
        {
          kind: 'do',
          title: 'Deja libres los controles',
          caption: 'Por encima de la navegación y del botón flotante, todo sigue a mano.',
          preview: coastScreen(over(`${snack('Foto guardada')}${addFab}`), { height: 296 }),
        },
        {
          kind: 'dont',
          title: 'No tapes la navegación',
          caption: 'Mientras dure el aviso, nadie podrá cambiar de sección.',
          preview: `<div style="position: relative; inline-size: 100%; max-inline-size: 288px">${coastScreen('', { height: 296 })}${over(snack('Foto guardada'), 'end', 14)}</div>`,
        },
      ],
    },
    develop: {
      intro: 'Un aviso se muestra con una sola función. Si llegan varios, cada uno espera su turno.',
      usageTabs: [
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { showSnackbar } from '@moni-labs/ui';

// Se va a los 4 segundos
showSnackbar('Foto guardada');

// Espera a que uses la acción o lo cierres
showSnackbar('Foto borrada', {
  actionLabel: 'Deshacer',
  onAction: () => restore(photo),
});`,
        },
      ],
      examples: [
        {
          title: 'Borrar cuando ya no se puede deshacer',
          description: '`onClose` dice por qué se ha cerrado. Si no ha sido por la acción, nadie ha pulsado Deshacer.',
          lang: 'TS',
          code: `import { showSnackbar } from '@moni-labs/ui';

hide(photo);
showSnackbar('Foto borrada', {
  actionLabel: 'Deshacer',
  onAction: () => show(photo),
  onClose: (reason) => {
    if (reason !== 'action') deleteForever(photo);
  },
});`,
        },
        {
          title: 'Uno que se queda',
          description: 'Con `durationMs: 0` no se va solo. `showSnackbar()` devuelve cómo cerrarlo.',
          lang: 'TS',
          code: `import { showSnackbar } from '@moni-labs/ui';

const { dismiss } = showSnackbar('Sin conexión', { durationMs: 0 });
addEventListener('online', dismiss, { once: true });`,
        },
        {
          title: 'Uno que deja viejo al anterior',
          description: 'Ocupa el sitio del que hay en pantalla y de los que esperan.',
          lang: 'TS',
          code: `import { showSnackbar } from '@moni-labs/ui';

showSnackbar('Vuelves a tener conexión', { immediate: true });`,
        },
        {
          title: 'En otro sitio',
          description: 'En una ventana ancha puede ir a un lado. Si el pie tiene una barra tuya, déjale sitio.',
          lang: 'CSS',
          code: `@media (min-width: 840px) {
  .mn-snackbar {
    margin-inline: 24px auto;
  }
}

.mn-snackbar {
  inset-block-end: 96px;
}`,
        },
        {
          title: 'En React',
          description: 'Es la misma función: no hay que poner nada en la página.',
          lang: 'TSX',
          code: `import { Button, showSnackbar } from '@moni-labs/ui-react';

export function ArchiveButton({ album }: { album: Album }) {
  const archive = () => {
    hide(album);
    showSnackbar('Álbum archivado', {
      actionLabel: 'Deshacer',
      onAction: () => show(album),
    });
  };

  return (
    <Button variant="tonal" onClick={archive}>
      Archivar
    </Button>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'También la misma función.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Button, showSnackbar } from '@moni-labs/ui-vue';

const { album } = defineProps<{ album: Album }>();

function archive() {
  hide(album);
  showSnackbar('Álbum archivado', {
    actionLabel: 'Deshacer',
    onAction: () => show(album),
  });
}
</script>

<template>
  <Button variant="tonal" @click="archive">Archivar</Button>
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-snackbar', type: 'clase', description: 'El aviso. Lo escribe `showSnackbar()`: solo te hace falta para cambiarlo con CSS.' },
        { name: '.mn-snackbar-action', type: 'clase', description: 'Su acción.' },
        { name: '.mn-snackbar-close', type: 'clase', description: 'El botón que lo cierra.' },
        { name: 'data-mn-position', type: '"top"', description: 'En `.mn-snackbar`. Lo lleva el que sale arriba.' },
      ],
      jsApi: [
        {
          name: 'showSnackbar(message, options?)',
          type: '{ dismiss, dismissed }',
          description: 'Muestra un aviso, o lo pone a la cola. Opciones: `actionLabel`, `onAction`, `durationMs`, `closeButton`, `closeLabel`, `position`, `immediate` y `onClose`. Devuelve `dismiss()`, que lo cierra, y la promesa `dismissed`, que se cumple cuando ya no está.',
        },
        { name: 'actionLabel', type: 'string', description: 'El texto de su acción.' },
        { name: 'onAction', type: '() => void', description: 'Se ha pulsado la acción. Después, el aviso se cierra.' },
        {
          name: 'durationMs',
          type: 'number',
          defaultVal: '4000',
          description: 'Lo que dura. Con 0 no se va solo. Con una acción tampoco, salvo que haya otro esperando.',
        },
        { name: 'closeButton', type: 'boolean', description: 'Un botón para cerrarlo. Si no dices nada, sale en los que no se van solos.' },
        { name: 'closeLabel', type: 'string', defaultVal: '"Close"', description: 'Cómo se llama ese botón. En español, «Cerrar».' },
        { name: 'position', type: '"bottom" | "top"', defaultVal: '"bottom"', description: 'El borde de la ventana en el que sale.' },
        { name: 'immediate', type: 'boolean', defaultVal: 'false', description: 'Ocupa el sitio del que hay y de los que esperan.' },
        {
          name: 'onClose',
          type: '(reason) => void',
          description: 'Se ha cerrado, y por qué: `"action"`, `"dismiss"`, `"timeout"` o `"escape"`.',
        },
        { name: 'clearSnackbars()', type: 'void', description: 'Cierra el que hay y olvida los que esperan.' },
      ],
      notes: [
        'Se coloca por encima de `.mn-nav-bar`, `.mn-toolbar` y `.mn-fab`, y también del teclado de un móvil. Arriba, por debajo de `.mn-app-bar`.',
        'El tiempo se para mientras el cursor o el foco están en el aviso, y con la pestaña oculta.',
        'Con un diálogo abierto sale dentro de él, para que se pueda usar, y sigue en la página cuando el diálogo se cierra.',
        'El texto se corta a partir de la segunda línea. Si necesitas más, usa un diálogo.',
        'Si importas el CSS por componentes: overlays.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un snackbar',
        caption: 'Si la acción no cabe al lado del texto, baja a su propia línea.',
        markup: `<svg viewBox="-4 -4 680 208" role="img" aria-label="Las cinco partes de un snackbar, con sus medidas">
          <defs>
            <filter id="snack-anat-shadow" x="-6%" y="-16%" width="112%" height="148%">
              <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="var(--mn-color-shadow)" flood-opacity="0.22" />
            </filter>
          </defs>
          <!-- To scale: 48px tall -->
          <rect x="108" y="76" width="464" height="48" rx="4" fill="var(--mn-color-inverse-surface)" filter="url(#snack-anat-shadow)" />
          <rect x="108" y="76" width="16" height="48" rx="2" fill="var(--mn-color-inverse-primary)" opacity="0.16" />
          <text x="124" y="105" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-plain)" font-size="14">Álbum archivado</text>
          <text x="479" y="105" text-anchor="middle" fill="var(--mn-color-inverse-primary)" font-family="var(--mn-font-plain)" font-size="14" font-weight="500">Deshacer</text>
          <path d="M541 93l14 14M555 93l-14 14" stroke="var(--mn-color-inverse-on-surface)" stroke-width="2" />
          <path d="M82 76v48M77 76h10M77 124h10M108 134h16" fill="none" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <text x="70" y="104" text-anchor="end" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="12" font-weight="600">48px</text>
          <text x="116" y="150" text-anchor="middle" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="10.5" font-weight="600">16px</text>
          <path d="M300 36v40M176 112v52M479 36v52M548 110v54M572 78h34" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          ${svgAnchorDot(300, 76)}${svgCallout(300, 24, 1)}
          ${svgAnchorDot(176, 112)}${svgCallout(176, 176, 2)}
          ${svgAnchorDot(479, 88)}${svgCallout(479, 24, 3)}
          ${svgAnchorDot(548, 110)}${svgCallout(548, 176, 4)}
          ${svgAnchorDot(572, 78)}${svgCallout(618, 78, 5)}
        </svg>`,
        parts: [
          { num: 1, label: 'Contenedor', detail: '· oscuro sobre una página clara, y al revés' },
          { num: 2, label: 'Texto', detail: '· una o dos líneas' },
          { num: 3, label: 'Acción', detail: '· una sola, si hace falta' },
          { num: 4, label: 'Cerrar', detail: '· en los que no se van solos' },
          { num: 5, label: 'Esquinas', detail: '· 4px' },
        ],
      },
      measurements: [
        { property: 'Alto', tokenOrAttr: '.mn-snackbar', value: '48px', note: 'Con dos líneas, 68px' },
        { property: 'Ancho', tokenOrAttr: 'inline-size', value: '344px', note: 'Como mínimo. Como máximo, 672px. En un móvil estrecho deja 16px a cada lado' },
        { property: 'Margen interior', tokenOrAttr: 'padding', value: '16px', note: 'Al final, 8px tras una acción y 4px tras el botón de cerrar' },
        { property: 'Entre el texto y los botones', tokenOrAttr: 'gap', value: '8px' },
        { property: 'Acción y botón de cerrar', tokenOrAttr: '.mn-snackbar-action', value: '40px', note: 'Responden al toque en 48px' },
        { property: 'Hasta el borde de la ventana', tokenOrAttr: 'inset-block-end', value: '20px', note: 'O la zona segura del móvil, si es mayor' },
        { property: 'Hasta una barra o un FAB', tokenOrAttr: '.mn-nav-bar', value: '12px', note: 'Igual con `.mn-toolbar`, `.mn-fab` y `.mn-app-bar`' },
      ],
      tokens: [
        { property: 'Contenedor', tokenOrAttr: '--mn-color-inverse-surface / --mn-color-inverse-on-surface', value: 'fondo / texto' },
        { property: 'Acción', tokenOrAttr: '--mn-color-inverse-primary', value: 'color' },
        { property: 'Sombra', tokenOrAttr: '--mn-elevation-3', value: 'sombra' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-xs', value: '4px' },
        { property: 'Letra', tokenOrAttr: '--mn-type-body-medium-size', value: '14px', note: 'La de la acción es un poco más gruesa' },
      ],
      states: [
        { property: 'Al aparecer', tokenOrAttr: ':popover-open', value: '150 ms', note: 'Crece desde su borde mientras se hace visible' },
        { property: 'Al irse', tokenOrAttr: '.mn-snackbar', value: '75 ms', note: 'Solo se desvanece' },
        { property: 'Sus botones, al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Del color de su texto' },
        { property: 'Sus botones, con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Un anillo del color de la acción' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'Sustituye a la sombra' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Alt + G', action: 'Lleva el foco al primer botón del aviso.' },
        { keys: 'Tabulador', action: 'Pasa de un botón al otro.' },
        { keys: 'Escape', action: 'Con el foco en el aviso, lo cierra. Si no tiene acción ni hay un diálogo abierto, lo cierra desde cualquier sitio.' },
      ],
      focus: ['No se lleva el foco al aparecer. Al cerrarse, el foco vuelve a donde estaba.'],
      aria: [
        { part: 'Aviso', role: 'status', attributes: 'popover="manual"', state: 'Se lee al aparecer, sin cortar lo que se esté leyendo. La página se puede seguir usando' },
        { part: 'Primer botón', role: 'button', attributes: 'aria-keyshortcuts="Alt+G"', state: 'Dice la tecla que lleva hasta él' },
        { part: 'Botón de cerrar', role: 'button', attributes: 'aria-label', state: 'Se llama «Cerrar», o como diga `closeLabel`' },
      ],
      touchAndContrast: [
        'Sus botones miden 40px y responden al toque en 48px.',
        'El texto, la acción y el icono contrastan con el fondo al menos 4,5:1.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, el aviso solo se hace visible: no crece.',
      verified: [
        'El foco, la cola, lo que dura cada uno, un aviso sobre un diálogo y el sitio que deja a las barras, en Chrome, Firefox y Safari (scripts/browser-checks/overlays.ts).',
        'Los nombres y el contraste, también con colores forzados (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Un aviso que se va solo puede pasar desapercibido. Cuenta lo mismo junto a lo que se ha pulsado: «Guardar» pasa a «Guardado».',
        'Si hay que decidir algo antes de seguir, usa un diálogo.',
        'Alt + G no se ve en ningún sitio: cuéntalo en la ayuda de tu aplicación.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'snackbar',
    workbenchStory: 'snackbar',
    mount: (container) => {
      const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
      const t = (es: string, en: string) => (isEn ? en : es);
      const find = <T extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<T>(selector);
      const cleanups: Array<() => void> = [];
      const on = (el: EventTarget | null | undefined, type: string, fn: (e: Event) => void) => {
        el?.addEventListener(type, fn);
        cleanups.push(() => el?.removeEventListener(type, fn));
      };
      const isOn = (el: Element | null) => el?.getAttribute('aria-pressed') === 'true';

      // Key figure: archive albums and bring them back, last one first
      const albums = Array.from(container.querySelectorAll<HTMLElement>('[data-snack-album]'));
      const albumBar = find('[data-snack-album-bar]');
      const albumsEmpty = find('[data-snack-empty]');
      const archived = albums.filter((row) => row.hidden);
      const syncAlbums = () => {
        albumBar?.toggleAttribute('data-doc-away', archived.length === 0);
        if (albumsEmpty) albumsEmpty.hidden = archived.length < albums.length;
      };
      on(find('[data-snack-albums]'), 'click', (e) => {
        const row = (e.target as Element).closest('[data-snack-archive]')?.closest<HTMLElement>('[data-snack-album]');
        if (!row) return;
        row.hidden = true;
        archived.push(row);
        syncAlbums();
      });
      on(find('[data-snack-album-undo]'), 'click', () => {
        const row = archived.pop();
        if (row) {
          row.hidden = false;
          row.querySelector<HTMLElement>('[data-snack-archive]')?.focus({ preventScroll: true });
        }
        syncAlbums();
      });

      // Try it: real snackbars at the edge of the window
      let position: 'bottom' | 'top' = 'bottom';
      /** Without it, each notice lasts what the library decides. */
      let durationMs: number | undefined;
      const notify = (message: string, undo?: () => void) =>
        showSnackbar(message, {
          position,
          durationMs,
          ...(undo ? { actionLabel: t('Deshacer', 'Undo'), onAction: undo } : {}),
        });
      const demo = find('[data-snack-demo]');
      on(demo, 'click', (e) => {
        const save = (e.target as Element).closest('[data-snack-save]');
        if (!save) return;
        const saved = !isOn(save);
        save.setAttribute('aria-pressed', String(saved));
        notify(saved ? t('Foto guardada', 'Photo saved') : t('Foto quitada', 'Photo removed'), () =>
          save.setAttribute('aria-pressed', String(!saved)),
        );
      });
      on(demo?.querySelector('[data-snack-link]'), 'click', () => void notify(t('Enlace copiado', 'Link copied')));

      const archiveAll = demo?.querySelector<HTMLButtonElement>('[data-snack-archive-all]');
      const photos = demo?.querySelector<HTMLElement>('[data-snack-photos]');
      let isArchived = false;
      const setArchived = (value: boolean) => {
        isArchived = value;
        if (archiveAll) archiveAll.textContent = value ? t('Recuperar', 'Restore') : t('Archivar', 'Archive');
        if (!photos) return;
        photos.style.opacity = value ? '0.32' : '';
        photos.inert = value;
      };
      on(archiveAll, 'click', () => {
        const value = !isArchived;
        setArchived(value);
        notify(value ? t('Álbum archivado', 'Album archived') : t('Álbum recuperado', 'Album restored'), () => setArchived(!value));
      });
      on(demo?.querySelector('[data-snack-upload]'), 'click', () => {
        for (const n of [1, 2, 3]) {
          void showSnackbar(t(`Foto ${n} de 3 subida`, `Photo ${n} of 3 uploaded`), { position, durationMs: durationMs || 2500 });
        }
      });

      const picked = (e: Event, attr: string) =>
        (e as CustomEvent<{ button?: HTMLElement }>).detail?.button?.getAttribute(attr) ?? null;
      for (const group of container.querySelectorAll('.doc-controls .mn-button-group')) {
        on(group, 'change', (e) => {
          const pos = picked(e, 'data-snack-pos');
          const dur = picked(e, 'data-snack-dur');
          if (pos === 'bottom' || pos === 'top') position = pos;
          if (dur) durationMs = dur === 'auto' ? undefined : Number(dur);
        });
      }

      return () => {
        for (const c of cleanups) c();
        clearSnackbars();
      };
    },
  },

  {
    slug: 'tooltips',
    title: 'Tooltips',
    category: 'Comunicación',
    icon: ICONS.openInNew,
    summary: 'Una explicación corta al pasar el cursor o al enfocar.',
    keywords: [
      'tooltip',
      'plain',
      'rich',
      'ayuda',
      'explicación',
      'nombre',
      'cursor',
      'foco',
      'aria-describedby',
      'enhanceTooltip',
    ],
    elements: ['mn-tooltip'],
    cssModule: 'overlays.min.css',
    cardPreview: `
      <div class="mn-row mn-justify-center" style="align-items: flex-end; flex-wrap: nowrap; gap: 20px; max-inline-size: 100%">
        ${tipStack(plainTip('Compartir'), stillIcon(ICONS.share, 'tonal'))}
        ${tipStack(
          staticRich({ title: 'Filtro cálido', body: 'Realza los dorados.', actions: ['Aplicar'], width: 164, style: 'padding: 10px 14px 4px;' }),
          stillIcon(ICONS.sparkles, 'tonal'),
        )}
      </div>
    `,
    heroPreview: '',
    overview: {
      introLead:
        'Los tooltips dicen qué hace un control cuando pasas el cursor por él o lo enfocas con el teclado.',
      introFigure: {
        preview: `
          ${appScreen(
            `
              <div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap">
                <span class="mn-title-medium mn-emphasized">Fotos</span>
                <span class="mn-row" data-tip-spots style="gap: 4px; flex-wrap: nowrap">
                  ${tipOver(iconBtn('Buscar', ICONS.search), plainTip('Buscar', ''), 'bottom')}
                  ${tipOver(iconBtn('Filtrar', ICONS.filterList), plainTip('Filtrar'), 'bottom')}
                  ${tipOver(iconBtn('Enviar', ICONS.share), plainTip('Enviar', ''), 'bottom')}
                </span>
              </div>
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px">
                ${photoBlock('alpineCamp', 98)}
                ${photoBlock('mountainDawn', 98)}
                ${photoBlock('pineLake', 98)}
                ${photoBlock('forestTrail', 98)}
              </div>
            `,
            { width: 304, height: 288 },
          )}
        `,
        caption: 'Pasa por los iconos: el tooltip aparece debajo, sin tapar la barra.',
      },
      highlights: [
        'Hay dos tipos: el plain pone nombre y el rich explica.',
        'Sale al pasar el cursor, al llegar con el teclado o al mantener pulsado.',
        'Solo hay uno abierto a la vez, y Escape lo cierra.',
        'Acompaña al nombre accesible del botón, no lo sustituye.',
      ],
      examples: [
        {
          id: 'cmp-tip-variants',
          title: 'Tipos',
          description: 'El plain nombra un icono en una o dos palabras. El rich añade un título, una frase y acciones.',
          preview: `
            ${markedRow(
              [
                marked(1, tipStack(plainTip('Compartir'), stillIcon(ICONS.share, 'tonal'))),
                marked(
                  2,
                  tipStack(
                    staticRich({ title: 'Calidad original', body: 'Cada foto se guarda tal como la hizo la cámara.', width: 252 }),
                    stillIcon(ICONS.info, 'tonal'),
                  ),
                ),
                marked(
                  3,
                  tipStack(
                    staticRich({
                      title: 'Filtro cálido',
                      body: 'Realza los dorados sin tocar el resto de la foto.',
                      actions: ['Aplicar', 'Ahora no'],
                      width: 272,
                    }),
                    stillIcon(ICONS.sparkles, 'tonal'),
                  ),
                ),
              ],
              '32px 48px',
            )}
          `,
          legend: [
            { num: 1, label: 'Plain', detail: '· pone nombre a un icono' },
            { num: 2, label: 'Rich', detail: '· explica para qué sirve' },
            { num: 3, label: 'Rich con acciones', detail: '· ofrece una o dos' },
          ],
          code: `<!-- Plain -->
<button class="mn-button mn-icon-button"
  aria-label="Compartir" data-mn-tooltip="tip-share">
  <svg>...</svg>
</button>
<div class="mn-tooltip" id="tip-share">Compartir</div>

<!-- Rich, con acciones -->
<button class="mn-button mn-icon-button"
  aria-label="Filtro cálido" data-mn-tooltip="tip-filter">
  <svg>...</svg>
</button>
<div class="mn-tooltip" id="tip-filter" data-mn-variant="rich">
  <div class="mn-tooltip-title">Filtro cálido</div>
  <p>Realza los dorados sin tocar el resto de la foto.</p>
  <div class="mn-tooltip-actions">
    <button class="mn-button" data-mn-variant="text">Aplicar</button>
    <button class="mn-button" data-mn-variant="text">Ahora no</button>
  </div>
</div>`,
        },
        {
          id: 'cmp-tip-rich',
          title: 'Apertura',
          description: 'El primero sale al pasar el cursor y se va solo. El segundo se abre al pulsar y espera.',
          preview: `
            <div style="inline-size: 440px; max-inline-size: 100%; margin-inline: auto">
              ${appCard(
                `
                  <span class="mn-title-medium mn-emphasized">Copia de seguridad</span>
                  ${glyphRow(
                    ICONS.image,
                    'Calidad original',
                    'Ocupa más espacio',
                    `<span class="doc-marker" data-doc-marker="1" aria-hidden="true">1</span>${iconBtn('Qué es la calidad original', ICONS.info, { variant: 'tonal', attrs: 'data-mn-tooltip="cmp-tip-rich-live"' })}`,
                    { size: 44 },
                  )}
                  ${glyphRow(
                    ICONS.speed,
                    'Datos móviles',
                    '<span data-tip-data-state>Desactivados</span>',
                    `<span class="doc-marker" data-doc-marker="2" aria-hidden="true">2</span>${iconBtn('Usar datos móviles', ICONS.info, { variant: 'tonal', attrs: 'data-mn-tooltip="cmp-tip-persist-pop"' })}`,
                    { size: 44 },
                  )}
                `,
                { width: 440, padding: '20px', gap: 18 },
              )}
              <div id="cmp-tip-rich-live" class="mn-tooltip" data-mn-variant="rich" popover="manual">
                <div class="mn-tooltip-title">Sin comprimir</div>
                <p class="mn-m-0">Cada foto se guarda tal como la hizo la cámara.</p>
              </div>
              <div id="cmp-tip-persist-pop" class="mn-tooltip" data-mn-variant="rich" data-mn-persistent popover aria-label="Datos móviles">
                <div class="mn-tooltip-title">Subir sin wifi</div>
                <p class="mn-m-0">Las fotos se subirán también con tus datos.</p>
                <div class="mn-tooltip-actions">
                  <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="s" data-tip-data-toggle>Activar</button>
                  <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="s" popovertarget="cmp-tip-persist-pop" popovertargetaction="hide">Ahora no</button>
                </div>
              </div>
            </div>
          `,
          legend: [
            { num: 1, label: 'Al pasar el cursor', detail: '· para leer y seguir' },
            { num: 2, label: 'Al pulsar', detail: '· para decidir algo' },
          ],
          code: `<!-- Al pasar el cursor -->
<button class="mn-button mn-icon-button"
  aria-label="Qué es la calidad original" data-mn-tooltip="tip-quality">
  <svg>...</svg>
</button>
<div class="mn-tooltip" id="tip-quality" data-mn-variant="rich">
  <div class="mn-tooltip-title">Sin comprimir</div>
  <p>Cada foto se guarda tal como la hizo la cámara.</p>
</div>

<!-- Al pulsar -->
<button class="mn-button mn-icon-button"
  aria-label="Usar datos móviles" data-mn-tooltip="tip-data">
  <svg>...</svg>
</button>
<div class="mn-tooltip" id="tip-data" data-mn-variant="rich" data-mn-persistent>
  <div class="mn-tooltip-title">Subir sin wifi</div>
  <p>Las fotos se subirán también con tus datos.</p>
  <div class="mn-tooltip-actions">
    <button class="mn-button" data-mn-variant="text">Activar</button>
  </div>
</div>`,
        },
        {
          id: 'cmp-tip-playground',
          title: 'Posición',
          description: 'Sale arriba y centrado. Si no cabe, pasa al otro lado.',
          preview: `
            <div style="display: grid; justify-content: center; inline-size: 100%; padding-block: 36px">
              <div data-tip-place style="position: relative; inline-size: 300px">
                ${photoBlock('coastalSunset', 172, { radius: 20, alt: 'Atardecer en la playa' })}
                <span class="mn-tooltip" data-mn-open role="presentation" style="position: absolute; display: block; margin: 0 auto; inline-size: fit-content; inset-inline: 0; inset-block-start: -28px; white-space: nowrap">Cala del faro</span>
              </div>
            </div>
          `,
          controls: `
            <div class="mn-row" style="gap: 12px 28px; flex-wrap: wrap">
              ${optionGroup('Lado', 'data-tip-side', [['top', 'Arriba'], ['bottom', 'Abajo']])}
              ${optionGroup('Alineación', 'data-tip-align', [['start', 'Inicio'], ['center', 'Centro'], ['end', 'Fin']], 1)}
            </div>
          `,
          code: `<!-- top, bottom, top-start, top-end, bottom-start o bottom-end -->
<button class="mn-button" data-mn-tooltip="tip-place">Ver foto</button>
<div class="mn-tooltip" id="tip-place" data-mn-placement="bottom-start">
  Cala del faro
</div>`,
        },
        {
          id: 'cmp-tip-context',
          title: 'En contexto',
          description: 'Recorre los iconos con el cursor o con Tab: cada tooltip sustituye al anterior.',
          preview: `
            <div style="inline-size: 600px; max-inline-size: 100%; margin-inline: auto">
              <div class="doc-mini-app" style="max-inline-size: 600px; border-radius: 20px; background: var(--doc-demo-card)">
                <div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap; padding: 12px 12px 12px 20px">
                  <span class="mn-title-large">Fotos</span>
                  <div class="mn-row" role="toolbar" aria-label="Acciones de Fotos" style="gap: 4px; flex-wrap: nowrap">
                    ${tipButton('cmp-tip-bar-search', 'Buscar', ICONS.search, 'bottom')}
                    ${tipButton('cmp-tip-bar-grid', 'Cambiar cuadrícula', ICONS.grid, 'bottom')}
                    ${iconBtn('Filtrar por lugar', ICONS.place, { attrs: 'data-mn-tooltip="cmp-tip-bar-place"' })}
                    <div id="cmp-tip-bar-place" class="mn-tooltip" data-mn-variant="rich" popover="manual">
                      <div class="mn-tooltip-title">Filtrar por lugar</div>
                      <p class="mn-m-0">Agrupa las fotos según dónde se hicieron.</p>
                    </div>
                    ${tipButton('cmp-tip-bar-add', 'Añadir fotos', ICONS.add, 'bottom')}
                  </div>
                </div>
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(118px, 1fr)); gap: 8px; padding: 0 16px 16px">
                  ${(['alpineCamp', 'mountainDawn', 'pineLake', 'forestTrail', 'coastalSunset', 'desertDunes', 'oceanWaves', 'botanicalStudio'] as const)
                    .map((photo) => photoBlock(photo, 108, { radius: 12 }))
                    .join('')}
                </div>
              </div>
            </div>
          `,
          code: `<header class="mn-app-bar">
  <h1 class="mn-app-bar-title">Fotos</h1>

  <button class="mn-button mn-icon-button"
    aria-label="Buscar" data-mn-tooltip="tip-search">
    <svg>...</svg>
  </button>
  <div class="mn-tooltip" id="tip-search">Buscar</div>

  <button class="mn-button mn-icon-button"
    aria-label="Filtrar por lugar" data-mn-tooltip="tip-places">
    <svg>...</svg>
  </button>
  <div class="mn-tooltip" id="tip-places" data-mn-variant="rich">
    <div class="mn-tooltip-title">Filtrar por lugar</div>
    <p>Agrupa las fotos según dónde se hicieron.</p>
  </div>
</header>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Pon nombre a los iconos',
          caption: 'Un plain aclara los botones que no llevan texto.',
          preview: photoTools(stillToolbar(`${stillIcon(ICONS.refresh)}${tipOver(stillIcon(ICONS.tune, 'tonal'), plainTip('Ajustar'))}${stillIcon(ICONS.share)}`)),
        },
        {
          kind: 'dont',
          title: 'No repitas lo que ya se lee',
          caption: 'Si el botón lleva texto, el tooltip sobra.',
          preview: photoTools(
            tipOver(
              `<span class="mn-button" data-mn-variant="filled" data-mn-size="s" aria-hidden="true">${icon(ICONS.tune, 20)}<span>Ajustar</span></span>`,
              plainTip('Ajustar'),
            ),
          ),
        },
        {
          kind: 'do',
          title: 'Explica con un rich',
          caption: 'Un título y una frase bastan para entender una opción.',
          preview: settingWithTip(staticRich({ title: 'Sin comprimir', body: 'Cada foto se guarda tal como la hizo la cámara.', width: 264 })),
        },
        {
          kind: 'caution',
          title: 'Evita párrafos en un plain',
          caption: 'Tiene que leerse de un vistazo. Si hay más que contar, usa un rich.',
          preview: settingWithTip(
            staticPlain('Cada foto se guarda tal como la hizo la cámara, sin comprimir, y ocupa cuatro veces más que la versión ligera.', 'text-align: start;'),
          ),
        },
        {
          kind: 'do',
          title: 'Una o dos acciones cortas',
          caption: 'Caben en la misma línea y se entienden sin pensar.',
          preview: tipStack(
            staticRich({ title: 'Filtro cálido', body: 'Realza los dorados de la foto.', actions: ['Aplicar', 'Ahora no'], width: 264 }),
            stillIcon(ICONS.sparkles, 'tonal'),
          ),
        },
        {
          kind: 'dont',
          title: 'No abras dos a la vez',
          caption: 'Cuando aparece uno, el anterior tiene que cerrarse.',
          preview: photoTools(
            stillToolbar(
              `${tipOver(stillIcon(ICONS.refresh, 'tonal'), plainTip('Girar'))}${stillIcon(ICONS.tune)}${tipOver(stillIcon(ICONS.share, 'tonal'), plainTip('Compartir'))}`,
            ),
          ),
        },
      ],
    },
    develop: {
      intro: 'Escribe el tooltip justo detrás de su control. Al pasar el cursor o al llegar con el teclado, sale solo.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<button class="mn-button mn-icon-button" aria-label="Buscar">
  <svg>...</svg>
</button>
<mn-tooltip>Buscar</mn-tooltip>

<!-- Con título y botones, y en otro sitio de la página -->
<button class="mn-button" id="export">Exportar</button>
<mn-tooltip for="export" variant="rich" placement="bottom-end">
  <div class="mn-tooltip-title">Una copia en tu equipo</div>
  <p>Incluye las 12 fotos, con su calidad original.</p>
  <div class="mn-tooltip-actions">
    <button class="mn-button" data-mn-variant="text">Ver ajustes</button>
  </div>
</mn-tooltip>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<button class="mn-button mn-icon-button"
  aria-label="Buscar" data-mn-tooltip="tip-search">
  <svg>...</svg>
</button>
<div class="mn-tooltip" id="tip-search">Buscar</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceTooltip } from '@moni-labs/ui';

const search = document.querySelector<HTMLElement>('#search')!;
const tooltip = document.querySelector<HTMLElement>('#tip-search')!;

const stop = enhanceTooltip(search, { tooltip, placement: 'bottom' });

stop(); // al quitarlo de la página`,
        },
      ],
      examples: [
        {
          title: 'Uno que pregunta',
          description: 'Con `data-mn-persistent` se abre al pulsar, y se cierra con sus botones, con Escape o al pulsar fuera.',
          lang: 'HTML',
          code: `<button class="mn-button" data-mn-tooltip="tip-export">Exportar</button>
<div class="mn-tooltip" id="tip-export" data-mn-variant="rich" data-mn-persistent>
  <div class="mn-tooltip-title">Una copia en tu equipo</div>
  <p>Incluye las 12 fotos, con su calidad original.</p>
  <div class="mn-tooltip-actions">
    <button class="mn-button" data-mn-variant="text">Descargar</button>
    <button class="mn-button" data-mn-variant="text"
      popovertarget="tip-export" popovertargetaction="hide">Ahora no</button>
  </div>
</div>`,
        },
        {
          title: 'Un texto que cambia',
          description: 'Cámbialo cuando quieras: el tooltip no guarda ninguna copia.',
          lang: 'TS',
          code: `const mute = document.querySelector<HTMLButtonElement>('#mute')!;
const tooltip = document.querySelector<HTMLElement>('#tip-mute')!;

mute.addEventListener('click', () => {
  const muted = mute.getAttribute('aria-pressed') !== 'true';
  mute.setAttribute('aria-pressed', String(muted));
  tooltip.textContent = muted ? 'Oír al grupo' : 'Silenciar al grupo';
});`,
        },
        {
          title: 'En React',
          description: '`trigger` es el control. Con `title` o `actions`, el tooltip pasa a ser `rich`.',
          lang: 'TSX',
          code: `import { Button, Icon, IconButton, Tooltip } from '@moni-labs/ui-react';

export function FilterButton({ onApply }: { onApply: () => void }) {
  return (
    <Tooltip
      trigger={
        <IconButton label="Filtro cálido">
          <Icon name="star" />
        </IconButton>
      }
      title="Filtro cálido"
      actions={
        <Button variant="text" onClick={onApply}>
          Aplicar
        </Button>
      }
    >
      Realza los dorados sin tocar el resto de la foto.
    </Tooltip>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'El control y los botones van en `#trigger` y en `#actions`.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Button, Icon, IconButton, Tooltip } from '@moni-labs/ui-vue';

const emit = defineEmits<{ apply: [] }>();
</script>

<template>
  <Tooltip title="Filtro cálido">
    <template #trigger>
      <IconButton label="Filtro cálido">
        <Icon name="star" />
      </IconButton>
    </template>
    Realza los dorados sin tocar el resto de la foto.
    <template #actions>
      <Button variant="text" @click="emit('apply')">Aplicar</Button>
    </template>
  </Tooltip>
</template>`,
        },
      ],
      attributes: [
        { name: 'data-mn-tooltip', type: 'id', description: 'En el control. El `id` de su tooltip.' },
        { name: '.mn-tooltip', type: 'clase', description: 'El tooltip. Todo lo demás se escribe en él.' },
        {
          name: 'data-mn-variant',
          type: '"plain" | "rich"',
          defaultVal: '"plain"',
          description: 'En `.mn-tooltip`. `rich` tiene sitio para un título, una frase y botones.',
        },
        {
          name: 'data-mn-placement',
          type: '"top" | "bottom" | "top-start" | "top-end" | "bottom-start" | "bottom-end"',
          defaultVal: '"top"',
          description: 'En `.mn-tooltip`. De qué lado sale. Un `rich`, y cualquiera en una app bar, sale debajo si no dices otra cosa.',
        },
        { name: 'data-mn-persistent', type: 'booleano', description: 'En `.mn-tooltip`. Se abre al pulsar y espera la respuesta.' },
        {
          name: 'data-mn-open-delay-ms',
          type: 'número',
          defaultVal: '350',
          description: 'En `.mn-tooltip`. Lo que tarda en salir con el cursor encima. Con el teclado sale al momento.',
        },
        {
          name: 'data-mn-close-delay-ms',
          type: 'número',
          defaultVal: '1500',
          description: 'En `.mn-tooltip`. Lo que sigue a la vista cuando el cursor o el foco se van.',
        },
        { name: 'data-mn-offset', type: 'número', defaultVal: '4', description: 'En `.mn-tooltip`. Píxeles hasta el control. Junto a un texto sin borde quedan mejor 8.' },
        { name: '.mn-tooltip-title', type: 'clase', description: 'Su título.' },
        { name: '.mn-tooltip-actions', type: 'clase', description: 'Uno o dos botones de texto.' },
      ],
      jsApi: [
        {
          name: 'enhanceTooltip(control, options?)',
          type: '() => void',
          description: 'Une un control con su tooltip. Opciones: `tooltip`, `placement`, `offset`, `openDelayMs`, `closeDelayMs` y `persistent`. Devuelve cómo quitarlo.',
        },
      ],
      events: [
        { name: 'toggle', type: 'ToggleEvent', description: 'En `.mn-tooltip`. Se ha abierto o se ha cerrado: lo dice `newState`. No sube por la página.' },
      ],
      notes: [
        'En una pantalla táctil sale al mantener pulsado medio segundo. Un toque normal solo activa el control.',
        'Al pulsar el control, su `plain` se va: quien lo pulsa ya sabe lo que hace.',
        'Si importas el CSS por componentes: overlays.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de los tooltips',
        caption: 'A la izquierda un `plain`, y a la derecha un `rich` con todas sus partes.',
        markup: `<svg viewBox="9 8 700 232" role="img" aria-label="Un tooltip plain sobre su icono y otro rich bajo el suyo, con las seis partes numeradas">
          <defs>
            <filter id="tip-anat-shadow" x="-8%" y="-14%" width="116%" height="140%">
              <feDropShadow dx="0" dy="2" stdDeviation="3.5" flood-color="var(--mn-color-shadow)" flood-opacity="0.18" />
            </filter>
          </defs>

          <!-- Plain -->
          <rect x="70" y="88" width="80" height="24" rx="4" fill="var(--mn-color-inverse-surface)" />
          <text x="110" y="104" text-anchor="middle" fill="var(--mn-color-inverse-on-surface)" font-family="var(--mn-font-plain)" font-size="12">Compartir</text>
          <circle cx="110" cy="136" r="20" fill="var(--mn-color-secondary-container)" />
          <path transform="translate(98 124)" d="${ICONS.share}" fill="var(--mn-color-on-secondary-container)" />
          <path d="M136 112h16M136 116h16" fill="none" stroke="var(--mn-color-primary)" stroke-width="1.4" />
          <text x="158" y="118" fill="var(--mn-color-primary)" font-family="var(--mn-font-mono)" font-size="11" font-weight="600">4px</text>

          <path d="M226 36v176" stroke="var(--mn-color-outline-variant)" stroke-dasharray="4 4" />

          <!-- Rich -->
          <circle cx="442" cy="44" r="20" fill="var(--mn-color-secondary-container)" />
          <path transform="translate(430 32)" d="${ICONS.sparkles}" fill="var(--mn-color-on-secondary-container)" />
          <rect x="312" y="68" width="260" height="140" rx="12" fill="var(--mn-color-surface-container)" filter="url(#tip-anat-shadow)" />
          <text x="328" y="95" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="14" font-weight="500">Filtro cálido</text>
          <text x="328" y="119" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="14">Realza los dorados sin tocar</text>
          <text x="328" y="139" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="14">el resto de la foto.</text>
          <text x="328" y="185" fill="var(--mn-color-primary)" font-family="var(--mn-font-plain)" font-size="14" font-weight="500">Aplicar</text>
          <text x="400" y="185" fill="var(--mn-color-primary)" font-family="var(--mn-font-plain)" font-size="14" font-weight="500">Ahora no</text>

          <path d="M110 156v44M110 48v40M572 90h52M268 91h52M268 126h52M268 180h52" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.2" />
          ${svgAnchorDot(110, 156)}${svgCallout(110, 212, 1)}
          ${svgAnchorDot(110, 88)}${svgCallout(110, 36, 2)}
          ${svgAnchorDot(572, 90)}${svgCallout(636, 90, 3)}
          ${svgAnchorDot(320, 91)}${svgCallout(256, 91, 4)}
          ${svgAnchorDot(320, 126)}${svgCallout(256, 126, 5)}
          ${svgAnchorDot(320, 180)}${svgCallout(256, 180, 6)}
        </svg>`,
        parts: [
          { num: 1, label: 'Control', detail: '· a 4px del tooltip' },
          { num: 2, label: 'Plain', detail: '· un nombre, sin sombra' },
          { num: 3, label: 'Rich', detail: '· una explicación, con sombra' },
          { num: 4, label: 'Título', detail: '· si hace falta' },
          { num: 5, label: 'Texto', detail: '· una frase' },
          { num: 6, label: 'Acciones', detail: '· una o dos, si hacen falta' },
        ],
      },
      measurements: [
        { property: 'Alto', tokenOrAttr: '.mn-tooltip', value: '24px', note: 'El de un `plain` de una línea' },
        { property: 'Ancho', tokenOrAttr: 'max-inline-size', value: '200px', note: 'Como máximo. Un `rich`, 320px' },
        { property: 'Margen interior', tokenOrAttr: 'padding', value: '4px 8px', note: 'En un `rich`, 16px a los lados, 12px arriba y 8px bajo los botones' },
        { property: 'Hasta el control', tokenOrAttr: 'data-mn-offset', value: '4px', note: 'Junto a un texto sin borde quedan mejor 8px' },
        { property: 'Bajo el título', tokenOrAttr: '.mn-tooltip-title', value: '4px' },
        { property: 'Sobre los botones', tokenOrAttr: '.mn-tooltip-actions', value: '12px' },
      ],
      tokens: [
        { property: 'Plain', tokenOrAttr: '--mn-color-inverse-surface / --mn-color-inverse-on-surface', value: 'fondo / texto' },
        { property: 'Rich', tokenOrAttr: '--mn-color-surface-container / --mn-color-on-surface-variant', value: 'fondo / texto' },
        { property: 'Sombra', tokenOrAttr: '--mn-elevation-2', value: 'sombra', note: 'Solo en un `rich`' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-xs', value: '4px', note: 'En un `rich`, 12px' },
        { property: 'Letra', tokenOrAttr: '--mn-type-body-small-size', value: '12px', note: 'En un `rich`, 14px' },
      ],
      states: [
        { property: 'Con el cursor encima', tokenOrAttr: 'data-mn-open-delay-ms', value: '350 ms', note: 'Lo que tarda en salir. Con el teclado sale al momento' },
        { property: 'Al mantener pulsado', tokenOrAttr: '.mn-tooltip', value: '500 ms', note: 'En una pantalla táctil' },
        { property: 'Al salir de él', tokenOrAttr: 'data-mn-close-delay-ms', value: '1,5 s', note: 'Da tiempo a llevar el cursor hasta el tooltip' },
        { property: 'Al abrirse otro', tokenOrAttr: '.mn-tooltip', value: '0 ms', note: 'El anterior se va al momento' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'Sustituye a la sombra' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Al llegar al control, el tooltip sale al momento. Si tiene botones, son lo siguiente.' },
        { keys: 'Enter / Espacio', action: 'Activa el control. El que lleva `data-mn-persistent` se abre así.' },
        { keys: 'Escape', action: 'Lo cierra, y el foco se queda donde estaba.' },
      ],
      focus: ['Un tooltip nunca se lleva el foco. Si tiene botones, sigue abierto mientras el foco está en uno de ellos.'],
      aria: [
        { part: 'Control', role: 'button', attributes: 'aria-describedby', state: 'Apunta al tooltip. Si los dos dicen lo mismo no lo lleva, para que no se lea dos veces' },
        { part: 'Tooltip', role: 'tooltip', attributes: 'popover="manual"', state: 'Se lee detrás del nombre del control' },
        { part: 'El que espera la respuesta', role: 'dialog', attributes: 'aria-labelledby', state: 'Se llama como su título. Su botón lleva `aria-haspopup="dialog"`' },
      ],
      touchAndContrast: [
        'El texto contrasta con el fondo al menos 4,5:1 en los dos tipos.',
        'Los botones de un `rich` miden 40px y responden al toque en 48px.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, el tooltip solo se hace visible: no crece.',
      verified: [
        'El cursor, el teclado, lo que se lee y el que espera la respuesta, en Chrome, Firefox y Safari (scripts/browser-checks/overlays.ts).',
        'Los nombres y el contraste, también con colores forzados (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Ponle un `aria-label` a cada botón que solo tenga un icono. El tooltip lo enseña, pero no lo sustituye.',
        'No escondas en un tooltip algo imprescindible: en un móvil casi nadie mantiene pulsado.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'tooltip-rich',
    workbenchStory: 'tooltip',
    mount: (container) => {
      const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en');
      const t = (es: string, en: string) => (isEn ? en : es);
      const find = <T extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<T>(selector);
      const cleanups: Array<() => void> = [];
      const on = (el: EventTarget | null | undefined, type: string, fn: (e: Event) => void) => {
        el?.addEventListener(type, fn);
        cleanups.push(() => el?.removeEventListener(type, fn));
      };

      // Key figure: one tooltip at a time, under the icon in use
      const spots = Array.from(container.querySelectorAll<HTMLElement>('[data-tip-spots] [data-tip-spot]'));
      for (const spot of spots) {
        const open = () => {
          for (const s of spots) s.querySelector('.mn-tooltip')?.toggleAttribute('data-mn-open', s === spot);
        };
        on(spot, 'pointerenter', open);
        on(spot, 'focusin', open);
      }

      // Opening: the second tooltip waits for an answer
      const dataTip = find('#cmp-tip-persist-pop');
      const dataToggle = find('[data-tip-data-toggle]');
      const dataState = find('[data-tip-data-state]');
      let usesData = false;
      on(dataTip, 'beforetoggle', (e) => {
        if ((e as ToggleEvent).newState === 'open' && dataToggle) dataToggle.textContent = usesData ? t('Desactivar', 'Turn off') : t('Activar', 'Turn on');
      });
      on(dataToggle, 'click', () => {
        usesData = !usesData;
        if (dataState) dataState.textContent = usesData ? t('Activados', 'On') : t('Desactivados', 'Off');
        dataTip?.hidePopover();
      });

      // Position: the tooltip moves around the photo
      const place = find('[data-tip-place]');
      const placed = place?.querySelector<HTMLElement>('.mn-tooltip');
      let side = 'top';
      let align = 'center';
      const moveTip = () => {
        if (!place || !placed) return;
        const width = placed.offsetWidth;
        placed.style.margin = '0';
        placed.style.insetInlineEnd = 'auto';
        placed.style.insetInlineStart = align === 'start' ? 'calc(0% + 0px)' : align === 'end' ? `calc(100% - ${width}px)` : `calc(50% - ${width / 2}px)`;
        placed.style.insetBlockStart = side === 'top' ? `calc(0% - ${placed.offsetHeight + 4}px)` : 'calc(100% + 4px)';
      };
      moveTip();
      if (placed) placed.style.transition = 'inset 320ms cubic-bezier(0.2, 0, 0, 1)';
      for (const group of container.querySelectorAll('.doc-controls .mn-button-group')) {
        on(group, 'change', (e) => {
          const picked = (e as CustomEvent<{ button?: HTMLElement }>).detail?.button;
          side = picked?.getAttribute('data-tip-side') ?? side;
          align = picked?.getAttribute('data-tip-align') ?? align;
          moveTip();
        });
      }

      return () => {
        for (const c of cleanups) c();
      };
    },
  },
];
