/**
 * The home page (`route: ''`):
 * 1. Cover: what it is and how to install it, beside seven apps made with the library that go up and down.
 * 2. Color: one color repaints an app.
 * 3. Components: eight of them, to press.
 * 4. Expressive: shapes, springs and type.
 * 5. Stacks: the same form in HTML, tags, React, Vue and Svelte.
 * 6. Weight: what the chosen components weigh.
 * 7. Where to go next.
 */
import { showSnackbar } from '../../../packages/core/src/index.ts';
import { M3E_SPRINGS, springStep, type MotionScheme } from '../../../packages/core/src/springs.ts';
import { applyTheme } from '../../../packages/theme/src/index.ts';
import { icon, ICONS } from '../icons.ts';
import { ALL_SHAPES, COLORS, FLEX_FONT, PARTS, type HomeColor } from './home/data.ts';
import { coverScreens, mountCoverScreens, shaped } from './home/screens.ts';
import { STACKS } from './home/stacks.ts';
import { HOME_STYLES } from './home/styles.ts';
import { decimal, SIZES } from './facts.ts';
import { highlightCode } from './highlight.ts';
import { isEnglish } from './i18n.ts';
import { MEDIA } from './media.ts';
import { btn, calendar, fab, fabMenu, G, ib, list, li, pic, play, rail, row, seg, slider, split, sw, toolbar, tr, tx } from './official/kit.ts';
import { escapeHtml, formatCodeForPrefix, routeHref } from './templates.ts';
import type { DocPage, DocsContext } from './types.ts';

const MANAGERS = { npm: 'npm install', bun: 'bun add', pnpm: 'pnpm add', yarn: 'yarn add' } as const;
type Manager = keyof typeof MANAGERS;
const installWith = (manager: Manager): string => `${MANAGERS[manager]} @moni-labs/ui`;

/** It starts with what the button shows, so it can be called by voice. */
const pickLabel = (manager: Manager): string => `${manager}, ${tr('gestor de paquetes', 'package manager')}`;

const head = (title: string, text: string): string => `<div class="home-head"><h2>${title}</h2><p>${text}</p></div>`;
const goTo = (route: string, label: string, variant = 'tonal'): string =>
  `<a class="mn-button" data-mn-variant="${variant}" data-mn-size="m" href="${routeHref(route)}">${label} ${icon(ICONS.arrowForward, 20)}</a>`;

/* ---------- 1. cover ---------- */

const cover = (): string => `
  <header class="home-cover" data-doc-hero>
    <div class="home-cover-copy">
      <div class="home-cover-text">
        <h1>Material 3 Expressive ${tr('para la web', 'for the web')}</h1>
        <p>${tr('38 componentes con sus formas, sus colores y su movimiento. Para HTML, React, Vue o lo que uses.', '38 components with their shapes, colors and motion. For HTML, React, Vue or whatever you use.')}</p>
        <div class="home-cover-actions">
          <a class="mn-button" data-mn-size="m" href="${routeHref('empezar')}">${tr('Empezar', 'Get started')}</a>
          <a class="mn-button" data-mn-variant="tonal" data-mn-size="m" href="${routeHref('componentes')}">${tr('Ver componentes', 'See components')}</a>
        </div>
      </div>
      <div class="home-install">
        <button type="button" class="home-install-pick" popovertarget="home-managers" aria-haspopup="menu" aria-label="${pickLabel('npm')}"><span data-home-manager>npm</span>${icon(ICONS.chevronDown, 18)}</button>
        <div id="home-managers" class="mn-menu" data-mn-placement="top-start" popover="auto" role="menu">
          ${Object.keys(MANAGERS)
            .map((name) => `<button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="${name === 'npm'}" data-home-pm="${name}"><span>${name}</span></button>`)
            .join('')}
        </div>
        <code data-home-command>${installWith('npm')}</code>
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s" data-home-copy="install" aria-label="${tr('Copiar el comando', 'Copy the command')}">${icon(ICONS.copy, 20)}</button>
      </div>
    </div>
    <div class="home-cover-art">
      <div class="home-screens">${coverScreens()}</div>
      <button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="s" data-home-pause aria-pressed="false" aria-label="${tr('Pausar el movimiento', 'Pause the motion')}">${icon(ICONS.pause, 24)}</button>
    </div>
  </header>`;

/* ---------- 2. color ---------- */

const swatch = (color: HomeColor, on: boolean): string =>
  `<button type="button" class="home-swatch" data-home-color="${color.seed}" aria-pressed="${on}" aria-label="${tr(...color.name)}" title="${tr(...color.name)}" style="--home-swatch: ${color.seed}"><span class="mn-shape" data-mn-shape="${on ? 'cookie-9' : 'circle'}"></span></button>`;

