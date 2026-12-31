/** Data table, select, verification code, and command palette, as web components. */

import type { CommandItem, CommandPaletteDetail, DataTableDetail, OtpInputDetail, SelectDetail } from '@moni-labs/ui';
import type { MoniCommandPaletteElement, MoniDataTableElement, MoniOtpInputElement, MoniSelectElement } from '@moni-labs/ui-elements';
import { ICONS, icon } from '../icons.ts';
import { cell, section, type ComponentStory, type WorkbenchContext } from './types.ts';

const SHIPPING = [
  { value: 'std', label: 'Normal · 3 días' },
  { value: 'fast', label: 'Rápido · mañana' },
  { value: 'shop', label: 'Recoger en tienda' },
  { value: 'locker', label: 'Taquilla', disabled: true },
];

const CLIENTS = [
  ['Elena Gil', 'Granada', 312],
  ['Tomás Vega', 'Bilbao', 86.5],
  ['Nora Díaz', 'Granada', 1240],
  ['Leo Martín', 'Sevilla', 74.5],
  ['Iris Soto', 'Valencia', 418],
  ['Hugo Rey', 'Granada', 95],
  ['Alba Ruiz', 'Bilbao', 203.5],
] as const;

const COMMANDS: readonly CommandItem[] = [
  { id: 'note', label: 'Nota nueva', group: 'Crear', shortcut: 'Ctrl+N' },
  { id: 'list', label: 'Lista nueva', group: 'Crear', shortcut: 'Ctrl+L' },
  { id: 'garden', label: 'Ideas para el jardín', group: 'Abrir', description: 'Hace 2 días' },
  { id: 'share', label: 'Compartir esta nota', group: 'Esta nota', keywords: ['enviar'] },
  { id: 'lock', label: 'Bloquear esta nota', group: 'Esta nota', disabled: true },
];

/** Creates a component with its properties. */
function make<T extends HTMLElement>(tag: string, props: Partial<T>, qa: string): T {
  const el = document.createElement(tag) as T;
  Object.assign(el, props);
  el.setAttribute('data-qa', qa);
  return el;
}

const dataTable = (ctx: WorkbenchContext, props: Partial<MoniDataTableElement>, qa: string): MoniDataTableElement => {
  const table = make<MoniDataTableElement>(
    'mn-data-table',
    {
      ariaLabel: 'Clientes',
      columns: [
        { key: 'name', label: 'Cliente' },
        { key: 'city', label: 'Ciudad' },
        { key: 'spent', label: 'Compras', numeric: true },
      ],
      rows: CLIENTS.map(([name, city, spent]) => ({ id: name, name, city, spent })),
      ...props,
    },
    qa,
  );
  table.addEventListener('change', (e) => ctx.log(`${qa}: ${JSON.stringify((e as CustomEvent<DataTableDetail>).detail)}`));
  return table;
};

const select = (ctx: WorkbenchContext, props: Partial<MoniSelectElement>, qa: string): MoniSelectElement => {
  const el = make<MoniSelectElement>('mn-select', { label: 'Envío', options: SHIPPING, ...props }, qa);
  el.style.inlineSize = '260px';
  el.addEventListener('change', (e) => ctx.log(`${qa}: ${(e as CustomEvent<SelectDetail>).detail.value}`));
  return el;
};

const otp = (ctx: WorkbenchContext, props: Partial<MoniOtpInputElement>, qa: string): MoniOtpInputElement => {
  const el = make<MoniOtpInputElement>('mn-otp-input', { label: 'Código', ...props }, qa);
  el.addEventListener('complete', (e) => ctx.log(`${qa} complete: ${(e as CustomEvent<OtpInputDetail>).detail.value}`));
  return el;
};

const row = (...cells: readonly (readonly [label: string, el: HTMLElement])[]): HTMLElement => {
  const wrap = document.createElement('div');
  wrap.className = 'wb-row';
  wrap.style.gap = '28px';
  for (const [label, el] of cells) {
    const box = cell(label, '');
    box.querySelector('.wb-row')!.append(el);
    wrap.append(box);
  }
  return wrap;
};

