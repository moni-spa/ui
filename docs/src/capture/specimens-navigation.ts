/** Navigation: app bar, navigation bar, rail, tabs and drawer. */

import { ico, q, qa } from './helpers.ts';
import type { FamilyDef, Specimen } from './types.ts';

export const NAVIGATION_FAMILIES: readonly FamilyDef[] = [
  { id: 'app-bar', title: 'Top App Bar', category: 'Navegación', description: 'Un elemento por espécimen: small, medium flexible y large flexible.' },
  { id: 'nav-bar', title: 'Navigation Bar', category: 'Navegación', description: 'Un elemento por espécimen: compact (360px) y medium (660px).' },
  { id: 'nav-rail', title: 'Navigation Rail', category: 'Navegación', description: 'Un elemento por espécimen: rail colapsado (colapsable) y expandido.' },
  { id: 'tabs', title: 'Tabs', category: 'Navegación', description: 'Tabs con indicador deslizante y paneles asociados.' },
  { id: 'nav-drawer', title: 'Navigation Drawer', category: 'Navegación', description: 'Drawer estándar con cabecera, ítems, badge y sección colapsable.' },
];

const AWAY: [number, number] = [0.05, 0.07];

const NAVBAR_ITEMS = (prefix: string) => `
  <button type="button" class="mn-nav-item" aria-current="page" data-cap="${prefix}-home"><span class="mn-nav-item-pill">${ico('home')}</span><span>Inicio</span></button>
  <button type="button" class="mn-nav-item" data-cap="${prefix}-explore"><span class="mn-nav-item-pill">${ico('search')}</span><span>Explorar</span></button>
  <button type="button" class="mn-nav-item" data-cap="${prefix}-themes"><span class="mn-nav-item-pill">${ico('palette')}</span><span>Temas</span></button>
  <button type="button" class="mn-nav-item" data-cap="${prefix}-api"><span class="mn-nav-item-pill">${ico('code')}</span><span>API</span></button>`;

const navBarSetup = (root: HTMLElement) => {
  const nav = q(root, '[data-cap="el"]');
  nav.addEventListener('click', (e) => {
    const item = (e.target as Element).closest<HTMLElement>('.mn-nav-item');
    if (!item) return;
    qa(nav, '.mn-nav-item').forEach((n) => n.removeAttribute('aria-current'));
    item.setAttribute('aria-current', 'page');
  });
};

const navRailItemSetup = (root: HTMLElement) => {
  const rail = q(root, '[data-cap="el"]');
  qa<HTMLElement>(rail, '.mn-nav-item').forEach((item) => {
    item.addEventListener('click', () => {
      qa(rail, '.mn-nav-item').forEach((n) => n.removeAttribute('aria-current'));
      item.setAttribute('aria-current', 'page');
    });
  });
};