/** The section itself is painted with `primary-container`. */
const ROLES = ['primary', 'secondary', 'tertiary', 'secondary-container', 'tertiary-container', 'surface'] as const;

const travelChip = (label: string, on = false): string =>
  `<button type="button" class="mn-chip" data-home-app-chip aria-pressed="${on}"><span>${label}</span></button>`;

const travelApp = (): string => `
  <div class="home-app" data-of>
    ${rail([[tr('Viajes', 'Trips'), G.flight], [tr('Mapa', 'Map'), G.map], [tr('Guardado', 'Saved'), G.bookmark], [tr('Perfil', 'Profile'), G.person]], 0, { label: tr('App de ejemplo', 'Sample app'), top: fab(tr('Nuevo viaje', 'New trip'), G.add, { v: 'tertiary-container', low: true, a: 'data-home-trip-add' }) })}
    <div class="home-app-main">
      <div class="home-app-photo"><img src="${MEDIA[COLORS[0]!.photo]}" alt="" data-home-photo><strong data-home-place>${tr(...COLORS[0]!.place)}</strong></div>
      ${row([travelChip(tr('Todo', 'All'), true), travelChip(tr('Playa', 'Beach')), travelChip(tr('Montaña', 'Mountain')), travelChip(tr('Ciudad', 'City'))], 8)}
      <div class="home-app-cards">
        <div class="home-app-count"><span class="home-flex">12</span>${tx('title-small', tr('días para salir', 'days to go'))}<mn-progress wavy value="68" max="100" data-home-app-progress aria-label="${tr('Preparación', 'Progress')}"></mn-progress></div>
        ${list(
          [
            li(tr('Vuelo', 'Flight'), { lead: icon(G.flight, 24), sup: tr('Sáb, 9:20', 'Sat, 9:20'), end: sw(tr('Vuelo', 'Flight'), true, { bare: true, a: 'data-home-app-task' }) }),
            li(tr('Hotel', 'Hotel'), { lead: icon(G.hotel, 24), sup: tr('3 noches', '3 nights'), end: sw('Hotel', true, { bare: true, a: 'data-home-app-task' }) }),
            li(tr('Coche', 'Car'), { lead: icon(G.car, 24), sup: tr('Sin reservar', 'Not booked'), end: sw(tr('Coche', 'Car'), false, { bare: true, a: 'data-home-app-task="car"' }) }),
          ],
          { seg: true },
        )}
      </div>
    </div>
  </div>`;

const color = (): string => `
  <section class="home-color" id="color" data-home-theme>
    <div class="home-color-copy">
      ${head(tr('Un color lo cambia todo', 'One color changes everything'), tr('Elige uno y sale la paleta entera, en claro y en oscuro, con contraste suficiente para leer.', 'Pick one and the whole palette comes out, light and dark, with enough contrast to read.'))}
      <div class="home-swatches" role="group" aria-label="${tr('Color de partida', 'Starting color')}">
        ${COLORS.map((entry, i) => swatch(entry, i === 0)).join('')}
        <label class="home-swatch home-swatch--own" title="${tr('Otro color', 'Another color')}"><input type="color" value="#7a5af8" aria-label="${tr('Otro color', 'Another color')}" data-home-own>${icon(ICONS.palette, 24)}</label>
      </div>
      <div class="home-links">
        <button type="button" class="mn-button" data-mn-size="m" data-open-studio>${tr('Abrir Theme Studio', 'Open Theme Studio')}</button>
        <a class="mn-button" data-mn-variant="text" data-mn-size="m" href="${routeHref('estilos/color')}">${tr('Guía de color', 'Color guide')}</a>
      </div>
    </div>
    ${travelApp()}
    <ul class="home-roles" aria-label="${tr('Colores de la paleta', 'Colors of the palette')}">
      ${ROLES.map((role) => `<li style="--role: var(--mn-color-${role}); background: var(--role); color: var(--mn-color-on-${role})"><span>${role}</span><code data-home-hex="${role}"></code></li>`).join('')}
    </ul>
  </section>`;

/* ---------- 3. components ---------- */

const tile = (area: string, route: string, title: string, body: string, tone = ''): string => `
  <article class="home-tile" style="grid-area: ${area}"${tone ? ` data-tone="${tone}"` : ''}>
    <div class="home-tile-stage" data-of>${body}</div>
    <a class="home-tile-link" href="${routeHref(`componentes/${route}`)}"><span>${title}</span>${icon(ICONS.arrowForward, 20)}</a>
  </article>`;

