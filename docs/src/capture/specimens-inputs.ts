/** Selection and input: checkbox, radio, switch, sliders, chips, text field, search and combobox. */

import { enhanceForm, enhanceMaskedField, enhanceNumberField, enhanceSearchView, enhanceSlider } from '@moni-labs/ui';
import { ico, q, qa } from './helpers.ts';
import type { CaptureStep, FamilyDef, Specimen } from './types.ts';

export const INPUT_FAMILIES: readonly FamilyDef[] = [
  { id: 'checkbox', title: 'Checkbox', category: 'Selección & Entradas', description: 'Un elemento por espécimen: unchecked, checked, indeterminate y disabled.' },
  { id: 'radio', title: 'Radio', category: 'Selección & Entradas', description: 'Un elemento por espécimen: seleccionado, no seleccionado y disabled.' },
  { id: 'switch', title: 'Switch', category: 'Selección & Entradas', description: 'Un elemento por espécimen: off, on, disabled y <mn-switch>.' },
  { id: 'slider', title: 'Slider (XS–XL)', category: 'Selección & Entradas', description: 'Un elemento por espécimen: tamaños S, M y XL.' },
  { id: 'slider-range', title: 'Slider con tiradores propios', category: 'Selección & Entradas', description: 'Un elemento por espécimen: range, centered y ticks.' },
  { id: 'chips', title: 'Chips', category: 'Selección & Entradas', description: 'Un elemento por espécimen: assist, filter, elevated, input, suggestion y disabled.' },
  { id: 'text-field', title: 'Text Field', category: 'Selección & Entradas', description: 'Un elemento por espécimen: outlined, con ícono, filled, error, disabled y select.' },
  { id: 'number-field', title: 'Number Field', category: 'Selección & Entradas', description: 'Un precio, con sus botones de más y menos.' },
  { id: 'masked-field', title: 'Masked Field', category: 'Selección & Entradas', description: 'Un teléfono que pone solo sus espacios.' },
  { id: 'search', title: 'Search', category: 'Selección & Entradas', description: 'Un elemento por espécimen: Search Bar y Search View.' },
  { id: 'combobox', title: 'Combobox', category: 'Selección & Entradas', description: 'Combobox ARIA 1.2 con field + listbox.' },
  { id: 'select', title: 'Select', category: 'Selección & Entradas', description: 'Campo con su lista abierta.' },
  { id: 'otp-input', title: 'Código de verificación', category: 'Selección & Entradas', description: 'Seis casillas, tres llenas.' },
];

const AWAY: [number, number] = [0.05, 0.07];
const pressSteps = (hold = 160): CaptureStep[] => [
  { at: 420, type: 'hover', target: '[data-cap="el"]' },
  { at: 960, type: 'click', target: '[data-cap="el"]', hold },
  { at: 2180, type: 'move', to: AWAY },
];
const toggleSteps = (first = 700, second = 1900): CaptureStep[] => [
  { at: first - 200, type: 'hover', target: '[data-cap="el"]' },
  { at: first, type: 'click', target: '[data-cap="el"]', hold: 140 },
  { at: second, type: 'click', target: '[data-cap="el"]', hold: 140 },
];

/* -------------------------------------------------------------------------- */
/* Checkbox & Radio                                                            */
/* -------------------------------------------------------------------------- */

const checkbox = (key: string, title: string, desc: string, label: string, inputAttrs: string, extra: Partial<Specimen> = {}): Specimen => ({
  id: `checkbox-${key}`,
  family: 'checkbox',
  title,
  category: 'Selección & Entradas',
  description: desc,
  html: `<label class="mn-checkbox" data-cap="el"><input type="checkbox" ${inputAttrs} /><span>${label}</span></label>`,
  deepFocus: [0.22, 0.5],
  ...extra,
});

