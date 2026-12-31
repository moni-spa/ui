/**
 * Home / Landing page (`route: ''`):
 * - Split Hero (500–520px desktop, compact mobile): clean typographic left panel | curved-wave floating Install & Live Preview card
 * - Centered 3-pill quick action strip
 * - Open 3×2 numbered editorial grid (01–06) directly on clean canvas
 * - 3×3 expressive components showcase grid (borderless lilac previews, ZERO nested mini-app boxes)
 * - 2-column Compatible Stacks switcher (3×2 interactive framework tiles | live syntax-highlighted snippet)
 * - 2-column Lightweight modular CSS section (import snippet + real gzip metrics | 6-row bundle table)
 * - 3-column closing band (01 / Explore · 02 / Customize · 03 / Ship)
 */

import { showSnackbar, type M3EShapeName } from '../../../packages/core/src/index.ts';
import { icon, ICONS } from '../icons.ts';
import { kb, VERSION } from './facts.ts';
import { highlightCode } from './highlight.ts';
import { isEnglish } from './i18n.ts';
import { heroBackdrop } from './media.ts';
import { escapeHtml, flashCopiedButton, formatCodeForPrefix, routeHref } from './templates.ts';
import type { DocPage } from './types.ts';

const HERO_SHAPE_CYCLE: readonly M3EShapeName[] = [
  'soft-burst',
  'cookie-9',
  'clover-4',
  'flower',
  'sunny',
  'puffy',
  'heart',
  'gem',
];

type PackageManagerId = 'bun' | 'npm' | 'pnpm' | 'yarn';

const PM_COMMANDS: Readonly<Record<PackageManagerId, string>> = {
  bun: 'bun add @moni-labs/ui @moni-labs/ui-elements',
  npm: 'npm install @moni-labs/ui @moni-labs/ui-elements',
  pnpm: 'pnpm add @moni-labs/ui @moni-labs/ui-elements',
  yarn: 'yarn add @moni-labs/ui @moni-labs/ui-elements',
};

type FrameworkTileId = 'html' | 'js' | 'wc' | 'react' | 'vue' | 'svelte';

interface FrameworkTileDef {
  readonly id: FrameworkTileId;
  readonly label: string;
  readonly lang: string;
  readonly badge: string;
  readonly badgeBg: string;
  readonly badgeFg: string;
  readonly code: (en: boolean) => string;
}

const FRAMEWORK_TILES: readonly FrameworkTileDef[] = [
  {
    id: 'html',
    label: 'HTML / CSS',
    lang: 'HTML',
    badge: '<>',
    badgeBg: 'light-dark(#ffe2d6, #4a2a1e)',
    badgeFg: 'light-dark(#b54418, #ffb596)',
    code: (en) =>
      en
        ? `<link rel="stylesheet" href="@moni-labs/ui/styles" />

<button class="mn-button" data-mn-variant="filled">Save</button>
<label class="mn-switch"><input type="checkbox" checked /> Sync</label>`
        : `<link rel="stylesheet" href="@moni-labs/ui/styles" />

<button class="mn-button" data-mn-variant="filled">Guardar</button>
<label class="mn-switch"><input type="checkbox" checked /> Activo</label>`,
  },
  {
    id: 'js',
    label: 'JS Enhancers',
    lang: 'TS',
    badge: 'JS',
    badgeBg: 'light-dark(#fff0a6, #443b12)',
    badgeFg: 'light-dark(#594b00, #ffe77a)',
    code: (en) =>
      en
        ? `import '@moni-labs/ui/styles';
import { enhanceAll, showSnackbar } from '@moni-labs/ui';

const dispose = enhanceAll(document.body);
showSnackbar('Ready with zero framework', { closeButton: true });`
        : `import '@moni-labs/ui/styles';
import { enhanceAll, showSnackbar } from '@moni-labs/ui';

const dispose = enhanceAll(document.body);
showSnackbar('Listo sin framework', { closeButton: true });`,
  },
  {
    id: 'wc',
    label: 'Web Components',
    lang: 'TS',
    badge: 'WC',
    badgeBg: 'light-dark(#d8f1f8, #163945)',
    badgeFg: 'light-dark(#005d73, #80daf0)',
    code: () =>
      `import '@moni-labs/ui/styles';
import { defineElements } from '@moni-labs/ui-elements';

defineElements({ include: ['switch', 'slider'] });
// <mn-switch checked></mn-switch>
// <mn-slider value="68" min="0" max="100"></mn-slider>`,
  },
  {
    id: 'react',
    label: 'React 19',
    lang: 'TSX',
    badge: 'R',
    badgeBg: 'light-dark(#d8f0ff, #17364a)',
    badgeFg: 'light-dark(#006399, #8cd0ff)',
    code: (en) =>
      en
        ? `import { useEffect, useRef } from 'react';
import { enhanceAll } from '@moni-labs/ui';

export function ActionBar() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? enhanceAll(ref.current) : undefined), []);
  return <div ref={ref}><button className="mn-button" data-mn-variant="filled">Save</button></div>;
}`
        : `import { useEffect, useRef } from 'react';
import { enhanceAll } from '@moni-labs/ui';

export function ActionBar() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? enhanceAll(ref.current) : undefined), []);
  return <div ref={ref}><button className="mn-button" data-mn-variant="filled">Guardar</button></div>;
}`,
  },
  {
    id: 'vue',
    label: 'Vue 3',
    lang: 'VUE',
    badge: 'V',
    badgeBg: 'light-dark(#d7f2e3, #173a29)',
    badgeFg: 'light-dark(#1c6d48, #80deb0)',
    code: (en) =>
      en
        ? `<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { enhanceAll } from '@moni-labs/ui';

const root = ref<HTMLElement | null>(null);
let dispose = () => {};
onMounted(() => { if (root.value) dispose = enhanceAll(root.value); });
onUnmounted(() => dispose());
</script>
<template><button ref="root" class="mn-button" data-mn-variant="tonal">Apply</button></template>`
        : `<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { enhanceAll } from '@moni-labs/ui';

const root = ref<HTMLElement | null>(null);
let dispose = () => {};
onMounted(() => { if (root.value) dispose = enhanceAll(root.value); });
onUnmounted(() => dispose());
</script>
<template><button ref="root" class="mn-button" data-mn-variant="tonal">Aplicar</button></template>`,
  },
  {
    id: 'svelte',
    label: 'Svelte / Solid',
    lang: 'SVELTE',
    badge: 'S',
    badgeBg: 'light-dark(#ffe0d4, #47251b)',
    badgeFg: 'light-dark(#c2390b, #ffab8c)',
    code: (en) =>
      en
        ? `<script lang="ts">
  import { enhanceAll } from '@moni-labs/ui';
  const moni = (node: HTMLElement) => ({ destroy: enhanceAll(node) });
</script>

<div use:moni class="mn-row mn-gap-2">
  <button class="mn-button" data-mn-variant="filled">Continue</button>
</div>`
        : `<script lang="ts">
  import { enhanceAll } from '@moni-labs/ui';
  const moni = (node: HTMLElement) => ({ destroy: enhanceAll(node) });
</script>

<div use:moni class="mn-row mn-gap-2">
  <button class="mn-button" data-mn-variant="filled">Continuar</button>
</div>`,
  },
];

interface ShowcaseItem {
  readonly route: string;
  readonly title: string;
  readonly summary: string;
  readonly preview: string;
}

