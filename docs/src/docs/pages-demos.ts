/**
 * Interactive Product Demos & Visual States Gallery + Playground for Moni UI docs.
 * Exports:
 * - DEMO_PAGES (section 'desarrollar', group 'Demos')
 * - renderStandaloneDemo / mountStandaloneDemo (shared by docs & standalone demo pages)
 */

import {
  enhanceAll,
  openMorph,
  showSnackbar,
} from '../../../packages/core/src/index.ts';
import { icon, ICONS } from '../icons.ts';
import { isEnglish } from './i18n.ts';
import { mediaImg, type MediaKey } from './media.ts';
import {
  dataTable,
  docHero,
  escapeHtml,
  formatCodeForPrefix,
} from './templates.ts';
import type { DocLang, DocPage } from './types.ts';

export type StandaloneDemoId = 'inbox' | 'settings' | 'player';

const COVER_IMG_STYLE = 'display:block;inline-size:100%;block-size:100%;object-fit:cover;object-position:center';
const PORTRAIT_IMG_STYLE = 'display:block;inline-size:100%;block-size:100%;object-fit:cover;object-position:center 20%';

interface InboxMessage {
  id: string;
  sender: string;
  initials: string;
  email: string;
  subject: string;
  preview: string;
  body: string;
  date: string;
  unread: boolean;
  starred: boolean;
  tone: string;
  avatar?: MediaKey;
  attachment?: {
    photo: MediaKey;
    caption: string;
  };
}

function getInitialMessages(en: boolean): readonly InboxMessage[] {
  const say = (es: string, enStr: string) => (en ? enStr : es);
  return [
    {
      id: 'm1',
      sender: 'Marta Gómez',
      initials: 'MG',
      email: 'marta@example.com',
      subject: say('Billetes a Lisboa', 'Tickets to Lisbon'),
      preview: say('Salimos el viernes a las 8:15. Te adjunto los dos billetes.', 'We leave on Friday at 8:15 AM. Both tickets are attached.'),
      body: say(
        'Hola:\n\nYa tengo los billetes. Salimos el viernes a las 8:15 y volvemos el domingo por la tarde.\n\nEl sábado podríamos ir a la costa a ver la puesta de sol. ¿Te apetece?\n\nUn beso,\nMarta',
        'Hi,\n\nI have the tickets. We leave on Friday at 8:15 AM and come back on Sunday afternoon.\n\nOn Saturday we could go to the coast to watch the sunset. Shall we?\n\nLove,\nMarta',
      ),
      date: '10:12',
      unread: true,
      starred: true,
      tone: 'primary',
      avatar: 'portraitStudio1',
      attachment: { photo: 'coastalSunset', caption: say('La costa, al atardecer', 'The coast at sunset') },
    },
    {
      id: 'm2',
      sender: 'Luis Castro',
      initials: 'LC',
      email: 'luis@example.com',
      subject: say('Fotos de la sierra', 'Mountain photos'),
      preview: say('Han salido preciosas. Te paso la que más me gusta.', 'They came out beautifully. Here is my favorite one.'),
      body: say(
        'Buenas:\n\nHan salido preciosas. Te paso la que más me gusta: la del campamento, justo antes de que se fuera el sol.\n\nEl resto las subo esta noche.\n\nLuis',
        'Hey,\n\nThey came out beautifully. Here is my favorite one: the camp, just before the sun went down.\n\nI will upload the rest tonight.\n\nLuis',
      ),
      date: say('Ayer', 'Yesterday'),
      unread: true,
      starred: false,
      tone: 'secondary',
      avatar: 'portraitStudio2',
      attachment: { photo: 'alpineCamp', caption: say('El campamento, a las 20:40', 'The camp at 8:40 PM') },
    },
    {
      id: 'm3',
      sender: say('Taller Bruma', 'Bruma Studio'),
      initials: say('TB', 'BS'),
      email: 'hola@example.com',
      subject: say('Tus jarrones están listos', 'Your vases are ready'),
      preview: say('Puedes recogerlos cualquier tarde, de 17:00 a 20:00.', 'Pick them up any afternoon, from 5 to 8 PM.'),
      body: say(
        'Hola, Nora:\n\nTus tres jarrones ya han salido del horno y están listos. Puedes recogerlos cualquier tarde, de 17:00 a 20:00.\n\nGracias por tu paciencia,\nTaller Bruma',
        'Hello Nora,\n\nYour three vases are out of the kiln and ready. Pick them up any afternoon, from 5 to 8 PM.\n\nThank you for your patience,\nBruma Studio',
      ),
      date: say('19 dic', 'Dec 19'),
      unread: false,
      starred: true,
      tone: 'tertiary',
      attachment: { photo: 'ceramicVases', caption: say('Recién salidos del horno', 'Fresh out of the kiln') },
    },
    {
      id: 'm4',
      sender: say('Librería Sol', 'Sol Bookshop'),
      initials: say('LS', 'SB'),
      email: 'pedidos@example.com',
      subject: say('Tu pedido está en camino', 'Your order is on its way'),
      preview: say('Llega mañana, entre las 10:00 y las 12:00.', 'It arrives tomorrow, between 10 AM and noon.'),
      body: say(
        'Hola, Nora:\n\nTus dos libros ya van de camino. Llegan mañana, entre las 10:00 y las 12:00.\n\nSi no vas a estar en casa, responde a este correo y buscamos otra hora.\n\nLibrería Sol',
        'Hello Nora,\n\nYour two books are on their way. They arrive tomorrow, between 10 AM and noon.\n\nIf you will not be home, reply to this email and we will find another time.\n\nSol Bookshop',
      ),
      date: say('17 dic', 'Dec 17'),
      unread: false,
      starred: false,
      tone: 'primary',
    },
  ];
}

interface MediaTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  cover: MediaKey;
}

function getDemoTracks(en: boolean): readonly MediaTrack[] {
  const say = (es: string, enStr: string) => (en ? enStr : es);
  return [
    { id: 't1', title: say('Luz de medianoche', 'Midnight light'), artist: say('Orquesta del Sur', 'Southern Orchestra'), album: say('Discos de casa', 'Records at home'), duration: 184, cover: 'vinylTurntable' },
    { id: 't2', title: say('Última fila', 'Last row'), artist: say('Los Faroles', 'The Lanterns'), album: say('En directo', 'On stage'), duration: 212, cover: 'concertStage' },
    { id: 't3', title: say('Marea baja', 'Low tide'), artist: 'Vera Costa', album: say('Canciones de mar', 'Sea songs'), duration: 158, cover: 'oceanWaves' },
    { id: 't4', title: say('Entre los pinos', 'Among the pines'), artist: 'Nico Vidal', album: say('Caminos', 'Trails'), duration: 196, cover: 'forestTrail' },
  ];
}

function fmtTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/* -------------------------------------------------------------------------- */
/* Reusable Standalone Demo Render + Mount (shared between docs & standalone) */
/* -------------------------------------------------------------------------- */

function renderInboxDemo(en: boolean): string {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  return `
    <article id="inbox-surface" class="mn-card doc-demo-card" style="padding:clamp(14px,3vw,20px);gap:16px">
      <div class="mn-row mn-gap-3" style="flex-wrap:wrap;align-items:center">
        <label class="mn-search-bar" style="flex:1 1 240px;min-inline-size:0">
          ${icon(ICONS.search, 24)}
          <input id="inbox-search" type="search" placeholder="${tr('Buscar en el correo', 'Search mail')}" aria-label="${tr('Buscar en el correo', 'Search mail')}" />
        </label>
        <button type="button" id="inbox-compose-fab" class="mn-fab" data-mn-variant="primary">${icon(ICONS.edit, 24)}<span>${tr('Redactar', 'Compose')}</span></button>
      </div>
      <div class="mn-row mn-gap-2 doc-chip-scroll" id="inbox-filters" role="group" aria-label="${tr('Filtrar correos', 'Filter emails')}">
        <button type="button" class="mn-chip" data-inbox-filter="all" aria-pressed="true">${tr('Todos', 'All')} (4)</button>
        <button type="button" class="mn-chip" data-inbox-filter="unread" aria-pressed="false">${tr('No leídos', 'Unread')} (2)</button>
        <button type="button" class="mn-chip" data-inbox-filter="starred" aria-pressed="false">${tr('Destacados', 'Starred')} (2)</button>
      </div>

      <div class="mn-row" style="flex-wrap:wrap;gap:14px;align-items:stretch">
        <div class="mn-card" data-mn-variant="outlined" style="flex:1 1 260px;padding:8px;gap:4px;min-inline-size:0">
          <div id="inbox-list" class="mn-list" data-mn-variant="segmented" role="listbox" aria-label="${tr('Lista de mensajes', 'Message list')}"></div>
        </div>
        <div id="inbox-detail" class="mn-card" data-mn-variant="outlined" style="flex:1.6 1 min(360px,100%);padding:clamp(14px,3vw,20px);gap:14px;justify-content:space-between;min-inline-size:0"></div>
      </div>

      <dialog id="inbox-compose-dialog" class="mn-dialog" closedby="any" aria-labelledby="inbox-compose-title" style="inline-size:min(92vw, 480px)">
        <h3 id="inbox-compose-title" class="mn-dialog-title">${tr('Nuevo mensaje', 'New message')}</h3>
        <form id="inbox-compose-form" class="mn-dialog-body mn-stack mn-gap-3">
          <div class="mn-field" data-mn-variant="outlined">
            <div class="mn-field-box">
              <input id="inbox-to" type="email" required class="mn-field-input" placeholder=" " value="marta@example.com" />
              <label class="mn-field-label" for="inbox-to">${tr('Para', 'To')}</label>
            </div>
          </div>
          <div class="mn-field" data-mn-variant="outlined">
            <div class="mn-field-box">
              <input id="inbox-subject" type="text" required class="mn-field-input" placeholder=" " />
              <label class="mn-field-label" for="inbox-subject">${tr('Asunto', 'Subject')}</label>
            </div>
          </div>
          <div class="mn-field" data-mn-variant="outlined">
            <div class="mn-field-box">
              <textarea id="inbox-body" rows="4" required class="mn-field-input" placeholder=" "></textarea>
              <label class="mn-field-label" for="inbox-body">${tr('Mensaje', 'Message')}</label>
            </div>
          </div>
          <div class="mn-dialog-actions" style="padding:8px 0 0">
            <button type="button" id="inbox-compose-cancel" class="mn-button" data-mn-variant="text">${tr('Cancelar', 'Cancel')}</button>
            <button type="submit" class="mn-button" data-mn-variant="filled">${icon(ICONS.send, 18)} ${tr('Enviar', 'Send')}</button>
          </div>
        </form>
      </dialog>
    </article>
  `;
}

