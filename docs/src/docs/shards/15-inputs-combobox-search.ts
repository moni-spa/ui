/** Text fields, combobox and search. */

import {
  enhanceChipSet,
  enhanceCombobox,
  enhanceField,
  enhanceForm,
  enhanceMaskedField,
  enhanceNumberField,
  enhanceSearchView,
  type SearchViewDetail,
  showSnackbar,
} from '../../../../packages/core/src/index.ts';
import { icon, ICONS } from '../../icons.ts';
import { mediaImg, type MediaKey } from '../media.ts';
import { appCard, appScreen, filling, heroPhone, marked, markedRow, marker, mediaRow, optionGroup, svgCallout } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

function escapeText(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case '&': return '&amp;';
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '"': return '&quot;';
      default: return '&#39;';
    }
  });
}

/* A pottery shop: every field belongs to buying a piece */

interface FieldSetup {
  id?: string;
  value?: string;
  /** Attributes of the input. */
  input?: string;
  /** Replaces the input: a select, a textarea. */
  control?: string;
  filled?: boolean;
  /** Icon before the text. */
  lead?: string;
  prefix?: string;
  suffix?: string;
  /** Markup after the text: a button, an icon. */
  end?: string;
  help?: string;
  /** Message shown when the value is not valid. */
  error?: string;
  /** Starts showing its error. */
  wrong?: boolean;
  /** Letters allowed, shown as a counter. */
  max?: number;
  attrs?: string;
}

const ERROR_GLYPH = `<span aria-hidden="true" style="display: inline-flex; color: var(--mn-color-error); flex-shrink: 0">${icon(ICONS.errorOutline, 24)}</span>`;

const textField = (label: string, o: FieldSetup = {}): string => {
  const own = o.id ? `id="${o.id}"` : `aria-label="${label}"`;
  const control =
    o.control?.replace('data-own', own) ??
    `<input ${own} class="mn-field-input" value="${o.value ?? ''}" placeholder=" "${o.max ? ` maxlength="${o.max}"` : ''}${o.wrong ? ' aria-invalid="true"' : ''}${o.input ? ` ${o.input}` : ''} />`;
  const below = [
    o.help ? `<span data-mn-helper-msg>${o.help}</span>` : '',
    o.error ? `<span data-mn-error-msg${o.wrong ? '' : ' role="alert"'}>${o.error}</span>` : '',
    o.max ? `<span data-mn-counter>${(o.value ?? '').length} / ${o.max}</span>` : '',
  ].join('');
  return `<div class="mn-field"${o.filled ? ' data-mn-variant="filled"' : ''}${o.wrong ? ' data-mn-error' : ''}${o.attrs ? ` ${o.attrs}` : ''} style="inline-size: 100%"><div class="mn-field-box">${o.lead ? icon(o.lead, 24) : ''}${o.prefix ? `<span class="mn-field-prefix">${o.prefix}</span>` : ''}${control}<label class="mn-field-label"${o.id ? ` for="${o.id}"` : ''}>${label}</label>${o.suffix ? `<span class="mn-field-suffix">${o.suffix}</span>` : ''}${o.end ?? ''}</div>${below ? `<div class="mn-field-supporting"${o.help || o.max ? ' style="min-block-size: 20px"' : ''}>${below}</div>` : ''}</div>`;
};

const fieldButton = (label: string, path: string, attrs = ''): string =>
  `<button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-size="s" aria-label="${label}"${attrs ? ` ${attrs}` : ''}>${icon(path, 24)}</button>`;

const plainButton = (label: string, variant: 'filled' | 'tonal' | 'text' | 'outlined', attrs = 'type="button"'): string =>
  `<button ${attrs} class="mn-button" data-mn-variant="${variant}" data-mn-size="s">${label}</button>`;

/** Fields side by side, each one over its name. */
const numbered = (items: readonly string[], cols = 3, min = 206): string => markedRow(items.map((item, i) => filling(i + 1, item, min)), '24px', 'start', { cols });

const cardHead = (title: string, meta = ''): string =>
  `<span class="mn-stack" style="gap: 2px; padding-block-end: 4px"><span class="mn-title-large">${title}</span>${meta ? `<span class="mn-body-medium mn-text-muted">${meta}</span>` : ''}</span>`;

const cardFoot = (...buttons: readonly string[]): string => `<div class="mn-row" style="gap: 8px; justify-content: flex-end; flex-wrap: nowrap">${buttons.join('')}</div>`;

/** Form of the guides (still picture). */
const formScene = (title: string, fields: readonly string[]): string =>
  `<div aria-hidden="true" inert style="inline-size: 100%; display: grid; justify-items: center">${appCard(`${cardHead(title)}${fields.join('')}<span style="flex: 1 1 auto"></span>${cardFoot(plainButton('Continuar', 'filled'))}`, { width: 328, height: 292, padding: '20px 22px', gap: 14 })}</div>`;

const SLOTS = `<option value="">Elige una</option><option value="am">Por la mañana</option><option value="pm">Por la tarde</option><option value="shop">La recojo yo</option>`;

/* A table for dinner: every list belongs to the booking */

interface ComboSetup extends FieldSetup {
  /** Several answers at once. */
  many?: boolean;
  clear?: boolean;
  /** Text of the list when nothing matches. */
  empty?: string;
  combo?: string;
}

/** Combobox with its list; the mount turns it on. */
const combo = (label: string, options: readonly string[], chosen: readonly string[], o: ComboSetup = {}): string =>
  `<div class="mn-combobox" data-mn-manual data-cx${o.many ? ' data-mn-multiple data-mn-mobile-sheet' : ''}${o.combo ? ` ${o.combo}` : ''} style="inline-size: 100%; min-inline-size: 0">${textField(label, {
    filled: true,
    ...o,
    value: chosen.join(', '),
    end: o.end ?? (o.clear === false ? '' : fieldButton('Borrar', ICONS.cancelOutline, 'data-mn-clear')),
  })}<div class="mn-listbox" popover="manual">${options.map((option) => `<div class="mn-option" aria-selected="${chosen.includes(option)}">${option}</div>`).join('')}<div data-mn-empty role="status" hidden>${o.empty ?? 'Nada coincide'}</div></div></div>`;

const ZONES = ['Terraza', 'Salón', 'Barra', 'Patio interior', 'Reservado'] as const;
const CITIES = ['Alicante', 'Barcelona', 'Bilbao', 'Cádiz', 'Córdoba', 'Granada', 'Madrid', 'Málaga', 'Palma', 'Salamanca', 'Sevilla', 'Valencia'] as const;

/** Letters that match what is typed. */
const hit = (text: string): string => `<mark style="background: var(--mn-color-primary-container); color: var(--mn-color-on-primary-container)">${text}</mark>`;

/** Open list under its field (still picture). */
const openList = (rows: readonly string[], active = -1): string =>
  `<div class="mn-listbox" data-mn-open style="position: static; min-inline-size: 0; inline-size: 100%; max-block-size: none; margin: 0; opacity: 1; scale: 1">${rows.map((row, i) => `<div class="mn-option"${i === active ? ' data-mn-active' : ''}><span>${row}</span></div>`).join('')}</div>`;

/** Booking screen of the guides (still picture). */
const bookingScene = (body: string): string =>
  `<div aria-hidden="true" inert style="inline-size: 100%; display: grid; justify-items: center">${appCard(`${cardHead('Reservar mesa')}<div class="mn-stack" style="gap: 6px">${body}</div>`, { width: 328, height: 292, padding: '20px 22px', gap: 10 })}</div>`;

const goneChip = (label: string): string =>
  `<span class="mn-chip" data-mn-variant="tonal"><span>${label}</span><span class="mn-chip-remove" style="display: inline-grid; place-items: center">${icon(ICONS.close, 14)}</span></span>`;

/* An inbox: every search on the page goes through the same messages */

interface Mail {
  from: string;
  subject: string;
  text: string;
  when: string;
  photo?: MediaKey;
  /** Colour behind the initials. */
  tone?: 'primary' | 'tertiary';
  /** `file` and `new` answer to the filters. */
  tags?: string;
}

const MAILS: readonly Mail[] = [
  { from: 'Marta Gómez', subject: 'Billetes a Lisboa', text: 'Salimos el viernes a las 8:15. Te adjunto los dos billetes.', when: '10:12', photo: 'portraitStudio1', tags: 'file new' },
  { from: 'Luis Castro', subject: 'Cena del sábado', text: 'Yo llevo el postre. ¿Quedamos a las nueve?', when: '9:32', tone: 'tertiary', tags: 'new' },
  { from: 'Hotel Alfama', subject: 'Tu habitación en Lisboa', text: 'Te esperamos el viernes a partir de las 14:00.', when: 'Ayer', tags: 'file' },
  { from: 'Ana Ruiz', subject: 'Fotos de la sierra', text: 'Han salido preciosas. Te paso las doce mejores.', when: 'Ayer', tone: 'tertiary', tags: 'file new' },
  { from: 'Librería Sol', subject: 'Tu pedido está en camino', text: 'Llega mañana, entre las 10:00 y las 12:00.', when: 'Lun', tone: 'primary' },
  { from: 'Taller Norte', subject: 'Factura de la bici', text: 'Ya está lista. Puedes recogerla cuando quieras.', when: 'Dom', tags: 'file' },
];

const mailFace = (mail: Mail, eager = false): string => {
  const frame = 'inline-size: 40px; block-size: 40px; border-radius: 50%; overflow: hidden; flex-shrink: 0';
  if (mail.photo) return `<span style="${frame}" aria-hidden="true">${mediaImg(mail.photo, '', { eager, style: 'inline-size: 100%; block-size: 100%; object-fit: cover; display: block' })}</span>`;
  const tone = mail.tone ?? 'secondary';
  const initials = mail.from.split(' ').map((word) => word[0]).join('');
  return `<span class="mn-title-small" style="${frame}; display: grid; place-items: center; background: var(--mn-color-${tone}-container); color: var(--mn-color-on-${tone}-container)" aria-hidden="true">${initials}</span>`;
};

const mailLines = (from: string, subject: string): string =>
  `<span class="mn-list-item-body"><span class="mn-list-item-headline mn-truncate">${from}</span><span class="mn-list-item-supporting mn-truncate">${subject}</span></span>`;

/** Message of a list that can be searched and opened. */
const mailRow = (mail: Mail, i: number, eager = false): string =>
  `<button type="button" class="mn-list-item" data-mn-value="${i}" data-sr-tags="${mail.tags ?? ''}" style="padding-inline: 12px">${mailFace(mail, eager)}${mailLines(mail.from, mail.subject)}<span class="mn-list-item-trailing">${mail.when}</span></button>`;

/** The same message in a still picture; the letters that match can be marked. */
const stillMail = (i: number, subject = MAILS[i]!.subject): string =>
  `<div class="mn-list-item" style="padding-inline: 12px">${mailFace(MAILS[i]!)}${mailLines(MAILS[i]!.from, subject)}<span class="mn-list-item-trailing">${MAILS[i]!.when}</span></div>`;

/** What the list says when nothing matches. */
const NOTHING = `<div data-mn-empty hidden><div class="mn-stack" style="align-items: center; text-align: center; gap: 12px; padding: 40px 16px"><span class="mn-stack" style="gap: 2px; min-inline-size: 0"><span class="mn-title-medium">Ningún correo</span><span class="mn-body-medium mn-text-muted">Prueba con otra palabra</span></span>${plainButton('Borrar búsqueda', 'tonal', 'type="button" data-mn-clear')}</div></div>`;

const mailRows = (mails: readonly Mail[] = MAILS, eager = false): string => `${mails.map((mail, i) => mailRow(mail, i, eager)).join('')}${NOTHING}`;

/** Search bar people can type in. */
const searchBar = (o: { lead?: string; end?: string; label?: string; attrs?: string; value?: string; style?: string } = {}): string =>
  `<label class="mn-search-bar" style="${o.style ?? 'inline-size: 100%'}">${o.lead ?? icon(ICONS.search, 24)}<input type="search" placeholder="${o.label ?? 'Buscar en el correo'}" aria-label="${o.label ?? 'Buscar en el correo'}" autocomplete="off"${o.value ? ` value="${o.value}"` : ''}${o.attrs ? ` ${o.attrs}` : ''} />${fieldButton('Borrar búsqueda', ICONS.close, 'data-mn-clear hidden')}${o.end ?? ''}</label>`;

/** Box with its results under it: in the page or, as a `dialog`, over it. */
const searchView = (id: string, rows: string, o: { tag?: 'div' | 'dialog'; lead?: string; end?: string; between?: string; attrs?: string; style?: string; height?: number } = {}): string =>
  `<${o.tag ?? 'div'} id="${id}" class="mn-search-view"${o.attrs ? ` ${o.attrs}` : ''}${o.style ? ` style="${o.style}"` : ''}>
    <div class="mn-search-view-header">${o.lead ?? icon(ICONS.search, 24)}<input type="search" placeholder="Buscar en el correo" aria-label="Buscar en el correo" />${fieldButton('Borrar búsqueda', ICONS.close, 'data-mn-clear hidden')}${o.end ?? ''}</div>
    ${o.between ?? ''}
    <div class="mn-search-view-results"${o.height ? ` style="block-size: ${o.height}px; flex: none"` : ''}>${rows}</div>
  </${o.tag ?? 'div'}>`;

const accountPhoto = (eager = false): string => `<span class="mn-search-bar-avatar" aria-hidden="true">${mediaImg('portraitStudio2', '', { eager })}</span>`;

/** Search bar of the still pictures. */
const stillBar = (text: string, o: { typed?: boolean; lead?: string; end?: readonly string[] } = {}): string =>
  `<div class="mn-search-bar" style="inline-size: 100%">${icon(o.lead ?? ICONS.search, 24)}<span class="mn-body-large mn-truncate${o.typed ? '' : ' mn-text-muted'}" style="flex: 1 1 auto; min-inline-size: 0">${text}</span>${(o.end ?? []).map((path) => icon(path, 24)).join('')}</div>`;

const RECENT = ['Lisboa', 'Factura', 'Fotos'] as const;

const recentRow = (word: string): string => `<button type="button" class="mn-list-item" style="padding-inline: 12px">${icon(ICONS.history, 24)}<span class="mn-list-item-body"><span class="mn-list-item-headline">${word}</span></span></button>`;

/** What an empty search shows first. */
const recentList = `<div data-mn-recent><div data-sr-forget class="mn-row mn-justify-between" style="align-items: center; min-block-size: 40px; padding-inline: 12px 4px"><span class="mn-label-large mn-text-muted">Recientes</span>${plainButton('Borrar todo', 'text')}</div>${RECENT.map(recentRow).join('')}</div>`;

/** Mail app of the guides (still picture). */
const mailScene = (body: string): string =>
  `<div aria-hidden="true" inert style="inline-size: 100%; display: grid; justify-items: center">${appScreen(body, { width: 328, height: 292, padding: '14px', gap: 8 })}</div>`;

