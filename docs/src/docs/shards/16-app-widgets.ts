/** Select, one-time code and command palette. */

import { enhanceCommandPalette, showSnackbar, type CommandItem, type OtpInputDetail, type SelectDetail } from '../../../../packages/core/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { amountRow, appCard, filling, marked, markedRow, marker, mediaRow, optionGroup, svgCallout } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

const isEn = (): boolean => (document.documentElement.lang || '').toLowerCase().startsWith('en');
const say = (es: string, en: string): string => (isEn() ? en : es);

const button = (label: string, variant: 'filled' | 'tonal' | 'text' | 'outlined', attrs = ''): string =>
  `<button type="button" class="mn-button" data-mn-variant="${variant}" data-mn-size="s"${attrs ? ` ${attrs}` : ''}>${label}</button>`;

const cardHead = (title: string, meta = ''): string =>
  `<span class="mn-stack" style="gap: 2px; padding-block-end: 4px"><span class="mn-title-large">${title}</span>${meta ? `<span class="mn-body-medium mn-text-muted">${meta}</span>` : ''}</span>`;

/** Picture that nobody can press. */
const still = (body: string): string => `<div aria-hidden="true" inert style="inline-size: 100%; display: grid; justify-items: center">${body}</div>`;

/** The scenes of a guide are all of the same height. */
const scene = (title: string, body: string, height = 292): string =>
  still(appCard(`${cardHead(title)}<div class="mn-stack" style="gap: 8px">${body}</div>`, { width: 328, height, padding: '20px 22px', gap: 10 }));

/** Listens and gathers how to stop. */
function listeners(container: HTMLElement) {
  const disposers: Array<() => void> = [];
  return {
    disposers,
    one: <T extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<T>(selector),
    all: <T extends HTMLElement = HTMLElement>(selector: string) => Array.from(container.querySelectorAll<T>(selector)),
    on: (el: EventTarget | null | undefined, type: string, handler: (event: Event) => void) => {
      if (!el) return;
      el.addEventListener(type, handler);
      disposers.push(() => el.removeEventListener(type, handler));
    },
  };
}

/* ============================================================================
 * SELECT: how an order from a pottery shop arrives
 * ========================================================================== */

type Choice = readonly [value: string, label: string];

const SHIPPING: readonly Choice[] = [
  ['std', 'Normal · 3 días'],
  ['fast', 'Rápido · mañana'],
  ['shop', 'Recoger en tienda'],
];
const TIMES: readonly Choice[] = [
  ['any', 'A cualquier hora'],
  ['am', 'Por la mañana'],
  ['pm', 'Por la tarde'],
];
const SHIPPING_COST: Record<string, number> = { std: 4, fast: 8, shop: 0 };
const POT = 24;

interface SelectSetup {
  id?: string;
  filled?: boolean;
  off?: boolean;
  help?: string;
  error?: string;
}

const option = ([value, label]: Choice, chosen: string, active = false): string =>
  `<div class="mn-option" role="option" data-mn-value="${value}" aria-selected="${value === chosen}"${active ? ' data-mn-active' : ''}>${label}</div>`;

const select = (label: string, choices: readonly Choice[], chosen = '', o: SelectSetup = {}): string => {
  const below = [o.help ? `<span data-mn-helper-msg>${o.help}</span>` : '', o.error ? `<span data-mn-error-msg>${o.error}</span>` : ''].join('');
  const text = choices.find(([value]) => value === chosen)?.[1] ?? '';
  return `<div class="mn-select"${o.id ? ` id="${o.id}"` : ''} data-mn-value="${chosen}" style="inline-size: 100%; min-inline-size: 0"><div class="mn-field"${o.filled === false ? '' : ' data-mn-variant="filled"'}${text ? ' data-mn-filled' : ''}${o.error ? ' data-mn-error' : ''} style="inline-size: 100%"><div class="mn-field-box"><button type="button" class="mn-field-input mn-select-trigger" role="combobox" aria-expanded="false" aria-label="${label}"${o.error ? ' aria-invalid="true"' : ''}${o.off ? ' disabled' : ''}><span class="mn-select-value">${text}</span></button><span class="mn-field-label" aria-hidden="true">${label}</span></div>${below ? `<div class="mn-field-supporting" style="min-block-size: 20px">${below}</div>` : ''}</div><div class="mn-listbox" popover="manual" role="listbox" aria-label="${label}">${choices.map((choice) => option(choice, chosen)).join('')}</div></div>`;
};

/** The list as it looks open (still picture). */
const openList = (choices: readonly Choice[], chosen = '', active = -1): string =>
  `<div class="mn-listbox" data-mn-open style="position: static; min-inline-size: 0; inline-size: 100%; max-block-size: none; margin: 0; opacity: 1; scale: 1">${choices.map((choice, i) => option(choice, chosen, i === active)).join('')}</div>`;

/* ============================================================================
 * VERIFICATION CODE: signing in to the same shop
 * ========================================================================== */

const code = (label: string, attrs = ''): string => `<mn-otp-input label="${label}"${attrs ? ` ${attrs}` : ''}></mn-otp-input>`;

/* ============================================================================
 * COMMAND PALETTE: a notes app
 * ========================================================================== */

const COMMANDS = (): readonly CommandItem[] => [
  { id: 'note', label: say('Nota nueva', 'New note'), group: say('Crear', 'Create'), shortcut: 'Ctrl+N', keywords: [say('escribir', 'write')] },
  { id: 'list', label: say('Lista nueva', 'New list'), group: say('Crear', 'Create'), shortcut: 'Ctrl+L', keywords: [say('tareas', 'tasks')] },
  { id: 'garden', label: say('Ideas para el jardín', 'Garden ideas'), group: say('Abrir', 'Open'), description: say('Hace 2 días', '2 days ago') },
  { id: 'trip', label: say('Viaje a Granada', 'Trip to Granada'), group: say('Abrir', 'Open'), description: say('La semana pasada', 'Last week') },
  { id: 'share', label: say('Compartir esta nota', 'Share this note'), group: say('Esta nota', 'This note'), keywords: [say('enviar', 'send')] },
  { id: 'archive', label: say('Archivar esta nota', 'Archive this note'), group: say('Esta nota', 'This note') },
];

interface Row {
  label: string;
  note?: string;
  keys?: string;
  active?: boolean;
  marker?: number;
}

const row = ({ label, note, keys, active, marker: n }: Row): string =>
  `<div class="mn-command-item"${active ? ' data-mn-active' : ''}><span class="mn-command-item-label">${label}</span>${note ? `<span class="mn-command-item-desc">${note}</span>` : ''}${keys ? `<kbd class="mn-command-shortcut">${keys}</kbd>` : ''}${marker(n)}</div>`;

/** The open palette (still picture). */
const palette = (typed: string, groups: readonly (readonly [name: string, rows: readonly Row[], marker?: number])[], opts: { empty?: string; marker?: number } = {}): string =>
  `<div aria-hidden="true" inert class="mn-command-palette-dialog" style="display: flex; inline-size: 100%; max-block-size: none; text-align: start; background: var(--mn-color-surface-container-high); color: var(--mn-color-on-surface); box-shadow: var(--mn-elevation-3)"><div class="mn-command-header">${icon(ICONS.search, 24)}<span class="mn-command-input" style="display: flex; align-items: center">${typed || '<span class="mn-text-muted">Escribe un comando</span>'}</span>${marker(opts.marker)}</div>${
    opts.empty
      ? `<div class="mn-command-empty">${opts.empty}</div>`
      : `<div class="mn-command-list">${groups.map(([name, rows, n]) => `<div class="mn-command-group"><div class="mn-command-group-label mn-row" style="gap: 8px; align-items: center"><span>${name}</span>${marker(n)}</div>${rows.map(row).join('')}</div>`).join('')}</div>`
  }</div>`;

const leader = (x1: number, y1: number, x2: number, y2: number): string => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--mn-color-outline)" stroke-width="1.2"/>`;
const words = (x: number, y: number, text: string, size: number, color = 'on-surface', weight = 400): string =>
  `<text x="${x}" y="${y}" fill="var(--mn-color-${color})" font-family="var(--mn-font-plain)" font-size="${size}" font-weight="${weight}">${text}</text>`;

