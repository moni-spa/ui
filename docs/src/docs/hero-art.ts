/**
 * Purpose-built, live Material 3 Expressive UI specimens for section, hub, and guide Split Heroes.
 * Every specimen uses real `@moni-labs/ui` classes, CSS tokens, and shapes so heroes respond live
 * to theme seed changes, light/dark mode, density, and interactive clicks.
 */

import { icon, ICONS } from '../icons.ts';
import { ICON_COUNT, kb } from './facts.ts';
import { getLang } from './i18n.ts';
import { mediaImg } from './media.ts';

export type HeroTone =
  | 'components'
  | 'styles'
  | 'color'
  | 'type'
  | 'shapes'
  | 'motion'
  | 'elevation'
  | 'layout'
  | 'icons'
  | 'develop'
  | 'demos'
  | 'default';

function renderComponentsHero(en: boolean): string {
  const day = en ? 'Day' : 'Día';
  const week = en ? 'Week' : 'Semana';
  const month = en ? 'Month' : 'Mes';
  const save = en ? 'Save' : 'Guardar';
  const editAria = en ? 'Compose' : 'Editar';
  const alertsAria = en ? '3 notifications' : '3 notificaciones';
  const expressive = en ? 'Wi-Fi only' : 'Solo con wifi';
  const periodAria = en ? 'Time range' : 'Periodo';
  const syncing = en ? 'Uploading photos' : 'Subiendo fotos';

  return `
    <div class="doc-hero-live doc-hero-live--components" data-art-tone="components">
      <div class="doc-hero-live-stack">
        <div class="doc-hero-live-row doc-hero-live-row--center">
          <div class="mn-button-group" data-mn-variant="connected" role="group" aria-label="${periodAria}">
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" aria-pressed="false">${day}</button>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" aria-pressed="true">${week}</button>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" aria-pressed="false">${month}</button>
          </div>
        </div>

        <div class="doc-hero-live-row doc-hero-live-row--center">
          <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">
            ${icon(ICONS.check, 18)}
            <span>${save}</span>
          </button>

          <button type="button" class="mn-fab doc-hero-live-fab" aria-label="${editAria}">
            ${icon(ICONS.edit, 20)}
          </button>

          <span class="mn-badge-anchor">
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="s" data-doc-toggle aria-pressed="false" aria-label="${alertsAria}">
              ${icon(ICONS.notifications, 20)}
            </button>
            <span class="mn-badge" data-mn-position="top-end" data-mn-outlined>3</span>
          </span>
        </div>

        <div class="doc-hero-live-row doc-hero-live-row--center" style="gap: 6px 8px">
          <label class="mn-switch doc-hero-live-switch" style="gap: 6px">
            <input type="checkbox" checked />
            <span class="mn-label-large">${expressive}</span>
          </label>

          <div class="doc-hero-live-chips" style="gap: 5px">
            <button type="button" class="mn-chip" data-doc-toggle aria-pressed="true" style="padding-inline: 9px">
              ${icon(ICONS.check, 15)}
              <span>${en ? 'Beach' : 'Playa'}</span>
            </button>
            <button type="button" class="mn-chip" data-doc-toggle aria-pressed="false" style="padding-inline: 9px">${en ? 'City' : 'Ciudad'}</button>
          </div>
        </div>

        <div class="mn-card doc-hero-live-status" data-mn-variant="elevated">
          <div class="doc-hero-live-status-head">
            <span class="doc-hero-live-status-label">${icon(ICONS.image, 15)}<span>${syncing}</span></span>
            <span class="mn-label-medium mn-tabular-nums doc-hero-live-pct">68%</span>
          </div>
          <div class="mn-progress" role="progressbar" aria-valuenow="68" aria-valuemin="0" aria-valuemax="100" aria-label="${syncing}" style="--mn-progress-value: 0.68">
            <div class="mn-progress-active"></div>
            <div class="mn-progress-track"></div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderStylesHero(en: boolean): string {
  return `
    <div class="doc-hero-live doc-hero-live--styles" data-art-tone="styles">
      <div class="doc-hero-live-grid2">
        <div class="doc-hero-live-tile">
          <div class="doc-hero-live-swatch-pills" aria-hidden="true">
            <span class="doc-hero-live-dot" style="background: var(--mn-color-primary)"></span>
            <span class="doc-hero-live-dot" style="background: var(--mn-color-primary-container)"></span>
            <span class="doc-hero-live-dot" style="background: var(--mn-color-secondary-container)"></span>
            <span class="doc-hero-live-dot" style="background: var(--mn-color-tertiary-container)"></span>
          </div>
          <div class="doc-hero-live-tile-meta">
            <strong class="mn-label-large">Color</strong>
            <span class="mn-label-small mn-text-muted">61 roles</span>
          </div>
        </div>

        <div class="doc-hero-live-tile">
          <span class="doc-hero-live-aa" aria-hidden="true">Aa</span>
          <div class="doc-hero-live-tile-meta">
            <strong class="mn-label-large">${en ? 'Typography' : 'Tipografía'}</strong>
            <span class="mn-label-small mn-text-muted">${en ? '30 styles' : '30 estilos'}</span>
          </div>
        </div>

        <div class="doc-hero-live-tile">
          <div class="doc-hero-live-mini-shapes" aria-hidden="true">
            <span class="mn-shape" data-mn-shape="soft-burst" style="--mn-shape-size: 32px; background-color: var(--mn-color-primary)"></span>
            <span class="mn-shape" data-mn-shape="cookie-9" style="--mn-shape-size: 32px; background-color: var(--mn-color-secondary-container)"></span>
            <span class="mn-shape" data-mn-shape="clover-4" style="--mn-shape-size: 32px; background-color: var(--mn-color-tertiary-container)"></span>
          </div>
          <div class="doc-hero-live-tile-meta">
            <strong class="mn-label-large">${en ? 'Shapes' : 'Formas'}</strong>
            <span class="mn-label-small mn-text-muted">${en ? '35 shapes' : '35 formas'}</span>
          </div>
        </div>

        <div class="doc-hero-live-tile">
          <svg class="doc-hero-live-mini-spring" viewBox="0 0 120 44" aria-hidden="true">
            <line x1="6" y1="16" x2="114" y2="16" class="doc-hero-spring-guide" />
            <path d="M 6 38 C 20 38, 28 4, 48 9 C 62 12, 72 20, 88 16 C 98 15, 106 16, 114 16" class="doc-hero-spring-primary" />
            <circle cx="48" cy="9" r="3.5" class="doc-hero-spring-dot" />
          </svg>
          <div class="doc-hero-live-tile-meta">
            <strong class="mn-label-large">${en ? 'Motion' : 'Movimiento'}</strong>
            <span class="mn-label-small mn-text-muted">${en ? '12 springs' : '12 resortes'}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderColorHero(en: boolean): string {
  return `
    <div class="doc-hero-live doc-hero-live--color" data-art-tone="color">
      <div class="doc-hero-live-panel doc-hero-live-color-card">
        <div class="doc-hero-live-card-head">
          <span class="mn-title-small mn-emphasized">${en ? 'From one color' : 'De un solo color'}</span>
          <span style="inline-size: 24px; block-size: 24px; border-radius: 50%; background: var(--mn-color-primary); box-shadow: 0 0 0 3px var(--mn-color-surface-container-lowest), 0 0 0 4px var(--mn-color-outline-variant)"></span>
        </div>

        <div class="doc-hero-live-role-grid">
          <div class="doc-hero-live-role" style="background: var(--mn-color-primary); color: var(--mn-color-on-primary)">
            <span class="mn-label-medium">Primary</span>
            <span class="doc-hero-live-role-sub">${en ? 'Main action' : 'Lo principal'}</span>
          </div>
          <div class="doc-hero-live-role" style="background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container)">
            <span class="mn-label-medium">Secondary</span>
            <span class="doc-hero-live-role-sub">${en ? 'Selected' : 'Lo elegido'}</span>
          </div>
          <div class="doc-hero-live-role" style="background: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container)">
            <span class="mn-label-medium">Tertiary</span>
            <span class="doc-hero-live-role-sub">${en ? 'A detail' : 'Un detalle'}</span>
          </div>
        </div>

        <div class="doc-hero-live-surface-strip">
          <div class="doc-hero-live-surface-cell" style="background: var(--mn-color-surface); color: var(--mn-color-on-surface)">
            <span>Surface</span>
          </div>
          <div class="doc-hero-live-surface-cell" style="background: var(--mn-color-surface-container-low); color: var(--mn-color-on-surface)">
            <span>Low</span>
          </div>
          <div class="doc-hero-live-surface-cell" style="background: var(--mn-color-surface-container-high); color: var(--mn-color-on-surface)">
            <span>High</span>
          </div>
          <div class="doc-hero-live-surface-cell doc-hero-live-surface-cell--outline">
            <span>Outline</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderTypeHero(en: boolean): string {
  return `
    <div class="doc-hero-live doc-hero-live--type" data-art-tone="type">
      <div class="doc-hero-live-panel doc-hero-live-type-card">
        <div class="doc-hero-live-type-lead">
          <span class="doc-hero-live-type-glyph" aria-hidden="true">Aa</span>
          <div class="doc-hero-live-type-lead-meta">
            <span class="doc-hero-live-chip-tag">Display Large</span>
            <span class="doc-hero-live-mono">57 / 64 · Brand</span>
          </div>
        </div>

        <div class="doc-hero-live-type-rows">
          <div class="doc-hero-live-type-row">
            <span class="doc-hero-live-type-sample doc-hero-live-type-sample--headline">${en ? 'Headline' : 'Titular'}</span>
            <span class="doc-hero-live-mono">28 / 36</span>
          </div>
          <div class="doc-hero-live-type-row">
            <span class="doc-hero-live-type-sample doc-hero-live-type-sample--title">${en ? 'Title Medium' : 'Título medio'}</span>
            <span class="doc-hero-live-mono">16 / 24</span>
          </div>
          <div class="doc-hero-live-type-row">
            <span class="doc-hero-live-type-sample doc-hero-live-type-sample--body">${en ? 'Body Large' : 'Cuerpo base'}</span>
            <span class="doc-hero-live-mono">16 / 24</span>
          </div>
          <div class="doc-hero-live-type-row">
            <span class="doc-hero-live-type-sample doc-hero-live-type-sample--label">${en ? 'Label Medium' : 'Etiqueta'}</span>
            <span class="doc-hero-live-mono">12 / 16</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderShapesHero(): string {
  const shapes: ReadonlyArray<{ name: string; bg: string; fg: string }> = [
    { name: 'soft-burst', bg: 'var(--mn-color-primary)', fg: 'var(--mn-color-on-primary)' },
    { name: 'cookie-9', bg: 'var(--mn-color-primary-container)', fg: 'var(--mn-color-on-primary-container)' },
    { name: 'clover-4', bg: 'var(--mn-color-tertiary-container)', fg: 'var(--mn-color-on-tertiary-container)' },
    { name: 'arch', bg: 'var(--mn-color-secondary-container)', fg: 'var(--mn-color-on-secondary-container)' },
    { name: 'pill', bg: 'var(--mn-color-secondary)', fg: 'var(--mn-color-on-secondary)' },
    { name: 'flower', bg: 'var(--mn-color-tertiary)', fg: 'var(--mn-color-on-tertiary)' },
  ];

  return `
    <div class="doc-hero-live doc-hero-live--shapes" data-art-tone="shapes">
      <div class="doc-hero-live-panel doc-hero-live-shapes-card">
        <div class="doc-hero-live-shapes-grid">
          ${shapes
            .map(
              (s) => `
                <div class="doc-hero-live-shape-item" title="${s.name}">
                  <span class="mn-shape" data-mn-shape="${s.name}" style="--mn-shape-size: 46px; background-color: ${s.bg}; color: ${s.fg}"></span>
                  <span class="doc-hero-live-mono">${s.name}</span>
                </div>
              `,
            )
            .join('')}
        </div>

        <div class="doc-hero-live-corner-strip" aria-hidden="true">
          <span class="doc-hero-live-corner-pill" style="border-radius: var(--mn-shape-sm)">8px</span>
          <span class="doc-hero-live-corner-pill" style="border-radius: var(--mn-shape-lg)">16px</span>
          <span class="doc-hero-live-corner-pill" style="border-radius: var(--mn-shape-xl)">28px</span>
          <span class="doc-hero-live-corner-pill" style="border-radius: var(--mn-shape-full)">full</span>
        </div>
      </div>
    </div>
  `;
}

function renderMotionHero(en: boolean): string {
  const morphLabel = en ? 'Press me' : 'Púlsame';
  return `
    <div class="doc-hero-live doc-hero-live--motion" data-art-tone="motion">
      <div class="doc-hero-live-panel doc-hero-live-motion-card">
        <div class="doc-hero-live-card-head">
          <span class="doc-hero-live-legend-item">
            <span class="doc-hero-live-legend-dot" style="background: var(--mn-color-primary)"></span>
            <span>Expressive</span>
          </span>
          <span class="doc-hero-live-legend-item">
            <span class="doc-hero-live-legend-dot" style="background: var(--mn-color-tertiary)"></span>
            <span>Standard</span>
          </span>
        </div>

        <svg class="doc-hero-live-spring-svg" viewBox="0 0 260 92" aria-hidden="true">
          <line x1="10" y1="28" x2="250" y2="28" class="doc-hero-spring-guide" />
          <line x1="10" y1="80" x2="250" y2="80" class="doc-hero-spring-axis" />
          <path
            d="M 10 80 C 42 80, 62 34, 118 29 C 160 28, 205 28, 250 28"
            class="doc-hero-spring-secondary"
          />
          <path
            d="M 10 80 C 32 80, 48 8, 86 14 C 114 19, 134 36, 166 26 C 190 22, 218 29, 250 28"
            class="doc-hero-spring-primary"
          />
          <circle cx="86" cy="14" r="4.5" class="doc-hero-spring-dot" />
          <circle cx="166" cy="26" r="3" class="doc-hero-spring-dot" />
        </svg>

        <div class="doc-hero-live-row doc-hero-live-row--between">
          <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-doc-toggle aria-pressed="false">
            ${icon(ICONS.sparkles, 15)}
            <span>${morphLabel}</span>
          </button>
          <div class="doc-hero-live-pills-inline">
            <span class="doc-hero-live-chip-tag">${en ? 'Bouncy' : 'Con rebote'}</span>
            <span class="doc-hero-live-chip-tag">${en ? 'Calm' : 'Sereno'}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderElevationHero(en: boolean): string {
  const lbl = en ? 'Level' : 'Nivel';
  const levels: ReadonlyArray<{ level: string; token: string; dp: string; bg: string; shadow: string }> = [
    { level: `${lbl} 0`, token: 'surface', dp: '0dp', bg: 'var(--mn-color-surface)', shadow: 'var(--mn-elevation-0)' },
    { level: `${lbl} 1`, token: 'container-low', dp: '1dp', bg: 'var(--mn-color-surface-container-low)', shadow: 'var(--mn-elevation-1)' },
    { level: `${lbl} 2`, token: 'container', dp: '3dp', bg: 'var(--mn-color-surface-container)', shadow: 'var(--mn-elevation-2)' },
    { level: `${lbl} 3`, token: 'container-high', dp: '6dp', bg: 'var(--mn-color-surface-container-high)', shadow: 'var(--mn-elevation-3)' },
  ];

  return `
    <div class="doc-hero-live doc-hero-live--elevation" data-art-tone="elevation">
      <div class="doc-hero-live-elev-stack">
        ${levels
          .map(
            (l, i) => `
              <div
                class="doc-hero-live-elev-layer"
                style="--_step: ${i}; background: ${l.bg}; box-shadow: ${l.shadow}"
              >
                <div class="doc-hero-live-elev-left">
                  <strong class="mn-label-large">${l.level}</strong>
                  <span class="doc-hero-live-mono">${l.token}</span>
                </div>
                <span class="doc-hero-live-chip-tag">${l.dp}</span>
              </div>
            `,
          )
          .join('')}
      </div>
    </div>
  `;
}

/** The spacing scale to size, and the same button at three density steps (from there on it keeps its 32px minimum). */
function renderLayoutHero(en: boolean): string {
  return `
    <div class="doc-hero-live doc-hero-live--layout" data-art-tone="layout">
      <div class="doc-hero-live-panel">
        <div class="doc-hero-live-space" aria-hidden="true">
          ${[4, 8, 12, 16, 24, 32, 40]
            .map(
              (px) => `
                <span class="doc-hero-live-space-step">
                  <span class="doc-hero-live-space-box" style="--_px: ${px}px"></span>
                  <span class="doc-hero-live-mono">${px}</span>
                </span>
              `,
            )
            .join('')}
        </div>
        <div class="doc-hero-live-card-head">
          <span class="mn-label-large">${en ? 'Density' : 'Densidad'}</span>
          <div class="doc-hero-live-row" style="gap: 6px" aria-hidden="true">
            ${[0, -1, -2]
              .map(
                (d) =>
                  `<span data-mn-density="${d}"><span class="mn-button" data-mn-variant="${d ? 'tonal' : 'filled'}" data-mn-size="s">${d}</span></span>`,
              )
              .join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderIconsHero(en: boolean): string {
  const sampleIcons: ReadonlyArray<{ path: string; active?: boolean }> = [
    { path: ICONS.sparkles, active: true },
    { path: ICONS.palette },
    { path: ICONS.widgets },
    { path: ICONS.search },
    { path: ICONS.favorite },
    { path: ICONS.notifications },
    { path: ICONS.settings },
    { path: ICONS.edit },
    { path: ICONS.share },
    { path: ICONS.check },
    { path: ICONS.code },
    { path: ICONS.layers },
  ];

  return `
    <div class="doc-hero-live doc-hero-live--icons" data-art-tone="icons">
      <div class="doc-hero-live-panel doc-hero-live-icons-card">
        <div class="doc-hero-live-icon-grid" aria-hidden="true">
          ${sampleIcons
            .map(
              (item) => `
                <span class="doc-hero-live-icon-tile${item.active ? ' doc-hero-live-icon-tile--active' : ''}">
                  ${icon(item.path, 20)}
                </span>
              `,
            )
            .join('')}
        </div>
        <div class="doc-hero-live-card-head">
          <span class="doc-hero-live-chip-tag">${ICON_COUNT} ${en ? 'built in' : 'incluidos'}</span>
          <span class="doc-hero-live-mono">${en ? 'no icon font' : 'sin fuente de iconos'}</span>
        </div>
      </div>
    </div>
  `;
}

function renderDevelopHero(en: boolean): string {
  const layers = ['tokens', 'base', 'surfaces', 'components', 'variants'] as const;
  return `
    <div class="doc-hero-live doc-hero-live--develop" data-art-tone="develop">
      <div class="doc-hero-live-panel doc-hero-live-dev-card">
        <div class="doc-hero-live-layers" aria-label="${en ? 'CSS cascade layers' : 'Capas CSS'}">
          ${layers.map((l) => `<span class="doc-hero-live-layer-pill">${l}</span>`).join('')}
        </div>

        <pre class="doc-hero-live-code" aria-hidden="true"><code><span class="hl-keyword">@import</span> <span class="hl-string">'@moni-labs/ui/styles'</span>;
<span class="hl-tag">&lt;mn-switch</span> <span class="hl-attr">checked</span><span class="hl-tag">&gt;&lt;/mn-switch&gt;</span></code></pre>

        <div class="doc-hero-live-row doc-hero-live-row--between">
          <div class="doc-hero-live-row" style="gap: 8px">
            <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="xs">
              ${icon(ICONS.code, 15)}
              <span>${en ? 'Run' : 'Probar'}</span>
            </button>
            <label class="mn-switch doc-hero-live-switch">
              <input type="checkbox" checked aria-label="${en ? 'Toggle preview' : 'Interruptor de muestra'}" />
            </label>
          </div>
          <span class="doc-hero-live-chip-tag">${en ? 'No dependencies' : 'Sin dependencias'}</span>
        </div>
      </div>
    </div>
  `;
}

function renderDemosHero(en: boolean): string {
  const trackTitle = en ? 'Midnight light' : 'Luz de medianoche';
  const trackSub = en ? 'Southern Orchestra' : 'Orquesta del Sur';
  const inboxTitle = en ? 'Mail' : 'Correo';
  const inboxSub = en ? '2 unread messages' : '2 correos sin leer';
  const playAria = en ? 'Play or pause preview' : 'Reproducir o pausar muestra';

  return `
    <div class="doc-hero-live doc-hero-live--demos" data-art-tone="demos">
      <div class="doc-hero-live-stack">
        <div class="mn-card doc-hero-live-mini-player" data-mn-variant="elevated">
          <div class="doc-hero-live-player-row">
            <span class="doc-hero-live-thumb">
              ${mediaImg('vinylTurntable', '', { eager: true })}
            </span>
            <div class="doc-hero-live-player-copy">
              <strong class="mn-title-small mn-truncate">${trackTitle}</strong>
              <span class="mn-label-small mn-text-muted mn-truncate">${trackSub}</span>
            </div>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="filled" data-mn-size="xs" aria-label="${playAria}">
              ${icon(ICONS.play, 16)}
            </button>
          </div>
          <div class="mn-progress" role="progressbar" aria-valuenow="44" aria-valuemin="0" aria-valuemax="100" aria-label="${trackTitle}" style="--mn-progress-value: 0.44">
            <div class="mn-progress-active"></div>
            <div class="mn-progress-track"></div>
          </div>
        </div>

        <div class="mn-card doc-hero-live-mini-inbox" data-mn-variant="elevated">
          <div class="doc-hero-live-inbox-left">
            <span class="mn-badge-anchor">
              <span class="doc-hero-live-inbox-icon">${icon(ICONS.mail, 18)}</span>
              <span class="mn-badge" data-mn-position="top-end" data-mn-outlined>2</span>
            </span>
            <div class="doc-hero-live-player-copy">
              <strong class="mn-label-large mn-truncate">${inboxTitle}</strong>
              <span class="mn-label-small mn-text-muted mn-truncate">${inboxSub}</span>
            </div>
          </div>
          <label class="mn-switch doc-hero-live-switch">
            <input type="checkbox" checked aria-label="${inboxSub}" />
          </label>
        </div>
      </div>
    </div>
  `;
}

function renderDefaultHero(en: boolean): string {
  const actionLabel = en ? 'Get started' : 'Empezar';
  return `
    <div class="doc-hero-live doc-hero-live--default" data-art-tone="default">
      <div class="doc-hero-live-panel doc-hero-live-start-card">
        <div class="doc-hero-live-cmd" aria-label="${en ? 'Install command' : 'Comando de instalación'}">
          <span class="doc-hero-live-cmd-prompt" aria-hidden="true">$</span>
          <code>bun add @moni-labs/ui</code>
        </div>

        <div class="doc-hero-live-row doc-hero-live-row--center">
          <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">
            ${icon(ICONS.sparkles, 18)}
            <span>${actionLabel}</span>
          </button>
          <button type="button" class="mn-chip" data-doc-toggle aria-pressed="true">
            ${icon(ICONS.check, 15)}
            <span>${en ? 'CSS first' : 'Primero CSS'}</span>
          </button>
        </div>

        <div class="doc-hero-live-pills-inline doc-hero-live-pills-inline--center">
          <span class="doc-hero-live-chip-tag">${kb('css', en)} ${en ? 'of CSS' : 'de CSS'}</span>
          <span class="doc-hero-live-chip-tag">${en ? 'No dependencies' : 'Sin dependencias'}</span>
        </div>
      </div>
    </div>
  `;
}

/** Renders the live, interactive M3E specimen for any section, hub, or guide hero. */
export function renderSectionHeroArt(tone: HeroTone): string {
  const en = getLang() === 'en';
  switch (tone) {
    case 'components':
      return renderComponentsHero(en);
    case 'styles':
      return renderStylesHero(en);
    case 'color':
      return renderColorHero(en);
    case 'type':
      return renderTypeHero(en);
    case 'shapes':
      return renderShapesHero();
    case 'motion':
      return renderMotionHero(en);
    case 'elevation':
      return renderElevationHero(en);
    case 'layout':
      return renderLayoutHero(en);
    case 'icons':
      return renderIconsHero(en);
    case 'develop':
      return renderDevelopHero(en);
    case 'demos':
      return renderDemosHero(en);
    default:
      return renderDefaultHero(en);
  }
}