const radio = (key: string, title: string, desc: string, label: string, inputAttrs: string, steps: readonly CaptureStep[]): Specimen => ({
  id: `radio-${key}`,
  family: 'radio',
  title,
  category: 'Selección & Entradas',
  description: desc,
  html: `<label class="mn-radio" data-cap="el"><input type="radio" name="cap-r" ${inputAttrs} /><span>${label}</span></label>`,
  deepFocus: [0.22, 0.5],
  steps,
});

/* -------------------------------------------------------------------------- */
/* Switch                                                                      */
/* -------------------------------------------------------------------------- */

const switchSpec = (key: string | null, title: string, desc: string, html: string, steps: readonly CaptureStep[]): Specimen => ({
  id: key ? `switch-${key}` : 'switch',
  family: 'switch',
  title,
  category: 'Selección & Entradas',
  description: desc,
  html,
  maxFit: 8,
  steps,
});

const SWITCHES: Specimen[] = [
  switchSpec('off', 'Off', 'Switch apagado que alterna a on y vuelve.', `<label class="mn-switch" data-cap="el"><input type="checkbox" aria-label="Apagado" /></label>`, toggleSteps()),
  switchSpec('on', 'On', 'Switch encendido que alterna a off y vuelve.', `<label class="mn-switch" data-cap="el"><input type="checkbox" checked aria-label="Encendido" /></label>`, toggleSteps()),
  switchSpec('disabled-off', 'Disabled off', 'Switch deshabilitado en estado off.', `<label class="mn-switch" data-cap="el"><input type="checkbox" disabled aria-label="Deshabilitado apagado" /></label>`, []),
  switchSpec('disabled-on', 'Disabled on', 'Switch deshabilitado en estado on.', `<label class="mn-switch" data-cap="el"><input type="checkbox" checked disabled aria-label="Deshabilitado encendido" /></label>`, []),
  switchSpec('wc', 'Web Component', 'Switch <mn-switch> con ElementInternals.', `<mn-switch checked aria-label="Notificaciones" data-cap="el"></mn-switch>`, toggleSteps()),
];

/* -------------------------------------------------------------------------- */
/* Sliders & Slider v2                                                         */
/* -------------------------------------------------------------------------- */

const sliderSpec = (size: 's' | 'm' | 'xl'): Specimen => ({
  id: `slider-${size}`,
  family: 'slider',
  title: `Size ${size.toUpperCase()}`,
  category: 'Selección & Entradas',
  description: `Slider continuo M3E tamaño ${size.toUpperCase()} con pista activa, handle y burbuja.`,
  html: `
    <div style="inline-size:600px;padding-block:32px 10px" data-cap="wrap">
      <div class="mn-slider" data-mn-size="${size}" style="--_pct:50%" data-cap="el">
        <div class="mn-slider-track"><div class="mn-slider-active"></div><div class="mn-slider-inactive"></div></div>
        <div class="mn-slider-handle"></div>
        <output class="mn-slider-bubble">50</output>
        <input type="range" min="0" max="100" value="50" aria-label="Valor" />
      </div>
    </div>`,
  setup(root) {
    enhanceSlider(q(root, '[data-cap="el"]'));
  },
  steps: [
    { at: 650, type: 'drag', target: '[data-cap="el"]', from: [0.52, 0.55], to: [0.61, 0.55], duration: 650 },
    { at: 1750, type: 'drag', target: '[data-cap="el"]', from: [0.61, 0.55], to: [0.4, 0.55], duration: 700 },
  ],
});

const sliderRangeSpec = (
  key: 'range' | 'centered' | 'ticks',
  title: string,
  desc: string,
  setupFn: (el: HTMLElement) => void,
  steps: readonly CaptureStep[],
): Specimen => ({
  id: `slider-range-${key}`,
  family: 'slider-range',
  title,
  category: 'Selección & Entradas',
  description: desc,
  html: `<div style="inline-size:600px;padding-block:24px"><div class="mn-slider" data-mn-size="m" data-mn-manual data-cap="el"></div></div>`,
  setup(root) {
    setupFn(q(root, '[data-cap="el"]'));
  },
  steps,
});

/* -------------------------------------------------------------------------- */
/* Chips                                                                       */
/* -------------------------------------------------------------------------- */

