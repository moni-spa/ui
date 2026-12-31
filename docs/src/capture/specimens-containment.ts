/** Containment: card, badge, divider, list, accordion and data table. */

import { ico, q, qa } from './helpers.ts';
import type { CaptureStep, FamilyDef, Specimen } from './types.ts';

export const CONTAINMENT_FAMILIES: readonly FamilyDef[] = [
  { id: 'card', title: 'Card', category: 'Contención', description: 'Un elemento por espécimen: elevated, filled y outlined interactive.' },
  { id: 'badge', title: 'Badge', category: 'Contención', description: 'Un elemento por espécimen: dot, contador, grande y anclados a icon buttons.' },
  { id: 'divider', title: 'Divider', category: 'Contención', description: 'Un elemento por espécimen: horizontal, inset y vertical.' },
  { id: 'list', title: 'List & Segmented List', category: 'Contención', description: 'Un elemento por espécimen: lista estándar y segmented list.' },
  { id: 'accordion', title: 'Accordion', category: 'Contención', description: 'Un elemento por espécimen: acordeón abierto y cerrado.' },
  { id: 'table', title: 'Data Table', category: 'Contención', description: 'Tabla con cabecera y filas seleccionables (aria-selected).' },
];

const AWAY: [number, number] = [0.05, 0.07];