const gallery = (): string => {
  const photo = (key: Parameters<typeof pic>[0], title: string) =>
    `<div class="mn-carousel-item"><div class="mn-carousel-media">${pic(key, { h: '100%', r: 0 })}</div><div class="mn-carousel-caption">${title}</div></div>`;
  return `<div class="mn-carousel" data-mn-variant="multi-browse" data-mn-item-width="260" aria-label="${tr('Sitios', 'Places')}"><div class="mn-carousel-track">${[
    photo('coastalSunset', tr('Costa', 'Coast')),
    photo('forestTrail', tr('Bosque', 'Forest')),
    photo('modernPavilion', tr('Pabellón', 'Pavilion')),
    photo('desertDunes', tr('Dunas', 'Dunes')),
    photo('pineLake', tr('Lago', 'Lake')),
    photo('mountainDawn', tr('Cumbres', 'Peaks')),
  ].join('')}</div></div>`;
};

const components = (): string => `
  <section class="home-section" id="componentes-en-vivo">
    ${head(tr('38 componentes. Pruébalos', '38 components. Try them'), tr('Estos son los de verdad, no fotos. Cada uno lleva a su guía.', 'These are the real ones, not pictures. Each one leads to its guide.'))}
    <div class="home-tiles">
      ${tile(
        'btn',
        'buttons',
        tr('Botones', 'Buttons'),
        `<div class="home-tile-rows">
          ${row([btn(tr('Publicar', 'Publish'), { s: 'l', i: G.send }), play(false, { s: 'l', v: 'tonal' })], 12)}
          ${row([split(tr('Guardar', 'Save'), G.download, [tr('Guardar como…', 'Save as…'), tr('Guardar una copia', 'Save a copy')], { v: 'tonal' }), btn(tr('Seguir', 'Follow'), { v: 'outlined', on: false, alt: tr('Siguiendo', 'Following') })], 12)}
        </div>`,
      )}
      ${tile('load', 'progress-indicators', tr('Carga', 'Loading'), `<mn-loading-indicator size="136px" label="${tr('Cargando', 'Loading')}"></mn-loading-indicator>`, 'primary')}
      ${tile(
        'menu',
        'fab-menu',
        tr('Menú flotante', 'FAB menu'),
        fabMenu([[tr('Documento', 'Document'), G.doc], [tr('Mensaje', 'Message'), G.chat], [tr('Carpeta', 'Folder'), G.folder], [tr('Foto', 'Photo'), G.image]], { open: true, v: 'tertiary' }),
        'secondary',
      )}
      ${tile('date', 'date-time-pickers', tr('Fecha y hora', 'Date and time'), calendar({ range: true, from: '2027-01-12', to: '2027-01-17', actions: false, w: 332 }))}
      ${tile(
        'seg',
        'button-groups',
        tr('Grupos de botones', 'Button groups'),
        `<div class="home-tile-rows">
          ${seg(tr('Vista', 'View'), [[tr('Mapa', 'Map'), G.map], [tr('Lista', 'List'), G.list], [tr('Fotos', 'Photos'), G.image]], 1, { s: 's' })}
          ${seg(tr('Tamaño', 'Size'), ['S', 'M', 'L', 'XL'], 2, { s: 's', v: 'filled' })}
        </div>`,
        'container',
      )}
      ${tile(
        'slide',
        'sliders',
        'Sliders',
        `<div class="home-tile-rows home-tile-rows--wide">${slider(tr('Brillo', 'Brightness'), 72, { s: 'l' })}${slider(tr('Volumen', 'Volume'), 40, { s: 's' })}</div>`,
        'dark',
      )}
      ${tile('photo', 'carousel', tr('Carrusel', 'Carousel'), gallery())}
      ${tile(
        'tool',
        'toolbars',
        tr('Barras de herramientas', 'Toolbars'),
        row(
          [
            toolbar([ib(tr('Negrita', 'Bold'), G.bold, { on: true }), ib(tr('Cursiva', 'Italic'), G.italic, { on: false }), ib(tr('Lista', 'List'), G.bullets, { on: false }), ib(tr('Color', 'Color'), G.palette, { on: false })], tr('Formato', 'Format'), { v: 'vibrant' }),
            fab(tr('Comentar', 'Comment'), G.chat, { v: 'tertiary-container' }),
          ],
          8,
        ),
      )}
      ${tile(
        'set',
        'switch',
        tr('Interruptores', 'Switches'),
        list(
          [
            li('Wi-Fi', { lead: icon(G.wifi, 24), sup: tr('Casa', 'Home'), end: sw('Wi-Fi', true, { bare: true, icons: 'both' }) }),
            li('Bluetooth', { lead: icon(G.bluetooth, 24), sup: tr('Auriculares', 'Headphones'), end: sw('Bluetooth', false, { bare: true, icons: 'both' }) }),
          ],
          { seg: true, style: 'inline-size: min(100%, 320px)' },
        ),
        'tertiary',
      )}
    </div>
    <div class="home-links">${goTo('componentes', tr('Ver los 38', 'See all 38'))}</div>
  </section>`;