export const SHARD_15_COMPONENTS: readonly ComponentDocDef[] = [
  {
    slug: 'text-fields',
    title: 'Campos de texto',
    category: 'Entradas de texto',
    icon: ICONS.input,
    summary: 'Donde se escribe: un nombre, un correo, una cifra, una nota o un formulario entero.',
    keywords: ['field', 'text-field', 'form-field', 'filled', 'outlined', 'prefix', 'suffix', 'supporting-text', 'counter', 'error', 'multiline', 'textarea', 'autofill', 'mn-autofill-start', 'data-mn-autofilled', 'input', 'auto-grow', 'field-sizing', 'select', 'dropdown', 'optgroup', 'number-field', 'numeric', 'moneda', 'porcentaje', 'currency', 'percent', 'enhanceNumberField', 'color-field', 'swatch', 'hex', 'oklch', 'data-mn-seed-tint', 'file-field', 'dropzone', 'upload', 'field-group', 'fieldset', 'mask', 'data-mn-mask', 'enhanceMaskedField', 'createMask', 'password', 'validateField', 'validateForm', 'enhanceForm', 'enhanceField'],
    elements: ['mn-number-field'],
    cssModule: 'field.min.css',
    cardPreview: `
      <div class="mn-stack" style="inline-size: 196px; gap: 12px; pointer-events: none">
        <div class="mn-field" data-mn-variant="filled" style="padding-block-start: 0">
          <div class="mn-field-box">
            <input class="mn-field-input" tabindex="-1" value="Nora Silva" placeholder=" " aria-label="Vista previa rellena" />
            <label class="mn-field-label">Nombre</label>
          </div>
        </div>
        <div class="mn-field" style="padding-block-start: 0.5rem">
          <div class="mn-field-box">
            <input class="mn-field-input mn-tabular-nums" tabindex="-1" value="12" placeholder=" " aria-label="Vista previa con borde" />
            <span class="mn-field-suffix">km</span>
            <label class="mn-field-label">Distancia</label>
          </div>
        </div>
      </div>
    `,
    heroPreview: `
      <form id="cmp-tf-hero-form" class="doc-mini-app doc-mini-app--compact" data-tf-form data-mn-validate data-mn-manual style="max-inline-size: 352px; border-radius: 26px">
        <div class="mn-stack" style="gap: 16px; padding: 24px 24px 20px">
          <span class="mn-stack" style="gap: 4px"><span class="mn-headline-small"><span data-tf-mode="new">Crea tu cuenta</span><span data-tf-mode="in" hidden>Hola de nuevo</span></span><span class="mn-body-medium mn-text-muted">Para seguir tus pedidos</span></span>
          <div data-tf-mode="new">${textField('Nombre', { id: 'cmp-tf-hero-name', filled: true, lead: ICONS.person, value: 'Nora Silva', input: 'required autocomplete="off"' })}</div>
          ${textField('Correo', { id: 'cmp-tf-hero-email', filled: true, lead: ICONS.mail, input: 'type="email" required autocomplete="off"', help: 'Te mandaremos un enlace para entrar', error: 'Escribe un correo, como nora@correo.es' })}
          <div class="mn-row mn-justify-between" style="flex-wrap: nowrap"><button type="button" id="cmp-tf-hero-signin" class="mn-button" data-mn-variant="text" data-mn-size="s" style="margin-inline-start: -12px"><span data-tf-mode="new">Ya tengo cuenta</span><span data-tf-mode="in" hidden>Crear cuenta</span></button>${plainButton('Continuar', 'filled', 'type="submit" id="cmp-tf-hero-submit"')}</div>
        </div>
      </form>
    `,
    overview: {
      introLead: 'Un campo de texto recoge lo que alguien escribe. Dice qué se pide y avisa si algo falla.',
      introFigure: {
        preview: `<div aria-hidden="true" inert style="inline-size: 100%; display: grid; justify-items: center">${appCard(`${cardHead('Datos de envío', 'Pedido 4082')}${textField('Nombre', { filled: true, value: 'Nora Silva' })}${textField('Nota para el reparto', { filled: true, value: 'Dejar en conserjería', help: 'Opcional', max: 60 })}${cardFoot(plainButton('Guardar', 'filled'))}`, { width: 328, padding: '20px 22px', gap: 14 })}</div>`,
        caption: 'La etiqueta dice qué va dentro; la línea de abajo ayuda y cuenta las letras.',
      },
      highlights: [
        'La etiqueta sube al escribir y nunca desaparece.',
        'Hay dos estilos: relleno, que destaca más, y con borde, más ligero.',
        'Si el dato no vale, el aviso sale justo debajo y dice cómo arreglarlo.',
        'Las listas, los números, los colores y los archivos tienen el mismo aspecto.',
      ],
      examples: [
        {
          id: 'tf-variantes',
          title: 'Tipos',
          description: 'Los dos hacen lo mismo: elige uno y úsalo en todo el formulario.',
          preview: markedRow(
            [true, false].map((filled, i) =>
              filling(i + 1, appCard(`${cardHead('Dirección')}${textField('Nombre', { id: `cmp-tf-var-name-${i}`, filled, value: 'Nora Silva' })}${textField('Calle y número', { id: `cmp-tf-var-street-${i}`, filled, value: 'Calle del Pinar 18' })}${textField('Ciudad', { id: `cmp-tf-var-city-${i}`, filled })}`, { width: 344, padding: '20px 22px 24px', gap: 16 }), 280),
            ),
            '28px',
            'start',
            { attrs: 'id="cmp-tf-var-stage"' },
          ),
          legend: [
            { num: 1, label: 'Relleno', detail: '· destaca más, para formularios cortos' },
            { num: 2, label: 'Con borde', detail: '· más ligero, cuando hay muchos campos' },
          ],
          controls: optionGroup('Altura', 'data-tf-density', [['0', 'Normal'], ['-1', 'Media'], ['-2', 'Compacta']]),
          code: `<div class="mn-field" data-mn-variant="filled">
  <div class="mn-field-box">
    <input id="name" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="name">Nombre</label>
  </div>
</div>

<div class="mn-field">
  <div class="mn-field-box">
    <input id="city" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="city">Ciudad</label>
  </div>
</div>`,
        },
        {
          id: 'tf-iconos-affix',
          title: 'Iconos y unidades',
          description: 'Lo que va fijo se pone fuera del texto, para no tener que escribirlo.',
          preview: numbered([
            textField('Buscar una pieza', { id: 'cmp-tf-ic-1', lead: ICONS.search, value: 'Taza de gres' }),
            textField('Usuario', { id: 'cmp-tf-ic-2', prefix: '@', value: 'nora.silva' }),
            textField('Peso', { id: 'cmp-tf-ic-3', suffix: 'kg', value: '1,2', input: 'inputmode="decimal"' }),
          ]),
          legend: [
            { num: 1, label: 'Icono', detail: '· dice de un vistazo qué se pide' },
            { num: 2, label: 'Delante', detail: '· un texto fijo, como la arroba' },
            { num: 3, label: 'Detrás', detail: '· la unidad de la cifra' },
          ],
          code: `<div class="mn-field">
  <div class="mn-field-box">
    <span class="mn-field-prefix">@</span>
    <input id="user" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="user">Usuario</label>
  </div>
</div>

<div class="mn-field">
  <div class="mn-field-box">
    <input id="weight" class="mn-field-input" inputmode="decimal" placeholder=" " />
    <label class="mn-field-label" for="weight">Peso</label>
    <span class="mn-field-suffix">kg</span>
  </div>
</div>`,
        },
        {
          id: 'tf-estados',
          title: 'Estados',
          description: 'Pulsa cualquiera de los tres primeros para verlo también con el cursor dentro.',
          preview: numbered([
            textField('Apellidos', { id: 'cmp-tf-st-1', filled: true }),
            textField('Nombre', { id: 'cmp-tf-st-2', filled: true, value: 'Nora' }),
            textField('Correo', { id: 'cmp-tf-st-3', filled: true, value: 'nora@', error: 'Falta lo que va detrás de la @', wrong: true, end: ERROR_GLYPH }),
            textField('Pedido', { id: 'cmp-tf-st-4', filled: true, value: '4082', input: 'readonly', help: 'Se puede copiar' }),
            textField('Código de regalo', { id: 'cmp-tf-st-5', filled: true, value: 'BR-2025', input: 'disabled', help: 'Ya se usó' }),
          ]),
          legend: [
            { num: 1, label: 'Vacío', detail: '· la etiqueta ocupa el sitio del texto' },
            { num: 2, label: 'Escrito', detail: '· la etiqueta sube' },
            { num: 3, label: 'Con error', detail: '· cambia de color y dice qué falta' },
            { num: 4, label: 'Solo lectura', detail: '· se lee, pero no se cambia' },
            { num: 5, label: 'Deshabilitado', detail: '· ahora no se puede usar' },
          ],
          code: `<div class="mn-field" data-mn-variant="filled" data-mn-error>
  <div class="mn-field-box">
    <input id="email" class="mn-field-input" type="email" value="nora@" aria-invalid="true" placeholder=" " />
    <label class="mn-field-label" for="email">Correo</label>
  </div>
  <div class="mn-field-supporting">
    <span data-mn-error-msg role="alert">Falta lo que va detrás de la @</span>
  </div>
</div>`,
        },
        {
          id: 'tf-contador',
          title: 'Texto de ayuda',
          description: 'La línea de abajo explica el dato, cuenta las letras y avisa si algo falla.',
          preview: `<form data-tf-form data-mn-validate data-mn-manual class="doc-board">${numbered(
            [
              textField('Texto grabado', { id: 'cmp-tf-nick', filled: true, value: 'Nora', max: 20, input: 'minlength="3" required', help: 'Va en la base de la taza', error: 'Escribe al menos 3 letras' }),
              textField('Título de la reseña', { id: 'cmp-tf-user', filled: true, value: 'Mi taza de cada mañana', max: 40, help: 'Lo verá todo el mundo' }),
            ],
          )}</form>`,
          legend: [
            { num: 1, label: 'Ayuda y aviso', detail: '· bórralo y sal del campo para verlo' },
            { num: 2, label: 'Contador', detail: '· cuántas letras llevas' },
          ],
          code: `<form data-mn-validate>
  <div class="mn-field" data-mn-variant="filled">
    <div class="mn-field-box">
      <input id="engraving" class="mn-field-input" minlength="3" maxlength="20" required placeholder=" " />
      <label class="mn-field-label" for="engraving">Texto grabado</label>
    </div>
    <div class="mn-field-supporting">
      <span data-mn-helper-msg>Va en la base de la taza</span>
      <span data-mn-error-msg role="alert">Escribe al menos 3 letras</span>
      <span data-mn-counter>0 / 20</span>
    </div>
  </div>
</form>`,
        },
        {
          id: 'tf-textarea',
          title: 'Varias líneas',
          description: 'El campo crece al escribir y también se estira por la esquina.',
          preview: `<form data-tf-form data-mn-validate data-mn-manual class="doc-board">${numbered(
            [
              textField('Dedicatoria', { id: 'cmp-ta-out', filled: true, control: '<textarea data-own class="mn-field-input" maxlength="200" placeholder=" " style="min-block-size: 96px"></textarea>', max: 200, help: 'Opcional', attrs: 'data-tf-extra data-mn-manual' }),
              textField('Nota para el reparto', { id: 'cmp-ta-fill', filled: true, value: 'Si no contestamos, déjalo en conserjería. Es frágil: mejor no apilarlo.', control: '<textarea data-own class="mn-field-input" maxlength="120" placeholder=" " style="min-block-size: 96px">Si no contestamos, déjalo en conserjería. Es frágil: mejor no apilarlo.</textarea>', max: 120, help: 'Opcional', attrs: 'data-tf-extra data-mn-manual' }),
            ],
          )}</form>`,
          legend: [
            { num: 1, label: 'Vacío', detail: '· ya se ve que cabe una frase larga' },
            { num: 2, label: 'Con texto', detail: '· las líneas se reparten solas' },
          ],
          code: `<div class="mn-field" data-mn-variant="filled">
  <div class="mn-field-box">
    <textarea id="note" class="mn-field-input" maxlength="120" placeholder=" "></textarea>
    <label class="mn-field-label" for="note">Nota para el reparto</label>
  </div>
  <div class="mn-field-supporting">
    <span data-mn-helper-msg>Opcional</span>
    <span data-mn-counter>0 / 120</span>
  </div>
</div>`,
        },
        {
          id: 'tf-select',
          title: 'Lista',
          description: 'Para elegir entre unas pocas respuestas, con la lista del propio dispositivo.',
          preview: `<form id="cmp-sel-form" data-tf-form data-mn-validate data-mn-manual class="doc-board">${numbered([
            textField('País', { id: 'cmp-sel-region', filled: true, control: '<select data-own class="mn-field-input"><optgroup label="Europa"><option selected>España</option><option>Portugal</option></optgroup><optgroup label="América"><option>Argentina</option><option>México</option><option disabled>Colombia (pronto)</option></optgroup></select>' }),
            textField('Envoltorio', { id: 'cmp-sel-plan', filled: true, lead: ICONS.archive, control: '<select data-own class="mn-field-input"><option>Caja de cartón</option><option>Papel de seda</option><option>Tela</option></select>' }),
            textField('Entrega', { id: 'cmp-sel-val', filled: true, control: `<select data-own class="mn-field-input" required>${SLOTS}</select>`, help: 'Hace falta para seguir', error: 'Elige cuándo te lo llevamos' }),
          ])}<div class="mn-row" style="justify-content: flex-end">${plainButton('Continuar', 'filled', 'type="submit"')}</div></form>`,
          legend: [
            { num: 1, label: 'Por grupos', detail: '· los países, por continente' },
            { num: 2, label: 'Con icono', detail: '· como en cualquier otro campo' },
            { num: 3, label: 'Obligatoria', detail: '· pulsa Continuar sin elegir y avisa' },
          ],
          code: `<form data-mn-validate>
  <div class="mn-field" data-mn-variant="filled">
    <div class="mn-field-box">
      <select id="delivery" class="mn-field-input" required>
        <option value="">Elige una</option>
        <option value="am">Por la mañana</option>
        <option value="pm">Por la tarde</option>
      </select>
      <label class="mn-field-label" for="delivery">Entrega</label>
    </div>
    <div class="mn-field-supporting">
      <span data-mn-helper-msg>Hace falta para seguir</span>
      <span data-mn-error-msg role="alert">Elige cuándo te lo llevamos</span>
    </div>
  </div>
</form>`,
        },
        {
          id: 'tf-number',
          title: 'Números',
          description: 'Suma y resta con los botones, o escribe la cifra: al salir se ordena sola.',
          preview: `<div class="doc-board">${numbered(
            (
              [
                ['eur', 'Horno de cerámica', '1499.5', 'min="0" max="10000" step="0.01"', 'data-mn-currency="EUR" data-mn-increment="50"'],
                ['units', 'Unidades', '2', 'min="1" max="12"', ''],
                ['pct', 'Descuento', '25', 'min="0" max="100" step="5"', 'data-mn-unit="percent"'],
              ] as const
            ).map(([id, label, value, limits, look]) =>
              `<div class="mn-number-field" id="cmp-num-${id}" ${look} data-mn-manual>${textField(label, { id: `cmp-num-${id}-inp`, filled: true, value, input: `type="number" ${limits}` })}</div>`,
            ),
          )}<div class="mn-row mn-justify-between" style="align-items: baseline"><span class="mn-label-large">Total</span><strong class="mn-title-medium mn-emphasized mn-tabular-nums"><output id="cmp-num-total"></output></strong></div></div>`,
          legend: [
            { num: 1, label: 'Dinero', detail: '· con su moneda; va de 50 en 50' },
            { num: 2, label: 'Cantidad', detail: '· nunca baja de una' },
            { num: 3, label: 'Porcentaje', detail: '· va de 5 en 5' },
          ],
          code: `<div class="mn-number-field" data-mn-currency="EUR" data-mn-increment="50">
  <div class="mn-field" data-mn-variant="filled">
    <div class="mn-field-box">
      <input id="price" name="price" type="number" class="mn-field-input"
        value="1499.5" min="0" max="10000" step="0.01" placeholder=" " />
      <label class="mn-field-label" for="price">Horno de cerámica</label>
    </div>
  </div>
</div>

<div class="mn-number-field" data-mn-unit="percent">
  <div class="mn-field" data-mn-variant="filled">
    <div class="mn-field-box">
      <input id="discount" name="discount" type="number" class="mn-field-input"
        value="25" min="0" max="100" step="5" placeholder=" " />
      <label class="mn-field-label" for="discount">Descuento</label>
    </div>
  </div>
</div>`,
        },
        {
          id: 'tf-color',
          title: 'Color',
          description: 'Elige un tono o escribe su código: la tienda entera cambia con él.',
          backdrop: 'sheet',
          preview: markedRow([
            filling(
              1,
              `<div class="mn-stack" style="gap: 16px">
                <div class="mn-field" id="cmp-col-main" data-mn-manual style="inline-size: 100%">
                  <div class="mn-field-box">
                    <span class="mn-field-swatch"><input id="cmp-col-picker" type="color" value="#6750A4" aria-label="Elegir el color" /></span>
                    <input id="cmp-col-hex" type="text" class="mn-field-input mn-tabular-nums" value="#6750A4" maxlength="7" placeholder="#6750A4" />
                    <label class="mn-field-label" for="cmp-col-hex">Color de la tienda</label>
                  </div>
                </div>
                <div class="mn-row" role="group" aria-label="Colores preparados" style="gap: 8px; flex-wrap: wrap">${[
                  ['#6750A4', 'Violeta'],
                  ['#006874', 'Mar'],
                  ['#B3261E', 'Teja'],
                  ['#1E6C3B', 'Bosque'],
                ]
                  .map(([color, name]) => `<button type="button" class="mn-chip" data-mn-variant="filter" data-col-preset="${color}" aria-pressed="${color === '#6750A4'}">${name}</button>`)
                  .join('')}</div>
              </div>`,
              260,
            ),
            filling(
              2,
              `
                <div id="cmp-col-preview" class="mn-card" data-mn-seed-tint inert aria-hidden="true" style="--mn-seed: #6750A4; inline-size: 100%; padding: 18px; border-radius: 26px; background: var(--mn-color-surface-container-low); gap: 14px">
                  <div class="mn-row mn-justify-between" style="flex-wrap: nowrap"><span class="mn-title-large">Taller Bruma</span><span style="display: grid; place-items: center; inline-size: 40px; block-size: 40px; border-radius: 50%; background: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container)">${icon(ICONS.cart, 20)}</span></div>
                  <div class="mn-row" style="gap: 14px; flex-wrap: nowrap; padding: 12px; border-radius: 18px; background: var(--mn-color-primary-container); color: var(--mn-color-on-primary-container)"><span class="doc-mini-media" style="inline-size: 72px; block-size: 72px; aspect-ratio: 1; border-radius: 14px; flex-shrink: 0">${mediaImg('ceramicMug', '')}</span><span class="mn-stack" style="gap: 2px"><span class="mn-title-medium mn-emphasized">Taza de gres</span><span class="mn-body-medium">Hecha a mano</span></span></div>
                  <div class="mn-row" style="gap: 8px; justify-content: flex-end">${plainButton('Guardar', 'tonal')}${plainButton('Comprar', 'filled')}</div>
                </div>
              `,
              300,
            ),
          ], undefined, 'center'),
          legend: [
            { num: 1, label: 'Muestra y código', detail: '· cambian a la vez' },
            { num: 2, label: 'La tienda', detail: '· toma sus tonos de ese color' },
          ],
          code: `<div class="mn-field" id="brand">
  <div class="mn-field-box">
    <span class="mn-field-swatch"><input type="color" value="#006874" aria-label="Elegir el color" /></span>
    <input id="brand-hex" type="text" class="mn-field-input" value="#006874" maxlength="7" />
    <label class="mn-field-label" for="brand-hex">Color de la tienda</label>
  </div>
</div>

<section class="mn-card" data-mn-seed-tint style="--mn-seed: #006874">
  <button class="mn-button" data-mn-variant="filled">Comprar</button>
</section>`,
        },
        {
          id: 'tf-file',
          title: 'Archivos',
          description: 'Arrastra las fotos encima o elígelas: debajo sale la lista con lo que pesa cada una.',
          preview: `
            ${markedRow([filling(1, `
              <div class="mn-stack" style="gap: 10px">
                <div class="mn-field mn-field-file" id="cmp-file-multi" data-mn-variant="outlined" data-mn-manual style="inline-size: 100%">
                  <div class="mn-field-box">
                    <input id="cmp-file-multi-inp" type="file" class="mn-field-input" accept="image/*" multiple />
                    <label class="mn-field-label" for="cmp-file-multi-inp">Fotos para la reseña</label>
                    ${fieldButton('Quitar las fotos', ICONS.cancelOutline, 'id="cmp-file-clear-btn" hidden')}
                  </div>
                  <div class="mn-field-supporting" style="min-block-size: 20px"><span id="cmp-file-readout">Puedes subir varias a la vez</span></div>
                </div>
                <div id="cmp-file-list" class="mn-row" style="gap: 8px; align-self: flex-start; flex-wrap: wrap"></div>
              </div>`, 300), ...[false, true]
                .map(
                  (off, i) => filling(i + 2, `<div class="mn-field mn-field-file" data-mn-variant="filled" data-tf-extra data-mn-manual style="inline-size: 100%"><div class="mn-field-box"><input id="cmp-file-one-${i}" type="file" class="mn-field-input" accept="image/*,.pdf"${off ? ' disabled' : ''} /><span class="mn-field-file-value">${off ? 'Aún no hay pedido' : 'Ningún archivo'}</span><label class="mn-field-label" for="cmp-file-one-${i}">${off ? 'Justificante' : 'Dibujo del encargo'}</label><button type="button" class="mn-field-file-add" aria-label="Añadir un archivo"${off ? ' disabled' : ''}>${icon(ICONS.add, 24)}</button></div></div>`),
                )], '24px', 'start', { rows: [1, 2] })}
          `,
          legend: [
            { num: 1, label: 'Varios', detail: '· se arrastran o se eligen' },
            { num: 2, label: 'Uno solo', detail: '· el botón + abre la carpeta' },
            { num: 3, label: 'Deshabilitado', detail: '· todavía no hay nada que subir' },
          ],
          code: `<div class="mn-field mn-field-file" data-mn-variant="filled">
  <div class="mn-field-box">
    <input id="sketch" type="file" class="mn-field-input" accept="image/*">
    <label class="mn-field-label" for="sketch">Dibujo del encargo</label>
  </div>
</div>`,
        },
        {
          id: 'tf-extras',
          title: 'Acciones',
          description: 'Un botón al final actúa sobre lo escrito sin sacar el cursor del campo.',
          preview: numbered(
            [
              textField('Contraseña', { id: 'cmp-tf-pw', filled: true, value: 'clave-bruma-9', input: 'type="password" autocomplete="off"', attrs: 'data-tf-extra data-mn-manual', end: fieldButton('Mostrar la contraseña', ICONS.visibility, 'data-mn-password-toggle aria-pressed="false"') }),
              textField('Buscar una pieza', { id: 'cmp-tf-clr', filled: true, lead: ICONS.search, value: 'Taza de gres', attrs: 'data-tf-extra data-mn-manual', end: fieldButton('Borrar el texto', ICONS.cancelOutline, 'data-mn-clear') }),
            ],
          ),
          legend: [
            { num: 1, label: 'Mostrar', detail: '· el ojo enseña la contraseña' },
            { num: 2, label: 'Borrar', detail: '· vacía el campo y deja seguir' },
          ],
          code: `<div class="mn-field" data-mn-variant="filled">
  <div class="mn-field-box">
    <input id="password" type="password" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="password">Contraseña</label>
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
      data-mn-password-toggle aria-pressed="false" aria-label="Mostrar la contraseña">…</button>
  </div>
</div>`,
        },
        {
          id: 'tf-connected-mask',
          title: 'Grupos y formatos',
          description: 'Los datos que van juntos se pegan; el teléfono y el código se ordenan al escribir.',
          preview: `
            ${markedRow([filling(1, `<div class="mn-field-group" style="inline-size: 100%">${textField('Calle y número', { id: 'cmp-tf-addr', filled: true, value: 'Calle del Pinar 18' })}${textField('Código postal', { id: 'cmp-tf-zip', filled: true, value: '28006', input: 'inputmode="numeric"' }).replace('style="inline-size: 100%"', 'style="max-inline-size: max(200px, (480px - 100vw) * 99)"')}</div>`, 300), ...[
                textField('Teléfono', { id: 'cmp-tf-phone', filled: true, input: 'inputmode="tel"', help: 'Solo las cifras' }),
                textField('Código de regalo', { id: 'cmp-tf-code', filled: true, help: 'Dos letras y cuatro cifras' }),
              ]
                .map((item, i) => filling(i + 2, item))], '24px', 'start', { rows: [1, 2] })}
          `,
          legend: [
            { num: 1, label: 'Unidos', detail: '· la calle y su código postal' },
            { num: 2, label: 'Teléfono', detail: '· se separa de tres en tres' },
            { num: 3, label: 'Código', detail: '· pone las mayúsculas y el guion' },
          ],
          code: `<div class="mn-field-group">
  <div class="mn-field" data-mn-variant="filled">…</div>
  <div class="mn-field" data-mn-variant="filled">…</div>
</div>

<div class="mn-field" data-mn-variant="filled">
  <div class="mn-field-box">
    <input id="phone" type="tel" class="mn-field-input" data-mn-mask="000 000 000" placeholder=" " />
    <label class="mn-field-label" for="phone">Teléfono</label>
  </div>
</div>

<div class="mn-field" data-mn-variant="filled">
  <div class="mn-field-box">
    <input id="gift" class="mn-field-input" data-mn-mask=">LL-0000" placeholder=" " />
    <label class="mn-field-label" for="gift">Código de regalo</label>
  </div>
</div>`,
        },
        {
          id: 'tf-autofill',
          title: 'Autocompletar',
          description: 'Si el navegador rellena los datos, las etiquetas suben y los colores acompañan al tema.',
          preview: `<form id="cmp-af-form" data-mn-manual onsubmit="return false" style="inline-size: 100%; display: grid; justify-items: center">${appCard(
            `${cardHead('Entra en tu cuenta')}
            ${textField('Correo', { id: 'cmp-af-email', input: 'type="email" autocomplete="username"', attrs: 'data-tf-extra data-mn-manual' })}
            ${textField('Contraseña', { id: 'cmp-af-pass', input: 'type="password" autocomplete="current-password"', attrs: 'data-tf-extra data-mn-manual', end: fieldButton('Mostrar la contraseña', ICONS.visibility, 'data-mn-password-toggle aria-pressed="false"') })}
            <div class="mn-row mn-justify-between" style="gap: 8px"><span class="mn-body-medium mn-text-muted" role="status"><span data-af-face="empty">Hay datos guardados</span><span data-af-face="filled" hidden>Datos rellenados</span></span><span class="mn-row" style="gap: 4px"><span data-af-face="filled" hidden>${plainButton('Vaciar', 'text', 'type="button" id="cmp-af-clear-btn"')}</span><span data-af-face="empty">${plainButton('Rellenar', 'filled', 'type="button" id="cmp-af-sim-btn"')}</span></span></div>`,
            { width: 400, padding: '22px 24px 20px', gap: 16 },
          )}</form>`,
          code: `<div class="mn-field">
  <div class="mn-field-box">
    <input id="login" type="email" autocomplete="username" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="login">Correo</label>
  </div>
</div>

<div class="mn-field">
  <div class="mn-field-box">
    <input id="password" type="password" autocomplete="current-password" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="password">Contraseña</label>
  </div>
</div>`,
        },
        {
          id: 'tf-form-field',
          title: 'En contexto',
          description: 'Haz el pedido sin rellenar nada: cada aviso sale en su campo y el cursor va al primero.',
          lang: 'TS',
          preview: `
            <div class="doc-mini-app" style="max-inline-size: 480px; border-radius: 26px; background: var(--doc-demo-card)">
              <form id="cmp-ff-demo-form" data-tf-form data-mn-validate data-mn-manual><div class="mn-stack" style="gap: 14px; padding: 24px">
                ${mediaRow('ceramicMug', 'Taza de gres', 'Una unidad', '<span class="mn-title-medium mn-tabular-nums">18,00\u00a0€</span>', { size: 56 })}
                ${textField('Nombre', { id: 'cmp-ff-user', filled: true, input: 'required autocomplete="off"', error: 'Escribe tu nombre' })}
                ${textField('Correo', { id: 'cmp-ff-mail', filled: true, input: 'type="email" required autocomplete="off"', help: 'Para avisarte cuando salga', error: 'Escribe un correo, como nora@correo.es' })}
                ${textField('Entrega', { id: 'cmp-ff-role', filled: true, control: `<select data-own class="mn-field-input" required>${SLOTS}</select>`, error: 'Elige cuándo te lo llevamos' })}
                ${cardFoot(plainButton('Vaciar', 'text', 'type="reset"'), plainButton('Hacer el pedido', 'filled', 'type="submit"'))}
              </div></form>
              <div id="cmp-ff-done" hidden><div class="mn-stack" role="status" style="gap: 8px; align-items: center; text-align: center; padding: 40px 28px 32px"><span style="display: grid; place-items: center; inline-size: 64px; block-size: 64px; border-radius: 50%; background: var(--mn-color-primary-container); color: var(--mn-color-on-primary-container)">${icon(ICONS.check, 32)}</span><span class="mn-headline-small">Pedido hecho</span><span class="mn-body-medium mn-text-muted">Te avisaremos en <span id="cmp-ff-status"></span></span><span style="padding-block-start: 12px">${plainButton('Hacer otro', 'tonal')}</span></div></div>
            </div>
          `,
          code: `import { enhanceForm } from '@moni-labs/ui';

enhanceForm(form);

// Solo llega aquí cuando todo está bien
form.addEventListener('submit', (event) => {
  event.preventDefault();
  placeOrder(new FormData(form));
});`,
        },
        {
          id: 'tf-classic',
          title: 'Estilo clásico',
          description: 'Con `data-mn-style="classic"`, el campo adopta esquinas de 4px con muesca en el borde o indicador inferior relleno.',
          preview: appCard(
            `<div class="mn-stack" style="gap: 16px; --mn-field-notch-bg: var(--doc-demo-card)">
              ${marked(
                1,
                `<div class="mn-field" data-mn-style="classic">
                  <div class="mn-field-box">
                    <input id="cmp-tf-classic-out" class="mn-field-input" value="Ana López" placeholder=" " />
                    <label class="mn-field-label" for="cmp-tf-classic-out">Nombre completo</label>
                  </div>
                </div>`,
              )}
              ${marked(
                2,
                `<div class="mn-field" data-mn-variant="filled" data-mn-style="classic">
                  <div class="mn-field-box">
                    <input id="cmp-tf-classic-fill" class="mn-field-input" value="ana@estudio.es" placeholder=" " />
                    <label class="mn-field-label" for="cmp-tf-classic-fill">Correo de trabajo</label>
                  </div>
                </div>`,
              )}
            </div>`,
            { width: 400, padding: '24px' },
          ),
          legend: [
            { num: 1, label: 'Con borde', detail: '· esquinas de 4px y etiqueta en muesca' },
            { num: 2, label: 'Relleno', detail: '· esquinas superiores de 4px y línea inferior' },
          ],
          code: `<div class="mn-field" data-mn-style="classic" style="--mn-field-notch-bg: var(--mn-color-surface)">
  <div class="mn-field-box">
    <input id="full-name" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="full-name">Nombre completo</label>
  </div>
</div>

<div class="mn-field" data-mn-variant="filled" data-mn-style="classic">
  <div class="mn-field-box">
    <input id="work-email" type="email" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="work-email">Correo de trabajo</label>
  </div>
</div>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'La etiqueta, siempre a la vista',
          caption: 'Al repasar los datos se sabe qué es cada uno.',
          preview: formScene('Tu dirección', [textField('Código postal', { filled: true, value: '28006' }), textField('Teléfono', { filled: true, value: '600 123 456' })]),
        },
        {
          kind: 'dont',
          title: 'El ejemplo no es una etiqueta',
          caption: 'Desaparece al escribir y deja cifras sin nombre.',
          preview: formScene('Tu dirección', ['28006', '600 123 456'].map((value) => `<div class="mn-field" data-mn-variant="filled"><div class="mn-field-box"><input class="mn-field-input" value="${value}" /></div></div>`)),
        },
        {
          kind: 'do',
          title: 'Un aviso que ayuda',
          caption: 'Dice qué falta y cómo se arregla.',
          preview: formScene('Tu cuenta', [textField('Nombre', { filled: true, value: 'Nora Silva' }), textField('Correo', { filled: true, value: 'nora@', wrong: true, error: 'Falta lo que va detrás de la @', end: ERROR_GLYPH })]),
        },
        {
          kind: 'dont',
          title: 'Un aviso que solo riñe',
          caption: 'Se sabe que algo va mal, pero no el qué.',
          preview: formScene('Tu cuenta', [textField('Nombre', { filled: true, value: 'Nora Silva' }), textField('Correo', { filled: true, value: 'nora@', wrong: true, error: 'Dato no válido', end: ERROR_GLYPH })]),
        },
        {
          kind: 'do',
          title: 'Un estilo para todo el formulario',
          caption: 'Los campos se leen como una misma lista.',
          preview: formScene('Tu dirección', [textField('Calle y número', { value: 'Calle del Pinar 18' }), textField('Ciudad', { value: 'Madrid' })]),
        },
        {
          kind: 'caution',
          title: 'Mezclar los dos estilos',
          caption: 'El campo relleno parece más importante, aunque no lo sea.',
          preview: formScene('Tu dirección', [textField('Calle y número', { value: 'Calle del Pinar 18' }), textField('Ciudad', { filled: true, value: 'Madrid' })]),
        },
      ],
    },
    develop: {
      intro: 'Un campo es HTML normal: funciona y se envía sin JavaScript. enhanceAll() le añade el contador, los botones, las cifras, las máscaras y los avisos del formulario.',
      usageTabs: [
        {
          label: 'Campo',
          lang: 'HTML',
          code: `<div class="mn-field">
  <div class="mn-field-box">
    <input id="name" name="name" class="mn-field-input" maxlength="24" required placeholder=" " />
    <label class="mn-field-label" for="name">Nombre</label>
  </div>
  <div class="mn-field-supporting">
    <span data-mn-helper-msg>Como aparece en tu documento</span>
    <span data-mn-counter>0 / 24</span>
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'Formulario',
          lang: 'HTML',
          code: `<form data-mn-validate>
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="email" name="email" type="email" class="mn-field-input" required placeholder=" " />
      <label class="mn-field-label" for="email">Correo</label>
    </div>
    <div class="mn-field-supporting">
      <span data-mn-helper-msg>Para avisarte cuando salga</span>
      <!-- Sin este texto, avisa el navegador con el suyo -->
      <span data-mn-error-msg>Escribe un correo, como nora@correo.es</span>
    </div>
  </div>
  <button type="submit" class="mn-button" data-mn-variant="filled">Enviar</button>
</form>`,
        },
        {
          label: 'Cifras y máscaras',
          lang: 'HTML',
          code: `<div class="mn-number-field" data-mn-unit="kilogram">
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="weight" name="weight" type="number" class="mn-field-input" min="0" step="0.1" placeholder=" " />
      <label class="mn-field-label" for="weight">Peso</label>
    </div>
  </div>
</div>

<div class="mn-field">
  <div class="mn-field-box">
    <!-- Con o sin prefijo: vale la máscara que mejor encaje -->
    <input id="phone" name="phone" type="tel" class="mn-field-input"
      data-mn-mask="000 000 000||+00 000 000 000" placeholder=" " />
    <label class="mn-field-label" for="phone">Teléfono</label>
  </div>
</div>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceField, enhanceForm, enhanceMaskedField, enhanceNumberField } from '@moni-labs/ui';

const undoForm = enhanceForm(form);
const undoField = enhanceField(field);

const price = enhanceNumberField(priceField, {
  currency: 'EUR',
  increment: 50,
  onChange: ({ value }) => {},
});
price.setValue(1200);

const phone = enhanceMaskedField(phoneInput, {
  mask: '000 000 000',
  onInput: ({ unmasked, complete }) => {},
});`,
        },
      ],
      examples: [
        {
          title: 'Un error que viene del servidor',
          description: 'Dilo con setCustomValidity() y revisa el campo: el aviso sale en su línea y se va al corregirlo.',
          lang: 'TS',
          code: `import { validateField } from '@moni-labs/ui';

const email = form.elements.namedItem('email') as HTMLInputElement;

if (response.status === 409) {
  email.setCustomValidity('Ya hay una cuenta con este correo');
  validateField(email.closest<HTMLElement>('.mn-field')!);
  email.addEventListener('input', () => email.setCustomValidity(''), { once: true });
}`,
        },
        {
          title: 'Un formulario por pasos',
          description: 'validateForm() revisa solo un paso, lleva el cursor a lo primero que falla y dice si se puede seguir.',
          lang: 'TS',
          code: `import { validateForm } from '@moni-labs/ui';

nextButton.addEventListener('click', () => {
  const step = form.querySelector<HTMLFieldSetElement>('fieldset:not([hidden])')!;
  if (validateForm(step)) showNextStep();
});`,
        },
        {
          title: 'Una cifra con sus propios botones',
          description: 'Si la página ya los tiene, el campo usa esos y no dibuja otros.',
          lang: 'HTML',
          code: `<div class="mn-number-field">
  <div class="mn-field">
    <div class="mn-field-box">
      <button type="button" class="mn-button mn-icon-button" data-mn-size="s" data-mn-step-down aria-label="Una menos">−</button>
      <input id="units" name="units" type="number" class="mn-field-input" value="1" min="1" max="12" placeholder=" " />
      <label class="mn-field-label" for="units">Unidades</label>
      <button type="button" class="mn-button mn-icon-button" data-mn-size="s" data-mn-step-up aria-label="Una más">+</button>
    </div>
  </div>
</div>`,
        },
        {
          title: 'La misma máscara, sin campo',
          description: 'createMask() da forma a un texto que ya tienes, o dice si está completo.',
          lang: 'TS',
          code: `import { createMask } from '@moni-labs/ui';

const card = createMask('0000 0000 0000 0000');
card.format('4111111111111111');         // '4111 1111 1111 1111'
card.unmask('4111 1111 1111 1111');      // '4111111111111111'
card.isComplete('4111 1111');            // false`,
        },
      ],
      attributes: [
        { name: '.mn-field / .mn-field-box', type: 'clase', description: 'El campo y su caja, con un <input>, un <textarea> o un <select> dentro.' },
        { name: 'data-mn-variant', type: '"outlined" | "filled"', defaultVal: '"outlined"', description: 'En .mn-field. Con borde o relleno.' },
        { name: 'data-mn-style', type: '"classic"', description: 'En .mn-field. Aspecto clásico: esquinas de 4px con muesca en el borde o línea inferior.' },
        { name: '.mn-field-label', type: 'clase (<label>)', description: 'La etiqueta. Va detrás del control, que necesita un placeholder: con un espacio basta.' },
        { name: '.mn-field-prefix / .mn-field-suffix', type: 'clase', description: 'Texto fijo delante o detrás de lo escrito.' },
        { name: '.mn-field-supporting', type: 'clase', description: 'La línea de debajo. Un lector de pantalla la lee con el campo.' },
        { name: 'data-mn-helper-msg / data-mn-error-msg', type: 'atributo', description: 'En la línea de debajo: la ayuda y el aviso, que ocupa su sitio cuando algo falla.' },
        { name: 'data-mn-counter', type: 'atributo', description: 'En la línea de debajo: cuántas letras van, y cuántas caben si hay maxlength.' },
        { name: 'data-mn-error', type: 'booleano', description: 'En .mn-field. Lo pinta como un error; el formulario lo pone y lo quita.' },
        { name: 'data-mn-validate', type: 'booleano', description: 'En <form>. Los avisos salen en cada campo y no en los globos del navegador.' },
        { name: 'data-mn-password-toggle', type: 'atributo', description: 'En un botón del campo: enseña y oculta la contraseña.' },
        { name: 'data-mn-clear', type: 'atributo', description: 'En un botón del campo: lo vacía. No se ve mientras no hay nada que borrar.' },
        { name: 'data-mn-mask', type: 'texto', description: 'En <input>. 0 es una cifra, L una letra y A cualquiera de las dos; 9, ? y a son las mismas, pero pueden faltar. Con > salen en mayúsculas, y || separa varias máscaras.' },
        { name: '.mn-number-field', type: 'clase', description: 'Envuelve un campo con una cifra. Usa min, max, step, value y name de su <input>.' },
        { name: 'data-mn-currency', type: 'código de moneda', description: 'En .mn-number-field. La cifra es dinero: EUR, USD.' },
        { name: 'data-mn-unit', type: 'unidad de Intl', description: 'En .mn-number-field. Lo que mide la cifra: kilogram, percent.' },
        { name: 'data-mn-increment', type: 'número', defaultVal: 'step, o 1', description: 'En .mn-number-field. Cuánto suma o resta cada pulsación.' },
        { name: 'data-mn-min / data-mn-max / data-mn-step', type: 'número', defaultVal: 'los del <input>', description: 'En .mn-number-field. Los límites y los pasos que valen; data-mn-step="any" admite cualquier decimal.' },
        { name: 'data-mn-buttons', type: '"false"', description: 'En .mn-number-field. Sin los botones de sumar y restar.' },
        { name: 'data-mn-step-down / data-mn-step-up', type: 'atributo', description: 'En los botones que ya tiene la página: restan y suman.' },
        { name: 'data-mn-locale', type: 'idioma', defaultVal: 'el de la página', description: 'En .mn-number-field. Cómo se escribe la cifra: es-ES, en-US.' },
        { name: 'data-mn-value / data-mn-name', type: 'texto', defaultVal: 'los del <input>', description: 'En .mn-number-field. La cifra de partida y su nombre en el formulario.' },
        { name: '.mn-field-swatch', type: 'clase', description: 'La muestra redonda de un <input type="color">, junto a su código.' },
        { name: 'data-mn-seed-tint', type: 'booleano', description: 'En cualquier elemento: sus colores salen del color que haya en --mn-seed.' },
        { name: '.mn-field-file', type: 'clase', description: 'Campo para archivos: se eligen o se arrastran encima, que se marca con data-mn-dragging.' },
        { name: '.mn-field-file-value / .mn-field-file-add', type: 'clase', description: 'En un campo de archivos relleno: el texto con lo elegido y el botón que abre la carpeta. Si faltan, se crean.' },
        { name: '.mn-field-group', type: 'clase', description: 'Pega hasta tres campos. Con data-mn-orientation="vertical", uno encima de otro.' },
        { name: 'data-mn-autofilled', type: 'booleano (lo pone el campo)', description: 'En .mn-field, mientras tiene lo que ha rellenado el navegador.' },
      ],
      jsApi: [
        { name: 'enhanceForm(form, options?)', type: '() => void', description: 'Revisa cada campo al cambiarlo y todo al enviar. submit solo llega a la página si todo está bien. Automático con data-mn-validate.' },
        { name: 'validateForm(form, options?)', type: 'boolean', description: 'Revisa un formulario o un <fieldset>, enseña lo que falla y lleva el cursor a lo primero.' },
        { name: 'validateField(field, options?)', type: '{ valid, message, validity }', description: 'Revisa un campo, una casilla o un grupo de opciones y enseña su aviso.' },
        { name: 'enhanceField(field, options?)', type: '() => void', description: 'El contador, los botones de mostrar y borrar, el color con su código, los archivos y el tirador de un <textarea>.' },
        { name: 'enhanceNumberField(el, options?)', type: 'NumberFieldHandle', description: 'Opciones: value, min, max, step, increment, currency, unit, formatOptions, locale, name, buttons, onInput y onChange. Devuelve cómo quitarlo, con getValue(), setValue(value) y refresh().' },
        { name: 'enhanceMaskedField(input, options?)', type: 'MaskedFieldHandle', description: 'Opciones: mask, onInput y onChange, que reciben { value, unmasked, complete }. Devuelve cómo quitarlo, con refresh() para cuando la página cambia el texto.' },
        { name: 'createMask(mask)', type: 'Mask', description: 'Una máscara sin campo, con format(text), unmask(text), isComplete(text) y pattern.' },
      ],
      events: [
        { name: 'input', type: 'Event | CustomEvent<NumberFieldDetail>', description: 'Con cada letra. En .mn-number-field, con cada cifra por la que se pasa: { value }.' },
        { name: 'change', type: 'Event | CustomEvent<NumberFieldDetail>', description: 'Al salir del campo o elegir algo. En .mn-number-field, { value } con la cifra, o null si está vacío.' },
        { name: 'invalid', type: 'Event (nativo, cancelable)', description: 'En un control que no vale, al revisarlo. Con preventDefault(), el aviso lo enseña la página a su manera.' },
      ],
      notes: [
        'El texto del aviso sale de data-mn-error-msg. Sin él, lo dice el navegador en el idioma de quien lo usa, o la página con setCustomValidity().',
        'En un campo con pattern, el title explica qué se pide y se añade al aviso.',
        'La cifra se envía sin adornos: se ve 12.499,50 € y llega 12499.5.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un campo',
        caption: 'Con borde y con relleno. El segundo tiene el foco.',
        markup: `
          <svg viewBox="5 -8 680 264" role="img" aria-label="Partes de un campo: contenedor, icono, etiqueta, botón, ayuda, contador y foco">
            <g font-family="var(--mn-font-plain)">
              <rect x="126" y="46" width="428" height="56" rx="16" fill="none" stroke="var(--mn-color-outline-variant)" stroke-width="1.4" />
              <path d="${ICONS.flight}" transform="translate(142 62)" fill="var(--mn-color-on-surface-variant)" />
              <text x="182" y="65" fill="var(--mn-color-on-surface-variant)" font-size="11">Nombre del viaje</text>
              <text x="182" y="88" fill="var(--mn-color-on-surface)" font-size="15.5">Fin de semana en Lisboa</text>
              <path d="M523 69 L533 79 M533 69 L523 79" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.8" stroke-linecap="round" />
              <text x="142" y="121" fill="var(--mn-color-on-surface-variant)" font-size="11.5">Lo verás en tu lista</text>
              <text x="538" y="121" text-anchor="end" fill="var(--mn-color-on-surface-variant)" font-size="11.5">23 / 40</text>

              <rect x="127.5" y="165.5" width="425" height="53" rx="14.5" fill="var(--mn-color-surface-container)" stroke="var(--mn-color-primary)" stroke-width="3" />
              <text x="142" y="183" fill="var(--mn-color-on-surface-variant)" font-size="11">Precio por noche</text>
              <text x="142" y="206" fill="var(--mn-color-on-surface)" font-size="15.5">24,00</text>
              <text x="538" y="206" text-anchor="end" fill="var(--mn-color-on-surface-variant)" font-size="15.5">€</text>
              <text x="142" y="237" fill="var(--mn-color-on-surface-variant)" font-size="11.5">Con desayuno</text>
            </g>
            <path d="M554 74H592M154 32V60M218 32V54M528 32V66M98 117H138M554 192H592" stroke="var(--mn-color-on-surface)" stroke-width="1.15" />
            ${svgCallout(604, 74, 1)}${svgCallout(154, 20, 2)}${svgCallout(218, 20, 3)}${svgCallout(528, 20, 4)}${svgCallout(86, 117, 5)}${svgCallout(604, 192, 6)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Contenedor', detail: '· todo él se pulsa' },
          { num: 2, label: 'Icono', detail: '· si ayuda a reconocerlo' },
          { num: 3, label: 'Etiqueta', detail: '· sube al escribir' },
          { num: 4, label: 'Botón', detail: '· o una unidad, como €' },
          { num: 5, label: 'Ayuda y contador', detail: '· o el error' },
          { num: 6, label: 'Foco', detail: '· con el teclado' },
        ],
      },
      measurements: [
        { property: 'Alto', tokenOrAttr: '.mn-field-box', value: '56px', note: '4px menos en cada nivel de densidad, hasta 48px' },
        { property: 'A los lados', tokenOrAttr: 'padding-inline', value: '16px', note: 'Lo mismo entre el icono y el texto' },
        { property: 'Icono', tokenOrAttr: '.mn-field-box > svg', value: '24px' },
        { property: 'Ayuda', tokenOrAttr: '.mn-field-supporting', value: '2px', note: 'Desde el campo. A los lados, 16px' },
        { property: 'Varias líneas', tokenOrAttr: 'textarea', value: '84px', note: 'De alto, como mínimo. Crece con el texto' },
        { property: 'Campos unidos', tokenOrAttr: '.mn-field-group', value: '2px', note: 'Entre uno y otro, con esquinas de 4px' },
      ],
      tokens: [
        { property: 'Con borde', tokenOrAttr: '--mn-color-outline-variant', value: 'borde' },
        { property: 'Con relleno', tokenOrAttr: '--mn-color-surface-container', value: 'fondo' },
        { property: 'Valor y etiqueta', tokenOrAttr: '--mn-color-on-surface / --mn-color-on-surface-variant', value: 'valor / etiqueta' },
        { property: 'Con error', tokenOrAttr: '--mn-color-error / --mn-color-error-container', value: 'borde / fondo', note: 'El fondo, solo con relleno' },
        { property: 'Esquinas', tokenOrAttr: '--mn-field-radius', value: '16px' },
        { property: 'Letra', tokenOrAttr: '--mn-type-body-large-size', value: '16px', note: 'La etiqueta, arriba, 11px. La ayuda, igual' },
      ],
      states: [
        { property: 'Al pasar el cursor', tokenOrAttr: ':hover', value: '8%' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'Con el teclado. Al pulsarlo, basta el cursor de texto' },
        { property: 'Solo lectura', tokenOrAttr: 'readonly', value: 'color', note: 'El valor, en `--mn-color-on-surface-variant`' },
        { property: 'Deshabilitado', tokenOrAttr: ':disabled', value: '10% / 38%', note: 'El contenedor, y lo que lleva dentro' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'Con error, el borde va a rayas' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Pasa por el campo, sus botones y la muestra de color. Los de sumar y restar se los salta: para eso están las flechas.' },
        { keys: '↑ / ↓', action: 'En una cifra, suma o resta. En el tirador de un texto largo, cambia su altura.' },
        { keys: 'Mayús + ↑ / ↓', action: 'En una cifra, diez pasos de golpe. En el tirador, un paso doble.' },
        { keys: 'Re Pág / Av Pág', action: 'En una cifra, diez pasos de golpe.' },
        { keys: 'Inicio', action: 'En el tirador, vuelve a la altura del texto.' },
        { keys: 'Enter', action: 'Da por buena la cifra y envía el formulario.' },
        { keys: 'Retroceso', action: 'Con máscara, se salta los signos y borra lo último que se escribió.' },
      ],
      focus: [
        'Con teclado, un anillo de 3px por dentro del campo, del color de error si algo falla. Con ratón o táctil basta el cursor.',
        'La muestra de color tiene su propio anillo de 3px.',
        'Al enviar con errores, el cursor va al primer campo que falla.',
      ],
      aria: [
        { part: 'Campo', role: 'el del control nativo', attributes: 'aria-invalid cuando falla y aria-describedby hacia la línea de debajo' },
        { part: 'Aviso', role: 'alert', attributes: 'se lee al salir, y al enviar lo lee el campo que recibe el cursor' },
        { part: 'Cifra', role: 'textbox', attributes: 'al sumar o restar se anuncia la cifra nueva; los botones llevan el nombre del campo' },
        { part: 'Tirador de un <textarea>', role: 'separator', attributes: 'aria-orientation="horizontal", aria-valuemin/max/now y aria-controls' },
      ],
      touchAndContrast: [
        'Altura mínima de 48dp incluso en densidad -3 y zona táctil >= 48dp en <input type="color"> y .mn-field-file-add.',
        'En forced-colors: active usa CanvasText, Highlight en foco y borde 2px dashed en error.',
      ],
      reducedMotion: 'La etiqueta salta a su sitio en vez de subir, y los colores cambian en 80ms.',
      verified: [
        'Un aviso se lee también si se repite el mismo dos veces seguidas.',
        'Lo que rellena el navegador conserva los colores del tema, también en oscuro.',
        'Los formularios de ejemplo pasan axe en claro y en oscuro.',
      ],
      considerations: [
        'El botón del ojo dice con aria-pressed si está pulsado: cambia su icono, pero deja siempre el mismo nombre.',
        'No pongas el dato que se pide solo en el placeholder: desaparece al escribir.',
      ],
    },
    knownIssues: [
      'Un <textarea> crece solo donde el navegador entiende field-sizing. En los demás se estira con el tirador.',
      'La etiqueta solo sube sin JavaScript si el control tiene un placeholder, aunque sea un espacio.',
      'La lista que abre un <select> la dibuja cada sistema. Si necesitas la misma en todos, usa el selector.',
      'data-mn-seed-tint aproxima los tonos con CSS. Para una paleta exacta, usa @moni-labs/ui-theme.',
    ],
    captureSpecimen: 'text-field-outlined',
    workbenchStory: 'text-field',
    mount: (container, tab, ctx) => {
      if (tab !== 'resumen') return;
      const disposers: Array<() => void> = [];
      const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en') || ctx.getLang?.() === 'en';
      const say = (es: string, en: string) => (isEn ? en : es);
      const locale = isEn ? 'en-IE' : 'es-ES';
      const one = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => root.querySelector<T>(selector);
      const all = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => Array.from(root.querySelectorAll<T>(selector));
      const on = <K extends keyof HTMLElementEventMap>(el: EventTarget | null | undefined, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
        if (!el) return;
        el.addEventListener(ev, fn as EventListener);
        disposers.push(() => el.removeEventListener(ev, fn as EventListener));
      };

      // Forms check themselves; each one says what happens when it is right
      all('[data-tf-extra]').forEach((field) => disposers.push(enhanceField(field)));
      all<HTMLFormElement>('form[data-tf-form]').forEach((form) => {
        disposers.push(enhanceForm(form));
        on(form, 'submit', (event) => {
          event.preventDefault();
          form.dispatchEvent(new CustomEvent('tf-ok'));
        });
      });
      const whenRight = (selector: string, run: () => void) => {
        const form = one(selector);
        form?.addEventListener('tf-ok', run);
        disposers.push(() => form?.removeEventListener('tf-ok', run));
      };

      // Hero: the same card creates an account or lets you in
      const hero = one<HTMLFormElement>('#cmp-tf-hero-form');
      const heroName = one<HTMLInputElement>('#cmp-tf-hero-name');
      const heroMail = one<HTMLInputElement>('#cmp-tf-hero-email');
      if (hero && heroName && heroMail) {
        let creating = true;
        on(one('#cmp-tf-hero-signin'), 'click', () => {
          creating = !creating;
          all('[data-tf-mode]', hero).forEach((el) => (el.hidden = (el.dataset.tfMode === 'new') !== creating));
          heroName.disabled = !creating;
          all('.mn-field', hero).forEach((field) => field.removeAttribute('data-mn-error'));
          (creating ? heroName : heroMail).focus();
        });
        whenRight('#cmp-tf-hero-form', () => showSnackbar(say(`Te hemos escrito a ${heroMail.value.trim()}`, `We have written to ${heroMail.value.trim()}`), { durationMs: 1800 }));
      }

      // Height of the fields
      const stage = one('#cmp-tf-var-stage');
      const heights = all<HTMLButtonElement>('[data-tf-density]');
      heights.forEach((button) =>
        on(button, 'click', () => {
          stage?.style.setProperty('--mn-density', button.dataset.tfDensity ?? '0');
          heights.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
        }),
      );

      whenRight('#cmp-sel-form', () => {
        const slotName = one<HTMLSelectElement>('#cmp-sel-val')?.selectedOptions[0]?.textContent ?? '';
        showSnackbar(say(`Entrega: ${slotName.toLowerCase()}`, `Delivery: ${slotName.toLowerCase()}`), { durationMs: 1600 });
      });

      // Numbers: the total follows the three fields
      const total = one('#cmp-num-total');
      const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' });
      const amounts = ['#cmp-num-eur', '#cmp-num-units', '#cmp-num-pct'].flatMap((id) => {
        const field = one(id);
        return field ? [enhanceNumberField(field, { onInput: () => add() })] : [];
      });
      disposers.push(...amounts);
      const add = () => {
        const [price = 0, units = 0, off = 0] = amounts.map((field) => field.getValue() ?? 0);
        if (total) total.textContent = money.format(price * units * (1 - off / 100));
      };
      add();

      // Color: the shop takes its tones from it
      const colorField = one('#cmp-col-main');
      const code = one<HTMLInputElement>('#cmp-col-hex');
      const shop = one('#cmp-col-preview');
      if (colorField && code && shop) {
        disposers.push(enhanceField(colorField));
        const swatch = one<HTMLInputElement>('input[type="color"]', colorField);
        const presets = all<HTMLButtonElement>('[data-col-preset]');
        const paint = () => {
          const color = code.value.trim().toUpperCase();
          if (!/^#[0-9A-F]{6}$/.test(color)) return;
          shop.style.setProperty('--mn-seed', color);
          presets.forEach((preset) => preset.setAttribute('aria-pressed', String(preset.dataset.colPreset === color)));
        };
        on(code, 'input', paint);
        presets.forEach((preset) =>
          on(preset, 'click', () => {
            code.value = preset.dataset.colPreset!;
            if (swatch) swatch.value = code.value;
            paint();
          }),
        );
        paint();
      }

      // Files: a list with the weight of each one
      const drop = one('#cmp-file-multi');
      const files = one<HTMLInputElement>('#cmp-file-multi-inp');
      const filesNote = one('#cmp-file-readout');
      const filesClear = one<HTMLButtonElement>('#cmp-file-clear-btn');
      const filesList = one('#cmp-file-list');
      if (drop && files && filesNote && filesClear && filesList) {
        disposers.push(enhanceField(drop));
        const empty = filesNote.textContent ?? '';
        const weight = (bytes: number) => {
          const [amount, unit] = bytes < 1024 * 1024 ? [bytes / 1024, 'KB'] : [bytes / 1024 / 1024, 'MB'];
          return `${amount.toLocaleString(locale, { maximumFractionDigits: 1 })} ${unit}`;
        };
        const list = () => {
          const chosen = Array.from(files.files ?? []);
          filesClear.hidden = !chosen.length;
          filesNote.textContent = chosen.length
            ? `${chosen.length} ${chosen.length === 1 ? say('foto', 'photo') : say('fotos', 'photos')} · ${weight(chosen.reduce((sum, file) => sum + file.size, 0))}`
            : empty;
          filesList.innerHTML = chosen.map((file) => `<span class="mn-chip" data-mn-variant="assist">${escapeText(file.name)} · ${weight(file.size)}</span>`).join('');
        };
        on(files, 'change', list);
        on(filesClear, 'click', () => {
          files.value = '';
          list();
          files.focus();
        });
      }

      // Passwords: the eye opens and closes. Its name stays, and `aria-pressed` says the rest
      all<HTMLButtonElement>('[data-mn-password-toggle]').forEach((button) =>
        on(button, 'click', () =>
          queueMicrotask(() => {
            button.innerHTML = icon(button.getAttribute('aria-pressed') === 'true' ? ICONS.visibilityOff : ICONS.visibility, 24);
          }),
        ),
      );

      // Formats while typing
      const formatted = (id: string, mask: string, help: string, ready: string) => {
        const input = one<HTMLInputElement>(id);
        const note = input?.closest('.mn-field')?.querySelector('[data-mn-helper-msg]');
        if (!input || !note) return;
        disposers.push(enhanceMaskedField(input, { mask, onInput: ({ complete }) => (note.textContent = complete ? ready : help) }));
      };
      formatted('#cmp-tf-phone', '000 000 000', say('Solo las cifras', 'Digits only'), say('Número completo', 'Number complete'));
      formatted('#cmp-tf-code', '>LL-0000', say('Dos letras y cuatro cifras', 'Two letters and four digits'), say('Código completo', 'Code complete'));

      // Autofill: the same signal the browser sends
      const saved = one<HTMLFormElement>('#cmp-af-form');
      if (saved) {
        const inputs = all<HTMLInputElement>('input', saved);
        const tint = () =>
          inputs.forEach((input) => {
            const field = input.closest<HTMLElement>('.mn-field')!;
            one('.mn-field-box', field)!.style.boxShadow = field.hasAttribute('data-mn-autofilled') ? '0 0 0 100vmax var(--mn-color-primary-container) inset' : '';
          });
        const fill = (on: boolean) => {
          inputs.forEach((input, i) => {
            input.value = on ? [say('nora@tallerbruma.es', 'nora@brumastudio.dev'), 'bruma-access-42'][i]! : '';
            if (!on) input.dispatchEvent(new Event('input', { bubbles: true }));
            else if (typeof AnimationEvent === 'function') input.dispatchEvent(new AnimationEvent('animationstart', { animationName: 'mn-autofill-start' }));
          });
          tint();
          all('[data-af-face]', saved).forEach((face) => (face.hidden = (face.dataset.afFace === 'filled') !== on));
        };
        on(one('#cmp-af-sim-btn'), 'click', () => fill(true));
        on(one('#cmp-af-clear-btn'), 'click', () => fill(false));
        inputs.forEach((input) => on(input, 'input', tint));
      }

      // The whole order
      const order = one<HTMLFormElement>('#cmp-ff-demo-form');
      const placed = one('#cmp-ff-done');
      if (order && placed) {
        const flip = (done: boolean) => {
          order.hidden = done;
          placed.hidden = !done;
        };
        whenRight('#cmp-ff-demo-form', () => {
          one('#cmp-ff-status')!.textContent = one<HTMLInputElement>('#cmp-ff-mail')!.value.trim();
          flip(true);
          one('button', placed)?.focus();
        });
        on(one('button', placed), 'click', () => {
          order.reset();
          flip(false);
          one('#cmp-ff-user')?.focus();
        });
      }

      return () => {
        for (const d of disposers) d();
      };
    },
  },
  {
    slug: 'combobox',
    title: 'Combobox',
    category: 'Entradas de texto',
    icon: ICONS.search,
    summary: 'Un campo con su lista: escribe unas letras y elige entre lo que coincide.',
    keywords: ['combobox', 'select', 'autocomplete', 'listbox', 'option', 'highlight', 'multiple', 'chips', 'mobile-sheet', 'mn-combobox', 'filled', 'outlined', 'filter'],
    elements: ['mn-combobox'],
    cssModule: 'select.min.css',
    cardPreview: `
      <div class="mn-stack" style="inline-size: 192px; gap: 5px; pointer-events: none">
        <div class="mn-field" data-mn-variant="filled" style="padding-block-start: 0">
          <div class="mn-field-box" style="min-block-size: 40px; padding-inline: 10px; gap: 6px">
            ${icon(ICONS.search, 16)}
            <span class="mn-body-small">Ma</span>
          </div>
        </div>
        <div class="mn-listbox" data-mn-open style="position: static; min-inline-size: 0; padding: 4px; gap: 2px; border-radius: 14px; box-shadow: none; border: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 70%, transparent); opacity: 1; scale: 1">
          <div class="mn-option" aria-selected="true" style="min-block-size: 28px; padding-inline: 10px; font-size: 12px"><span><strong>Ma</strong>drid</span>${icon(ICONS.check, 13)}</div>
          <div class="mn-option" style="min-block-size: 28px; padding-inline: 10px; font-size: 12px"><span><strong>Má</strong>laga</span></div>
        </div>
      </div>
    `,
    heroPreview: `
      <div class="doc-mini-app doc-mini-app--compact" style="max-inline-size: 352px; border-radius: 26px">
        <div style="padding: 10px 10px 0"><div class="doc-mini-media" style="block-size: 132px; border-radius: 18px">${mediaImg('botanicalStudio', '', { eager: true })}</div></div>
        <div class="mn-stack" style="gap: 14px; padding: 16px 22px 20px">
          <span class="mn-stack" style="gap: 2px"><span class="mn-headline-small">Sala Botánica</span><span class="mn-body-medium mn-text-muted">Sábado, 20:30</span></span>
          ${textField('Comensales', { id: 'cmp-cx-hero-party', filled: true, control: '<select data-own class="mn-field-input"><option>2 personas</option><option selected>4 personas</option><option>6 personas</option></select>' })}
          ${combo('Zona', ZONES, ['Terraza'], { id: 'cmp-cx-hero-zone' })}
          <div class="mn-row" style="justify-content: flex-end">${plainButton('Reservar', 'filled', 'type="button" id="cmp-cx-hero-book"')}</div>
        </div>
      </div>
    `,
    overview: {
      introLead: 'Un combobox junta un campo y una lista. Sirve para elegir entre muchas opciones sin recorrerlas todas.',
      introFigure: {
        preview: `<div aria-hidden="true" inert class="mn-stack" style="inline-size: min(300px, 100%); gap: 6px; margin-inline: auto">${textField('Ciudad', { filled: true, value: 'ma', lead: ICONS.search })}${openList([`${hit('Ma')}drid`, `${hit('Má')}laga`, `Pal${hit('ma')}`, `Sala${hit('ma')}nca`], 0)}</div>`,
        caption: 'Con dos letras, la lista ya solo enseña cuatro ciudades y marca lo que coincide.',
      },
      highlights: [
        'La lista se acorta mientras se escribe, con o sin tildes.',
        'Se puede elegir una opción o varias.',
        'El cursor no sale del campo: con las flechas se recorre la lista.',
        'En el móvil, la lista puede subir desde la parte de abajo.',
      ],
      examples: [
        {
          id: 'cx-variantes',
          title: 'Tipos',
          description: 'Tiene los mismos estilos que un campo de texto; la lista es igual en los dos.',
          preview: `<div id="cmp-cx-var-stage" class="doc-board">${numbered([
            combo('Zona', ZONES, ['Terraza'], { id: 'cmp-cx-var-1' }),
            combo('Zona', ZONES, ['Terraza'], { id: 'cmp-cx-var-2', filled: false }),
            `<div aria-hidden="true" inert class="mn-stack" style="gap: 4px; inline-size: 100%">${textField('Zona', { filled: true, value: 'Terraza' })}${openList(['Terraza', 'Salón', 'Barra']).replace('class="mn-option"', 'class="mn-option" aria-selected="true"')}</div>`,
          ])}</div>`,
          legend: [
            { num: 1, label: 'Relleno', detail: '· destaca más' },
            { num: 2, label: 'Con borde', detail: '· más ligero' },
            { num: 3, label: 'Abierto', detail: '· la lista cuelga, tan ancha como el campo' },
          ],
          controls: optionGroup('Altura', 'data-cx-density', [['0', 'Normal'], ['-1', 'Media'], ['-2', 'Compacta']]),
          code: `<mn-combobox name="area" label="Zona" value="terrace" variant="filled" clearable>
  <div role="option" data-mn-value="terrace">Terraza</div>
  <div role="option" data-mn-value="hall">Salón</div>
  <div role="option" data-mn-value="bar">Barra</div>
</mn-combobox>

<mn-combobox name="area" label="Zona" value="terrace" clearable>...</mn-combobox>`,
        },
        {
          id: 'cx-autocomplete',
          title: 'Búsqueda',
          description: 'Borra la ciudad y escribe «ma»: quedan las que lo llevan, con las letras marcadas.',
          preview: appCard(
            `${cardHead('¿Dónde cenamos?')}
            ${combo('Ciudad', CITIES, ['Madrid'], { id: 'cmp-cx-single-in', lead: ICONS.place, combo: 'id="cmp-cx-single"', empty: 'Aún no hay mesas ahí' })}
            <span class="mn-body-medium mn-text-muted" id="cmp-cx-single-out" role="status" style="padding-inline: 4px"></span>`,
            { width: 420, padding: '22px 24px', gap: 12 },
          ),
          controls: optionGroup('Coincide', 'data-cx-filter', [['contains', 'En cualquier parte'], ['starts-with', 'Solo al principio']]),
          code: `<!-- Con filter-mode="starts-with", solo al principio -->
<mn-combobox name="city" label="Ciudad" value="mad" require-selection clearable>
  <div role="option" data-mn-value="mad">Madrid</div>
  <div role="option" data-mn-value="agp">Málaga</div>
  <div role="option" data-mn-value="svq">Sevilla</div>
  <div data-mn-empty>Aún no hay mesas ahí</div>
</mn-combobox>`,
        },
        {
          id: 'cx-multi-sheet',
          title: 'Varias opciones',
          description: 'Marca las que hagan falta: la lista sigue abierta y cada una aparece debajo.',
          preview: appCard(
            `${cardHead('Avisar a la cocina', 'Mesa para 4, sábado a las 20:30')}
            <div class="mn-row" style="gap: 12px; flex-wrap: nowrap; align-items: center">${combo('Alergias', ['Frutos secos', 'Gluten', 'Huevo', 'Lactosa', 'Marisco', 'Pescado', 'Soja'], ['Frutos secos', 'Marisco'], { id: 'cmp-cx-multi-in', many: true, combo: 'id="cmp-cx-multi"' }).replace('inline-size: 100%; min-inline-size: 0', 'flex: 1 1 auto; min-inline-size: 0')}${marker(1)}</div>
            <div class="mn-row" style="gap: 12px; flex-wrap: nowrap; align-items: center"><div class="mn-stack" style="flex: 1 1 auto; min-inline-size: 0; min-block-size: 32px; justify-content: center"><div id="cmp-cx-multi-chips" class="mn-chip-set" aria-label="Elegidas" data-mn-manual></div><span id="cmp-cx-multi-none" class="mn-body-medium mn-text-muted" hidden>Ninguna</span></div>${marker(2)}</div>`,
            { width: 480, padding: '22px 24px', gap: 14 },
          ),
          legend: [
            { num: 1, label: 'Campo', detail: '· en el móvil, la lista sube desde abajo' },
            { num: 2, label: 'Elegidas', detail: '· la cruz quita una sin abrir la lista' },
          ],
          code: `<!-- En el móvil, mobile-sheet sube la lista desde abajo -->
<mn-combobox name="allergies" label="Alergias" multiple mobile-sheet>
  <div role="option" data-mn-value="nuts">Frutos secos</div>
  <div role="option" data-mn-value="gluten">Gluten</div>
  <div role="option" data-mn-value="shellfish">Marisco</div>
</mn-combobox>`,
        },
        {
          id: 'cx-estados',
          title: 'Estados',
          description: 'Elige una zona en el segundo y el aviso desaparece.',
          preview: numbered([
            combo('Zona', ZONES, ['Salón'], { id: 'cmp-cx-st-1', help: 'La terraza no tiene techo' }),
            combo('Zona', ZONES, [], { id: 'cmp-cx-st-2', help: 'La terraza no tiene techo', error: 'Elige una zona para reservar', wrong: true, combo: 'id="cmp-cx-state-zone"' }),
            combo('Zona', ZONES, ['Terraza'], { id: 'cmp-cx-st-3', clear: false, input: 'disabled', help: 'Es la única libre' }),
          ]),
          legend: [
            { num: 1, label: 'En reposo', detail: '· con su línea de ayuda' },
            { num: 2, label: 'Con error', detail: '· dice qué falta' },
            { num: 3, label: 'Deshabilitado', detail: '· enseña lo elegido, sin abrirse' },
          ],
          code: `<form data-mn-validate>
  <mn-combobox name="area" label="Zona" value="hall" helper="La terraza no tiene techo">
    ...
  </mn-combobox>

  <!-- Si falta, el campo lo dice al enviar el formulario -->
  <mn-combobox name="area" label="Zona" required>...</mn-combobox>

  <mn-combobox name="area" label="Zona" value="terrace" disabled>...</mn-combobox>
</form>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Para listas largas',
          caption: 'Entre cien ciudades, escribir dos letras ahorra mucho camino.',
          preview: bookingScene(`${textField('Ciudad', { filled: true, value: 'sa' })}${openList([`${hit('Sa')}lamanca`, `${hit('Sa')}ntander`], 0)}`),
        },
        {
          kind: 'dont',
          title: 'Para dos opciones',
          caption: 'No hay nada que buscar: dos botones van más rápido.',
          preview: bookingScene(`${textField('Turno', { filled: true })}${openList(['Comida', 'Cena'], 0)}`),
        },
        {
          kind: 'do',
          title: 'Si no hay nada, dilo',
          caption: 'Se entiende que el campo funciona y se puede probar otra cosa.',
          preview: bookingScene(`${textField('Ciudad', { filled: true, value: 'Cuenca' })}<div class="mn-listbox" data-mn-open style="position: static; min-inline-size: 0; inline-size: 100%; margin: 0; opacity: 1; scale: 1"><div data-mn-empty>Aún no hay mesas en Cuenca</div></div>`),
        },
        {
          kind: 'dont',
          title: 'Quedarse en silencio',
          caption: 'Sin lista ni aviso, parece que se ha estropeado.',
          preview: bookingScene(textField('Ciudad', { filled: true, value: 'Cuenca' })),
        },
        {
          kind: 'do',
          title: 'Lo elegido, a la vista',
          caption: 'Cada opción se lee entera y se quita de un toque.',
          preview: bookingScene(`${textField('Alergias', { filled: true, value: 'Frutos secos, Marisco, Gluten' })}<div class="mn-row" style="gap: 8px; flex-wrap: wrap; padding-block-start: 8px">${['Frutos secos', 'Marisco', 'Gluten'].map(goneChip).join('')}</div>`),
        },
        {
          kind: 'caution',
          title: 'Muchas en una sola línea',
          caption: 'Las últimas no caben y nadie sabe si están marcadas.',
          preview: bookingScene(textField('Alergias', { filled: true, value: 'Frutos secos, Marisco, Gluten, Lactosa' }).replace('class="mn-field-input"', 'class="mn-field-input" style="text-overflow: ellipsis"')),
        },
      ],
    },
    develop: {
      intro: 'Un campo de texto con su lista. Las opciones van dentro, y el formulario recibe el valor de la elegida.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-combobox name="city" label="Ciudad" value="mad" clearable>
  <div role="option" data-mn-value="mad">Madrid</div>
  <div role="option" data-mn-value="lpz">La Paz</div>
</mn-combobox>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<div class="mn-combobox" data-mn-name="city" data-mn-value="mad">
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="city" class="mn-field-input" placeholder=" ">
      <label class="mn-field-label" for="city">Ciudad</label>
      <button type="button" class="mn-button mn-icon-button" data-mn-clear aria-label="Borrar">
        <svg>...</svg>
      </button>
    </div>
  </div>
  <div class="mn-listbox">
    <div class="mn-option" data-mn-value="mad">Madrid</div>
    <div class="mn-option" data-mn-value="lpz">La Paz</div>
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceCombobox } from '@moni-labs/ui';

const city = enhanceCombobox(element, {
  requireSelection: true,
  onChange: ({ value, label }) => showTrips(value),
});

city.setValue('lpz');
city.getValue(); // 'lpz'`,
        },
      ],
      examples: [
        {
          title: 'Varias a la vez',
          description: 'Cada una se envía con el mismo nombre, como en un `<select multiple>`.',
          lang: 'HTML',
          code: `<form action="/trips">
  <mn-combobox name="city" label="Ciudades" multiple>
    <div role="option" data-mn-value="mad">Madrid</div>
    <div role="option" data-mn-value="lpz">La Paz</div>
  </mn-combobox>
</form>

<!-- /trips?city=mad&city=lpz -->`,
        },
        {
          title: 'Solo lo que hay en la lista',
          description: 'Con `require-selection`, cualquier otro texto se deshace al salir. Con `required`, no se envía vacío.',
          lang: 'HTML',
          code: `<form data-mn-validate>
  <mn-combobox name="city" label="Ciudad" require-selection required>...</mn-combobox>
</form>`,
        },
        {
          title: 'Opciones que llegan del servidor',
          description: 'Con `filter-mode="none"`, la lista enseña lo que tú le pongas. Mientras llega, `loading` lo dice.',
          lang: 'JS',
          code: `const city = document.querySelector('mn-combobox');

city.addEventListener('input', async (event) => {
  const text = event.target.value;
  city.loading = true;
  const found = await search(text);
  if (event.target.value !== text) return; // ya se ha escrito otra cosa
  city.options = found; // [{ value: 'mad', label: 'Madrid' }]
  city.loading = false;
});`,
        },
        {
          title: 'En React',
          lang: 'TSX',
          code: `import { Combobox } from '@moni-labs/ui-react';
import { useState } from 'react';

const cities = [
  { value: 'mad', label: 'Madrid' },
  { value: 'lpz', label: 'La Paz' },
];

export function Destination() {
  const [city, setCity] = useState('mad');

  return (
    <Combobox
      name="city"
      label="Ciudad"
      options={cities}
      value={city}
      onChange={(event) => setCity(event.detail.value)}
      clearable
    />
  );
}`,
        },
        {
          title: 'En Vue',
          lang: 'VUE',
          code: `<script setup lang="ts">
import { Combobox } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const city = ref('mad');
const cities = [
  { value: 'mad', label: 'Madrid' },
  { value: 'lpz', label: 'La Paz' },
];
</script>

<template>
  <Combobox v-model="city" name="city" label="Ciudad" :options="cities" clearable />
</template>`,
        },
      ],
      attributes: [
        { name: '.mn-combobox', type: 'clase', description: 'El campo y su lista, juntos.' },
        { name: 'data-mn-name', type: 'texto', description: 'En `.mn-combobox`. El nombre en el formulario.' },
        { name: 'data-mn-value', type: 'texto', description: 'En `.mn-combobox`, el valor elegido. En `.mn-option`, lo que se envía al elegirla; sin él, su texto.' },
        { name: 'data-mn-filter-mode', type: '"contains" | "starts-with" | "none"', defaultVal: '"contains"', description: 'En `.mn-combobox`. Qué enseña la lista al escribir. Con `none`, lo decide tu página.' },
        { name: 'data-mn-require-selection', type: 'booleano', description: 'En `.mn-combobox`. Solo valen las opciones: al salir se deshace cualquier otro texto.' },
        { name: 'data-mn-multiple', type: 'booleano', description: 'En `.mn-combobox`. Se pueden elegir varias.' },
        { name: 'data-mn-auto-activate', type: 'booleano', description: 'En `.mn-combobox`. Al escribir, la primera que coincide queda señalada, lista para Enter.' },
        { name: 'data-mn-mobile-sheet', type: 'booleano', description: 'En `.mn-combobox`. En ventanas de menos de 600px, la lista sube desde abajo.' },
        { name: 'data-mn-clear', type: 'atributo', description: 'En un botón del campo: lo vacía. No se ve mientras no hay nada que borrar.' },
        { name: '.mn-listbox', type: 'clase', description: 'La lista. Con `aria-busy="true"`, sus opciones están en camino.' },
        { name: '.mn-option', type: 'clase', description: 'Una opción. Con `aria-selected="true"` empieza elegida; con `aria-disabled="true"` se ve, pero no se elige.' },
        { name: 'data-mn-empty', type: 'atributo', description: 'En un elemento de la lista: lo que se lee cuando nada coincide. Si no está, se crea.' },
      ],
      jsApi: [
        {
          name: 'enhanceCombobox(el, options?)',
          type: 'ComboboxHandle',
          description:
            'Opciones: `filterMode`, `requireSelection`, `autoActivate`, `multiple`, `mobileSheet`, `value`, `name`, `onChange` y `onOpenChange`. Devuelve cómo quitarlo, con `getValue()`, `getValues()` y `setValue(value)`.',
        },
      ],
      events: [
        { name: 'change', type: 'CustomEvent<ComboboxDetail>', description: 'Se ha elegido, quitado o borrado algo: `{ value, label, values, labels }`. Lo que acaba de cambiar y todo lo elegido.' },
        { name: 'openchange', type: 'CustomEvent<OpenDetail>', description: 'La lista se ha abierto o cerrado: `{ open }`. No sube por la página.' },
      ],
      notes: [
        'Sin `require-selection`, un texto que no está en la lista también es un valor.',
        'Cambiar el valor desde el código no lanza `change`.',
        'Las opciones se pueden añadir, cambiar o quitar en cualquier momento. Lo que se está escribiendo no se toca.',
        'Si importas el CSS por componentes: `select.min.css` y `field.min.css`.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un combobox',
        caption: 'El campo donde se escribe y la lista que cuelga de él.',
        markup: `
          <svg viewBox="0 8 680 248" role="img" aria-label="Partes del combobox: campo, botón de borrar, lista, opción elegida y letras que coinciden">
            <rect x="176" y="24" width="328" height="56" rx="16" fill="var(--mn-color-surface-container)"/>
            <rect x="177.5" y="25.5" width="325" height="53" rx="14.5" fill="none" stroke="var(--mn-color-primary)" stroke-width="3"/>
            <text x="192" y="44" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="11.5" font-weight="600">Ciudad</text>
            <text x="192" y="66" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="15.5">Ma</text>
            <path d="M471 47 L481 57 M481 47 L471 57" stroke="var(--mn-color-on-surface-variant)" stroke-width="2" stroke-linecap="round"/>
            <rect x="176" y="84" width="328" height="156" rx="16" fill="var(--mn-color-surface-container)" stroke="var(--mn-color-outline-variant)"/>
            <rect x="180" y="88" width="320" height="48" rx="12" fill="var(--mn-color-tertiary-container)"/>
            <text x="194" y="117" fill="var(--mn-color-on-tertiary-container)" font-family="var(--mn-font-plain)" font-size="15">Madrid</text>
            <rect x="192" y="149" width="25" height="25" rx="4" fill="var(--mn-color-primary-container)"/>
            <text x="194" y="167" fill="var(--mn-color-on-primary-container)" font-family="var(--mn-font-plain)" font-size="15">Má</text>
            <text x="217.5" y="167" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="15">laga</text>
            <rect x="215" y="199" width="25" height="25" rx="4" fill="var(--mn-color-primary-container)"/>
            <text x="194" y="217" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="15">Pal</text>
            <text x="216" y="217" fill="var(--mn-color-on-primary-container)" font-family="var(--mn-font-plain)" font-size="15">ma</text>
            <g stroke="var(--mn-color-outline)" stroke-width="1.2"><path d="M138 52H176M490 52H542M504 212H542M138 112H180M138 162H190"/></g>
            ${svgCallout(126, 52, 1)}${svgCallout(554, 52, 2)}${svgCallout(554, 212, 3)}${svgCallout(126, 112, 4)}${svgCallout(126, 162, 5)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Campo', detail: '· 56px de alto' },
          { num: 2, label: 'Botón de borrar', detail: '· solo si hay algo que borrar' },
          { num: 3, label: 'Lista', detail: '· tan ancha como el campo' },
          { num: 4, label: 'Opción elegida', detail: '· 48px de alto' },
          { num: 5, label: 'Letras que coinciden', detail: '· sobre un color más vivo' },
        ],
      },
      measurements: [
        { property: 'Altura del campo', tokenOrAttr: '--mn-density', value: '56px', note: '52px con densidad -1 y 48px con densidad -2' },
        { property: 'Distancia del campo a la lista', tokenOrAttr: '.mn-listbox', value: '4px' },
        { property: 'Ancho de la lista', tokenOrAttr: '.mn-listbox', value: 'el del campo', note: '180px como mínimo' },
        { property: 'Altura máxima de la lista', tokenOrAttr: '.mn-listbox', value: '280px', note: 'A partir de ahí se desplaza' },
        { property: 'La lista en el móvil, desde abajo', tokenOrAttr: 'data-mn-mobile-sheet', value: '70%', note: 'De la altura de la ventana, como máximo' },
        { property: 'Altura de una opción', tokenOrAttr: '.mn-option', value: '48px', note: 'Con menos densidad, 44px como mínimo' },
        { property: 'Entre una opción y otra', tokenOrAttr: '.mn-listbox', value: '2px', note: 'Y 4px hasta el borde de la lista' },
      ],
      tokens: [
        { property: 'Lista', tokenOrAttr: '--mn-color-surface-container', value: 'color' },
        { property: 'Opción elegida', tokenOrAttr: '--mn-color-tertiary-container / --mn-color-on-tertiary-container', value: 'fondo / texto' },
        { property: 'Letras que coinciden', tokenOrAttr: '--mn-color-primary-container / --mn-color-on-primary-container', value: 'fondo / texto' },
        { property: 'Aviso de que no hay nada', tokenOrAttr: '--mn-color-on-surface-variant', value: 'color' },
        { property: 'Esquinas del campo', tokenOrAttr: '--mn-field-radius', value: '16px' },
        { property: 'Esquinas de la lista', tokenOrAttr: '--mn-shape-lg', value: '16px', note: 'Las de arriba, 28px si sube desde abajo' },
        { property: 'Esquinas de una opción', tokenOrAttr: '--mn-shape-xs', value: '4px', note: 'La primera, la última y la elegida: 12px' },
        { property: 'Sombra de la lista', tokenOrAttr: '--mn-elevation-3', value: 'sombra' },
      ],
      states: [
        { property: 'Al pasar el cursor o con las flechas', tokenOrAttr: '--mn-state-hover', value: '8%', note: 'Del color del texto, sobre la opción' },
        { property: 'Al pulsar', tokenOrAttr: '--mn-state-press', value: '10%' },
        { property: 'Con un error', tokenOrAttr: '--mn-color-error', value: 'color', note: 'El borde, el nombre y el aviso' },
        { property: 'Opción apagada', tokenOrAttr: 'aria-disabled="true"', value: '38%', note: 'De opacidad' },
        { property: 'Al abrirse', tokenOrAttr: '--mn-motion-spatial-fast', value: '326ms', note: 'La lista crece desde el campo' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Letras', action: 'La lista se queda con lo que coincide.' },
        { keys: '↑ / ↓', action: 'Abre la lista y va de una opción a otra. Empieza por la elegida.' },
        { keys: 'Enter', action: 'Elige la opción señalada. Si no hay ninguna, cierra la lista y deja el texto.' },
        { keys: 'Escape', action: 'Cierra la lista. También Alt + ↑.' },
        { keys: 'Tabulador', action: 'Cierra la lista y sigue por la página.' },
      ],
      focus: [
        'El foco no sale del campo, tampoco con la lista abierta.',
        'Al elegir o al borrar sigue en él.',
      ],
      aria: [
        {
          part: 'Campo',
          role: 'combobox',
          attributes: 'aria-expanded, aria-controls, aria-activedescendant, aria-autocomplete, aria-describedby, aria-invalid',
          state: 'Dice qué opción está señalada, la ayuda y el aviso',
        },
        { part: 'Lista', role: 'listbox', attributes: 'aria-labelledby, aria-multiselectable, aria-busy', state: 'Se llama como el campo' },
        { part: 'Opción', role: 'option', attributes: 'aria-selected, aria-disabled' },
        { part: 'Aviso de que no hay nada', role: 'status', attributes: 'data-mn-empty' },
      ],
      touchAndContrast: [
        'Las opciones miden 48 píxeles de alto, y nunca menos de 44.',
        'La elegida se nota también por su forma, no solo por el color.',
        'Con colores forzados, la lista lleva un borde y la opción señalada, un contorno.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la lista aparece y se va sin moverse, con un fundido corto.',
      verified: [
        'Las teclas, el puntero, el foco y el formulario, en Chrome, Firefox y Safari (scripts/browser-checks/controls.ts).',
        'Abierto y cerrado, con axe, en claro, oscuro y colores del sistema (scripts/qa-a11y.ts).',
        'Al escribir se anuncia cuántas opciones quedan, o que no hay ninguna.',
        'Las letras marcadas no parten el texto de la opción: se lee entera.',
      ],
      considerations: [
        'El campo necesita un nombre: `label` en la etiqueta, o `.mn-field-label` dentro del campo.',
        'Con varias opciones, enseña cada una fuera del campo: así se quita una sin abrir la lista.',
      ],
    },
    knownIssues: [
      'Firefox marca las letras que coinciden desde la versión 140. En las anteriores filtra igual, sin marcarlas.',
    ],
    captureSpecimen: 'combobox',
    workbenchStory: 'combobox',
    mount: (container, tab, ctx) => {
      if (tab !== 'resumen') return;
      const disposers: Array<() => void> = [];
      const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en') || ctx.getLang?.() === 'en';
      const say = (es: string, en: string) => (isEn ? en : es);
      const one = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => root.querySelector<T>(selector);
      const all = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => Array.from(root.querySelectorAll<T>(selector));
      const on = <K extends keyof HTMLElementEventMap>(el: EventTarget | null | undefined, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
        if (!el) return;
        el.addEventListener(ev, fn as EventListener);
        disposers.push(() => el.removeEventListener(ev, fn as EventListener));
      };

      // Every combobox: its settings live in its attributes
      const mounted = new Map<HTMLElement, ReturnType<typeof enhanceCombobox>>();
      const mount = (box: HTMLElement, setup: Parameters<typeof enhanceCombobox>[1] = {}) => {
        mounted.get(box)?.();
        const handle = enhanceCombobox(box, setup);
        mounted.set(box, handle);
        return handle;
      };
      all('[data-cx]').forEach((box) => mount(box));
      disposers.push(() => mounted.forEach((stop) => stop()));

      // Hero: the button says what is being booked
      const party = one<HTMLSelectElement>('#cmp-cx-hero-party');
      const zone = one<HTMLInputElement>('#cmp-cx-hero-zone');
      on(one('#cmp-cx-hero-book'), 'click', () => {
        const people = party?.selectedOptions[0]?.textContent ?? '';
        const where = zone?.value.trim() || say('en cualquier zona', 'in any area');
        showSnackbar(say(`Mesa reservada: ${people}, ${where.toLowerCase()}`, `Table booked: ${people}, ${where.toLowerCase()}`), { durationMs: 1800 });
      });

      const stage = one('#cmp-cx-var-stage');
      const heights = all<HTMLButtonElement>('[data-cx-density]');
      heights.forEach((button) =>
        on(button, 'click', () => {
          stage?.style.setProperty('--mn-density', button.dataset.cxDensity ?? '0');
          heights.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
        }),
      );

      // Search: tables free in the chosen city
      const search = one('#cmp-cx-single');
      const city = one<HTMLInputElement>('#cmp-cx-single-in');
      const tables = one('#cmp-cx-single-out');
      if (search && city && tables) {
        const names = all('.mn-option', search).map((option) => (option.textContent ?? '').trim());
        const count = () => {
          const i = names.indexOf(city.value.trim());
          tables.textContent = i < 0 ? say('Elige una ciudad para ver las mesas', 'Choose a city to see the tables') : say(`${((i * 7) % 11) + 3} mesas libres esta noche`, `${((i * 7) % 11) + 3} tables free tonight`);
        };
        on(city, 'change', count);
        on(city, 'input', count);
        count();
        const modes = all<HTMLButtonElement>('[data-cx-filter]');
        modes.forEach((button) =>
          on(button, 'click', () => {
            modes.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
            mount(search, { filterMode: button.dataset.cxFilter as 'contains' | 'starts-with' });
          }),
        );
      }

      // Several answers: one chip each
      const many = one('#cmp-cx-multi');
      const chips = one('#cmp-cx-multi-chips');
      const none = one('#cmp-cx-multi-none');
      if (many && chips && none) {
        const draw = (labels: readonly string[]) => {
          none.hidden = labels.length > 0;
          chips.innerHTML = labels
            .map((text) => {
              const label = escapeText(text);
              return `<span class="mn-chip" data-mn-variant="input" data-mn-value="${label}"><span>${label}</span><button type="button" class="mn-chip-remove" aria-label="${say('Quitar', 'Remove')} ${label}">${icon(ICONS.close, 18)}</button></span>`;
            })
            .join('');
        };
        const allergies = mount(many, { onChange: ({ labels }) => draw(labels) });
        disposers.push(
          enhanceChipSet(chips, {
            onRemove: ({ value }) => {
              const left = allergies.getValues().filter((name) => name !== value);
              allergies.setValue(left);
              none.hidden = left.length > 0;
            },
          }),
        );
        draw(allergies.getValues());
      }

      // The error goes away as soon as there is an answer
      const wrong = one('#cmp-cx-state-zone');
      on(wrong, 'change', () => {
        const input = one<HTMLInputElement>('input', wrong!)!;
        one('.mn-field', wrong!)!.toggleAttribute('data-mn-error', !input.value);
        input.setAttribute('aria-invalid', String(!input.value));
      });

      return () => {
        for (const d of disposers) d();
      };
    },
  },
  {
    slug: 'search',
    title: 'Búsqueda',
    category: 'Entradas de texto',
    icon: ICONS.search,
    summary: 'Para encontrar algo por una palabra: una barra, lo reciente y los resultados al escribir.',
    keywords: ['search', 'search-bar', 'search-view', 'busqueda', 'dialog', 'modal', 'fullscreen', 'historial', 'recent', 'clear', 'suggestions', 'filtrar', 'resultados', 'enhanceSearchView', 'mn-search-bar', 'mn-search-view'],
    cssModule: 'search.min.css',
    cardPreview: `
      <div class="mn-search-bar" aria-hidden="true" style="inline-size: 232px; min-block-size: 48px; padding-inline: 14px 10px; gap: 8px; pointer-events: none; background: var(--doc-demo-card)">
        ${icon(ICONS.search, 20)}
        <span class="mn-body-medium mn-text-muted" style="flex: 1 1 auto">Buscar correo</span>
        <span style="inline-size: 28px; block-size: 28px; border-radius: 50%; overflow: hidden; flex-shrink: 0; display: block">${mediaImg('portraitStudio1', '')}</span>
      </div>
    `,
    heroPreview: heroPhone(searchView('cmp-sr-hero', mailRows(MAILS, true), { lead: icon(ICONS.menu, 24), end: accountPhoto(true) }), { rise: true, live: true, width: 340, height: 430, padding: '8px 12px 0' }),
    overview: {
      introLead: 'La búsqueda encuentra algo por una palabra. Empieza en una barra y se abre en una vista con lo reciente y los resultados.',
      introFigure: {
        preview: `<div aria-hidden="true" inert class="mn-search-view" style="inline-size: min(312px, 100%); margin-inline: auto"><div class="mn-search-view-header">${icon(ICONS.arrowBack, 24)}<span class="mn-body-large" style="flex: 1 1 auto">lisb</span>${icon(ICONS.close, 24)}</div><div class="mn-search-view-results" style="min-block-size: 0">${stillMail(0, `Billetes a ${hit('Lisb')}oa`)}${stillMail(2, `Tu habitación en ${hit('Lisb')}oa`)}</div></div>`,
        caption: 'Cuatro letras bastan: quedan los dos correos del viaje, con la palabra marcada.',
      },
      highlights: [
        'El texto de la barra dice dónde se busca.',
        'Antes de escribir, enseña las últimas búsquedas.',
        'Los resultados cambian con cada letra, con o sin tildes.',
        'En el móvil, la vista ocupa toda la pantalla.',
      ],
      examples: [
        {
          id: 'sr-bar-configs',
          title: 'Contenido',
          description: 'Delante va un icono; al final caben una foto o hasta dos acciones.',
          preview: `<div id="cmp-sr-bars" class="doc-board">${numbered(
            [
              searchBar(),
              searchBar({ lead: icon(ICONS.menu, 24), end: accountPhoto() }),
              searchBar({ end: `${icon(ICONS.mic, 24)}${icon(ICONS.camera, 24)}` }),
              searchBar({ lead: icon(ICONS.arrowBack, 24), value: 'Lisboa' }),
            ],
            2,
            270,
          )}</div>`,
          legend: [
            { num: 1, label: 'Lupa', detail: '· la barra más sencilla' },
            { num: 2, label: 'Menú y foto', detail: '· para lo alto de una app' },
            { num: 3, label: 'Dos acciones', detail: '· buscar con la voz o con una foto' },
            { num: 4, label: 'Con texto', detail: '· la cruz lo borra de un toque' },
          ],
          controls: `<div class="mn-row" style="gap: 12px 24px; flex-wrap: wrap">${optionGroup('Altura', 'data-sr-density', [['0', 'Normal'], ['-1', 'Media'], ['-2', 'Compacta']])}${optionGroup('Estado', 'data-sr-off', [['on', 'Activa'], ['off', 'Deshabilitada']])}</div>`,
          code: `<label class="mn-search-bar">
  <svg aria-hidden="true">…</svg>
  <input type="search" placeholder="Buscar en el correo" aria-label="Buscar en el correo" />
  <button type="button" class="mn-button mn-icon-button" data-mn-size="s" data-mn-clear aria-label="Borrar búsqueda">×</button>
  <span class="mn-search-bar-avatar" aria-hidden="true"><img src="avatar.webp" alt="" /></span>
</label>`,
        },
        {
          id: 'sr-bar-view',
          title: 'Resultados',
          description: 'Escribe «lisboa»: se quedan los correos que la nombran, con la palabra marcada.',
          preview: appCard(searchView('cmp-sr-live', mailRows(MAILS.slice(0, 5)), { height: 304 }), { width: 520, padding: '20px', gap: 0 }),
          code: `<div class="mn-search-view">
  <div class="mn-search-view-header">
    <svg aria-hidden="true">…</svg>
    <input type="search" placeholder="Buscar en el correo" aria-label="Buscar en el correo" />
    <button type="button" class="mn-button mn-icon-button" data-mn-clear aria-label="Borrar búsqueda">×</button>
  </div>
  <div class="mn-search-view-results">
    <a class="mn-list-item" href="/correo/1">
      <span class="mn-list-item-body">
        <span class="mn-list-item-headline">Marta Gómez</span>
        <span class="mn-list-item-supporting">Billetes a Lisboa</span>
      </span>
    </a>
    <!-- Las demás filas -->
    <div data-mn-empty>Ningún correo</div>
  </div>
</div>`,
        },
        {
          id: 'sr-view-docked',
          title: 'Vista de búsqueda',
          description: 'Vacía enseña lo último que se buscó; al escribir, lo cambia por los resultados.',
          preview: searchView('cmp-sr-view', `${recentList}${mailRows()}`, { height: 236, style: 'inline-size: min(520px, 100%); margin-inline: auto' }),
          controls: optionGroup('Estilo', 'data-sr-look', [['contained', 'Separada'], ['divided', 'Unida']]),
          code: `<div class="mn-search-view" data-mn-variant="divided">
  <div class="mn-search-view-header">…</div>
  <div class="mn-search-view-results">
    <!-- Mientras no hay nada escrito. Al pulsar una fila, se busca -->
    <div data-mn-recent>
      <button type="button" class="mn-list-item">Lisboa</button>
      <button type="button" class="mn-list-item">Factura</button>
    </div>
    <a class="mn-list-item" href="/correo/1">…</a>
  </div>
</div>`,
        },
        {
          id: 'sr-filters',
          title: 'Filtros',
          description: 'Unos chips bajo la barra acotan la búsqueda sin escribir más.',
          lang: 'TS',
          preview: appCard(
            searchView('cmp-sr-filter', mailRows(), {
              height: 288,
              between: `<div id="cmp-sr-tags" class="mn-chip-set" aria-label="Filtros" data-mn-multiple style="padding: 10px 8px"><button type="button" class="mn-chip" data-mn-value="file" aria-pressed="true">Con adjunto</button><button type="button" class="mn-chip" data-mn-value="new" aria-pressed="false">Sin leer</button></div>`,
            }),
            { width: 480, padding: '20px', gap: 0 },
          ),
          code: `import { enhanceChipSet, enhanceSearchView } from '@moni-labs/ui';

// Con none, los resultados los pone la página
const search = enhanceSearchView(view, { filterMode: 'none', onInput: draw });
const filters = enhanceChipSet(chips, { multiple: true, onChange: draw });

function draw() {
  const found = findMails(search.getValue(), filters.getValue());
  results.replaceChildren(...found.map(mailRow));
}`,
        },
        {
          id: 'sr-modal-empty',
          title: 'Pantalla completa',
          description: 'Toca la barra: la búsqueda crece desde ella y, en el móvil, ocupa toda la pantalla.',
          preview: `${appCard(
            `<button type="button" class="mn-search-bar" data-mn-morph-for="cmp-sr-dialog" style="inline-size: 100%; border: 0; cursor: pointer; text-align: start; font: inherit">${icon(ICONS.search, 24)}<span class="mn-body-large mn-text-muted mn-truncate" style="flex: 1 1 auto; min-inline-size: 0">Buscar en el correo</span></button>
            <div style="padding: 8px 4px 4px; min-block-size: 156px" aria-live="polite">${MAILS.map(
              (mail, i) =>
                `<div data-sr-open="${i}"${i ? ' hidden' : ''}><div class="mn-stack" style="gap: 14px"><span class="mn-headline-small">${mail.subject}</span><div class="mn-row" style="gap: 12px; flex-wrap: nowrap; align-items: center">${mailFace(mail)}<span class="mn-title-small" style="flex: 1 1 auto">${mail.from}</span><span class="mn-label-medium mn-text-muted">${mail.when}</span></div><p class="mn-body-large mn-m-0">${mail.text}</p></div></div>`,
            ).join('')}</div>`,
            { width: 460, padding: '20px', gap: 12 },
          )}
          ${searchView('cmp-sr-dialog', `${recentList}${mailRows()}`, {
            tag: 'dialog',
            attrs: 'aria-label="Buscar en el correo"',
            lead: `<button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" commandfor="cmp-sr-dialog" command="close" aria-label="Volver">${icon(ICONS.arrowBack, 24)}</button>`,
          })}`,
          code: `<button type="button" class="mn-search-bar" data-mn-morph-for="mail-search">
  <svg aria-hidden="true">…</svg>
  <span>Buscar en el correo</span>
</button>

<dialog id="mail-search" class="mn-search-view">
  <div class="mn-search-view-header">
    <button type="button" class="mn-button mn-icon-button" commandfor="mail-search" command="close" aria-label="Volver">←</button>
    <input type="search" placeholder="Buscar en el correo" aria-label="Buscar en el correo" />
  </div>
  <div class="mn-search-view-results">…</div>
</dialog>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Di dónde se busca',
          caption: '«Buscar en el correo» aclara qué va a salir.',
          preview: mailScene(`${stillBar('Buscar en el correo')}<div>${[0, 1, 2].map((i) => stillMail(i)).join('')}</div>`),
        },
        {
          kind: 'dont',
          title: 'Un texto que no dice nada',
          caption: '«Escribe aquí» no cuenta qué se puede encontrar.',
          preview: mailScene(`${stillBar('Escribe aquí')}<div>${[0, 1, 2].map((i) => stillMail(i)).join('')}</div>`),
        },
        {
          kind: 'do',
          title: 'Empieza por lo reciente',
          caption: 'Lo último que se buscó suele volver a hacer falta.',
          preview: mailScene(`${stillBar('Buscar en el correo', { lead: ICONS.arrowBack })}${recentList}`),
        },
        {
          kind: 'dont',
          title: 'Una vista en blanco',
          caption: 'Obliga a recordar y a escribirlo todo cada vez.',
          preview: mailScene(stillBar('Buscar en el correo', { lead: ICONS.arrowBack })),
        },
        {
          kind: 'do',
          title: 'Si no hay nada, una salida',
          caption: 'Dice qué ha pasado y deja volver a empezar.',
          preview: mailScene(`${stillBar('lisbia', { typed: true, lead: ICONS.arrowBack, end: [ICONS.close] })}${NOTHING.replace(' hidden', '')}`),
        },
        {
          kind: 'caution',
          title: 'Demasiadas acciones',
          caption: 'Con más de dos, el texto se corta y cuesta acertar.',
          preview: mailScene(`${stillBar('Buscar en el correo', { lead: ICONS.menu, end: [ICONS.mic, ICONS.camera, ICONS.tune, ICONS.moreVert] })}<div>${[0, 1, 2].map((i) => stillMail(i)).join('')}</div>`),
        },
      ],
    },
    develop: {
      intro: 'La barra es CSS. La vista es un cuadro de texto con sus filas debajo: enhanceAll() las filtra, marca lo que coincide, dice cuántas quedan y deja moverse con las flechas.',
      usageTabs: [
        {
          label: 'En la página',
          lang: 'HTML',
          code: `<div class="mn-search-view">
  <div class="mn-search-view-header">
    <input type="search" placeholder="Buscar en el correo" aria-label="Buscar en el correo" />
  </div>
  <div class="mn-search-view-results">
    <button type="button" class="mn-list-item" data-mn-value="lisbon">Billetes a Lisboa</button>
    <button type="button" class="mn-list-item" data-mn-value="bike" data-mn-keywords="taller recibo">Factura de la bici</button>
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'Encima de la página',
          lang: 'HTML',
          code: `<button type="button" class="mn-search-bar" data-mn-morph-for="mail-search">
  <span>Buscar en el correo</span>
</button>

<dialog id="mail-search" class="mn-search-view">
  <div class="mn-search-view-header">
    <button type="button" class="mn-button mn-icon-button" commandfor="mail-search" command="close" aria-label="Volver">←</button>
    <input type="search" placeholder="Buscar en el correo" aria-label="Buscar en el correo" />
    <button type="button" class="mn-button mn-icon-button" data-mn-clear aria-label="Borrar búsqueda">×</button>
  </div>
  <div class="mn-search-view-results">…</div>
</dialog>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceSearchView } from '@moni-labs/ui';

const search = enhanceSearchView(view, {
  onSelect: ({ value, label }) => openMail(value),
});

search.setValue('Lisboa');
search.getValue(); // 'Lisboa'`,
        },
      ],
      examples: [
        {
          title: 'Resultados que llegan del servidor',
          description: 'Con filterMode: \'none\' la página pone las filas. Mientras llegan, aria-busy lo dice.',
          lang: 'TS',
          code: `import { enhanceSearchView } from '@moni-labs/ui';

const results = view.querySelector('.mn-search-view-results')!;

const search = enhanceSearchView(view, {
  filterMode: 'none',
  onInput: async ({ value }) => {
    results.setAttribute('aria-busy', 'true');
    const found = await findMails(value);
    if (search.getValue() !== value) return; // ya se ha escrito otra cosa
    results.replaceChildren(...found.map(mailRow));
    results.removeAttribute('aria-busy');
  },
});`,
        },
        {
          title: 'Una página de resultados',
          description: 'Dentro de un formulario, Enter lleva a la página con todos.',
          lang: 'HTML',
          code: `<form action="/buscar" role="search">
  <div class="mn-search-view">
    <div class="mn-search-view-header">
      <input type="search" name="q" placeholder="Buscar en el correo" aria-label="Buscar en el correo" />
    </div>
    <div class="mn-search-view-results">…</div>
  </div>
</form>`,
        },
        {
          title: 'Por grupos',
          description: 'Un grupo se esconde cuando ninguna de sus filas coincide.',
          lang: 'HTML',
          code: `<div class="mn-search-view-results">
  <div role="group" aria-label="Personas">
    <button type="button" class="mn-list-item">Marta Gómez</button>
  </div>
  <div role="group" aria-label="Correos">
    <button type="button" class="mn-list-item">Billetes a Lisboa</button>
  </div>
</div>`,
        },
      ],
      attributes: [
        { name: '.mn-search-bar', type: 'clase', description: 'La barra: un icono, el texto y, al final, una foto o hasta dos acciones. En un <button>, abre la vista.' },
        { name: '.mn-search-bar-avatar', type: 'clase', description: 'La foto del final de la barra.' },
        { name: 'data-mn-expandable', type: 'booleano', description: 'En .mn-search-bar. Se ensancha un poco al escribir en ella.' },
        { name: '.mn-search-view', type: 'clase', description: 'La vista. En un <dialog> se abre encima; en cualquier otro elemento, está siempre en la página.' },
        { name: '.mn-search-view-header / .mn-search-view-results', type: 'clase', description: 'La parte de arriba, con el <input>, y las filas: .mn-list-item o .mn-menu-item.' },
        { name: 'data-mn-filter-mode', type: '"contains" | "starts-with" | "none"', defaultVal: '"contains"', description: 'En .mn-search-view. Se quedan las filas con todas las palabras, o las que empiezan igual. Con none, las pone la página.' },
        { name: 'data-mn-variant', type: '"divided"', description: 'En .mn-search-view. La barra y los resultados, en una sola pieza.' },
        { name: 'data-mn-recent', type: 'atributo', description: 'En los resultados: lo que se ve mientras no hay nada escrito. Al pulsar una de sus filas, se busca.' },
        { name: 'data-mn-empty', type: 'atributo', description: 'En los resultados: lo que se lee cuando nada coincide. Si no está, se crea.' },
        { name: 'data-mn-clear', type: 'atributo', description: 'En un botón de la barra o de la vista: borra lo escrito.' },
        { name: 'data-mn-value', type: 'texto', defaultVal: 'su texto', description: 'En una fila. Lo que recibe la página al elegirla.' },
        { name: 'data-mn-keywords', type: 'texto', description: 'En una fila. Otras palabras con las que se encuentra, además de su texto.' },
        { name: 'data-mn-morph-for', type: 'id', description: 'En la barra que abre la vista, que crece desde ella.' },
      ],
      jsApi: [
        { name: 'enhanceSearchView(el, options?)', type: 'SearchViewHandle', description: 'Opciones: filterMode, onInput, onChange y onSelect. Devuelve cómo quitarlo, con getValue() y setValue(text).' },
      ],
      events: [
        { name: 'input', type: 'CustomEvent<SearchViewInputDetail>', description: 'Con cada letra: { value }.' },
        { name: 'change', type: 'CustomEvent<SearchViewInputDetail>', description: 'Al dar el texto por bueno, con Enter, al salir o al elegir algo reciente: { value }.' },
        { name: 'select', type: 'CustomEvent<SearchViewDetail> (cancelable)', description: 'Al elegir un resultado: { item, value, label }. Cierra el diálogo; con preventDefault(), se queda abierto.' },
      ],
      notes: [
        'Se pulsa la fila entera o, si dentro tiene un enlace o un botón, el primero.',
        'Las filas se pueden cambiar en cualquier momento: se vuelven a filtrar y a marcar solas.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de la búsqueda',
        caption: 'Arriba, la barra. Debajo, la vista que se abre con los resultados.',
        markup: `
          <svg viewBox="0 -14 680 292" role="img" aria-label="Partes de la búsqueda: barra, icono, foto, donde se escribe, borrar y resultados">
            <rect x="160" y="32" width="360" height="56" rx="28" fill="var(--mn-color-surface-container-high)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" />
            <circle cx="188" cy="60" r="7" fill="none" stroke="var(--mn-color-on-surface)" stroke-width="1.8" />
            <line x1="193" y1="65" x2="198" y2="70" stroke="var(--mn-color-on-surface)" stroke-width="1.8" stroke-linecap="round" />
            <text x="212" y="65" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="14.5">Buscar en el correo</text>
            <circle cx="494" cy="60" r="15" fill="var(--mn-color-primary-container)" />
            <text x="494" y="64" text-anchor="middle" fill="var(--mn-color-on-primary-container)" font-family="var(--mn-font-plain)" font-size="10.5" font-weight="700">NS</text>

            <rect x="160" y="114" width="360" height="52" rx="26" fill="var(--mn-color-surface-container-high)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" />
            <path d="M190 140 H178 M183 135 L178 140 L183 145" fill="none" stroke="var(--mn-color-on-surface)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            <text x="204" y="145" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="14.5" font-weight="500">Lisboa</text>
            <path d="M490 135 L500 145 M500 135 L490 145" stroke="var(--mn-color-on-surface-variant)" stroke-width="1.8" stroke-linecap="round" />

            <rect x="160" y="170" width="360" height="92" rx="12" fill="var(--mn-color-surface-container-high)" stroke="var(--mn-color-outline-variant)" stroke-width="1.2" />
            <rect x="176" y="184" width="236" height="26" rx="10" fill="var(--mn-color-secondary-container)" />
            <text x="190" y="201" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-plain)" font-size="12.5" font-weight="500">Billetes a Lisboa</text>
            <rect x="176" y="220" width="188" height="24" rx="10" fill="var(--mn-color-surface-container-highest)" />

            <line x1="130" y1="60" x2="160" y2="60" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(118, 60, 1)}

            <line x1="190" y1="22" x2="190" y2="50" stroke="var(--mn-color-outline)" stroke-width="1.2" stroke-dasharray="2 2" />
            ${svgCallout(190, 14, 2)}

            <line x1="494" y1="22" x2="494" y2="44" stroke="var(--mn-color-outline)" stroke-width="1.2" stroke-dasharray="2 2" />
            ${svgCallout(494, 14, 3)}

            <line x1="130" y1="140" x2="160" y2="140" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(118, 140, 4)}

            <line x1="504" y1="140" x2="548" y2="140" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(560, 140, 5)}

            <line x1="520" y1="214" x2="548" y2="214" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(560, 214, 6)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Barra', detail: '· siempre a la vista' },
          { num: 2, label: 'Icono', detail: '· una lupa, o el menú' },
          { num: 3, label: 'Foto', detail: '· o uno o dos botones' },
          { num: 4, label: 'Donde se escribe', detail: '· con un botón para volver' },
          { num: 5, label: 'Borrar', detail: '· solo si hay texto' },
          { num: 6, label: 'Resultados', detail: '· o sugerencias' },
        ],
      },
      measurements: [
        { property: 'Barra', tokenOrAttr: '.mn-search-bar', value: '56px', note: 'De alto. 4px menos en cada nivel de densidad, hasta 48px' },
        { property: 'Vista', tokenOrAttr: '.mn-search-view', value: '640px', note: 'De ancho. En el móvil, la pantalla entera' },
        { property: 'Resultados', tokenOrAttr: '.mn-search-view-results', value: '240px', note: 'De alto, como mínimo. A 2px de donde se escribe' },
        { property: 'Icono', tokenOrAttr: '.mn-search-bar > svg', value: '24px', note: 'A 16px del borde y del texto' },
        { property: 'Foto', tokenOrAttr: '.mn-search-bar-avatar', value: '30px', note: 'Se pulsa en 48px' },
        { property: 'La que se ensancha', tokenOrAttr: 'data-mn-expandable', value: '24px', note: 'De margen a cada lado. Con el foco, 12px' },
      ],
      tokens: [
        { property: 'Barra y resultados', tokenOrAttr: '--mn-color-surface-container-high / --mn-color-on-surface', value: 'fondo / texto' },
        { property: 'Vista en el móvil', tokenOrAttr: '--mn-color-surface-container-low', value: 'fondo' },
        { property: 'Iconos', tokenOrAttr: '--mn-color-on-surface / --mn-color-on-surface-variant', value: 'el primero / los demás' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-full / --mn-shape-md', value: 'redondas / 12px', note: 'De la barra, y de los resultados' },
        { property: 'Página detrás', tokenOrAttr: '--mn-color-scrim', value: '52%', note: 'Con la vista abierta' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'A 2px de la barra' },
        { property: 'Deshabilitada', tokenOrAttr: ':disabled', value: '12% / 38%', note: 'El fondo, y lo que lleva dentro' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'borde', note: 'En la barra y en los resultados' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: '↓', action: 'Desde el texto, va al primer resultado.' },
        { keys: '↑ / ↓', action: 'Van de un resultado a otro. Desde el primero, ↑ vuelve al texto.' },
        { keys: 'Inicio / Fin', action: 'Van al primer resultado y al último.' },
        { keys: 'Letras / Retroceso', action: 'Desde un resultado, siguen escribiendo en el texto.' },
        { keys: 'Enter', action: 'Abre el resultado. En el texto, envía el formulario si lo hay.' },
        { keys: 'Escape', action: 'Borra lo escrito y, después, cierra la vista.' },
      ],
      focus: [
        'Al abrirse, el cursor está en el texto; al cerrarse, vuelve a la barra que la abrió.',
        'La cruz borra sin sacar el cursor del texto.',
        'La barra enfocada lleva un anillo de 3px, separado 2px.',
      ],
      aria: [
        { part: 'Texto', role: 'searchbox', attributes: 'aria-label: dónde se busca' },
        { part: 'Vista', role: 'dialog', attributes: 'aria-label, que si falta sale del texto' },
        { part: 'Resultados', role: 'button / link', attributes: 'filas normales, dentro de role="group" si van por grupos' },
        { part: 'Cuántos hay', role: 'status', attributes: 'se anuncia al escribir, sin leer la lista' },
      ],
      touchAndContrast: [
        'Search Bar mantiene min-block-size >= 48dp; la cabecera de Search View mide 56dp.',
        'En forced-colors: active usa borde 1px solid CanvasText y outline 2px solid Highlight en foco.',
      ],
      reducedMotion: 'La vista aparece en su sitio, sin crecer.',
      verified: [
        'Al escribir se anuncia cuántos resultados quedan, o que no hay ninguno.',
        'La vista abierta pasa axe en claro y en oscuro.',
        'En el móvil deja libres los bordes de la pantalla que ocupa el sistema.',
      ],
      considerations: [
        'Di en el placeholder y en aria-label dónde se busca: «Buscar en el correo».',
      ],
    },
    knownIssues: [
      'En Firefox, Escape cierra la vista a la primera, aunque haya algo escrito.',
      'Firefox marca las letras que coinciden desde la versión 140. En las anteriores filtra igual, sin marcarlas.',
    ],
    captureSpecimen: 'search-bar',
    workbenchStory: 'search',
    mount: (container, tab, ctx) => {
      if (tab !== 'resumen') return;
      const disposers: Array<() => void> = [];
      const isEn = (document.documentElement.lang || '').toLowerCase().startsWith('en') || ctx.getLang?.() === 'en';
      const say = (es: string, en: string) => (isEn ? en : es);
      const one = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => root.querySelector<T>(selector);
      const all = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => Array.from(root.querySelectorAll<T>(selector));
      const on = <K extends keyof HTMLElementEventMap>(el: EventTarget | null | undefined, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
        if (!el) return;
        el.addEventListener(ev, fn as EventListener);
        disposers.push(() => el.removeEventListener(ev, fn as EventListener));
      };
      const press = (selector: string, attr: string, pick: (value: string) => void, root: ParentNode = container) => {
        const buttons = all<HTMLButtonElement>(selector, root);
        buttons.forEach((button) =>
          on(button, 'click', () => {
            buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
            pick(button.getAttribute(attr) ?? '');
          }),
        );
      };

      // A message that is chosen opens: in the full screen, it takes the place of the one that was
      const tell = ({ item }: SearchViewDetail) => {
        const subject = one('.mn-list-item-supporting', item)?.textContent ?? '';
        showSnackbar(say(`Abres «${subject}»`, `Opening “${subject}”`), { durationMs: 1600 });
      };
      for (const id of ['#cmp-sr-hero', '#cmp-sr-live', '#cmp-sr-view']) {
        const view = one(id);
        if (view) disposers.push(enhanceSearchView(view, { onSelect: tell }));
      }
      const dialog = one<HTMLDialogElement>('#cmp-sr-dialog');
      if (dialog) {
        const search = enhanceSearchView(dialog, {
          onSelect: ({ value }) => all('[data-sr-open]').forEach((mail) => (mail.hidden = mail.dataset.srOpen !== value)),
        });
        on(dialog, 'close', () => search.setValue(''));
        disposers.push(search, () => dialog.open && dialog.close());
      }

      // The recent searches can be forgotten
      all('[data-sr-forget]').forEach((head) =>
        on(one('button', head), 'click', () => {
          const recent = head.parentElement!;
          recent.innerHTML = `<p class="mn-body-medium mn-text-muted mn-m-0" style="padding: 12px">${say('Aún no hay búsquedas', 'No searches yet')}</p>`;
          one('input', recent.closest<HTMLElement>('.mn-search-view')!)?.focus();
        }),
      );

      // Content: height and availability of the bars
      const bars = one('#cmp-sr-bars');
      press('[data-sr-density]', 'data-sr-density', (value) => bars?.style.setProperty('--mn-density', value));
      press('[data-sr-off]', 'data-sr-off', (value) => {
        all<HTMLInputElement>('input', bars!).forEach((input) => (input.disabled = value === 'off'));
        all<HTMLButtonElement>('button', bars!).forEach((button) => (button.disabled = value === 'off'));
      });

      // Two looks of the view
      press('[data-sr-look]', 'data-sr-look', (value) => one('#cmp-sr-view')?.setAttribute('data-mn-variant', value));

      // Filters: the page chooses the messages, with the text and with the chips
      const sieve = one('#cmp-sr-filter');
      const tags = one('#cmp-sr-tags');
      if (sieve && tags) {
        const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const place = one('.mn-search-view-results', sieve)!;
        const mails = all('.mn-list-item', place);
        const notice = one('[data-mn-empty]', place)!;
        const draw = () => {
          const found = mails.filter(
            (mail) => plain(mail.textContent ?? '').includes(plain(search.getValue().trim())) && filters.getValue().every((tag) => (mail.dataset.srTags ?? '').includes(tag)),
          );
          place.replaceChildren(...found, notice);
        };
        const search = enhanceSearchView(sieve, { filterMode: 'none', onInput: draw, onSelect: tell });
        const filters = enhanceChipSet(tags, { onChange: draw });
        disposers.push(search, filters);
        draw();
      }

      return () => {
        for (const d of disposers) d();
      };
    },
  },
];
