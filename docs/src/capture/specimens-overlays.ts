/** Overlays: dialog, morph modal, sheet, menu, snackbar and tooltip. */

import { ico, q, qa } from './helpers.ts';
import type { FamilyDef, Specimen } from './types.ts';

export const OVERLAY_FAMILIES: readonly FamilyDef[] = [
  { id: 'dialog', title: 'Dialog', category: 'Overlays', description: 'Superficie de diálogo modal con título, cuerpo y acciones.' },
  { id: 'morph-modal', title: 'Morph Modal', category: 'Overlays', description: 'Superficie final del Container Transform (FLIP + WAAPI).' },
  { id: 'sheet', title: 'Bottom Sheet', category: 'Overlays', description: 'Bottom sheet con handle, título, cuerpo y acciones.' },
  { id: 'menu', title: 'Menu', category: 'Overlays', description: 'Un elemento por espécimen: menú standard y vibrant.' },
  { id: 'snackbar', title: 'Snackbar', category: 'Overlays', description: 'Snackbar inferior con mensaje y acción.' },
  { id: 'tooltip', title: 'Tooltip', category: 'Overlays', description: 'Un elemento por espécimen: tooltip plano y rich tooltip.' },
  { id: 'command-palette', title: 'Command Palette', category: 'Overlays', description: 'Buscador con grupos, atajos y el comando marcado.' },
];

const MENU_ITEM_CLICK_SETUP = (root: HTMLElement) => {
  const menu = q(root, '[data-cap="el"]');
  menu.addEventListener('click', (e) => {
    const item = (e.target as Element).closest<HTMLElement>('.mn-menu-item');
    if (!item) return;
    qa(menu, '.mn-menu-item').forEach((m) => m.setAttribute('aria-checked', String(m === item)));
  });
};

const MENU_STYLE = 'display:flex;opacity:1;scale:1;position:relative;inline-size:250px';