/* ---------- 4. expressive ---------- */

const PLOT = { w: 520, h: 220, left: 12, right: 40, top: 46, bottom: 16 } as const;
/** Milliseconds of the spring that the plot shows, and how long it takes to draw them. */
const PLOT_MS = { expressive: 400, standard: 400 } as const;

/** Point of the plot at a moment of the spring. */
function plotPoint(scheme: MotionScheme, part: number): readonly [x: number, y: number] {
  const { damping, stiffness } = M3E_SPRINGS[scheme].spatial.fast;
  const value = springStep(damping, stiffness, part * PLOT_MS[scheme]);
  return [PLOT.left + part * (PLOT.w - PLOT.left - PLOT.right), PLOT.h - PLOT.bottom - value * (PLOT.h - PLOT.top - PLOT.bottom)];
}
const plotPath = (scheme: MotionScheme): string =>
  `M${Array.from({ length: 81 }, (_, i) => plotPoint(scheme, i / 80).map((n) => n.toFixed(1)).join(' ')).join('L')}`;

const word = (): string =>
  [...tr('Expresiva', 'Expressive')].map((letter, i) => `<span style="--i: ${i}">${letter}</span>`).join('');

const expressive = (): string => `
  <section class="home-section" id="expresivo">
    ${head(tr('Hecho para expresar', 'Made to express'), tr('Lo que trae de nuevo Material 3 Expressive, listo para usar en cualquier parte de tu web.', 'What Material 3 Expressive brings, ready to use anywhere on your site.'))}
    <div class="home-arts">
      <article class="home-art home-art--shapes">
        <div class="home-art-stage" data-mn-scheme="dark"><div class="home-shapes" aria-hidden="true">${ALL_SHAPES.map((shape, i) => {
          const photo = ({ 9: 'portraitStudio1', 17: 'oceanWaves', 26: 'portraitStudio2' } as const)[i as 9];
          return photo ? shaped(shape, photo, '100%') : `<span class="mn-shape" data-mn-shape="${shape}" data-tone="${(i * 3 + Math.floor(i / 7)) % 5}"></span>`;
        }).join('')}</div></div>
        <a href="${routeHref('estilos/formas')}"><h3>${tr('35 formas', '35 shapes')}</h3><p>${tr('Pasan de una a otra sin saltos. Sirven para botones, fotos y fondos.', 'They morph into one another smoothly. For buttons, photos and backgrounds.')}</p></a>
      </article>
      <article class="home-art home-art--motion">
        <div class="home-art-stage" data-home-motion>
          <svg viewBox="0 0 ${PLOT.w} ${PLOT.h}" aria-hidden="true">
            <line x1="${PLOT.left}" y1="${PLOT.top}" x2="${PLOT.w - PLOT.left}" y2="${PLOT.top}" />
            <line x1="${PLOT.left}" y1="${PLOT.h - PLOT.bottom}" x2="${PLOT.w - PLOT.left}" y2="${PLOT.h - PLOT.bottom}" />
            <path class="home-plot-ghost" d="${plotPath('standard')}" />
            <path class="home-plot-line" d="${plotPath('expressive')}" pathLength="1" />
            <circle r="13" />
          </svg>
          ${seg(tr('Resorte', 'Spring'), [tr('Expresivo', 'Expressive'), tr('Estándar', 'Standard')], 0, { s: 'xs' }).replaceAll('class="mn-button"', 'class="mn-button" data-home-spring')}
        </div>
        <a href="${routeHref('estilos/movimiento')}"><h3>${tr('Resortes', 'Springs')}</h3><p>${tr('El movimiento sigue la física, no un reloj. Y corre en CSS.', 'Motion follows physics, not a clock. And it runs in CSS.')}</p></a>
      </article>
      <article class="home-art home-art--type">
        <div class="home-art-stage"><strong class="home-flex home-word" aria-hidden="true">${word()}</strong></div>
        <a href="${routeHref('estilos/tipografia')}"><h3>${tr('30 estilos de letra', '30 type styles')}</h3><p>${tr('Quince de siempre y quince con énfasis, para lo que debe verse primero.', 'Fifteen for everyday text and fifteen with emphasis, for what should be seen first.')}</p></a>
      </article>
    </div>
  </section>`;

/* ---------- 5. stacks ---------- */