function getShowcaseItems(en: boolean): readonly ShowcaseItem[] {
  return [
    {
      route: 'componentes/button-groups',
      title: en ? 'Button groups' : 'Grupos de botones',
      summary: en
        ? 'Actions that belong together and stretch when pressed.'
        : 'Acciones que van juntas y se estiran al pulsarlas.',
      preview: `
        <div class="doc-home-sc-stack">
          <div class="mn-button-group" data-mn-variant="connected" aria-hidden="true">
            <span class="mn-button" data-mn-variant="tonal" data-mn-size="xs">${en ? 'Day' : 'Día'}</span>
            <span class="mn-button" data-mn-variant="tonal" data-mn-size="xs" aria-pressed="true">${en ? 'Week' : 'Semana'}</span>
            <span class="mn-button" data-mn-variant="tonal" data-mn-size="xs">${en ? 'Month' : 'Mes'}</span>
          </div>
          <div class="doc-home-sc-row">
            <span class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="s">${icon(ICONS.chevronLeft, 24)}</span>
            <span class="mn-button" data-mn-variant="filled" data-mn-size="s">${en ? 'Today' : 'Hoy'}</span>
            <span class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="s">${icon(ICONS.chevronRight, 24)}</span>
          </div>
        </div>
      `,
    },
    {
      route: 'componentes/buttons',
      title: en ? 'Buttons' : 'Botones',
      summary: en
        ? 'Five sizes and six styles to say what matters most.'
        : 'Cinco tamaños y seis estilos para decir qué importa más.',
      preview: `
        <div class="doc-home-sc-stack">
          <div class="doc-home-sc-row">
            <span class="mn-button" data-mn-variant="filled" data-mn-size="m">${icon(ICONS.send, 24)} ${en ? 'Publish' : 'Publicar'}</span>
          </div>
          <div class="doc-home-sc-row">
            <span class="mn-button" data-mn-variant="tonal" data-mn-size="s">${en ? 'Save' : 'Guardar'}</span>
            <span class="mn-button" data-mn-variant="outlined" data-mn-size="s">${en ? 'Discard' : 'Descartar'}</span>
          </div>
        </div>
      `,
    },
    {
      route: 'componentes/fab-menu',
      title: 'FAB menu',
      summary: en
        ? 'Two to six actions that come out of a floating button.'
        : 'De dos a seis acciones que salen de un botón flotante.',
      preview: `
        <div class="doc-home-fab-preview">
          <span class="doc-home-fab-pill">${icon(ICONS.image, 18)} ${en ? 'Photo' : 'Foto'}</span>
          <span class="doc-home-fab-pill">${icon(ICONS.edit, 18)} ${en ? 'Note' : 'Nota'}</span>
          <span class="doc-home-fab-pill">${icon(ICONS.folder, 18)} ${en ? 'Folder' : 'Carpeta'}</span>
          <span class="doc-home-fab-close">${icon(ICONS.close, 18)}</span>
        </div>
      `,
    },
    {
      route: 'componentes/progress-indicators',
      title: en ? 'Progress & loading' : 'Progreso y carga',
      summary: en
        ? 'Bars, circles and shapes that say something is moving on.'
        : 'Barras, círculos y formas que dicen que algo avanza.',
      preview: `
        <div class="doc-home-sc-stack" style="inline-size: 100%; max-inline-size: 224px; gap: 16px">
          <div class="doc-home-sc-row" style="gap: 14px">
            <mn-loading-indicator aria-label="${en ? 'Loading' : 'Cargando'}"></mn-loading-indicator>
            <mn-loading-indicator contained aria-label="${en ? 'Contained loading' : 'Carga contenida'}"></mn-loading-indicator>
          </div>
          <mn-progress wavy value="64" max="100" aria-label="${en ? 'Wavy progress' : 'Progreso ondulado'}"></mn-progress>
        </div>
      `,
    },
    {
      route: 'componentes/toolbars',
      title: 'Toolbars',
      summary: en
        ? 'The actions of the screen, floating or along the edge.'
        : 'Las acciones de la pantalla, flotando o junto al borde.',
      preview: `
        <div class="doc-home-toolbar-wrap">
          <div class="mn-toolbar" style="padding: 6px 8px; min-block-size: 52px; gap: 4px">
            <span class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs">${icon(ICONS.edit, 18)}</span>
            <span class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs">${icon(ICONS.palette, 18)}</span>
            <span class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs">${icon(ICONS.share, 18)}</span>
            <span class="mn-button mn-icon-button" data-mn-variant="filled" data-mn-size="s" style="inline-size: 40px; block-size: 40px">${icon(ICONS.fab, 20)}</span>
          </div>
        </div>
      `,
    },
    {
      route: 'componentes/sliders',
      title: 'Sliders',
      summary: en
        ? 'A bar to raise or lower a value and see the change.'
        : 'Una barra para subir o bajar un valor y ver el cambio.',
      preview: `
        <div class="doc-home-sc-stack" style="inline-size: 100%; max-inline-size: 224px; gap: 14px">
          <div class="doc-home-sc-row" style="inline-size: 100%; justify-content: space-between">
            <span class="mn-title-small">${en ? 'Brightness' : 'Brillo'}</span>
            <span class="mn-label-large mn-tabular-nums">68%</span>
          </div>
          <mn-slider value="68" min="0" max="100" size="s" label="${en ? 'Brightness' : 'Brillo'}"></mn-slider>
        </div>
      `,
    },
    {
      route: 'componentes/text-fields',
      title: en ? 'Text fields' : 'Campos de texto',
      summary: en
        ? 'Where people type a name, an email or an amount.'
        : 'Donde se escribe un nombre, un correo o una cifra.',
      preview: `
        <div style="inline-size: 100%; max-inline-size: 228px">
          <div class="mn-field" data-mn-variant="outlined" style="inline-size: 100%">
            <div class="mn-field-box">
              ${icon(ICONS.person, 24)}
              <input tabindex="-1" class="mn-field-input" placeholder=" " value="Nora Silva" aria-label="${en ? 'Name' : 'Nombre'}" />
              <span class="mn-field-label">${en ? 'Name' : 'Nombre'}</span>
            </div>
          </div>
        </div>
      `,
    },
    {
      route: 'componentes/date-time-pickers',
      title: en ? 'Date pickers' : 'Selectores de fecha',
      summary: en
        ? 'A calendar to choose one day or several.'
        : 'Un calendario para elegir un día o varios.',
      preview: `
        <div class="doc-home-dp-crop">
          <div class="doc-home-dp-head">
            <span class="doc-home-dp-eyebrow">${en ? 'Select dates' : 'Seleccionar fechas'}</span>
            <strong class="doc-home-dp-range">${en ? 'Dec 30 – Jan 5' : '30 dic – 5 ene'}</strong>
          </div>
          <div class="doc-home-dp-grid">
            ${(en ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['L', 'M', 'X', 'J', 'V', 'S', 'D'])
              .map((d) => `<span class="doc-home-dp-wk">${d}</span>`)
              .join('')}
            <span class="doc-home-dp-day doc-home-dp-muted">28</span>
            <span class="doc-home-dp-day doc-home-dp-muted">29</span>
            <span class="doc-home-dp-day doc-home-dp-edge">30</span>
            <span class="doc-home-dp-day doc-home-dp-mid">31</span>
            <span class="doc-home-dp-day doc-home-dp-mid">1</span>
            <span class="doc-home-dp-day doc-home-dp-mid">2</span>
            <span class="doc-home-dp-day doc-home-dp-mid">3</span>
            <span class="doc-home-dp-day doc-home-dp-mid">4</span>
            <span class="doc-home-dp-day doc-home-dp-edge">5</span>
            <span class="doc-home-dp-day">6</span>
            <span class="doc-home-dp-day">7</span>
            <span class="doc-home-dp-day">8</span>
            <span class="doc-home-dp-day">9</span>
            <span class="doc-home-dp-day">10</span>
          </div>
        </div>
      `,
    },
    {
      route: 'componentes/dialogs',
      title: en ? 'Dialogs' : 'Diálogos',
      summary: en
        ? 'A window for what cannot wait.'
        : 'Una ventana para lo que no puede esperar.',
      preview: `
        <div class="doc-home-dialog-mock">
          <strong class="mn-title-small mn-emphasized">${en ? 'Save changes?' : '¿Guardar cambios?'}</strong>
          <span class="mn-body-small" style="color: var(--mn-color-on-surface-variant)">${en ? 'Updates apply right away.' : 'Se aplican al instante.'}</span>
          <div class="doc-home-sc-row" style="justify-content: flex-end; margin-block-start: 6px; gap: 6px">
            <span class="mn-button" data-mn-variant="text" data-mn-size="xs">${en ? 'Cancel' : 'Cancelar'}</span>
            <span class="mn-button" data-mn-variant="filled" data-mn-size="xs">${en ? 'Save' : 'Guardar'}</span>
          </div>
        </div>
      `,
    },
  ];
}