const chipSpec = (key: string, title: string, desc: string, html: string, steps: readonly CaptureStep[], toggle = false): Specimen => ({
  id: `chips-${key}`,
  family: 'chips',
  title,
  category: 'Selección & Entradas',
  description: desc,
  html,
  setup(root) {
    if (!toggle) return;
    const chip = q<HTMLButtonElement>(root, '[data-cap="el"]');
    chip.addEventListener('click', () => {
      chip.setAttribute('aria-pressed', String(chip.getAttribute('aria-pressed') !== 'true'));
    });
  },
  steps,
});

const CHIPS: Specimen[] = [
  chipSpec('assist', 'Assist', 'Chip assist con ícono y etiqueta.', `<button type="button" class="mn-chip" data-cap="el">${ico('sparkles')}Assist</button>`, pressSteps()),
  chipSpec('filter', 'Filter (off)', 'Chip filter apagado que alterna a seleccionado.', `<button type="button" class="mn-chip" aria-pressed="false" data-cap="el">Filtro</button>`, toggleSteps(), true),
  chipSpec('filter-selected', 'Filter (selected)', 'Chip filter seleccionado con check y morph.', `<button type="button" class="mn-chip" aria-pressed="true" data-cap="el">${ico('check')}Filtro</button>`, toggleSteps(), true),
  chipSpec('elevated', 'Elevated', 'Chip elevated sin seleccionar.', `<button type="button" class="mn-chip" data-mn-elevated data-cap="el">${ico('palette')}Elevado</button>`, pressSteps()),
  chipSpec('elevated-selected', 'Elevated (selected)', 'Chip elevated seleccionado.', `<button type="button" class="mn-chip" data-mn-elevated aria-pressed="true" data-cap="el">${ico('check')}Elevado</button>`, toggleSteps(), true),
  chipSpec('input', 'Input', 'Chip de entrada con etiqueta y cierre.', `<button type="button" class="mn-chip" data-cap="el">Etiqueta ${ico('close', 18)}</button>`, pressSteps()),
  chipSpec('suggestion', 'Suggestion', 'Chip de sugerencia con ícono de búsqueda.', `<button type="button" class="mn-chip" aria-pressed="false" data-cap="el">${ico('search')}Sugerencia</button>`, toggleSteps(), true),
  chipSpec('disabled', 'Disabled', 'Chip deshabilitado.', `<button type="button" class="mn-chip" disabled data-cap="el">Deshabilitado</button>`, []),
];

/* -------------------------------------------------------------------------- */
/* Text Field                                                                  */
/* -------------------------------------------------------------------------- */

interface FieldDef {
  key: string;
  title: string;
  description: string;
  html: string;
  setup?: (root: HTMLElement) => void;
  steps: readonly CaptureStep[];
}

const FIELD_FOCUS: [number, number] = [0.3, 0.44];
const FIELD_DEEP: [number, number] = [0.16, 0.42];