const stacks = (prefix: string): string => {
  const first = STACKS[0]!;
  const raw = first.code();
  return `
  <section class="home-section" id="stacks-compatibles">
    ${head(tr('Con lo que ya usas', 'With what you already use'), tr('El mismo resultado en todas partes. También con Svelte, Solid, Angular o Astro.', 'The same result everywhere. Also with Svelte, Solid, Angular or Astro.'))}
    <div class="home-stack">
      <div class="home-stack-code">
        <div class="home-stack-tabs">
          <div class="mn-button-group" data-mn-variant="connected" data-mn-selection-required data-mn-size="s" role="group" aria-label="${tr('Elige el tuyo', 'Choose yours')}">
            ${STACKS.map((stack, i) => `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-home-stack="${stack.id}" aria-pressed="${i === 0}">${icon(stack.logo, 18)}<span>${stack.label}</span></button>`).join('')}
          </div>
        </div>
        <pre tabindex="0" aria-label="${tr('Código', 'Code')}"><code data-home-code data-doc-code="${encodeURIComponent(raw)}" data-doc-lang="${first.lang}">${highlightCode(formatCodeForPrefix(raw, prefix, first.lang), first.lang)}</code></pre>
        <button type="button" class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="s" data-home-copy="stack" aria-label="${tr('Copiar el código', 'Copy the code')}">${icon(ICONS.copy, 20)}</button>
      </div>
      <div class="home-stack-result" data-of>
        <div class="home-stack-card">
          ${sw(tr('Novedades', 'News'), true)}
          <button type="button" class="mn-button" data-home-save>${tr('Guardar', 'Save')}</button>
        </div>
      </div>
    </div>
    <div class="home-links">${goTo('desarrollar/frameworks', tr('Guía de frameworks', 'Frameworks guide'))}</div>
  </section>`;
};

/* ---------- 6. weight ---------- */

const sizeOf = (id: string): number => SIZES.css.find((entry) => entry.id === id)!.brotli;
const PICKED = new Set(['css-button', 'css-field', 'css-overlays']);

const importsOf = (picked: ReadonlySet<string>): string =>
  ['base.min.css', ...PARTS.filter(({ id }) => picked.has(id)).map(({ id }) => SIZES.css.find((entry) => entry.id === id)!.file)]
    .map((file) => `@import '@moni-labs/ui/styles/${file}';`)
    .join('\n');
const totalOf = (picked: ReadonlySet<string>): number => [...picked].reduce((total, id) => total + sizeOf(id), sizeOf('css-base'));

const weight = (en: boolean, prefix: string): string => {
  const full = sizeOf('css');
  const code = importsOf(PICKED);
  return `
  <section class="home-section" id="peso-modular">
    ${head(tr('Carga solo lo que usas', 'Load only what you use'), tr(`Sin dependencias. Marca lo que necesitas y mira cuánto pesa; todo junto son ${decimal(full, en)} KB.`, `No dependencies. Mark what you need and see what it weighs; everything together is ${decimal(full, en)} KB.`))}
    <div class="home-weight">
      <div class="home-weight-pick">
        <div class="home-weight-chips" role="group" aria-label="${tr('Qué necesitas', 'What you need')}">
          ${PARTS.map(({ id, name }) => `<button type="button" class="mn-chip" data-home-part="${id}" aria-pressed="${PICKED.has(id)}"><span>${tr(...name)}</span></button>`).join('')}
        </div>
        <pre tabindex="0" aria-label="CSS"><code data-home-imports data-doc-code="${encodeURIComponent(code)}" data-doc-lang="CSS">${highlightCode(formatCodeForPrefix(code, prefix, 'CSS'), 'CSS')}</code></pre>
      </div>
      <div class="home-weight-total">
        <p><strong class="home-flex" data-home-total>${totalOf(PICKED).toFixed(1).replace('.', en ? '.' : ',')}</strong> KB</p>
        <div class="home-weight-bar" aria-hidden="true">
          <i data-home-bar="css-base" style="inline-size: ${(sizeOf('css-base') / full) * 100}%"></i>
          ${PARTS.map(({ id }) => `<i data-home-bar="${id}" style="inline-size: ${PICKED.has(id) ? (sizeOf(id) / full) * 100 : 0}%"></i>`).join('')}
        </div>
        <span>${tr(`CSS comprimido. La base, con los colores, la letra y el movimiento, ocupa ${decimal(sizeOf('css-base'), en)} KB.`, `Compressed CSS. The base, with colors, type and motion, takes ${decimal(sizeOf('css-base'), en)} KB.`)}</span>
        <a class="mn-button" data-mn-variant="text" data-mn-size="s" href="${routeHref('desarrollar/rendimiento')}">${tr('Todos los tamaños', 'Every size')}</a>
      </div>
    </div>
  </section>`;
};

/* ---------- 7. next ---------- */