export const CONTAINMENT_SPECIMENS: readonly Specimen[] = [
  /* ------------------------------- Card ------------------------------- */
  {
    id: 'card-elevated',
    family: 'card',
    title: 'Elevated',
    category: 'Contención',
    description: 'Card elevated con elevación 1 y acción interna.',
    html: `
      <article class="mn-card" data-cap="el" style="inline-size:310px">
        <h3 class="mn-title-medium mn-emphasized" style="margin:0">Elevated</h3>
        <p class="mn-body-medium" style="margin:0;color:var(--mn-color-on-surface-variant)">Superficie container-low con elevación 1.</p>
        <div class="mn-row"><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" data-cap="cta">Abrir</button></div>
      </article>`,
    steps: [
      { at: 450, type: 'hover', target: '[data-cap="cta"]' },
      { at: 1100, type: 'click', target: '[data-cap="cta"]', hold: 170 },
      { at: 2200, type: 'move', to: AWAY },
    ],
  },
  {
    id: 'card-filled',
    family: 'card',
    title: 'Filled',
    category: 'Contención',
    description: 'Card filled sobre container-highest sin borde ni sombra.',
    html: `
      <article class="mn-card" data-mn-variant="filled" data-cap="el" style="inline-size:310px">
        <h3 class="mn-title-medium mn-emphasized" style="margin:0">Filled</h3>
        <p class="mn-body-medium" style="margin:0;color:var(--mn-color-on-surface-variant)">Container highest sin borde ni sombra.</p>
        <div class="mn-row"><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-cap="cta">Detalles</button></div>
      </article>`,
    steps: [
      { at: 450, type: 'hover', target: '[data-cap="cta"]' },
      { at: 1100, type: 'click', target: '[data-cap="cta"]', hold: 170 },
      { at: 2200, type: 'move', to: AWAY },
    ],
  },
  {
    id: 'card-outlined',
    family: 'card',
    title: 'Outlined interactive',
    category: 'Contención',
    description: 'Card outlined con borde outline-variant y elevación al hover.',
    html: `
      <article class="mn-card" data-mn-variant="outlined" data-mn-interactive tabindex="0" data-cap="el" style="inline-size:310px">
        <h3 class="mn-title-medium mn-emphasized" style="margin:0">Outlined</h3>
        <p class="mn-body-medium" style="margin:0;color:var(--mn-color-on-surface-variant)">Borde outline-variant + elevación en hover.</p>
        <div class="mn-row"><button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="s" data-cap="cta">Explorar</button></div>
      </article>`,
    steps: [
      { at: 450, type: 'hover', target: '[data-cap="el"]' },
      { at: 1150, type: 'click', target: '[data-cap="el"]', hold: 160 },
      { at: 2200, type: 'move', to: AWAY },
    ],
  },

  /* ------------------------------- Badge ------------------------------ */
  {
    id: 'badge-dot',
    family: 'badge',
    title: 'Dot',
    category: 'Contención',
    description: 'Badge pequeño tipo dot (6dp).',
    html: `<span class="mn-badge" data-mn-dot data-cap="el"></span>`,
    measure: '#cap-content [data-cap="el"]',
    maxFit: 20,
    steps: [],
  },
  {
    id: 'badge-count',
    family: 'badge',
    title: 'Count',
    category: 'Contención',
    description: 'Badge contador con un dígito.',
    html: `<span class="mn-badge" data-cap="el">4</span>`,
    measure: '#cap-content [data-cap="el"]',
    maxFit: 12,
    steps: [],
  },
  {
    id: 'badge-large',
    family: 'badge',
    title: 'Large (999+)',
    category: 'Contención',
    description: 'Badge grande de hasta 3 dígitos con signo.',
    html: `<span class="mn-badge" dir="ltr" data-cap="el">999+</span>`,
    measure: '#cap-content [data-cap="el"]',
    maxFit: 10,
    steps: [],
  },
  {
    id: 'badge-anchored-tonal',
    family: 'badge',
    title: 'Anchored · tonal + count',
    category: 'Contención',
    description: 'Badge contador anclado sobre icon button tonal.',
    html: `
      <span class="mn-badge-anchor" data-cap="el">
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" aria-label="Notificaciones" data-cap="host">${ico('sparkles')}</button>
        <span class="mn-badge" data-mn-position="top-end">12</span>
      </span>`,
    measure: '#cap-content [data-cap="el"], #cap-content [data-cap="el"] .mn-badge',
    maxFit: 4.5,
    steps: [
      { at: 450, type: 'hover', target: '[data-cap="host"]' },
      { at: 1050, type: 'click', target: '[data-cap="host"]', hold: 160 },
      { at: 2150, type: 'move', to: AWAY },
    ],
  },
  {
    id: 'badge-anchored-filled',
    family: 'badge',
    title: 'Anchored · filled + dot',
    category: 'Contención',
    description: 'Badge dot anclado sobre icon button filled.',
    html: `
      <span class="mn-badge-anchor" data-cap="el">
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="filled" aria-label="Mensajes" data-cap="host">${ico('search')}</button>
        <span class="mn-badge" data-mn-dot data-mn-position="top-end"></span>
      </span>`,
    measure: '#cap-content [data-cap="el"], #cap-content [data-cap="el"] .mn-badge',
    maxFit: 4.5,
    steps: [
      { at: 450, type: 'hover', target: '[data-cap="host"]' },
      { at: 1050, type: 'click', target: '[data-cap="host"]', hold: 160 },
      { at: 2150, type: 'move', to: AWAY },
    ],
  },
  {
    id: 'badge-anchored-outlined',
    family: 'badge',
    title: 'Anchored · outlined + count',
    category: 'Contención',
    description: 'Badge contador anclado sobre icon button outlined.',
    html: `
      <span class="mn-badge-anchor" data-cap="el">
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="outlined" aria-label="Temas" data-cap="host">${ico('palette')}</button>
        <span class="mn-badge" data-mn-position="top-end">3</span>
      </span>`,
    measure: '#cap-content [data-cap="el"], #cap-content [data-cap="el"] .mn-badge',
    maxFit: 4.5,
    steps: [
      { at: 450, type: 'hover', target: '[data-cap="host"]' },
      { at: 1050, type: 'click', target: '[data-cap="host"]', hold: 160 },
      { at: 2150, type: 'move', to: AWAY },
    ],
  },

  /* ------------------------------ Divider ----------------------------- */
  {
    id: 'divider-horizontal',
    family: 'divider',
    title: 'Horizontal',
    category: 'Contención',
    description: 'Divider horizontal full-bleed de 1dp.',
    html: `<hr class="mn-divider" data-cap="el" style="inline-size:640px" />`,
    steps: [],
  },
  {
    id: 'divider-inset',
    family: 'divider',
    title: 'Inset',
    category: 'Contención',
    description: 'Divider horizontal con margen inset de 16dp dentro de una superficie.',
    html: `
      <div data-cap="wrap" style="inline-size:640px;padding-block:24px;border-radius:16px;background:var(--mn-color-surface-container-low)">
        <hr class="mn-divider" data-mn-inset data-cap="el" />
      </div>`,
    steps: [],
  },
  {
    id: 'divider-vertical',
    family: 'divider',
    title: 'Vertical',
    category: 'Contención',
    description: 'Divider vertical de 1dp con orientación lógica.',
    html: `
      <div data-cap="wrap" style="display:flex;block-size:220px">
        <div class="mn-divider" data-mn-orientation="vertical" role="separator" aria-orientation="vertical" data-cap="el"></div>
      </div>`,
    steps: [],
  },

  /* -------------------------------- List ------------------------------ */
  {
    id: 'list-standard',
    family: 'list',
    title: 'Standard list',
    category: 'Contención',
    description: 'Lista estándar con íconos, supporting text, badge y dividers inset.',
    html: `
      <ul class="mn-list" style="inline-size:390px" data-cap="el">
        <li class="mn-list-item" data-cap="item-1">
          ${ico('home')}
          <div class="mn-list-item-body"><span class="mn-list-item-headline">Resumen general</span><span class="mn-list-item-supporting">Estado actualizado</span></div>
          <span class="mn-badge">3</span>
        </li>
        <li><hr class="mn-divider" data-mn-inset /></li>
        <li class="mn-list-item" data-cap="item-2">
          ${ico('palette')}
          <div class="mn-list-item-body"><span class="mn-list-item-headline">Apariencia</span><span class="mn-list-item-supporting">Color y tipografía</span></div>
        </li>
        <li><hr class="mn-divider" data-mn-inset /></li>
        <li class="mn-list-item" data-cap="item-3">
          ${ico('search')}
          <div class="mn-list-item-body"><span class="mn-list-item-headline">Búsqueda</span><span class="mn-list-item-supporting">Historial y sugerencias</span></div>
        </li>
      </ul>`,
    steps: [
      { at: 450, type: 'hover', target: '[data-cap="item-1"]' },
      { at: 1250, type: 'hover', target: '[data-cap="item-2"]' },
      { at: 2050, type: 'hover', target: '[data-cap="item-3"]' },
    ],
  },
  {
    id: 'list-segmented',
    family: 'list',
    title: 'Segmented list',
    category: 'Contención',
    description: 'Segmented list M3E con selección exclusiva y morph de forma.',
    html: `
      <ul class="mn-list" data-mn-variant="segmented" role="listbox" aria-label="Movimiento" style="inline-size:390px" data-cap="el">
        <li class="mn-list-item" role="option" tabindex="0" aria-selected="true" style="cursor:pointer" data-cap="seg-expressive">
          ${ico('sparkles')}
          <div class="mn-list-item-body"><span class="mn-list-item-headline">Expressive</span><span class="mn-list-item-supporting">Resortes con overshoot</span></div>
        </li>
        <li class="mn-list-item" role="option" tabindex="0" aria-selected="false" style="cursor:pointer" data-cap="seg-standard">
          ${ico('motion')}
          <div class="mn-list-item-body"><span class="mn-list-item-headline">Standard</span><span class="mn-list-item-supporting">Transiciones utilitarias</span></div>
        </li>
        <li class="mn-list-item" role="option" tabindex="0" aria-selected="false" style="cursor:pointer" data-cap="seg-reduced">
          ${ico('code')}
          <div class="mn-list-item-body"><span class="mn-list-item-headline">Reduced</span><span class="mn-list-item-supporting">Sin movimiento</span></div>
        </li>
      </ul>`,
    setup(root) {
      const seg = q(root, '[data-cap="el"]');
      seg.addEventListener('click', (e) => {
        const item = (e.target as Element).closest<HTMLElement>('.mn-list-item');
        if (!item) return;
        qa(seg, '.mn-list-item').forEach((li) => li.setAttribute('aria-selected', String(li === item)));
      });
    },
    steps: [
      { at: 420, type: 'hover', target: '[data-cap="seg-expressive"]' },
      { at: 950, type: 'click', target: '[data-cap="seg-standard"]', hold: 120 },
      { at: 1850, type: 'click', target: '[data-cap="seg-reduced"]', hold: 120 },
    ],
  },

  /* ----------------------------- Accordion ---------------------------- */
  {
    id: 'accordion-open',
    family: 'accordion',
    title: 'Open',
    category: 'Contención',
    description: 'Acordeón nativo abierto con summary, chevron rotado y cuerpo.',
    html: `
      <details class="mn-accordion" name="cap-acc" open data-cap="el" style="inline-size:640px">
        <summary data-cap="summary">¿Funciona sin JavaScript?</summary>
        <div class="mn-accordion-body">Sí: el atributo nativo <code>name</code> en <code>&lt;details&gt;</code> coordina la exclusividad y suaviza la apertura.</div>
      </details>`,
    focus: [0.3, 0.5],
    deepFocus: [0.22, 0.3],
    steps: [
      { at: 450, type: 'hover', target: '[data-cap="summary"]' },
      { at: 1100, type: 'click', target: '[data-cap="summary"]', hold: 100 },
      { at: 2100, type: 'click', target: '[data-cap="summary"]', hold: 100 },
    ],
  },
  {
    id: 'accordion-closed',
    family: 'accordion',
    title: 'Closed',
    category: 'Contención',
    description: 'Acordeón nativo cerrado con summary y chevron en reposo.',
    html: `
      <details class="mn-accordion" name="cap-acc" data-cap="el" style="inline-size:640px">
        <summary data-cap="summary">¿Soporta RTL y contraste alto?</summary>
        <div class="mn-accordion-body">Usa propiedades lógicas y reglas <code>forced-colors: active</code> en todos sus bordes.</div>
      </details>`,
    focus: [0.3, 0.5],
    deepFocus: [0.22, 0.5],
    steps: [
      { at: 450, type: 'hover', target: '[data-cap="summary"]' },
      { at: 1100, type: 'click', target: '[data-cap="summary"]', hold: 100 },
      { at: 2150, type: 'click', target: '[data-cap="summary"]', hold: 100 },
    ],
  },

  /* ----------------------------- Data Table --------------------------- */
  {
    id: 'table',
    family: 'table',
    title: 'Data Table',
    category: 'Contención',
    description: 'Tabla con cabecera, filas seleccionables (aria-selected) y densidad cómoda.',
    html: `
      <div class="mn-table-container" style="inline-size:980px" data-cap="el">
        <table class="mn-table">
          <thead>
            <tr><th>Componente</th><th>Capa</th><th>Tamaño</th><th>Estado</th></tr>
          </thead>
          <tbody>
            <tr aria-selected="true" tabindex="0" style="cursor:pointer" data-cap="row-1"><td>Button + Group + Split</td><td>CSS-First</td><td><span dir="ltr" style="white-space:nowrap">1.60 KB</span></td><td>Estable</td></tr>
            <tr tabindex="0" style="cursor:pointer" data-cap="row-2"><td>Slider v2</td><td>Advanced TS</td><td><span dir="ltr" style="white-space:nowrap">1.98 KB</span></td><td>Estable</td></tr>
            <tr tabindex="0" style="cursor:pointer" data-cap="row-3"><td>Date &amp; Time Pickers</td><td>Advanced TS</td><td><span dir="ltr" style="white-space:nowrap">4.41 KB</span></td><td>Estable</td></tr>
            <tr tabindex="0" style="cursor:pointer" data-cap="row-4"><td>Carousel + Swipe</td><td>Advanced TS</td><td><span dir="ltr" style="white-space:nowrap">3.97 KB</span></td><td>Estable</td></tr>
            <tr tabindex="0" style="cursor:pointer" data-cap="row-5"><td>Combobox ARIA 1.2</td><td>Advanced TS</td><td><span dir="ltr" style="white-space:nowrap">2.99 KB</span></td><td>Nuevo</td></tr>
          </tbody>
        </table>
      </div>`,
    focus: [0.28, 0.42],
    deepFocus: [0.16, 0.24],
    setup(root) {
      const tbody = q(root, 'tbody');
      tbody.addEventListener('click', (e) => {
        const tr = (e.target as Element).closest<HTMLTableRowElement>('tr');
        if (!tr) return;
        tr.setAttribute('aria-selected', String(tr.getAttribute('aria-selected') !== 'true'));
      });
    },
    steps: [
      { at: 500, type: 'hover', target: '[data-cap="row-3"]' },
      { at: 1050, type: 'click', target: '[data-cap="row-2"]', hold: 100 },
      { at: 1900, type: 'click', target: '[data-cap="row-1"]', hold: 100 },
    ],
  },
];
