/** Actions: button, icon button, button group, split button, FAB, FAB menu and toolbar. */

import { ico, q } from './helpers.ts';
import type { CaptureStep, FamilyDef, Specimen } from './types.ts';

export const ACTION_FAMILIES: readonly FamilyDef[] = [
  { id: 'button', title: 'Button', category: 'Acciones', description: 'Un elemento por espécimen: variantes, square, toggle, disabled y tamaños.' },
  { id: 'icon-button', title: 'Icon Button', category: 'Acciones', description: 'Un elemento por espécimen: variantes, anchos, pressed, tamaños y disabled.' },
  { id: 'button-group', title: 'Button Group', category: 'Acciones', description: 'Un elemento por espécimen: connected, standard y multi-select.' },
  { id: 'split-button', title: 'Split Button', category: 'Acciones', description: 'Un elemento por espécimen: filled, tonal, outlined y elevated.' },
  { id: 'fab', title: 'FAB & Extended FAB', category: 'Acciones', description: 'Un elemento por espécimen: colores, tamaños, extended y lowered.' },
  { id: 'fab-menu', title: 'FAB Menu (Stagger)', category: 'Acciones', description: 'Menú emergente apilado sobre el FAB con pills ajustadas al contenido, inversión de color y cascada de Compose.' },
  { id: 'toolbar', title: 'Toolbar', category: 'Acciones', description: 'Un elemento por espécimen: standard, vibrant y docked.' },
];

const AWAY: [number, number] = [0.05, 0.07];

const pressSteps = (hold = 180): CaptureStep[] => [
  { at: 420, type: 'hover', target: '[data-cap="el"]' },
  { at: 960, type: 'click', target: '[data-cap="el"]', hold },
  { at: 2200, type: 'move', to: AWAY },
];

const toggleSteps = (first = 640, second = 1880): CaptureStep[] => [
  { at: first - 180, type: 'hover', target: '[data-cap="el"]' },
  { at: first, type: 'click', target: '[data-cap="el"]', hold: 140 },
  { at: second, type: 'click', target: '[data-cap="el"]', hold: 140 },
];

/* -------------------------------------------------------------------------- */
/* Button                                                                      */
/* -------------------------------------------------------------------------- */

interface ElementDef {
  key?: string;
  title: string;
  description: string;
  html: string;
  setup?: (root: HTMLElement) => void;
  steps?: readonly CaptureStep[];
  focus?: [number, number];
  deepFocus?: [number, number];
  maxFit?: number;
}

function buildFamily(family: string, category: string, defs: readonly ElementDef[]): Specimen[] {
  return defs.map((d) => ({
    id: d.key ? `${family}-${d.key}` : family,
    family,
    title: d.title,
    category,
    description: d.description,
    html: d.html,
    setup: d.setup,
    steps: d.steps ?? [],
    focus: d.focus,
    deepFocus: d.deepFocus,
    maxFit: d.maxFit,
  }));
}

const togglePressedSetup = (root: HTMLElement) => {
  const el = q<HTMLElement>(root, '[data-cap="el"]');
  el.addEventListener('click', () => {
    el.setAttribute('aria-pressed', String(el.getAttribute('aria-pressed') !== 'true'));
  });
};