const next = (): string => {
  const step = (route: string, shape: string, glyph: string, title: string, text: string) => `
    <a class="home-step" href="${routeHref(route)}"><span class="mn-shape" data-mn-shape="${shape}">${icon(glyph, 24)}</span><strong>${title}</strong><span>${text}</span></a>`;
  return `
  <section class="home-section" id="siguiente">
    <div class="home-head"><h2>${tr('Por dónde seguir', 'Where to go next')}</h2></div>
    <div class="home-steps">
      ${step('empezar/instalacion', 'cookie-9', ICONS.rocket, tr('Instalar', 'Install'), tr('Con npm, con un CDN o copiando los archivos.', 'With npm, a CDN, or by copying the files.'))}
      ${step('desarrollar/demos', 'clover-4', ICONS.apps, 'Demos', tr('Un correo, un reproductor y unos ajustes, completos.', 'A mailbox, a player and a settings page, complete.'))}
      ${step('desarrollar/accesibilidad', 'pill', ICONS.accessibility, tr('Accesibilidad', 'Accessibility'), tr('WCAG 2.2 AA, con teclado y lector de pantalla.', 'WCAG 2.2 AA, with a keyboard and a screen reader.'))}
      ${step('desarrollar/mcp', 'soft-burst', ICONS.sparkles, tr('Tu asistente', 'Your assistant'), tr('Estas páginas en <code>llms.txt</code>, para que las lea.', 'These pages in <code>llms.txt</code>, for it to read.'))}
    </div>
  </section>`;
};

/* ---------- behavior ---------- */

const reduced = (): boolean =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-mn-reduced-motion');

/** Calls back when it comes into view and when it leaves. Returns how to stop. */
function whileSeen(el: Element | null, change: (seen: boolean) => void): () => void {
  if (!el || typeof IntersectionObserver === 'undefined') return () => {};
  const watch = new IntersectionObserver((entries) => change(entries.at(-1)!.isIntersecting), { threshold: 0.2 });
  watch.observe(el);
  return () => watch.disconnect();
}

/** Repeats something while its section is in view, the tab is open and motion is welcome. */
function playWhileSeen(el: Element | null, every: number, step: () => void): () => void {
  let timer = 0;
  const stop = whileSeen(el, (seen) => {
    clearInterval(timer);
    if (seen) timer = window.setInterval(() => !document.hidden && !reduced() && step(), every);
  });
  return () => {
    stop();
    clearInterval(timer);
  };
}

function mountCover(root: HTMLElement): () => void {
  const art = root.querySelector<HTMLElement>('.home-cover-art')!;
  const button = root.querySelector<HTMLButtonElement>('[data-home-pause]')!;
  let paused = false;
  const show = () => {
    const still = paused || reduced();
    art.toggleAttribute('data-paused', still);
    button.setAttribute('aria-pressed', String(still));
    button.setAttribute('aria-label', still ? tr('Reanudar el movimiento', 'Play the motion') : tr('Pausar el movimiento', 'Pause the motion'));
    button.innerHTML = icon(still ? ICONS.play : ICONS.pause, 24);
  };
  button.addEventListener('click', () => {
    paused = !paused;
    show();
  });
  const watch = new MutationObserver(show);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mn-reduced-motion'] });
  // Whole phones, never cut at the sides: three across if each column, of two phones, is still taller than the cover
  const screens = art.querySelector<HTMLElement>('.home-screens')!;
  const fit = new ResizeObserver(([entry]) => {
    const { width, height } = entry!.contentRect;
    const size = (across: number) => (width - 14 * (across + 1)) / (300 * across);
    const across = width > 560 && size(3) * 624 * 2 > height ? 3 : 2;
    screens.dataset.across = String(across);
    screens.style.setProperty('--home-phone', size(across).toFixed(3));
  });
  fit.observe(art);
  const unwatch = whileSeen(art, (seen) => art.toggleAttribute('data-away', !seen));
  const unmountScreens = mountCoverScreens(screens);
  show();
  return () => {
    watch.disconnect();
    fit.disconnect();
    unwatch();
    unmountScreens();
  };
}