export const WIDGET_STORIES: readonly ComponentStory[] = [
  {
    id: 'data-table',
    title: 'Data Table (orden, filtro y páginas)',
    category: 'Contención',
    description: '<mn-data-table>: orden, búsqueda sin tildes, selección, columnas y páginas.',
    knobs: [
      { type: 'boolean', key: 'searchable', label: 'Buscador', defaultValue: true },
      { type: 'boolean', key: 'selectable', label: 'Selección', defaultValue: true },
      { type: 'boolean', key: 'columnMenu', label: 'Lista de columnas', defaultValue: true },
      { type: 'boolean', key: 'loading', label: 'Cargando', defaultValue: false },
      { type: 'range', key: 'pageSize', label: 'Filas por página', min: 0, max: 7, defaultValue: 4 },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'data-table-interactive');
      s.append(
        dataTable(
          ctx,
          {
            searchable: Boolean(ctx.knobs.searchable ?? true),
            selectable: Boolean(ctx.knobs.selectable ?? true),
            columnMenu: Boolean(ctx.knobs.columnMenu ?? true),
            loading: Boolean(ctx.knobs.loading),
            pageSize: Number(ctx.knobs.pageSize ?? 4),
          },
          'data-table-int',
        ),
      );
      host.append(s);
    },
    renderMatrix(host, ctx) {
      const plain = section('Solo orden', '', 'data-table-plain');
      plain.append(dataTable(ctx, {}, 'data-table-plain'));
      const empty = section('Sin filas', '', 'data-table-empty');
      empty.append(dataTable(ctx, { rows: [], searchable: true }, 'data-table-empty'));
      const waiting = section('Primera carga', '', 'data-table-waiting');
      waiting.append(dataTable(ctx, { rows: [], loading: true, total: 0, pageSize: 3, pageSizes: '3 6' }, 'data-table-waiting'));
      host.append(plain, empty, waiting);
    },
  },
  {
    id: 'select',
    title: 'Select',
    category: 'Selección & Entradas',
    description: '<mn-select>: campo con lista propia, letras para saltar y formulario.',
    knobs: [
      { type: 'select', key: 'variant', label: 'Estilo', options: ['outlined', 'filled'], defaultValue: 'filled' },
      { type: 'select', key: 'value', label: 'Valor', options: ['', 'std', 'fast', 'shop'], defaultValue: 'std' },
      { type: 'text', key: 'label', label: 'Etiqueta', defaultValue: 'Envío' },
      { type: 'boolean', key: 'disabled', label: 'Disabled', defaultValue: false },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'select-interactive');
      s.append(
        select(
          ctx,
          {
            variant: ctx.knobs.variant === 'outlined' ? 'outlined' : 'filled',
            value: String(ctx.knobs.value ?? 'std'),
            label: String(ctx.knobs.label || 'Envío'),
            disabled: Boolean(ctx.knobs.disabled),
          },
          'select-int',
        ),
      );
      host.append(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Select', '', 'select-matrix');
      s.append(
        row(
          ['Outlined', select(ctx, { value: 'std' }, 'select-outlined')],
          ['Filled', select(ctx, { value: 'std', variant: 'filled' }, 'select-filled')],
          ['Sin elegir', select(ctx, {}, 'select-empty')],
          ['Con placeholder', select(ctx, { placeholder: 'Elige uno' }, 'select-placeholder')],
          ['Disabled', select(ctx, { value: 'fast', disabled: true }, 'select-disabled')],
        ),
      );
      host.append(s);
    },
  },
  {
    id: 'otp-input',
    title: 'Código de verificación',
    category: 'Selección & Entradas',
    description: '<mn-otp-input>: avance solo, pegado completo, letras o cifras y PIN oculto.',
    knobs: [
      { type: 'range', key: 'length', label: 'Casillas', min: 4, max: 8, defaultValue: 6 },
      { type: 'select', key: 'type', label: 'Tipo', options: ['numeric', 'alphanumeric'], defaultValue: 'numeric' },
      { type: 'boolean', key: 'mask', label: 'Oculto', defaultValue: false },
      { type: 'boolean', key: 'disabled', label: 'Disabled', defaultValue: false },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'otp-interactive');
      s.append(
        otp(
          ctx,
          {
            length: Number(ctx.knobs.length ?? 6),
            type: ctx.knobs.type === 'alphanumeric' ? 'alphanumeric' : 'numeric',
            mask: Boolean(ctx.knobs.mask),
            disabled: Boolean(ctx.knobs.disabled),
          },
          'otp-int',
        ),
      );
      host.append(s);
    },
    renderMatrix(host, ctx) {
      const s = section('Código', '', 'otp-matrix');
      const wrong = otp(ctx, { length: 4, value: '2846' }, 'otp-error');
      wrong.setAttribute('data-mn-error', '');
      s.append(
        row(
          ['A medias', otp(ctx, { value: '284' }, 'otp-half')],
          ['Letras y cifras', otp(ctx, { length: 5, type: 'alphanumeric', value: 'K7R2M' }, 'otp-alpha')],
          ['Oculto', otp(ctx, { length: 4, mask: true, value: '2846' }, 'otp-mask')],
          ['Error', wrong],
          ['Disabled', otp(ctx, { length: 4, value: '2846', disabled: true }, 'otp-disabled')],
        ),
      );
      host.append(s);
    },
  },
  {
    id: 'command-palette',
    title: 'Command Palette',
    category: 'Overlays',
    description: '<mn-command-palette>: buscador con grupos, atajos y teclado. Se abre también con Ctrl/⌘ + J.',
    knobs: [
      { type: 'text', key: 'placeholder', label: 'Texto del buscador', defaultValue: 'Escribe un comando' },
      { type: 'text', key: 'empty', label: 'Sin resultados', defaultValue: 'Nada coincide' },
    ],
    renderInteractive(host, ctx) {
      const s = section('Interactive', '', 'command-interactive');
      const palette = make<MoniCommandPaletteElement>(
        'mn-command-palette',
        { items: COMMANDS, shortcut: 'j', placeholder: String(ctx.knobs.placeholder ?? ''), emptyText: String(ctx.knobs.empty ?? '') },
        'command-int',
      );
      palette.addEventListener('select', (e) => ctx.log(`command: ${(e as CustomEvent<CommandPaletteDetail>).detail.id}`));
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'mn-button';
      open.setAttribute('data-mn-variant', 'filled');
      open.setAttribute('data-qa', 'command-open');
      open.innerHTML = `${icon(ICONS.search, 20)}<span>Abrir la paleta</span>`;
      open.addEventListener('click', () => palette.show());
      s.append(open, palette);
      host.append(s);
    },
    renderMatrix(host) {
      const s = section('Contenido', '', 'command-matrix');
      const items = COMMANDS.slice(0, 3)
        .map(
          (item, i) =>
            `<div class="mn-command-item"${i ? '' : ' data-mn-active'}><span class="mn-command-item-label">${item.label}</span>${item.description ? `<span class="mn-command-item-desc">${item.description}</span>` : ''}${item.shortcut ? `<kbd class="mn-command-shortcut">${item.shortcut}</kbd>` : ''}</div>`,
        )
        .join('');
      const shell = (list: string) =>
        `<div class="mn-command-palette-dialog" inert style="display:flex;background:var(--mn-color-surface-container-high);color:var(--mn-color-on-surface);box-shadow:var(--mn-elevation-3)"><div class="mn-command-header">${icon(ICONS.search, 24)}<input class="mn-command-input" aria-label="Comando" placeholder="Escribe un comando" /></div>${list}</div>`;
      s.append(
        cell('Con resultados', shell(`<div class="mn-command-list"><div class="mn-command-group"><div class="mn-command-group-label">Crear</div>${items}</div></div>`)),
        cell('Sin resultados', shell('<div class="mn-command-empty">Nada coincide</div>')),
      );
      host.append(s);
    },
  },
];