const FIELDS: FieldDef[] = [
  {
    key: 'outlined',
    title: 'Outlined',
    description: 'Text field outlined vacío con label flotante, supporting text y contador; teclea en vivo.',
    html: `
      <form style="inline-size:380px" data-cap="form">
        <div class="mn-field" data-cap="el">
          <div class="mn-field-box">
            <input id="cap-f1" class="mn-field-input" placeholder=" " minlength="3" maxlength="24" data-cap="input" />
            <label class="mn-field-label" for="cap-f1">Nombre</label>
          </div>
          <div class="mn-field-supporting" style="display:flex;justify-content:space-between;gap:12px">
            <span>Mínimo 3 caracteres</span>
            <span class="mn-label-small" data-mn-counter>0 / 24</span>
          </div>
        </div>
      </form>`,
    setup(root) {
      enhanceForm(q<HTMLFormElement>(root, '[data-cap="form"]'));
    },
    steps: [
      { at: 650, type: 'click', target: '[data-cap="input"]', point: [0.18, 0.5], hold: 100 },
      { at: 1050, type: 'type', text: 'M3E', delay: 220 },
    ],
  },
  {
    key: 'with-icon',
    title: 'Outlined con ícono',
    description: 'Text field outlined con valor, ícono leading y label en el notch.',
    html: `
      <div class="mn-field" data-cap="el" style="inline-size:380px">
        <div class="mn-field-box">
          ${ico('search')}
          <input id="cap-f1b" class="mn-field-input" value="Material 3 Expressive" placeholder=" " data-cap="input" />
          <label class="mn-field-label" for="cap-f1b">Búsqueda</label>
        </div>
        <span class="mn-field-supporting">Label flotante en el notch</span>
      </div>`,
    steps: [
      { at: 550, type: 'hover', target: '[data-cap="el"]' },
      { at: 1100, type: 'click', target: '[data-cap="input"]', point: [0.2, 0.5], hold: 100 },
      { at: 2150, type: 'key', key: 'Tab' },
    ],
  },
  {
    key: 'filled',
    title: 'Filled',
    description: 'Text field variante filled con label interior flotante.',
    html: `
      <div class="mn-field" data-mn-variant="filled" data-cap="el" style="inline-size:380px">
        <div class="mn-field-box">
          <input id="cap-f2" type="email" class="mn-field-input" value="demo@example.com" placeholder=" " data-cap="input" />
          <label class="mn-field-label" for="cap-f2">Correo</label>
        </div>
        <span class="mn-field-supporting">Variante Filled</span>
      </div>`,
    steps: [
      { at: 550, type: 'hover', target: '[data-cap="el"]' },
      { at: 1100, type: 'click', target: '[data-cap="input"]', point: [0.2, 0.5], hold: 100 },
      { at: 2150, type: 'key', key: 'Tab' },
    ],
  },
  {
    key: 'error',
    title: 'Error',
    description: 'Text field en estado de error con borde y supporting destructivo.',
    html: `
      <div class="mn-field" data-mn-error data-cap="el" style="inline-size:380px">
        <div class="mn-field-box">
          <input id="cap-f3" class="mn-field-input" value="valor inválido" placeholder=" " data-cap="input" />
          <label class="mn-field-label" for="cap-f3">Código postal</label>
        </div>
        <span class="mn-field-supporting">Este formato no es válido</span>
      </div>`,
    steps: [
      { at: 550, type: 'hover', target: '[data-cap="el"]' },
      { at: 1100, type: 'click', target: '[data-cap="input"]', point: [0.2, 0.5], hold: 100 },
      { at: 2150, type: 'key', key: 'Tab' },
    ],
  },
  {
    key: 'disabled',
    title: 'Disabled',
    description: 'Text field outlined deshabilitado.',
    html: `
      <div class="mn-field" data-cap="el" style="inline-size:380px">
        <div class="mn-field-box">
          <input id="cap-f3b" class="mn-field-input" value="Solo lectura" disabled placeholder=" " />
          <label class="mn-field-label" for="cap-f3b">Deshabilitado</label>
        </div>
      </div>`,
    steps: [],
  },
  {
    key: 'select',
    title: 'Select (filled)',
    description: 'Text field filled con select nativo de variantes HCT.',
    html: `
      <div class="mn-field" data-mn-variant="filled" data-cap="el" style="inline-size:380px">
        <div class="mn-field-box">
          <select id="cap-f4" class="mn-field-input">
            <option value="expressive">Expressive</option>
            <option value="vibrant">Vibrant</option>
            <option value="tonal-spot">Tonal Spot</option>
          </select>
          <label class="mn-field-label" for="cap-f4">Variante</label>
        </div>
      </div>`,
    steps: [{ at: 700, type: 'hover', target: '[data-cap="el"]' }],
  },
];

/* -------------------------------------------------------------------------- */
/* Search (bar / view)                                                         */
/* -------------------------------------------------------------------------- */

const SEARCH_RESULTS = ['Button Expressive', 'Circular Wavy Progress', 'Date Picker', 'Scroll Field', 'Swipe Reveal'];

