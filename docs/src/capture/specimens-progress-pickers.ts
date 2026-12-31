/** Progress, media and pickers. */

import {
  enhanceCarousel,
  enhanceDateField,
  enhanceDatePicker,
  enhanceLoadingIndicator,
  enhanceSeekbar,
  enhanceScrollField,
  enhanceSwipeReveal,
  enhanceTimePicker,
  enhanceProgress,
} from '@moni-labs/ui';
import { gradientDataUri, ico, q, qa } from './helpers.ts';
import type { FamilyDef, Specimen } from './types.ts';

export const PROGRESS_PICKER_FAMILIES: readonly FamilyDef[] = [
  { id: 'loading-indicator', title: 'Loading Indicator', category: 'Progreso & Media', description: 'Un elemento por espécimen: uncontained/contained y Web Components.' },
  { id: 'progress', title: 'Progress', category: 'Progreso & Media', description: 'Un elemento por espécimen: lineal y wavy thin (4px)/thick (8px), porcentaje, indeterminadas y circular flat/wavy.' },
  { id: 'seekbar', title: 'Wavy Media Seekbar', category: 'Progreso & Media', description: 'Un elemento por espécimen: playing (onda activa) y paused (aplanada).' },
  { id: 'date-picker', title: 'Date Picker Calendar', category: 'Pickers & Gestos', description: 'Un elemento por espécimen: modo single y modo range.' },
  { id: 'date-field', title: 'Date Field', category: 'Pickers & Gestos', description: 'Campo que se escribe, con el calendario que cuelga de él.' },
  { id: 'time-picker', title: 'Time Picker Dial', category: 'Pickers & Gestos', description: 'Un elemento por espécimen: dial 12h y dial 24h.' },
  { id: 'scroll-field', title: 'Scroll Field', category: 'Pickers & Gestos', description: 'Un elemento por espécimen: hora, minuto y periodo.' },
  { id: 'carousel', title: 'Carousel', category: 'Pickers & Gestos', description: 'Carousel multi-browse con slides y arrastre con snap.' },
  { id: 'swipe-reveal', title: 'Swipe Reveal', category: 'Pickers & Gestos', description: 'Fila deslizable que revela acciones leading/trailing.' },
];

const loadingIndicator = (key: string, title: string, desc: string, html: string, maxFit?: number, useEnhancer = true): Specimen => ({
  id: `loading-indicator-${key}`,
  family: 'loading-indicator',
  title,
  category: 'Progreso & Media',
  description: desc,
  html,
  maxFit,
  setup(root) {
    if (!useEnhancer) return;
    qa(root, '.mn-loading-indicator').forEach((el) => enhanceLoadingIndicator(el));
  },
  steps: [],
});

const progressBar = (key: string, title: string, desc: string, html: string, maxFit?: number, setup?: (root: HTMLElement) => void): Specimen => ({
  id: `progress-${key}`,
  family: 'progress',
  title,
  category: 'Progreso & Media',
  description: desc,
  html,
  maxFit,
  setup,
  steps: [],
});