export const SHARD_16_COMPONENTS: readonly ComponentDocDef[] = [
  {
    slug: 'select',
    title: 'Select',
    category: 'Entradas de texto',
    icon: ICONS.unfoldMore,
    summary: 'Un campo que abre una lista para elegir una sola opción.',
    keywords: ['select', 'lista', 'desplegable', 'dropdown', 'listbox', 'opciones', 'elegir', 'exposed menu', 'mn-select', 'enhanceSelect', 'formulario'],
    elements: ['mn-select'],
    cssModule: 'select.min.css',
    cardPreview: `<div aria-hidden="true" inert style="inline-size: 200px; pointer-events: none">${select('Envío', SHIPPING, 'std')}</div>`,
    heroPreview: appCard(
      `${cardHead('Tu pedido')}
      ${mediaRow('ceramicMug', 'Taza de barro', '2 unidades', '<span class="mn-title-small">24 €</span>', { eager: true })}
      ${select('Envío', SHIPPING, 'std', { id: 'cmp-sel-hero' })}
      ${select('Entrega', TIMES, 'any')}
      <div class="mn-row" style="justify-content: flex-end">${button('Pagar <span id="cmp-sel-hero-total">28 €</span>', 'filled', 'id="cmp-sel-hero-pay"')}</div>`,
      { width: 360, padding: '20px 22px', gap: 14 },
    ),
    overview: {
      introLead: 'Un select guarda varias opciones en el sitio de una. Se abre, se elige y se cierra.',
      introFigure: {
        preview: `<div aria-hidden="true" inert class="mn-stack" style="inline-size: min(300px, 100%); gap: 4px; margin-inline: auto">${select('Envío', SHIPPING, 'std')}${openList(SHIPPING, 'std')}</div>`,
        caption: 'La lista mide lo mismo que el campo y marca la opción elegida.',
      },
      highlights: [
        'Tiene el mismo aspecto que un campo de texto, con sus dos estilos y sus alturas.',
        'Con el teclado basta escribir la primera letra de una opción.',
        'El formulario recibe el valor elegido, como con la lista del navegador.',
        'Si la lista no cabe debajo, se abre hacia arriba.',
      ],
      examples: [
        {
          id: 'sel-tipos',
          title: 'Tipos',
          description: 'Usa el mismo estilo que los demás campos del formulario.',
          preview: `<div id="cmp-sel-types" class="doc-board">${markedRow(
            [
              filling(1, select('Envío', SHIPPING, 'std'), 206),
              filling(2, select('Envío', SHIPPING, 'std', { filled: false }), 206),
              filling(3, select('Envío', SHIPPING), 206),
            ],
            '24px',
            'start',
            { cols: 3 },
          )}</div>`,
          legend: [
            { num: 1, label: 'Relleno', detail: '· destaca más' },
            { num: 2, label: 'Con borde', detail: '· más ligero' },
            { num: 3, label: 'Sin elegir', detail: '· el nombre ocupa el sitio del valor' },
          ],
          controls: optionGroup('Altura', 'data-sel-density', [['0', 'Normal'], ['-1', 'Media'], ['-2', 'Compacta']]),
          code: `<mn-select name="delivery" label="Envío" value="std" variant="filled">
  <div role="option" data-mn-value="std">Normal · 3 días</div>
  <div role="option" data-mn-value="fast">Rápido · mañana</div>
  <div role="option" data-mn-value="shop">Recoger en tienda</div>
</mn-select>

<mn-select name="delivery" label="Envío" value="std">...</mn-select>

<mn-select name="delivery" label="Envío">...</mn-select>`,
        },
        {
          id: 'sel-formulario',
          title: 'En un formulario',
          description: 'Cambia el envío y mira el total.',
          preview: appCard(
            `${cardHead('Envío', 'Taza de barro · 2 unidades')}
            ${select('Cómo', SHIPPING, 'std', { id: 'cmp-sel-ship' })}
            ${select('Cuándo', TIMES, 'any')}
            ${amountRow('Total', '<span id="cmp-sel-total" role="status">28 €</span>', true)}`,
            { width: 400, padding: '22px 24px', gap: 14 },
          ),
          lang: 'JS',
          code: `const delivery = document.querySelector('mn-select');

delivery.addEventListener('change', (event) => {
  showTotal(event.detail.value); // 'fast'
});`,
        },
        {
          id: 'sel-estados',
          title: 'Estados',
          description: 'Elige una opción en el segundo y el aviso desaparece.',
          preview: markedRow(
            [
              filling(1, select('Envío', SHIPPING, 'std', { help: 'Sale mañana por la mañana' }), 206),
              filling(2, select('Envío', SHIPPING, '', { id: 'cmp-sel-wrong', error: 'Elige cómo te llega' }), 206),
              filling(3, select('Envío', SHIPPING, 'shop', { off: true, help: 'Es la única forma para esta pieza' }), 206),
            ],
            '24px',
            'start',
            { cols: 3 },
          ),
          legend: [
            { num: 1, label: 'En reposo', detail: '· con su línea de ayuda' },
            { num: 2, label: 'Con error', detail: '· dice qué falta' },
            { num: 3, label: 'Deshabilitado', detail: '· enseña lo elegido, sin abrirse' },
          ],
          code: `<form data-mn-validate>
  <mn-select name="delivery" label="Envío" value="std" helper="Sale mañana por la mañana">
    ...
  </mn-select>

  <!-- Si falta, el campo lo dice al enviar el formulario -->
  <mn-select name="delivery" label="Envío" required>...</mn-select>

  <mn-select name="delivery" label="Envío" value="shop" disabled>...</mn-select>
</form>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'De cuatro a quince opciones',
          caption: 'Se recorren de un vistazo y el formulario sigue siendo corto.',
          preview: scene('Color', `${select('Esmalte', [['w', 'Blanco'], ['s', 'Arena']], 's')}${openList([['w', 'Blanco'], ['s', 'Arena'], ['g', 'Verde']], 's')}`),
        },
        {
          kind: 'dont',
          title: 'Solo dos',
          caption: 'Con dos botones se ven las dos sin abrir nada.',
          preview: scene('Regalo', `${select('Envolver', [['y', 'Sí'], ['n', 'No']], 'n')}${openList([['y', 'Sí'], ['n', 'No']], 'n')}`),
        },
        {
          kind: 'do',
          title: 'Nombres cortos',
          caption: 'Se leen enteros también cuando la lista está cerrada.',
          preview: scene('Envío', `${select('Cómo', SHIPPING, 'fast')}${select('Cuándo', TIMES, 'am')}`),
        },
        {
          kind: 'caution',
          title: 'Listas muy largas',
          caption: 'Entre cien países es mejor un combobox, que deja escribir.',
          preview: scene('Dirección', `${select('País', [['al', 'Albania']], 'al')}${openList([['af', 'Afganistán'], ['al', 'Albania'], ['de', 'Alemania']], 'al')}`),
        },
      ],
    },
    develop: {
      intro: 'Un campo con su lista. Las opciones van dentro, y el formulario recibe el valor de la elegida.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-select name="delivery" label="Envío" value="std">
  <div role="option" data-mn-value="std">Normal · 3 días</div>
  <div role="option" data-mn-value="fast">Rápido · mañana</div>
</mn-select>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<div class="mn-select" data-mn-name="delivery" data-mn-value="std">
  <div class="mn-field">
    <div class="mn-field-box">
      <button type="button" class="mn-field-input mn-select-trigger">
        <span class="mn-select-value"></span>
      </button>
      <span class="mn-field-label">Envío</span>
    </div>
  </div>
  <div class="mn-listbox">
    <div class="mn-option" data-mn-value="std">Normal · 3 días</div>
    <div class="mn-option" data-mn-value="fast">Rápido · mañana</div>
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
          code: `import { enhanceSelect } from '@moni-labs/ui';

const delivery = enhanceSelect(element, {
  onChange: ({ value, label }) => showTotal(value),
});

delivery.setValue('fast');
delivery.getValue(); // 'fast'`,
        },
      ],
      examples: [
        {
          title: 'Opciones que salen de tus datos',
          description: 'Se pueden cambiar en cualquier momento, y lo elegido se queda.',
          lang: 'JS',
          code: `const delivery = document.querySelector('mn-select');

delivery.options = [
  { value: 'std', label: 'Normal · 3 días' },
  { value: 'fast', label: 'Rápido · mañana' },
  { value: 'shop', label: 'Recoger en tienda', disabled: true },
];`,
        },
        {
          title: 'La lista del navegador',
          description: 'En el móvil sale la del sistema. En React y en Vue es `NativeSelect`.',
          lang: 'HTML',
          code: `<div class="mn-field">
  <div class="mn-field-box">
    <select id="delivery" name="delivery" class="mn-field-input">
      <option value="std">Normal · 3 días</option>
      <option value="fast">Rápido · mañana</option>
    </select>
    <label class="mn-field-label" for="delivery">Envío</label>
  </div>
</div>`,
        },
        {
          title: 'En React',
          lang: 'TSX',
          code: `import { Select, SelectOption } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Delivery() {
  const [delivery, setDelivery] = useState('std');

  return (
    <Select
      name="delivery"
      label="Envío"
      helper="Sale mañana por la mañana"
      value={delivery}
      onChange={(event) => setDelivery(event.detail.value)}
    >
      <SelectOption value="std">Normal · 3 días</SelectOption>
      <SelectOption value="fast">Rápido · mañana</SelectOption>
    </Select>
  );
}`,
        },
        {
          title: 'En Vue',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Select } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const delivery = ref('std');
const options = [
  { value: 'std', label: 'Normal · 3 días' },
  { value: 'fast', label: 'Rápido · mañana' },
];
</script>

<template>
  <Select v-model="delivery" name="delivery" label="Envío" :options="options" />
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-select', type: 'clase', description: 'El campo y su lista, juntos.' },
        { name: 'data-mn-name', type: 'texto', description: 'En `.mn-select`. El nombre en el formulario.' },
        { name: 'data-mn-value', type: 'texto', description: 'En `.mn-select`, el valor elegido. En `.mn-option`, lo que se envía al elegirla; sin él, su texto.' },
        { name: 'data-mn-placeholder', type: 'texto', description: 'En `.mn-select`. Lo que se lee mientras no hay nada elegido.' },
        { name: '.mn-select-trigger', type: 'clase', description: 'El botón del campo, junto a `.mn-field-input`. Toma el nombre del campo, y `disabled` lo apaga.' },
        { name: '.mn-select-value', type: 'clase', description: 'Dentro del botón: ahí se lee lo elegido.' },
        { name: '.mn-listbox', type: 'clase', description: 'La lista. No ocupa sitio hasta que el campo la abre.' },
        { name: '.mn-option', type: 'clase', description: 'Una opción. Con `aria-selected="true"` empieza elegida; con `aria-disabled="true"` se ve, pero no se elige.' },
      ],
      jsApi: [
        {
          name: 'enhanceSelect(el, options?)',
          type: 'SelectHandle',
          description: 'Opciones: `name`, `value`, `placeholder`, `onChange` y `onOpenChange`. Devuelve cómo quitarlo, con `getValue()`, `setValue(value)`, `open()` y `close()`.',
        },
      ],
      events: [
        { name: 'change', type: 'CustomEvent<SelectDetail>', description: 'Se ha elegido otra opción: `{ value, label }`.' },
        { name: 'openchange', type: 'CustomEvent<OpenDetail>', description: 'La lista se ha abierto o cerrado: `{ open }`. No sube por la página.' },
      ],
      notes: [
        'Cambiar el valor desde el código no lanza `change`.',
        'Las opciones se pueden añadir, cambiar o quitar en cualquier momento.',
        'Que sea obligatorio lo comprueba la etiqueta `<mn-select>`, y también `Select` de React y de Vue.',
        'Si importas el CSS por componentes: `select.min.css` y `field.min.css`.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un select',
        caption: 'El campo con su flecha y la lista que cuelga de él.',
        markup: `
          <svg viewBox="0 8 680 248" role="img" aria-label="Partes del select: campo, flecha, lista y opción elegida">
            <rect x="176" y="24" width="328" height="56" rx="16" fill="var(--mn-color-surface-container-highest)"/>
            ${words(192, 44, 'Envío', 11.5, 'on-surface-variant', 600)}${words(192, 66, 'Normal · 3 días', 15.5)}
            <path d="M471 55 L476 50 L481 55Z" fill="var(--mn-color-on-surface-variant)"/>
            <rect x="176" y="84" width="328" height="156" rx="16" fill="var(--mn-color-surface-container)" stroke="var(--mn-color-outline-variant)"/>
            <rect x="180" y="88" width="320" height="48" rx="12" fill="var(--mn-color-tertiary-container)"/>
            ${words(194, 117, 'Normal · 3 días', 15, 'on-tertiary-container')}${words(194, 167, 'Rápido · mañana', 15)}${words(194, 217, 'Recoger en tienda', 15)}
            ${leader(138, 52, 176, 52)}${svgCallout(126, 52, 1)}
            ${leader(490, 52, 542, 52)}${svgCallout(554, 52, 2)}
            ${leader(504, 200, 542, 200)}${svgCallout(554, 200, 3)}
            ${leader(138, 112, 180, 112)}${svgCallout(126, 112, 4)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Campo', detail: '· 56px de alto' },
          { num: 2, label: 'Flecha', detail: '· gira al abrirse' },
          { num: 3, label: 'Lista', detail: '· tan ancha como el campo' },
          { num: 4, label: 'Opción elegida', detail: '· 48px de alto' },
        ],
      },
      measurements: [
        { property: 'Altura del campo', tokenOrAttr: '--mn-density', value: '56px', note: '52px con densidad -1 y 48px con densidad -2' },
        { property: 'Flecha', tokenOrAttr: '.mn-select-arrow', value: '24px', note: 'A 16px del borde' },
        { property: 'Distancia del campo a la lista', tokenOrAttr: '.mn-listbox', value: '4px' },
        { property: 'Ancho de la lista', tokenOrAttr: '.mn-listbox', value: 'el del campo', note: '180px como mínimo' },
        { property: 'Altura máxima de la lista', tokenOrAttr: '.mn-listbox', value: '280px', note: 'A partir de ahí se desplaza' },
        { property: 'Altura de una opción', tokenOrAttr: '.mn-option', value: '48px', note: 'Con menos densidad, 44px como mínimo' },
        { property: 'Entre una opción y otra', tokenOrAttr: '.mn-listbox', value: '2px', note: 'Y 4px hasta el borde de la lista' },
      ],
      tokens: [
        { property: 'Lista', tokenOrAttr: '--mn-color-surface-container', value: 'color' },
        { property: 'Opción elegida', tokenOrAttr: '--mn-color-tertiary-container', value: 'color' },
        { property: 'Texto de la opción elegida', tokenOrAttr: '--mn-color-on-tertiary-container', value: 'color' },
        { property: 'Esquinas del campo', tokenOrAttr: '--mn-field-radius', value: '16px' },
        { property: 'Esquinas de la lista', tokenOrAttr: '--mn-shape-lg', value: '16px' },
        { property: 'Esquinas de una opción', tokenOrAttr: '--mn-shape-xs', value: '4px', note: 'La primera, la última y la elegida: 12px' },
        { property: 'Sombra de la lista', tokenOrAttr: '--mn-elevation-3', value: 'sombra' },
      ],
      states: [
        { property: 'Al pasar el cursor o con las flechas', tokenOrAttr: '--mn-state-hover', value: '8%', note: 'Del color del texto, sobre la opción' },
        { property: 'Al pulsar', tokenOrAttr: '--mn-state-press', value: '10%' },
        { property: 'Con un error', tokenOrAttr: '--mn-color-error', value: 'color', note: 'El borde, el nombre y el aviso' },
        { property: 'Opción apagada', tokenOrAttr: 'aria-disabled="true"', value: '38%', note: 'De opacidad' },
        { property: 'Al abrirse', tokenOrAttr: '--mn-motion-spatial-fast', value: '326ms', note: 'La lista crece desde el campo y la flecha gira' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: '↑ / ↓', action: 'Abre la lista. Dentro, va de una opción a otra y salta las apagadas.' },
        { keys: 'Inicio / Fin', action: 'Va a la primera o a la última, y abre la lista si está cerrada.' },
        { keys: 'Re Pág / Av Pág', action: 'Con la lista abierta, pasa de diez en diez.' },
        { keys: 'Letras', action: 'Va a la opción que empieza así. Con la lista cerrada, la elige.' },
        { keys: 'Enter / Espacio', action: 'Abre la lista. Dentro, elige la opción.' },
        { keys: 'Tabulador', action: 'Con la lista abierta, elige la opción y sigue por la página.' },
        { keys: 'Escape', action: 'Cierra la lista y deja lo que había.' },
      ],
      focus: [
        'El foco no sale del campo, tampoco con la lista abierta.',
        'Al elegir o al cerrar sigue en él.',
      ],
      aria: [
        {
          part: 'Campo',
          role: 'combobox',
          attributes: 'aria-expanded, aria-controls, aria-activedescendant, aria-describedby, aria-invalid',
          state: 'Dice qué opción está señalada, la ayuda y el aviso',
        },
        { part: 'Lista', role: 'listbox', attributes: 'aria-labelledby', state: 'Se llama como el campo' },
        { part: 'Opción', role: 'option', attributes: 'aria-selected, aria-disabled' },
      ],
      touchAndContrast: [
        'Las opciones miden 48 píxeles de alto, y nunca menos de 44.',
        'La elegida se nota también por su forma, no solo por el color.',
        'Con colores forzados, la lista lleva un borde.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la lista aparece y se va sin moverse, con un fundido corto.',
      verified: [
        'Las teclas, el puntero, el foco y el formulario, en Chrome, Firefox y Safari (scripts/browser-checks/controls.ts y forms.ts).',
        'Abierto y cerrado, con axe, en claro, oscuro y colores del sistema (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'El campo necesita un nombre: `label` en la etiqueta, o `.mn-field-label` dentro del campo.',
        'Empieza por la opción más probable, o deja el campo vacío si no hay ninguna.',
      ],
    },
    knownIssues: [
      'Solo se elige una opción. Para varias, usa un combobox con `multiple`.',
    ],
    captureSpecimen: 'select',
    workbenchStory: 'select',
    mount: (container, tab) => {
      if (tab !== 'resumen') return;
      const { one, all, on, disposers } = listeners(container);
      const price = (event: Event) => {
        const total = POT + (SHIPPING_COST[(event as CustomEvent<SelectDetail>).detail.value] ?? 0);
        return isEn() ? `€${total}` : `${total} €`;
      };
      on(one('#cmp-sel-hero'), 'change', (event) => (one('#cmp-sel-hero-total')!.textContent = price(event)));
      on(one('#cmp-sel-hero-pay'), 'click', () => showSnackbar(say('Pedido pagado', 'Order paid'), { durationMs: 1800 }));
      on(one('#cmp-sel-ship'), 'change', (event) => (one('#cmp-sel-total')!.textContent = price(event)));
      on(one('#cmp-sel-wrong'), 'change', () => {
        one('#cmp-sel-wrong .mn-field')!.removeAttribute('data-mn-error');
        one('#cmp-sel-wrong [role="combobox"]')!.removeAttribute('aria-invalid');
      });
      const heights = all('[data-sel-density]');
      heights.forEach((choice) =>
        on(choice, 'click', () => {
          one('#cmp-sel-types')?.style.setProperty('--mn-density', choice.dataset.selDensity ?? '0');
          heights.forEach((other) => other.setAttribute('aria-pressed', String(other === choice)));
        }),
      );
      return () => disposers.forEach((stop) => stop());
    },
  },

  {
    slug: 'otp-input',
    title: 'Código de verificación',
    category: 'Entradas de texto',
    icon: ICONS.lock,
    summary: 'Una casilla por cifra para escribir el código que llega por correo o por mensaje.',
    keywords: ['otp', 'codigo', 'verificacion', 'pin', '2fa', 'sms', 'one-time-code', 'casillas', 'mn-otp-input', 'enhanceOtpInput'],
    elements: ['mn-otp-input'],
    cssModule: 'field.min.css',
    cardPreview: `<div aria-hidden="true" inert style="zoom: 0.7; pointer-events: none">${code('Código', 'length="4" value="28"')}</div>`,
    heroPreview: appCard(
      `${cardHead('Mira tu correo', 'Te hemos enviado seis cifras')}
      ${code('Código', 'id="cmp-otp-hero"')}
      <div class="mn-row" style="gap: 8px; justify-content: space-between">${button('Enviar otro', 'text', 'id="cmp-otp-hero-again"')}${button('Entrar', 'filled', 'id="cmp-otp-hero-go" disabled')}</div>`,
      { width: 376, padding: '24px', gap: 18 },
    ),
    overview: {
      introLead: 'Cada cifra va en su casilla y el cursor pasa solo a la siguiente. Al pegar el código, se reparte entero.',
      introFigure: {
        preview: `<div aria-hidden="true" inert style="display: grid; justify-items: center">${code('Código', 'value="284"')}</div>`,
        caption: 'Con tres cifras de seis, se ve cuántas faltan.',
      },
      highlights: [
        'Se puede pegar el código entero en cualquier casilla.',
        'En el móvil, el teclado propone el código que acaba de llegar.',
        'Borrar vuelve a la casilla anterior.',
        'Las cifras se pueden ocultar, como en un PIN.',
      ],
      examples: [
        {
          id: 'otp-uso',
          title: 'En uso',
          description: 'Escribe o pega 123456. Con otro código sale el aviso.',
          preview: appCard(
            `${cardHead('Confirma que eres tú', 'El código es 123456')}
            ${code('Código', 'id="cmp-otp-use"')}
            <span class="mn-body-medium mn-text-muted" id="cmp-otp-use-out" role="status">Faltan 6 cifras</span>`,
            { width: 400, padding: '24px', gap: 16 },
          ),
          lang: 'JS',
          code: `const code = document.querySelector('mn-otp-input');

code.addEventListener('complete', async (event) => {
  const isRight = await checkCode(event.detail.value);
  code.toggleAttribute('data-mn-error', !isRight);
});`,
        },
        {
          id: 'otp-tipos',
          title: 'Tipos',
          description: 'Entre 2 y 12 casillas, con cifras, letras o las dos cosas.',
          preview: markedRow(
            [marked(1, code('Código', 'value="284619"')), marked(2, code('Reserva', 'type="alphanumeric" length="5" value="K7R2M"')), marked(3, code('PIN', 'length="4" mask value="2846"'))],
            '28px 36px',
            'start',
          ),
          legend: [
            { num: 1, label: 'Cifras', detail: '· el teclado del móvil es el de números' },
            { num: 2, label: 'Letras y cifras', detail: '· para una reserva o un cupón' },
            { num: 3, label: 'Oculto', detail: '· para un PIN' },
          ],
          code: `<mn-otp-input label="Código"></mn-otp-input>

<mn-otp-input label="Reserva" length="5" type="alphanumeric"></mn-otp-input>

<mn-otp-input label="PIN" length="4" mask></mn-otp-input>`,
        },
        {
          id: 'otp-estados',
          title: 'Estados',
          description: 'El borde dice cuáles están llenas y si el código ha fallado.',
          preview: markedRow(
            [marked(1, code('Código', 'length="4" value="28"')), marked(2, code('Código', 'length="4" value="2846" data-mn-error')), marked(3, code('Código', 'length="4" value="2846" disabled'))],
            '28px 36px',
            'start',
          ),
          legend: [
            { num: 1, label: 'A medias', detail: '· las llenas, con el borde más oscuro' },
            { num: 2, label: 'Con error', detail: '· di al lado qué ha pasado' },
            { num: 3, label: 'Deshabilitado', detail: '· mientras se comprueba' },
          ],
          code: `<mn-otp-input label="Código" length="4" value="28"></mn-otp-input>

<mn-otp-input label="Código" length="4" data-mn-error aria-describedby="wrong"></mn-otp-input>
<p id="wrong">El código no es correcto</p>

<mn-otp-input label="Código" length="4" value="2846" disabled></mn-otp-input>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Di dónde está el código',
          caption: 'Con el correo o el teléfono a la vista se busca en el sitio bueno.',
          preview: scene('Mira tu correo', `<span class="mn-body-medium mn-text-muted">Lo hemos enviado a elena@example.com</span>${code('Código', 'length="4" value="28"')}`, 200),
        },
        {
          kind: 'dont',
          title: 'Casillas sin explicación',
          caption: 'No se sabe qué código es ni de dónde sale.',
          preview: scene('Código', code('Código', 'length="4"'), 200),
        },
        {
          kind: 'do',
          title: 'Ofrece otro código',
          caption: 'Si no llega, la salida está al lado.',
          preview: scene('Mira tu correo', `${code('Código', 'length="4"')}<div>${button('Enviar otro', 'text')}</div>`, 200),
        },
        {
          kind: 'caution',
          title: 'Solo para códigos',
          caption: 'Un teléfono o una tarjeta van en un campo de texto, donde se corrigen mejor.',
          preview: scene('Tu teléfono', code('Teléfono', 'length="9" value="600123"'), 200),
        },
      ],
    },
    develop: {
      intro: 'Un grupo de casillas que se comporta como un solo campo. El formulario recibe el código entero, sin espacios.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<form>
  <mn-otp-input name="code" label="Código" length="6" required></mn-otp-input>
  <button class="mn-button">Entrar</button>
</form>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<form>
  <div class="mn-otp-input" data-mn-name="code" data-mn-length="6" data-mn-required
       aria-label="Código"></div>
  <button class="mn-button">Entrar</button>
</form>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceOtpInput } from '@moni-labs/ui';

const code = enhanceOtpInput(element, {
  length: 6,
  onComplete: ({ value }) => checkCode(value),
});

code.setValue('');
code.focus(); // la primera casilla vacía`,
        },
      ],
      examples: [
        {
          title: 'Enviar al completarlo',
          description: 'Sin botón: el formulario se envía con la última cifra.',
          lang: 'JS',
          code: `const code = document.querySelector('mn-otp-input');

code.addEventListener('complete', () => code.form.requestSubmit());`,
        },
        {
          title: 'Decir que no es correcto',
          description: 'El aviso sale en la línea de debajo, y se va al volver a escribir.',
          lang: 'HTML',
          code: `<form data-mn-validate>
  <mn-otp-input name="code" label="Código"></mn-otp-input>
  <p data-mn-error-msg></p>
</form>

<script type="module">
  import { validateField } from '@moni-labs/ui';

  const code = document.querySelector('mn-otp-input');

  code.addEventListener('input', () => code.setCustomValidity(''));

  code.addEventListener('complete', async () => {
    if (await checkCode(code.value)) return code.form.requestSubmit();
    code.setCustomValidity('El código no es correcto');
    validateField(code);
  });
</script>`,
        },
        {
          title: 'En React',
          lang: 'TSX',
          code: `import { OtpInput } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Code() {
  const [isWrong, setIsWrong] = useState(false);

  return (
    <>
      <OtpInput
        label="Código"
        error={isWrong}
        aria-describedby="wrong"
        onInput={() => setIsWrong(false)}
        onComplete={async (event) => setIsWrong(!(await checkCode(event.detail.value)))}
      />
      <p id="wrong" role="alert">{isWrong && 'El código no es correcto'}</p>
    </>
  );
}`,
        },
        {
          title: 'En Vue',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { OtpInput } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const code = ref('');
const isWrong = ref(false);

async function onComplete() {
  isWrong.value = !(await checkCode(code.value));
}
</script>

<template>
  <OtpInput v-model="code" label="Código" :error="isWrong" @complete="onComplete" />
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-otp-input', type: 'clase', description: 'El grupo. Crea sus casillas, o usa los <input> que ya tenga dentro.' },
        { name: 'data-mn-length', type: 'número', defaultVal: '6', description: 'Cuántas casillas, de 2 a 12.' },
        { name: 'data-mn-type', type: '"numeric" | "alphanumeric"', defaultVal: '"numeric"', description: 'Solo cifras, o también letras. Lo demás no entra.' },
        { name: 'data-mn-mask', type: 'booleano', description: 'Oculta lo escrito, como en una contraseña.' },
        { name: 'data-mn-value', type: 'texto', description: 'Lo que lleva escrito al empezar.' },
        { name: 'data-mn-name', type: 'texto', description: 'El nombre en el formulario.' },
        { name: 'data-mn-required', type: 'booleano', description: 'El formulario no se envía hasta que están todas.' },
        { name: 'data-mn-error', type: 'booleano', description: 'El código no es correcto: cambia el color y lo dice un lector de pantalla.' },
        { name: 'aria-label', type: 'texto', defaultVal: 'el del idioma', description: 'El nombre del grupo. Cada casilla añade su número.' },
        { name: 'aria-disabled', type: '"true"', description: 'Apaga todas las casillas.' },
      ],
      jsApi: [
        {
          name: 'enhanceOtpInput(el, options?)',
          type: 'OtpInputHandle',
          description: 'Opciones: `length`, `type`, `mask`, `value`, `name`, `required`, `onInput`, `onChange` y `onComplete`. Devuelve cómo quitarlo, con `getValue()`, `setValue(value)` y `focus()`.',
        },
      ],
      events: [
        { name: 'input', type: 'CustomEvent<OtpInputDetail>', description: 'Se ha escrito o borrado algo: `{ value, complete }`.' },
        { name: 'change', type: 'CustomEvent<OtpInputDetail>', description: 'El código está completo, o se ha dejado con otro valor.' },
        { name: 'complete', type: 'CustomEvent<OtpInputDetail>', description: 'Todas las casillas están llenas.' },
      ],
      notes: [
        'Cambiar el valor desde el código no lanza ningún evento.',
        'El móvil propone el código que acaba de llegar porque la primera casilla lleva `autocomplete="one-time-code"`.',
        'Si importas el CSS por componentes: field.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un código',
        caption: 'Seis casillas: tres llenas, la activa y dos por llenar.',
        markup: `
          <svg viewBox="0 -10 680 180" role="img" aria-label="Partes del código: casilla llena, casilla activa, casilla vacía y separación">
            ${[0, 1, 2, 3, 4, 5]
              .map((i) => {
                const x = 176 + i * 56;
                const line = i === 3 ? 'primary" stroke-width="2' : i < 3 ? 'outline" stroke-width="1' : 'outline-variant" stroke-width="1';
                return `<rect x="${x}" y="48" width="48" height="56" rx="16" fill="none" stroke="var(--mn-color-${line.replace('"', ')"')}"/>${i < 3 ? `<text x="${x + 24}" y="85" text-anchor="middle" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-brand)" font-size="24">${'284'[i]}</text>` : ''}`;
              })
              .join('')}
            <line x1="368" y1="64" x2="368" y2="88" stroke="var(--mn-color-primary)" stroke-width="2"/>
            ${leader(138, 76, 176, 76)}${svgCallout(126, 76, 1)}
            ${leader(368, 104, 368, 130)}${svgCallout(368, 142, 2)}
            ${leader(504, 76, 542, 76)}${svgCallout(554, 76, 3)}
            ${leader(284, 48, 284, 30)}${svgCallout(284, 18, 4)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Casilla llena', detail: '· con el borde más oscuro' },
          { num: 2, label: 'Casilla con el foco', detail: '· borde de 2px, del color principal' },
          { num: 3, label: 'Casilla vacía', detail: '· con el borde más claro' },
          { num: 4, label: 'Separación', detail: '· 8px' },
        ],
      },
      measurements: [
        { property: 'Ancho de una casilla', tokenOrAttr: '.mn-otp-input-cell', value: '48px', note: 'Si no caben, baja hasta 36px antes de pasar a otra línea' },
        { property: 'Alto de una casilla', tokenOrAttr: '--mn-density', value: '56px', note: '52px con densidad -1 y 48px con densidad -2' },
        { property: 'Entre una casilla y otra', tokenOrAttr: '.mn-otp-input', value: '8px' },
      ],
      tokens: [
        { property: 'Tamaño de la letra', tokenOrAttr: '--mn-type-headline-small-size', value: '24px' },
        { property: 'Esquinas', tokenOrAttr: '--mn-field-radius', value: '16px' },
        { property: 'Borde de una vacía', tokenOrAttr: '--mn-color-outline-variant', value: 'color' },
        { property: 'Borde de una llena', tokenOrAttr: '--mn-color-outline', value: 'color' },
        { property: 'Cifras', tokenOrAttr: '--mn-color-on-surface', value: 'color' },
      ],
      states: [
        { property: 'Con el foco', tokenOrAttr: '--mn-color-primary', value: '2px', note: 'El borde' },
        { property: 'Con un error', tokenOrAttr: '--mn-color-error', value: '1px', note: 'El borde de todas' },
        { property: 'Apagado', tokenOrAttr: 'aria-disabled="true"', value: '38%', note: 'De opacidad' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'Con el foco, el de selección del sistema. Con un error, el borde va a rayas' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Una cifra o una letra', action: 'La escribe y pasa a la casilla siguiente. Si ya había otra, ocupa su lugar.' },
        { keys: 'Retroceso', action: 'Borra la casilla. Si está vacía, borra la anterior.' },
        { keys: '← / →', action: 'Pasa de una casilla a otra.' },
        { keys: 'Inicio / Fin', action: 'Va a la primera o a la última.' },
        { keys: 'Ctrl + V', action: 'Reparte el código pegado entre las casillas.' },
      ],
      focus: ['El foco avanza al escribir y, al terminar, se queda en la última casilla.', 'La casilla con el foco lleva un borde más grueso.'],
      aria: [
        { part: 'Grupo', role: 'group', attributes: 'aria-label' },
        { part: 'Casilla', role: 'textbox', attributes: 'aria-label, aria-invalid', state: '“Código, 1 de 6”' },
      ],
      touchAndContrast: [
        'Cada casilla mide 48 píxeles de ancho y 56 de alto.',
        'Con colores forzados, un error se nota por el borde discontinuo.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, el borde cambia de color casi al momento. No se mueve nada.',
      verified: [
        'Escribir, borrar, pegar y enviar, en Chrome, Firefox y Safari (scripts/browser-checks/controls.ts y forms.ts).',
        'Sin fallos de axe en claro, oscuro y colores del sistema (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Da tiempo de sobra: leer el código y escribirlo puede llevar varios minutos.',
        'Deja pegarlo siempre, también si es un PIN.',
      ],
    },
    knownIssues: ['El móvil solo propone el código si el mensaje lo lleva como lo espera el sistema.'],
    captureSpecimen: 'otp-input',
    workbenchStory: 'otp-input',
    mount: (container, tab) => {
      if (tab !== 'resumen') return;
      const { one, on, disposers } = listeners(container);

      const hero = one<HTMLElement & { value: string }>('#cmp-otp-hero');
      const go = one<HTMLButtonElement>('#cmp-otp-hero-go');
      on(hero, 'input', (event) => {
        if (go) go.disabled = !(event as CustomEvent<OtpInputDetail>).detail.complete;
      });
      const restart = () => {
        if (hero) hero.value = '';
        if (go) go.disabled = true;
      };
      on(go, 'click', () => {
        restart();
        showSnackbar(say('Hola de nuevo', 'Welcome back'), { durationMs: 1800 });
      });
      on(one('#cmp-otp-hero-again'), 'click', () => {
        restart();
        showSnackbar(say('Te hemos enviado otro código', 'We sent you another code'), { durationMs: 1800 });
      });

      const use = one('#cmp-otp-use');
      const out = one('#cmp-otp-use-out');
      on(use, 'input', (event) => {
        if (!use || !out) return;
        const { value, complete } = (event as CustomEvent<OtpInputDetail>).detail;
        const left = 6 - value.length;
        const right = value === '123456';
        use.toggleAttribute('data-mn-error', complete && !right);
        out.style.color = complete && !right ? 'var(--mn-color-error)' : '';
        out.textContent = !complete
          ? say(left === 1 ? 'Falta 1 cifra' : `Faltan ${left} cifras`, left === 1 ? '1 digit to go' : `${left} digits to go`)
          : right
            ? say('Correcto', 'Correct')
            : say('El código no es correcto', 'The code is not right');
      });
      return () => disposers.forEach((stop) => stop());
    },
  },

  {
    slug: 'command-palette',
    title: 'Paleta de comandos',
    category: 'Acciones',
    icon: ICONS.terminal,
    summary: 'Una ventana con un buscador para hacer cualquier cosa sin salir del teclado.',
    keywords: ['command', 'palette', 'comandos', 'ctrl+k', 'cmd+k', 'atajo', 'teclado', 'buscador', 'launcher', 'mn-command-palette', 'enhanceCommandPalette', 'openCommandPalette'],
    elements: ['mn-command-palette'],
    cssModule: 'overlays.min.css',
    cardPreview: `<div style="inline-size: 320px; zoom: 0.68; pointer-events: none">${palette('', [['Crear', [{ label: 'Nota nueva', keys: 'Ctrl+N', active: true }, { label: 'Lista nueva', keys: 'Ctrl+L' }]]])}</div>`,
    heroPreview: appCard(
      `<div class="mn-row mn-justify-between" style="align-items: center; flex-wrap: nowrap">${cardHead('Ideas para el jardín')}${button(`${icon(ICONS.search, 20)}<span>Buscar</span>`, 'tonal', 'data-cmd-open')}</div>
      <p class="mn-body-medium mn-m-0">Romero junto a la puerta, tomates en la zona de sol y un banco bajo el limonero.</p>
      <p class="mn-body-medium mn-text-muted mn-m-0">Riego: martes y viernes, a primera hora.</p>`,
      { width: 380, padding: '22px 24px', gap: 12 },
    ),
    overview: {
      introLead: 'Junta en un buscador todo lo que se puede hacer: crear, abrir o cambiar algo. Se abre con Ctrl + K, o con ⌘ + K en un Mac.',
      introFigure: {
        preview: `<div style="inline-size: min(420px, 100%); margin-inline: auto">${palette('no', [['Crear', [{ label: 'Nota nueva', keys: 'Ctrl+N', active: true }]], ['Esta nota', [{ label: 'Compartir esta nota' }, { label: 'Archivar esta nota' }]]])}</div>`,
        caption: 'Con dos letras ya quedan solo los comandos que las llevan.',
      },
      highlights: [
        'Se abre con el teclado desde cualquier sitio de la página.',
        'Encuentra los comandos con o sin tildes, y también por palabras parecidas.',
        'Los comandos se pueden agrupar y llevar una descripción y su atajo.',
        'Al elegir uno, la ventana se cierra y el foco vuelve a su sitio.',
      ],
      examples: [
        {
          id: 'cmd-uso',
          title: 'En uso',
          description: 'Ábrela, escribe «nota» y elige con las flechas y Enter.',
          preview: `<div class="mn-stack" style="align-items: center; gap: 14px">${button(`${icon(ICONS.search, 20)}<span>Abrir la paleta</span>`, 'filled', 'data-cmd-open')}<span class="mn-body-medium mn-text-muted" id="cmp-cmd-out" role="status">Aún no has elegido nada</span></div>`,
          lang: 'JS',
          code: `const palette = document.querySelector('mn-command-palette');

palette.items = [
  { id: 'new', label: 'Nota nueva', group: 'Crear', shortcut: 'Ctrl+N' },
  { id: 'share', label: 'Compartir esta nota', group: 'Esta nota', keywords: ['enviar'] },
];

palette.addEventListener('select', (event) => {
  runCommand(event.detail.id);
});`,
        },
        {
          id: 'cmd-partes',
          title: 'Contenido',
          description: 'Cada comando dice qué hace; lo demás es opcional.',
          preview: `<div style="inline-size: min(520px, 100%); margin-inline: auto">${palette(
            '',
            [
              ['Crear', [{ label: 'Nota nueva', keys: 'Ctrl+N', active: true, marker: 2 }, { label: 'Lista nueva', keys: 'Ctrl+L' }], 1],
              ['Abrir', [{ label: 'Ideas para el jardín', note: 'Hace 2 días', marker: 3 }, { label: 'Viaje a Granada', note: 'La semana pasada' }]],
            ],
          )}</div>`,
          legend: [
            { num: 1, label: 'Grupo', detail: '· junta los comandos parecidos' },
            { num: 2, label: 'Atajo', detail: '· enseña el camino rápido' },
            { num: 3, label: 'Descripción', detail: '· ayuda a distinguirlos' },
          ],
          lang: 'JS',
          code: `palette.items = [
  {
    id: 'garden',
    label: 'Ideas para el jardín',
    group: 'Abrir',
    description: 'Hace 2 días',
    keywords: ['plantas'],
  },
];`,
        },
        {
          id: 'cmd-busqueda',
          title: 'Búsqueda',
          description: 'La primera coincidencia queda marcada, lista para Enter.',
          preview: markedRow(
            [
              filling(1, palette('jardin', [['Abrir', [{ label: 'Ideas para el jardín', note: 'Hace 2 días', active: true }]]]), 280),
              filling(2, palette('xyz', [], { empty: 'Nada coincide' }), 280),
            ],
            '24px',
            'start',
            { cols: 2 },
          ),
          legend: [
            { num: 1, label: 'Con resultados', detail: '· las tildes no importan' },
            { num: 2, label: 'Sin resultados', detail: '· lo dice, y se puede seguir escribiendo' },
          ],
          code: `<mn-command-palette placeholder="Busca o crea" empty-text="Nada coincide"></mn-command-palette>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Empieza por el verbo',
          caption: '«Compartir esta nota» dice qué va a pasar.',
          preview: still(`<div style="inline-size: min(328px, 100%)">${palette('', [['Esta nota', [{ label: 'Compartir esta nota', active: true }, { label: 'Archivar esta nota' }]]])}</div>`),
        },
        {
          kind: 'dont',
          title: 'Nombres sueltos',
          caption: '¿«Correo» lo abre, lo envía o lo configura?',
          preview: still(`<div style="inline-size: min(328px, 100%)">${palette('', [['Varios', [{ label: 'Correo', active: true }, { label: 'Nota' }]]])}</div>`),
        },
        {
          kind: 'do',
          title: 'Un botón que también la abra',
          caption: 'Así la encuentra quien no conoce el atajo o usa el móvil.',
          preview: scene('Notas', `${mediaRow('botanicalStudio', 'Ideas para el jardín', 'Hace 2 días')}<div>${button(`${icon(ICONS.search, 20)}<span>Buscar</span>`, 'tonal')}</div>`, 200),
        },
        {
          kind: 'caution',
          title: 'El único camino',
          caption: 'Lo que se usa a diario necesita además su sitio en la pantalla.',
          preview: scene('Notas', mediaRow('botanicalStudio', 'Ideas para el jardín', 'Hace 2 días'), 200),
        },
      ],
    },
    develop: {
      intro: 'Los comandos se escriben en HTML o se pasan en una lista. Con una paleta por página basta.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<button class="mn-button" id="open">Comandos</button>

<mn-command-palette id="commands">
  <div role="option" data-mn-value="new" data-mn-group="Crear">Nota nueva</div>
  <div role="option" data-mn-value="share" data-mn-keywords="enviar">Compartir esta nota</div>
</mn-command-palette>

<script type="module">
  const palette = document.querySelector('#commands');

  document.querySelector('#open').addEventListener('click', () => palette.show());
  palette.addEventListener('select', (event) => runCommand(event.detail.id));
</script>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<button class="mn-button" commandfor="commands" command="show-modal">Comandos</button>

<dialog class="mn-command-palette" id="commands">
  <div role="option" data-mn-value="new" data-mn-group="Crear">Nota nueva</div>
  <div role="option" data-mn-value="share" data-mn-keywords="enviar">Compartir esta nota</div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();

  const palette = document.querySelector('#commands');
  palette.addEventListener('select', (event) => runCommand(event.detail.id));
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceCommandPalette } from '@moni-labs/ui';