/* -------------------------------------------------------------------------- */
/* Catalog                                                                     */
/* -------------------------------------------------------------------------- */

export const INPUT_SPECIMENS: readonly Specimen[] = [
  checkbox('unchecked', 'Unchecked', 'Checkbox sin marcar que alterna checked/unchecked.', 'Notas', '', { steps: toggleSteps() }),
  checkbox('checked', 'Checked', 'Checkbox marcado que alterna unchecked/checked.', 'Tareas', 'checked', { steps: toggleSteps() }),
  checkbox('indeterminate', 'Indeterminate', 'Checkbox en estado indeterminado nativo.', 'Parcial', '', {
    setup(root) {
      q<HTMLInputElement>(root, 'input').indeterminate = true;
    },
    steps: toggleSteps(),
  }),
  checkbox('disabled', 'Disabled', 'Checkbox deshabilitado sin marcar.', 'Deshabilitado', 'disabled', { steps: [] }),
  checkbox('disabled-checked', 'Disabled checked', 'Checkbox deshabilitado marcado.', 'Fijo', 'checked disabled', { steps: [] }),

  radio('selected', 'Selected', 'Radio button seleccionado.', 'Expressive', 'checked', [
    { at: 450, type: 'hover', target: '[data-cap="el"]' },
    { at: 1100, type: 'click', target: '[data-cap="el"]', hold: 140 },
    { at: 2150, type: 'move', to: AWAY },
  ]),
  radio('unselected', 'Unselected', 'Radio button sin seleccionar que se selecciona al pulsar.', 'Standard', '', [
    { at: 450, type: 'hover', target: '[data-cap="el"]' },
    { at: 1100, type: 'click', target: '[data-cap="el"]', hold: 140 },
    { at: 2150, type: 'move', to: AWAY },
  ]),
  radio('disabled', 'Disabled', 'Radio button deshabilitado.', 'Deshabilitado', 'disabled', []),

  ...SWITCHES,

  sliderSpec('s'),
  sliderSpec('m'),
  sliderSpec('xl'),

  sliderRangeSpec('range', 'Range (dual-thumb)', 'Slider de rango con dos tiradores que no se cruzan.', (el) => {
    enhanceSlider(el, { mode: 'range', min: 0, max: 100, valueStart: 32, valueEnd: 52 });
  }, [{ at: 650, type: 'drag', target: '[data-cap="el"]', from: [0.54, 0.5], to: [0.62, 0.5], duration: 750 }]),
  sliderRangeSpec('centered', 'Centered', 'Slider bidireccional centrado en cero.', (el) => {
    enhanceSlider(el, { mode: 'centered', min: -50, max: 50, value: 5 });
  }, [{ at: 650, type: 'drag', target: '[data-cap="el"]', from: [0.56, 0.5], to: [0.4, 0.5], duration: 800 }]),
  sliderRangeSpec('ticks', 'Discrete ticks', 'Slider discreto con marcas y paso 10.', (el) => {
    enhanceSlider(el, { min: 0, max: 100, step: 10, value: 60, ticks: true });
  }, [{ at: 650, type: 'drag', target: '[data-cap="el"]', from: [0.61, 0.5], to: [0.42, 0.5], duration: 750 }]),

  ...CHIPS,

  ...FIELDS.map((f): Specimen => ({
    id: `text-field-${f.key}`,
    family: 'text-field',
    title: f.title,
    category: 'Selección & Entradas',
    description: f.description,
    html: f.html,
    setup: f.setup,
    focus: FIELD_FOCUS,
    deepFocus: FIELD_DEEP,
    steps: f.steps,
  })),

  {
    id: 'search-bar',
    family: 'search',
    title: 'Search Bar',
    category: 'Selección & Entradas',
    description: 'Search bar pill con ícono y campo de búsqueda; escribe en vivo.',
    html: `
      <label class="mn-search-bar" style="inline-size:560px" data-cap="el">
        ${ico('search')}
        <input type="search" placeholder="Buscar en el catálogo…" aria-label="Buscar" data-cap="input" />
      </label>`,
    focus: [0.32, 0.5],
    deepFocus: [0.21, 0.5],
    steps: [
      { at: 420, type: 'hover', target: '[data-cap="el"]' },
      { at: 900, type: 'click', target: '[data-cap="input"]', point: [0.25, 0.5], hold: 100 },
      { at: 1250, type: 'type', text: 'Material', delay: 130 },
    ],
  },
  {
    id: 'search-view',
    family: 'search',
    title: 'Search View',
    category: 'Selección & Entradas',
    description: 'Search View docked con búsqueda que filtra resultados en vivo.',
    html: `
      <div class="mn-search-view" data-cap="el" style="margin:0;inline-size:640px">
        <div class="mn-search-view-header">
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Volver">${ico('arrowBack')}</button>
          <input type="search" placeholder="Escribe para filtrar…" aria-label="Filtrar resultados" data-cap="input" />
          <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-clear aria-label="Limpiar búsqueda" hidden>${ico('close')}</button>
        </div>
        <div class="mn-search-view-results">
          ${SEARCH_RESULTS.map((item) => `<button type="button" class="mn-menu-item">${ico('search')}${item}</button>`).join('')}
        </div>
      </div>`,
    focus: [0.22, 0.13],
    deepFocus: [0.2, 0.13],
    setup: (root) => enhanceSearchView(q(root, '[data-cap="el"]')),
    steps: [
      { at: 950, type: 'click', target: '[data-cap="input"]', point: [0.16, 0.5], hold: 100 },
      { at: 1250, type: 'type', text: 'picker', delay: 180 },
    ],
  },

  {
    id: 'combobox',
    family: 'combobox',
    title: 'Combobox',
    category: 'Selección & Entradas',
    description: 'Combobox ARIA 1.2: field con label flotante y listbox abierto con opciones.',
    html: `
      <div class="mn-combobox" style="inline-size:420px" data-cap="el">
        <div class="mn-field">
          <div class="mn-field-box">
            <input id="cap-cb-input" class="mn-field-input" value="React 19" placeholder=" " autocomplete="off" data-cap="input" />
            <label class="mn-field-label" for="cap-cb-input">Tecnología</label>
          </div>
        </div>
        <div class="mn-listbox" role="listbox" aria-label="Tecnologías" data-cap="list" style="display:flex;opacity:1;scale:1 1;position:relative;margin-block-start:8px;max-block-size:none">
          ${['React 19', 'Vue 3', 'Svelte 5', 'SolidJS', 'Astro', 'Bun Fullstack']
            .map((it, i) => `<div class="mn-option" role="option" aria-selected="${i === 0}" data-cap="opt-${i}">${it}</div>`)
            .join('')}
        </div>
      </div>`,
    focusSelector: '[data-cap="list"]',
    setup(root) {
      const input = q<HTMLInputElement>(root, '[data-cap="input"]');
      const list = q(root, '[data-cap="list"]');
      const options = qa<HTMLElement>(list, '.mn-option');
      const select = (opt: HTMLElement) => {
        options.forEach((o) => o.setAttribute('aria-selected', String(o === opt)));
        input.value = opt.textContent ?? '';
      };
      options.forEach((opt) => opt.addEventListener('click', () => select(opt)));
    },
    steps: [
      { at: 500, type: 'hover', target: '[data-cap="opt-1"]' },
      { at: 1050, type: 'click', target: '[data-cap="opt-2"]', hold: 120 },
      { at: 1900, type: 'click', target: '[data-cap="opt-1"]', hold: 120 },
    ],
  },

  {
    id: 'select',
    family: 'select',
    title: 'Select',
    category: 'Selección & Entradas',
    description: 'Select M3E: campo relleno con su lista abierta y una opción elegida.',
    html: `
      <div class="mn-select" data-mn-manual data-mn-filled data-mn-open style="inline-size:360px" data-cap="el">
        <div class="mn-field" data-mn-manual data-mn-variant="filled" data-mn-filled>
          <div class="mn-field-box">
            <button type="button" class="mn-field-input mn-select-trigger" role="combobox" aria-expanded="true" aria-controls="cap-sel-list" aria-label="Envío"><span class="mn-select-value" data-cap="value">Normal · 3 días</span>${ico('chevronDown', 24).replace('<svg', '<svg class="mn-select-arrow"')}</button>
            <span class="mn-field-label" aria-hidden="true">Envío</span>
          </div>
        </div>
        <div id="cap-sel-list" class="mn-listbox" role="listbox" aria-label="Envío" data-cap="list" style="display:flex;opacity:1;scale:1 1;position:relative;margin-block-start:4px;max-block-size:none">
          ${['Normal · 3 días', 'Rápido · mañana', 'Recoger en tienda']
            .map((it, i) => `<div class="mn-option" role="option" aria-selected="${i === 0}" data-cap="opt-${i}">${it}</div>`)
            .join('')}
        </div>
      </div>`,
    focusSelector: '[data-cap="list"]',
    setup(root) {
      const options = qa<HTMLElement>(root, '.mn-option');
      const value = q(root, '[data-cap="value"]');
      options.forEach((opt) =>
        opt.addEventListener('click', () => {
          options.forEach((o) => o.setAttribute('aria-selected', String(o === opt)));
          value.textContent = opt.textContent;
        }),
      );
    },
    steps: [
      { at: 500, type: 'hover', target: '[data-cap="opt-1"]' },
      { at: 1050, type: 'click', target: '[data-cap="opt-1"]', hold: 120 },
    ],
  },

  {
    id: 'number-field',
    family: 'number-field',
    title: 'Number field',
    category: 'Selección & Entradas',
    description: 'Campo de número con el importe como se escribe en España.',
    html: `
      <div class="mn-number-field" data-mn-manual style="inline-size:320px" data-cap="el">
        <div class="mn-field"><div class="mn-field-box">
          <input class="mn-field-input" type="number" id="cap-number" min="0" step="0.01" value="1234.5" />
          <label class="mn-field-label" for="cap-number">Precio</label>
        </div></div>
      </div>`,
    setup(root) {
      enhanceNumberField(q(root, '[data-cap="el"]'), { locale: 'es', currency: 'EUR', increment: 50 });
    },
    steps: [
      { at: 600, type: 'click', target: '[data-cap="el"] button:last-of-type', hold: 100 },
      { at: 1200, type: 'click', target: '[data-cap="el"] button:last-of-type', hold: 100 },
      { at: 2100, type: 'move', to: AWAY },
    ],
  },
  {
    id: 'masked-field',
    family: 'masked-field',
    title: 'Masked field',
    category: 'Selección & Entradas',
    description: 'Campo que da forma al teléfono según se escribe.',
    html: `
      <div class="mn-field" style="inline-size:320px" data-cap="el"><div class="mn-field-box">
        <input class="mn-field-input" type="tel" id="cap-mask" placeholder=" " data-mn-manual />
        <label class="mn-field-label" for="cap-mask">Teléfono</label>
      </div></div>`,
    setup(root) {
      enhanceMaskedField(q(root, 'input'), { mask: '000 000 000' });
    },
    steps: [
      { at: 500, type: 'click', target: '[data-cap="el"] input', hold: 100 },
      { at: 900, type: 'type', text: '612345678', delay: 150 },
    ],
  },
  {
    id: 'otp-input',
    family: 'otp-input',
    title: 'Código de verificación',
    category: 'Selección & Entradas',
    description: 'Código de seis cifras con tres casillas llenas.',
    html: `<mn-otp-input label="Código" value="284" data-cap="el"></mn-otp-input>`,
    steps: [
      { at: 600, type: 'click', target: '[data-cap="el"] input:nth-of-type(4)', hold: 100 },
      { at: 1000, type: 'type', text: '619', delay: 220 },
    ],
  },
];