export const PROGRESS_PICKER_SPECIMENS: readonly Specimen[] = [
  /* -------------------------- Loading Indicator ------------------------ */
  loadingIndicator(
    'uncontained',
    'Uncontained (48dp)',
    'Loading indicator uncontained de 48dp con morph continuo de 7 formas.',
    `<div class="mn-loading-indicator" role="progressbar" aria-label="Cargando" data-cap="el"><span class="mn-loading-indicator-shape"></span></div>`,
  ),
  loadingIndicator(
    'contained',
    'Contained (48dp)',
    'Loading indicator contained de 48dp sobre superficie container.',
    `<div class="mn-loading-indicator" data-mn-contained role="progressbar" aria-label="Cargando" data-cap="el"><span class="mn-loading-indicator-shape"></span></div>`,
  ),
  loadingIndicator(
    'wc-contained',
    'Web Component contained (88dp)',
    'Loading indicator <mn-loading-indicator contained> de 88dp.',
    `<mn-loading-indicator contained size="88px"></mn-loading-indicator>`,
    3,
    false,
  ),
  loadingIndicator(
    'wc-uncontained',
    'Web Component uncontained (88dp)',
    'Loading indicator <mn-loading-indicator> uncontained de 88dp.',
    `<mn-loading-indicator size="88px"></mn-loading-indicator>`,
    3,
    false,
  ),

  /* ------------------------------ Progress ----------------------------- */
  progressBar(
    'linear',
    'Linear (flat, 64%)',
    'Progress lineal determinate de 4dp con valor 64%.',
    `<div class="mn-progress" style="--_value:0.64;inline-size:660px" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" data-cap="el"><div class="mn-progress-active"></div><div class="mn-progress-track"></div></div>`,
  ),
  progressBar(
    'thick',
    'Linear thick (64%)',
    'Progress lineal determinate thick de 8dp con valor 64%.',
    `<div class="mn-progress" data-mn-thick style="--_value:0.64;inline-size:660px" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" data-cap="el"><div class="mn-progress-active"></div><div class="mn-progress-track"></div></div>`,
  ),
  progressBar(
    'indeterminate',
    'Linear indeterminate',
    'Progress lineal indeterminada en animación continua.',
    `<div class="mn-progress" data-mn-indeterminate role="progressbar" data-cap="el" style="inline-size:660px"><div class="mn-progress-active"></div><div class="mn-progress-track"></div></div>`,
  ),
  progressBar(
    'wavy',
    'Linear wavy thin (64%)',
    'Progress wavy SVG thin (trazo 4px, 12px alto) determinate con valor 64%.',
    `<div class="mn-progress-wavy" data-mn-value="64" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" data-cap="el" style="inline-size:660px"></div>`,
    undefined,
    (root) => {
      enhanceProgress(q(root, '[data-cap="el"]'));
    },
  ),
  progressBar(
    'wavy-thick',
    'Linear wavy thick (64% + label)',
    'Progress wavy SVG thick (trazo 8px, 24px alto, amplitud 6px) con porcentaje 64% bajo el extremo final.',
    `<div class="mn-progress-wavy" data-mn-thick data-mn-show-value data-mn-value="64" role="progressbar" aria-valuenow="64" aria-valuemin="0" aria-valuemax="100" data-cap="el" style="inline-size:660px"></div>`,
    undefined,
    (root) => {
      enhanceProgress(q(root, '[data-cap="el"]'));
    },
  ),
  progressBar(
    'wavy-indeterminate',
    'Linear wavy indeterminate (thin)',
    'Progress wavy SVG indeterminado con onda animada de λ=20px y amplitud 3px.',
    `<div class="mn-progress-wavy" data-mn-indeterminate role="progressbar" data-cap="el" style="inline-size:660px"></div>`,
    undefined,
    (root) => {
      enhanceProgress(q(root, '[data-cap="el"]'));
    },
  ),
  progressBar(
    'circular',
    'Circular wavy thin determinate (64%)',
    'Circular wavy thin (48px, trazo 4px, 9 lóbulos) determinate con valor 64%.',
    `<mn-progress variant="circular" wavy value="64" max="100" size="88px" data-cap="el"></mn-progress>`,
    3,
  ),
  progressBar(
    'circular-thick',
    'Circular flat thick (64% + label)',
    'Circular flat (64px) thick con porcentaje 64% centrado dentro del anillo.',
    `<div class="mn-progress-circular" data-mn-thick data-mn-show-value data-mn-value="64" data-cap="el"></div>`,
    undefined,
    (root) => {
      enhanceProgress(q(root, '[data-cap="el"]'));
    },
  ),
  progressBar(
    'circular-wavy-thin',
    'Circular wavy thin (64%)',
    'Circular wavy thin (48px, trazo 4px, 9 lóbulos) determinate con valor 64%.',
    `<mn-progress variant="circular" wavy value="64" max="100" size="88px" data-cap="el"></mn-progress>`,
    3,
  ),
  progressBar(
    'circular-wavy-thick',
    'Circular wavy thick (64% + label)',
    'Circular wavy thick (trazo 8px, amplitud 1.6px) con porcentaje 64% centrado.',
    `<mn-progress variant="circular" wavy value="64" max="100" thick show-value size="88px" data-cap="el"></mn-progress>`,
    3,
  ),
  progressBar(
    'circular-indeterminate',
    'Circular wavy indeterminate',
    'Circular wavy progress indeterminado (88px) en animación continua.',
    `<mn-progress variant="circular" wavy indeterminate size="88px" data-cap="el"></mn-progress>`,
    3,
  ),

  /* ------------------------------ Seekbar ------------------------------ */
  {
    id: 'seekbar-playing',
    family: 'seekbar',
    title: 'Playing',
    category: 'Progreso & Media',
    description: 'Seekbar con onda activa, buffer y handle (54 / 180).',
    html: `<div class="mn-seekbar" data-mn-playing data-mn-value="54" data-mn-max="180" data-mn-buffered="132" data-mn-manual data-cap="el" style="inline-size:640px"></div>`,
    focus: [0.35, 0.5],
    setup(root) {
      enhanceSeekbar(q(root, '[data-cap="el"]'), { playing: true, value: 54, max: 180, buffered: 132 });
    },
    steps: [
      { at: 650, type: 'drag', target: '[data-cap="el"]', from: [0.3, 0.5], to: [0.46, 0.5], duration: 750 },
      { at: 1700, type: 'drag', target: '[data-cap="el"]', from: [0.46, 0.5], to: [0.25, 0.5], duration: 650 },
    ],
  },
  {
    id: 'seekbar-paused',
    family: 'seekbar',
    title: 'Paused',
    category: 'Progreso & Media',
    description: 'Seekbar en pausa con onda aplanada (96 / 180) y scrub por clic.',
    html: `<div class="mn-seekbar" data-mn-value="96" data-mn-max="180" data-mn-buffered="150" data-mn-manual data-cap="el" style="inline-size:640px"></div>`,
    focus: [0.45, 0.5],
    setup(root) {
      enhanceSeekbar(q(root, '[data-cap="el"]'), { playing: false, value: 96, max: 180, buffered: 150 });
    },
    steps: [
      { at: 750, type: 'click', target: '[data-cap="el"]', point: [0.35, 0.5], hold: 160 },
      { at: 1800, type: 'click', target: '[data-cap="el"]', point: [0.56, 0.5], hold: 160 },
    ],
  },

  /* ---------------------------- Date Picker ---------------------------- */
  {
    id: 'date-picker-single',
    family: 'date-picker',
    title: 'Single',
    category: 'Pickers & Gestos',
    description: 'Calendario mensual en modo selección simple (42 celdas).',
    html: `<div class="mn-date-picker" data-cap="el"></div>`,
    setup(root) {
      enhanceDatePicker(q(root, '[data-cap="el"]'), { mode: 'single' });
    },
    steps: [
      { at: 750, type: 'click', target: '[data-cap="el"] .mn-date-picker-cell:not([data-mn-outside]):text-is("15")', hold: 100 },
      { at: 1700, type: 'click', target: '[data-cap="el"] .mn-date-picker-cell:not([data-mn-outside]):text-is("10")', hold: 100 },
    ],
  },
  {
    id: 'date-picker-range',
    family: 'date-picker',
    title: 'Range',
    category: 'Pickers & Gestos',
    description: 'Calendario mensual en modo rango con selección inicio/fin.',
    html: `<div class="mn-date-picker" data-cap="el"></div>`,
    setup(root) {
      enhanceDatePicker(q(root, '[data-cap="el"]'), { mode: 'range' });
    },
    steps: [
      { at: 750, type: 'click', target: '[data-cap="el"] .mn-date-picker-cell:not([data-mn-outside]):text-is("15")', hold: 100 },
      { at: 1750, type: 'click', target: '[data-cap="el"] .mn-date-picker-cell:not([data-mn-outside]):text-is("17")', hold: 100 },
    ],
  },

  {
    id: 'date-field',
    family: 'date-field',
    title: 'Date field',
    category: 'Pickers & Gestos',
    description: 'Campo de fecha que abre su calendario y muestra el día elegido.',
    html: `
      <div class="mn-date-field" data-mn-manual style="inline-size:360px;block-size:500px" data-cap="el">
        <div class="mn-field"><div class="mn-field-box">
          <input class="mn-field-input" type="date" id="cap-date" value="2026-12-21" />
          <label class="mn-field-label" for="cap-date">Fecha</label>
        </div></div>
      </div>`,
    setup(root) {
      enhanceDateField(q(root, '[data-cap="el"]'), { locale: 'es' });
    },
    steps: [
      { at: 600, type: 'click', target: '[data-cap="el"] [popovertarget]', hold: 100 },
      { at: 1900, type: 'click', target: '[data-cap="el"] .mn-date-picker-cell:not([data-mn-outside]):text-is("24")', hold: 100 },
    ],
  },

  /* ---------------------------- Time Picker ---------------------------- */
  {
    id: 'time-picker-12h',
    family: 'time-picker',
    title: 'Dial 12h',
    category: 'Pickers & Gestos',
    description: 'Reloj 12h (09:30) con dial horario/minutero, selector y periodo AM/PM.',
    html: `<div class="mn-time-picker" data-cap="el"></div>`,
    setup(root) {
      enhanceTimePicker(q(root, '[data-cap="el"]'), { value: '09:30' });
    },
    steps: [
      { at: 650, type: 'drag', target: '[data-cap="el"] .mn-dial-face', from: [0.5, 0.3], to: [0.84, 0.31], duration: 650 },
      { at: 1850, type: 'drag', target: '[data-cap="el"] .mn-dial-face', from: [0.5, 0.3], to: [0.5, 0.66], duration: 550 },
    ],
  },
  {
    id: 'time-picker-24h',
    family: 'time-picker',
    title: 'Dial 24h',
    category: 'Pickers & Gestos',
    description: 'Reloj 24h (18:45) con anillos exterior (00–11) e interior (12–23).',
    html: `<div class="mn-time-picker" data-cap="el"></div>`,
    setup(root) {
      enhanceTimePicker(q(root, '[data-cap="el"]'), { value: '18:45', is24h: true });
    },
    steps: [
      { at: 650, type: 'drag', target: '[data-cap="el"] .mn-dial-face', from: [0.5, 0.3], to: [0.73, 0.5], duration: 650 },
      { at: 1850, type: 'drag', target: '[data-cap="el"] .mn-dial-face', from: [0.5, 0.3], to: [0.5, 0.66], duration: 550 },
    ],
  },

  /* ---------------------------- Scroll Field --------------------------- */
  {
    id: 'scroll-field-hour',
    family: 'scroll-field',
    title: 'Hour',
    category: 'Pickers & Gestos',
    description: 'Scroll field de horas (01–12) con lista virtualizada de 5 filas.',
    html: `<div class="mn-scroll-field" aria-label="Hora" data-cap="el" style="inline-size:112px"></div>`,
    setup(root) {
      enhanceScrollField(q(root, '[data-cap="el"]'), {
        items: Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')),
        index: 8,
      });
    },
    steps: [{ at: 700, type: 'wheel', target: '[data-cap="el"]', deltaY: 240 }],
  },
  {
    id: 'scroll-field-minute',
    family: 'scroll-field',
    title: 'Minute',
    category: 'Pickers & Gestos',
    description: 'Scroll field de minutos (00/15/30/45) con rueda.',
    html: `<div class="mn-scroll-field" aria-label="Minuto" data-cap="el" style="inline-size:112px"></div>`,
    setup(root) {
      enhanceScrollField(q(root, '[data-cap="el"]'), { items: ['00', '15', '30', '45'], index: 2 });
    },
    steps: [{ at: 700, type: 'wheel', target: '[data-cap="el"]', deltaY: 160 }],
  },
  {
    id: 'scroll-field-period',
    family: 'scroll-field',
    title: 'Period',
    category: 'Pickers & Gestos',
    description: 'Scroll field de periodo (AM/PM) sin loop.',
    html: `<div class="mn-scroll-field" aria-label="Periodo" data-cap="el" style="inline-size:112px"></div>`,
    setup(root) {
      enhanceScrollField(q(root, '[data-cap="el"]'), { items: ['AM', 'PM'], index: 0, loop: false });
    },
    steps: [{ at: 700, type: 'wheel', target: '[data-cap="el"]', deltaY: 160 }],
  },

  /* ------------------------------ Carousel ----------------------------- */
  {
    id: 'carousel',
    family: 'carousel',
    title: 'Multi-browse',
    category: 'Pickers & Gestos',
    description: 'Carousel multi-browse con 7 slides, morphing continuo de keylines, arrastre 1:1 e inercia con resorte.',
    html: `
      <div class="mn-carousel" data-mn-variant="multi-browse" data-mn-manual data-cap="el" style="inline-size:1080px">
        <div class="mn-carousel-track">
          ${(
            [
              ['Expressive', '#6750A4', '#B58392'],
              ['Springs', '#006874', '#4A6363'],
              ['35 Shapes', '#8E4E00', '#D84315'],
              ['WCAG 2.2', '#1B5E20', '#00695C'],
              ['Zero-JS', '#3949AB', '#7B1FA2'],
              ['Momentum', '#AD1457', '#F4511E'],
              ['Keylines', '#0277BD', '#00838F'],
            ] as const
          )
            .map(
              ([label, c1, c2]) =>
                `<div class="mn-carousel-item"><img class="mn-carousel-media" src="${gradientDataUri(label, c1, c2)}" alt="${label}" draggable="false" /><div class="mn-carousel-caption"><strong>${label}</strong></div></div>`,
            )
            .join('')}
        </div>
      </div>`,
    setup(root) {
      enhanceCarousel(q(root, '[data-cap="el"]'), { variant: 'multi-browse' });
    },
    steps: [
      { at: 650, type: 'drag', target: '[data-cap="el"]', from: [0.78, 0.45], to: [0.22, 0.45], duration: 550 },
      { at: 1850, type: 'drag', target: '[data-cap="el"]', from: [0.3, 0.45], to: [0.74, 0.45], duration: 500 },
    ],
  },

  /* ---------------------------- Swipe Reveal --------------------------- */
  {
    id: 'swipe-reveal',
    family: 'swipe-reveal',
    title: 'Swipe Reveal',
    category: 'Pickers & Gestos',
    description: 'Fila con acciones leading (Archivar) y trailing destructiva (Eliminar) al deslizar.',
    html: `
      <div class="mn-swipe-reveal" data-mn-manual data-cap="el" style="inline-size:640px">
        <div class="mn-swipe-actions" data-mn-side="leading">
          <button type="button" class="mn-swipe-action" data-mn-action="Archivar">${ico('copy')}Archivar</button>
        </div>
        <div class="mn-swipe-actions" data-mn-side="trailing">
          <button type="button" class="mn-swipe-action" data-mn-destructive data-mn-action="Eliminar" data-cap="swipe-delete">${ico('close')}Eliminar</button>
        </div>
        <div class="mn-swipe-content" data-cap="swipe-content">
          <div class="mn-list-item">
            ${ico('sparkles')}
            <div class="mn-list-item-body">
              <span class="mn-list-item-headline">Notificación</span>
              <span class="mn-list-item-supporting">Desliza para archivar o eliminar</span>
            </div>
            <span class="mn-badge">Nuevo</span>
          </div>
        </div>
      </div>`,
    focus: [0.62, 0.5],
    deepFocus: [0.875, 0.5],
    setup(root) {
      enhanceSwipeReveal(q(root, '[data-cap="el"]'));
    },
    steps: [{ at: 800, type: 'drag', target: '[data-cap="swipe-content"]', from: [0.9, 0.5], to: [0.75, 0.5], duration: 850 }],
  },
];
