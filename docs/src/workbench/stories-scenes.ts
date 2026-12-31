import {
  enhanceBottomSheet,
  enhanceButtonGroup,
  enhanceCarousel,
  enhanceDatePicker,
  enhanceForm,
  enhanceLoadingIndicator,
  enhanceSeekbar,
  enhanceSlider,
  enhanceSplitButton,
  enhanceTabs,
  enhanceTimePicker,
  enhanceToolbar,
  showSnackbar,
  M3E_SHAPE_NAMES,
  type OpenDetail,
  positionAnchored,
} from '@moni-labs/ui';
import { ELEMENT_COUNT, kb } from '../docs/facts.ts';
import { ICONS, icon } from '../icons.ts';
import { createPlaceholderImageDataUri, type ComponentStory } from './types.ts';

function esc(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));
}

function ensureSceneStyles(doc: Document): void {
  if (doc.getElementById('mn-scene-styles')) return;
  const style = doc.createElement('style');
  style.id = 'mn-scene-styles';
  style.textContent = `
    .sc-shell {
      min-block-size: 100dvh;
    }
    .sc-mobile-only {
      display: none;
    }
    @container mn-shell (inline-size < 600px) {
      .sc-mobile-only {
        display: inline-flex;
      }
      .sc-hide-compact {
        display: none !important;
      }
    }
    .sc-main {
      display: flex;
      flex-direction: column;
      gap: 20px;
      padding: clamp(12px, 2.5vw, 24px);
      padding-block-end: 152px;
      min-inline-size: 0;
    }
    @media (min-width: 600px) {
      .sc-main {
        padding-block-end: 108px;
      }
    }
    .sc-header-band {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .sc-chip-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .sc-kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
      gap: 12px;
    }
    .sc-table-wrap {
      inline-size: 100%;
      overflow-x: auto;
      border-radius: var(--mn-shape-lg);
      border: 1px solid var(--mn-color-outline-variant);
      background: var(--mn-color-surface);
    }
    .sc-fab-dock {
      position: fixed;
      inset-block-end: 88px;
      inset-inline-end: 16px;
      z-index: 25;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      pointer-events: none;
    }
    .sc-fab-dock > .mn-fab {
      pointer-events: auto;
    }
    .sc-fab-dock > .mn-fab-menu {
      position: absolute;
      inset-block-end: 68px;
      inset-inline-end: 0;
    }
    .sc-fab-dock > .mn-fab-menu[data-mn-open] {
      pointer-events: auto;
    }
    @media (min-width: 600px) {
      .sc-fab-dock {
        inset-block-end: 24px;
        inset-inline-end: 24px;
      }
    }
    .sc-sticker-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 310px), 1fr));
      gap: 16px;
      align-items: start;
    }
    .sc-swatch-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(112px, 1fr));
      gap: 8px;
    }
    .sc-swatch {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-block-size: 64px;
      padding: 8px 10px;
      border-radius: var(--mn-shape-md);
      font-size: 0.72rem;
      font-weight: 600;
      border: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 55%, transparent);
    }
  `;
  doc.head.appendChild(style);
}