function mountColor(root: HTMLElement): () => void {
  const section = root.querySelector<HTMLElement>('[data-home-theme]')!;
  const photo = section.querySelector<HTMLImageElement>('[data-home-photo]')!;
  const place = section.querySelector<HTMLElement>('[data-home-place]')!;
  const swatches = [...section.querySelectorAll<HTMLButtonElement>('[data-home-color]')];
  const own = section.querySelector<HTMLInputElement>('[data-home-own]')!;
  let undo = () => {};

  const showHex = () => {
    for (const code of section.querySelectorAll<HTMLElement>('[data-home-hex]')) {
      const channels = getComputedStyle(code).outlineColor.match(/[\d.]+/g) ?? [];
      code.textContent = `#${channels.slice(0, 3).map((n) => Math.round(Number(n)).toString(16).padStart(2, '0')).join('')}`;
    }
  };
  const paint = (seed: string) => {
    undo();
    undo = applyTheme({ target: section, seed, variant: 'tonal-spot' });
    showHex();
  };
  const pick = (seed: string) => {
    paint(seed);
    for (const button of swatches) {
      const on = button.dataset.homeColor === seed;
      button.setAttribute('aria-pressed', String(on));
      button.firstElementChild!.setAttribute('data-mn-shape', on ? 'cookie-9' : 'circle');
    }
    const found = COLORS.find((entry) => entry.seed === seed);
    own.parentElement!.toggleAttribute('data-on', !found);
    if (!found) return own.parentElement!.style.setProperty('--home-swatch', seed);
    photo.src = MEDIA[found.photo];
    place.textContent = tr(...found.place);
  };
  for (const button of swatches) button.addEventListener('click', () => pick(button.dataset.homeColor!));
  own.addEventListener('input', () => pick(own.value));
  paint(COLORS[0]!.seed);

  const appChips = [...section.querySelectorAll<HTMLButtonElement>('[data-home-app-chip]')];
  for (const chipEl of appChips) {
    chipEl.addEventListener('click', () => {
      for (const other of appChips) other.setAttribute('aria-pressed', String(other === chipEl));
    });
  }
  const tasks = [...section.querySelectorAll<HTMLInputElement>('[data-home-app-task]')];
  const progress = section.querySelector<HTMLElement>('[data-home-app-progress]');
  const syncTasks = () => {
    const done = tasks.filter((input) => input.checked).length;
    progress?.setAttribute('value', String([10, 38, 68, 100][done] ?? 68));
    const carInput = tasks.find((input) => input.dataset.homeAppTask === 'car');
    const carSup = carInput?.closest('.mn-list-item')?.querySelector('.mn-list-item-supporting');
    if (carInput && carSup) carSup.textContent = carInput.checked ? tr('Reservado', 'Booked') : tr('Sin reservar', 'Not booked');
  };
  for (const task of tasks) task.addEventListener('change', syncTasks);
  section.querySelector<HTMLButtonElement>('[data-home-trip-add]')?.addEventListener('click', () => {
    showSnackbar(tr('Nuevo viaje añadido', 'New trip added'), { durationMs: 1800, immediate: true });
  });

  // The palette has a light and a dark side, and the page can go from one to the other
  const watch = new MutationObserver(showHex);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mn-scheme', 'data-mn-contrast'] });
  return () => {
    watch.disconnect();
    undo();
  };
}

function mountShapes(root: HTMLElement): () => void {
  const field = root.querySelector<HTMLElement>('.home-shapes')!;
  const shapes = [...field.children] as HTMLElement[];
  const morph = (shape: HTMLElement) => {
    const at = ALL_SHAPES.indexOf(shape.dataset.mnShape as (typeof ALL_SHAPES)[number]);
    shape.dataset.mnShape = ALL_SHAPES[(at + 11) % ALL_SHAPES.length]!;
  };
  // Where the pointer goes by, shapes change. They are hidden from assistive tech: it is only a game
  field.addEventListener('pointerover', (event) => {
    const shape = (event.target as Element).closest<HTMLElement>('.mn-shape');
    if (shape) morph(shape);
  });
  let turn = 0;
  return playWhileSeen(field, 1400, () => {
    turn += 1;
    shapes.forEach((shape, i) => (i * 5 + turn * 3) % 9 === 0 && morph(shape));
  });
}