function renderSettingsDemo(en: boolean): string {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  return `
    <article id="settings-surface" class="mn-card doc-demo-card" style="padding:clamp(14px,3vw,20px);gap:16px">
      <div class="mn-card mn-row mn-justify-between mn-gap-3" data-mn-variant="outlined" style="flex-direction:row;padding:12px 16px;flex-wrap:wrap;align-items:center">
        <div class="mn-row mn-gap-3" style="align-items:center;min-inline-size:0">
          <span class="mn-avatar" style="inline-size:44px;block-size:44px;flex-shrink:0;background:var(--mn-color-tertiary-container);color:var(--mn-color-on-tertiary-container);font-weight:600" aria-hidden="true">NS</span>
          <div class="mn-stack" style="gap:2px;min-inline-size:0">
            <strong class="mn-title-small mn-emphasized">Nora Silva</strong>
            <span class="mn-body-small mn-text-muted" style="overflow-wrap:anywhere">nora@example.com</span>
          </div>
        </div>
        <span class="doc-pill-tag mn-label-small">${tr('Al día', 'Up to date')}</span>
      </div>

      <div class="mn-grid" style="--mn-grid-min:min(max(300px,40%),100%);gap:14px">
        <div class="mn-card" data-mn-variant="outlined" style="gap:10px;min-inline-size:0">
          <strong class="mn-title-medium mn-emphasized mn-row mn-gap-2">${icon(ICONS.notifications, 18)} ${tr('Notificaciones', 'Notifications')}</strong>
          <div class="mn-row mn-justify-between mn-gap-3 mn-nowrap">
            <span class="mn-body-medium">${tr('Avisos en el móvil', 'Alerts on the phone')}</span>
            <mn-switch id="set-push" checked aria-label="${tr('Avisos en el móvil', 'Alerts on the phone')}"></mn-switch>
          </div>
          <hr class="mn-divider" />
          <div class="mn-row mn-justify-between mn-gap-3 mn-nowrap">
            <span class="mn-body-medium">${tr('Resumen de la semana', 'Weekly summary')}</span>
            <mn-switch id="set-digest" aria-label="${tr('Resumen de la semana', 'Weekly summary')}"></mn-switch>
          </div>
        </div>

        <div class="mn-card" data-mn-variant="outlined" style="gap:10px;min-inline-size:0">
          <strong class="mn-title-medium mn-emphasized mn-row mn-gap-2">${icon(ICONS.shield, 18)} ${tr('Privacidad', 'Privacy')}</strong>
          <div class="mn-row mn-justify-between mn-gap-3 mn-nowrap">
            <span class="mn-body-medium">${tr('Ocultar mi última conexión', 'Hide when I was last online')}</span>
            <mn-switch id="set-privacy" checked aria-label="${tr('Ocultar mi última conexión', 'Hide when I was last online')}"></mn-switch>
          </div>
          <hr class="mn-divider" />
          <div class="mn-row mn-justify-between mn-gap-3 mn-nowrap">
            <span class="mn-body-medium">${tr('Avisar de que he leído', 'Tell others I have read')}</span>
            <mn-switch id="set-receipts" aria-label="${tr('Avisar de que he leído', 'Tell others I have read')}"></mn-switch>
          </div>
        </div>

        <div class="mn-card" data-mn-variant="outlined" style="gap:12px;min-inline-size:0">
          <strong class="mn-title-medium mn-emphasized mn-row mn-gap-2">${icon(ICONS.tune, 18)} ${tr('Pantalla', 'Display')}</strong>
          <fieldset class="mn-fieldset mn-stack" style="gap:0;border-color:var(--mn-color-outline-variant)">
            <legend class="mn-label-medium mn-text-muted">${tr('Espacio entre elementos', 'Space between items')}</legend>
            <label class="mn-radio" style="justify-content:flex-start"><input type="radio" name="set-density" value="0" checked /> ${tr('Amplio', 'Roomy')}</label>
            <label class="mn-radio" style="justify-content:flex-start"><input type="radio" name="set-density" value="-1" /> ${tr('Normal', 'Normal')}</label>
            <label class="mn-radio" style="justify-content:flex-start"><input type="radio" name="set-density" value="-2" /> ${tr('Compacto', 'Compact')}</label>
          </fieldset>
          <div class="mn-stack mn-gap-1">
            <div class="mn-row mn-justify-between">
              <span class="mn-label-medium">${tr('Tamaño del texto', 'Text size')}</span>
              <span id="set-font-val" class="mn-label-small mn-text-muted">100%</span>
            </div>
            <mn-slider id="set-font" min="85" max="125" step="5" value="100" size="s" label="${tr('Tamaño del texto', 'Text size')}"></mn-slider>
            <p id="set-font-preview" class="mn-body-medium mn-m-0 mn-text-muted">${tr('Así se leerán tus correos.', 'This is how your messages will read.')}</p>
          </div>
        </div>

        <div class="mn-card" data-mn-variant="outlined" style="gap:12px;min-inline-size:0">
          <strong class="mn-title-medium mn-emphasized mn-row mn-gap-2">${icon(ICONS.translate, 18)} ${tr('Idioma y sonido', 'Language and sound')}</strong>
          <div class="mn-field" data-mn-variant="outlined">
            <div class="mn-field-box">
              <select id="set-lang" class="mn-field-input" aria-label="${tr('Idioma', 'Language')}">
                <option value="es"${en ? '' : ' selected'}>Español</option>
                <option value="en"${en ? ' selected' : ''}>English</option>
                <option value="pt">Português</option>
              </select>
              <label class="mn-field-label" for="set-lang">${tr('Idioma', 'Language')}</label>
            </div>
          </div>
          <div class="mn-field" data-mn-variant="outlined">
            <div class="mn-field-box">
              <select id="set-tz" class="mn-field-input" aria-label="${tr('Zona horaria', 'Time zone')}">
                <option value="Europe/Madrid">Madrid</option>
                <option value="America/Argentina/Buenos_Aires">Buenos Aires</option>
                <option value="America/Mexico_City">${tr('Ciudad de México', 'Mexico City')}</option>
                <option value="UTC">${tr('Londres', 'London')}</option>
              </select>
              <label class="mn-field-label" for="set-tz">${tr('Zona horaria', 'Time zone')}</label>
            </div>
          </div>
          <div class="mn-stack mn-gap-1">
            <div class="mn-row mn-justify-between">
              <span class="mn-label-medium">${tr('Volumen de los avisos', 'Alert volume')}</span>
              <span id="set-vol-val" class="mn-label-small mn-text-muted">70%</span>
            </div>
            <mn-slider id="set-vol" min="0" max="100" step="5" value="70" size="s" label="${tr('Volumen de los avisos', 'Alert volume')}"></mn-slider>
          </div>
        </div>
      </div>

      <div class="mn-card mn-row mn-justify-between mn-gap-3" data-mn-variant="filled" style="flex-direction:row;padding:12px 18px;flex-wrap:wrap;align-items:center">
        <span id="set-dirty-badge" class="doc-pill-tag mn-label-small">${tr('Todo guardado', 'All saved')}</span>
        <div class="mn-row mn-gap-2" style="flex-wrap:wrap">
          <button type="button" id="set-reset-btn" class="mn-button" data-mn-variant="text" data-mn-size="s">${tr('Restablecer', 'Reset')}</button>
          <button type="button" id="set-save-btn" class="mn-button" data-mn-variant="filled" data-mn-size="s">${icon(ICONS.check, 18)} ${tr('Guardar cambios', 'Save changes')}</button>
        </div>
      </div>
    </article>
  `;
}

function renderPlayerDemo(en: boolean): string {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  return `
    <article id="player-surface" class="mn-card doc-demo-card" style="padding:clamp(14px,3vw,20px);gap:16px">
      <div class="mn-grid" style="--mn-grid-min:min(270px,100%);gap:18px;align-items:center">
        <div class="mn-card" data-mn-variant="outlined" style="padding:clamp(16px,3vw,22px);gap:16px;min-inline-size:0">
          <div class="mn-row mn-gap-3" style="align-items:center;flex-wrap:nowrap">
            <div id="mp-art" style="inline-size:clamp(64px,18vw,92px);block-size:clamp(64px,18vw,92px);border-radius:20px;overflow:hidden;position:relative;flex-shrink:0;background:var(--mn-color-surface-container-highest);box-shadow:var(--mn-elevation-2)"></div>
            <div class="mn-stack mn-gap-1" style="flex:1 1 0;min-inline-size:0">
              <span class="mn-label-small mn-text-muted mn-truncate" id="mp-album"></span>
              <strong class="mn-title-large mn-emphasized" id="mp-title" style="overflow-wrap:anywhere"></strong>
              <span class="mn-body-medium mn-text-muted mn-truncate" id="mp-artist"></span>
            </div>
            <button type="button" id="mp-fav-btn" class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="false" aria-label="${tr('Guardar en favoritos', 'Save to favorites')}" style="flex-shrink:0">
              ${icon(ICONS.favorite, 20)}
            </button>
          </div>

          <div class="mn-stack mn-gap-1">
            <mn-seekbar id="mp-seekbar" value="42" max="184" buffered="128" aria-label="${tr('Progreso de reproducción', 'Playback progress')}"></mn-seekbar>
            <div class="mn-row mn-justify-between">
              <span id="mp-cur-time" class="mn-label-small mn-text-muted mn-tabular-nums">0:42</span>
              <span id="mp-tot-time" class="mn-label-small mn-text-muted mn-tabular-nums">3:04</span>
            </div>
          </div>

          <div class="mn-row mn-justify-between mn-gap-2" style="flex-wrap:wrap;align-items:center">
            <div class="mn-row mn-gap-2" style="align-items:center">
              <button type="button" id="mp-prev-btn" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="m" aria-label="${tr('Canción anterior', 'Previous song')}">
                ${icon(ICONS.skipPrevious, 24)}
              </button>
              <button type="button" id="mp-play-btn" class="mn-button" data-mn-variant="filled" data-mn-size="m">
                ${icon(ICONS.play, 22)} <span>${tr('Reproducir', 'Play')}</span>
              </button>
              <button type="button" id="mp-next-btn" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="m" aria-label="${tr('Canción siguiente', 'Next song')}">
                ${icon(ICONS.skipNext, 24)}
              </button>
            </div>
            <button type="button" id="mp-repeat-btn" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s" aria-pressed="false" aria-label="${tr('Repetir la canción', 'Repeat song')}" title="${tr('Repetir', 'Repeat')}">
              ${icon(ICONS.refresh, 20)}
            </button>
          </div>

          <div class="mn-row mn-gap-3" style="align-items:center">
            <button type="button" id="mp-mute-btn" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="xs" aria-pressed="false" aria-label="${tr('Silenciar', 'Mute')}">
              ${icon(ICONS.volumeUp, 20)}
            </button>
            <div style="flex:1 1 auto;min-inline-size:0">
              <mn-slider id="mp-volume" min="0" max="100" step="5" value="75" size="s" label="${tr('Volumen', 'Volume')}"></mn-slider>
            </div>
            <span id="mp-vol-label" class="mn-label-small mn-text-muted mn-tabular-nums" style="min-inline-size:34px;text-align:end">75%</span>
          </div>
        </div>

        <div class="mn-card" data-mn-variant="outlined" style="padding:14px;gap:8px;align-self:stretch;min-inline-size:0">
          <strong class="mn-title-medium mn-emphasized mn-row mn-gap-2" style="padding-inline:8px">${icon(ICONS.list, 18)} ${tr('A continuación', 'Up next')}</strong>
          <div id="mp-queue" class="mn-list" data-mn-variant="segmented" role="listbox" aria-label="${tr('Canciones', 'Songs')}"></div>
        </div>
      </div>
    </article>
  `;
}

/** Renders the HTML for one of the 3 standalone product demos. */
export function renderStandaloneDemo(demoId: StandaloneDemoId, lang: DocLang, _prefix = 'mn'): string {
  const en = lang === 'en';
  if (demoId === 'inbox') return renderInboxDemo(en);
  if (demoId === 'settings') return renderSettingsDemo(en);
  return renderPlayerDemo(en);
}