const BUTTONS: ElementDef[] = [
  {
    key: 'filled',
    title: 'Filled',
    description: 'Botón principal filled con ícono y etiqueta.',
    html: `<button type="button" class="mn-button" data-mn-variant="filled" data-cap="el">${ico('sparkles')}<span>Acción</span></button>`,
    steps: pressSteps(),
  },
  {
    key: 'tonal',
    title: 'Tonal',
    description: 'Botón tonal con ícono y etiqueta.',
    html: `<button type="button" class="mn-button" data-mn-variant="tonal" data-cap="el">${ico('sparkles')}<span>Acción</span></button>`,
    steps: pressSteps(),
  },
  {
    key: 'elevated',
    title: 'Elevated',
    description: 'Botón elevated con sombra y estado hover.',
    html: `<button type="button" class="mn-button" data-mn-variant="elevated" data-cap="el">${ico('sparkles')}<span>Acción</span></button>`,
    steps: pressSteps(),
  },
  {
    key: 'outlined',
    title: 'Outlined',
    description: 'Botón outlined con borde y etiqueta.',
    html: `<button type="button" class="mn-button" data-mn-variant="outlined" data-cap="el">${ico('sparkles')}<span>Acción</span></button>`,
    steps: pressSteps(),
  },
  {
    key: 'text',
    title: 'Text',
    description: 'Botón text sin contenedor.',
    html: `<button type="button" class="mn-button" data-mn-variant="text" data-cap="el">${ico('sparkles')}<span>Acción</span></button>`,
    steps: pressSteps(),
  },
  {
    key: 'square',
    title: 'Square',
    description: 'Botón filled con forma square y check.',
    html: `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-shape="square" data-cap="el">${ico('check')}<span>Square</span></button>`,
    steps: pressSteps(),
  },
  {
    key: 'toggle',
    title: 'Toggle',
    description: 'Botón tonal toggle (aria-pressed) que alterna al pulsar.',
    html: `<button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false" data-cap="el"><span>Toggle</span></button>`,
    setup: togglePressedSetup,
    steps: toggleSteps(),
  },
  {
    key: 'disabled',
    title: 'Disabled',
    description: 'Botón outlined deshabilitado.',
    html: `<button type="button" class="mn-button" data-mn-variant="outlined" disabled data-cap="el">Disabled</button>`,
    steps: [],
  },
  {
    key: 'small',
    title: 'Small (S)',
    description: 'Botón filled tamaño S con ícono.',
    html: `<button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" data-cap="el">${ico('fab')}<span>Pequeño</span></button>`,
    steps: pressSteps(),
  },
  {
    key: 'large',
    title: 'Large (L)',
    description: 'Botón tonal tamaño L.',
    html: `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="l" data-cap="el"><span>Grande</span></button>`,
    steps: pressSteps(),
  },
];

/* -------------------------------------------------------------------------- */
/* Icon Button                                                                 */
/* -------------------------------------------------------------------------- */

const iconBtn = (attrs: string, iconName: Parameters<typeof ico>[0], label: string) =>
  `<button type="button" class="mn-button mn-icon-button" ${attrs} aria-label="${label}" data-cap="el">${ico(iconName)}</button>`;

const ICON_BUTTONS: ElementDef[] = [
  {
    key: 'standard',
    title: 'Standard',
    description: 'Icon button standard con estado hover/press.',
    html: iconBtn('data-mn-variant="standard"', 'sparkles', 'Favorito'),
    steps: pressSteps(),
  },
  {
    key: 'filled',
    title: 'Filled',
    description: 'Icon button filled.',
    html: iconBtn('data-mn-variant="filled"', 'sparkles', 'Favorito'),
    steps: pressSteps(),
  },
  {
    key: 'tonal',
    title: 'Tonal',
    description: 'Icon button tonal.',
    html: iconBtn('data-mn-variant="tonal"', 'palette', 'Tema'),
    steps: pressSteps(),
  },
  {
    key: 'outlined',
    title: 'Outlined',
    description: 'Icon button outlined.',
    html: iconBtn('data-mn-variant="outlined"', 'search', 'Buscar'),
    steps: pressSteps(),
  },
  {
    key: 'pressed',
    title: 'Pressed (toggle)',
    description: 'Icon button tonal seleccionado que alterna aria-pressed.',
    html: iconBtn('data-mn-variant="tonal" aria-pressed="true"', 'check', 'Seleccionado'),
    setup: togglePressedSetup,
    steps: toggleSteps(),
  },
  {
    key: 'narrow',
    title: 'Narrow',
    description: 'Icon button standard de ancho narrow.',
    html: iconBtn('data-mn-variant="standard" data-mn-width="narrow"', 'menu', 'Menú'),
    steps: pressSteps(),
  },
  {
    key: 'wide',
    title: 'Wide',
    description: 'Icon button filled de ancho wide.',
    html: iconBtn('data-mn-variant="filled" data-mn-width="wide"', 'sparkles', 'Destacado'),
    steps: pressSteps(),
  },
  {
    key: 'square',
    title: 'Square',
    description: 'Icon button tonal con forma square.',
    html: iconBtn('data-mn-variant="tonal" data-mn-shape="square"', 'shapes', 'Formas'),
    steps: pressSteps(),
  },
  {
    key: 'large',
    title: 'Large (L)',
    description: 'Icon button outlined tamaño L.',
    html: iconBtn('data-mn-variant="outlined" data-mn-size="l"', 'home', 'Inicio'),
    steps: pressSteps(),
  },
  {
    key: 'disabled',
    title: 'Disabled',
    description: 'Icon button standard deshabilitado.',
    html: iconBtn('data-mn-variant="standard" disabled', 'close', 'Cerrar'),
    steps: [],
  },
];