const palette = enhanceCommandPalette(element, {
  items: [{ id: 'new', label: 'Nota nueva', group: 'Crear' }],
  onSelect: ({ id }) => runCommand(id),
});

palette.open();`,
        },
      ],
      examples: [
        {
          title: 'Preguntar y seguir',
          description: 'Se abre una sola vez, espera la respuesta y desaparece.',
          lang: 'TS',
          code: `import { openCommandPalette } from '@moni-labs/ui';

const folder = await openCommandPalette({
  placeholder: 'Mover la nota a…',
  items: folders.map(({ id, name }) => ({ id, label: name })),
});

if (folder) moveNote(folder.id);`,
        },
        {
          title: 'En React',
          description: 'Se abre con el teclado o con un botón de la página.',
          lang: 'TSX',
          code: `import { useState } from 'react';
import { Button, CommandPalette } from '@moni-labs/ui-react';

const COMMANDS = [{ id: 'new', label: 'Nota nueva', group: 'Crear' }];

export function Commands() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Comandos</Button>
      <CommandPalette
        items={COMMANDS}
        open={isOpen}
        onOpenChange={(event) => setIsOpen(event.detail.open)}
        onSelect={(event) => runCommand(event.detail.id)}
      />
    </>
  );
}`,
        },
        {
          title: 'En Vue',
          description: 'v-model dice si está abierta.',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { ref } from 'vue';
import { Button, CommandPalette } from '@moni-labs/ui-vue';

const isOpen = ref(false);
const commands = [{ id: 'new', label: 'Nota nueva', group: 'Crear' }];
</script>

<template>
  <Button @click="isOpen = true">Comandos</Button>
  <CommandPalette
    v-model="isOpen"
    :items="commands"
    @select="runCommand($event.detail.id)"
  />
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-command-palette', type: 'clase', description: 'La paleta. En un `<dialog>`, la abre cualquier botón con `command="show-modal"`.' },
        { name: 'data-mn-shortcut', type: 'texto', defaultVal: '"k"', description: 'En `.mn-command-palette`. La tecla que la abre junto con Ctrl o ⌘. Con `"false"`, ninguna.' },
        { name: 'data-mn-placeholder', type: 'texto', defaultVal: 'el del idioma', description: 'En `.mn-command-palette`. Lo que pone el buscador vacío.' },
        { name: 'data-mn-empty-text', type: 'texto', defaultVal: 'el del idioma', description: 'En `.mn-command-palette`. Lo que dice cuando nada coincide.' },
        { name: 'role="option"', type: 'atributo', description: 'Un comando. Con `aria-disabled="true"` se ve, pero no se puede elegir.' },
        { name: 'data-mn-value', type: 'texto', defaultVal: 'su texto', description: 'En un comando. El `id` que llega al elegirlo.' },
        { name: 'data-mn-group', type: 'texto', description: 'En un comando. El título bajo el que sale, junto a los demás de su grupo.' },
        { name: 'data-mn-keywords', type: 'texto', description: 'En un comando. Otras palabras con las que se encuentra.' },
        { name: '.mn-command-item-label', type: 'clase', description: 'El nombre, en un comando que lleva algo más.' },
        { name: '.mn-command-item-desc', type: 'clase', description: 'La descripción de un comando.' },
        { name: '.mn-command-shortcut', type: 'clase', description: 'Las teclas de un comando, para quien quiera aprenderlas.' },
      ],
      jsApi: [
        { name: 'enhanceCommandPalette(el, options?)', type: 'CommandPaletteHandle', description: 'Opciones: `items`, `shortcut`, `placeholder`, `emptyText`, `onSelect` y `onOpenChange`. Devuelve cómo quitarlo, con `open()`, `close()`, `isOpen()`, `setQuery(text)` y `setItems(items)`.' },
        { name: 'openCommandPalette(options)', type: 'Promise<CommandItem | null>', description: 'La abre una vez. Opciones: `items`, `placeholder` y `emptyText`. Da `null` si se cierra sin elegir.' },
        { name: 'CommandItem', type: 'type', description: 'Un comando: `id` y `label`; y, si hacen falta, `group`, `description`, `shortcut`, `keywords` y `disabled`.' },
      ],
      events: [
        { name: 'select', type: 'CustomEvent<CommandPaletteDetail>', description: 'Al elegir un comando. `{ id, label, group, item }`; `item` es el de la lista, si se pasó una.' },
        { name: 'openchange', type: 'CustomEvent<OpenDetail>', description: 'Al abrirse y al cerrarse. `{ open }`. No sube por la página.' },
      ],
      notes: [
        'Busca en el nombre, la descripción, el grupo y las palabras de `keywords`, en cualquier orden y con o sin tildes.',
        'El `shortcut` de un comando solo se enseña: esas teclas las escucha tu página.',
        'Si tu página ya usa Ctrl + K y llama a `preventDefault()`, la paleta no se abre.',
        'Si importas el CSS por componentes: overlays.min.css.',
      ],
    },

    specs: {
      anatomy: {
        title: 'Anatomía de una paleta de comandos',
        caption: 'El buscador, los grupos y el comando que se elegirá con Enter.',
        markup: `
          <svg viewBox="0 4 680 268" role="img" aria-label="Partes de la paleta: buscador, grupo, comando marcado y atajo">
            <rect x="160" y="20" width="360" height="236" rx="28" fill="var(--mn-color-surface-container-high)" stroke="var(--mn-color-outline-variant)"/>
            <circle cx="186" cy="50" r="6.5" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="2"/><line x1="191" y1="55" x2="196" y2="60" stroke="var(--mn-color-on-surface-variant)" stroke-width="2" stroke-linecap="round"/>
            ${words(214, 57, 'nota', 16)}
            <line x1="160" y1="84" x2="520" y2="84" stroke="var(--mn-color-outline-variant)"/>
            ${words(180, 112, 'Crear', 12, 'on-surface-variant', 600)}
            <rect x="168" y="122" width="344" height="44" rx="12" fill="var(--mn-color-secondary-container)"/>
            ${words(180, 149, 'Nota nueva', 15, 'on-secondary-container')}
            <rect x="452" y="134" width="50" height="20" rx="4" fill="var(--mn-color-surface-container-highest)"/>
            ${words(180, 194, 'Esta nota', 12, 'on-surface-variant', 600)}${words(180, 230, 'Compartir esta nota', 15)}
            ${leader(122, 52, 160, 52)}${svgCallout(110, 52, 1)}
            ${leader(122, 108, 172, 108)}${svgCallout(110, 108, 2)}
            ${leader(122, 144, 168, 144)}${svgCallout(110, 144, 3)}
            ${leader(502, 144, 558, 144)}${svgCallout(570, 144, 4)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Buscador', detail: '· siempre a la vista' },
          { num: 2, label: 'Grupo', detail: '· desaparece si no le queda ningún comando' },
          { num: 3, label: 'Comando marcado', detail: '· el que se elige con Enter' },
          { num: 4, label: 'Atajo', detail: '· solo informa' },
        ],
      },
      measurements: [
        { property: 'Ancho', tokenOrAttr: '.mn-command-palette-dialog', value: '560px', note: 'En el móvil deja 16px a cada lado' },
        { property: 'Alto máximo', tokenOrAttr: '.mn-command-palette-dialog', value: '520px', note: 'O el 72% de la pantalla, si es menos' },
        { property: 'Buscador', tokenOrAttr: '.mn-command-input', value: '64px', note: 'Con un icono de 24px' },
        { property: 'Comando', tokenOrAttr: '.mn-command-item', value: '44px', note: 'Crece si el texto ocupa más líneas' },
        { property: 'Entre grupos', tokenOrAttr: '.mn-command-list', value: '8px' },
      ],
      tokens: [
        { property: 'Fondo', tokenOrAttr: '--mn-color-surface-container-high', value: 'color' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-xl', value: '28px' },
        { property: 'Comando marcado', tokenOrAttr: '--mn-color-secondary-container', value: 'color' },
        { property: 'Texto del marcado', tokenOrAttr: '--mn-color-on-secondary-container', value: 'color' },
        { property: 'Esquinas del comando', tokenOrAttr: '--mn-shape-md', value: '12px' },
        { property: 'Fondo del atajo', tokenOrAttr: '--mn-color-surface-container-highest', value: 'color' },
      ],
      states: [
        { property: 'Marcado', tokenOrAttr: '[data-mn-active]', value: 'color de fondo', note: 'Lo mueven las flechas y el ratón' },
        { property: 'Desactivado', tokenOrAttr: '[aria-disabled="true"]', value: '38%', note: 'Las flechas se lo saltan' },
        { property: 'Al abrirse', tokenOrAttr: 'openchange', value: 'crece y aparece', note: 'Con el buscador vacío y el primer comando marcado' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'También alrededor del comando marcado' },
      ],
    },

    accessibility: {
      keyboard: [
        { keys: 'Ctrl + K / ⌘ + K', action: 'Abre la paleta, y también la cierra.' },
        { keys: '↑ / ↓', action: 'Marca el comando anterior o el siguiente. Del último pasa al primero.' },
        { keys: 'Inicio / Fin', action: 'Marca el primero o el último.' },
        { keys: 'Enter', action: 'Elige el marcado y cierra.' },
        { keys: 'Escape', action: 'Cierra sin elegir.' },
      ],
      focus: ['El foco se queda en el buscador mientras está abierta.', 'Al cerrarse, vuelve a donde estaba.'],
      aria: [
        { part: 'Ventana', role: 'dialog', attributes: 'aria-label' },
        { part: 'Buscador', role: 'combobox', attributes: 'aria-label, aria-controls, aria-activedescendant' },
        { part: 'Lista', role: 'listbox', attributes: 'aria-label' },
        { part: 'Grupo', role: 'group', attributes: 'aria-label' },
        { part: 'Comando', role: 'option', attributes: 'aria-selected, aria-disabled' },
      ],
      touchAndContrast: ['Los comandos miden 44px de alto como mínimo.', 'En alto contraste, la ventana y el comando marcado tienen borde.'],
      reducedMotion: 'Con prefers-reduced-motion, aparece sin crecer.',
      verified: [
        'Teclado, búsqueda y foco en Chromium, Firefox y WebKit (scripts/browser-checks/controls.ts).',
        'Nombres, roles y contraste, abierta, en claro, en oscuro y en alto contraste (scripts/qa-a11y.ts).',
      ],
      considerations: [
        'Al escribir, un lector de pantalla oye cuántos comandos quedan.',
        'Comprueba que el atajo no quita otro que tus usuarios necesiten.',
      ],
    },
    knownIssues: ['Si el foco no está en la página, Ctrl + K es del navegador y lleva a la barra de direcciones.'],

    captureSpecimen: 'command-palette',
    workbenchStory: 'command-palette',
    mount: (container, tab) => {
      if (tab !== 'resumen') return;
      const { one, all, on, disposers } = listeners(container);
      const host = document.createElement('div');
      host.className = 'mn-command-palette';
      container.append(host);
      // Ctrl + K already opens the search of the docs
      const handle = enhanceCommandPalette(host, {
        shortcut: false,
        items: COMMANDS(),
        onSelect: ({ label }) => {
          const out = one('#cmp-cmd-out');
          if (out) out.textContent = say(`Has elegido «${label}»`, `You chose “${label}”`);
          showSnackbar(label, { durationMs: 1800 });
        },
      });
      all('[data-cmd-open]').forEach((opener) => on(opener, 'click', () => handle.open()));
      return () => {
        disposers.forEach((stop) => stop());
        handle();
        host.remove();
      };
    },
  },
];