function mountInboxDemo(container: HTMLElement, en: boolean): () => void {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  let messages: InboxMessage[] = getInitialMessages(en).map((m) => ({ ...m }));
  let filter: 'all' | 'unread' | 'starred' = 'all';
  let selectedId: string | null = messages[0]?.id ?? null;

  const inboxSurface = container.querySelector<HTMLElement>('#inbox-surface');
  const inboxSearch = container.querySelector<HTMLInputElement>('#inbox-search');
  const inboxFilters = container.querySelector<HTMLElement>('#inbox-filters');
  const inboxList = container.querySelector<HTMLElement>('#inbox-list');
  const inboxDetail = container.querySelector<HTMLElement>('#inbox-detail');
  const composeFab = container.querySelector<HTMLButtonElement>('#inbox-compose-fab');
  const composeDialog = container.querySelector<HTMLDialogElement>('#inbox-compose-dialog');
  const composeForm = container.querySelector<HTMLFormElement>('#inbox-compose-form');
  const composeCancel = container.querySelector<HTMLButtonElement>('#inbox-compose-cancel');

  const getFilteredMessages = () => {
    const q = (inboxSearch?.value ?? '').trim().toLowerCase();
    return messages.filter((m) => {
      if (filter === 'unread' && !m.unread) return false;
      if (filter === 'starred' && !m.starred) return false;
      if (!q) return true;
      return `${m.sender} ${m.email} ${m.subject} ${m.preview}`.toLowerCase().includes(q);
    });
  };

  const syncFilterCounts = () => {
    if (!inboxFilters) return;
    const unreadCount = messages.filter((m) => m.unread).length;
    const starredCount = messages.filter((m) => m.starred).length;
    const labels: Record<string, string> = {
      all: `${tr('Todos', 'All')} (${messages.length})`,
      unread: `${tr('No leídos', 'Unread')} (${unreadCount})`,
      starred: `${tr('Destacados', 'Starred')} (${starredCount})`,
    };
    inboxFilters.querySelectorAll<HTMLButtonElement>('[data-inbox-filter]').forEach((b) => {
      const f = b.dataset.inboxFilter ?? 'all';
      b.textContent = labels[f] ?? f;
      b.setAttribute('aria-pressed', String(f === filter));
    });
  };

  const renderInbox = () => {
    syncFilterCounts();
    const visible = getFilteredMessages();
    if (!visible.some((m) => m.id === selectedId)) {
      selectedId = visible[0]?.id ?? null;
    }

    if (inboxList) {
      if (visible.length === 0) {
        inboxList.innerHTML = `<p class="mn-body-small mn-text-muted mn-m-0" style="padding:18px;text-align:center">${tr('Aquí no hay ningún correo.', 'No messages here.')}</p>`;
      } else {
        inboxList.innerHTML = visible
          .map(
            (m) => `
              <button
                type="button"
                class="mn-list-item"
                role="option"
                data-inbox-select="${escapeHtml(m.id)}"
                aria-selected="${m.id === selectedId}"
                data-mn-lines="3"
              >
                <span class="mn-badge-anchor" style="flex-shrink:0">
                  ${
                    m.avatar
                      ? `<span class="mn-avatar" style="overflow:hidden;padding:0;background:var(--mn-color-${m.tone}-container)">${mediaImg(m.avatar, '', { style: PORTRAIT_IMG_STYLE })}</span>`
                      : `<span class="mn-avatar" style="background:var(--mn-color-${m.tone}-container);color:var(--mn-color-on-${m.tone}-container);font-weight:700">${escapeHtml(m.initials)}</span>`
                  }
                  ${m.unread ? `<span class="mn-badge" data-mn-dot data-mn-position="top-end" aria-label="${tr('No leído', 'Unread')}"></span>` : ''}
                </span>
                <span class="mn-list-item-body" style="flex:1 1 auto;min-inline-size:0">
                  <span class="mn-row mn-justify-between mn-gap-2">
                    <span class="mn-list-item-headline" style="font-weight:${m.unread ? 700 : 500}">${escapeHtml(m.sender)}</span>
                    <span class="mn-label-small mn-text-muted">${escapeHtml(m.date)}</span>
                  </span>
                  <span class="mn-label-medium" style="font-weight:${m.unread ? 700 : 500};overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(m.subject)}</span>
                  <span class="mn-list-item-supporting mn-line-clamp" style="--mn-line-clamp:2">${escapeHtml(m.preview)}</span>
                </span>
              </button>
            `,
          )
          .join('');
      }
    }

    if (inboxDetail) {
      const cur = messages.find((m) => m.id === selectedId);
      if (!cur) {
        inboxDetail.innerHTML = `<p class="mn-body-medium mn-text-muted mn-m-0" style="margin:auto">${tr('Elige un correo para leerlo.', 'Choose a message to read it.')}</p>`;
      } else {
        inboxDetail.innerHTML = `
          <div class="mn-stack mn-gap-3" style="min-inline-size:0">
            <div class="mn-row mn-justify-between mn-gap-2" style="align-items:flex-start;flex-wrap:nowrap">
              <div class="mn-row mn-gap-3" style="align-items:center;flex-wrap:nowrap;flex:1 1 auto;min-inline-size:0">
                ${
                  cur.avatar
                    ? `<span class="mn-avatar" style="inline-size:40px;block-size:40px;border-radius:50%;overflow:hidden;padding:0;flex-shrink:0;background:var(--mn-color-${cur.tone}-container)">${mediaImg(cur.avatar, '', { style: PORTRAIT_IMG_STYLE })}</span>`
                    : `<span class="mn-avatar" style="flex-shrink:0;background:var(--mn-color-${cur.tone}-container);color:var(--mn-color-on-${cur.tone}-container);font-weight:700">${escapeHtml(cur.initials)}</span>`
                }
                <div class="mn-stack mn-gap-1" style="flex:1 1 auto;min-inline-size:0">
                  <strong class="mn-title-large mn-emphasized" style="overflow-wrap:anywhere">${escapeHtml(cur.subject)}</strong>
                  <span class="mn-body-small mn-text-muted" style="overflow-wrap:anywhere">${escapeHtml(cur.sender)} &lt;${escapeHtml(cur.email)}&gt; · ${escapeHtml(cur.date)}</span>
                </div>
              </div>
              <button
                type="button"
                class="mn-button mn-icon-button"
                data-mn-variant="standard"
                data-mn-size="s"
                data-inbox-star="${escapeHtml(cur.id)}"
                aria-pressed="${cur.starred}"
                aria-label="${cur.starred ? tr('Quitar destacado', 'Remove star') : tr('Destacar correo', 'Star email')}"
                style="flex-shrink:0"
              >
                ${icon(ICONS.star, 20)}
              </button>
            </div>
            <hr class="mn-divider" />
            <p class="mn-body-medium mn-m-0" style="white-space:pre-line;line-height:1.55;overflow-wrap:anywhere">${escapeHtml(cur.body)}</p>
            ${
              cur.attachment
                ? `<div style="position:relative;overflow:hidden;border-radius:16px;aspect-ratio:21/9;background:var(--mn-color-surface-container-highest);border:1px solid color-mix(in srgb, var(--mn-color-outline-variant) 55%, transparent)">
                    ${mediaImg(cur.attachment.photo, '', { style: COVER_IMG_STYLE })}
                    <div style="position:absolute;inset:0;background:linear-gradient(to top, rgba(16,14,20,0.72) 0%, transparent 62%);pointer-events:none"></div>
                    <span class="mn-label-small" style="position:absolute;inset-block-end:10px;inset-inline:12px;color:#ffffff;font-weight:600;text-shadow:0 1px 2px rgba(0,0,0,0.45)">${escapeHtml(cur.attachment.caption)}</span>
                  </div>`
                : ''
            }
          </div>
          <div class="mn-row mn-gap-2" style="flex-wrap:wrap;padding-block-start:12px;border-block-start:1px solid var(--mn-color-outline-variant)">
            <button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" data-inbox-reply="${escapeHtml(cur.id)}">
              ${icon(ICONS.reply, 18)} ${tr('Responder', 'Reply')}
            </button>
            <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-inbox-remove="${escapeHtml(cur.id)}" data-inbox-verb="${tr('Archivado', 'Archived')}">
              ${icon(ICONS.archive, 18)} ${tr('Archivar', 'Archive')}
            </button>
            <button type="button" class="mn-button" data-mn-variant="outlined" data-mn-size="s" data-inbox-remove="${escapeHtml(cur.id)}" data-inbox-verb="${tr('Eliminado', 'Deleted')}">
              ${icon(ICONS.delete, 18)} ${tr('Eliminar', 'Delete')}
            </button>
          </div>
        `;
      }
    }
  };

  const onInboxClick = (e: MouseEvent) => {
    const el = e.target as Element | null;
    const filterBtn = el?.closest?.<HTMLButtonElement>('[data-inbox-filter]');
    if (filterBtn?.dataset.inboxFilter) {
      filter = filterBtn.dataset.inboxFilter as typeof filter;
      renderInbox();
      return;
    }
    const selectBtn = el?.closest?.<HTMLButtonElement>('[data-inbox-select]');
    if (selectBtn?.dataset.inboxSelect) {
      selectedId = selectBtn.dataset.inboxSelect;
      const found = messages.find((m) => m.id === selectedId);
      if (found) found.unread = false;
      renderInbox();
      return;
    }
    const starBtn = el?.closest?.<HTMLButtonElement>('[data-inbox-star]');
    if (starBtn?.dataset.inboxStar) {
      const found = messages.find((m) => m.id === starBtn.dataset.inboxStar);
      if (found) {
        found.starred = !found.starred;
        renderInbox();
      }
      return;
    }
    const replyBtn = el?.closest?.<HTMLButtonElement>('[data-inbox-reply]');
    if (replyBtn?.dataset.inboxReply && composeFab && composeDialog) {
      const found = messages.find((m) => m.id === replyBtn.dataset.inboxReply);
      const toInput = container.querySelector<HTMLInputElement>('#inbox-to');
      const subjInput = container.querySelector<HTMLInputElement>('#inbox-subject');
      if (found && toInput && subjInput) {
        toInput.value = found.email;
        subjInput.value = `Re: ${found.subject}`;
      }
      openMorph(replyBtn, composeDialog, { blurContent: true });
      return;
    }
    const removeBtn = el?.closest?.<HTMLButtonElement>('[data-inbox-remove]');
    if (removeBtn?.dataset.inboxRemove) {
      const id = removeBtn.dataset.inboxRemove;
      const verb = removeBtn.dataset.inboxVerb ?? tr('Archivado', 'Archived');
      const idx = messages.findIndex((m) => m.id === id);
      if (idx === -1) return;
      const [removed] = messages.splice(idx, 1);
      renderInbox();
      showSnackbar(`${verb}: "${removed!.subject}"`, {
        durationMs: 4200,
        immediate: true,
        actionLabel: tr('Deshacer', 'Undo'),
        onAction: () => {
          messages.splice(Math.min(idx, messages.length), 0, removed!);
          selectedId = removed!.id;
          renderInbox();
        },
      });
    }
  };

  const onComposeOpen = () => {
    if (composeFab && composeDialog) {
      openMorph(composeFab, composeDialog, { blurContent: true });
    }
  };

  const onComposeCancel = () => {
    composeDialog?.close();
  };

  const onComposeSubmit = (e: SubmitEvent) => {
    e.preventDefault();
    const toInput = container.querySelector<HTMLInputElement>('#inbox-to');
    const subjInput = container.querySelector<HTMLInputElement>('#inbox-subject');
    const bodyInput = container.querySelector<HTMLTextAreaElement>('#inbox-body');
    if (!subjInput || !bodyInput || !toInput) return;
    const subject = subjInput.value.trim();
    const body = bodyInput.value.trim();
    if (!subject || !body) return;
    const newMsg: InboxMessage = {
      id: `sent-${Date.now()}`,
      sender: tr('Tú', 'You'),
      initials: tr('TÚ', 'ME'),
      email: toInput.value.trim(),
      subject,
      preview: body.slice(0, 72),
      body,
      date: tr('Ahora', 'Now'),
      unread: false,
      starred: false,
      tone: 'secondary',
    };
    messages.unshift(newMsg);
    selectedId = newMsg.id;
    filter = 'all';
    composeForm?.reset();
    composeDialog?.close();
    renderInbox();
    showSnackbar(tr('Mensaje enviado', 'Message sent'), { durationMs: 2200, immediate: true });
  };

  inboxSearch?.addEventListener('input', renderInbox);
  inboxSurface?.addEventListener('click', onInboxClick as EventListener);
  composeFab?.addEventListener('click', onComposeOpen);
  composeCancel?.addEventListener('click', onComposeCancel);
  composeForm?.addEventListener('submit', onComposeSubmit);
  renderInbox();

  return () => {
    inboxSearch?.removeEventListener('input', renderInbox);
    inboxSurface?.removeEventListener('click', onInboxClick as EventListener);
    composeFab?.removeEventListener('click', onComposeOpen);
    composeCancel?.removeEventListener('click', onComposeCancel);
    composeForm?.removeEventListener('submit', onComposeSubmit);
  };
}

function mountSettingsDemo(container: HTMLElement, en: boolean): () => void {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  const settingsSurface = container.querySelector<HTMLElement>('#settings-surface');
  const setPush = container.querySelector<HTMLElement & { checked: boolean }>('#set-push');
  const setDigest = container.querySelector<HTMLElement & { checked: boolean }>('#set-digest');
  const setPrivacy = container.querySelector<HTMLElement & { checked: boolean }>('#set-privacy');
  const setReceipts = container.querySelector<HTMLElement & { checked: boolean }>('#set-receipts');
  const setFont = container.querySelector<HTMLElement & { value: string }>('#set-font');
  const setFontVal = container.querySelector<HTMLElement>('#set-font-val');
  const setFontPreview = container.querySelector<HTMLElement>('#set-font-preview');
  const setVol = container.querySelector<HTMLElement & { value: string }>('#set-vol');
  const setVolVal = container.querySelector<HTMLElement>('#set-vol-val');
  const setLang = container.querySelector<HTMLSelectElement>('#set-lang');
  const setTz = container.querySelector<HTMLSelectElement>('#set-tz');
  const setDirty = container.querySelector<HTMLElement>('#set-dirty-badge');
  const setSave = container.querySelector<HTMLButtonElement>('#set-save-btn');
  const setReset = container.querySelector<HTMLButtonElement>('#set-reset-btn');

  const snapshotSettings = () => ({
    push: Boolean(setPush?.checked),
    digest: Boolean(setDigest?.checked),
    privacy: Boolean(setPrivacy?.checked),
    receipts: Boolean(setReceipts?.checked),
    density: container.querySelector<HTMLInputElement>('input[name="set-density"]:checked')?.value ?? '0',
    font: setFont?.value ?? '100',
    vol: setVol?.value ?? '70',
    lang: setLang?.value ?? (en ? 'en' : 'es'),
    tz: setTz?.value ?? 'Europe/Madrid',
  });

  let savedSettings = snapshotSettings();

  const applySettingsVisuals = () => {
    const cur = snapshotSettings();
    if (settingsSurface) {
      if (cur.density === '0') settingsSurface.removeAttribute('data-mn-density');
      else settingsSurface.setAttribute('data-mn-density', cur.density);
    }
    const f = setFont?.querySelector<HTMLInputElement>('input[type="range"]')?.value ?? cur.font;
    if (setFontVal) setFontVal.textContent = `${f}%`;
    if (setFontPreview) setFontPreview.style.fontSize = `${Number(f) / 100}rem`;
    const v = setVol?.querySelector<HTMLInputElement>('input[type="range"]')?.value ?? cur.vol;
    if (setVolVal) setVolVal.textContent = `${v}%`;

    const dirty = JSON.stringify({ ...cur, font: f, vol: v }) !== JSON.stringify(savedSettings);
    if (setDirty) {
      setDirty.textContent = dirty
        ? tr('Cambios sin guardar', 'Unsaved changes')
        : tr('Todo guardado', 'All saved');
      setDirty.style.background = dirty
        ? 'var(--mn-color-warning-container)'
        : 'var(--mn-color-success-container)';
      setDirty.style.color = dirty
        ? 'var(--mn-color-on-warning-container)'
        : 'var(--mn-color-on-success-container)';
    }
  };

  const onSetSave = () => {
    savedSettings = snapshotSettings();
    applySettingsVisuals();
    showSnackbar(tr('Ajustes guardados', 'Settings saved'), { durationMs: 2200, immediate: true });
  };

  const onSetReset = () => {
    if (setPush) setPush.checked = savedSettings.push;
    if (setDigest) setDigest.checked = savedSettings.digest;
    if (setPrivacy) setPrivacy.checked = savedSettings.privacy;
    if (setReceipts) setReceipts.checked = savedSettings.receipts;
    const radio = container.querySelector<HTMLInputElement>(`input[name="set-density"][value="${savedSettings.density}"]`);
    if (radio) radio.checked = true;
    if (setFont) setFont.value = savedSettings.font;
    if (setVol) setVol.value = savedSettings.vol;
    if (setLang) setLang.value = savedSettings.lang;
    if (setTz) setTz.value = savedSettings.tz;
    applySettingsVisuals();
    showSnackbar(tr('Ajustes restablecidos', 'Settings reset'), { durationMs: 1800, immediate: true });
  };

  settingsSurface?.addEventListener('change', applySettingsVisuals);
  settingsSurface?.addEventListener('input', applySettingsVisuals);
  setSave?.addEventListener('click', onSetSave);
  setReset?.addEventListener('click', onSetReset);
  applySettingsVisuals();

  return () => {
    settingsSurface?.removeEventListener('change', applySettingsVisuals);
    settingsSurface?.removeEventListener('input', applySettingsVisuals);
    setSave?.removeEventListener('click', onSetSave);
    setReset?.removeEventListener('click', onSetReset);
  };
}