export const OVERLAY_SPECIMENS: readonly Specimen[] = [
  {
    id: 'dialog',
    family: 'dialog',
    title: 'Dialog',
    category: 'Overlays',
    description: 'Superficie de diálogo modal M3: título, cuerpo y acciones text/filled.',
    html: `
      <div class="mn-dialog" open data-cap="el" style="inline-size:520px">
        <h2 class="mn-dialog-title">¿Descartar borrador?</h2>
        <p class="mn-dialog-body">Los cambios sin guardar en este componente se perderán de forma permanente.</p>
        <div class="mn-dialog-actions">
          <button type="button" class="mn-button" data-mn-variant="text" data-cap="dlg-cancel">Cancelar</button>
          <button type="button" class="mn-button" data-mn-variant="filled" data-cap="dlg-accept">Descartar</button>
        </div>
      </div>`,
    focus: [0.29, 0.42],
    deepFocusSelector: '[data-cap="dlg-accept"]',
    steps: [
      { at: 550, type: 'hover', target: '[data-cap="dlg-cancel"]' },
      { at: 1350, type: 'hover', target: '[data-cap="dlg-accept"]' },
      { at: 1900, type: 'click', target: '[data-cap="dlg-accept"]', hold: 220 },
    ],
  },

  {
    id: 'morph-modal',
    family: 'morph-modal',
    title: 'Container Transform',
    category: 'Overlays',
    description: 'Superficie final del Container Transform: diálogo expandido desde tarjeta/botón.',
    html: `
      <div class="mn-dialog" open data-cap="el" style="inline-size:520px">
        <h2 class="mn-dialog-title">Detalle de tarjeta</h2>
        <p class="mn-dialog-body">Contenedor expandido con FLIP + WAAPI desde el elemento de origen y retorno exacto al cerrar.</p>
        <div class="mn-dialog-actions">
          <button type="button" class="mn-button" data-mn-variant="text" data-cap="morph-cancel">Cancelar</button>
          <button type="button" class="mn-button" data-mn-variant="filled" data-cap="morph-confirm">Confirmar</button>
        </div>
      </div>`,
    focus: [0.29, 0.42],
    deepFocusSelector: '[data-cap="morph-confirm"]',
    steps: [
      { at: 550, type: 'hover', target: '[data-cap="morph-cancel"]' },
      { at: 1350, type: 'hover', target: '[data-cap="morph-confirm"]' },
      { at: 1900, type: 'click', target: '[data-cap="morph-confirm"]', hold: 220 },
    ],
  },

  {
    id: 'sheet',
    family: 'sheet',
    title: 'Bottom Sheet',
    category: 'Overlays',
    description: 'Bottom sheet anclado al borde inferior con handle, título, cuerpo y acciones.',
    html: `
      <div class="mn-sheet" open data-mn-edge="bottom" data-cap="el" role="dialog" aria-label="Compartir proyecto">
        <button type="button" class="mn-sheet-handle-button" aria-label="Cambiar la altura"></button>
        <h3 class="mn-title-large mn-emphasized" style="margin:0 0 8px">Compartir proyecto</h3>
        <p class="mn-body-medium" style="margin:0 0 18px;color:var(--mn-color-on-surface-variant)">Cualquier persona con el enlace puede ver la última versión publicada.</p>
        <div style="display:flex;justify-content:flex-end;gap:8px">
          <button type="button" class="mn-button" data-mn-variant="text" data-cap="sheet-cancel">Cancelar</button>
          <button type="button" class="mn-button" data-mn-variant="filled" data-cap="sheet-share">${ico('copy')}Copiar enlace</button>
        </div>
      </div>`,
    measure: '#cap-content [data-cap="el"]',
    focus: [0.33, 0.55],
    deepFocusSelector: '[data-cap="sheet-share"]',
    steps: [
      { at: 550, type: 'hover', target: '[data-cap="sheet-cancel"]' },
      { at: 1300, type: 'hover', target: '[data-cap="sheet-share"]' },
      { at: 1800, type: 'click', target: '[data-cap="sheet-share"]', hold: 200 },
    ],
  },

  {
    id: 'menu-standard',
    family: 'menu',
    title: 'Standard',
    category: 'Overlays',
    description: 'Menú standard sobre surface-container-low con ítems chequeables y divider.',
    html: `
      <div class="mn-menu" role="menu" data-cap="el" style="${MENU_STYLE}">
        <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="true" data-cap="menu-1">${ico('check')}Opción activa</button>
        <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false" data-cap="menu-2">${ico('sparkles')}Duplicar</button>
        <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false" data-cap="menu-3">${ico('palette')}Cambiar estilo</button>
        <hr class="mn-menu-divider" />
        <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false" data-cap="menu-4">${ico('close')}Archivar</button>
      </div>`,
    setup: MENU_ITEM_CLICK_SETUP,
    steps: [
      { at: 450, type: 'hover', target: '[data-cap="menu-2"]' },
      { at: 1050, type: 'click', target: '[data-cap="menu-2"]', hold: 140 },
      { at: 1900, type: 'click', target: '[data-cap="menu-4"]', hold: 140 },
    ],
  },

  {
    id: 'menu-vibrant',
    family: 'menu',
    title: 'Vibrant',
    category: 'Overlays',
    description: 'Menú vibrant sobre tertiary-container con ítem activo en tertiary.',
    html: `
      <div class="mn-menu" data-mn-variant="vibrant" role="menu" data-cap="el" style="${MENU_STYLE}">
        <div class="mn-menu-group" role="group">
          <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false" data-cap="menu-1">${ico('copy')}Mover a…</button>
          <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="true" data-cap="menu-2">${ico('sparkles')}Favoritos</button>
        </div>
        <div class="mn-menu-group" role="group">
          <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false" data-cap="menu-3">${ico('search')}Vista previa</button>
          <button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="false" data-cap="menu-4">${ico('close')}Eliminar</button>
        </div>
      </div>`,
    setup: MENU_ITEM_CLICK_SETUP,
    steps: [
      { at: 450, type: 'hover', target: '[data-cap="menu-1"]' },
      { at: 1050, type: 'click', target: '[data-cap="menu-1"]', hold: 140 },
      { at: 1900, type: 'click', target: '[data-cap="menu-4"]', hold: 140 },
    ],
  },

  {
    id: 'snackbar',
    family: 'snackbar',
    title: 'Snackbar',
    category: 'Overlays',
    description: 'Snackbar inferior (inverse-surface) con mensaje y acción.',
    html: `
      <div class="mn-snackbar" role="status" data-mn-open data-cap="el">
        <span>Elemento archivado correctamente</span>
        <button type="button" class="mn-snackbar-action" data-cap="snack-action">Deshacer</button>
      </div>`,
    measure: '#cap-content [data-cap="el"]',
    focus: [0.28, 0.5],
    deepFocusSelector: '[data-cap="snack-action"]',
    steps: [
      { at: 900, type: 'hover', target: '[data-cap="snack-action"]' },
      { at: 1500, type: 'click', target: '[data-cap="snack-action"]', hold: 200 },
    ],
  },

  {
    id: 'tooltip-plain',
    family: 'tooltip',
    title: 'Plain',
    category: 'Overlays',
    description: 'Tooltip plano de una línea sobre inverse-surface.',
    html: `<div class="mn-tooltip" data-mn-open data-cap="el" style="margin:0">Tooltip plano de una línea</div>`,
    steps: [],
  },

  {
    id: 'tooltip-rich',
    family: 'tooltip',
    title: 'Rich',
    category: 'Overlays',
    description: 'Rich tooltip con título, descripción y acción.',
    html: `
      <div class="mn-tooltip" data-mn-variant="rich" data-mn-open data-cap="el" style="margin:0">
        <strong class="mn-tooltip-title" style="display:block">Rich Tooltip</strong>
        <span>Consejo contextual con título, descripción breve y acción.</span>
        <div class="mn-tooltip-actions">
          <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="s" data-cap="tip-action">Entendido</button>
        </div>
      </div>`,
    focus: [0.3, 0.5],
    deepFocusSelector: '[data-cap="tip-action"]',
    steps: [
      { at: 1000, type: 'hover', target: '[data-cap="tip-action"]' },
      { at: 1550, type: 'click', target: '[data-cap="tip-action"]', hold: 200 },
    ],
  },

  {
    id: 'command-palette',
    family: 'command-palette',
    title: 'Command Palette',
    category: 'Overlays',
    description: 'Paleta de comandos abierta: buscador, dos grupos y el primer comando marcado.',
    html: `
      <div class="mn-command-palette-dialog" role="group" aria-label="Paleta de comandos" data-cap="el" style="display:flex;background:var(--mn-color-surface-container-high);color:var(--mn-color-on-surface);box-shadow:var(--mn-elevation-3)">
        <div class="mn-command-header">${ico('search', 24)}<input class="mn-command-input" aria-label="Comando" placeholder="Escribe un comando" /></div>
        <div class="mn-command-list" role="listbox" aria-label="Comandos">
          <div class="mn-command-group" role="group" aria-label="Crear">
            <div class="mn-command-group-label" aria-hidden="true">Crear</div>
            <div class="mn-command-item" role="option" aria-selected="true" data-mn-active><span class="mn-command-item-label">Nota nueva</span><kbd class="mn-command-shortcut">Ctrl+N</kbd></div>
            <div class="mn-command-item" role="option" aria-selected="false"><span class="mn-command-item-label">Lista nueva</span><kbd class="mn-command-shortcut">Ctrl+L</kbd></div>
          </div>
          <div class="mn-command-group" role="group" aria-label="Abrir">
            <div class="mn-command-group-label" aria-hidden="true">Abrir</div>
            <div class="mn-command-item" role="option" aria-selected="false"><span class="mn-command-item-label">Ideas para el jardín</span><span class="mn-command-item-desc">Hace 2 días</span></div>
          </div>
        </div>
      </div>`,
    setup(root) {
      const items = qa<HTMLElement>(root, '.mn-command-item');
      items.forEach((item) =>
        item.addEventListener('pointermove', () =>
          items.forEach((other) => {
            other.toggleAttribute('data-mn-active', other === item);
            other.setAttribute('aria-selected', String(other === item));
          }),
        ),
      );
    },
    steps: [
      { at: 600, type: 'hover', target: '.mn-command-item:nth-of-type(3)' },
      { at: 1500, type: 'hover', target: '.mn-command-item:nth-of-type(2)' },
    ],
  },
];