export const NAVIGATION_SPECIMENS: readonly Specimen[] = [
  /* ------------------------------ App Bar ----------------------------- */
  {
    id: 'app-bar-small',
    family: 'app-bar',
    title: 'Small',
    category: 'Navegación',
    description: 'Top app bar small con menú, título, subtítulo y búsqueda.',
    html: `
      <header class="mn-app-bar" style="position:static;inline-size:920px" data-cap="el">
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Menú" data-cap="appbar-menu">${ico('menu')}</button>
        <div class="mn-app-bar-titles">
          <h3 class="mn-app-bar-title">Archivos recientes</h3>
          <p class="mn-app-bar-subtitle">12 elementos</p>
        </div>
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Buscar" data-cap="appbar-search">${ico('search')}</button>
      </header>`,
    focus: [0.18, 0.5],
    deepFocus: [0.15, 0.5],
    steps: [
      { at: 500, type: 'hover', target: '[data-cap="appbar-search"]' },
      { at: 1050, type: 'click', target: '[data-cap="appbar-search"]', hold: 160 },
      { at: 2150, type: 'move', to: AWAY },
    ],
  },
  {
    id: 'app-bar-medium',
    family: 'app-bar',
    title: 'Medium Flexible',
    category: 'Navegación',
    description: 'Top app bar medium flexible (112dp) con título, subtítulo y acción tonal.',
    html: `
      <header class="mn-app-bar" data-mn-variant="medium" style="position:static;inline-size:920px" data-cap="el">
        <div class="mn-app-bar-titles">
          <h3 class="mn-app-bar-title" data-cap="appbar-medium-title">Medium Flexible Bar</h3>
          <p class="mn-app-bar-subtitle">112dp de altura</p>
        </div>
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" aria-label="Más" data-cap="appbar-more">${ico('sparkles')}</button>
      </header>`,
    focus: [0.18, 0.5],
    deepFocus: [0.164, 0.5],
    steps: [
      { at: 500, type: 'hover', target: '[data-cap="appbar-more"]' },
      { at: 1050, type: 'click', target: '[data-cap="appbar-more"]', hold: 160 },
      { at: 2150, type: 'move', to: AWAY },
    ],
  },
  {
    id: 'app-bar-large',
    family: 'app-bar',
    title: 'Large Flexible',
    category: 'Navegación',
    description: 'Top app bar large flexible (152dp) con headline y subtítulo.',
    html: `
      <header class="mn-app-bar" data-mn-variant="large" style="position:static;inline-size:920px" data-cap="el">
        <div class="mn-app-bar-titles">
          <h3 class="mn-app-bar-title">Large Expressive Bar</h3>
          <p class="mn-app-bar-subtitle">152dp flexible headline</p>
        </div>
      </header>`,
    focus: [0.18, 0.48],
    deepFocus: [0.16, 0.48],
    steps: [],
  },

  /* ------------------------------ Nav Bar ----------------------------- */
  {
    id: 'nav-bar-compact',
    family: 'nav-bar',
    title: 'Compact (360px)',
    category: 'Navegación',
    description: 'Navigation bar en contenedor compact (<600px): pills verticales.',
    html: `<nav class="mn-nav-bar" aria-label="Navegación compacta" data-cap="el" style="inline-size:360px">${NAVBAR_ITEMS('nav-c')}</nav>`,
    setup: navBarSetup,
    steps: [
      { at: 900, type: 'click', target: '[data-cap="nav-c-explore"]', hold: 140 },
      { at: 1850, type: 'click', target: '[data-cap="nav-c-themes"]', hold: 140 },
    ],
  },
  {
    id: 'nav-bar-medium',
    family: 'nav-bar',
    title: 'Medium (660px)',
    category: 'Navegación',
    description: 'Navigation bar en contenedor medium (>=600px): pills horizontales.',
    html: `<nav class="mn-nav-bar" aria-label="Navegación medium" data-cap="el" style="inline-size:660px">${NAVBAR_ITEMS('nav-m')}</nav>`,
    setup: navBarSetup,
    steps: [
      { at: 900, type: 'click', target: '[data-cap="nav-m-themes"]', hold: 140 },
      { at: 1850, type: 'click', target: '[data-cap="nav-m-api"]', hold: 140 },
    ],
  },

  /* ------------------------------ Nav Rail ---------------------------- */
  {
    id: 'nav-rail-collapsed',
    family: 'nav-rail',
    title: 'Collapsed (expandible)',
    category: 'Navegación',
    description: 'Navigation rail colapsado (96dp) que expande a 256dp al pulsar el toggle.',
    html: `
      <nav class="mn-nav-rail" id="cap-rail" aria-label="Secciones" data-cap="el" style="position:static;block-size:460px">
        <button type="button" class="mn-button mn-icon-button" commandfor="cap-rail" command="--toggle" data-cap="rail-toggle" aria-label="Menú">${ico('menu')}</button>
        <span class="mn-nav-rail-section">Principal</span>
        <button type="button" class="mn-nav-item" aria-current="page" data-cap="rail-home"><span class="mn-nav-item-pill">${ico('home')}</span><span>Inicio</span></button>
        <button type="button" class="mn-nav-item" data-cap="rail-expressive"><span class="mn-nav-item-pill">${ico('sparkles')}</span><span>Expressive</span></button>
        <span class="mn-nav-rail-section">Sistema</span>
        <button type="button" class="mn-nav-item" data-cap="rail-colors"><span class="mn-nav-item-pill">${ico('palette')}</span><span>Colores</span></button>
      </nav>`,
    focus: [0.5, 0.2],
    deepFocus: [0.5, 0.18],
    setup: navRailItemSetup,
    steps: [
      { at: 380, type: 'hover', target: '[data-cap="rail-toggle"]' },
      { at: 800, type: 'click', target: '[data-cap="rail-toggle"]', hold: 100 },
      { at: 2100, type: 'click', target: '[data-cap="rail-toggle"]', hold: 100 },
    ],
  },
  {
    id: 'nav-rail-expanded',
    family: 'nav-rail',
    title: 'Expanded (256dp)',
    category: 'Navegación',
    description: 'Navigation rail expandido con encabezados de sección y pills activas.',
    html: `
      <nav class="mn-nav-rail" id="cap-rail-open" data-mn-expanded aria-label="Secciones" data-cap="el" style="position:static;block-size:460px">
        <button type="button" class="mn-button mn-icon-button" commandfor="cap-rail-open" command="--toggle" aria-label="Menú">${ico('menuOpen')}</button>
        <span class="mn-nav-rail-section">Principal</span>
        <button type="button" class="mn-nav-item" aria-current="page" data-cap="rail-home"><span class="mn-nav-item-pill">${ico('home')}</span><span>Inicio</span></button>
        <button type="button" class="mn-nav-item" data-cap="rail-expressive"><span class="mn-nav-item-pill">${ico('sparkles')}</span><span>Expressive</span></button>
        <span class="mn-nav-rail-section">Sistema</span>
        <button type="button" class="mn-nav-item" data-cap="rail-colors"><span class="mn-nav-item-pill">${ico('palette')}</span><span>Colores</span></button>
      </nav>`,
    setup: navRailItemSetup,
    steps: [
      { at: 850, type: 'click', target: '[data-cap="rail-expressive"]', hold: 120 },
      { at: 1800, type: 'click', target: '[data-cap="rail-colors"]', hold: 120 },
    ],
  },

  /* -------------------------------- Tabs ------------------------------ */
  {
    id: 'tabs',
    family: 'tabs',
    title: 'Tabs',
    category: 'Navegación',
    description: 'Primary tabs con indicador deslizante y paneles asociados (aria-controls).',
    html: `
      <div style="display:flex;flex-direction:column;gap:18px;inline-size:760px">
        <div class="mn-tabs" data-cap="tabs-strip">
          <button type="button" class="mn-tab" aria-selected="true" aria-controls="cap-tp-1" data-cap="tab-summary">${ico('sparkles')}Resumen</button>
          <button type="button" class="mn-tab" aria-selected="false" aria-controls="cap-tp-2" data-cap="tab-tokens">${ico('palette')}Tokens</button>
          <button type="button" class="mn-tab" aria-selected="false" aria-controls="cap-tp-3" data-cap="tab-motion">${ico('motion')}Animación</button>
          <button type="button" class="mn-tab" aria-selected="false" aria-controls="cap-tp-4" data-cap="tab-api">${ico('code')}API</button>
        </div>
        <div id="cap-tp-1" class="mn-card" data-mn-variant="outlined">Resumen del componente y métricas principales.</div>
        <div id="cap-tp-2" class="mn-card" data-mn-variant="outlined" hidden>Tokens SPEC_2025 y variables CSS.</div>
        <div id="cap-tp-3" class="mn-card" data-mn-variant="outlined" hidden>Curvas de resorte linear() y transiciones.</div>
        <div id="cap-tp-4" class="mn-card" data-mn-variant="outlined" hidden>API de enhancers progresivos.</div>
      </div>`,
    focusSelector: '[data-cap="tabs-strip"]',
    deepFocusSelector: '[data-cap="tab-tokens"]',
    steps: [
      { at: 800, type: 'click', target: '[data-cap="tab-motion"]', hold: 120 },
      { at: 1900, type: 'click', target: '[data-cap="tab-tokens"]', hold: 120 },
    ],
  },

  /* ----------------------------- Nav Drawer --------------------------- */
  {
    id: 'nav-drawer',
    family: 'nav-drawer',
    title: 'Standard Drawer',
    category: 'Navegación',
    description: 'Drawer estándar con cabecera, ítems activos, badge, divider y sección colapsable.',
    html: `
      <nav class="mn-nav-drawer" aria-label="Menú principal" data-cap="el" style="block-size:540px;inline-size:330px;border-start-end-radius:24px;border-end-end-radius:24px;box-shadow:var(--mn-elevation-1)">
        <div class="mn-nav-drawer-header">
          <strong class="mn-title-medium mn-emphasized">Workspace M3E</strong>
        </div>
        <button type="button" class="mn-nav-drawer-item" aria-current="page" data-cap="drawer-home">${ico('home')}<span>Inicio</span><span class="mn-badge" style="margin-inline-start:auto">4</span></button>
        <button type="button" class="mn-nav-drawer-item" data-cap="drawer-expressive">${ico('sparkles')}<span>Expressive</span></button>
        <button type="button" class="mn-nav-drawer-item" data-cap="drawer-themes">${ico('palette')}<span>Temas HCT</span></button>
        <hr class="mn-divider" />
        <details class="mn-nav-drawer-section" open data-cap="drawer-section">
          <summary data-cap="drawer-section-summary">Componentes</summary>
          <button type="button" class="mn-nav-drawer-item">${ico('code')}<span>Botones &amp; FAB</span></button>
          <button type="button" class="mn-nav-drawer-item">${ico('search')}<span>Campos &amp; Combobox</span></button>
          <button type="button" class="mn-nav-drawer-item">${ico('overlay')}<span>Overlays</span></button>
        </details>
      </nav>`,
    setup(root) {
      const drawer = q(root, '[data-cap="el"]');
      qa<HTMLElement>(drawer, '.mn-nav-drawer-item').forEach((item) => {
        item.addEventListener('click', () => {
          qa(drawer, '.mn-nav-drawer-item').forEach((n) => n.removeAttribute('aria-current'));
          item.setAttribute('aria-current', 'page');
        });
      });
    },
    steps: [
      { at: 750, type: 'click', target: '[data-cap="drawer-expressive"]', hold: 120 },
      { at: 1600, type: 'click', target: '[data-cap="drawer-section-summary"]', hold: 100 },
      { at: 2300, type: 'click', target: '[data-cap="drawer-section-summary"]', hold: 100 },
    ],
  },
];