function mountPlayerDemo(container: HTMLElement, en: boolean): () => void {
  const tr = (es: string, enStr: string) => (en ? enStr : es);
  const tracks = getDemoTracks(en);
  let trackIdx = 0;
  let isPlaying = false;
  let isRepeat = false;
  let isMuted = false;
  let lastVol = '75';
  let curSec = 42;
  const favIds = new Set<string>(['t1']);
  let playTimer: ReturnType<typeof setInterval> | undefined;

  const mpArt = container.querySelector<HTMLElement>('#mp-art');
  const mpAlbum = container.querySelector<HTMLElement>('#mp-album');
  const mpTitle = container.querySelector<HTMLElement>('#mp-title');
  const mpArtist = container.querySelector<HTMLElement>('#mp-artist');
  const mpFav = container.querySelector<HTMLButtonElement>('#mp-fav-btn');
  const mpSeekbar = container.querySelector<HTMLElement>('#mp-seekbar');
  const mpCurTime = container.querySelector<HTMLElement>('#mp-cur-time');
  const mpTotTime = container.querySelector<HTMLElement>('#mp-tot-time');
  const mpPrev = container.querySelector<HTMLButtonElement>('#mp-prev-btn');
  const mpPlay = container.querySelector<HTMLButtonElement>('#mp-play-btn');
  const mpNext = container.querySelector<HTMLButtonElement>('#mp-next-btn');
  const mpRepeat = container.querySelector<HTMLButtonElement>('#mp-repeat-btn');
  const mpMute = container.querySelector<HTMLButtonElement>('#mp-mute-btn');
  const mpVol = container.querySelector<HTMLElement & { value: string }>('#mp-volume');
  const mpVolLabel = container.querySelector<HTMLElement>('#mp-vol-label');
  const mpQueue = container.querySelector<HTMLElement>('#mp-queue');

  const syncSeekbarUi = () => {
    const track = tracks[trackIdx]!;
    mpSeekbar?.setAttribute('max', String(track.duration));
    mpSeekbar?.setAttribute('buffered', String(Math.min(track.duration, Math.round(curSec + 55))));
    mpSeekbar?.setAttribute('value', curSec.toFixed(1));
    if (mpCurTime) mpCurTime.textContent = fmtTime(curSec);
    if (mpTotTime) mpTotTime.textContent = fmtTime(track.duration);
  };

  const renderTrack = () => {
    const track = tracks[trackIdx]!;
    if (mpAlbum) mpAlbum.textContent = track.album;
    if (mpTitle) mpTitle.textContent = track.title;
    if (mpArtist) mpArtist.textContent = track.artist;
    if (mpArt) {
      mpArt.innerHTML = mediaImg(track.cover, '', { style: COVER_IMG_STYLE, eager: true });
    }
    mpFav?.setAttribute('aria-pressed', String(favIds.has(track.id)));
    if (mpPlay) {
      mpPlay.innerHTML = `${icon(isPlaying ? ICONS.pause : ICONS.play, 22)} <span>${isPlaying ? tr('Pausar', 'Pause') : tr('Reproducir', 'Play')}</span>`;
    }
    if (mpSeekbar) {
      mpSeekbar.toggleAttribute('playing', isPlaying);
    }
    if (mpQueue) {
      mpQueue.innerHTML = tracks.map(
        (t, idx) => `
          <button
            type="button"
            class="mn-list-item"
            role="option"
            data-mp-track="${idx}"
            aria-selected="${idx === trackIdx}"
          >
            <span style="inline-size:44px;block-size:44px;border-radius:12px;overflow:hidden;display:block;flex-shrink:0;background:var(--mn-color-surface-container-highest)">
              ${mediaImg(t.cover, '', { style: COVER_IMG_STYLE })}
            </span>
            <span class="mn-list-item-body" style="flex:1 1 auto;min-inline-size:0">
              <span class="mn-list-item-headline">${escapeHtml(t.title)}</span>
              <span class="mn-list-item-supporting">${escapeHtml(t.artist)}</span>
            </span>
            <span class="mn-label-small mn-text-muted mn-tabular-nums">${fmtTime(t.duration)}</span>
          </button>
        `,
      ).join('');
    }
    syncSeekbarUi();
  };

  const stopTimer = () => {
    if (playTimer !== undefined) {
      clearInterval(playTimer);
      playTimer = undefined;
    }
  };

  const startTimer = () => {
    stopTimer();
    playTimer = setInterval(() => {
      const track = tracks[trackIdx]!;
      const rawFromSeekbar = Number(mpSeekbar?.getAttribute('data-mn-value') ?? NaN);
      if (Number.isFinite(rawFromSeekbar) && Math.abs(rawFromSeekbar - curSec) > 1.8) {
        curSec = rawFromSeekbar;
      }
      curSec += 0.5;
      if (curSec >= track.duration) {
        if (isRepeat) {
          curSec = 0;
        } else {
          trackIdx = (trackIdx + 1) % tracks.length;
          curSec = 0;
        }
        renderTrack();
        return;
      }
      syncSeekbarUi();
    }, 500);
  };

  const onPlayToggle = () => {
    isPlaying = !isPlaying;
    if (isPlaying) startTimer();
    else stopTimer();
    renderTrack();
  };

  const onPrev = () => {
    if (curSec > 6) {
      curSec = 0;
    } else {
      trackIdx = (trackIdx - 1 + tracks.length) % tracks.length;
      curSec = 0;
    }
    renderTrack();
  };

  const onNext = () => {
    trackIdx = (trackIdx + 1) % tracks.length;
    curSec = 0;
    renderTrack();
  };

  const onFav = () => {
    const track = tracks[trackIdx]!;
    if (favIds.has(track.id)) {
      favIds.delete(track.id);
      showSnackbar(tr(`Quitado de favoritos: ${track.title}`, `Removed from favorites: ${track.title}`), { durationMs: 1800, immediate: true });
    } else {
      favIds.add(track.id);
      showSnackbar(tr(`Añadido a favoritos: ${track.title}`, `Added to favorites: ${track.title}`), { durationMs: 1800, immediate: true });
    }
    renderTrack();
  };

  const onRepeat = () => {
    isRepeat = !isRepeat;
    mpRepeat?.setAttribute('aria-pressed', String(isRepeat));
    showSnackbar(
      isRepeat
        ? tr('Se repetirá esta canción', 'This song will repeat')
        : tr('Ya no se repite', 'Repeat is off'),
      { durationMs: 1600, immediate: true },
    );
  };

  const onQueueClick = (e: MouseEvent) => {
    const btn = (e.target as Element | null)?.closest?.<HTMLButtonElement>('[data-mp-track]');
    if (!btn?.dataset.mpTrack) return;
    trackIdx = Number(btn.dataset.mpTrack) || 0;
    curSec = 0;
    isPlaying = true;
    startTimer();
    renderTrack();
  };

  const syncSeekFromUser = () => {
    const val = Number(mpSeekbar?.getAttribute('data-mn-value') ?? NaN);
    if (Number.isFinite(val)) {
      curSec = val;
      if (mpCurTime) mpCurTime.textContent = fmtTime(curSec);
    }
  };

  const syncMute = () => {
    if (!mpMute) return;
    mpMute.setAttribute('aria-pressed', String(isMuted));
    mpMute.innerHTML = icon(isMuted ? ICONS.volumeOff : ICONS.volumeUp, 20);
  };

  const onVolInput = () => {
    const v = mpVol?.value ?? '75';
    isMuted = v === '0';
    if (!isMuted) lastVol = v;
    if (mpVolLabel) mpVolLabel.textContent = `${v}%`;
    syncMute();
  };

  const onMute = () => {
    isMuted = !isMuted;
    const nextV = isMuted ? '0' : lastVol;
    if (mpVol) mpVol.value = nextV;
    if (mpVolLabel) mpVolLabel.textContent = `${nextV}%`;
    syncMute();
  };

  mpPlay?.addEventListener('click', onPlayToggle);
  mpPrev?.addEventListener('click', onPrev);
  mpNext?.addEventListener('click', onNext);
  mpFav?.addEventListener('click', onFav);
  mpRepeat?.addEventListener('click', onRepeat);
  mpQueue?.addEventListener('click', onQueueClick);
  mpSeekbar?.addEventListener('pointerup', syncSeekFromUser);
  mpSeekbar?.addEventListener('keyup', syncSeekFromUser);
  mpVol?.addEventListener('input', onVolInput);
  mpMute?.addEventListener('click', onMute);
  renderTrack();

  return () => {
    stopTimer();
    mpPlay?.removeEventListener('click', onPlayToggle);
    mpPrev?.removeEventListener('click', onPrev);
    mpNext?.removeEventListener('click', onNext);
    mpFav?.removeEventListener('click', onFav);
    mpRepeat?.removeEventListener('click', onRepeat);
    mpQueue?.removeEventListener('click', onQueueClick);
    mpSeekbar?.removeEventListener('pointerup', syncSeekFromUser);
    mpSeekbar?.removeEventListener('keyup', syncSeekFromUser);
    mpVol?.removeEventListener('input', onVolInput);
    mpMute?.removeEventListener('click', onMute);
  };
}

/** Mounts interactive behavior for one of the 3 standalone product demos. */
export function mountStandaloneDemo(
  demoId: StandaloneDemoId,
  container: HTMLElement,
  _getEffectiveScheme: () => 'light' | 'dark',
  lang: DocLang,
): () => void {
  const en = lang === 'en';
  if (demoId === 'inbox') return mountInboxDemo(container, en);
  if (demoId === 'settings') return mountSettingsDemo(container, en);
  return mountPlayerDemo(container, en);
}

/* -------------------------------------------------------------------------- */
/* Interactive Playground Specs (11 components)                               */
/* -------------------------------------------------------------------------- */

type PlaygroundComponentId =
  | 'button'
  | 'icon-button'
  | 'chip'
  | 'card'
  | 'field'
  | 'switch'
  | 'badge'
  | 'slider'
  | 'progress'
  | 'tabs'
  | 'callout';

interface PlaygroundSpec {
  id: PlaygroundComponentId;
  label: string;
  variants: readonly string[];
  sizes: readonly string[];
  supportsShape: boolean;
  supportsError: boolean;
  supportsLoading: boolean;
}