/* -------------------------------------------------------------------------- */
/* Button Group                                                                */
/* -------------------------------------------------------------------------- */

const BUTTON_GROUPS: ElementDef[] = [
  {
    key: 'connected',
    title: 'Connected (single-select)',
    description: 'Grupo connected con selección única y morph de segmentos.',
    html: `
      <div class="mn-button-group" data-mn-variant="connected" data-mn-size="s" role="group" aria-label="Periodo" data-cap="wrap">
        <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="true" data-cap="bg-day">Día</button>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="false" data-cap="bg-week">Semana</button>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="false" data-cap="bg-month">Mes</button>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="false" data-cap="bg-year">Año</button>
      </div>`,
    deepFocus: [0.33, 0.5],
    steps: [
      { at: 380, type: 'hover', target: '[data-cap="bg-day"]' },
      { at: 850, type: 'click', target: '[data-cap="bg-week"]', hold: 140 },
      { at: 1780, type: 'click', target: '[data-cap="bg-month"]', hold: 140 },
    ],
  },
  {
    key: 'standard',
    title: 'Standard (selection required)',
    description: 'Grupo standard con gap de 12dp y selección requerida.',
    html: `
      <div class="mn-button-group" data-mn-size="m" data-mn-selectable data-mn-selection-required role="group" aria-label="Vistas" data-cap="wrap">
        <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="m" aria-pressed="true" data-cap="bg-explore">Explorar</button>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="m" aria-pressed="false" data-cap="bg-library">Biblioteca</button>
        <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="m" aria-pressed="false" data-cap="bg-downloads">Descargas</button>
      </div>`,
    steps: [
      { at: 380, type: 'hover', target: '[data-cap="bg-explore"]' },
      { at: 850, type: 'click', target: '[data-cap="bg-library"]', hold: 450 },
      { at: 1780, type: 'click', target: '[data-cap="bg-downloads"]', hold: 450 },
    ],
  },
  {
    key: 'multi',
    title: 'Connected (multi-select)',
    description: 'Grupo connected multi-select con toggles independientes.',
    html: `
      <div class="mn-button-group" data-mn-variant="connected" data-mn-multiple role="group" aria-label="Formato" data-cap="wrap">
        <button type="button" class="mn-button" data-mn-variant="outlined" aria-pressed="true" data-cap="bg-bold">Negrita</button>
        <button type="button" class="mn-button" data-mn-variant="outlined" aria-pressed="false" data-cap="bg-italic">Cursiva</button>
        <button type="button" class="mn-button" data-mn-variant="outlined" aria-pressed="true" data-cap="bg-underline">Subrayado</button>
      </div>`,
    steps: [
      { at: 380, type: 'hover', target: '[data-cap="bg-bold"]' },
      { at: 850, type: 'click', target: '[data-cap="bg-italic"]', hold: 140 },
      { at: 1780, type: 'click', target: '[data-cap="bg-bold"]', hold: 140 },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* Split Button                                                                */
/* -------------------------------------------------------------------------- */

const SPLIT_BUTTONS: ElementDef[] = (['filled', 'tonal', 'outlined', 'elevated'] as const).map((v) => ({
  key: v,
  title: v[0]!.toUpperCase() + v.slice(1),
  description: `Split button ${v}: acción principal + disparador con morph de esquinas.`,
  html: `
    <div class="mn-split-button" data-cap="el">
      <button type="button" class="mn-button" data-mn-variant="${v}" data-cap="split-main">${ico('check')}Guardar</button>
      <button type="button" class="mn-button" data-mn-variant="${v}" aria-label="Más opciones" aria-expanded="false" data-cap="split-trigger">${ico('chevronDown')}</button>
    </div>`,
  steps: [
    { at: 400, type: 'hover', target: '[data-cap="split-main"]' },
    { at: 900, type: 'click', target: '[data-cap="split-main"]', hold: 180 },
    { at: 1850, type: 'hover', target: '[data-cap="split-trigger"]' },
  ],
  focus: [0.35, 0.5] as [number, number],
  deepFocus: [0.34, 0.5] as [number, number],
}));

/* -------------------------------------------------------------------------- */
/* FAB                                                                         */
/* -------------------------------------------------------------------------- */

const FABS: ElementDef[] = [
  {
    key: 'default',
    title: 'Default container',
    description: 'FAB estándar (56dp) en color container por defecto.',
    html: `<button type="button" class="mn-fab" aria-label="Crear" data-cap="el">${ico('fab')}</button>`,
    steps: pressSteps(),
  },
  {
    key: 'primary',
    title: 'Primary',
    description: 'FAB estándar en color primary.',
    html: `<button type="button" class="mn-fab" data-mn-variant="primary" aria-label="Crear" data-cap="el">${ico('fab')}</button>`,
    steps: pressSteps(),
  },
  {
    key: 'secondary',
    title: 'Secondary',
    description: 'FAB estándar en color secondary container.',
    html: `<button type="button" class="mn-fab" data-mn-variant="secondary-container" aria-label="Destacar" data-cap="el">${ico('sparkles')}</button>`,
    steps: pressSteps(),
  },
  {
    key: 'tertiary',
    title: 'Tertiary',
    description: 'FAB estándar en color tertiary container.',
    html: `<button type="button" class="mn-fab" data-mn-variant="tertiary-container" aria-label="Tema" data-cap="el">${ico('palette')}</button>`,
    steps: pressSteps(),
  },
  {
    key: 'medium',
    title: 'Medium (80dp)',
    description: 'FAB primary tamaño medium (80dp).',
    html: `<button type="button" class="mn-fab" data-mn-size="m" data-mn-variant="primary" aria-label="Crear" data-cap="el">${ico('fab')}</button>`,
    steps: pressSteps(),
  },
  {
    key: 'large',
    title: 'Large (96dp)',
    description: 'FAB secondary tamaño large (96dp).',
    html: `<button type="button" class="mn-fab" data-mn-size="l" data-mn-variant="secondary-container" aria-label="Destacar" data-cap="el">${ico('sparkles')}</button>`,
    steps: pressSteps(),
  },
  {
    key: 'extended',
    title: 'Extended',
    description: 'Extended FAB con ícono y etiqueta.',
    html: `<button type="button" class="mn-fab" data-cap="el">${ico('fab')}<span>Crear proyecto</span></button>`,
    steps: pressSteps(),
  },
  {
    key: 'lowered',
    title: 'Extended lowered',
    description: 'Extended FAB primary con elevación lowered.',
    html: `<button type="button" class="mn-fab" data-mn-variant="primary" data-mn-lowered data-cap="el">${ico('sparkles')}<span>Nueva nota</span></button>`,
    steps: pressSteps(),
  },
];

/* -------------------------------------------------------------------------- */
/* FAB Menu (one composite element)                                            */
/* -------------------------------------------------------------------------- */

const FAB_MENU: Specimen[] = [
  {
    id: 'fab-menu',
    family: 'fab-menu',
    title: 'FAB Menu (Stagger)',
    category: 'Acciones',
    description: 'FAB con menú emergente de pills ajustadas al contenido, inversión de color del trigger y retardos escalonados de Compose.',
    html: `
      <div style="position:relative;inline-size:340px;block-size:396px">
        <div class="mn-fab-menu" data-cap="fab-list" data-mn-direction="up" data-mn-open style="position:absolute;inset-block-end:68px;inset-inline-end:0;z-index:4">
          ${['Nuevo documento', 'Subir archivo', 'Escanear código', 'Nota rápida', 'Compartir enlace']
            .map(
              (label, i) =>
                `<button type="button" role="menuitem" class="mn-fab-menu-item" data-cap="fab-item-${i}">${ico((['fab', 'arrowBack', 'search', 'copy', 'sparkles'] as const)[i]!)}<span>${label}</span></button>`,
            )
            .join('')}
        </div>
        <button type="button" class="mn-fab" data-cap="fab-toggle" aria-expanded="true" aria-haspopup="menu" aria-label="Abrir menú FAB" style="position:absolute;inset-block-end:0;inset-inline-end:0">${ico('fab')}</button>
      </div>`,
    measure: '#cap-content [data-cap="fab-list"], #cap-content [data-cap="fab-toggle"]',
    focusSelector: '[data-cap="fab-list"]',
    deepFocusSelector: '[data-cap="fab-item-2"]',
    setup(root) {
      const menu = q(root, '[data-cap="fab-list"]');
      const toggle = q<HTMLButtonElement>(root, '[data-cap="fab-toggle"]');
      let open = true;
      const apply = (next: boolean) => {
        open = next;
        toggle.setAttribute('aria-expanded', String(open));
        menu.toggleAttribute('data-mn-open', open);
        menu.inert = !open;
      };
      apply(true);
      toggle.addEventListener('click', () => apply(!open));
    },
    steps: [
      { at: 600, type: 'hover', target: '[data-cap="fab-item-1"]' },
      { at: 1200, type: 'click', target: '[data-cap="fab-item-1"]', hold: 180 },
      { at: 1900, type: 'hover', target: '[data-cap="fab-item-3"]' },
      { at: 2450, type: 'click', target: '[data-cap="fab-item-3"]', hold: 160 },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/* Toolbar                                                                     */
/* -------------------------------------------------------------------------- */

const TOOLBARS: ElementDef[] = [
  {
    key: 'standard',
    title: 'Floating standard',
    description: 'Toolbar flotante estándar con acciones de ícono y acción principal.',
    html: `
      <div class="mn-toolbar" role="toolbar" aria-label="Herramientas estándar" data-cap="wrap">
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Inicio" data-cap="tb-home">${ico('home')}</button>
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Buscar" data-cap="tb-search">${ico('search')}</button>
        <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" data-cap="tb-new">${ico('fab')}Nuevo</button>
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Tema" data-cap="tb-theme">${ico('palette')}</button>
      </div>`,
    steps: [
      { at: 400, type: 'hover', target: '[data-cap="tb-search"]' },
      { at: 900, type: 'click', target: '[data-cap="tb-new"]', hold: 160 },
      { at: 2150, type: 'move', to: AWAY },
    ],
  },
  {
    key: 'vibrant',
    title: 'Floating vibrant',
    description: 'Toolbar flotante vibrant en primary-container.',
    html: `
      <div class="mn-toolbar" data-mn-variant="vibrant" role="toolbar" aria-label="Herramientas vibrant" data-cap="wrap">
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Inicio" data-cap="tb-home">${ico('home')}</button>
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Buscar" data-cap="tb-search">${ico('search')}</button>
        <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" data-cap="tb-ia">${ico('sparkles')}IA</button>
      </div>`,
    steps: [
      { at: 400, type: 'hover', target: '[data-cap="tb-home"]' },
      { at: 900, type: 'click', target: '[data-cap="tb-ia"]', hold: 160 },
      { at: 2150, type: 'move', to: AWAY },
    ],
  },
  {
    key: 'docked',
    title: 'Docked',
    description: 'Toolbar acoplada de ancho completo con acción principal al final.',
    html: `
      <div style="inline-size:780px;display:flex">
        <div class="mn-toolbar" data-mn-docked role="toolbar" aria-label="Docked" data-cap="wrap">
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Inicio" data-cap="tb-home">${ico('home')}</button>
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Buscar" data-cap="tb-search">${ico('search')}</button>
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Tema" data-cap="tb-theme">${ico('palette')}</button>
          <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" data-cap="tb-publish">Publicar</button>
        </div>
      </div>`,
    steps: [
      { at: 400, type: 'hover', target: '[data-cap="tb-home"]' },
      { at: 900, type: 'click', target: '[data-cap="tb-publish"]', hold: 160 },
      { at: 2150, type: 'move', to: AWAY },
    ],
  },
];

export const ACTION_SPECIMENS: readonly Specimen[] = [
  ...buildFamily('button', 'Acciones', BUTTONS),
  ...buildFamily('icon-button', 'Acciones', ICON_BUTTONS),
  ...buildFamily('button-group', 'Acciones', BUTTON_GROUPS),
  ...buildFamily('split-button', 'Acciones', SPLIT_BUTTONS),
  ...buildFamily('fab', 'Acciones', FABS),
  ...FAB_MENU,
  ...buildFamily('toolbar', 'Acciones', TOOLBARS),
];