function getHomeStyles(): string {
  return `
    <style>
      .doc-home-root {
        display: flex;
        flex-direction: column;
        gap: clamp(72px, 8.5vw, 120px);
        min-inline-size: 0;
        inline-size: 100%;
      }

      /* 1. Split Hero */
      .doc-home-hero {
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
        gap: 10px;
        min-block-size: clamp(480px, 56vh, 520px);
        inline-size: 100%;
        min-inline-size: 0;
      }

      .doc-home-hero-copy {
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: flex-start;
        gap: 22px;
        padding: clamp(28px, 4vw, 48px) clamp(24px, 4vw, 52px);
        border-radius: 28px;
        background: var(--doc-panel-bg);
        min-inline-size: 0;
        box-sizing: border-box;
      }

      .doc-home-eyebrow-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
      }

      .doc-home-eyebrow {
        font-family: var(--mn-font-mono);
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.09em;
        text-transform: uppercase;
        color: var(--mn-color-on-surface-variant);
      }

      .doc-home-ver-pill {
        display: inline-flex;
        align-items: center;
        padding: 3px 10px;
        border-radius: var(--mn-shape-full);
        background: var(--mn-color-secondary-container);
        color: var(--mn-color-on-secondary-container);
        font-family: var(--mn-font-mono);
        font-size: 0.72rem;
        font-weight: 600;
      }

      .doc-home-title {
        margin: 0;
        font-family: var(--mn-font-brand);
        font-size: clamp(2.15rem, 3.6vw, 3.35rem);
        line-height: 1.06;
        font-weight: 700;
        letter-spacing: -0.035em;
        color: var(--mn-color-on-surface);
        max-inline-size: 24ch;
      }

      .doc-home-title-accent {
        color: var(--mn-color-primary);
      }

      .doc-home-lead {
        margin: 0;
        font-size: clamp(0.95rem, 1.1vw, 1.06rem);
        line-height: 1.52;
        color: var(--mn-color-on-surface-variant);
        max-inline-size: 44ch;
      }

      .doc-home-search {
        display: flex;
        align-items: center;
        gap: 10px;
        inline-size: 100%;
        max-inline-size: 380px;
        min-block-size: 46px;
        padding-inline: 16px;
        border: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 85%, transparent);
        border-radius: var(--mn-shape-full);
        background: var(--doc-page-bg);
        color: var(--mn-color-on-surface-variant);
        cursor: pointer;
        text-align: start;
        box-sizing: border-box;
        transition: border-color var(--mn-motion-effects-fast), box-shadow var(--mn-motion-effects-fast);
      }

      .doc-home-search:hover {
        border-color: var(--mn-color-outline);
        box-shadow: var(--mn-elevation-1);
      }

      .doc-home-search:focus-visible {
        outline: var(--mn-focus-width) solid var(--mn-focus-color);
        outline-offset: 2px;
      }

      .doc-home-hero-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 10px;
        margin-block-start: 2px;
      }

      .doc-home-hero-art {
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: clamp(50px, 5vw, 56px) clamp(18px, 3vw, 36px) clamp(20px, 3vw, 36px);
        border-radius: 28px;
        overflow: hidden;
        background: var(--doc-panel-strong);
        min-inline-size: 0;
        box-sizing: border-box;
      }

      .doc-home-install-card {
        position: relative;
        z-index: 1;
        inline-size: 100%;
        max-inline-size: 420px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 16px;
        border-radius: 24px;
        background: light-dark(rgba(255, 255, 255, 0.94), rgba(28, 25, 38, 0.94));
        color: var(--mn-color-on-surface);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        box-shadow: 0 20px 50px rgba(20, 14, 34, 0.24);
        border: 1px solid light-dark(rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0.1));
        box-sizing: border-box;
      }

      .doc-home-pm-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px 8px;
        min-inline-size: 0;
      }

      .doc-home-pm-tabs {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        padding: 3px;
        border-radius: var(--mn-shape-full);
        background: light-dark(#f2ecf7, #2c273b);
      }

      .doc-home-pm-tab {
        appearance: none;
        border: 0;
        background: transparent;
        color: var(--mn-color-on-surface-variant);
        font-family: var(--mn-font-mono);
        font-size: 0.72rem;
        font-weight: 600;
        padding: 5px 10px;
        border-radius: var(--mn-shape-full);
        cursor: pointer;
        transition: background-color var(--mn-motion-effects-fast), color var(--mn-motion-effects-fast);
      }

      .doc-home-pm-tab[aria-pressed='true'] {
        background: var(--mn-color-on-surface);
        color: var(--mn-color-surface);
      }

      .doc-home-pm-tab:focus-visible {
        outline: var(--mn-focus-width) solid var(--mn-focus-color);
        outline-offset: 1px;
      }

      .doc-home-cmd-box {
        display: flex;
        align-items: center;
        padding: 13px 14px;
        border-radius: 14px;
        background: light-dark(#f7f3fa, #14121b);
        border: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 45%, transparent);
        font-family: var(--mn-font-mono);
        font-size: 0.8rem;
        color: var(--mn-color-on-surface);
        overflow-x: auto;
        white-space: nowrap;
        direction: ltr;
      }

      .doc-home-import-bar {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 10px 12px;
        border-radius: 14px;
        background: light-dark(#f7f3fa, #14121b);
        border: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 45%, transparent);
        min-inline-size: 0;
        direction: ltr;
      }

      .doc-home-ts-badge {
        display: inline-grid;
        place-items: center;
        inline-size: 26px;
        block-size: 24px;
        border-radius: 7px;
        background: #f5d84b;
        color: #1f1b00;
        font-family: var(--mn-font-mono);
        font-size: 0.68rem;
        font-weight: 800;
        flex-shrink: 0;
      }

      .doc-home-import-code {
        font-family: var(--mn-font-mono);
        font-size: 0.72rem;
        line-height: 1.4;
        color: var(--mn-color-on-surface);
        overflow-x: auto;
        white-space: nowrap;
        min-inline-size: 0;
      }

      .doc-home-micro-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding-block-start: 8px;
        border-block-start: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 50%, transparent);
      }

      .doc-home-morph-wrap {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        min-inline-size: 0;
      }

      /* 2. Centered 3-pill strip */
      .doc-home-cta-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 10px;
        margin-block-start: 0;
      }

      /* 3. Open 3×2 Numbered Editorial Grid (01–06) */
      .doc-home-pillars {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 56px 44px;
        padding-block: 8px 16px;
      }

      .doc-home-pillar {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 14px;
        min-inline-size: 0;
      }

      .doc-home-pillar-num {
        font-family: var(--mn-font-mono);
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--mn-color-on-surface-variant);
      }

      .doc-home-pillar-title {
        margin: 0;
        font-family: var(--mn-font-brand);
        font-size: 1.08rem;
        font-weight: 600;
        letter-spacing: -0.015em;
        color: var(--mn-color-on-surface);
      }

      .doc-home-pillar-body {
        margin: 0;
        font-size: 0.9rem;
        line-height: 1.65;
        color: var(--mn-color-on-surface-variant);
      }

      .doc-home-inline-link {
        color: var(--mn-color-primary);
        text-decoration: underline;
        text-underline-offset: 3px;
        text-decoration-thickness: 1px;
        font-weight: 500;
      }

      .doc-home-inline-link:hover {
        text-decoration-thickness: 2px;
      }

      /* 4. 3×3 Expressive Components Showcase Grid */
      .doc-home-section-head {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        justify-content: space-between;
        gap: 12px 24px;
      }

      .doc-home-section-title {
        margin: 12px 0 0;
        font-family: var(--mn-font-brand);
        font-size: clamp(1.55rem, 2.5vw, 2.15rem);
        line-height: 1.15;
        font-weight: 600;
        letter-spacing: -0.025em;
        color: var(--mn-color-on-surface);
      }

      .doc-home-section-sub {
        margin: 14px 0 0;
        font-size: 0.95rem;
        line-height: 1.6;
        color: var(--mn-color-on-surface-variant);
        max-inline-size: 56ch;
      }

      .doc-home-showcase-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 24px;
      }

      .doc-home-sc-card {
        display: flex;
        flex-direction: column;
        border-radius: 26px;
        background: light-dark(#f6f2fa, #1b1824);
        color: var(--mn-color-on-surface);
        text-decoration: none;
        overflow: hidden;
        transition:
          transform var(--mn-motion-spatial-fast),
          background-color var(--mn-motion-effects-fast);
      }

      .doc-home-sc-card:hover {
        background: light-dark(#f0eaf7, #221e2e);
        transform: translateY(-2px);
      }

      .doc-home-sc-card:focus-visible {
        outline: var(--mn-focus-width) solid var(--mn-focus-color);
        outline-offset: 2px;
      }

      .doc-home-sc-preview {
        display: flex;
        align-items: center;
        justify-content: center;
        block-size: 200px;
        padding: 20px;
        border-radius: 24px;
        background: light-dark(#eae3f8, #262333);
        --doc-thumb-tonal: color-mix(in srgb, var(--mn-color-secondary-container) 86%, var(--mn-color-secondary));
        overflow: hidden;
        box-sizing: border-box;
        pointer-events: none;
      }

      /* That surface is almost secondary-container: tonal parts go one step deeper to stand out */
      .doc-home-sc-preview > * {
        --mn-color-secondary-container: var(--doc-thumb-tonal);
      }

      .doc-home-sc-card[href='#/componentes/date-time-pickers'] .doc-home-sc-preview {
        align-items: flex-end;
        padding-block-end: 0;
      }

      .doc-home-sc-body {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 22px 24px 28px;
      }

      .doc-home-sc-title {
        font-family: var(--mn-font-brand);
        font-size: 1.06rem;
        font-weight: 600;
        letter-spacing: -0.012em;
        color: var(--mn-color-on-surface);
      }

      .doc-home-sc-desc {
        margin: 0;
        font-size: 0.875rem;
        line-height: 1.45;
        color: var(--mn-color-on-surface-variant);
      }

      .doc-home-sc-stack {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
      }

      .doc-home-sc-row {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        flex-wrap: nowrap;
      }

      .doc-home-fab-preview {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 4px;
      }

      .doc-home-fab-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        min-block-size: 34px;
        padding-inline: 14px;
        box-sizing: border-box;
        border-radius: var(--mn-shape-full);
        background: var(--mn-color-primary-container);
        color: var(--mn-color-on-primary-container);
        font-size: 0.78rem;
        font-weight: 600;
      }

      .doc-home-fab-close {
        display: inline-grid;
        place-items: center;
        inline-size: 40px;
        block-size: 40px;
        margin-block-start: 4px;
        border-radius: 50%;
        background: var(--mn-color-primary);
        color: var(--mn-color-on-primary);
        box-shadow: var(--mn-elevation-3);
      }

      .doc-home-toolbar-wrap {
        display: flex;
        align-items: flex-end;
        justify-content: center;
        inline-size: 100%;
        block-size: 100%;
        padding-block-end: 18px;
        box-sizing: border-box;
      }

      .doc-home-dp-crop {
        inline-size: 100%;
        max-inline-size: 256px;
        padding: 16px 16px 18px;
        border-radius: 20px 20px 0 0;
        background: light-dark(#f8f5fc, #1c1926);
        border: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 55%, transparent);
        border-block-end: 0;
        box-shadow: var(--mn-elevation-2);
        display: flex;
        flex-direction: column;
        gap: 10px;
      }

      .doc-home-dp-head {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding-block-end: 8px;
        border-block-end: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 55%, transparent);
      }

      .doc-home-dp-eyebrow {
        font-size: 0.68rem;
        font-weight: 500;
        color: var(--mn-color-on-surface-variant);
      }

      .doc-home-dp-range {
        font-family: var(--mn-font-brand);
        font-size: 1.05rem;
        font-weight: 600;
        color: var(--mn-color-on-surface);
      }

      .doc-home-dp-grid {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 4px 0;
        text-align: center;
        align-items: center;
      }

      .doc-home-dp-wk {
        font-size: 0.65rem;
        font-weight: 600;
        color: var(--mn-color-on-surface-variant);
        padding-block-end: 2px;
      }

      .doc-home-dp-day {
        display: inline-grid;
        place-items: center;
        block-size: 28px;
        font-size: 0.74rem;
        font-variant-numeric: tabular-nums;
        color: var(--mn-color-on-surface);
      }

      .doc-home-dp-muted {
        color: var(--mn-color-on-surface-variant);
      }

      .doc-home-dp-edge {
        border-radius: 50%;
        background: var(--mn-color-primary);
        color: var(--mn-color-on-primary);
        font-weight: 600;
        inline-size: 28px;
        margin-inline: auto;
      }

      .doc-home-dp-mid {
        background: var(--mn-color-primary-container);
        color: var(--mn-color-on-primary-container);
        font-weight: 500;
      }

      .doc-home-dialog-mock {
        inline-size: 100%;
        max-inline-size: 240px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 18px 20px 14px;
        border-radius: 22px;
        background: light-dark(#faf8fd, #1d1a27);
        box-shadow: var(--mn-elevation-3);
      }

      /* 5. Compatible Stacks 2-Col Section */
      .doc-home-compat {
        display: grid;
        grid-template-columns: minmax(0, 0.92fr) minmax(0, 1.08fr);
        gap: 56px;
        align-items: center;
      }

      .doc-home-fw-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 14px;
      }

      .doc-home-fw-tile {
        appearance: none;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        justify-content: space-between;
        gap: 18px;
        min-block-size: 106px;
        padding: 16px;
        border-radius: 20px;
        border: 1.5px solid transparent;
        background: light-dark(#f4eff8, #1d1a26);
        color: var(--mn-color-on-surface);
        cursor: pointer;
        text-align: start;
        transition:
          border-color var(--mn-motion-effects-fast),
          background-color var(--mn-motion-effects-fast),
          transform var(--mn-motion-spatial-fast);
      }

      .doc-home-fw-tile:hover {
        background: light-dark(#ede6f5, #252132);
      }

      .doc-home-fw-tile[aria-pressed='true'] {
        border-color: var(--mn-color-primary);
        background: light-dark(#eee7fa, #282238);
      }

      .doc-home-fw-tile:focus-visible {
        outline: var(--mn-focus-width) solid var(--mn-focus-color);
        outline-offset: 2px;
      }

      .doc-home-fw-badge {
        display: inline-grid;
        place-items: center;
        inline-size: 38px;
        block-size: 38px;
        border-radius: 12px;
        font-family: var(--mn-font-mono);
        font-size: 0.8rem;
        font-weight: 800;
        letter-spacing: -0.02em;
      }

      .doc-home-fw-name {
        font-size: 0.84rem;
        font-weight: 600;
        color: var(--mn-color-on-surface);
      }

      .doc-home-split-copy {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 20px;
        min-inline-size: 0;
      }

      .doc-home-split-copy .doc-home-section-title,
      .doc-home-split-copy .doc-home-section-sub {
        margin-block-start: 0;
      }

      .doc-home-code-box {
        inline-size: 100%;
        border-radius: 20px;
        background: light-dark(#f2ecf9, #1c1927);
        overflow: hidden;
        box-sizing: border-box;
      }

      .doc-home-code-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 14px 10px 24px;
        border-block-end: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 48%, transparent);
      }

      .doc-home-code-pre {
        margin: 0;
        padding: 22px 24px;
        font-family: var(--mn-font-mono);
        font-size: 0.8rem;
        line-height: 1.58;
        color: var(--mn-color-on-surface);
        overflow-x: auto;
        direction: ltr;
        text-align: start;
      }

      .doc-home-inline-links {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px 20px;
        font-size: 0.875rem;
      }

      /* 6. Lightweight 2-Col Section */
      .doc-home-light {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 56px;
        align-items: center;
      }

      .doc-home-metrics {
        display: flex;
        flex-wrap: wrap;
        gap: 12px 18px;
        font-size: 0.86rem;
        color: var(--mn-color-on-surface-variant);
      }

      .doc-home-metrics strong {
        color: var(--mn-color-on-surface);
        font-variant-numeric: tabular-nums;
      }

      .doc-home-bundle-card {
        border-radius: 22px;
        border: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 72%, transparent);
        background: var(--doc-page-bg);
        overflow-x: auto;
        overflow-y: hidden;
        max-inline-size: 100%;
        box-sizing: border-box;
      }

      .doc-home-bundle-table {
        inline-size: 100%;
        border-collapse: collapse;
        font-size: 0.86rem;
      }

      .doc-home-bundle-table th {
        padding: 17px 22px;
        text-align: start;
        font-size: 0.78rem;
        font-weight: 600;
        color: var(--mn-color-on-surface-variant);
        background: light-dark(#f7f3fa, #1b1824);
        border-block-end: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 55%, transparent);
      }

      .doc-home-bundle-table td {
        padding: 17px 22px;
        border-block-end: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 42%, transparent);
        vertical-align: top;
      }

      .doc-home-bundle-table tr:last-child td {
        border-block-end: 0;
      }

      .doc-home-bundle-cat {
        font-weight: 600;
        color: var(--mn-color-on-surface);
        white-space: nowrap;
      }

      .doc-home-bundle-files {
        color: var(--mn-color-on-surface-variant);
        font-size: 0.82rem;
        line-height: 1.45;
      }

      .doc-home-bundle-files code {
        font-family: var(--mn-font-mono);
        font-size: 0.78rem;
        color: var(--mn-color-on-surface);
        white-space: nowrap;
      }

      /* 7. 3-Column Closing Band */
      .doc-home-closing {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 44px;
        padding-block-start: 64px;
        border-block-start: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 52%, transparent);
      }

      .doc-home-closing-link {
        margin-block-start: 4px;
        font-size: 0.86rem;
        font-weight: 600;
        color: var(--mn-color-primary);
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        background: none;
        border: 0;
        padding: 0;
        cursor: pointer;
        font-family: inherit;
      }

      .doc-home-closing-link:hover {
        text-decoration: underline;
        text-underline-offset: 3px;
      }

      /* Responsive */
      @media (max-width: 1024px) {
        .doc-home-hero,
        .doc-home-compat,
        .doc-home-light {
          grid-template-columns: minmax(0, 1fr);
          min-block-size: auto;
        }
        .doc-home-pillars,
        .doc-home-closing {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 48px 36px;
        }
        .doc-home-showcase-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      @media (max-width: 599.98px) {
        .doc-home-root {
          gap: 72px;
        }
        .doc-home-hero {
          gap: 8px;
          min-block-size: auto;
        }
        .doc-home-hero-copy {
          padding: 26px 20px;
          gap: 16px;
          border-radius: 22px;
        }
        .doc-home-eyebrow-row {
          gap: 6px 8px;
        }
        .doc-home-eyebrow {
          font-size: 0.66rem;
          letter-spacing: 0.06em;
        }
        .doc-home-title {
          font-size: clamp(1.85rem, 8vw, 2.2rem);
          max-inline-size: none;
        }
        .doc-home-lead {
          font-size: 0.9rem;
          line-height: 1.44;
        }
        .doc-home-search {
          min-block-size: 42px;
          padding-inline: 14px;
        }
        .doc-home-hero-actions .mn-button {
          min-block-size: 40px;
          padding-inline: 18px;
        }
        .doc-home-hero-art {
          padding: 54px 12px 14px;
          border-radius: 22px;
        }
        .doc-home-install-card {
          padding: 12px;
          gap: 8px;
          border-radius: 18px;
        }
        .doc-home-pm-tab {
          padding: 4px 8px;
          font-size: 0.7rem;
        }
        #home-pm-copy {
          padding-inline: 8px;
          gap: 4px;
        }
        .doc-home-cmd-box {
          padding: 10px 12px;
          font-size: 0.75rem;
        }
        .doc-home-import-bar {
          padding: 8px 10px;
          gap: 8px;
        }
        .doc-home-import-code {
          font-size: 0.68rem;
          scrollbar-width: none;
        }
        .doc-home-cta-row {
          margin-block-start: 0;
          justify-content: flex-start;
        }
        .doc-home-pillars,
        .doc-home-showcase-grid,
        .doc-home-closing {
          grid-template-columns: minmax(0, 1fr);
        }
        .doc-home-pillars,
        .doc-home-closing {
          gap: 40px;
        }
        .doc-home-fw-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
        .doc-home-bundle-table td,
        .doc-home-bundle-table th {
          padding: 14px 16px;
        }
        .doc-home-bundle-table :is(td, th) + :is(td, th) {
          padding-inline-start: 0;
        }
        .doc-home-bundle-files code {
          white-space: normal;
        }
      }
    </style>
  `;
}

