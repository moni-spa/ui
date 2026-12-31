/** Extras: tree, stepper, breadcrumb, skeleton and paginator. */

import { ico, q } from './helpers.ts';
import type { FamilyDef, Specimen } from './types.ts';

export const EXTRA_FAMILIES: readonly FamilyDef[] = [
  { id: 'tree', title: 'Tree View', category: 'Extras', description: 'Árbol WAI-ARIA con jerarquía expandible y fila seleccionada.' },
  { id: 'stepper', title: 'Stepper', category: 'Extras', description: 'Stepper horizontal de 3 pasos con estado completado y actual.' },
  { id: 'breadcrumb', title: 'Breadcrumb', category: 'Extras', description: 'Ruta de navegación con enlaces y página actual.' },
  { id: 'skeleton', title: 'Skeleton', category: 'Extras', description: 'Un elemento por espécimen: circle, line, line short y block.' },
  { id: 'paginator', title: 'Paginator', category: 'Extras', description: 'Rango de resultados y controles anterior/siguiente.' },
];

export const EXTRA_SPECIMENS: readonly Specimen[] = [
  {
    id: 'tree',
    family: 'tree',
    title: 'Tree View',
    category: 'Extras',
    description: 'Árbol WAI-ARIA con jerarquía expandible, chevrons y fila seleccionada.',
    html: `
      <ul class="mn-tree" style="inline-size:340px" data-cap="el">
        <li class="mn-tree-item" aria-expanded="true" data-cap="tree-root">
          <div class="mn-tree-row" data-cap="tree-root-row"><span class="mn-tree-chevron">▸</span> packages/</div>
          <ul>
            <li class="mn-tree-item" aria-expanded="true" data-cap="tree-core">
              <div class="mn-tree-row" data-cap="tree-core-row"><span class="mn-tree-chevron">▸</span> @moni-labs/ui</div>
              <ul>
                <li class="mn-tree-item" aria-selected="true"><div class="mn-tree-row" data-cap="tree-styles-row">styles/</div></li>
                <li class="mn-tree-item"><div class="mn-tree-row" data-cap="tree-tokens-row">tokens/</div></li>
              </ul>
            </li>
            <li class="mn-tree-item"><div class="mn-tree-row">@moni-labs/ui-elements</div></li>
            <li class="mn-tree-item"><div class="mn-tree-row">@moni-labs/ui-theme</div></li>
          </ul>
        </li>
      </ul>`,
    focusSelector: '[data-cap="tree-core"]',
    deepFocus: [0.26, 0.41],
    steps: [
      { at: 800, type: 'click', target: '[data-cap="tree-tokens-row"]', hold: 120 },
      { at: 1600, type: 'click', target: '[data-cap="tree-core-row"]', hold: 120 },
      { at: 2300, type: 'click', target: '[data-cap="tree-core-row"]', hold: 120 },
    ],
  },

  {
    id: 'stepper',
    family: 'stepper',
    title: 'Stepper',
    category: 'Extras',
    description: 'Stepper horizontal de 3 pasos con estado completado y paso actual.',
    html: `
      <ol class="mn-stepper" data-cap="el" style="inline-size:580px">
        <li class="mn-step" data-mn-completed><button type="button" class="mn-step-button" data-cap="step-0"><span class="mn-step-dot">${ico('check', 16)}</span>Cuenta</button></li>
        <li class="mn-step" aria-current="step"><button type="button" class="mn-step-button" data-cap="step-1"><span class="mn-step-dot">2</span>Preferencias</button></li>
        <li class="mn-step"><button type="button" class="mn-step-button" data-cap="step-2"><span class="mn-step-dot">3</span>Confirmar</button></li>
      </ol>`,
    focus: [0.45, 0.5],
    deepFocus: [0.52, 0.5],
    steps: [
      { at: 950, type: 'click', target: '[data-cap="step-2"]', hold: 140 },
      { at: 2050, type: 'click', target: '[data-cap="step-1"]', hold: 140 },
    ],
  },

  {
    id: 'breadcrumb',
    family: 'breadcrumb',
    title: 'Breadcrumb',
    category: 'Extras',
    description: 'Ruta de navegación con enlaces y página actual.',
    html: `
      <nav aria-label="Breadcrumb">
        <ol class="mn-breadcrumb" style="font-size:1.05rem" data-cap="el">
          <li><a href="#" data-cap="crumb-home">${ico('home', 18)} Inicio</a></li>
          <li><a href="#" data-cap="crumb-components">Componentes</a></li>
          <li><a href="#" data-cap="crumb-extras">Extras</a></li>
          <li><span aria-current="page">Breadcrumb</span></li>
        </ol>
      </nav>`,
    steps: [
      { at: 700, type: 'hover', target: '[data-cap="crumb-components"]' },
      { at: 1400, type: 'hover', target: '[data-cap="crumb-extras"]' },
      { at: 2100, type: 'hover', target: '[data-cap="crumb-components"]' },
    ],
  },

  {
    id: 'skeleton-circle',
    family: 'skeleton',
    title: 'Circle',
    category: 'Extras',
    description: 'Skeleton circular de 48dp con shimmer.',
    html: `<span class="mn-skeleton" data-mn-shape="circle" data-cap="el"></span>`,
    steps: [],
  },
  {
    id: 'skeleton-line',
    family: 'skeleton',
    title: 'Line',
    category: 'Extras',
    description: 'Skeleton de línea de texto (320dp) con shimmer.',
    html: `<span class="mn-skeleton" data-cap="el" style="inline-size:320px"></span>`,
    steps: [],
  },
  {
    id: 'skeleton-line-short',
    family: 'skeleton',
    title: 'Line short',
    category: 'Extras',
    description: 'Skeleton de línea corta (180dp) con shimmer.',
    html: `<span class="mn-skeleton" data-cap="el" style="inline-size:180px"></span>`,
    steps: [],
  },
  {
    id: 'skeleton-block',
    family: 'skeleton',
    title: 'Block',
    category: 'Extras',
    description: 'Skeleton rectangular (280×120dp) con shimmer.',
    html: `<span class="mn-skeleton" data-mn-shape="rect" data-cap="el" style="inline-size:280px"></span>`,
    steps: [],
  },

  {
    id: 'paginator',
    family: 'paginator',
    title: 'Paginator',
    category: 'Extras',
    description: 'Rango de resultados y controles anterior/siguiente con estado deshabilitado.',
    html: `
      <div class="mn-paginator" style="inline-size:560px;border-block-start:1px solid var(--mn-color-outline-variant)" data-cap="el">
        <span data-cap="pag-range">1–10 de 128</span>
        <div style="display:flex;align-items:center;gap:6px">
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s" aria-label="Anterior" data-cap="pag-prev">${ico('arrowBack', 18)}</button>
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s" aria-label="Siguiente" data-cap="pag-next" style="rotate:180deg">${ico('arrowBack', 18)}</button>
        </div>
      </div>`,
    setup(root) {
      const range = q(root, '[data-cap="pag-range"]');
      const prev = q<HTMLButtonElement>(root, '[data-cap="pag-prev"]');
      const next = q<HTMLButtonElement>(root, '[data-cap="pag-next"]');
      let page = 0;
      const total = 128;
      const size = 10;
      const pages = Math.ceil(total / size);
      const render = () => {
        const start = page * size + 1;
        const end = Math.min(total, (page + 1) * size);
        range.textContent = `${start}–${end} de ${total}`;
        prev.disabled = page === 0;
        next.disabled = page === pages - 1;
      };
      prev.addEventListener('click', () => {
        page = Math.max(0, page - 1);
        render();
      });
      next.addEventListener('click', () => {
        page = Math.min(pages - 1, page + 1);
        render();
      });
      render();
    },
    steps: [
      { at: 700, type: 'click', target: '[data-cap="pag-next"]', hold: 140 },
      { at: 1500, type: 'click', target: '[data-cap="pag-next"]', hold: 140 },
      { at: 2300, type: 'click', target: '[data-cap="pag-prev"]', hold: 140 },
    ],
  },
];