function mountMotion(root: HTMLElement): () => void {
  const stage = root.querySelector<HTMLElement>('[data-home-motion]')!;
  const line = stage.querySelector<SVGPathElement>('.home-plot-line')!;
  const ghost = stage.querySelector<SVGPathElement>('.home-plot-ghost')!;
  const ball = stage.querySelector<SVGCircleElement>('circle')!;
  const buttons = [...stage.querySelectorAll<HTMLButtonElement>('[data-home-spring]')];
  let scheme: MotionScheme = 'expressive';
  let frame = 0;
  const at = (part: number) => {
    const [x, y] = plotPoint(scheme, part);
    ball.setAttribute('transform', `translate(${x} ${y})`);
    line.style.strokeDashoffset = String(1 - part);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    if (reduced()) return at(1);
    const start = performance.now();
    const tick = (now: number) => {
      const part = Math.min(1, (now - start) / 1500);
      at(part);
      if (part < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  buttons.forEach((button, i) =>
    button.addEventListener('click', () => {
      scheme = i === 0 ? 'expressive' : 'standard';
      line.setAttribute('d', plotPath(scheme));
      ghost.setAttribute('d', plotPath(i === 0 ? 'standard' : 'expressive'));
      run();
    }),
  );
  at(1);
  const stop = playWhileSeen(stage, 3600, run);
  return () => {
    stop();
    cancelAnimationFrame(frame);
  };
}

function mountWord(root: HTMLElement): () => void {
  const letters = root.querySelector<HTMLElement>('.home-word')!;
  let look = 0;
  return playWhileSeen(letters, 2200, () => letters.setAttribute('data-look', String((look = (look + 1) % 4))));
}

function mountWeight(root: HTMLElement, ctx: DocsContext): () => void {
  const en = isEnglish(ctx);
  const total = root.querySelector<HTMLElement>('[data-home-total]')!;
  const code = root.querySelector<HTMLElement>('[data-home-imports]')!;
  const picked = new Set(PICKED);
  let shown = totalOf(picked);
  let frame = 0;
  const write = (value: number) => {
    shown = value;
    total.textContent = value.toFixed(1).replace('.', en ? '.' : ',');
  };
  const count = () => {
    cancelAnimationFrame(frame);
    const [from, to] = [shown, totalOf(picked)];
    if (reduced()) return write(to);
    const start = performance.now();
    const tick = (now: number) => {
      const part = Math.min(1, (now - start) / 420);
      write(from + (to - from) * (1 - (1 - part) ** 3));
      if (part < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-home-part]')) {
    button.addEventListener('click', () => {
      const id = button.dataset.homePart!;
      if (!picked.delete(id)) picked.add(id);
      const on = picked.has(id);
      button.setAttribute('aria-pressed', String(on));
      root.querySelector<HTMLElement>(`[data-home-bar="${id}"]`)!.style.inlineSize = `${on ? (sizeOf(id) / sizeOf('css')) * 100 : 0}%`;
      const text = importsOf(picked);
      code.dataset.docCode = encodeURIComponent(text);
      code.innerHTML = highlightCode(formatCodeForPrefix(text, ctx.getCodePrefix(), 'CSS'), 'CSS');
      count();
    });
  }
  return () => cancelAnimationFrame(frame);
}

function mountCopies(root: HTMLElement, ctx: DocsContext): void {
  const command = root.querySelector<HTMLElement>('[data-home-command]')!;
  const code = root.querySelector<HTMLElement>('[data-home-code]')!;
  const managers = [...root.querySelectorAll<HTMLButtonElement>('[data-home-pm]')];
  for (const item of managers) {
    item.addEventListener('click', () => {
      const name = item.dataset.homePm as Manager;
      for (const other of managers) other.setAttribute('aria-checked', String(other === item));
      const shown = root.querySelector<HTMLElement>('[data-home-manager]')!;
      shown.textContent = name;
      shown.parentElement!.setAttribute('aria-label', pickLabel(name));
      command.textContent = installWith(name);
      // Menus stay open after marking a choice, in case there are more to mark. Here there is only one
      item.closest<HTMLElement>('[popover]')!.hidePopover();
    });
  }
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-home-stack]')) {
    button.addEventListener('click', () => {
      const stack = STACKS.find(({ id }) => id === button.dataset.homeStack)!;
      const raw = stack.code();
      code.dataset.docCode = encodeURIComponent(raw);
      code.dataset.docLang = stack.lang;
      code.innerHTML = highlightCode(formatCodeForPrefix(raw, ctx.getCodePrefix(), stack.lang), stack.lang);
    });
  }
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-home-copy]')) {
    button.addEventListener('click', async () => {
      const text = (button.dataset.homeCopy === 'install' ? command : code).textContent ?? '';
      try {
        await navigator.clipboard.writeText(text);
        showSnackbar(tr('Copiado', 'Copied'), { durationMs: 1800, immediate: true });
        button.innerHTML = icon(ICONS.check, 20);
        window.setTimeout(() => (button.innerHTML = icon(ICONS.copy, 20)), 1800);
      } catch {
        showSnackbar(tr('No se pudo copiar', 'It could not be copied'), { durationMs: 2000, immediate: true });
      }
    });
  }
  root.querySelector('[data-home-save]')!.addEventListener('click', () => showSnackbar(tr('Guardado', 'Saved'), { durationMs: 1800, immediate: true }));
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
    const prefix = ctx.getCodePrefix();
    return `
      <link rel="stylesheet" href="${FLEX_FONT}">
      <style>${HOME_STYLES}</style>
      ${cover()}
      <div class="home" id="home-page">
        ${color()}${components()}${expressive()}${stacks(prefix)}${weight(isEnglish(ctx), prefix)}${next()}
      </div>`;
  },
  mount: (container, ctx) => {
    mountCopies(container, ctx);
    const stops = [mountCover(container), mountColor(container), mountShapes(container), mountMotion(container), mountWord(container), mountWeight(container, ctx)];
    return () => stops.forEach((stop) => stop());
  },
};