const PLAYGROUND_SPECS: readonly PlaygroundSpec[] = [
  { id: 'button', label: 'Button', variants: ['filled', 'tonal', 'elevated', 'outlined', 'text', 'error'], sizes: ['xs', 's', 'm', 'l', 'xl'], supportsShape: true, supportsError: false, supportsLoading: true },
  { id: 'icon-button', label: 'Icon Button', variants: ['standard', 'filled', 'tonal', 'outlined'], sizes: ['xs', 's', 'm', 'l', 'xl'], supportsShape: true, supportsError: false, supportsLoading: true },
  { id: 'chip', label: 'Chip', variants: ['outlined', 'filled', 'tonal', 'elevated'], sizes: ['default'], supportsShape: false, supportsError: false, supportsLoading: false },
  { id: 'card', label: 'Card', variants: ['elevated', 'filled', 'outlined'], sizes: ['default'], supportsShape: false, supportsError: false, supportsLoading: false },
  { id: 'field', label: 'Text Field', variants: ['outlined', 'filled'], sizes: ['default'], supportsShape: false, supportsError: true, supportsLoading: false },
  { id: 'switch', label: 'Switch', variants: ['default'], sizes: ['default'], supportsShape: false, supportsError: true, supportsLoading: false },
  { id: 'badge', label: 'Badge', variants: ['filled', 'outlined'], sizes: ['small', 'large', 'default'], supportsShape: false, supportsError: false, supportsLoading: false },
  { id: 'slider', label: 'Slider', variants: ['primary', 'secondary', 'tertiary', 'error'], sizes: ['xs', 's', 'm', 'l', 'xl'], supportsShape: false, supportsError: false, supportsLoading: false },
  { id: 'progress', label: 'Progress', variants: ['flat', 'wavy', 'circular', 'circular-wavy'], sizes: ['default', 'thick'], supportsShape: false, supportsError: false, supportsLoading: true },
  { id: 'tabs', label: 'Tabs', variants: ['primary', 'secondary', 'segmented'], sizes: ['default'], supportsShape: false, supportsError: false, supportsLoading: false },
  { id: 'callout', label: 'Callout', variants: ['primary', 'secondary', 'tertiary', 'info', 'success', 'warning', 'error'], sizes: ['default'], supportsShape: false, supportsError: false, supportsLoading: false },
];