function getHomeHeroBackdrop(): string {
  return heroBackdrop('backdropActions', {
    variant: 'framed',
    eager: true,
  });
}

export const HOME_PAGE: DocPage = {
  route: '',
  section: 'home',
  title: 'Inicio',
  titleEn: 'Home',
  icon: ICONS.home,
  summary: 'Componentes y estilos de Material Design 3 Expressive.',
  summaryEn: 'Material Design 3 Expressive components and styles.',
  keywords: ['inicio', 'home', 'mn', 'spec 2025', 'quickstart', 'componentes', 'temas'],
  keywordsEn: ['home', 'overview', 'mn', 'spec 2025', 'quickstart', 'components', 'themes'],
  hideToc: true,
  render: (ctx) => {
    const en = isEnglish(ctx);
    const prefix = ctx.getCodePrefix();
    const scheme = ctx.getEffectiveScheme();
    const isDark = scheme === 'dark';
    const showcases = getShowcaseItems(en);
    const initialFw = FRAMEWORK_TILES[0]!;
    const initialFwRaw = initialFw.code(en);
    const initialFwCode = formatCodeForPrefix(initialFwRaw, prefix, initialFw.lang);
    const heroImportRaw = `import { enhanceAll } from '@moni-labs/ui';`;
    const modularCssRaw = `@import '@moni-labs/ui/styles/base.min.css';\n@import '@moni-labs/ui/styles/components/button.min.css';`;
    const modularCssFormatted = formatCodeForPrefix(modularCssRaw, prefix, 'CSS');

    return `
      ${getHomeStyles()}
      <div class="doc-home-root" id="home-page">
        <!-- 1. Split Hero -->
        <header class="doc-home-hero" data-doc-hero>
          <div class="doc-home-hero-copy">
            <div class="doc-home-eyebrow-row">
              <span class="doc-home-eyebrow">${en ? 'MATERIAL 3 EXPRESSIVE LIBRARY' : 'LIBRERÍA MATERIAL 3 EXPRESSIVE'}</span>
              <span class="doc-home-ver-pill">v${VERSION}</span>
            </div>
            <h1 class="doc-home-title">
              Material Expressive&nbsp;3.<br />
              <span class="doc-home-title-accent">${en ? 'Made for the web.' : 'Hecho para la web.'}</span>
            </h1>
            <p class="doc-home-lead">
              ${
                en
                  ? '38 components with the new Material 3 Expressive design: light, accessible and with no dependencies.'
                  : '38 componentes con el nuevo diseño Material 3 Expressive: ligeros, accesibles y sin dependencias.'
              }
            </p>
            <button
              type="button"
              id="home-hero-search"
              class="doc-home-search"
            >
              ${icon(ICONS.search, 18)}
              <span class="mn-body-medium mn-grow mn-truncate doc-search-ph-long">${en ? 'Search components, tokens, guides…' : 'Buscar componentes, tokens, guías…'}</span>
              <span class="mn-body-medium mn-grow mn-truncate doc-search-ph-short">${en ? 'Search docs…' : 'Buscar en Moni UI…'}</span>
              <kbd class="doc-kbd doc-desktop-kbd">Ctrl+K</kbd>
            </button>
            <div class="doc-home-hero-actions">
              <a href="${routeHref('empezar')}" class="mn-button" data-mn-variant="filled" data-mn-size="m" style="border-radius: var(--mn-shape-full)">
                ${en ? 'Get started' : 'Empezar'}
              </a>
              <button
                type="button"
                id="home-hero-theme-btn"
                class="mn-button"
                data-mn-variant="tonal"
                data-mn-size="m"
                data-open-studio
                style="border-radius: var(--mn-shape-full)"
              >
                ${icon(ICONS.palette, 18)} Theme Studio
              </button>
            </div>
          </div>

          <div class="doc-home-hero-art doc-stage-shell" data-doc-stage data-mn-scheme="${scheme}">
            ${getHomeHeroBackdrop()}

            <div class="doc-stage-tools">
              <button
                type="button"
                class="mn-button mn-icon-button"
                data-mn-variant="tonal"
                data-mn-size="xs"
                data-doc-stage-scheme
                aria-pressed="${isDark ? 'true' : 'false'}"
                aria-label="${en ? 'Toggle light/dark theme in hero preview' : 'Invertir tema claro/oscuro en esta vista'}"
                title="${en ? 'Toggle light/dark' : 'Invertir tema'}"
              >
                ${icon(isDark ? ICONS.light : ICONS.dark, 18)}
              </button>
            </div>

            <div class="doc-home-install-card">
              <div class="doc-home-pm-row">
                <div class="doc-home-pm-tabs" role="group" aria-label="${en ? 'Package manager' : 'Gestor de paquetes'}">
                  ${(['bun', 'npm', 'pnpm', 'yarn'] as const)
                    .map(
                      (pm) =>
                        `<button type="button" class="doc-home-pm-tab" data-home-pm="${pm}" aria-pressed="${pm === 'bun'}">${pm}</button>`,
                    )
                    .join('')}
                </div>
                <button type="button" id="home-pm-copy" class="mn-button" data-mn-variant="text" data-mn-size="xs" aria-label="${en ? 'Copy install command' : 'Copiar comando de instalación'}">
                  ${icon(ICONS.copy, 14)} <span>${en ? 'Copy' : 'Copiar'}</span>
                </button>
              </div>

              <div class="doc-home-cmd-box">
                <code id="home-pm-cmd">${escapeHtml(PM_COMMANDS.bun)}</code>
              </div>

              <div class="doc-home-import-bar">
                <span class="doc-home-ts-badge" aria-hidden="true">TS</span>
                <code class="doc-home-import-code" data-doc-code="${encodeURIComponent(heroImportRaw)}" data-doc-lang="TS">${highlightCode(heroImportRaw, 'TS')}</code>
              </div>

              <div class="doc-home-micro-bar">
                <div class="doc-home-morph-wrap">
                  <button
                    type="button"
                    id="home-hero-morph"
                    class="mn-shape"
                    data-mn-shape="soft-burst"
                    aria-label="${en ? 'Cycle expressive shape' : 'Cambiar forma expresiva'}"
                    title="${en ? 'Tap to change' : 'Pulsa para cambiar'}"
                    style="--mn-shape-size: 36px; border: 0; cursor: pointer; background-color: var(--mn-color-primary); color: var(--mn-color-on-primary)"
                  >
                    ${icon(ICONS.sparkles, 14)}
                  </button>
                  <div class="mn-stack" style="gap: 0; min-inline-size: 0">
                    <span class="mn-label-medium mn-emphasized mn-truncate">${en ? 'Tap to change' : 'Pulsa para cambiar'}</span>
                    <code id="home-hero-morph-name" class="mn-label-small mn-text-muted">soft-burst</code>
                  </div>
                </div>
                <mn-switch checked aria-label="${en ? 'Interactive live preview' : 'Vista previa activa'}"></mn-switch>
              </div>
            </div>
          </div>
        </header>

        <!-- 2. Centered 3-Pill Quick Action Strip -->
        <nav class="doc-home-cta-row" aria-label="${en ? 'Quick links' : 'Accesos rápidos'}">
          <a href="${routeHref('componentes')}" class="mn-button" data-mn-variant="filled" data-mn-size="m" style="border-radius: var(--mn-shape-full)">
            ${en ? 'Explore components' : 'Explorar componentes'} ${icon(ICONS.arrowForward, 18)}
          </a>
          <a href="${routeHref('empezar')}" class="mn-button" data-mn-variant="outlined" data-mn-size="m" style="border-radius: var(--mn-shape-full)">
            ${en ? 'Read the guides' : 'Leer las guías'}
          </a>
          <a href="${routeHref('desarrollar/demos')}" class="mn-button" data-mn-variant="outlined" data-mn-size="m" style="border-radius: var(--mn-shape-full)">
            ${en ? 'Interactive demos' : 'Demos interactivas'}
          </a>
        </nav>

        <!-- 3. Open 3×2 Numbered Editorial Grid (01–06) -->
        <section class="doc-home-pillars" aria-label="${en ? 'Key principles' : 'Principios clave'}">
          <article class="doc-home-pillar">
            <span class="doc-home-pillar-num">${en ? '01 / EXPRESSIVE' : '01 / EXPRESIVO'}</span>
            <h2 class="doc-home-pillar-title">${en ? 'Material 3 Expressive, ready.' : 'Material 3 Expressive, hoy.'}</h2>
            <p class="doc-home-pillar-body">
              ${
                en
                  ? `Shapes that change, springy motion and 38 components to try right here. <a class="doc-home-inline-link" href="${routeHref('estilos/formas')}">Explore shapes</a>`
                  : `Formas que cambian, movimiento con resortes y 38 componentes para probar aquí mismo. <a class="doc-home-inline-link" href="${routeHref('estilos/formas')}">Explorar formas</a>`
              }
            </p>
          </article>

          <article class="doc-home-pillar">
            <span class="doc-home-pillar-num">02 / COMPATIBLE</span>
            <h2 class="doc-home-pillar-title">${en ? 'One library, every stack.' : 'Una librería, cualquier stack.'}</h2>
            <p class="doc-home-pillar-body">
              ${
                en
                  ? `It works with plain HTML and with React, Vue, Svelte or Solid.`
                  : `Funciona con HTML a secas y con React, Vue, Svelte o Solid.`
              }
            </p>
          </article>

          <article class="doc-home-pillar">
            <span class="doc-home-pillar-num">${en ? '03 / LIGHTWEIGHT' : '03 / LIGERO'}</span>
            <h2 class="doc-home-pillar-title">${en ? 'Small by design.' : 'Ligero por diseño.'}</h2>
            <p class="doc-home-pillar-body">
              ${
                en
                  ? `<strong>${kb('css-base', en)}</strong> of CSS for the base and <strong>${kb('css', en)}</strong> for everything. Or just the CSS of each component. <a class="doc-home-inline-link" href="${routeHref('desarrollar/rendimiento')}">See every size</a>`
                  : `<strong>${kb('css-base', en)}</strong> de CSS la base y <strong>${kb('css', en)}</strong> todo. O solo el CSS de cada componente. <a class="doc-home-inline-link" href="${routeHref('desarrollar/rendimiento')}">Ver tamaños</a>`
              }
            </p>
          </article>

          <article class="doc-home-pillar">
            <span class="doc-home-pillar-num">${en ? '04 / ACCESSIBLE' : '04 / ACCESIBLE'}</span>
            <h2 class="doc-home-pillar-title">${en ? 'Checked to WCAG 2.2 AA.' : 'Verificado con WCAG 2.2 AA.'}</h2>
            <p class="doc-home-pillar-body">
              ${
                en
                  ? `It works with the keyboard and a screen reader, and respects reduced motion and high contrast.`
                  : `Se maneja con el teclado y con lector de pantalla, y respeta el movimiento reducido y el alto contraste.`
              }
            </p>
          </article>

          <article class="doc-home-pillar">
            <span class="doc-home-pillar-num">${en ? '05 / CUSTOMIZABLE' : '05 / PERSONALIZABLE'}</span>
            <h2 class="doc-home-pillar-title">${en ? 'Your colors, your prefix.' : 'Tus colores, tu prefijo.'}</h2>
            <p class="doc-home-pillar-body">
              ${
                en
                  ? `Choose one color and get the whole palette, light and dark. The class prefix is yours too. <a class="doc-home-inline-link" href="${routeHref('estilos/color')}">Theming</a>`
                  : `Elige un color y sale la paleta entera, en claro y en oscuro. El prefijo de las clases también es tuyo. <a class="doc-home-inline-link" href="${routeHref('estilos/color')}">Color y temas</a>`
              }
            </p>
          </article>

          <article class="doc-home-pillar">
            <span class="doc-home-pillar-num">${en ? '06 / AI & CONTRACT' : '06 / IA Y CONTRATO'}</span>
            <h2 class="doc-home-pillar-title">${en ? 'Built for humans and agents.' : 'Listo para personas y agentes.'}</h2>
            <p class="doc-home-pillar-body">
              ${
                en
                  ? `The same documentation in <code>llms.txt</code>, for your assistant to read. <a class="doc-home-inline-link" href="${routeHref('desarrollar/mcp')}">How to use it</a>`
                  : `La misma documentación en <code>llms.txt</code>, para que la lea tu asistente. <a class="doc-home-inline-link" href="${routeHref('desarrollar/mcp')}">Cómo usarla</a>`
              }
            </p>
          </article>
        </section>

        <!-- 4. 3×3 Expressive Components Showcase Grid -->
        <section class="mn-stack mn-gap-8" id="componentes-en-vivo">
          <div class="doc-home-section-head">
            <div>
              <span class="doc-home-eyebrow">${en ? 'EXPRESSIVE' : 'EXPRESIVO'}</span>
              <h2 class="doc-home-section-title">${en ? 'A look at the components' : 'Un vistazo a los componentes'}</h2>
              <p class="doc-home-section-sub">
                ${
                  en
                    ? 'Nine of the 38. Choose one to see how and when to use it.'
                    : 'Nueve de los 38. Elige uno para ver cómo y cuándo se usa.'
                }
              </p>
            </div>
            <a href="${routeHref('componentes')}" class="doc-home-inline-link mn-label-large" style="text-decoration: none; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap">
              ${en ? 'Explore all 38 components' : 'Explorar los 38 componentes'} ${icon(ICONS.arrowForward, 16)}
            </a>
          </div>

          <div class="doc-home-showcase-grid">
            ${showcases
              .map(
                (item) => `
                  <a href="${routeHref(item.route)}" class="doc-home-sc-card">
                    <div class="doc-home-sc-preview" aria-hidden="true">${item.preview}</div>
                    <div class="doc-home-sc-body">
                      <strong class="doc-home-sc-title">${escapeHtml(item.title)}</strong>
                      <p class="doc-home-sc-desc">${escapeHtml(item.summary)}</p>
                    </div>
                  </a>
                `,
              )
              .join('')}
          </div>
        </section>

        <!-- 5. 2-Column Compatible Stacks Section -->
        <section class="doc-home-compat" id="stacks-compatibles">
          <div class="doc-home-fw-grid" role="group" aria-label="${en ? 'Choose a stack' : 'Elige un stack'}">
            ${FRAMEWORK_TILES.map(
              (fw, idx) => `
                <button type="button" class="doc-home-fw-tile" data-home-fw="${fw.id}" aria-pressed="${idx === 0}">
                  <span class="doc-home-fw-badge" style="background: ${fw.badgeBg}; color: ${fw.badgeFg}" aria-hidden="true">${escapeHtml(fw.badge)}</span>
                  <span class="doc-home-fw-name">${escapeHtml(fw.label)}</span>
                </button>
              `,
            ).join('')}
          </div>

          <div class="doc-home-split-copy">
            <span class="doc-home-eyebrow">COMPATIBLE</span>
            <h2 class="doc-home-section-title">${en ? 'One library, every stack' : 'Una librería, cualquier stack'}</h2>
            <p class="doc-home-section-sub">
              ${
                en
                  ? 'The same classes everywhere. Choose yours and copy the example.'
                  : 'Las mismas clases en todas partes. Elige el tuyo y copia el ejemplo.'
              }
            </p>
            <div class="doc-home-code-box">
              <div class="doc-home-code-head">
                <span id="home-fw-lang" class="mn-label-small mn-text-muted">${escapeHtml(initialFw.lang)}</span>
                <button type="button" id="home-fw-copy" class="mn-button" data-mn-variant="text" data-mn-size="xs" aria-label="${en ? 'Copy stack snippet' : 'Copiar código del stack'}">
                  ${icon(ICONS.copy, 14)} <span>${en ? 'Copy' : 'Copiar'}</span>
                </button>
              </div>
              <pre class="doc-home-code-pre"><code id="home-fw-code" data-doc-code="${encodeURIComponent(initialFwRaw)}" data-doc-lang="${escapeHtml(initialFw.lang)}">${highlightCode(initialFwCode, initialFw.lang)}</code></pre>
            </div>
            <div class="doc-home-inline-links">
              <a class="doc-home-inline-link" href="${routeHref('desarrollar/frameworks')}">${en ? 'Frameworks guide' : 'Guía de frameworks'}</a>
              <span class="mn-text-muted" aria-hidden="true">·</span>
              <a class="doc-home-inline-link" href="${routeHref('desarrollar/ssr-seguridad')}">${en ? 'SSR & security' : 'SSR y seguridad'}</a>
            </div>
          </div>
        </section>

        <!-- 6. 2-Column Lightweight / Modular Section -->
        <section class="doc-home-light" id="peso-modular">
          <div class="doc-home-split-copy">
            <span class="doc-home-eyebrow">${en ? 'LIGHTWEIGHT' : 'LIGERO'}</span>
            <h2 class="doc-home-section-title">${en ? 'Ship only what you use' : 'Carga solo lo que usas'}</h2>
            <p class="doc-home-section-sub">
              ${
                en
                  ? 'Each family has its own CSS. Load the base and only the components in use.'
                  : 'Cada familia trae su propio CSS. Carga la base y solo los componentes que uses.'
              }
            </p>
            <div class="doc-home-code-box">
              <div class="doc-home-code-head">
                <span class="mn-label-small mn-text-muted">CSS</span>
                <button type="button" id="home-mod-copy" class="mn-button" data-mn-variant="text" data-mn-size="xs" data-doc-copy="${encodeURIComponent(modularCssRaw)}" data-doc-lang="CSS" aria-label="${en ? 'Copy modular CSS snippet' : 'Copiar import CSS modular'}">
                  ${icon(ICONS.copy, 14)} <span>${en ? 'Copy' : 'Copiar'}</span>
                </button>
              </div>
              <pre class="doc-home-code-pre"><code data-doc-code="${encodeURIComponent(modularCssRaw)}" data-doc-lang="CSS">${highlightCode(modularCssFormatted, 'CSS')}</code></pre>
            </div>
            <div class="doc-home-metrics">
              <span><strong>${kb('css-base', en)}</strong> base</span>
              <span><strong>${kb('css-tokens', en)}</strong> tokens</span>
              <span><strong>${kb('css', en)}</strong> ${en ? 'full' : 'completo'}</span>
              <span><strong>0</strong> ${en ? 'runtime deps' : 'deps runtime'}</span>
            </div>
            <a class="doc-home-inline-link mn-label-large" href="${routeHref('desarrollar/rendimiento')}">
              ${en ? 'Every bundle size' : 'Ver todos los tamaños'} ${icon(ICONS.arrowForward, 14)}
            </a>
          </div>

          <div class="doc-home-bundle-card">
            <table class="doc-home-bundle-table">
              <thead>
                <tr>
                  <th>${en ? 'Category' : 'Categoría'}</th>
                  <th>${en ? 'CSS files (Brotli)' : 'Archivos CSS (Brotli)'}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td class="doc-home-bundle-cat">${en ? 'Actions' : 'Acciones'}</td>
                  <td class="doc-home-bundle-files"><code>button.min.css</code>&nbsp;+${kb('css-button', en).replace(' ', '&nbsp;')}<br /><code>fab-toolbar.min.css</code>&nbsp;+${kb('css-fab', en).replace(' ', '&nbsp;')}</td>
                </tr>
                <tr>
                  <td class="doc-home-bundle-cat">${en ? 'Containment' : 'Contención'}</td>
                  <td class="doc-home-bundle-files"><code>containment.min.css</code>&nbsp;+${kb('css-containment', en).replace(' ', '&nbsp;')}<br /><code>carousel.min.css</code>&nbsp;+${kb('css-carousel', en).replace(' ', '&nbsp;')}</td>
                </tr>
                <tr>
                  <td class="doc-home-bundle-cat">${en ? 'Navigation' : 'Navegación'}</td>
                  <td class="doc-home-bundle-files"><code>navigation.min.css</code>&nbsp;+${kb('css-navigation', en).replace(' ', '&nbsp;')}<br /><code>grid-12.min.css</code>&nbsp;+${kb('css-grid', en).replace(' ', '&nbsp;')}</td>
                </tr>
                <tr>
                  <td class="doc-home-bundle-cat">${en ? 'Selection' : 'Selección'}</td>
                  <td class="doc-home-bundle-files"><code>controls.min.css</code>&nbsp;+${kb('css-controls', en).replace(' ', '&nbsp;')}<br /><code>select.min.css</code>&nbsp;+${kb('css-select', en).replace(' ', '&nbsp;')}</td>
                </tr>
                <tr>
                  <td class="doc-home-bundle-cat">${en ? 'Inputs' : 'Entradas'}</td>
                  <td class="doc-home-bundle-files"><code>field.min.css</code>&nbsp;+${kb('css-field', en).replace(' ', '&nbsp;')}<br /><code>pickers.min.css</code>&nbsp;+${kb('css-pickers', en).replace(' ', '&nbsp;')}</td>
                </tr>
                <tr>
                  <td class="doc-home-bundle-cat">${en ? 'Communication' : 'Comunicación'}</td>
                  <td class="doc-home-bundle-files"><code>overlays.min.css</code>&nbsp;+${kb('css-overlays', en).replace(' ', '&nbsp;')}<br /><code>progress.min.css</code>&nbsp;+${kb('css-progress', en).replace(' ', '&nbsp;')}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <!-- 7. 3-Column Closing Band -->
        <section class="doc-home-closing" aria-label="${en ? 'Next steps' : 'Siguientes pasos'}">
          <div class="doc-home-pillar">
            <span class="doc-home-pillar-num">${en ? '01 / EXPLORE' : '01 / EXPLORA'}</span>
            <h2 class="doc-home-pillar-title">${en ? 'Find the right expression.' : 'Encuentra la forma adecuada.'}</h2>
            <p class="doc-home-pillar-body">
              ${
                en
                  ? 'Try styles, sizes and shapes in 38 components and 3 demos.'
                  : 'Prueba estilos, tamaños y formas en 38 componentes y 3 demos.'
              }
            </p>
            <a class="doc-home-closing-link" href="${routeHref('componentes')}">${en ? 'Open catalog' : 'Abrir catálogo'} ${icon(ICONS.arrowForward, 15)}</a>
          </div>

          <div class="doc-home-pillar">
            <span class="doc-home-pillar-num">${en ? '02 / CUSTOMIZE' : '02 / PERSONALIZA'}</span>
            <h2 class="doc-home-pillar-title">${en ? 'Make it feel like yours.' : 'Hazlo sentir tuyo.'}</h2>
            <p class="doc-home-pillar-body">
              ${
                en
                  ? 'Change the color, the contrast and light or dark, and watch everything adapt.'
                  : 'Cambia el color, el contraste y el modo claro u oscuro, y mira cómo se adapta todo.'
              }
            </p>
            <button type="button" class="doc-home-closing-link" data-open-studio>${icon(ICONS.palette, 15)} Theme Studio</button>
          </div>

          <div class="doc-home-pillar">
            <span class="doc-home-pillar-num">${en ? '03 / SHIP' : '03 / INTEGRA'}</span>
            <h2 class="doc-home-pillar-title">${en ? 'Take it straight to production.' : 'Llévalo a producción.'}</h2>
            <p class="doc-home-pillar-body">
              ${
                en
                  ? 'Copy the code for your stack and import only what you need.'
                  : 'Copia el código para tu stack e importa solo lo que necesites.'
              }
            </p>
            <a class="doc-home-closing-link" href="${routeHref('empezar/instalacion')}">${en ? 'Install guide' : 'Guía de uso'} ${icon(ICONS.arrowForward, 15)}</a>
          </div>
        </section>
      </div>
    `;
  },
  mount: (container, ctx) => {
    const en = isEnglish(ctx);
    const searchBtn = container.querySelector<HTMLButtonElement>('#home-hero-search');
    const morphBtn = container.querySelector<HTMLButtonElement>('#home-hero-morph');
    const morphName = container.querySelector<HTMLElement>('#home-hero-morph-name');
    const pmTabs = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-home-pm]'));
    const pmCmd = container.querySelector<HTMLElement>('#home-pm-cmd');
    const pmCopyBtn = container.querySelector<HTMLButtonElement>('#home-pm-copy');
    const fwTiles = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-home-fw]'));
    const fwLang = container.querySelector<HTMLElement>('#home-fw-lang');
    const fwCode = container.querySelector<HTMLElement>('#home-fw-code');
    const fwCopyBtn = container.querySelector<HTMLButtonElement>('#home-fw-copy');
    const studioBtns = Array.from(container.querySelectorAll<HTMLElement>('[data-open-studio]'));

    let shapeIdx = 0;
    let activePm: PackageManagerId = 'bun';
    let activeFwId: FrameworkTileId = 'html';

    const onSearch = () => ctx.openSearch();

    const onStudio = (e: Event) => {
      e.preventDefault();
      ctx.openThemeStudio();
    };

    const onMorph = () => {
      shapeIdx = (shapeIdx + 1) % HERO_SHAPE_CYCLE.length;
      const next = HERO_SHAPE_CYCLE[shapeIdx];
      if (!next || !morphBtn) return;
      morphBtn.setAttribute('data-mn-shape', next);
      if (morphName) morphName.textContent = next;
    };

    const onPmClick = (e: Event) => {
      const btn = e.currentTarget as HTMLButtonElement;
      const id = btn.dataset.homePm as PackageManagerId | undefined;
      if (!id || !(id in PM_COMMANDS)) return;
      activePm = id;
      for (const b of pmTabs) b.setAttribute('aria-pressed', String(b === btn));
      if (pmCmd) pmCmd.textContent = PM_COMMANDS[id];
    };

    const onPmCopy = async () => {
      const text = PM_COMMANDS[activePm];
      try {
        await navigator.clipboard.writeText(text);
        if (pmCopyBtn) flashCopiedButton(pmCopyBtn);
        showSnackbar(en ? 'Command copied' : 'Comando copiado', { durationMs: 1800, immediate: true });
      } catch {
        showSnackbar(text, { durationMs: 2000, immediate: true });
      }
    };

    const renderActiveFw = () => {
      const def = FRAMEWORK_TILES.find((t) => t.id === activeFwId) ?? FRAMEWORK_TILES[0]!;
      const raw = def.code(en);
      const formatted = formatCodeForPrefix(raw, ctx.getCodePrefix(), def.lang);
      if (fwLang) fwLang.textContent = def.lang;
      if (fwCode) {
        fwCode.dataset.docCode = encodeURIComponent(raw);
        fwCode.dataset.docLang = def.lang;
        fwCode.innerHTML = highlightCode(formatted, def.lang);
      }
    };

    const onFwClick = (e: Event) => {
      const btn = e.currentTarget as HTMLButtonElement;
      const id = btn.dataset.homeFw as FrameworkTileId | undefined;
      if (!id) return;
      activeFwId = id;
      for (const b of fwTiles) b.setAttribute('aria-pressed', String(b === btn));
      renderActiveFw();
    };

    const onFwCopy = async () => {
      const def = FRAMEWORK_TILES.find((t) => t.id === activeFwId) ?? FRAMEWORK_TILES[0]!;
      const text = formatCodeForPrefix(def.code(en), ctx.getCodePrefix(), def.lang);
      try {
        await navigator.clipboard.writeText(text);
        if (fwCopyBtn) flashCopiedButton(fwCopyBtn);
        showSnackbar(en ? 'Snippet copied' : 'Código copiado', { durationMs: 1800, immediate: true });
      } catch {
        showSnackbar(en ? 'Could not copy snippet' : 'No se pudo copiar', { durationMs: 2000, immediate: true });
      }
    };

    searchBtn?.addEventListener('click', onSearch);
    morphBtn?.addEventListener('click', onMorph);
    pmCopyBtn?.addEventListener('click', onPmCopy);
    fwCopyBtn?.addEventListener('click', onFwCopy);
    for (const b of pmTabs) b.addEventListener('click', onPmClick);
    for (const b of fwTiles) b.addEventListener('click', onFwClick);
    for (const b of studioBtns) b.addEventListener('click', onStudio);

    return () => {
      searchBtn?.removeEventListener('click', onSearch);
      morphBtn?.removeEventListener('click', onMorph);
      pmCopyBtn?.removeEventListener('click', onPmCopy);
      fwCopyBtn?.removeEventListener('click', onFwCopy);
      for (const b of pmTabs) b.removeEventListener('click', onPmClick);
      for (const b of fwTiles) b.removeEventListener('click', onFwClick);
      for (const b of studioBtns) b.removeEventListener('click', onStudio);
    };
  },
};