export const SCENE_STORIES: readonly ComponentStory[] = [
  /* ==========================================================================
   * SCENE 1: ADAPTIVE WORKSPACE (M3 APP SHELL + LIST-DETAIL CANONICAL)
   * Inspired by BeerCSS Gmail/Workspace Shell & M3 Canonical List-Detail
   * ========================================================================== */
  {
    id: 'scene-workspace',
    title: 'Adaptive Workspace (List-Detail)',
    category: 'Escenas Responsive',
    fullBleed: true,
    description:
      'App Shell adaptativo completo: Navigation Rail (>=600px) ↔ Bottom Nav Bar (<600px) + Scaffold List-Detail (>=840px) + FAB Menu + Drawer.',
    knobs: [
      { type: 'boolean', key: 'railExpanded', label: 'Rail expandido', defaultValue: false },
      { type: 'select', key: 'appBarVariant', label: 'App Bar', options: ['small', 'medium'], defaultValue: 'small' },
    ],
    renderInteractive(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const railExpanded = Boolean(ctx.knobs.railExpanded);
      const appBarVariant = String(ctx.knobs.appBarVariant ?? 'small');
      const panel = document.createElement('section');
      panel.setAttribute('data-qa', 'scene-workspace-interactive');
      panel.style.cssText = 'display:flex;flex-direction:column;gap:12px;padding:clamp(10px, 2vw, 16px);background:var(--mn-color-surface-container-low);border-block-end:1px solid var(--mn-color-outline-variant);inline-size:100%;min-inline-size:0';
      panel.innerHTML = `
        <header class="mn-app-bar" ${appBarVariant === 'medium' ? 'data-mn-variant="medium"' : ''} style="position:static;border-radius:var(--mn-shape-lg);border:1px solid var(--mn-color-outline-variant)">
          <button type="button" class="mn-button mn-icon-button" commandfor="wb-ws-rail" command="--toggle" aria-label="Menú">${icon(ICONS.menu)}</button>
          <div class="mn-app-bar-titles">
            <h2 class="mn-app-bar-title">Preview Workspace (${esc(appBarVariant)})</h2>
            <p class="mn-app-bar-subtitle">Rail ${railExpanded ? 'expandido' : 'colapsado'}</p>
          </div>
          <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-int-ws-ping>Notificar</button>
        </header>
        <div class="mn-row" style="gap:10px;align-items:stretch">
          <nav class="mn-nav-rail" id="wb-ws-rail" ${railExpanded ? 'data-mn-expanded' : ''} aria-label="Rail preview" style="position:static;block-size:210px;padding-block:16px;max-inline-size:100%;border:1px solid var(--mn-color-outline-variant);border-radius:var(--mn-shape-lg)">
            <button type="button" class="mn-nav-item" aria-current="page" aria-label="Recibidos"><span class="mn-nav-item-pill">${icon(ICONS.home)}</span><span>Recibidos</span></button>
            <button type="button" class="mn-nav-item" aria-label="Destacados"><span class="mn-nav-item-pill">${icon(ICONS.sparkles)}</span><span>Destacados</span></button>
          </nav>
          <article class="mn-card" data-mn-variant="outlined" style="flex:1 1 200px;min-inline-size:0;gap:8px">
            <strong class="mn-title-small mn-emphasized">List-Detail interactivo</strong>
            <p class="mn-body-small" style="margin:0;color:var(--mn-color-on-surface-variant)">Alterna el rail desde el knob o el ícono superior.</p>
          </article>
        </div>
      `;
      const rail = panel.querySelector<HTMLElement>('.mn-nav-rail')!;
      const onPing = () => {
        showSnackbar('Notificación de Workspace');
        ctx.log('scene-workspace interactive: snackbar enviado');
      };
      const onNav = (e: MouseEvent) => {
        const item = (e.target as Element).closest<HTMLElement>('.mn-nav-item');
        if (!item) return;
        rail.querySelectorAll('.mn-nav-item').forEach((n) => n.removeAttribute('aria-current'));
        item.setAttribute('aria-current', 'page');
        ctx.log(`scene-workspace interactive: nav "${item.textContent?.trim()}"`);
      };
      rail.addEventListener('openchange', (e) => ctx.log(`scene-workspace interactive: rail open=${(e as CustomEvent<OpenDetail>).detail.open}`));
      panel.querySelector('[data-int-ws-ping]')!.addEventListener('click', onPing);
      rail.addEventListener('click', onNav);
      ctx.onCleanup(() => rail.removeEventListener('click', onNav));
      host.appendChild(panel);
    },
    renderMatrix(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const railExpanded = Boolean(ctx.knobs.railExpanded);
      const appBarVariant = String(ctx.knobs.appBarVariant ?? 'small');
      const items = [
        {
          id: 'm1',
          sender: 'Material Design Team',
          subject: 'Expressive Motion & Spring Tokens v2.4',
          preview: 'Nuevas curvas spatial-fast y morph entre 35 formas precompiladas en build-time.',
          time: '10:42',
          unread: true,
          tag: 'Spec',
        },
        {
          id: 'm2',
          sender: 'Diseño de Sistemas',
          subject: 'Auditoría responsive en Window Size Classes',
          preview: 'Revisar transición Compact (<600px) → Medium (600px) → Expanded (840px) → Large (1200px).',
          time: '09:15',
          unread: true,
          tag: 'QA',
        },
        {
          id: 'm3',
          sender: 'Accesibilidad WCAG 2.2',
          subject: 'Objetivos táctiles 48dp y Forced Colors',
          preview: 'Todos los controles pasan hit-target 48×48dp con pseudo-elemento y foco visible.',
          time: 'Ayer',
          unread: false,
          tag: 'A11y',
        },
        {
          id: 'm4',
          sender: 'HCT Color Engine',
          subject: 'Sub-temas aislados con &lt;mn-theme&gt; y OKLCH',
          preview: 'Validado contraste high y medium en las 9 variantes oficiales SPEC_2025.',
          time: 'Lun',
          unread: false,
          tag: 'Tema',
        },
      ];

      const fabActions = ['Redactar mensaje', 'Nueva tarea', 'Crear reunión', 'Subir archivo'];

      host.innerHTML = `
        <div class="mn-shell sc-shell" data-qa="scene-workspace-shell">
          <nav class="mn-nav-rail" id="sc-rail" ${railExpanded ? 'data-mn-expanded' : ''} aria-label="Navegación workspace">
            <button type="button" class="mn-button mn-icon-button" commandfor="sc-rail" command="--toggle" aria-label="Menú">
              ${icon(ICONS.menu)}
            </button>
            <button type="button" class="mn-fab" data-sc-compose>
              ${icon(ICONS.fab)}<span>Nuevo</span>
            </button>
            <span class="mn-nav-rail-section">Bandejas</span>
            <button type="button" class="mn-nav-item" aria-current="page">
              <span class="mn-nav-item-pill">${icon(ICONS.home)}</span><span>Recibidos</span>
            </button>
            <button type="button" class="mn-nav-item">
              <span class="mn-nav-item-pill">${icon(ICONS.sparkles)}</span><span>Destacados</span>
            </button>
            <button type="button" class="mn-nav-item">
              <span class="mn-nav-item-pill">${icon(ICONS.layers)}</span><span>Proyectos</span>
            </button>
            <button type="button" class="mn-nav-item">
              <span class="mn-nav-item-pill">${icon(ICONS.palette)}</span><span>Temas</span>
            </button>
          </nav>

          <header class="mn-app-bar" ${appBarVariant === 'medium' ? 'data-mn-variant="medium"' : ''} style="border-block-end:1px solid var(--mn-color-outline-variant)">
            <button type="button" class="mn-button mn-icon-button sc-mobile-only" data-mn-variant="standard" commandfor="sc-ws-drawer" command="show-modal" aria-label="Abrir menú">
              ${icon(ICONS.menu)}
            </button>
            <div class="mn-app-bar-titles">
              <h1 class="mn-app-bar-title">Bandeja Expressive</h1>
              <p class="mn-app-bar-subtitle">4 conversaciones · List-Detail adaptativo</p>
            </div>
            <label class="mn-search-bar sc-hide-compact" style="max-inline-size:280px;min-block-size:48px;padding-inline:12px">
              ${icon(ICONS.search, 18)}
              <input type="search" placeholder="Buscar mensajes..." aria-label="Buscar mensajes" />
            </label>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" data-sc-notify aria-label="Notificaciones">
              ${icon(ICONS.sparkles)}
            </button>
          </header>

          <main class="sc-main">
            <div class="sc-header-band">
              <div class="sc-chip-strip" role="group" aria-label="Filtros">
                <button type="button" class="mn-chip" data-mn-variant="filter" aria-pressed="true">${icon(ICONS.check, 16)}Todos</button>
                <button type="button" class="mn-chip" data-mn-variant="filter" aria-pressed="false">No leídos <span class="mn-badge">2</span></button>
                <button type="button" class="mn-chip" data-mn-variant="filter" aria-pressed="false">QA</button>
                <button type="button" class="mn-chip" data-mn-variant="assist">Ordenar</button>
              </div>
              <div class="mn-button-group" data-mn-variant="connected" role="group" aria-label="Vista">
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="true">Lista</button>
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="false">Compacta</button>
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="false">Split</button>
              </div>
            </div>

            <div class="mn-scaffold" data-mn-layout="list-detail" data-qa="ws-scaffold">
              <section aria-label="Lista de mensajes" style="min-inline-size:0">
                <div class="mn-list" data-mn-variant="segmented" role="listbox" aria-label="Conversaciones">
                  ${items
                    .map(
                      (m, idx) => `
                    <button type="button" class="mn-list-item" role="option" data-msg-id="${m.id}" aria-selected="${idx === 0 ? 'true' : 'false'}" style="border:0;text-align:start;cursor:pointer;inline-size:100%">
                      <span class="mn-shape" data-mn-shape="${idx % 2 === 0 ? 'soft-burst' : 'cookie-7'}" style="--mn-shape-size:40px;flex-shrink:0;background:var(--mn-color-primary-container);color:var(--mn-color-on-primary-container);display:inline-grid;place-items:center;font-weight:700;font-size:0.8rem">${m.sender[0]}</span>
                      <span class="mn-list-item-body">
                        <span class="mn-list-item-headline" style="display:flex;justify-content:space-between;gap:8px">
                          <strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${m.sender}</strong>
                          <span class="mn-label-small" style="color:var(--mn-color-on-surface-variant);flex-shrink:0">${m.time}</span>
                        </span>
                        <span class="mn-label-medium mn-emphasized" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${m.subject}</span>
                        <span class="mn-list-item-supporting" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${m.preview}</span>
                      </span>
                      ${m.unread ? '<span class="mn-badge" data-mn-dot aria-label="No leído"></span>' : ''}
                    </button>
                  `,
                    )
                    .join('')}
                </div>
              </section>

              <article class="mn-card" data-mn-variant="outlined" style="min-inline-size:0;gap:16px" data-qa="ws-detail">
                <div class="sc-header-band">
                  <div style="min-inline-size:0">
                    <span class="mn-label-small mn-emphasized" style="color:var(--mn-color-primary)" data-detail-tag>${items[0]!.tag}</span>
                    <h2 class="mn-headline-small mn-emphasized" style="margin:4px 0 2px" data-detail-subject>${items[0]!.subject}</h2>
                    <span class="mn-body-small" style="color:var(--mn-color-on-surface-variant)" data-detail-sender>${items[0]!.sender} · ${items[0]!.time}</span>
                  </div>
                  <div class="mn-split-button" data-qa="ws-split">
                    <button type="button" class="mn-button" data-sc-reply>${icon(ICONS.check)}Responder</button>
                    <button type="button" class="mn-button" popovertarget="sc-ws-split-menu" aria-label="Más acciones">${icon(ICONS.chevronDown)}</button>
                  </div>
                  <div id="sc-ws-split-menu" class="mn-menu" data-mn-placement="bottom-end" popover>
                    <button type="button" class="mn-menu-item">Responder a todos</button>
                    <button type="button" class="mn-menu-item">Reenviar hilo</button>
                    <button type="button" class="mn-menu-item">Archivar conversación</button>
                  </div>
                </div>

                <hr class="mn-divider" />

                <p class="mn-body-large" style="margin:0" data-detail-body>
                  ${items[0]!.preview} Este panel demuestra cómo <code>.mn-scaffold[data-mn-layout="list-detail"]</code> se apila en 1 columna bajo 840px y se divide en maestro + detalle desde 840px en adelante, mientras <code>.mn-shell</code> alterna entre Bottom Navigation Bar y Navigation Rail al cruzar 600px.
                </p>

                <div class="mn-card" data-mn-variant="filled" style="gap:10px">
                  <strong class="mn-title-small mn-emphasized">Checklist de validación visual</strong>
                  <div class="mn-row">
                    <label class="mn-checkbox"><input type="checkbox" checked /><span>Sin desbordamiento horizontal en 320px</span></label>
                    <label class="mn-checkbox"><input type="checkbox" checked /><span>Rail ↔ NavBar en 600px</span></label>
                    <label class="mn-checkbox"><input type="checkbox" /><span>List-Detail 2 paneles en 840px</span></label>
                  </div>
                </div>

                <div class="mn-row" style="justify-content:flex-end">
                  <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="s" data-sc-archive>Archivar</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-sc-reply>Respuesta rápida</button>
                </div>
              </article>
            </div>
          </main>

          <nav class="mn-nav-bar" aria-label="Navegación móvil">
            <button type="button" class="mn-nav-item" aria-current="page"><span class="mn-nav-item-pill">${icon(ICONS.home)}</span><span>Recibidos</span></button>
            <button type="button" class="mn-nav-item"><span class="mn-nav-item-pill">${icon(ICONS.sparkles)}</span><span>Destacados</span></button>
            <button type="button" class="mn-nav-item"><span class="mn-nav-item-pill">${icon(ICONS.layers)}</span><span>Proyectos</span></button>
            <button type="button" class="mn-nav-item"><span class="mn-nav-item-pill">${icon(ICONS.palette)}</span><span>Temas</span></button>
          </nav>

          <div class="sc-fab-dock">
            <div id="sc-ws-fab-menu" class="mn-fab-menu" popover="manual" role="menu" data-sc-fab-menu>
              ${fabActions
                .map(
                  (label) =>
                    `<button type="button" role="menuitem" class="mn-fab-menu-item">${icon(ICONS.sparkles)}<span>${label}</span></button>`,
                )
                .join('')}
            </div>
            <button type="button" class="mn-fab" data-mn-fab-menu="sc-ws-fab-menu" data-sc-fab-toggle aria-expanded="false" aria-haspopup="menu" aria-label="Acciones rápidas">${icon(ICONS.fab)}</button>
          </div>
        </div>

        <dialog id="sc-ws-drawer" class="mn-sheet" data-mn-edge="start" closedby="any">
          <div class="mn-row" style="justify-content:space-between;margin-block-end:12px">
            <strong class="mn-title-large mn-emphasized">Workspace</strong>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" commandfor="sc-ws-drawer" command="close" aria-label="Cerrar">${icon(ICONS.close)}</button>
          </div>
          <div class="mn-list" data-mn-variant="segmented">
            <button type="button" class="mn-list-item" aria-selected="true" style="border:0;cursor:pointer;text-align:start">${icon(ICONS.home)}<span>Recibidos (4)</span></button>
            <button type="button" class="mn-list-item" style="border:0;cursor:pointer;text-align:start">${icon(ICONS.sparkles)}<span>Destacados</span></button>
            <button type="button" class="mn-list-item" style="border:0;cursor:pointer;text-align:start">${icon(ICONS.layers)}<span>Proyectos</span></button>
          </div>
        </dialog>
      `;

      const rail = host.querySelector<HTMLElement>('.mn-nav-rail');
      rail?.addEventListener('openchange', (e) => ctx.log(`workspace: rail open=${(e as CustomEvent<OpenDetail>).detail.open}`));

      const grp = host.querySelector<HTMLElement>('.mn-button-group');
      if (grp) ctx.onCleanup(enhanceButtonGroup(grp));

      const split = host.querySelector<HTMLElement>('.mn-split-button');
      if (split) ctx.onCleanup(enhanceSplitButton(split));
      host.querySelector('#sc-ws-split-menu')?.addEventListener('click', (e) => {
        const item = (e.target as Element).closest('.mn-menu-item');
        if (item) showSnackbar(`Acción: ${item.textContent?.trim()}`);
      });

      // Wire message selection
      host.querySelectorAll<HTMLButtonElement>('[data-msg-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const found = items.find((it) => it.id === btn.dataset.msgId);
          if (!found) return;
          host.querySelectorAll('[data-msg-id]').forEach((b) => b.setAttribute('aria-selected', 'false'));
          btn.setAttribute('aria-selected', 'true');
          const tag = host.querySelector('[data-detail-tag]');
          const sub = host.querySelector('[data-detail-subject]');
          const snd = host.querySelector('[data-detail-sender]');
          const body = host.querySelector('[data-detail-body]');
          if (tag) tag.textContent = found.tag;
          if (sub) sub.textContent = found.subject;
          if (snd) snd.textContent = `${found.sender} · ${found.time}`;
          if (body) body.textContent = `${found.preview} — Seleccionado en viewport ${window.innerWidth}×${window.innerHeight}px.`;
          ctx.log(`workspace: selected "${found.subject}"`);
        });
      });

      // Wire filter chips
      host.querySelectorAll<HTMLButtonElement>('.mn-chip[aria-pressed]').forEach((chip) => {
        chip.addEventListener('click', () => {
          chip.setAttribute('aria-pressed', String(chip.getAttribute('aria-pressed') !== 'true'));
        });
      });

      // FAB Menu: enhanceFabMenu() (auto-wired by enhanceAll) drives the anchored FAB shrink,
      // pill expansion from the inline-end edge, stagger, focus restoration, Escape and outside-click dismissal.
      const fabBtns = Array.from(host.querySelectorAll<HTMLButtonElement>('[data-sc-fab-menu] .mn-fab-menu-item'));
      const onFabItem = (e: Event) => {
        const b = e.currentTarget as HTMLButtonElement;
        showSnackbar(b.textContent?.trim() || 'Acción ejecutada');
        ctx.log(`workspace: fab-menu item "${b.textContent?.trim()}"`);
      };
      fabBtns.forEach((b) => b.addEventListener('click', onFabItem));
      ctx.onCleanup(() => {
        fabBtns.forEach((b) => b.removeEventListener('click', onFabItem));
      });

      host.querySelectorAll('[data-sc-reply], [data-sc-archive], [data-sc-notify], [data-sc-compose]').forEach((el) => {
        el.addEventListener('click', () => {
          showSnackbar(`Acción ejecutada (${el.textContent?.trim() || el.getAttribute('aria-label')})`);
        });
      });
    },
  },

  /* ==========================================================================
   * SCENE 2: MEDIA & MUSIC EXPRESSIVE (CAROUSEL + WAVY SEEKBAR + FEED)
   * ========================================================================== */
  {
    id: 'scene-media',
    title: 'Media & Audio Hub (Carousel + Wavy)',
    category: 'Escenas Responsive',
    fullBleed: true,
    description:
      'Escena multimedia M3E: Hero Carousel adaptativo, Wavy Media Seekbar, Circular Wavy, Loading Indicator 7-formas, Feed Grid y Floating Toolbar Scroll-Exit.',
    knobs: [
      { type: 'select', key: 'carousel', label: 'Carousel', options: ['hero', 'multi-browse', 'hero-centered', 'uncontained'], defaultValue: 'hero' },
      { type: 'boolean', key: 'playing', label: 'Reproduciendo', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const carouselVariant = String(ctx.knobs.carousel ?? 'hero') as 'hero' | 'multi-browse' | 'hero-centered' | 'uncontained';
      let playing = Boolean(ctx.knobs.playing);
      const panel = document.createElement('section');
      panel.setAttribute('data-qa', 'scene-media-interactive');
      panel.style.cssText = 'display:flex;flex-direction:column;gap:12px;padding:clamp(10px, 2vw, 16px);background:var(--mn-color-surface-container-low);border-block-end:1px solid var(--mn-color-outline-variant);inline-size:100%;min-inline-size:0';
      panel.innerHTML = `
        <div class="mn-card" data-mn-variant="filled" style="gap:10px">
          <div class="mn-row" style="justify-content:space-between;flex-wrap:wrap">
            <div class="mn-row">
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="filled" data-int-media-play aria-pressed="${playing}" aria-label="${playing ? 'Pausar' : 'Reproducir'}">${icon(playing ? ICONS.pause : ICONS.play, 20)}</button>
              <div>
                <strong class="mn-title-small mn-emphasized">Control multimedia (${esc(carouselVariant)})</strong>
                <div class="mn-body-small" style="color:var(--mn-color-on-surface-variant)" data-int-media-status>${playing ? 'Onda activa' : 'Onda en pausa'}</div>
              </div>
            </div>
            <mn-progress variant="circular" wavy value="62" size="40px"></mn-progress>
          </div>
          <div class="mn-seekbar" ${playing ? 'data-mn-playing' : ''} data-mn-value="62" data-mn-max="180" data-mn-buffered="140" data-mn-manual data-int-media-seek></div>
        </div>
      `;
      const bar = panel.querySelector<HTMLElement>('[data-int-media-seek]')!;
      const btn = panel.querySelector<HTMLButtonElement>('[data-int-media-play]')!;
      const st = panel.querySelector<HTMLElement>('[data-int-media-status]')!;
      ctx.onCleanup(
        enhanceSeekbar(bar, {
          playing,
          value: 62,
          max: 180,
          buffered: 140,
          onInput: ({ value }) => ctx.log(`scene-media interactive seek: ${Math.round(value)}s`),
        }),
      );
      const onPlay = () => {
        playing = !playing;
        bar.toggleAttribute('data-mn-playing', playing);
        btn.setAttribute('aria-pressed', String(playing));
        btn.setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
        btn.innerHTML = icon(playing ? ICONS.pause : ICONS.play, 20);
        st.textContent = playing ? 'Onda activa' : 'Onda en pausa';
        ctx.log(`scene-media interactive: playing=${playing}`);
      };
      btn.addEventListener('click', onPlay);
      ctx.onCleanup(() => btn.removeEventListener('click', onPlay));
      host.appendChild(panel);
    },
    renderMatrix(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const carouselVariant = String(ctx.knobs.carousel ?? 'hero') as 'hero' | 'multi-browse' | 'hero-centered' | 'uncontained';
      const slides = [
        { title: 'Expressive Beats', sub: 'Sesión espacial · 42 min', c1: '#6750A4', c2: '#381E72' },
        { title: 'Neon Horizon', sub: 'Ambient · 36 min', c1: '#006874', c2: '#00363D' },
        { title: 'Solar Pulse', sub: 'Lo-Fi · 51 min', c1: '#B3261E', c2: '#601410' },
        { title: 'Deep Forest', sub: 'Acústico · 29 min', c1: '#2E6C00', c2: '#133100' },
        { title: 'Cobalt Wave', sub: 'Synth · 48 min', c1: '#005AC1', c2: '#002F6C' },
      ];

      host.innerHTML = `
        <div class="mn-shell sc-shell" data-qa="scene-media-shell">
          <header class="mn-app-bar" style="border-block-end:1px solid var(--mn-color-outline-variant)">
            <div class="mn-app-bar-titles">
              <h1 class="mn-app-bar-title">Estudio Multimedia</h1>
              <p class="mn-app-bar-subtitle">Carousel · Wavy Seekbar · Feed responsive</p>
            </div>
            <div class="mn-loading-indicator" data-mn-contained role="progressbar" aria-label="Sincronizando" style="--mn-loading-indicator-size:36px">
              <span class="mn-loading-indicator-shape"></span>
            </div>
          </header>

          <main class="sc-main" data-sc-media-main>
            <div class="mn-carousel" data-mn-variant="${carouselVariant}" data-mn-manual style="block-size:clamp(190px, 32vw, 280px)" data-qa="media-carousel">
              <div class="mn-carousel-track">
                ${slides
                  .map(
                    (sl) => `
                  <figure class="mn-carousel-item" style="margin:0">
                    <img class="mn-carousel-media" src="${createPlaceholderImageDataUri(sl.title, sl.c1, sl.c2)}" alt="${sl.title}" />
                    <figcaption class="mn-carousel-caption"><strong>${sl.title}</strong> · ${sl.sub}</figcaption>
                  </figure>
                `,
                  )
                  .join('')}
              </div>
            </div>

            <section class="mn-card" data-mn-variant="filled" style="gap:14px">
              <div class="sc-header-band">
                <div class="mn-row">
                  <button type="button" class="mn-button mn-icon-button" data-mn-variant="filled" data-mn-size="m" data-sc-play aria-pressed="true" aria-label="Pausar">
                    ${icon(ICONS.pause, 24)}
                  </button>
                  <div style="min-inline-size:0">
                    <div class="mn-title-medium mn-emphasized">Material Expressive Suite — Movimiento III</div>
                    <div class="mn-body-small" style="color:var(--mn-color-on-surface-variant)" data-sc-seek-label>Reproduciendo · Onda activa</div>
                  </div>
                </div>
                <div class="mn-row">
                  <mn-progress variant="circular" wavy value="68" size="44px"></mn-progress>
                  <span class="mn-label-medium" dir="ltr" style="font-family:var(--mn-font-mono)" data-sc-seek-time>1:12 / 3:20</span>
                </div>
              </div>
              <div class="mn-seekbar" data-mn-playing data-mn-value="72" data-mn-max="200" data-mn-buffered="156" data-mn-manual data-sc-seekbar></div>
            </section>

            <div class="mn-scaffold" data-mn-layout="feed">
              ${slides
                .map(
                  (sl, idx) => `
                <article class="mn-card" data-mn-variant="${idx % 2 === 0 ? 'elevated' : 'outlined'}" data-mn-interactive style="padding:0;overflow:hidden;gap:0">
                  <img src="${createPlaceholderImageDataUri(sl.title, sl.c1, sl.c2, 480, 260)}" alt="${sl.title}" style="inline-size:100%;aspect-ratio:16/9;object-fit:cover;display:block" />
                  <div style="padding:16px;display:flex;flex-direction:column;gap:8px">
                    <div class="mn-row" style="justify-content:space-between">
                      <strong class="mn-title-medium mn-emphasized">${sl.title}</strong>
                      <span class="mn-badge">${idx + 1}2</span>
                    </div>
                    <p class="mn-body-small" style="margin:0;color:var(--mn-color-on-surface-variant)">${sl.sub}</p>
                    <div class="mn-row" style="justify-content:space-between;margin-block-start:4px">
                      <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">${icon(ICONS.play, 16)}Escuchar</button>
                      <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs" aria-label="Favorito">${icon(ICONS.sparkles, 18)}</button>
                    </div>
                  </div>
                </article>
              `,
                )
                .join('')}
            </div>
          </main>

          <div class="mn-toolbar" data-mn-variant="vibrant" data-sc-floating-tb role="toolbar" aria-label="Controles flotantes" style="position:fixed;inset-block-end:16px;inset-inline:0;margin-inline:auto;inline-size:fit-content;z-index:25">
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Inicio">${icon(ICONS.home)}</button>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Buscar">${icon(ICONS.search)}</button>
            <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">${icon(ICONS.play)}Mix</button>
            <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Temas">${icon(ICONS.palette)}</button>
          </div>
        </div>
      `;

      const car = host.querySelector<HTMLElement>('[data-qa="media-carousel"]');
      if (car) ctx.onCleanup(enhanceCarousel(car, { variant: carouselVariant }));

      const loader = host.querySelector<HTMLElement>('.mn-loading-indicator');
      if (loader) ctx.onCleanup(enhanceLoadingIndicator(loader));

      const bar = host.querySelector<HTMLElement>('[data-sc-seekbar]')!;
      const playBtn = host.querySelector<HTMLButtonElement>('[data-sc-play]')!;
      const seekLabel = host.querySelector<HTMLElement>('[data-sc-seek-label]')!;
      const seekTime = host.querySelector<HTMLElement>('[data-sc-seek-time]')!;
      let playing = true;
      ctx.onCleanup(
        enhanceSeekbar(bar, {
          playing: true,
          value: 72,
          max: 200,
          buffered: 156,
          onInput: ({ value }) => {
            const m = Math.floor(value / 60);
            const s = String(Math.floor(value % 60)).padStart(2, '0');
            seekTime.textContent = `${m}:${s} / 3:20`;
          },
        }),
      );
      playBtn.addEventListener('click', () => {
        playing = !playing;
        bar.toggleAttribute('data-mn-playing', playing);
        playBtn.setAttribute('aria-pressed', String(playing));
        playBtn.setAttribute('aria-label', playing ? 'Pausar' : 'Reproducir');
        playBtn.innerHTML = icon(playing ? ICONS.pause : ICONS.play, 24);
        seekLabel.textContent = playing ? 'Reproduciendo · Onda activa' : 'En pausa · Onda aplanada';
        ctx.log(`media scene: playing=${playing}`);
      });

      const tb = host.querySelector<HTMLElement>('[data-sc-floating-tb]');
      if (tb) ctx.onCleanup(enhanceToolbar(tb, { scrollExit: true }));
    },
  },

  /* ==========================================================================
   * SCENE 3: FORMS, VALIDATION & PICKERS (SUPPORTING PANE)
   * ========================================================================== */
  {
    id: 'scene-forms',
    title: 'Formularios, Validación & Pickers',
    category: 'Escenas Responsive',
    fullBleed: true,
    description:
      'Scaffold Supporting-Pane (>=840px) con Text Fields, Validación nativa, Combobox ARIA 1.2, Slider v2 Range, Switches, Date Picker y Time Picker.',
    knobs: [
      { type: 'select', key: 'fieldVariant', label: 'Campos', options: ['outlined', 'filled'], defaultValue: 'outlined' },
      { type: 'boolean', key: 'error', label: 'Estado error', defaultValue: false },
      { type: 'boolean', key: 'disabled', label: 'Disabled', defaultValue: false },
    ],
    renderInteractive(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const fieldVariant = String(ctx.knobs.fieldVariant ?? 'outlined');
      const error = Boolean(ctx.knobs.error);
      const disabled = Boolean(ctx.knobs.disabled);
      const form = document.createElement('form');
      form.setAttribute('data-qa', 'scene-forms-interactive');
      form.style.cssText = 'display:flex;flex-direction:column;gap:12px;padding:clamp(10px, 2vw, 16px);background:var(--mn-color-surface-container-low);border-block-end:1px solid var(--mn-color-outline-variant);inline-size:100%;min-inline-size:0';
      form.innerHTML = `
        <div class="wb-grid-2">
          <div class="mn-field" data-mn-variant="${esc(fieldVariant)}" ${error ? 'data-mn-error' : ''}>
            <div class="mn-field-box">
              <input id="wb-int-sf-name" class="mn-field-input" required minlength="3" placeholder=" " value="${error ? 'a' : 'mn-studio'}" ${disabled ? 'disabled' : ''} />
              <label class="mn-field-label" for="wb-int-sf-name">Paquete</label>
            </div>
            <span class="mn-field-supporting">${error ? 'Mínimo 3 caracteres' : `Variante ${esc(fieldVariant)}`}</span>
          </div>
          <div class="mn-field" data-mn-variant="${esc(fieldVariant)}">
            <div class="mn-field-box">
              <input id="wb-int-sf-mail" type="email" class="mn-field-input" required placeholder=" " value="equipo@example.com" ${disabled ? 'disabled' : ''} />
              <label class="mn-field-label" for="wb-int-sf-mail">Correo</label>
            </div>
          </div>
        </div>
        <div class="mn-row" style="justify-content:flex-end">
          <button type="submit" class="mn-button" data-mn-variant="filled" data-mn-size="s" ${disabled ? 'disabled' : ''}>Validar</button>
        </div>
      `;
      ctx.onCleanup(enhanceForm(form));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        showSnackbar('Formulario preview válido');
        ctx.log('scene-forms interactive: valid submit');
      });
      form.addEventListener('invalid', () => ctx.log('scene-forms interactive: errores detectados'), true);
      host.appendChild(form);
    },
    renderMatrix(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const frameworks = ['HTML Semántico', 'Astro', 'React 19', 'Vue 3', 'Svelte 5', 'SolidJS', 'HTMX', 'Bun'];
      host.innerHTML = `
        <div class="mn-shell sc-shell">
          <header class="mn-app-bar" style="border-block-end:1px solid var(--mn-color-outline-variant)">
            <div class="mn-app-bar-titles">
              <h1 class="mn-app-bar-title">Configuración del Proyecto</h1>
              <p class="mn-app-bar-subtitle">Supporting-Pane · Validación nativa + Pickers</p>
            </div>
            <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" form="sc-settings-form">Guardar</button>
          </header>

          <main class="sc-main">
            <ol class="mn-stepper">
              <li class="mn-step" data-mn-completed><button type="button" class="mn-step-button"><span class="mn-step-dot">✓</span>Identidad</button></li>
              <li class="mn-step" aria-current="step"><button type="button" class="mn-step-button"><span class="mn-step-dot">2</span>Parámetros</button></li>
              <li class="mn-step"><button type="button" class="mn-step-button"><span class="mn-step-dot">3</span>Publicar</button></li>
            </ol>

            <div class="mn-scaffold" data-mn-layout="supporting-pane">
              <form id="sc-settings-form" class="mn-card" data-mn-variant="outlined" style="gap:18px;min-inline-size:0" novalidate>
                <h2 class="mn-title-large mn-emphasized" style="margin:0">Datos generales</h2>

                <div class="mn-grid" style="--mn-grid-min:210px">
                  <div class="mn-field" data-mn-variant="outlined">
                    <div class="mn-field-box">
                      <input id="sc-f-name" class="mn-field-input" required minlength="3" placeholder=" " value="mn-studio" />
                      <label class="mn-field-label" for="sc-f-name">Nombre del paquete</label>
                    </div>
                    <span class="mn-field-supporting">Mínimo 3 caracteres</span>
                  </div>

                  <div class="mn-field" data-mn-variant="filled">
                    <div class="mn-field-box">
                      <input id="sc-f-email" type="email" class="mn-field-input" required placeholder=" " value="equipo@example.com" />
                      <label class="mn-field-label" for="sc-f-email">Correo de contacto</label>
                    </div>
                    <span class="mn-field-supporting">Validación nativa i18n</span>
                  </div>
                </div>

                <div class="mn-combobox">
                  <div class="mn-field">
                    <div class="mn-field-box">
                      <input id="sc-f-fw" class="mn-field-input" placeholder="Seleccionar framework..." />
                      <label class="mn-field-label" for="sc-f-fw">Framework destino</label>
                    </div>
                  </div>
                  <div class="mn-listbox" popover="manual">
                    ${frameworks.map((fw) => `<div class="mn-option" data-mn-value="${fw.toLowerCase()}">${fw}</div>`).join('')}
                  </div>
                </div>

                <div class="mn-stack" style="gap:10px">
                  <span class="mn-label-large mn-emphasized">Rango de presupuesto de bundle (KB)</span>
                  <div class="mn-slider" data-mn-mode="range" data-mn-min="0" data-mn-max="100" data-mn-value-start="18" data-mn-value-end="68" data-mn-step="2" data-mn-manual data-sc-range-slider></div>
                </div>

                <div class="mn-row" style="gap:20px">
                  <label class="mn-switch"><input type="checkbox" checked /><span>SSR Zero-JS</span></label>
                  <label class="mn-switch"><input type="checkbox" checked /><span>Resortes Expressive</span></label>
                  <label class="mn-checkbox"><input type="checkbox" checked /><span>Prefijo configurable</span></label>
                </div>

                <div class="mn-row" role="radiogroup" aria-label="Nivel de contraste" style="gap:28px">
                  <label class="mn-radio"><input type="radio" name="sc-c" checked /><span>Standard</span></label>
                  <label class="mn-radio"><input type="radio" name="sc-c" /><span>Medium</span></label>
                  <label class="mn-radio"><input type="radio" name="sc-c" /><span>High</span></label>
                </div>

                <div class="mn-row" style="justify-content:flex-end">
                  <button type="reset" class="mn-button" data-mn-variant="text" data-mn-size="s">Restablecer</button>
                  <button type="submit" class="mn-button" data-mn-variant="filled" data-mn-size="m">${icon(ICONS.check)}Validar y guardar</button>
                </div>
              </form>

              <aside class="mn-stack" style="gap:16px;min-inline-size:0">
                <section class="mn-card" data-mn-variant="filled" style="align-items:center;padding-inline:clamp(6px, 2vw, 20px)">
                  <strong class="mn-title-small mn-emphasized" style="align-self:stretch;padding-inline:4px">Fecha de lanzamiento</strong>
                  <div class="mn-date-picker" data-sc-cal></div>
                </section>
                <section class="mn-card" data-mn-variant="outlined" style="align-items:center">
                  <strong class="mn-title-small mn-emphasized" style="align-self:stretch">Hora de despliegue</strong>
                  <div class="mn-time-picker" data-sc-dial></div>
                </section>
              </aside>
            </div>
          </main>
        </div>
      `;

      const form = host.querySelector<HTMLFormElement>('#sc-settings-form')!;
      ctx.onCleanup(enhanceForm(form));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        showSnackbar('Formulario válido y guardado.');
        ctx.log('forms scene: valid submit');
      });
      form.addEventListener('invalid', () => ctx.log('forms scene: validation errors highlighted'), true);

      const rangeEl = host.querySelector<HTMLElement>('[data-sc-range-slider]');
      if (rangeEl) ctx.onCleanup(enhanceSlider(rangeEl, { mode: 'range', min: 0, max: 100, valueStart: 18, valueEnd: 68, step: 2 }));

      const cal = host.querySelector<HTMLElement>('[data-sc-cal]');
      if (cal) ctx.onCleanup(enhanceDatePicker(cal, { mode: 'single', value: new Date() }));

      const dial = host.querySelector<HTMLElement>('[data-sc-dial]');
      if (dial) ctx.onCleanup(enhanceTimePicker(dial, { is24h: true, value: '14:30' }));
    },
  },

  /* ==========================================================================
   * SCENE 4: ANALYTICS DASHBOARD, TABLE & EDGE OVERLAYS
   * ========================================================================== */
  {
    id: 'scene-analytics',
    title: 'Dashboard, Tabla & Overlays en Bordes',
    category: 'Escenas Responsive',
    fullBleed: true,
    description:
      'Tarjetas KPI, Tabs, Data Table scrollable, Accordion, Tree View, Breadcrumb y Overlays (Bottom Sheet con detents, Dialog, Menu en bordes).',
    knobs: [
      { type: 'boolean', key: 'striped', label: 'Tabla cebreada', defaultValue: true },
      { type: 'range', key: 'kpiCount', label: 'KPIs visibles', min: 2, max: 4, defaultValue: 4 },
    ],
    renderInteractive(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const striped = Boolean(ctx.knobs.striped);
      const kpiCount = Math.max(2, Math.min(4, Number(ctx.knobs.kpiCount ?? 4)));
      const kpis = [
        ['Core CSS', kb('css', false)],
        ['Componentes', '38'],
        ['Roles Color', '61'],
        ['Touch WCAG', '48 dp'],
      ].slice(0, kpiCount);
      const panel = document.createElement('section');
      panel.setAttribute('data-qa', 'scene-analytics-interactive');
      panel.style.cssText = 'display:flex;flex-direction:column;gap:12px;padding:clamp(10px, 2vw, 16px);background:var(--mn-color-surface-container-low);border-block-end:1px solid var(--mn-color-outline-variant);inline-size:100%;min-inline-size:0';
      panel.innerHTML = `
        <div class="sc-kpi-grid">
          ${kpis.map(([lbl, val]) => `<div class="mn-card" data-mn-variant="elevated" style="padding:12px;gap:4px"><strong class="mn-title-large mn-emphasized" dir="ltr">${val}</strong><span class="mn-body-small" style="color:var(--mn-color-on-surface-variant)">${lbl}</span></div>`).join('')}
        </div>
        <div class="sc-table-wrap">
          <table class="mn-table" ${striped ? 'data-mn-striped' : ''}>
            <thead><tr><th>Paquete</th><th class="mn-table-num">Estado</th></tr></thead>
            <tbody>
              <tr><td>@moni-labs/ui</td><td class="mn-table-num">OK</td></tr>
              <tr><td>@moni-labs/ui-theme</td><td class="mn-table-num">OK</td></tr>
            </tbody>
          </table>
        </div>
      `;
      const onClick = (e: MouseEvent) => {
        const card = (e.target as Element).closest('.mn-card');
        if (card) ctx.log(`scene-analytics interactive: "${card.textContent?.trim()}"`);
      };
      panel.addEventListener('click', onClick);
      ctx.onCleanup(() => panel.removeEventListener('click', onClick));
      host.appendChild(panel);
    },
    renderMatrix(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const kpis = [
        { label: 'Core CSS', value: kb('css', false), shape: 'soft-burst', delta: 'Brotli' },
        { label: 'Componentes', value: '38', shape: 'clover-4', delta: '100%' },
        { label: 'Roles Color', value: '61', shape: 'cookie-7', delta: 'SPEC 25' },
        { label: 'Touch WCAG', value: '48 dp', shape: 'sunny', delta: 'AA' },
      ];

      host.innerHTML = `
        <div class="mn-shell sc-shell">
          <header class="mn-app-bar" style="border-block-end:1px solid var(--mn-color-outline-variant)">
            <div class="mn-app-bar-titles">
              <h1 class="mn-app-bar-title">Métricas & Overlays QA</h1>
              <p class="mn-app-bar-subtitle">Prueba tablas, tabs y colisión de menús en cada tamaño</p>
            </div>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-sc-open-sheet>Sheet</button>
            <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="s" commandfor="sc-an-dialog" command="show-modal">Dialog</button>
          </header>

          <main class="sc-main">
            <nav aria-label="Ruta">
              <ol class="mn-breadcrumb">
                <li><a href="#lab">Lab</a></li>
                <li><a href="#analytics">Métricas</a></li>
                <li><span aria-current="page">Auditoría SPEC 2025</span></li>
              </ol>
            </nav>

            <div class="sc-kpi-grid">
              ${kpis
                .map(
                  (k) => `
                <article class="mn-card" data-mn-variant="elevated" style="gap:10px">
                  <div class="mn-row" style="justify-content:space-between">
                    <span class="mn-shape" data-mn-shape="${k.shape}" style="--mn-shape-size:38px;background:var(--mn-color-tertiary-container)"></span>
                    <span class="mn-chip" data-mn-variant="assist" dir="ltr" style="min-block-size:28px;padding-inline:10px">${k.delta}</span>
                  </div>
                  <strong class="mn-headline-medium mn-emphasized" dir="ltr">${k.value}</strong>
                  <span class="mn-body-small" style="color:var(--mn-color-on-surface-variant)">${k.label}</span>
                </article>
              `,
                )
                .join('')}
            </div>

            <div class="mn-tabs" data-sc-tabs>
              <button type="button" class="mn-tab" aria-selected="true" aria-controls="sc-tp-table">Tabla de Paquetes</button>
              <button type="button" class="mn-tab" aria-selected="false" aria-controls="sc-tp-tree">Árbol & FAQ</button>
              <button type="button" class="mn-tab" aria-selected="false" aria-controls="sc-tp-edges">Bordes & Menús</button>
            </div>

            <div id="sc-tp-table" class="sc-table-wrap">
              <table class="mn-table">
                <thead>
                  <tr><th>Módulo</th><th>Estrategia</th><th>Dependencias</th><th>Estado</th></tr>
                </thead>
                <tbody>
                  <tr><td><code dir="ltr">@moni-labs/ui</code></td><td>Dual-Layer CSS-First</td><td>0 runtime</td><td><span class="mn-badge" style="background:var(--mn-color-primary);color:var(--mn-color-on-primary)">OK</span></td></tr>
                  <tr><td><code dir="ltr">@moni-labs/ui-theme</code></td><td>HCT SPEC_2025 + OKLCH</td><td>Opcional</td><td><span class="mn-badge" style="background:var(--mn-color-primary);color:var(--mn-color-on-primary)">OK</span></td></tr>
                  <tr><td><code dir="ltr">@moni-labs/ui-elements</code></td><td>13 Zero-Lit Web Components</td><td>0 Lit</td><td><span class="mn-badge" style="background:var(--mn-color-primary);color:var(--mn-color-on-primary)">OK</span></td></tr>
                  <tr><td><code dir="ltr">@moni-labs/ui/advanced</code></td><td>Wavy, Pickers, Carousel</td><td>0 runtime</td><td><span class="mn-badge" style="background:var(--mn-color-primary);color:var(--mn-color-on-primary)">OK</span></td></tr>
                </tbody>
              </table>
            </div>

            <div id="sc-tp-tree" class="mn-grid" style="--mn-grid-min:260px" hidden>
              <ul class="mn-tree">
                <li class="mn-tree-item" aria-expanded="true">
                  <div class="mn-tree-row"><span class="mn-tree-chevron">▸</span> packages/</div>
                  <ul>
                    <li class="mn-tree-item" aria-selected="true"><div class="mn-tree-row">core/styles/components</div></li>
                    <li class="mn-tree-item"><div class="mn-tree-row">theme/src/index.ts</div></li>
                    <li class="mn-tree-item"><div class="mn-tree-row">elements/src/index.ts</div></li>
                  </ul>
                </li>
              </ul>
              <div class="mn-stack">
                <details class="mn-accordion" name="sc-faq" open>
                  <summary class="mn-accordion-summary">¿Cómo se emula responsive total?</summary>
                  <div class="mn-accordion-body">Cada artboard corre en un iframe real con su propio viewport CSS y Window Size Class.</div>
                </details>
                <details class="mn-accordion" name="sc-faq">
                  <summary class="mn-accordion-summary">¿Cómo funcionan las guías estilo Figma?</summary>
                  <div class="mn-accordion-body">Superponen columnas M3 (4/8/12), grid 4dp/8dp, baseline, pixel grid en zoom alto y reglas interactivas.</div>
                </details>
              </div>
            </div>

            <div id="sc-tp-edges" class="mn-card" data-mn-variant="outlined" style="min-block-size:200px;justify-content:space-between" hidden>
              <div class="mn-row" style="justify-content:space-between">
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" popovertarget="sc-edge-menu-1" data-sc-menu-btn="sc-edge-menu-1">Menú Izquierda</button>
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" popovertarget="sc-edge-menu-2" data-sc-menu-btn="sc-edge-menu-2">Menú Derecha</button>
              </div>
              <p class="mn-body-small" style="margin:0;color:var(--mn-color-on-surface-variant)">Abre los menús en 320px vs 1280px para comprobar flip-block y clamping geométrico.</p>
              <div id="sc-edge-menu-1" class="mn-menu" popover>
                <button type="button" class="mn-menu-item">Inspeccionar tokens</button>
                <button type="button" class="mn-menu-item">Copiar CSS</button>
                <button type="button" class="mn-menu-item">Abrir en Docs</button>
              </div>
              <div id="sc-edge-menu-2" class="mn-menu" data-mn-variant="vibrant" popover>
                <button type="button" class="mn-menu-item">Modo Vibrant</button>
                <button type="button" class="mn-menu-item">Cambiar contraste</button>
                <button type="button" class="mn-menu-item">Reiniciar estado</button>
              </div>
            </div>
          </main>
        </div>

        <dialog id="sc-an-dialog" class="mn-dialog" closedby="any">
          <h2 class="mn-dialog-title">Confirmar auditoría</h2>
          <p class="mn-dialog-body">Este diálogo top-layer vive dentro del viewport emulado y adapta su ancho automáticamente en pantallas pequeñas.</p>
          <div class="mn-dialog-actions">
            <button type="button" class="mn-button" data-mn-variant="text" commandfor="sc-an-dialog" command="close">Cancelar</button>
            <button type="button" class="mn-button" data-mn-variant="filled" commandfor="sc-an-dialog" command="close">Aceptar</button>
          </div>
        </dialog>

        <dialog id="sc-an-sheet" class="mn-sheet" data-mn-edge="bottom" closedby="any">
          <h2 class="mn-title-large mn-emphasized" style="margin:0 0 8px">Bottom Sheet con Detents</h2>
          <p class="mn-body-medium" style="margin:0 0 16px;color:var(--mn-color-on-surface-variant)">Arrastra el handle hacia arriba o abajo para probar snap por velocidad.</p>
          <div class="mn-row" style="justify-content:flex-end">
            <button type="button" class="mn-button" data-mn-variant="tonal" commandfor="sc-an-sheet" command="close">Cerrar</button>
          </div>
        </dialog>
      `;

      const tabsEl = host.querySelector<HTMLElement>('[data-sc-tabs]');
      if (tabsEl) ctx.onCleanup(enhanceTabs(tabsEl));

      const sheet = host.querySelector<HTMLDialogElement>('#sc-an-sheet');
      if (sheet) {
        ctx.onCleanup(enhanceBottomSheet(sheet));
        host.querySelector('[data-sc-open-sheet]')?.addEventListener('click', () => {
          if (!sheet.open) sheet.showModal();
        });
      }

      host.querySelectorAll<HTMLButtonElement>('[data-sc-menu-btn]').forEach((btn) => {
        const menuId = btn.dataset.scMenuBtn!;
        const menu = host.querySelector<HTMLElement>(`#${menuId}`);
        if (!menu) return;
        let disp: (() => void) | null = null;
        menu.addEventListener('toggle', (e) => {
          const open = (e as ToggleEvent).newState === 'open';
          if (open) disp = positionAnchored(btn, menu, { placement: menuId.endsWith('2') ? 'bottom-end' : 'bottom-start', offset: 6 });
          else {
            disp?.();
            disp = null;
          }
        });
        ctx.onCleanup(() => disp?.());
      });
    },
  },

  /* ==========================================================================
   * SCENE 5: FIGMA-STYLE M3E STICKER SHEET (COMPLETE VISUAL AUDIT BOARD)
   * Inspired by Google M3 Figma Kit, matraic/m3e & material-web
   * ========================================================================== */
  {
    id: 'scene-sticker-sheet',
    title: 'Sticker Sheet M3E (Auditoría Visual)',
    category: 'Escenas Responsive',
    fullBleed: true,
    description:
      'Hoja completa estilo Figma Kit: paleta tonal, escala tipográfica Expressive, botones XS–XL, controles, progreso, formas y tarjetas para auditar coherencia visual.',
    knobs: [
      { type: 'select', key: 'buttonVariant', label: 'Botones', options: ['filled', 'tonal', 'elevated', 'outlined', 'text'], defaultValue: 'filled' },
      { type: 'range', key: 'progress', label: 'Progreso (%)', min: 0, max: 100, defaultValue: 72 },
      { type: 'boolean', key: 'showShapes', label: 'Formas', defaultValue: true },
    ],
    renderInteractive(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const bv = String(ctx.knobs.buttonVariant ?? 'filled');
      const progress = Number(ctx.knobs.progress ?? 72);
      const showShapes = Boolean(ctx.knobs.showShapes);
      const panel = document.createElement('section');
      panel.setAttribute('data-qa', 'scene-sticker-interactive');
      panel.style.cssText = 'display:flex;flex-direction:column;gap:12px;padding:clamp(10px, 2vw, 16px);background:var(--mn-color-surface-container-low);border-block-end:1px solid var(--mn-color-outline-variant);inline-size:100%;min-inline-size:0';
      panel.innerHTML = `
        <div class="mn-row" style="gap:10px">
          <button type="button" class="mn-button" data-mn-variant="${esc(bv)}" data-mn-size="s">${icon(ICONS.sparkles)}Botón ${esc(bv)}</button>
          <span class="mn-chip" data-mn-variant="assist">${progress}%</span>
          ${showShapes ? M3E_SHAPE_NAMES.slice(0, 4).map((sh) => `<span class="mn-shape" data-mn-shape="${sh}" title="${sh}" style="--mn-shape-size:28px"></span>`).join('') : ''}
        </div>
        <div class="mn-progress" data-mn-thick style="--mn-progress-value:${progress / 100}" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100">
          <div class="mn-progress-active"></div><div class="mn-progress-track"></div>
        </div>
      `;
      const btn = panel.querySelector('button')!;
      const onClick = () => ctx.log(`scene-sticker interactive: click (${bv}, ${progress}%)`);
      btn.addEventListener('click', onClick);
      ctx.onCleanup(() => btn.removeEventListener('click', onClick));
      host.appendChild(panel);
    },
    renderMatrix(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const swatches: Array<[string, string, string]> = [
        ['Primary', 'var(--mn-color-primary)', 'var(--mn-color-on-primary)'],
        ['Primary Cont.', 'var(--mn-color-primary-container)', 'var(--mn-color-on-primary-container)'],
        ['Secondary', 'var(--mn-color-secondary)', 'var(--mn-color-on-secondary)'],
        ['Secondary Cont.', 'var(--mn-color-secondary-container)', 'var(--mn-color-on-secondary-container)'],
        ['Tertiary', 'var(--mn-color-tertiary)', 'var(--mn-color-on-tertiary)'],
        ['Tertiary Cont.', 'var(--mn-color-tertiary-container)', 'var(--mn-color-on-tertiary-container)'],
        ['Error', 'var(--mn-color-error)', 'var(--mn-color-on-error)'],
        ['Surf. Lowest', 'var(--mn-color-surface-container-lowest)', 'var(--mn-color-on-surface)'],
        ['Surf. Low', 'var(--mn-color-surface-container-low)', 'var(--mn-color-on-surface)'],
        ['Surf. Container', 'var(--mn-color-surface-container)', 'var(--mn-color-on-surface)'],
        ['Surf. High', 'var(--mn-color-surface-container-high)', 'var(--mn-color-on-surface)'],
        ['Surf. Highest', 'var(--mn-color-surface-container-highest)', 'var(--mn-color-on-surface)'],
      ];

      host.innerHTML = `
        <div style="padding:clamp(14px, 2.5vw, 24px);display:flex;flex-direction:column;gap:20px;background:var(--mn-color-surface);min-block-size:100dvh">
          <header style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:10px;padding-block-end:12px;border-block-end:1px solid var(--mn-color-outline-variant)">
            <h1 class="mn-headline-large mn-emphasized" style="margin:0">Sticker Sheet</h1>
            <div class="mn-row">
              <span class="mn-chip" data-mn-variant="assist">SPEC 2025</span>
              <span class="mn-chip" data-mn-variant="assist">4dp / 8dp</span>
            </div>
          </header>

          <section class="mn-card" data-mn-variant="outlined">
            <strong class="mn-title-medium mn-emphasized">Roles tonales</strong>
            <div class="sc-swatch-grid">
              ${swatches
                .map(
                  ([name, bg, fg]) =>
                    `<div class="sc-swatch" style="background:${bg};color:${fg}"><span>${name}</span><span style="font-size:0.75rem">Aa</span></div>`,
                )
                .join('')}
            </div>
          </section>

          <div class="sc-sticker-grid">
            <section class="mn-card" data-mn-variant="outlined" style="gap:10px">
              <strong class="mn-title-medium mn-emphasized">Tipografía</strong>
              <div class="mn-display-small mn-emphasized">Display Small</div>
              <div class="mn-headline-medium mn-emphasized">Headline Medium</div>
              <div class="mn-title-large">Title Large · 22/28</div>
              <div class="mn-body-large">Body Large · 16/24</div>
              <div class="mn-label-large mn-emphasized" style="color:var(--mn-color-primary)">Label Large · 14/20</div>
            </section>

            <section class="mn-card" data-mn-variant="outlined" style="gap:12px">
              <strong class="mn-title-medium mn-emphasized">Acciones & Variantes</strong>
              <div class="mn-row">
                <button type="button" class="mn-button" data-mn-variant="filled">${icon(ICONS.sparkles)}Filled</button>
                <button type="button" class="mn-button" data-mn-variant="tonal">Tonal</button>
                <button type="button" class="mn-button" data-mn-variant="elevated">Elevated</button>
                <button type="button" class="mn-button" data-mn-variant="outlined">Outlined</button>
                <button type="button" class="mn-button" data-mn-variant="text">Text</button>
              </div>
              <div class="mn-row">
                <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="xs">XS 32</button>
                <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">S 40</button>
                <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="m">M 56</button>
                <button type="button" class="mn-fab" aria-label="FAB">${icon(ICONS.fab)}</button>
              </div>
              <div class="mn-row">
                <button type="button" class="mn-button mn-icon-button" data-mn-variant="filled" aria-label="Icon filled">${icon(ICONS.home)}</button>
                <button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" aria-label="Icon tonal">${icon(ICONS.palette)}</button>
                <button type="button" class="mn-button mn-icon-button" data-mn-variant="outlined" aria-label="Icon outlined">${icon(ICONS.search)}</button>
                <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Icon standard">${icon(ICONS.sparkles)}</button>
              </div>
            </section>

            <section class="mn-card" data-mn-variant="outlined" style="gap:12px">
              <strong class="mn-title-medium mn-emphasized">Selección & Progreso</strong>
              <div class="mn-row" style="gap:18px">
                <label class="mn-switch"><input type="checkbox" checked /><span>Activo</span></label>
                <label class="mn-checkbox"><input type="checkbox" checked /><span>Check</span></label>
                <label class="mn-radio"><input type="radio" name="st-r" checked /><span>Radio</span></label>
              </div>
              <div class="mn-progress" data-mn-thick style="--mn-progress-value:0.72" role="progressbar" aria-valuenow="72" aria-valuemin="0" aria-valuemax="100">
                <div class="mn-progress-active"></div><div class="mn-progress-track"></div>
              </div>
              <div class="mn-row" style="gap:20px">
                <mn-progress variant="circular" wavy value="72" size="52px"></mn-progress>
                <div class="mn-loading-indicator" data-mn-contained role="progressbar" aria-label="Cargando"><span class="mn-loading-indicator-shape"></span></div>
                <div class="mn-field" data-mn-variant="outlined" style="flex:1;min-inline-size:150px">
                  <div class="mn-field-box">
                    <input id="st-inp" class="mn-field-input" placeholder=" " value="Expressive" />
                    <label class="mn-field-label" for="st-inp">Campo</label>
                  </div>
                </div>
              </div>
            </section>

            <section class="mn-card" data-mn-variant="outlined" style="gap:12px">
              <strong class="mn-title-medium mn-emphasized">Formas Expressive (Muestra)</strong>
              <div class="mn-row" style="gap:10px">
                ${M3E_SHAPE_NAMES.slice(0, 12)
                  .map(
                    (sh) =>
                      `<span class="mn-shape" data-mn-shape="${sh}" title="${sh}" style="--mn-shape-size:38px"></span>`,
                  )
                  .join('')}
              </div>
            </section>
          </div>
        </div>
      `;

      const loader = host.querySelector<HTMLElement>('.mn-loading-indicator');
      if (loader) ctx.onCleanup(enhanceLoadingIndicator(loader));
    },
  },

  /* ==========================================================================
   * SCENE 6: SETTINGS & FORM INPUTS (Color, File, Time, Switch, Slider, Safe-Area)
   * ========================================================================== */
  {
    id: 'scene-settings',
    title: 'Ajustes (Color, File, Pickers & Safe-Area)',
    category: 'Escenas Responsive',
    fullBleed: true,
    description: 'Pantalla de ajustes móvil/desktop con Color Field, File Field, Callout, Avatar, Switches, Sliders y Safe-Area real.',
    knobs: [
      { type: 'select', key: 'calloutVariant', label: 'Callout', options: ['info', 'success', 'warning', 'error'], defaultValue: 'info' },
      { type: 'boolean', key: 'focusBoost', label: 'Foco reforzado', defaultValue: true },
      { type: 'text', key: 'seedHex', label: 'Color hex', defaultValue: '#6750A4' },
    ],
    renderInteractive(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const calloutVariant = String(ctx.knobs.calloutVariant ?? 'info');
      const focusBoost = Boolean(ctx.knobs.focusBoost);
      const seedHex = esc(ctx.knobs.seedHex || '#6750A4');
      const panel = document.createElement('section');
      panel.setAttribute('data-qa', 'scene-settings-interactive');
      panel.style.cssText = 'display:flex;flex-direction:column;gap:12px;padding:clamp(10px, 2vw, 16px);background:var(--mn-color-surface-container-low);border-block-end:1px solid var(--mn-color-outline-variant);inline-size:100%;min-inline-size:0';
      panel.innerHTML = `
        <div class="mn-callout" data-mn-variant="${esc(calloutVariant)}" role="note">
          <strong>Preferencia activa (${esc(calloutVariant)})</strong>
          <p style="margin:4px 0 0">Semilla ${seedHex} · Foco reforzado ${focusBoost ? 'ON' : 'OFF'}</p>
        </div>
        <div class="mn-row" style="justify-content:space-between">
          <label class="mn-switch"><input type="checkbox" ${focusBoost ? 'checked' : ''} /><span>Foco reforzado</span></label>
          <span class="mn-avatar" data-mn-size="s">MN</span>
        </div>
      `;
      const onChange = (e: Event) => {
        ctx.log(`scene-settings interactive: focusBoost=${(e.target as HTMLInputElement).checked}`);
      };
      panel.addEventListener('change', onChange);
      ctx.onCleanup(() => panel.removeEventListener('change', onChange));
      host.appendChild(panel);
    },
    renderMatrix(host) {
      ensureSceneStyles(host.ownerDocument);
      host.innerHTML = `
        <div class="mn-shell sc-shell">
          <header class="mn-app-bar" data-mn-variant="medium" style="border-block-end:1px solid var(--mn-color-outline-variant)">
            <div class="mn-app-bar-top-row">
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" aria-label="Volver">${icon(ICONS.menu)}</button>
              <div style="flex:1"></div>
              <span class="mn-avatar" data-mn-size="s">MN</span>
            </div>
            <div class="mn-app-bar-bottom-row">
              <h1 class="mn-app-bar-title">Preferencias del Sistema</h1>
              <p class="mn-app-bar-subtitle">Color Field · File Field · Callout · Safe-Area</p>
            </div>
          </header>

          <main class="mn-container" style="display:flex;flex-direction:column;gap:16px;padding-block:16px">
            <div class="mn-callout" data-mn-variant="info" role="note">
              <strong>Modo Expressive activo</strong>
              <p style="margin:4px 0 0">Todos los bordes interactivos cumplen WCAG 1.4.11 (≥ 3:1) y respetan <code>safe-area-inset</code>.</p>
            </div>

            <div class="wb-grid-2">
              <div class="mn-field mn-field-color" data-mn-variant="outlined">
                <div class="mn-field-box">
                  <label class="mn-field-swatch">
                    <input type="color" value="#6750A4" aria-label="Selector de color" />
                  </label>
                  <input id="sc-set-color" class="mn-field-input" value="#6750A4" placeholder=" " />
                  <label class="mn-field-label" for="sc-set-color">Color semilla</label>
                </div>
                <div class="mn-field-supporting">Enfocable con Tab</div>
              </div>

              <div class="mn-field mn-field-file" data-mn-variant="outlined">
                <div class="mn-field-box">
                  <input id="sc-set-file" class="mn-field-input" type="file" />
                  <label class="mn-field-label" for="sc-set-file">Subir tokens JSON</label>
                </div>
                <div class="mn-field-supporting">Arrastra un archivo o pulsa</div>
              </div>
            </div>

            <fieldset class="mn-fieldset">
              <legend>Accesibilidad &amp; Notificaciones</legend>
              <div class="mn-row" style="justify-content:space-between">
                <span>Indicador de foco reforzado</span>
                <label class="mn-switch"><input type="checkbox" checked aria-label="Foco reforzado" /></label>
              </div>
              <div class="mn-row" style="justify-content:space-between">
                <span>Alertas sonoras</span>
                <label class="mn-switch"><input type="checkbox" aria-label="Alertas sonoras" /></label>
              </div>
            </fieldset>
          </main>
        </div>
      `;
    },
  },

  /* ==========================================================================
   * SCENE 7: SHELL MATRIX (3×5 Shell, tfoot, Empty State, Glass/Scrim, Avatar)
   * ========================================================================== */
  {
    id: 'scene-shell-matrix',
    title: 'Shell Matrix (3×5, tfoot, Glass & Empty State)',
    category: 'Escenas Responsive',
    fullBleed: true,
    description: 'Escena combinatoria con App Shell 3×5, tarjetas horizontales, tabla con tfoot sticky, Avatar, Callouts y Empty State.',
    knobs: [
      { type: 'select', key: 'cardVariant', label: 'Tarjeta', options: ['filled', 'elevated', 'outlined'], defaultValue: 'filled' },
      { type: 'boolean', key: 'striped', label: 'Tabla cebreada', defaultValue: true },
      { type: 'range', key: 'badgeCount', label: 'Badge avatar', min: 1, max: 99, defaultValue: 3 },
    ],
    renderInteractive(host, ctx) {
      ensureSceneStyles(host.ownerDocument);
      const cardVariant = String(ctx.knobs.cardVariant ?? 'filled');
      const striped = Boolean(ctx.knobs.striped);
      const badgeCount = Number(ctx.knobs.badgeCount ?? 3);
      const panel = document.createElement('section');
      panel.setAttribute('data-qa', 'scene-shell-interactive');
      panel.style.cssText = 'display:flex;flex-direction:column;gap:12px;padding:clamp(10px, 2vw, 16px);background:var(--mn-color-surface-container-low);border-block-end:1px solid var(--mn-color-outline-variant);inline-size:100%;min-inline-size:0';
      panel.innerHTML = `
        <div class="mn-row" style="justify-content:space-between">
          <span class="mn-badge-anchor">
            <span class="mn-avatar">M</span>
            <span class="mn-badge" data-mn-position="top-end">${badgeCount}</span>
          </span>
          <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-int-shell-ping>Refrescar</button>
        </div>
        <article class="mn-card" data-mn-variant="${esc(cardVariant)}" style="gap:6px">
          <strong class="mn-title-small mn-emphasized">Card ${esc(cardVariant)} (${striped ? 'striped' : 'plain'})</strong>
          <span class="mn-body-small" style="color:var(--mn-color-on-surface-variant)">Badge: ${badgeCount} · Adaptado sin desbordamiento horizontal.</span>
        </article>
      `;
      const btn = panel.querySelector('[data-int-shell-ping]')!;
      const onPing = () => ctx.log(`scene-shell-matrix interactive: refresh (${cardVariant}, badge=${badgeCount})`);
      btn.addEventListener('click', onPing);
      ctx.onCleanup(() => btn.removeEventListener('click', onPing));
      host.appendChild(panel);
    },
    renderMatrix(host) {
      ensureSceneStyles(host.ownerDocument);
      host.innerHTML = `
        <div class="mn-shell sc-shell">
          <header class="mn-app-bar" style="border-block-end:1px solid var(--mn-color-outline-variant)">
            <div class="mn-app-bar-titles">
              <h1 class="mn-app-bar-title">Shell Combinatorio 3×5</h1>
              <p class="mn-app-bar-subtitle">Table tfoot · Empty State · Avatar · Callouts</p>
            </div>
            <span class="mn-badge-anchor">
              <span class="mn-avatar">M</span>
              <span class="mn-badge" data-mn-position="top-end">3</span>
            </span>
          </header>

          <main class="mn-container" style="display:flex;flex-direction:column;gap:16px;padding-block:16px">
            <article class="mn-card" data-mn-variant="filled" data-mn-orientation="horizontal">
              <div class="mn-card-media" style="inline-size:140px;background:linear-gradient(135deg,var(--mn-color-primary),var(--mn-color-tertiary))"></div>
              <div class="mn-card-body">
                <strong class="mn-title-medium mn-emphasized">Tarjeta Horizontal con Slots</strong>
                <p class="mn-body-small" style="margin:0;color:var(--mn-color-on-surface-variant)">Media + Body + Actions alineados con propiedades lógicas.</p>
                <div class="mn-card-actions">
                  <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">Abrir</button>
                  <button type="button" class="mn-button" data-mn-variant="text" data-mn-size="s">Detalles</button>
                </div>
              </div>
            </article>

            <div class="mn-table-container">
              <table class="mn-table" data-mn-striped>
                <thead><tr><th>Paquete</th><th class="mn-table-num">Brotli</th><th class="mn-table-num">Estado</th></tr></thead>
                <tbody>
                  <tr><td>@moni-labs/ui CSS</td><td class="mn-table-num">${kb('css', false)}</td><td class="mn-table-num">OK</td></tr>
                  <tr><td>@moni-labs/ui-elements (${ELEMENT_COUNT})</td><td class="mn-table-num">${kb('elements', false)}</td><td class="mn-table-num">OK</td></tr>
                </tbody>
                <tfoot>
                  <tr><th colspan="2">Dentro de su límite</th><th class="mn-table-num">100%</th></tr>
                </tfoot>
              </table>
            </div>

            <div class="mn-empty-state" style="border:1px dashed var(--mn-color-outline-variant);border-radius:var(--mn-shape-lg)">
              <span class="mn-shape" data-mn-shape="clover-4" style="--mn-shape-size:56px"></span>
              <h2 class="mn-title-medium mn-emphasized" style="margin:0">Sin alertas pendientes</h2>
              <p class="mn-body-small" style="margin:0;color:var(--mn-color-on-surface-variant)">Todas las auditorías visuales y de accesibilidad han pasado.</p>
              <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s">Re-ejecutar</button>
            </div>
          </main>
        </div>
      `;
    },
  },
];