export const DEMO_PAGES: readonly DocPage[] = [
  {
    route: 'desarrollar/demos',
    section: 'desarrollar',
    group: 'Demos',
    groupEn: 'Demos',
    title: 'Demos',
    titleEn: 'Demos',
    shortTitle: 'Demos',
    shortTitleEn: 'Demos',
    icon: ICONS.apps,
    summary: 'Tres apps pequeñas para ver los componentes juntos: correo, ajustes y música.',
    summaryEn: 'Three small apps to see the components together: mail, settings and music.',
    keywords: ['demos', 'producto', 'inbox', 'correo', 'ajustes', 'settings', 'reproductor', 'media player', 'seekbar', 'morph modal', 'snackbar'],
    keywordsEn: ['demos', 'product', 'inbox', 'mail', 'settings', 'media player', 'player', 'seekbar', 'morph modal', 'snackbar', 'standalone'],
    render: (ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const lang = en ? 'en' : 'es';
      const langQuery = en ? '?lang=en' : '';
      const p = ctx.getCodePrefix();
      const isDark = ctx.getEffectiveScheme() === 'dark';
      const schemeIcon = icon(isDark ? ICONS.light : ICONS.dark, 18);
      return `
        ${docHero(
          tr('Desarrollar · Demos', 'Develop · Demos'),
          tr('Demos', 'Demos'),
          tr(
            'Tres apps pequeñas y completas: un correo, unos ajustes y un reproductor de música.',
            'Three small, complete apps: mail, settings and a music player.',
          ),
        )}

        <section class="doc-section-block" id="explorar-demos">
          <div class="mn-grid" style="--mn-grid-min: min(240px, 100%); gap: 12px; align-items: stretch">
            <div class="doc-mini-app doc-mini-app--flat" style="max-inline-size: none; background: var(--mn-color-surface-container-low)">
              <div class="doc-mini-canvas" style="gap: 6px; background: transparent; min-block-size: 112px; justify-content: center">
                <div class="doc-mini-row" style="padding: 6px 8px; background: var(--doc-page-bg)">
                  <span class="doc-mini-avatar doc-mini-avatar--sm" style="overflow: hidden; padding: 0">${mediaImg('portraitStudio1', '', { style: PORTRAIT_IMG_STYLE })}</span>
                  <div class="mn-stack mn-grow" style="gap: 0; min-inline-size: 0">
                    <span class="mn-label-medium mn-emphasized mn-truncate">Marta Gómez</span>
                    <span class="mn-label-small mn-text-muted mn-truncate">${tr('Billetes a Lisboa', 'Tickets to Lisbon')}</span>
                  </div>
                </div>
                <div class="doc-mini-row" style="padding: 6px 8px; background: var(--doc-page-bg)">
                  <span class="doc-mini-avatar doc-mini-avatar--sm" style="overflow: hidden; padding: 0">${mediaImg('portraitStudio2', '', { style: PORTRAIT_IMG_STYLE })}</span>
                  <div class="mn-stack mn-grow" style="gap: 0; min-inline-size: 0">
                    <span class="mn-label-medium mn-emphasized mn-truncate">Luis Castro</span>
                    <span class="mn-label-small mn-text-muted mn-truncate">${tr('Fotos de la sierra', 'Mountain photos')}</span>
                  </div>
                </div>
              </div>
              <div class="doc-mini-footer">
                <strong class="mn-title-small mn-emphasized">${tr('Correo', 'Mail')}</strong>
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-doc-jump="demo-inbox">${tr('Probar', 'Try it')}</button>
              </div>
            </div>
            <div class="doc-mini-app doc-mini-app--flat" style="max-inline-size: none; background: var(--mn-color-surface-container-low)">
              <div class="doc-mini-canvas" style="gap: 6px; background: transparent; min-block-size: 112px; justify-content: center">
                <div class="doc-mini-row doc-mini-row--between doc-mini-row--divided" style="padding: 6px 2px">
                  <span class="mn-label-medium">${tr('Avisos en el móvil', 'Alerts on the phone')}</span>
                  <mn-switch checked aria-hidden="true" inert></mn-switch>
                </div>
                <div class="doc-mini-row doc-mini-row--between" style="padding: 6px 2px">
                  <span class="mn-label-medium">${tr('Resumen de la semana', 'Weekly summary')}</span>
                  <mn-switch aria-hidden="true" inert></mn-switch>
                </div>
              </div>
              <div class="doc-mini-footer">
                <strong class="mn-title-small mn-emphasized">${tr('Ajustes', 'Settings')}</strong>
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-doc-jump="demo-settings">${tr('Probar', 'Try it')}</button>
              </div>
            </div>
            <div class="doc-mini-app doc-mini-app--flat" style="max-inline-size: none; background: var(--mn-color-surface-container-low)">
              <div class="doc-mini-canvas" style="gap: 6px; background: transparent; min-block-size: 112px; justify-content: center">
                <div class="doc-mini-row" style="padding: 0; gap: 10px">
                  <div class="doc-mini-media doc-mini-media--thumb" style="inline-size: 48px; block-size: 48px; overflow: hidden" aria-hidden="true">${mediaImg('vinylTurntable', '')}</div>
                  <div class="mn-stack mn-grow" style="gap: 0; min-inline-size: 0">
                    <span class="mn-label-medium mn-emphasized mn-truncate">${tr('Luz de medianoche', 'Midnight light')}</span>
                    <span class="mn-label-small mn-text-muted mn-truncate">${tr('Orquesta del Sur', 'Southern Orchestra')}</span>
                  </div>
                </div>
                <mn-progress wavy value="38" max="100" aria-hidden="true"></mn-progress>
              </div>
              <div class="doc-mini-footer">
                <strong class="mn-title-small mn-emphasized">${tr('Música', 'Music')}</strong>
                <button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" data-doc-jump="demo-player">${tr('Probar', 'Try it')}</button>
              </div>
            </div>
          </div>
        </section>

        <!-- DEMO 1: INBOX -->
        <section class="doc-section-block mn-stack mn-gap-3" id="demo-inbox">
          <div class="mn-row mn-justify-between mn-gap-2" style="flex-wrap:wrap;align-items:flex-start">
            <div class="mn-stack mn-gap-1" style="flex:1 1 260px;min-inline-size:0">
              <h2 class="mn-headline-small mn-emphasized mn-m-0">${tr('Correo', 'Mail')}</h2>
              <p class="mn-body-medium mn-m-0 mn-text-muted">${tr('Busca, filtra y archiva. Si te equivocas, el aviso de abajo lo deshace.', 'Search, filter and archive. If you slip, the notice at the bottom undoes it.')}</p>
            </div>
            <div class="mn-row mn-gap-2" style="flex-wrap:wrap;align-items:center">
              <a href="./demo-inbox.html${langQuery}" class="mn-button" data-mn-variant="tonal" data-mn-size="s">${icon(ICONS.openInNew, 18)} ${tr('Abrir aparte', 'Open on its own')}</a>
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="outlined" data-mn-size="s" data-demo-scheme="inbox" aria-pressed="${isDark}" aria-label="${tr('Invertir tema de la demo Inbox', 'Toggle Inbox demo theme')}" title="${tr('Claro u oscuro', 'Light or dark')}">
                ${schemeIcon}
              </button>
            </div>
          </div>

          ${renderStandaloneDemo('inbox', lang, p)}
        </section>

        <!-- DEMO 2: SETTINGS -->
        <section class="doc-section-block mn-stack mn-gap-3" id="demo-settings">
          <div class="mn-row mn-justify-between mn-gap-2" style="flex-wrap:wrap;align-items:flex-start">
            <div class="mn-stack mn-gap-1" style="flex:1 1 260px;min-inline-size:0">
              <h2 class="mn-headline-small mn-emphasized mn-m-0">${tr('Ajustes', 'Settings')}</h2>
              <p class="mn-body-medium mn-m-0 mn-text-muted">${tr('Cambia el espacio y el tamaño del texto: el panel se adapta y avisa de lo que falta por guardar.', 'Change the space and the text size: the panel adapts and tells you what is not saved yet.')}</p>
            </div>
            <div class="mn-row mn-gap-2" style="flex-wrap:wrap;align-items:center">
              <a href="./demo-settings.html${langQuery}" class="mn-button" data-mn-variant="tonal" data-mn-size="s">${icon(ICONS.openInNew, 18)} ${tr('Abrir aparte', 'Open on its own')}</a>
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="outlined" data-mn-size="s" data-demo-scheme="settings" aria-pressed="${isDark}" aria-label="${tr('Invertir tema de la demo Ajustes', 'Toggle Settings demo theme')}" title="${tr('Claro u oscuro', 'Light or dark')}">
                ${schemeIcon}
              </button>
            </div>
          </div>

          ${renderStandaloneDemo('settings', lang, p)}
        </section>

        <!-- DEMO 3: MEDIA PLAYER -->
        <section class="doc-section-block mn-stack mn-gap-3" id="demo-player">
          <div class="mn-row mn-justify-between mn-gap-2" style="flex-wrap:wrap;align-items:flex-start">
            <div class="mn-stack mn-gap-1" style="flex:1 1 260px;min-inline-size:0">
              <h2 class="mn-headline-small mn-emphasized mn-m-0">${tr('Música', 'Music')}</h2>
              <p class="mn-body-medium mn-m-0 mn-text-muted">${tr('Pulsa Reproducir: la barra se ondula y avanza. Arrástrala o elige otra canción.', 'Press Play: the bar waves and moves on. Drag it or choose another song.')}</p>
            </div>
            <div class="mn-row mn-gap-2" style="flex-wrap:wrap;align-items:center">
              <a href="./demo-player.html${langQuery}" class="mn-button" data-mn-variant="tonal" data-mn-size="s">${icon(ICONS.openInNew, 18)} ${tr('Abrir aparte', 'Open on its own')}</a>
              <button type="button" class="mn-button mn-icon-button" data-mn-variant="outlined" data-mn-size="s" data-demo-scheme="player" aria-pressed="${isDark}" aria-label="${tr('Invertir tema de la demo Reproductor', 'Toggle Media Player demo theme')}" title="${tr('Claro u oscuro', 'Light or dark')}">
                ${schemeIcon}
              </button>
            </div>
          </div>

          ${renderStandaloneDemo('player', lang, p)}
        </section>
      `;
    },
    mount: (container, ctx) => {
      const lang: DocLang = isEnglish(ctx) ? 'en' : 'es';
      const disposers: Array<() => void> = [];

      // Local light/dark scheme toggle per demo card
      const schemeTargets: Record<string, HTMLElement | null> = {
        inbox: container.querySelector('#inbox-surface'),
        settings: container.querySelector('#settings-surface'),
        player: container.querySelector('#player-surface'),
      };

      const onSchemeClick = (e: MouseEvent) => {
        const btn = (e.target as Element | null)?.closest?.<HTMLButtonElement>('[data-demo-scheme]');
        if (!btn?.dataset.demoScheme) return;
        const target = schemeTargets[btn.dataset.demoScheme];
        if (!target) return;
        const current = target.getAttribute('data-mn-scheme') ?? ctx.getEffectiveScheme();
        const next = current === 'dark' ? 'light' : 'dark';
        target.setAttribute('data-mn-scheme', next);
        btn.setAttribute('aria-pressed', String(next === 'dark'));
        btn.innerHTML = icon(next === 'dark' ? ICONS.light : ICONS.dark, 18);
      };
      container.addEventListener('click', onSchemeClick);
      disposers.push(() => container.removeEventListener('click', onSchemeClick));

      disposers.push(mountStandaloneDemo('inbox', container, ctx.getEffectiveScheme, lang));
      disposers.push(mountStandaloneDemo('settings', container, ctx.getEffectiveScheme, lang));
      disposers.push(mountStandaloneDemo('player', container, ctx.getEffectiveScheme, lang));

      return () => {
        for (const d of disposers) d();
      };
    },
  },

  {
    route: 'desarrollar/galeria-estados',
    section: 'desarrollar',
    group: 'Demos',
    groupEn: 'Demos',
    title: 'Playground y estados',
    titleEn: 'Playground & states',
    shortTitle: 'Playground y estados',
    shortTitleEn: 'Playground & states',
    icon: ICONS.tune,
    summary: 'Prueba un componente con todas sus opciones y mira sus estados juntos.',
    summaryEn: 'Try a component with all its options and see its states side by side.',
    keywords: ['playground', 'knobs', 'galeria', 'estados', 'matriz', 'hover', 'focus', 'disabled', 'soft-disabled', 'aria-disabled', 'error', 'loading', 'strong-focus', 'slider', 'progress', 'tabs', 'callout'],
    keywordsEn: ['playground', 'knobs', 'states gallery', 'matrix', 'hover', 'focus', 'disabled', 'soft-disabled', 'aria-disabled', 'error', 'loading', 'strong-focus', 'slider', 'progress', 'tabs', 'callout'],
    hideToc: false,
    render: (ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const p = ctx.getCodePrefix();
      const isDark = ctx.getEffectiveScheme() === 'dark';
      return `
        ${docHero(
          tr('Desarrollar · Demos', 'Develop · Demos'),
          tr('Playground y estados', 'Playground & states'),
          tr(
            'Prueba un componente con todas sus opciones y mira sus estados juntos.',
            'Try a component with all its options and see its states side by side.',
          ),
        )}

        <!-- SECTION 1: INTERACTIVE PLAYGROUND -->
        <section class="doc-section-block mn-stack mn-gap-4" id="playground-knobs">
          <div class="doc-showcase-head">
            <h2 class="doc-showcase-title mn-m-0">Playground</h2>
            <p class="doc-showcase-desc mn-m-0">${tr('Elige un componente y cambia sus opciones: el código se escribe solo.', 'Choose a component and change its options: the code writes itself.')}</p>
          </div>

          <style>
            .doc-pg-grid {
              display: grid;
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 0;
              align-items: stretch;
            }
            .doc-pg-knobs {
              padding: 20px 24px;
              border-inline-start: 1px solid var(--mn-color-outline-variant);
              min-inline-size: 0;
            }
            @media (max-width: 760px) {
              .doc-pg-grid {
                grid-template-columns: minmax(0, 1fr);
              }
              .doc-pg-knobs {
                padding: 16px;
                border-inline-start: 0;
                border-block-start: 1px solid var(--mn-color-outline-variant);
              }
            }
          </style>
          <article class="mn-card doc-demo-card">
            <div class="mn-row mn-gap-2" style="flex-wrap:wrap;padding:16px 20px;border-block-end:1px solid var(--mn-color-outline-variant)" id="pg-comp-bar" role="group" aria-label="${tr('Seleccionar componente', 'Select component')}">
              ${PLAYGROUND_SPECS.map(
                (spec, i) =>
                  `<button type="button" class="mn-chip" data-pg-comp="${spec.id}" aria-pressed="${i === 0}">${escapeHtml(spec.label)}</button>`,
              ).join('')}
            </div>

            <div class="doc-pg-grid">
              <div id="pg-stage" style="display:flex;align-items:center;justify-content:center;min-block-size:220px;padding:28px 20px;background:var(--doc-panel-bg);color:var(--mn-color-on-surface);min-inline-size:0"></div>

              <div class="mn-stack mn-gap-3 doc-pg-knobs">
                <div class="mn-grid" style="--mn-grid-min:130px;gap:10px">
                  <div class="mn-field" data-mn-variant="outlined">
                    <div class="mn-field-box">
                      <select id="pg-variant" class="mn-field-input" aria-label="${tr('Variante', 'Variant')}"></select>
                      <label class="mn-field-label" for="pg-variant">${tr('Variante', 'Variant')}</label>
                    </div>
                  </div>
                  <div class="mn-field" data-mn-variant="outlined">
                    <div class="mn-field-box">
                      <select id="pg-size" class="mn-field-input" aria-label="${tr('Tamaño', 'Size')}"></select>
                      <label class="mn-field-label" for="pg-size">${tr('Tamaño', 'Size')}</label>
                    </div>
                  </div>
                  <div class="mn-field" data-mn-variant="outlined">
                    <div class="mn-field-box">
                      <select id="pg-shape" class="mn-field-input" aria-label="${tr('Forma', 'Shape')}">
                        <option value="round">round</option>
                        <option value="square">square</option>
                      </select>
                      <label class="mn-field-label" for="pg-shape">${tr('Forma', 'Shape')}</label>
                    </div>
                  </div>
                  <div class="mn-field" data-mn-variant="outlined">
                    <div class="mn-field-box">
                      <select id="pg-density" class="mn-field-input" aria-label="${tr('Densidad', 'Density')}">
                        <option value="0">${tr('0 (normal)', '0 (regular)')}</option>
                        <option value="-1">${tr('-1 (media)', '-1 (medium)')}</option>
                        <option value="-2">${tr('-2 (compacta)', '-2 (compact)')}</option>
                        <option value="-3">${tr('-3 (densa)', '-3 (dense)')}</option>
                      </select>
                      <label class="mn-field-label" for="pg-density">${tr('Densidad', 'Density')}</label>
                    </div>
                  </div>
                </div>

                <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:4px 12px;justify-items:start">
                  <label class="mn-checkbox"><input id="pg-disabled" type="checkbox" /> Disabled</label>
                  <label class="mn-checkbox"><input id="pg-soft-disabled" type="checkbox" /> Soft-disabled</label>
                  <label class="mn-checkbox"><input id="pg-error" type="checkbox" /> Error</label>
                  <label class="mn-checkbox"><input id="pg-loading" type="checkbox" /> Loading</label>
                  <label class="mn-checkbox"><input id="pg-dark" type="checkbox"${isDark ? ' checked' : ''} /> ${tr('Modo oscuro', 'Dark mode')}</label>
                </div>
              </div>
            </div>

            <div class="doc-code-panel" style="border-radius:0;border-block-start:1px solid var(--mn-color-outline-variant)">
              <div class="doc-code-panel-head">
                <span class="mn-label-small mn-text-muted">HTML</span>
                <button type="button" id="pg-copy-btn" class="mn-button" data-mn-variant="text" data-mn-size="xs" aria-label="${tr('Copiar código generado', 'Copy generated code')}">
                  ${icon(ICONS.copy, 15)} ${tr('Copiar código', 'Copy code')}
                </button>
              </div>
              <pre class="doc-pre doc-pre-flush"><code id="pg-code"></code></pre>
            </div>
          </article>
        </section>

        <!-- SECTION 2: VISUAL STATES MATRIX -->
        <section class="doc-section-block mn-stack mn-gap-4" id="matriz-estados">
          <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap:wrap;align-items:flex-end">
            <div class="doc-showcase-head" style="margin-block-end:0">
              <h2 class="doc-showcase-title mn-m-0">${tr('Estados', 'States')}</h2>
              <p class="doc-showcase-desc mn-m-0">${tr('Seis componentes en sus ocho estados. Hover y Focus están fijos para poder compararlos.', 'Six components in their eight states. Hover and Focus are held still so you can compare them.')}</p>
            </div>
            <div class="mn-row mn-gap-2" style="flex-wrap:wrap">
              <button type="button" id="mx-focus-toggle" class="mn-chip" aria-pressed="false">${icon(ICONS.accessibility, 16)} ${tr('Foco reforzado', 'Strong focus')}</button>
              <button type="button" id="mx-scheme-toggle" class="mn-chip" aria-pressed="${isDark}">${icon(isDark ? ICONS.light : ICONS.dark, 16)} ${tr('Tema oscuro', 'Dark theme')}</button>
            </div>
          </div>

          <div id="mx-surface" data-mn-scheme="${isDark ? 'dark' : 'light'}" style="min-inline-size:0;color:var(--mn-color-on-surface)">
            <div class="mn-table-container doc-state-table">
              <table class="mn-table">
                <thead>
                  <tr>
                    <th>${tr('Estado', 'State')}</th>
                    <th>Button</th>
                    <th>Chip</th>
                    <th>Input</th>
                    <th>Switch</th>
                    <th>Checkbox</th>
                    <th>Card</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Default</strong></td>
                    <td><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s">${tr('Guardar', 'Save')}</button></td>
                    <td><button type="button" class="mn-chip">${tr('Mensual', 'Monthly')}</button></td>
                    <td><div class="mn-field" data-mn-variant="outlined" style="inline-size:104px;min-inline-size:0"><div class="mn-field-box"><input class="mn-field-input" value="${tr('Lisboa', 'Lisbon')}" aria-label="${tr('Input default', 'Default input')}" /></div></div></td>
                    <td><label class="mn-switch"><input type="checkbox" role="switch" aria-label="${tr('Switch default', 'Default switch')}" /></label></td>
                    <td><label class="mn-checkbox"><input type="checkbox" aria-label="${tr('Checkbox default', 'Default checkbox')}" /></label></td>
                    <td><div class="mn-card" data-mn-variant="outlined" style="padding:10px 14px;inline-size:76px;box-sizing:border-box"><span class="mn-label-medium">${tr('Playa', 'Beach')}</span></div></td>
                  </tr>
                  <tr>
                    <td><strong>Hover</strong></td>
                    <td><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" style="--_ripple-hover:var(--mn-state-hover);box-shadow:var(--mn-elevation-1)">${tr('Guardar', 'Save')}</button></td>
                    <td><button type="button" class="mn-chip" style="background:color-mix(in srgb, var(--mn-color-on-surface-variant) 8%, transparent)">${tr('Mensual', 'Monthly')}</button></td>
                    <td><div class="mn-field" data-mn-variant="outlined" style="inline-size:104px;min-inline-size:0;--_bg:color-mix(in srgb, var(--mn-color-on-surface) var(--mn-state-hover), transparent)"><div class="mn-field-box"><input class="mn-field-input" value="${tr('Lisboa', 'Lisbon')}" aria-label="${tr('Input hover', 'Hover input')}" /></div></div></td>
                    <td><label class="mn-switch"><input type="checkbox" role="switch" checked style="--_state:var(--mn-state-hover);--_handle:var(--mn-color-primary-container)" aria-label="${tr('Switch hover', 'Hover switch')}" /></label></td>
                    <td><label class="mn-checkbox"><input type="checkbox" style="--_state:var(--mn-state-hover);--_ink:var(--mn-color-on-surface)" aria-label="${tr('Checkbox hover', 'Hover checkbox')}" /></label></td>
                    <td><div class="mn-card" data-mn-variant="elevated" style="padding:10px 14px;inline-size:76px;box-sizing:border-box;box-shadow:var(--mn-elevation-2)"><span class="mn-label-medium">${tr('Playa', 'Beach')}</span></div></td>
                  </tr>
                  <tr>
                    <td><strong>Focus</strong></td>
                    <td><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" style="outline:var(--mn-focus-width, 3px) solid var(--mn-focus-color, var(--mn-color-secondary));outline-offset:2px">${tr('Guardar', 'Save')}</button></td>
                    <td><button type="button" class="mn-chip" style="outline:var(--mn-focus-width, 3px) solid var(--mn-focus-color, var(--mn-color-secondary));outline-offset:2px">${tr('Mensual', 'Monthly')}</button></td>
                    <td><div class="mn-field" data-mn-variant="outlined" style="inline-size:104px;min-inline-size:0;--_bd:transparent"><div class="mn-field-box" style="outline:var(--mn-focus-width, 3px) solid var(--mn-color-primary);outline-offset:calc(-1 * var(--mn-focus-width, 3px))"><input class="mn-field-input" value="${tr('Lisboa', 'Lisbon')}" aria-label="${tr('Input focus', 'Focus input')}" /></div></div></td>
                    <td><label class="mn-switch"><input type="checkbox" role="switch" checked style="outline:var(--mn-focus-width, 3px) solid var(--mn-focus-color, var(--mn-color-secondary));outline-offset:2px" aria-label="${tr('Switch focus', 'Focus switch')}" /></label></td>
                    <td><label class="mn-checkbox" style="position:relative"><input type="checkbox" checked aria-label="${tr('Checkbox focus', 'Focus checkbox')}" /><span aria-hidden="true" style="position:absolute;inset:-8px;border-radius:50%;outline:var(--mn-focus-width, 3px) solid var(--mn-focus-color, var(--mn-color-secondary));outline-offset:2px"></span></label></td>
                    <td><div class="mn-card" data-mn-variant="outlined" style="padding:10px 14px;inline-size:76px;box-sizing:border-box;outline:var(--mn-focus-width, 3px) solid var(--mn-focus-color, var(--mn-color-secondary));outline-offset:2px"><span class="mn-label-medium">${tr('Playa', 'Beach')}</span></div></td>
                  </tr>
                  <tr>
                    <td><strong>Selected</strong></td>
                    <td><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="true">${tr('Guardado', 'Saved')}</button></td>
                    <td><button type="button" class="mn-chip" aria-pressed="true">${icon(ICONS.check, 16)} ${tr('Mensual', 'Monthly')}</button></td>
                    <td><div class="mn-field" data-mn-variant="filled" style="inline-size:104px;min-inline-size:0"><div class="mn-field-box"><input class="mn-field-input" value="${tr('Lisboa', 'Lisbon')}" aria-label="${tr('Input filled', 'Filled input')}" /></div></div></td>
                    <td><label class="mn-switch"><input type="checkbox" role="switch" checked aria-label="${tr('Switch selected', 'Selected switch')}" /></label></td>
                    <td><label class="mn-checkbox"><input type="checkbox" checked aria-label="${tr('Checkbox checked', 'Checked checkbox')}" /></label></td>
                    <td><div class="mn-card" data-mn-variant="filled" style="padding:10px 14px;inline-size:76px;box-sizing:border-box;background:var(--mn-color-secondary-container);color:var(--mn-color-on-secondary-container)"><span class="mn-label-medium">${tr('Playa', 'Beach')}</span></div></td>
                  </tr>
                  <tr>
                    <td><strong>Loading</strong></td>
                    <td><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" aria-busy="true">${tr('Guardando', 'Saving')}</button></td>
                    <td><button type="button" class="mn-chip" aria-busy="true"><mn-loading-indicator size="16px"></mn-loading-indicator> ${tr('Mensual', 'Monthly')}</button></td>
                    <td><div class="mn-field" data-mn-variant="outlined" style="inline-size:132px;min-inline-size:0"><div class="mn-field-box"><input class="mn-field-input" value="${tr('Lisboa', 'Lisbon')}" aria-label="${tr('Input loading', 'Loading input')}" /><mn-loading-indicator size="18px" style="margin-inline-end:8px"></mn-loading-indicator></div></div></td>
                    <td><mn-loading-indicator size="22px"></mn-loading-indicator></td>
                    <td><mn-loading-indicator size="20px"></mn-loading-indicator></td>
                    <td><div class="mn-card" data-mn-variant="filled" style="padding:10px 14px;inline-size:76px;box-sizing:border-box;align-items:center"><mn-loading-indicator size="20px"></mn-loading-indicator></div></td>
                  </tr>
                  <tr>
                    <td><strong>Error</strong></td>
                    <td><button type="button" class="mn-button" data-mn-variant="error" data-mn-size="s">${tr('Borrar', 'Delete')}</button></td>
                    <td><button type="button" class="mn-chip" style="outline-color:var(--mn-color-error);color:var(--mn-color-error)">${tr('Mensual', 'Monthly')}</button></td>
                    <td><div class="mn-field" data-mn-variant="outlined" data-mn-error style="inline-size:104px;min-inline-size:0"><div class="mn-field-box"><input class="mn-field-input" value="Lisbo" aria-label="${tr('Input error', 'Error input')}" aria-invalid="true" /></div></div></td>
                    <td><label class="mn-switch" data-mn-error><input type="checkbox" role="switch" aria-invalid="true" aria-label="${tr('Switch error', 'Error switch')}" /></label></td>
                    <td><label class="mn-checkbox" data-mn-error><input type="checkbox" checked aria-invalid="true" aria-label="${tr('Checkbox error', 'Error checkbox')}" /></label></td>
                    <td><div class="mn-card" data-mn-variant="outlined" style="padding:10px 14px;inline-size:76px;box-sizing:border-box;border-color:var(--mn-color-error);color:var(--mn-color-error)"><span class="mn-label-medium">${tr('Playa', 'Beach')}</span></div></td>
                  </tr>
                  <tr>
                    <td><strong>Disabled</strong></td>
                    <td><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" disabled>${tr('Guardar', 'Save')}</button></td>
                    <td><button type="button" class="mn-chip" disabled>${tr('Mensual', 'Monthly')}</button></td>
                    <td><div class="mn-field" data-mn-variant="outlined" style="inline-size:104px;min-inline-size:0"><div class="mn-field-box"><input class="mn-field-input" value="${tr('Lisboa', 'Lisbon')}" disabled aria-label="${tr('Input disabled', 'Disabled input')}" /></div></div></td>
                    <td><label class="mn-switch"><input type="checkbox" role="switch" disabled aria-label="${tr('Switch disabled', 'Disabled switch')}" /></label></td>
                    <td><label class="mn-checkbox"><input type="checkbox" disabled aria-label="${tr('Checkbox disabled', 'Disabled checkbox')}" /></label></td>
                    <td><div class="mn-card" data-mn-variant="outlined" style="padding:10px 14px;inline-size:76px;box-sizing:border-box;opacity:0.38"><span class="mn-label-medium">${tr('Playa', 'Beach')}</span></div></td>
                  </tr>
                  <tr>
                    <td><strong>Soft-disabled</strong></td>
                    <td><button type="button" class="mn-button" data-mn-variant="filled" data-mn-size="s" aria-disabled="true">${tr('Guardar', 'Save')}</button></td>
                    <td><button type="button" class="mn-chip" aria-disabled="true">${tr('Mensual', 'Monthly')}</button></td>
                    <td><div class="mn-field" data-mn-variant="outlined" style="inline-size:104px;min-inline-size:0;opacity:0.5"><div class="mn-field-box"><input class="mn-field-input" value="${tr('Lisboa', 'Lisbon')}" readonly aria-disabled="true" aria-label="${tr('Input soft-disabled', 'Soft-disabled input')}" /></div></div></td>
                    <td><label class="mn-switch" aria-disabled="true"><input type="checkbox" role="switch" checked aria-disabled="true" aria-label="${tr('Switch soft-disabled', 'Soft-disabled switch')}" /></label></td>
                    <td><label class="mn-checkbox" aria-disabled="true"><input type="checkbox" checked aria-disabled="true" aria-label="${tr('Checkbox soft-disabled', 'Soft-disabled checkbox')}" /></label></td>
                    <td><div class="mn-card" data-mn-variant="outlined" aria-disabled="true" style="padding:10px 14px;inline-size:76px;box-sizing:border-box"><span class="mn-label-medium">${tr('Playa', 'Beach')}</span></div></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <h3 class="mn-title-medium mn-emphasized mn-m-0">${tr('Dos formas de desactivar', 'Two ways to disable')}</h3>
          ${dataTable(
            ['', 'disabled', 'aria-disabled="true"'],
            [
              [tr('¿Se llega con Tab?', 'Can you reach it with Tab?'), tr('No, se salta', 'No, it is skipped'), tr('Sí, y se anuncia como desactivado', 'Yes, and it is announced as disabled')],
              [tr('¿Cuándo usarlo?', 'When to use it?'), tr('Cuando no hay nada que explicar', 'When there is nothing to explain'), tr('Cuando un tooltip cuenta el motivo', 'When a tooltip gives the reason')],
              [tr('¿Y en un formulario?', 'And in a form?'), tr('Su valor no se envía', 'Its value is not sent'), tr('Bloquea tú la acción en el código', 'Block the action yourself in code')],
            ],
          )}
        </section>
      `;
    },
    mount: (container, ctx) => {
      const en = isEnglish(ctx);
      const tr = (es: string, enStr: string) => (en ? enStr : es);
      const compBar = container.querySelector<HTMLElement>('#pg-comp-bar');
      const stageEl = container.querySelector<HTMLElement>('#pg-stage');
      const variantSel = container.querySelector<HTMLSelectElement>('#pg-variant');
      const sizeSel = container.querySelector<HTMLSelectElement>('#pg-size');
      const shapeSel = container.querySelector<HTMLSelectElement>('#pg-shape');
      const densitySel = container.querySelector<HTMLSelectElement>('#pg-density');
      const disabledChk = container.querySelector<HTMLInputElement>('#pg-disabled');
      const softChk = container.querySelector<HTMLInputElement>('#pg-soft-disabled');
      const errorChk = container.querySelector<HTMLInputElement>('#pg-error');
      const loadingChk = container.querySelector<HTMLInputElement>('#pg-loading');
      const darkChk = container.querySelector<HTMLInputElement>('#pg-dark');
      const codeEl = container.querySelector<HTMLElement>('#pg-code');
      const copyBtn = container.querySelector<HTMLButtonElement>('#pg-copy-btn');

      const mxSurface = container.querySelector<HTMLElement>('#mx-surface');
      const mxFocusBtn = container.querySelector<HTMLButtonElement>('#mx-focus-toggle');
      const mxSchemeBtn = container.querySelector<HTMLButtonElement>('#mx-scheme-toggle');

      let activeComp: PlaygroundComponentId = 'button';
      let stageDispose: (() => void) | null = null;
      let rawGeneratedCode = '';

      const populateSelects = () => {
        const spec = PLAYGROUND_SPECS.find((s) => s.id === activeComp)!;
        if (variantSel) {
          variantSel.innerHTML = spec.variants.map((v) => `<option value="${v}">${v}</option>`).join('');
          variantSel.disabled = spec.variants.length <= 1;
        }
        if (sizeSel) {
          sizeSel.innerHTML = spec.sizes.map((s) => `<option value="${s}">${s}</option>`).join('');
          if (spec.sizes.includes('m')) sizeSel.value = 'm';
          sizeSel.disabled = spec.sizes.length <= 1;
        }
        if (shapeSel) shapeSel.disabled = !spec.supportsShape;
        if (errorChk) {
          errorChk.disabled = !spec.supportsError;
          if (!spec.supportsError) errorChk.checked = false;
        }
        if (loadingChk) {
          loadingChk.disabled = !spec.supportsLoading;
          if (!spec.supportsLoading) loadingChk.checked = false;
        }
      };

      const renderPlayground = () => {
        if (!stageEl || !codeEl) return;
        stageDispose?.();
        stageDispose = null;

        const variant = variantSel?.value ?? 'filled';
        const size = sizeSel?.value ?? 'm';
        const shape = shapeSel?.value ?? 'round';
        const density = densitySel?.value ?? '0';
        const disabled = Boolean(disabledChk?.checked);
        const soft = Boolean(softChk?.checked);
        const error = Boolean(errorChk?.checked);
        const loading = Boolean(loadingChk?.checked);
        const isDark = Boolean(darkChk?.checked);

        if (density === '0') stageEl.removeAttribute('data-mn-density');
        else stageEl.setAttribute('data-mn-density', density);

        stageEl.setAttribute('data-mn-scheme', isDark ? 'dark' : 'light');
        stageEl.style.background = 'var(--mn-color-surface-container-low)';

        const attrList = [
          disabled ? 'disabled' : '',
          soft ? 'aria-disabled="true"' : '',
          loading ? 'aria-busy="true"' : '',
        ].filter(Boolean);
        const extraAttrs = attrList.length ? ` ${attrList.join(' ')}` : '';
        const densityNote = density !== '0'
          ? `<!-- ${tr(`Contenedor con data-mn-density="${density}"`, `Container with data-mn-density="${density}"`)} -->\n`
          : '';

        let previewHtml = '';
        let snippet = '';

        if (activeComp === 'button') {
          const vAttr = ` data-mn-variant="${variant}"`;
          const sAttr = ` data-mn-size="${size}"`;
          const shAttr = shape === 'square' ? ` data-mn-shape="square"` : '';
          const lbl = loading ? tr('Reservando', 'Booking') : tr('Reservar', 'Book');
          previewHtml = `<button type="button" class="mn-button"${vAttr}${sAttr}${shAttr}${extraAttrs}>${lbl}</button>`;
          snippet = `${densityNote}<button type="button" class="mn-button"${vAttr}${sAttr}${shAttr}${extraAttrs}>\n  ${lbl}\n</button>`;
        } else if (activeComp === 'icon-button') {
          const vAttr = ` data-mn-variant="${variant}"`;
          const sAttr = ` data-mn-size="${size}"`;
          const shAttr = shape === 'square' ? ` data-mn-shape="square"` : '';
          const lbl = tr('Favorito', 'Favorite');
          previewHtml = `<button type="button" class="mn-button mn-icon-button"${vAttr}${sAttr}${shAttr}${extraAttrs} aria-label="${lbl}">${icon(ICONS.favorite, 20)}</button>`;
          snippet = `${densityNote}<button type="button" class="mn-button mn-icon-button"${vAttr}${sAttr}${shAttr}${extraAttrs} aria-label="${lbl}">\n  <!-- ${tr('icono SVG', 'SVG icon')} -->\n</button>`;
        } else if (activeComp === 'chip') {
          const vAttr = variant === 'elevated' ? ' data-mn-elevated' : variant !== 'outlined' ? ` data-mn-variant="${variant}"` : '';
          const lbl = tr('Vegetariano', 'Vegetarian');
          previewHtml = `<button type="button" class="mn-chip"${vAttr}${extraAttrs}>${icon(ICONS.sparkles, 16)} ${lbl}</button>`;
          snippet = `${densityNote}<button type="button" class="mn-chip"${vAttr}${extraAttrs}>${lbl}</button>`;
        } else if (activeComp === 'card') {
          const vAttr = ` data-mn-variant="${variant}"`;
          const heading = tr('Playa al atardecer', 'Beach at sunset');
          const copy = tr('A veinte minutos en bici del centro.', 'Twenty minutes by bike from the center.');
          previewHtml = `<article class="mn-card"${vAttr}${soft || disabled ? ' aria-disabled="true"' : ''} style="inline-size:100%;max-inline-size:300px;gap:10px"><div style="border-radius:12px;overflow:hidden;aspect-ratio:16/9;background:var(--mn-color-surface-container-highest)">${mediaImg('coastalSunset', '', { style: COVER_IMG_STYLE })}</div><strong class="mn-title-medium mn-emphasized">${escapeHtml(heading)}</strong><p class="mn-body-small mn-m-0 mn-text-muted">${escapeHtml(copy)}</p></article>`;
          snippet = `${densityNote}<article class="mn-card"${vAttr}${soft || disabled ? ' aria-disabled="true"' : ''}>\n  <img class="mn-media mn-round-md" data-mn-aspect="16:9" src="./media/coastal-sunset.webp" alt="" />\n  <strong class="mn-title-medium">${heading}</strong>\n  <p class="mn-body-small">${tr('Contenido de ejemplo.', 'Sample content.')}</p>\n</article>`;
        } else if (activeComp === 'field') {
          const vAttr = ` data-mn-variant="${variant}"`;
          const eAttr = error ? ' data-mn-error' : '';
          const disAttr = disabled ? ' disabled' : soft ? ' readonly aria-disabled="true"' : '';
          const fLbl = tr('Ciudad', 'City');
          const fVal = tr('Lisboa', 'Lisbon');
          const helper = error
            ? tr('No encontramos esa ciudad', 'We cannot find that city')
            : tr('Adónde quieres ir', 'Where you want to go');
          previewHtml = `<div class="mn-field"${vAttr}${eAttr} style="inline-size:100%;max-inline-size:300px"><div class="mn-field-box"><input id="pg-f-in" class="mn-field-input" value="${fVal}" placeholder=" "${disAttr}${error ? ' aria-invalid="true"' : ''} /><label class="mn-field-label" for="pg-f-in">${fLbl}</label></div><div class="mn-field-supporting">${helper}</div></div>`;
          snippet = `${densityNote}<div class="mn-field"${vAttr}${eAttr}>\n  <div class="mn-field-box">\n    <input id="project" class="mn-field-input" placeholder=" "${disAttr}${error ? ' aria-invalid="true"' : ''} />\n    <label class="mn-field-label" for="project">${fLbl}</label>\n  </div>\n  <div class="mn-field-supporting">${helper}</div>\n</div>`;
        } else if (activeComp === 'switch') {
          const disAttr = disabled ? ' disabled' : '';
          const softAttr = soft ? ' aria-disabled="true"' : '';
          const eAttr = error ? ' data-mn-error' : '';
          const lbl = tr('Notificaciones', 'Notifications');
          previewHtml = `<mn-switch checked${disAttr}${softAttr}${eAttr}>${lbl}</mn-switch>`;
          snippet = `${densityNote}<mn-switch checked${disAttr}${softAttr}${eAttr}>${lbl}</mn-switch>`;
        } else if (activeComp === 'badge') {
          const vAttr = variant === 'outlined' ? ' data-mn-variant="outlined"' : '';
          const sAttr = size !== 'default' ? ` data-mn-size="${size}"` : '';
          const content = size === 'small' ? '' : '12';
          const lbl = tr('Notificaciones', 'Notifications');
          previewHtml = `<span class="mn-badge-anchor"><span class="mn-button mn-icon-button" data-mn-variant="tonal" data-mn-size="m" aria-hidden="true">${icon(ICONS.notifications, 22)}</span><span class="mn-badge"${vAttr}${sAttr} data-mn-position="top-end"${size === 'small' ? ' data-mn-dot' : ''}>${content}</span></span>`;
          snippet = `<span class="mn-badge-anchor">\n  <button class="mn-button mn-icon-button" aria-label="${lbl}"></button>\n  <span class="mn-badge"${vAttr}${sAttr} data-mn-position="top-end"${size === 'small' ? ' data-mn-dot' : ''}>${content}</span>\n</span>`;
        } else if (activeComp === 'slider') {
          const cAttr = variant !== 'primary' ? ` color="${variant}"` : '';
          const disAttr = disabled ? ' disabled' : '';
          const softAttr = soft ? ' aria-disabled="true"' : '';
          const lbl = tr('Volumen', 'Volume');
          previewHtml = `<div style="inline-size:100%;max-inline-size:320px"><mn-slider value="62" min="0" max="100" size="${size}"${cAttr}${disAttr}${softAttr} label="${lbl}"></mn-slider></div>`;
          snippet = `${densityNote}<mn-slider value="62" min="0" max="100" size="${size}"${cAttr}${disAttr}${softAttr} label="${lbl}"></mn-slider>`;
        } else if (activeComp === 'progress') {
          const thick = size === 'thick';
          const round = variant.startsWith('circular');
          const attrs = [
            round ? 'variant="circular"' : '',
            variant.endsWith('wavy') ? 'wavy' : '',
            loading ? 'indeterminate' : 'value="62"',
            thick ? 'thick' : '',
            thick && !loading ? 'show-value' : '',
            `aria-label="${tr('Progreso', 'Progress')}"`,
          ];
          snippet = `<mn-progress ${attrs.filter(Boolean).join(' ')}></mn-progress>`;
          previewHtml = round ? snippet : `<div style="inline-size:100%;max-inline-size:320px">${snippet}</div>`;
        } else if (activeComp === 'tabs') {
          const vAttr = variant !== 'primary' ? ` data-mn-variant="${variant}"` : '';
          const t1 = tr('Fotos', 'Photos');
          const t2 = tr('Álbumes', 'Albums');
          const t3 = tr('Favoritos', 'Favorites');
          const disAttr = soft || disabled ? ' aria-disabled="true"' : '';
          const withIcons = variant === 'primary';
          previewHtml = `<div class="mn-tabs"${vAttr} data-mn-manual style="inline-size:min(380px,100%)"><button type="button" class="mn-tab" aria-selected="true">${withIcons ? icon(ICONS.image, 20) : ''}<span>${t1}</span></button><button type="button" class="mn-tab" aria-selected="false"${disAttr}>${withIcons ? icon(ICONS.folder, 20) : ''}<span>${t2}</span></button><button type="button" class="mn-tab" aria-selected="false"${disAttr}>${withIcons ? icon(ICONS.favorite, 20) : ''}<span>${t3}</span></button></div>`;
          snippet = `${densityNote}<div class="mn-tabs"${vAttr}>\n  <button type="button" class="mn-tab" aria-selected="true">${t1}</button>\n  <button type="button" class="mn-tab" aria-selected="false"${disAttr}>${t2}</button>\n  <button type="button" class="mn-tab" aria-selected="false"${disAttr}>${t3}</button>\n</div>`;
        } else {
          const notes: Record<string, readonly [string, string]> = {
            success: [tr('Reserva confirmada', 'Booking confirmed'), tr('Te esperamos el sábado a las 10:00.', 'See you on Saturday at 10 AM.')],
            warning: [tr('Quedan dos plazas', 'Two places left'), tr('Reserva hoy si no quieres quedarte fuera.', 'Book today so you do not miss out.')],
            error: [tr('No se pudo cobrar', 'Payment failed'), tr('Revisa la tarjeta y vuelve a intentarlo.', 'Check your card and try again.')],
          };
          const [heading, msg] = notes[variant] ?? [tr('El taller cambia de hora', 'The workshop has a new time'), tr('El sábado empieza a las 10:00, no a las 9:00.', 'On Saturday it starts at 10 AM, not 9.')];
          const disAttr = soft || disabled ? ' aria-disabled="true"' : '';
          previewHtml = `<div class="mn-callout" data-mn-variant="${variant}"${disAttr} style="inline-size:100%;max-inline-size:360px"><strong class="mn-label-large mn-emphasized">${escapeHtml(heading)}</strong><span class="mn-body-small">${escapeHtml(msg)}</span></div>`;
          snippet = `${densityNote}<div class="mn-callout" data-mn-variant="${variant}"${disAttr}>\n  <strong class="mn-label-large">${heading}</strong>\n  <span class="mn-body-small">${msg}</span>\n</div>`;
        }

        stageEl.innerHTML = previewHtml;
        rawGeneratedCode = snippet;
        codeEl.dataset.docCode = encodeURIComponent(snippet.trim());
        codeEl.textContent = formatCodeForPrefix(snippet, ctx.getCodePrefix());
        stageDispose = enhanceAll(stageEl);
      };

      const onCompClick = (e: MouseEvent) => {
        const btn = (e.target as Element | null)?.closest?.<HTMLButtonElement>('[data-pg-comp]');
        if (!btn?.dataset.pgComp) return;
        activeComp = btn.dataset.pgComp as PlaygroundComponentId;
        compBar?.querySelectorAll<HTMLButtonElement>('[data-pg-comp]').forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.pgComp === activeComp));
        });
        populateSelects();
        renderPlayground();
      };

      const onCopy = async () => {
        const formatted = formatCodeForPrefix(rawGeneratedCode, ctx.getCodePrefix());
        try {
          await navigator.clipboard.writeText(formatted);
          showSnackbar(tr('Código del playground copiado', 'Playground snippet copied'), { durationMs: 1800, immediate: true });
        } catch {
          showSnackbar(tr('No se pudo copiar al portapapeles', 'Could not copy to clipboard'), { durationMs: 2000, immediate: true });
        }
      };

      const onMxFocus = () => {
        if (!mxSurface || !mxFocusBtn) return;
        const next = mxFocusBtn.getAttribute('aria-pressed') !== 'true';
        mxFocusBtn.setAttribute('aria-pressed', String(next));
        mxSurface.toggleAttribute('data-mn-strong-focus', next);
      };

      const onMxScheme = () => {
        if (!mxSurface || !mxSchemeBtn) return;
        const next = mxSchemeBtn.getAttribute('aria-pressed') !== 'true';
        mxSchemeBtn.setAttribute('aria-pressed', String(next));
        mxSchemeBtn.innerHTML = `${icon(next ? ICONS.light : ICONS.dark, 16)} ${tr('Tema oscuro', 'Dark theme')}`;
        mxSurface.setAttribute('data-mn-scheme', next ? 'dark' : 'light');
      };

      const knobEls = [variantSel, sizeSel, shapeSel, densitySel, disabledChk, softChk, errorChk, loadingChk, darkChk];
      for (const el of knobEls) el?.addEventListener('change', renderPlayground);
      compBar?.addEventListener('click', onCompClick);
      copyBtn?.addEventListener('click', onCopy);
      mxFocusBtn?.addEventListener('click', onMxFocus);
      mxSchemeBtn?.addEventListener('click', onMxScheme);

      populateSelects();
      renderPlayground();

      return () => {
        stageDispose?.();
        for (const el of knobEls) el?.removeEventListener('change', renderPlayground);
        compBar?.removeEventListener('click', onCompClick);
        copyBtn?.removeEventListener('click', onCopy);
        mxFocusBtn?.removeEventListener('click', onMxFocus);
        mxSchemeBtn?.removeEventListener('click', onMxScheme);
      };
    },
  },
];
