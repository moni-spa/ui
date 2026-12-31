/**
 * Selection controls documentation: Checkbox & Radio button, Switch, Chips.
 * Every CSS class, `data-mn-*` attribute, Web Component tag, measurement, token,
 * enhancer signature, and A11Y claim is verified directly from repository source.
 */

import { icon, ICONS } from '../../icons.ts';
import { mediaImg, type MediaKey } from '../media.ts';
import { amountRow, appCard, appScreen, figurePhone, glyphRow, marked, markedRow, marker, mediaRow, optionGroup, photoBlock, slot, svgCallout } from '../scene.ts';
import type { ComponentDocDef } from '../types.ts';

function chipAvatar(key: MediaKey, eager = false): string {
  return mediaImg(key, '', {
    eager,
    style: 'inline-size: 24px; block-size: 24px; border-radius: 50%; object-fit: cover; flex-shrink: 0',
  });
}

/* Studio booking: several things to bring and only one length to choose */

interface ChoiceOptions {
  note?: string;
  on?: boolean;
  /** Only part of its group is on; the mount turns it into the real state. */
  mixed?: boolean;
  error?: boolean;
  off?: boolean;
  still?: boolean;
  /** Group of a radio button. */
  name?: string;
  attrs?: string;
  style?: string;
}

const choice = (type: 'checkbox' | 'radio', label: string, o: ChoiceOptions = {}): string => {
  const flags = [o.name ? `name="${o.name}"` : '', o.on ? 'checked' : '', o.mixed ? 'data-cb-mixed' : '', o.off ? 'disabled' : '', o.still ? 'tabindex="-1"' : '', o.attrs ?? ''].filter(Boolean).join(' ');
  return `<label class="mn-${type}"${o.error ? ' data-mn-error' : ''}${o.style ? ` style="${o.style}"` : ''}><input type="${type}"${flags ? ` ${flags}` : ''} />${o.note ? `<span class="mn-stack" style="gap: 0"><span>${label}</span><span class="mn-body-small mn-text-muted">${o.note}</span></span>` : `<span>${label}</span>`}</label>`;
};

const cardTitle = (text: string, end = ''): string => `<div class="mn-row mn-justify-between" style="flex-wrap: nowrap; padding-block-end: 4px"><span class="mn-title-medium mn-emphasized">${text}</span>${end}</div>`;
const LINE = '<hr class="mn-divider" style="margin-block: 6px" />';

const GEAR: readonly (readonly [label: string, price: number, on?: boolean])[] = [['Dos micrófonos', 12, true], ['Cuatro auriculares', 8, true], ['Cámara con trípode', 20], ['Luces suaves', 10, true]];
const EPISODES: readonly (readonly [photo: MediaKey, title: string, meta: string, on?: boolean])[] = [['artisanBread', 'Cocina lenta', 'Episodio 12', true], ['forestTrail', 'El bosque', 'Episodio 13'], ['vinylTurntable', 'Discos raros', 'Episodio 14', true]];

/** Small booking screen for the guides (still picture). */
const bookScreen = (title: string, rows: readonly string[]): string =>
  `<div aria-hidden="true" style="inline-size: 100%; display: grid; justify-items: center; pointer-events: none">${appScreen(`<span class="mn-title-medium mn-emphasized">${title}</span><div class="mn-stack" style="gap: 0; align-items: flex-start">${rows.join('')}</div>`, { width: 312, gap: 6, padding: '18px 20px 12px' })}</div>`;

/* Smart home: every switch changes the room at once */

interface SwitchOptions {
  note?: string;
  on?: boolean;
  icons?: 'selected' | 'both';
  error?: boolean;
  off?: boolean;
  still?: boolean;
  /** Text first and the switch at the end of the row. */
  end?: boolean;
  attrs?: string;
  /** Freezes a state for a still picture. */
  face?: string;
}

const switchRow = (label: string, o: SwitchOptions = {}): string => {
  const flags = [o.on ? 'checked' : '', o.off ? 'disabled' : '', o.still ? 'tabindex="-1"' : '', o.attrs ?? '', o.face ? `style="${o.face}"` : ''].filter(Boolean).join(' ');
  const text = o.note ? `<span class="mn-stack" style="gap: 1px; min-inline-size: 0"><span class="mn-body-large">${label}</span><span class="mn-body-small mn-text-muted">${o.note}</span></span>` : label ? `<span class="mn-body-large">${label}</span>` : '';
  return `<label class="mn-switch"${o.end ? ' data-mn-label="end" style="justify-content: space-between; inline-size: 100%; min-block-size: 56px"' : ''}${o.icons ? ` data-mn-icons="${o.icons}"` : ''}${o.error ? ' data-mn-error' : ''}><input type="checkbox" role="switch"${flags ? ` ${flags}` : ''} />${text}</label>`;
};

/** Photo of the room with the layers its switches move: dusk, warm light and blinds. */
const roomView = (height: string, eager = false): string => `
  <div data-room-view aria-hidden="true" style="position: relative; overflow: hidden; block-size: ${height}">${mediaImg('botanicalStudio', '', { eager, style: 'position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover' })}<i data-room-layer="blinds"></i><i data-room-layer="warm"></i><i data-room-layer="dark"></i></div>`;

/** Room with one switch for the guides (still picture). */
const roomScreen = (controls: string, lit = true): string =>
  `<div aria-hidden="true" data-room style="inline-size: 100%; display: grid; justify-items: center; pointer-events: none"><div class="doc-mini-app" style="max-inline-size: 312px; border-radius: 22px; background: var(--doc-demo-card)">${roomView('112px')}${lit ? '' : '<input type="checkbox" data-room-key="light" hidden />'}<div class="mn-stack" style="gap: 0; min-block-size: 124px; box-sizing: border-box; padding: 8px 20px 12px">${controls}</div></div></div>`;

const homeScreen = (title: string, rows: string): string =>
  `<div aria-hidden="true" style="inline-size: 100%; display: grid; justify-items: center; pointer-events: none">${appScreen(`<span class="mn-title-medium mn-emphasized">${title}</span><div class="mn-stack" style="gap: 0">${rows}</div>`, { width: 312, gap: 4, padding: '18px 20px 10px' })}</div>`;

/* A hike on Saturday: who comes, which route and what to answer */

interface ChipOptions {
  /** Filter chip: picked or not. */
  on?: boolean;
  path?: string;
  photo?: MediaKey;
  variant?: 'filled' | 'tonal';
  elevated?: boolean;
  dragged?: boolean;
  off?: boolean;
  /** Chip that opens a menu. */
  menu?: boolean;
  /** Name for the button that removes it. */
  remove?: string;
  attrs?: string;
  /** Only a picture. */
  still?: boolean;
}

const chip = (label: string, o: ChipOptions = {}): string => {
  const flags = [
    o.variant ? `data-mn-variant="${o.variant}"` : '',
    o.elevated ? 'data-mn-elevated' : '',
    o.dragged ? 'data-mn-dragging' : '',
    o.on === undefined ? '' : `aria-pressed="${o.on}"`,
    o.off ? (o.still ? 'aria-disabled="true"' : 'disabled') : '',
    o.attrs ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  const lead = o.photo ? chipAvatar(o.photo) : o.path ? icon(o.path, 18) : '';
  const tail = o.menu ? icon(ICONS.chevronDown, 18) : o.remove ? `<button type="button" class="mn-chip-remove" aria-label="${o.remove}"${o.still ? ' tabindex="-1"' : ''}>${icon(ICONS.close, 14)}</button>` : '';
  const body = `${lead}<span>${label}</span>${tail}`;
  if (o.still) return `<span class="mn-chip"${flags ? ` ${flags}` : ''}>${body}</span>`;
  return o.remove ? `<div class="mn-chip"${flags ? ` ${flags}` : ''}>${body}</div>` : `<button type="button" class="mn-chip"${flags ? ` ${flags}` : ''}>${body}</button>`;
};

/** Chips that go together. */
const chipSet = (chips: readonly string[], attrs = ''): string => `<div class="mn-chip-set"${attrs && ` ${attrs}`}>${chips.join('')}</div>`;

/** The smallest button, for an answer or something quick. */
const tinyButton = (label: string, o: { path?: string; attrs?: string; still?: boolean } = {}): string =>
  `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs"${o.attrs ? ` ${o.attrs}` : ''}${o.still ? ' tabindex="-1"' : ''}>${o.path ? icon(o.path, 18) : ''}${label}</button>`;
const buttonRow = (buttons: readonly string[]): string => `<div class="mn-row" style="gap: 8px; flex-wrap: wrap; align-items: center">${buttons.join('')}</div>`;

type Route = readonly [photo: MediaKey, title: string, km: number, level: string, tags: string];
const ROUTES: readonly Route[] = [
  ['pineLake', 'Lago de los pinos', 8, 'fácil', 'easy water dog'],
  ['forestTrail', 'Bosque de hayas', 6, 'fácil', 'easy shade dog'],
  ['oceanWaves', 'Playa del faro', 10, 'media', 'mid water'],
  ['alpineCamp', 'Refugio alto', 12, 'media', 'mid water dog shade'],
  ['mountainDawn', 'Pico del alba', 14, 'difícil', 'hard'],
  ['desertDunes', 'Dunas del sur', 9, 'media', 'mid dog'],
];
const routeMeta = (route: Route): string => `${route[2]} km · ${route[3]}`;
const routeTile = (route: Route, height = 92): string =>
  `<div data-ch-route="${route[4]}" data-ch-km="${route[2]}"><div class="mn-stack" style="gap: 6px">${photoBlock(route[0], height, { radius: 14 })}<span class="mn-stack" style="gap: 1px; min-inline-size: 0"><span class="mn-title-small mn-emphasized mn-truncate">${route[1]}</span><span class="mn-body-small mn-text-muted">${routeMeta(route)}</span></span></div></div>`;

/** People invited: each one can be taken off the list and brought back. */
const guestChips = `<div data-ch-guests class="mn-row" style="gap: 8px; min-block-size: 32px">${chipSet([chip('Elena Gil', { photo: 'portraitStudio1', remove: 'Quitar a Elena Gil' }), chip('Tomás Rey', { photo: 'portraitStudio2', remove: 'Quitar a Tomás Rey' })], 'aria-label="Invitados"')}<button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs" data-ch-again hidden>Volver a invitar</button></div>`;

const REPLIES = ['Me apunto', 'Mejor a las 9', 'No puedo ir'] as const;
/** Quick answers: the one you tap becomes the message you send. */
const quickReplies = `<div data-ch-chat style="min-block-size: 40px"><div data-ch-replies>${buttonRow(REPLIES.map((text) => tinyButton(text)))}</div>${REPLIES.map((text) => `<div data-ch-sent hidden><div class="mn-row" style="justify-content: flex-end; gap: 4px; flex-wrap: nowrap"><button type="button" class="mn-button" data-mn-variant="text" data-mn-size="xs">Cambiar</button><span class="mn-body-medium" style="padding: 9px 16px; border-radius: 20px 20px 6px 20px; background: var(--mn-color-primary); color: var(--mn-color-on-primary)">${text}</span></div></div>`).join('')}</div>`;

const incoming = (text: string): string => `<span class="mn-body-medium" style="align-self: flex-start; padding: 9px 16px; border-radius: 20px 20px 20px 6px; background: var(--mn-color-surface-container-high)">${text}</span>`;

/** Button that tells you when it is done. */
const taskButton = (label: string, done: string, path: string): string => tinyButton(`<span>${label}</span><span hidden>${done}</span>`, { path, attrs: `data-ch-do="${path}"` });

/** Search results for the guides (still picture). */
const routeScreen = (chips: string, routes: readonly Route[], after = ''): string =>
  `<div aria-hidden="true" style="inline-size: 100%; display: grid; justify-items: center; pointer-events: none">${appScreen(`<span class="mn-title-medium mn-emphasized">Rutas</span>${chips}${routes.map((route) => mediaRow(route[0], route[1], routeMeta(route))).join('')}${after}`, { width: 336, height: 236, gap: 12, padding: '16px 18px' })}</div>`;
const routePhoto = (chips: string): string =>
  `<div aria-hidden="true" style="inline-size: 100%; display: grid; justify-items: center; pointer-events: none"><div class="doc-mini-app" style="position: relative; max-inline-size: 336px; block-size: 236px; border-radius: 22px; background: var(--doc-demo-card)">${mediaImg('forestTrail', '', { style: 'position: absolute; inset: 0; inline-size: 100%; block-size: 100%; object-fit: cover' })}<div style="position: absolute; inset: auto 16px 16px">${chips}</div></div></div>`;

export const SHARD_13_COMPONENTS: readonly ComponentDocDef[] = [
  {
    slug: 'checkbox',
    title: 'Checkbox y radio',
    category: 'Selección',
    icon: ICONS.toggle,
    summary: 'Casillas para elegir varias cosas y botones de radio para quedarse con una sola.',
    keywords: [
      'checkbox',
      'radio',
      'radio-button',
      'opcion',
      'exclusiva',
      'check',
      'casilla',
      'indeterminate',
      'indeterminado',
      'fieldset',
      'obligatorio',
      'seleccion',
      'formulario',
    ],
    cssModule: 'controls.min.css',
    cardPreview: `
      <div class="mn-stack" style="gap: 2px; align-items: flex-start">
        <div class="mn-row" style="gap: 0">
          <label class="mn-checkbox"><input type="checkbox" tabindex="-1" checked aria-label="Marcado" /></label>
          <label class="mn-checkbox"><input type="checkbox" tabindex="-1" aria-label="Sin marcar" /></label>
          <label class="mn-checkbox" data-mn-error><input type="checkbox" tabindex="-1" aria-label="Error" /></label>
        </div>
        <div class="mn-row" style="gap: 0">
          <label class="mn-radio"><input type="radio" name="cmp-card-rd" tabindex="-1" checked aria-label="Opción marcada" /></label>
          <label class="mn-radio"><input type="radio" name="cmp-card-rd" tabindex="-1" aria-label="Opción sin marcar" /></label>
          <label class="mn-radio"><input type="radio" name="cmp-card-rd-dis" tabindex="-1" disabled aria-label="Opción deshabilitada" /></label>
        </div>
      </div>
    `,
    heroPreview: `
      <div class="doc-mini-app doc-mini-app--compact" data-cb-group style="border-radius: 24px">
        <div class="mn-stack" style="gap: 0; padding: 18px 22px 18px">
          <div class="mn-row mn-justify-between" style="align-items: baseline; flex-wrap: nowrap; padding-block-end: 8px"><span class="mn-stack" style="gap: 2px"><span class="mn-title-large">Antes de grabar</span><span class="mn-body-small mn-text-muted">Episodio 12 · Cocina lenta</span></span><span class="mn-label-large mn-text-muted" style="flex-shrink: 0; font-variant-numeric: tabular-nums"><span data-cb-count>2</span> <span>de 4</span></span></div>
          ${choice('checkbox', '<strong>Todo el equipo</strong>', { attrs: 'data-cb-all' })}
          <div class="mn-stack" style="gap: 0; align-items: flex-start; padding-inline-start: 30px">${(['Micrófonos', 'Auriculares', 'Baterías cargadas', 'Tarjeta vacía'] as const).map((label, i) => choice('checkbox', label, { on: i < 2, attrs: 'data-cb-one' })).join('')}</div>
          <button type="button" class="mn-button" data-mn-variant="filled" data-cb-go disabled style="margin-block-start: 12px"><span>Empezar a grabar</span><span hidden>Parar la grabación</span></button>
        </div>
      </div>
    `,
    overview: {
      introLead:
        'Las casillas eligen varias cosas de una lista. Los botones de radio, solo una.',
      introFigure: {
        preview: `<div aria-hidden="true" style="inline-size: 100%; display: grid; justify-items: center; pointer-events: none">${appCard(
          `${cardTitle('Material')}
          <div class="mn-stack" style="gap: 0; align-items: flex-start">${choice('checkbox', 'Micrófonos', { on: true, still: true })}${choice('checkbox', 'Auriculares', { on: true, still: true })}${choice('checkbox', 'Cámara', { still: true })}</div>
          ${LINE}
          ${cardTitle('Duración')}
          <div class="mn-stack" style="gap: 0; align-items: flex-start">${choice('radio', '1 hora', { still: true })}${choice('radio', '2 horas', { on: true, still: true })}</div>`,
          { width: 312, padding: '20px 24px 14px', gap: 0 },
        )}</div>`,
        caption: 'Arriba, casillas: caben varias. Abajo, botones de radio: solo una duración.',
      },
      highlights: [
        'Las casillas sirven para elegir varias cosas o aceptar una condición.',
        'Los botones de radio, para elegir una sola entre pocas opciones.',
        'Una casilla de grupo marca las demás y avisa cuando falta alguna.',
        'También se marcan al tocar el texto, no solo el cuadro.',
      ],
      examples: [
        {
          id: 'cb-tipos',
          title: 'Tipos',
          description: 'Lleva todo el material que quieras, pero elige una sola duración.',
          preview: markedRow(
            [
              slot(364, appCard(`${cardTitle('Material')}<div class="mn-stack" style="gap: 0; align-items: flex-start">${GEAR.map(([label, , picked]) => choice('checkbox', label, { on: picked })).join('')}</div>`, { width: 364, padding: '20px 24px 12px', gap: 0 })),
              slot(364, appCard(`${cardTitle('Duración')}<div role="radiogroup" aria-label="Duración" class="mn-stack" style="gap: 0; align-items: flex-start">${['1 hora', '2 horas', 'Media jornada', 'Todo el día'].map((label, i) => choice('radio', label, { name: 'cb-kind', on: i === 1 })).join('')}</div>`, { width: 364, padding: '20px 24px 12px', gap: 0 })),
            ].map((card, i) => marked(i + 1, card)),
            '28px',
          ),
          legend: [
            { num: 1, label: 'Casillas', detail: '· varias a la vez' },
            { num: 2, label: 'Botones de radio', detail: '· solo una' },
          ],
          code: `<label class="mn-checkbox">
  <input type="checkbox" name="gear" value="mics" checked />
  Dos micrófonos
</label>

<div role="radiogroup" aria-label="Duración">
  <label class="mn-radio"><input type="radio" name="length" value="1" /> 1 hora</label>
  <label class="mn-radio"><input type="radio" name="length" value="2" checked /> 2 horas</label>
</div>`,
        },
        {
          id: 'cb-estados',
          title: 'Estados',
          description: 'La raya indica que solo una parte del grupo está marcada.',
          preview: markedRow(
            ([{}, { error: true }, { off: true }] as const).map((state, i) =>
              marked(
                i + 1,
                `<div aria-hidden="true" style="inline-size: 244px; max-inline-size: 100%; pointer-events: none">${appCard(`<div class="mn-stack" style="gap: 0; align-items: flex-start">${choice('checkbox', 'Sin marcar', { ...state, still: true })}${choice('checkbox', 'Marcada', { ...state, on: true, still: true })}${choice('checkbox', 'A medias', { ...state, mixed: true, still: true })}</div>${LINE}<div class="mn-stack" style="gap: 0; align-items: flex-start">${choice('radio', 'Sin elegir', { ...state, still: true })}${choice('radio', 'Elegida', { ...state, on: true, still: true })}</div>`, { width: 244, padding: '12px 24px', gap: 0 })}</div>`,
              ),
            ),
            '24px 22px',
          ),
          legend: [
            { num: 1, label: 'En reposo', detail: '· se puede cambiar' },
            { num: 2, label: 'Con error', detail: '· falta algo por elegir' },
            { num: 3, label: 'Deshabilitada', detail: '· se ve, pero no responde' },
          ],
          code: `<!-- Con error -->
<label class="mn-checkbox" data-mn-error>
  <input type="checkbox" required aria-invalid="true" /> Acepto las normas
</label>

<!-- Deshabilitada -->
<label class="mn-checkbox"><input type="checkbox" checked disabled /> Marcada</label>

<!-- La raya solo se puede poner desde JavaScript -->
<label class="mn-checkbox"><input type="checkbox" id="all" /> Todo</label>
<script>
  document.querySelector('#all').indeterminate = true;
</script>`,
        },
        {
          id: 'cb-select-all',
          title: 'Grupo',
          description: 'La casilla de arriba marca o quita todo, y muestra una raya si falta algo.',
          preview: `<div data-cb-group style="inline-size: min(440px, 100%)">${appCard(
            `${cardTitle('Alquiler de material', '<span class="mn-label-large mn-text-muted" style="flex-shrink: 0; font-variant-numeric: tabular-nums"><span data-cb-count>3</span> <span>de 4</span></span>')}
            <div>${choice('checkbox', '<strong>Todo el material</strong>', { attrs: 'data-cb-all' })}</div>
            <div class="mn-stack" style="gap: 0; padding-inline-start: 38px">${GEAR.map(([label, price, picked]) => `<div class="mn-row mn-justify-between" style="flex-wrap: nowrap">${choice('checkbox', label, { on: picked, attrs: `data-cb-one="${price}"` })}<span class="mn-body-medium mn-text-muted" style="flex-shrink: 0; font-variant-numeric: tabular-nums">${price}\u00a0€</span></div>`).join('')}</div>
            <div style="padding-block-start: 8px">${amountRow('Total', '<span data-cb-sum>30</span>\u00a0€', true)}</div>`,
            { width: 440, padding: '20px 24px', gap: 0 },
          )}</div>`,
          lang: 'ts',
          code: `const all = document.querySelector<HTMLInputElement>('#all')!;
const items = Array.from(document.querySelectorAll<HTMLInputElement>('[data-item]'));

const sync = () => {
  const picked = items.filter((item) => item.checked).length;
  all.checked = picked === items.length;
  all.indeterminate = picked > 0 && picked < items.length;
};

all.addEventListener('change', () => {
  items.forEach((item) => (item.checked = all.checked));
  sync();
});
items.forEach((item) => item.addEventListener('change', sync));
sync();`,
        },
        {
          id: 'rd-seleccion',
          title: 'Orientación',
          description: 'En columna caben explicaciones; en fila, opciones de una o dos palabras.',
          preview: markedRow(
            [
              slot(364, appCard(`${cardTitle('¿Cuándo vienes?')}<div role="radiogroup" aria-label="¿Cuándo vienes?" class="mn-stack" style="gap: 6px; align-items: flex-start">${([['Por la mañana', 'De 9:00 a 13:00'], ['Por la tarde', 'De 16:00 a 20:00'], ['Todo el día', 'De 9:00 a 20:00']] as const).map(([label, note], i) => choice('radio', label, { note, name: 'cb-when', on: i === 0 })).join('')}</div>`, { width: 364, height: 236, padding: '20px 24px 14px', gap: 4 })),
              slot(364, appCard(`${cardTitle('¿Cuántos sois?')}<div role="radiogroup" aria-label="¿Cuántos sois?" class="mn-row" style="gap: 0 20px">${['1', '2', '3', '4'].map((label, i) => choice('radio', label, { name: 'cb-people', on: i === 1 })).join('')}</div>${LINE}${cardTitle('¿En qué formato?')}<div role="radiogroup" aria-label="¿En qué formato?" class="mn-row" style="gap: 0 20px">${['WAV', 'MP3'].map((label, i) => choice('radio', label, { name: 'cb-format', on: i === 0 })).join('')}</div>`, { width: 364, height: 236, padding: '20px 24px 14px', gap: 4 })),
            ].map((card, i) => marked(i + 1, card)),
            '28px',
          ),
          legend: [
            { num: 1, label: 'En columna', detail: '· con una línea de apoyo' },
            { num: 2, label: 'En fila', detail: '· para textos muy cortos' },
          ],
          code: `<!-- En columna -->
<div role="radiogroup" aria-label="¿Cuándo vienes?" class="mn-stack">
  <label class="mn-radio"><input type="radio" name="when" value="am" checked /> Por la mañana</label>
  <label class="mn-radio"><input type="radio" name="when" value="pm" /> Por la tarde</label>
</div>

<!-- En fila -->
<div role="radiogroup" aria-label="¿En qué formato?" class="mn-row">
  <label class="mn-radio"><input type="radio" name="format" value="wav" checked /> WAV</label>
  <label class="mn-radio"><input type="radio" name="format" value="mp3" /> MP3</label>
</div>`,
        },
        {
          id: 'cb-label-position',
          title: 'Etiqueta',
          description: 'En un formulario, la casilla va delante; en una lista con fotos, al final.',
          preview: markedRow(
            [
              slot(364, appCard(`${cardTitle('Al terminar')}<div class="mn-stack" style="gap: 8px; align-items: flex-start">${choice('checkbox', 'Enviarme el audio', { note: 'Por correo, el mismo día', on: true })}${choice('checkbox', 'Guardar una copia', { note: 'Durante 30 días', on: true })}${choice('checkbox', 'Factura de empresa', { note: 'Con los datos de tu cuenta' })}</div>`, { width: 364, height: 236, padding: '20px 24px 14px', gap: 4 })),
              slot(364, appCard(`${cardTitle('¿Qué grabamos?')}<div class="mn-stack" style="gap: 8px">${EPISODES.map(([photo, title, meta, picked]) => `<label class="mn-checkbox" style="justify-content: space-between; inline-size: 100%"><span style="flex: 1 1 auto; min-inline-size: 0">${mediaRow(photo, title, meta)}</span><input type="checkbox"${picked ? ' checked' : ''} style="order: 1" /></label>`).join('')}</div>`, { width: 364, height: 236, padding: '20px 24px 14px', gap: 4 })),
            ].map((card, i) => marked(i + 1, card)),
            '28px',
          ),
          legend: [
            { num: 1, label: 'Delante', detail: '· se lee después de la casilla' },
            { num: 2, label: 'Al final', detail: '· la foto y el texto van primero' },
          ],
          code: `<!-- Casilla delante -->
<label class="mn-checkbox"><input type="checkbox" checked /> Enviarme el audio</label>

<!-- Casilla al final -->
<label class="mn-checkbox" style="flex-direction: row-reverse; justify-content: space-between">
  <input type="checkbox" checked /> Cocina lenta
</label>`,
        },
        {
          id: 'cb-rd-validacion',
          title: 'Errores',
          description: 'Pulsa «Reservar» sin elegir nada y mira cómo se marca lo que falta.',
          preview: appCard(
            `<form id="cmp-cb-book" data-mn-validate class="mn-stack" style="gap: 0">
              ${cardTitle('Reservar el estudio')}
              <div role="radiogroup" aria-label="Duración" class="mn-stack" style="gap: 4px; align-items: flex-start">${([['1 hora', '20'], ['2 horas', '36'], ['Todo el día', '120']] as const).map(([label, price]) => choice('radio', label, { note: `${price}\u00a0€`, name: 'cb-book-hours', attrs: `value="${price}" required` })).join('')}<div style="min-block-size: 20px"><p data-mn-error-msg>Elige cuánto tiempo necesitas</p></div></div>
              ${LINE}
              ${choice('checkbox', 'Acepto las normas del estudio', { attrs: 'name="cb-book-rules" required aria-describedby="cmp-cb-miss-rules"' })}
              <div style="min-block-size: 20px"><p id="cmp-cb-miss-rules" data-mn-error-msg>Acepta las normas para reservar</p></div>
              <div class="mn-row" style="gap: 8px; padding-block-start: 10px"><button type="submit" class="mn-button" data-mn-variant="filled">Reservar</button><button type="reset" class="mn-button" data-mn-variant="text">Vaciar</button><span role="status" class="mn-label-large" style="margin-inline-start: 8px; color: var(--mn-color-primary)"><span data-cb-done hidden>Estudio reservado</span></span></div>
            </form>`,
            { width: 440, padding: '20px 24px' },
          ),
          code: `<form data-mn-validate>
  <fieldset class="mn-fieldset">
    <legend>Duración</legend>
    <label class="mn-radio"><input type="radio" name="hours" value="1" required /> 1 hora</label>
    <label class="mn-radio"><input type="radio" name="hours" value="2" /> 2 horas</label>
    <p data-mn-error-msg>Elige cuánto tiempo necesitas</p>
  </fieldset>

  <label class="mn-checkbox"><input type="checkbox" name="rules" required /> Acepto las normas</label>
  <p data-mn-error-msg>Acepta las normas para reservar</p>

  <button class="mn-button">Reservar</button>
</form>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Casillas para elegir varias',
          caption: 'Dejan claro que se puede llevar todo lo que haga falta.',
          preview: bookScreen('Material', [choice('checkbox', 'Micrófonos', { on: true, still: true }), choice('checkbox', 'Auriculares', { on: true, still: true }), choice('checkbox', 'Cámara', { still: true })]),
        },
        {
          kind: 'dont',
          title: 'Interruptores en un formulario',
          caption: 'Parece que cada uno actúa al momento, y aquí nada cambia hasta reservar.',
          preview: bookScreen('Material', (['Micrófonos', 'Auriculares', 'Cámara'] as const).map((label, i) => `<label class="mn-switch"><input type="checkbox" role="switch" tabindex="-1"${i < 2 ? ' checked' : ''} /><span class="mn-body-large">${label}</span></label>`)),
        },
        {
          kind: 'do',
          title: 'Botones de radio para elegir una',
          caption: 'Al elegir otra duración, la anterior se quita sola.',
          preview: bookScreen('Duración', [choice('radio', '1 hora', { still: true }), choice('radio', '2 horas', { on: true, still: true }), choice('radio', 'Todo el día', { still: true })]),
        },
        {
          kind: 'dont',
          title: 'Casillas si solo vale una',
          caption: 'Permiten marcar dos duraciones y nadie sabe cuál es la buena.',
          preview: bookScreen('Duración', [choice('checkbox', '1 hora', { on: true, still: true }), choice('checkbox', '2 horas', { on: true, still: true }), choice('checkbox', 'Todo el día', { still: true })]),
        },
        {
          kind: 'do',
          title: 'Textos en positivo',
          caption: 'Marcar significa sí, y se entiende a la primera.',
          preview: bookScreen('Al terminar', [choice('checkbox', 'Enviarme el audio', { on: true, still: true }), choice('checkbox', 'Avisarme el día antes', { on: true, still: true }), choice('checkbox', 'Guardar una copia', { still: true })]),
        },
        {
          kind: 'caution',
          title: 'Textos en negativo',
          caption: 'Marcar una casilla que dice «no» obliga a leerla dos veces.',
          preview: bookScreen('Al terminar', [choice('checkbox', 'No enviarme el audio', { still: true }), choice('checkbox', 'No avisarme antes', { still: true }), choice('checkbox', 'No guardar copia', { on: true, still: true })]),
        },
      ],
    },
    develop: {
      intro:
        'Son los controles del navegador: se ven, se usan con el teclado y se envían sin JavaScript. Solo hace falta para el guion de una casilla de grupo y para enseñar los errores en la página.',
      usageTabs: [
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<label class="mn-checkbox">
  <input type="checkbox" name="alerts" value="email" checked />
  Recibir alertas por correo
</label>

<fieldset class="mn-fieldset">
  <legend>Método de envío</legend>
  <label class="mn-radio"><input type="radio" name="delivery" value="courier" checked /> Mensajería 24h</label>
  <label class="mn-radio"><input type="radio" name="delivery" value="pickup" /> Punto de entrega</label>
</fieldset>`,
        },
        {
          label: 'Con errores',
          lang: 'HTML',
          code: `<form data-mn-validate>
  <fieldset class="mn-fieldset">
    <legend>Método de envío</legend>
    <label class="mn-radio"><input type="radio" name="delivery" value="courier" required /> Mensajería 24h</label>
    <label class="mn-radio"><input type="radio" name="delivery" value="pickup" /> Punto de entrega</label>
    <p data-mn-error-msg></p>
  </fieldset>

  <label class="mn-checkbox"><input type="checkbox" name="terms" required /> Acepto las condiciones</label>
  <p data-mn-error-msg></p>
</form>`,
        },
      ],
      examples: [
        {
          title: 'Una casilla para todas',
          description: 'La de arriba marca o quita las demás. Si solo hay algunas, enseña un guion.',
          lang: 'TS',
          code: `const all = document.querySelector<HTMLInputElement>('#all')!;
const items = [...document.querySelectorAll<HTMLInputElement>('[data-item]')];

const sync = () => {
  const count = items.filter((item) => item.checked).length;
  all.checked = count === items.length;
  all.indeterminate = count > 0 && count < items.length;
};

all.addEventListener('change', () => items.forEach((item) => (item.checked = all.checked)));
items.forEach((item) => item.addEventListener('change', sync));
sync();`,
        },
        {
          title: 'Tu mensaje o el del navegador',
          description: 'Lo que escribas en data-mn-error-msg es lo que se enseña. Vacío, dice lo que diría el navegador, en el idioma de cada persona.',
          lang: 'HTML',
          code: `<label class="mn-checkbox"><input type="checkbox" name="terms" required /> Acepto las condiciones</label>
<p data-mn-error-msg>Sin aceptarlas no podemos reservar</p>`,
        },
        {
          title: 'Comprobar antes de enviar',
          description: 'Útil en un formulario por pasos: marca lo que falta, lleva el foco a lo primero y dice si está todo bien.',
          lang: 'TS',
          code: `import { validateForm } from '@moni-labs/ui';

next.addEventListener('click', () => {
  if (validateForm(step)) showNextStep(); // «step» es el <form> o un <fieldset>
});`,
        },
      ],
      attributes: [
        { name: '.mn-checkbox', type: 'clase', description: 'Una casilla. Va en el <label>, con el <input type="checkbox"> primero y después su texto.' },
        { name: '.mn-radio', type: 'clase', description: 'Una opción de varias, con un <input type="radio">. Las que van juntas tienen el mismo `name`.' },
        { name: '.mn-fieldset', type: 'clase', description: 'Grupo con borde y título, para las opciones que responden a lo mismo. El título va en un <legend>.' },
        { name: 'data-mn-error', type: 'booleano', description: 'En la casilla o en la opción. La pinta con el color de error; en un formulario con data-mn-validate se pone y se quita solo.' },
        { name: 'data-mn-error-msg', type: 'atributo', description: 'Dónde sale el mensaje: justo después de la casilla, dentro del grupo de opciones, o enlazado con aria-describedby.' },
        { name: 'aria-disabled', type: '"true"', description: 'Solo el aspecto de apagada. Para que no se pueda cambiar, usa `disabled` en el <input>.' },
      ],
      jsApi: [
        { name: 'validateField(field, options?)', type: '{ valid, message, validity }', description: 'Revisa una casilla o un grupo de opciones y enseña su aviso.' },
        { name: 'validateForm(form, options?)', type: 'boolean', description: 'Revisa un formulario o un <fieldset>, enseña lo que falla y lleva el foco a lo primero.' },
      ],
      events: [
        { name: 'change', type: 'Event', description: 'Se ha marcado o quitado. El <input> dice cómo está con `checked`.' },
      ],
      notes: [
        'El guion se pone desde JavaScript, con `input.indeterminate = true`. No cambia lo que envía el formulario.',
        'Para poner el texto antes de la casilla, añade `flex-direction: row-reverse` al <label> y deja el <input> primero.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de una casilla y de un radio',
        caption: 'Una casilla marcada, un radio elegido y otro sin elegir.',
        markup: `
          <svg viewBox="10 -6 680 208" role="img" aria-label="Partes de una casilla y de un radio">
            <rect x="64" y="54" width="72" height="72" rx="14" fill="none" stroke="var(--mn-color-outline)" stroke-width="1.4" stroke-dasharray="4 4" />
            <rect x="85" y="75" width="30" height="30" rx="4.5" fill="var(--mn-color-primary)" />
            <path d="M93 90 L98.5 95.5 L108 84.5" fill="none" stroke="var(--mn-color-on-primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            <text x="145" y="98" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="24" font-weight="400">Avisos</text>

            <rect x="378" y="54" width="72" height="72" rx="14" fill="none" stroke="var(--mn-color-outline)" stroke-width="1.4" stroke-dasharray="4 4" />
            <circle cx="414" cy="90" r="14" fill="none" stroke="var(--mn-color-primary)" stroke-width="3" />
            <circle cx="414" cy="90" r="7.5" fill="var(--mn-color-primary)" />
            <text x="460" y="98" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="24" font-weight="400">Con cita</text>
            <circle cx="622" cy="90" r="14" fill="none" stroke="var(--mn-color-on-surface-variant)" stroke-width="3" />

            <line x1="100" y1="54" x2="100" y2="34" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <circle cx="100" cy="54" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline)" stroke-width="1.4" />
            ${svgCallout(100, 22, 1)}

            <line x1="100" y1="105" x2="100" y2="162" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <circle cx="100" cy="105" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline)" stroke-width="1.4" />
            ${svgCallout(100, 174, 2)}

            <line x1="186" y1="104" x2="186" y2="162" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(186, 174, 3)}

            <line x1="414" y1="76" x2="414" y2="34" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <circle cx="414" cy="76" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline)" stroke-width="1.4" />
            ${svgCallout(414, 22, 4)}

            <line x1="622" y1="104" x2="622" y2="162" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <circle cx="622" cy="104" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline)" stroke-width="1.4" />
            ${svgCallout(622, 174, 5)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Zona para pulsar', detail: '· al menos 48px' },
          { num: 2, label: 'Casilla', detail: '· se rellena al marcarla' },
          { num: 3, label: 'Texto', detail: '· también se pulsa' },
          { num: 4, label: 'Radio elegido', detail: '· uno de cada grupo' },
          { num: 5, label: 'Radio sin elegir', detail: '· solo el anillo' },
        ],
      },
      measurements: [
        { property: 'Zona para pulsar', tokenOrAttr: '--mn-touch-target', value: '48px', note: 'Como mínimo, de alto y de ancho' },
        { property: 'Casilla', tokenOrAttr: '.mn-checkbox > input', value: '18px', note: 'Con esquinas de 2px' },
        { property: 'Radio', tokenOrAttr: '.mn-radio > input', value: '20px', note: 'Su punto, 10px' },
        { property: 'Borde', tokenOrAttr: 'border', value: '2px' },
        { property: 'Hasta el texto', tokenOrAttr: 'gap', value: '18px', note: 'Para que quepa el anillo de foco' },
        { property: 'Halo', tokenOrAttr: ':hover', value: '40px' },
      ],
      tokens: [
        { property: 'Sin marcar', tokenOrAttr: '--mn-color-on-surface-variant', value: 'borde' },
        { property: 'Marcado', tokenOrAttr: '--mn-color-primary / --mn-color-on-primary', value: 'fondo / marca' },
        { property: 'Con error', tokenOrAttr: '--mn-color-error / --mn-color-on-error', value: 'fondo / marca' },
        { property: 'Texto', tokenOrAttr: '--mn-color-on-surface', value: 'color' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Un halo alrededor del control' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'A 2px del control' },
        { property: 'A medias', tokenOrAttr: 'indeterminate', value: '12px', note: 'Una línea en lugar de la marca' },
        { property: 'Deshabilitado', tokenOrAttr: ':disabled', value: '38%', note: 'También su texto' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'Marcado, toma el color de selección del sistema. Con error, el borde va a rayas' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Pasa de una casilla a otra. Un grupo de opciones es una sola parada.' },
        { keys: 'Espacio', action: 'Marca o quita la casilla, y elige la opción que tiene el foco.' },
        { keys: 'Flechas', action: 'En un grupo, elige la opción siguiente o la anterior. Al llegar al final vuelve a empezar.' },
        { keys: 'Enter', action: 'No cambia nada: en un formulario, lo envía.' },
      ],
      focus: [
        'Con teclado, un anillo de 3px rodea la casilla o la opción.',
        'El foco lo recibe el <input> del navegador, nunca un dibujo.',
      ],
      aria: [
        { part: 'Casilla', role: 'checkbox', attributes: 'checked, required, aria-invalid', state: 'Con el guion se lee que está a medias' },
        { part: 'Opción', role: 'radio', attributes: 'checked, required', state: 'Se lee cuál está elegida y cuántas hay' },
        { part: 'Grupo', role: 'group', attributes: '<fieldset> y <legend>', state: 'Al entrar se lee su título' },
        { part: 'Mensaje de error', role: 'alert', attributes: 'aria-describedby', state: 'Lo enlaza el formulario con lo que falla' },
      ],
      touchAndContrast: [
        'Se tocan en 48 × 48 píxeles, y también pulsando su texto.',
        'Con colores forzados usan los del sistema, también apagadas.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la marca y el punto aparecen sin crecer.',
      verified: [
        'En Chrome, Firefox y Safari: avisos de casillas y grupos de opciones, vuelta al principio y lo que envía el formulario (scripts/browser-checks/forms.ts).',
      ],
      considerations: [
        'Si solo se puede elegir una cosa, usa opciones y no casillas, siempre con el título del grupo.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'checkbox-checked',
    workbenchStory: 'checkbox-radio',
    mount: (container, tab) => {
      if (tab !== 'resumen') return;
      const disposers: Array<() => void> = [];
      const on = (el: EventTarget | null, type: string, handler: (event: Event) => void) => {
        if (!el) return;
        el.addEventListener(type, handler);
        disposers.push(() => el.removeEventListener(type, handler));
      };
      const all = <T extends HTMLElement = HTMLInputElement>(selector: string, root: ParentNode = container) => Array.from(root.querySelectorAll<T>(selector));

      // Still specimens whose state only exists in JavaScript
      all('[data-cb-mixed]').forEach((input) => (input.indeterminate = true));

      // A box over its group: hero and "Grupo"
      all<HTMLElement>('[data-cb-group]').forEach((group) => {
        const parent = group.querySelector<HTMLInputElement>('[data-cb-all]')!;
        const items = all('[data-cb-one]', group);
        const sync = () => {
          const picked = items.filter((item) => item.checked);
          parent.checked = picked.length === items.length;
          parent.indeterminate = picked.length > 0 && picked.length < items.length;
          const count = group.querySelector('[data-cb-count]');
          if (count) count.textContent = String(picked.length);
          const sum = group.querySelector('[data-cb-sum]');
          if (sum) sum.textContent = String(picked.reduce((total, item) => total + Number(item.dataset.cbOne), 0));
          if (go) go.disabled = picked.length < items.length;
        };
        const go = group.querySelector<HTMLButtonElement>('[data-cb-go]');
        on(go, 'click', () => all<HTMLElement>('span', go!).forEach((label) => (label.hidden = !label.hidden)));
        on(parent, 'change', () => {
          items.forEach((item) => (item.checked = parent.checked));
          sync();
        });
        items.forEach((item) => on(item, 'change', sync));
        sync();
      });

      // Booking that points at what is missing
      const form = container.querySelector<HTMLFormElement>('#cmp-cb-book');
      if (form) {
        const done = form.querySelector<HTMLElement>('[data-cb-done]')!;
        // It only gets here with everything filled in
        on(form, 'submit', (event) => {
          event.preventDefault();
          done.hidden = false;
        });
        for (const type of ['input', 'reset']) on(form, type, () => (done.hidden = true));
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },

  {
    slug: 'switch',
    title: 'Switch',
    category: 'Selección',
    icon: ICONS.toggle,
    summary: 'Enciende o apaga un ajuste al momento, sin tener que guardar.',
    keywords: ['switch', 'toggle', 'interruptor', 'mn-switch', 'elementinternals', 'form'],
    elements: ['mn-switch'],
    cssModule: 'controls.min.css',
    cardPreview: `
      <div class="mn-row" style="gap: 16px; pointer-events: none">
        <mn-switch checked icons="selected" tabindex="-1" aria-label="Activo"></mn-switch>
        <mn-switch tabindex="-1" aria-label="Inactivo"></mn-switch>
      </div>
    `,
    heroPreview: `
      <div class="doc-mini-app doc-mini-app--compact" data-room style="border-radius: 24px">
        ${roomView('148px', true)}
        <div class="mn-stack" style="gap: 0; padding: 16px 22px 14px">
          <span class="mn-title-large" style="padding-block-end: 4px">Jardín de invierno</span>
          ${switchRow('Luz', { on: true, end: true, icons: 'selected', attrs: 'data-room-key="light"' })}
          ${switchRow('Tono cálido', { end: true, icons: 'selected', attrs: 'data-room-key="warm"' })}
          ${switchRow('Persianas', { end: true, icons: 'selected', attrs: 'data-room-key="blinds"' })}
        </div>
      </div>
    `,
    overview: {
      introLead:
        'Un interruptor enciende o apaga un ajuste. El cambio se nota al momento, sin guardar nada.',
      introFigure: {
        preview: `<div aria-hidden="true" data-room style="inline-size: 100%; display: grid; justify-items: center; pointer-events: none"><div class="doc-mini-app" style="max-inline-size: 312px; border-radius: 22px; background: var(--doc-demo-card)"><div class="mn-stack" style="gap: 0; padding: 18px 22px 12px"><span class="mn-title-medium mn-emphasized" style="padding-block-end: 4px">Casa</span>${switchRow('Luz del porche', { on: true, end: true, icons: 'selected', still: true })}${switchRow('Riego del jardín', { note: 'Cada día a las 7:00', on: true, end: true, icons: 'selected', still: true })}${switchRow('Música', { end: true, icons: 'selected', still: true })}</div></div></div>`,
        caption: 'El nombre va primero y el interruptor, siempre en el mismo borde.',
      },
      highlights: [
        'El ajuste cambia en cuanto se toca, sin botón de guardar.',
        'El botón crece al encender y se estira un poco más al pulsar.',
        'Una marca o un aspa ayudan a leer el estado sin fijarse en el color.',
        'Sirve para una sola cosa que está encendida o apagada.',
      ],
      examples: [
        {
          id: 'sw-sala',
          title: 'Pruébalo',
          description: 'Apaga la luz, cambia el tono o baja las persianas: la sala responde al momento.',
          preview: `<div class="doc-mini-app" data-room style="flex-flow: row wrap; max-inline-size: 720px; border-radius: 24px; background: var(--doc-demo-card)">
            <div style="flex: 999 1 340px; min-inline-size: 0">${roomView('312px')}</div>
            <div class="mn-stack" style="flex: 1 1 280px; justify-content: center; gap: 0; padding: 22px 24px 16px; box-sizing: border-box"><span class="mn-title-large" style="padding-block-end: 8px">Jardín de invierno</span>${switchRow('Luz', { note: 'Techo y lámparas', on: true, end: true, attrs: 'data-room-key="light"' })}${switchRow('Tono cálido', { note: 'Como al atardecer', end: true, attrs: 'data-room-key="warm"' })}${switchRow('Persianas', { note: 'Bajadas del todo', end: true, attrs: 'data-room-key="blinds"' })}</div>
          </div>`,
          code: `<label class="mn-switch">
  <input type="checkbox" role="switch" checked />
  Luz
</label>

<!-- Como componente web -->
<mn-switch checked aria-label="Luz"></mn-switch>`,
        },
        {
          id: 'sw-estados',
          title: 'Estados',
          description: 'El botón crece al encender y todavía más mientras se pulsa.',
          preview: markedRow(
            (
              [
                ['', '', false],
                ['--_handle: var(--mn-color-on-surface-variant); --_state: var(--mn-state-hover)', '--_handle: var(--mn-color-primary-container); --_state: var(--mn-state-hover)', false],
                ['outline: var(--mn-focus-width) solid var(--mn-focus-color); outline-offset: var(--mn-focus-offset)', 'outline: var(--mn-focus-width) solid var(--mn-focus-color); outline-offset: var(--mn-focus-offset)', false],
                ['--_size: 28px; --_handle: var(--mn-color-on-surface-variant); --_state: var(--mn-state-press)', '--_size: 28px; --_handle: var(--mn-color-primary-container); --_state: var(--mn-state-press)', false],
                ['', '', true],
              ] as const
            ).map(([rest, active, off], i) => marked(i + 1, `<div class="mn-stack" style="gap: 12px; align-items: center; zoom: 1.2">${switchRow('', { still: true, off, face: rest })}${switchRow('', { on: true, still: true, off, face: active })}</div>`)),
            '24px 56px',
            'center',
            { still: true },
          ),
          legend: [
            { num: 1, label: 'En reposo' },
            { num: 2, label: 'Con el cursor' },
            { num: 3, label: 'Con el foco' },
            { num: 4, label: 'Al pulsar' },
            { num: 5, label: 'Deshabilitado' },
          ],
          code: `<label class="mn-switch"><input type="checkbox" role="switch" checked /> Encendido</label>
<label class="mn-switch"><input type="checkbox" role="switch" /> Apagado</label>
<label class="mn-switch"><input type="checkbox" role="switch" checked disabled /> Deshabilitado</label>`,
        },
        {
          id: 'sw-iconos',
          title: 'Iconos',
          description: 'Un icono dentro del botón confirma el estado sin depender del color.',
          preview: markedRow(
            ([undefined, 'selected', 'both'] as const).map((icons, i) => marked(i + 1, slot(244, appCard(`${switchRow('Luz', { on: true, end: true, icons })}${switchRow('Música', { end: true, icons })}`, { width: 244, padding: '10px 22px', gap: 0 })))),
            '24px 22px',
          ),
          legend: [
            { num: 1, label: 'Sin iconos', detail: '· la versión más limpia' },
            { num: 2, label: 'Al encender', detail: '· solo la marca' },
            { num: 3, label: 'Siempre', detail: '· marca o aspa' },
          ],
          code: `<label class="mn-switch" data-mn-icons="selected">
  <input type="checkbox" role="switch" checked /> Luz
</label>

<label class="mn-switch" data-mn-icons="both">
  <input type="checkbox" role="switch" /> Música
</label>`,
        },
        {
          id: 'sw-texto-apoyo',
          title: 'Etiqueta',
          description: 'En una lista, el interruptor va al final; si está solo, junto a su texto.',
          preview: markedRow(
            [
              slot(364, appCard(`${cardTitle('Cocina')}${switchRow('Luz de la encimera', { note: 'Se apaga sola a las 23:00', on: true, end: true })}${switchRow('Extractor', { note: 'Al mínimo', end: true })}${switchRow('Detector de humo', { note: 'Pila al 80%', on: true, end: true })}`, { width: 364, height: 236, padding: '20px 24px 14px', gap: 0 })),
              slot(364, appCard(`${photoBlock('concertStage', 128, { radius: 14 })}${switchRow('Luces de fiesta', { on: true })}`, { width: 364, height: 236, padding: '20px 24px 14px', gap: 12 })),
            ].map((card, i) => marked(i + 1, card)),
            '28px',
          ),
          legend: [
            { num: 1, label: 'Al final', detail: '· todos alineados en el borde' },
            { num: 2, label: 'Delante', detail: '· cerca de lo que controla' },
          ],
          code: `<!-- Interruptor al final, con texto de apoyo -->
<label class="mn-switch" data-mn-label="end">
  <input type="checkbox" role="switch" checked />
  <span class="mn-stack">
    <span class="mn-body-large">Luz de la encimera</span>
    <span class="mn-body-small mn-text-muted">Se apaga sola a las 23:00</span>
  </span>
</label>

<!-- Interruptor delante -->
<label class="mn-switch"><input type="checkbox" role="switch" checked /> Luces de fiesta</label>`,
        },
        {
          id: 'sw-lista-ajustes',
          title: 'Interruptor principal',
          description: 'Apaga los avisos y los de abajo se quedan como estaban, pero no responden.',
          preview: `<div id="cmp-sw-alerts" style="inline-size: min(440px, 100%)">${appCard(
            `<div data-sw-bar style="padding: 4px 20px; border-radius: 20px">${switchRow('<strong>Avisos de casa</strong>', { on: true, end: true, icons: 'selected', attrs: 'data-sw-main' })}</div>
            <div style="padding: 4px 20px 0">${switchRow('Timbre', { note: 'Suena también en el móvil', on: true, end: true, icons: 'selected', attrs: 'data-sw-part' })}${switchRow('Movimiento en el jardín', { note: 'Solo por la noche', end: true, icons: 'selected', attrs: 'data-sw-part' })}${switchRow('Fuga de agua', { note: 'Cocina y baño', on: true, end: true, icons: 'selected', attrs: 'data-sw-part' })}</div>`,
            { width: 440, padding: '16px', gap: 4 },
          )}</div>`,
          lang: 'ts',
          code: `const main = document.querySelector<HTMLInputElement>('#alerts')!;
const parts = document.querySelectorAll<HTMLInputElement>('[data-alert]');

main.addEventListener('change', () => {
  parts.forEach((part) => (part.disabled = !main.checked));
});`,
        },
        {
          id: 'sw-error',
          title: 'Errores',
          description: 'Pulsa «Ya me voy» con la alarma apagada y mira cómo se señala.',
          preview: `<div id="cmp-sw-trip" style="inline-size: min(440px, 100%)">${appCard(
            `${cardTitle('Antes de salir de viaje')}
            ${switchRow('Riego automático', { note: 'Cada dos días', on: true, end: true })}
            ${switchRow('Alarma', { note: '<span data-sw-say="idle">Puertas y ventanas</span><span data-sw-say="missing" hidden style="color: var(--mn-color-error)">Enciéndela antes de salir</span><span data-sw-say="gone" hidden>Puertas y ventanas vigiladas</span>', end: true, attrs: 'data-sw-alarm' })}
            <div class="mn-row" style="gap: 12px; padding-block-start: 12px"><button type="button" class="mn-button" data-mn-variant="filled" data-sw-leave>Ya me voy</button><span role="status" class="mn-label-large" style="color: var(--mn-color-primary)"><span data-sw-say="gone" hidden>Casa protegida. Buen viaje</span></span></div>`,
            { width: 440, padding: '20px 24px', gap: 0 },
          )}</div>`,
          code: `<label class="mn-switch" data-mn-label="end" data-mn-error>
  <input type="checkbox" role="switch" aria-invalid="true" aria-describedby="alarm-note" />
  <span class="mn-stack">
    <span class="mn-body-large">Alarma</span>
    <span class="mn-body-small" id="alarm-note">Enciéndela antes de salir</span>
  </span>
</label>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'El cambio, al momento',
          caption: 'Se enciende el interruptor y se enciende la luz.',
          preview: roomScreen(`${switchRow('Luz', { on: true, end: true, still: true })}${switchRow('Persianas', { end: true, still: true })}`),
        },
        {
          kind: 'dont',
          title: 'Un interruptor con «Guardar»',
          caption: 'Parece encendido, pero la sala sigue a oscuras hasta que alguien guarda.',
          preview: roomScreen(`${switchRow('Luz', { on: true, end: true, still: true })}<span class="mn-row" style="justify-content: flex-end"><span class="mn-button" data-mn-variant="filled" data-mn-size="s">Guardar</span></span>`, false),
        },
        {
          kind: 'do',
          title: 'Di qué se enciende',
          caption: 'El texto nombra la cosa y el interruptor dice cómo está.',
          preview: homeScreen('Jardín', `${switchRow('Luz del porche', { on: true, end: true, still: true })}${switchRow('Riego', { end: true, still: true })}${switchRow('Música', { on: true, end: true, still: true })}`),
        },
        {
          kind: 'dont',
          title: 'El estado dentro del texto',
          caption: '«Riego apagado» deja la duda: ¿es lo que pasa ahora o lo que pasará al tocar?',
          preview: homeScreen('Jardín', `${switchRow('Luz encendida', { on: true, end: true, still: true })}${switchRow('Riego apagado', { end: true, still: true })}${switchRow('Música encendida', { on: true, end: true, still: true })}`),
        },
        {
          kind: 'do',
          title: 'Botones para elegir entre dos',
          caption: 'Las dos opciones se leen y se ve cuál está elegida.',
          preview: homeScreen('Calefacción', `<div class="mn-row mn-justify-between" style="flex-wrap: nowrap; min-block-size: 72px"><span class="mn-body-large">Modo</span><div class="mn-button-group" data-mn-variant="connected" data-mn-size="s"><span class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="true">Día</span><span class="mn-button" data-mn-variant="tonal" data-mn-size="s" aria-pressed="false">Noche</span></div></div>`),
        },
        {
          kind: 'caution',
          title: 'Un interruptor entre dos nombres',
          caption: 'Ninguno de los dos significa «apagado», así que cuesta saber cuál manda.',
          preview: homeScreen('Calefacción', `<div class="mn-row" style="flex-wrap: nowrap; justify-content: center; gap: 16px; min-block-size: 72px"><span class="mn-body-large">Día</span>${switchRow('', { on: true, still: true })}<span class="mn-body-large">Noche</span></div>`),
        },
      ],
    },
    develop: {
      intro:
        'Con la etiqueta <mn-switch> basta. En HTML es una casilla del navegador con role="switch", y funciona sin JavaScript.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-switch name="wifi" icons="selected" checked>Wi-Fi</mn-switch>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<label class="mn-switch" data-mn-icons="selected">
  <input type="checkbox" role="switch" name="wifi" checked />
  Wi-Fi
</label>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { defineElements } from '@moni-labs/ui-elements';

defineElements();

const wifi = document.querySelector('mn-switch')!;
wifi.addEventListener('change', () => saveSetting('wifi', wifi.checked));`,
        },
      ],
      examples: [
        {
          title: 'Fila de ajustes',
          description: 'El texto empieza la fila y el interruptor la termina, alineado con los demás. Los mismos atributos valen en <mn-switch>.',
          lang: 'HTML',
          code: `<label class="mn-switch" data-mn-label="end" style="inline-size: 100%; justify-content: space-between">
  <input type="checkbox" role="switch" checked />
  <span>Descanso nocturno</span>
</label>`,
        },
        {
          title: 'Obligatorio',
          description: 'El formulario no se envía hasta que se enciende, y el mensaje sale debajo.',
          lang: 'HTML',
          code: `<form data-mn-validate>
  <mn-switch name="alarm" required>Alarma</mn-switch>
  <p data-mn-error-msg>Enciéndela antes de salir</p>
  <button class="mn-button" data-mn-variant="filled">Ya me voy</button>
</form>`,
        },
      ],
      attributes: [
        { name: '.mn-switch', type: 'clase', description: 'Un interruptor. Va en el <label>, con un <input type="checkbox" role="switch"> primero y después su texto.' },
        { name: 'data-mn-label', type: '"end"', description: 'Pone el texto primero y el interruptor al final.' },
        { name: 'data-mn-icons', type: '"selected" | "both"', description: 'Icono en el botón redondo: una marca al encender, o también una cruz al apagar.' },
        { name: 'data-mn-error', type: 'booleano', description: 'Lo pinta con el color de error. En un formulario con data-mn-validate se pone y se quita solo.' },
        { name: 'aria-disabled', type: '"true"', description: 'Solo el aspecto de apagado. Para que no se pueda cambiar, usa `disabled`.' },
      ],
      jsApi: [
        { name: 'checkValidity(), reportValidity(), setCustomValidity(message)', type: '<mn-switch>', description: 'Como en un campo del navegador.' },
        { name: ':state(checked), :state(disabled), :state(invalid)', type: 'CSS', description: 'Para cambiar <mn-switch> desde tu CSS según cómo esté.' },
      ],
      events: [
        { name: 'change', type: 'Event', description: 'Se ha encendido o apagado. Cómo ha quedado está en `checked`.' },
      ],
      notes: [
        'Los iconos los dibuja el CSS con `clip-path` en `input::after`. Para usar otros, cámbialo en tu hoja de estilos.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un switch',
        caption: 'Apagado y encendido.',
        markup: `
          <svg viewBox="-4 -10 680 216" role="img" aria-label="Partes de un switch, apagado y encendido">
            <rect x="108" y="70" width="78" height="48" rx="24" fill="var(--mn-color-surface-container-highest)" stroke="var(--mn-color-outline)" stroke-width="3" />
            <circle cx="131" cy="94" r="12" fill="var(--mn-color-outline)" />

            <rect x="314" y="58" width="90" height="72" rx="14" fill="none" stroke="var(--mn-color-outline)" stroke-width="1.4" stroke-dasharray="4 4" />
            <rect x="320" y="70" width="78" height="48" rx="24" fill="var(--mn-color-primary)" />
            <circle cx="372" cy="94" r="21" fill="none" stroke="var(--mn-color-on-primary)" stroke-width="1.2" stroke-dasharray="3 3" opacity="0.55" />
            <circle cx="372" cy="94" r="18" fill="var(--mn-color-on-primary)" />

            <text x="442" y="100" fill="var(--mn-color-on-surface)" font-family="var(--mn-font-plain)" font-size="18" font-weight="500">Modo enfoque</text>

            <line x1="186" y1="94" x2="232" y2="94" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <circle cx="186" cy="94" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline)" stroke-width="1.4" />
            ${svgCallout(244, 94, 1)}

            <line x1="131" y1="106" x2="131" y2="166" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <circle cx="131" cy="106" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline)" stroke-width="1.4" />
            ${svgCallout(131, 178, 2)}

            <line x1="332" y1="58" x2="332" y2="28" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <circle cx="332" cy="58" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline)" stroke-width="1.4" />
            ${svgCallout(332, 18, 3)}

            <line x1="372" y1="112" x2="372" y2="166" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <circle cx="372" cy="112" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline)" stroke-width="1.4" />
            ${svgCallout(372, 178, 4)}

            <line x1="498" y1="108" x2="498" y2="166" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            ${svgCallout(498, 178, 5)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Pista', detail: '· con borde, cuando está apagado' },
          { num: 2, label: 'Tirador apagado', detail: '· pequeño' },
          { num: 3, label: 'Zona para pulsar', detail: '· 48px de alto' },
          { num: 4, label: 'Tirador encendido', detail: '· crece, y más al pulsarlo' },
          { num: 5, label: 'Texto', detail: '· antes o después' },
        ],
      },
      measurements: [
        { property: 'Pista', tokenOrAttr: '.mn-switch > input', value: '52 × 32px' },
        { property: 'Tirador', tokenOrAttr: '::before', value: '16px', note: 'Encendido, 24px. Mientras se pulsa, 28px' },
        { property: 'Icono', tokenOrAttr: 'data-mn-icons', value: '16px', note: 'Dentro del tirador. Con `both`, el tirador mide siempre 24px' },
        { property: 'Zona para pulsar', tokenOrAttr: '--mn-touch-target', value: '48px', note: 'De alto. El texto también se pulsa' },
        { property: 'Hasta el texto', tokenOrAttr: 'gap', value: '12px' },
        { property: 'Halo', tokenOrAttr: ':hover', value: '40px', note: 'Alrededor del tirador' },
      ],
      tokens: [
        { property: 'Apagado', tokenOrAttr: '--mn-color-surface-container-highest / --mn-color-outline', value: 'pista / tirador' },
        { property: 'Encendido', tokenOrAttr: '--mn-color-primary / --mn-color-on-primary', value: 'pista / tirador' },
        { property: 'Icono encendido', tokenOrAttr: '--mn-color-on-primary-container', value: 'color' },
        { property: 'Con error', tokenOrAttr: '--mn-color-error', value: 'borde' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Un halo alrededor del tirador' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'A 2px de la pista' },
        { property: 'Deshabilitado', tokenOrAttr: ':disabled', value: '12% / 38%', note: 'La pista y el tirador' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'Encendido, toma el color de selección del sistema' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Pasa de un interruptor a otro.' },
        { keys: 'Espacio', action: 'Lo enciende o lo apaga.' },
        { keys: 'Enter', action: 'No cambia nada: en un formulario, lo envía.' },
      ],
      focus: [
        'Con teclado, un anillo de 3px rodea el interruptor.',
      ],
      aria: [
        { part: 'Interruptor', role: 'switch', attributes: 'checked, required, aria-invalid', state: 'Se lee si está encendido o apagado' },
        { part: 'Nombre', role: '—', attributes: 'Su texto, un <label for> o aria-label' },
      ],
      touchAndContrast: [
        'Se toca en 52 × 48 píxeles, aunque mide 32 de alto, y también pulsando su texto.',
        'Con colores forzados usa los del sistema, también apagado.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, el botón cambia de lado sin deslizarse.',
      verified: [
        'En Chrome, Firefox y Safari: puntero, teclado, etiqueta y lo que envía el formulario (scripts/qa-browsers.ts).',
      ],
      considerations: [
        'El cambio se nota al momento. Si hace falta un botón «Guardar», usa casillas.',
        'Ponle siempre un texto corto que diga qué enciende.',
      ],
    },
    knownIssues: [],
    captureSpecimen: 'switch-on',
    workbenchStory: 'switch',
    mount: (container, tab) => {
      if (tab !== 'resumen') return;
      const disposers: Array<() => void> = [];
      const on = (el: EventTarget | null, type: string, handler: () => void) => {
        if (!el) return;
        el.addEventListener(type, handler);
        disposers.push(() => el.removeEventListener(type, handler));
      };

      // The main switch puts its own ones to sleep without changing them
      const alerts = container.querySelector<HTMLElement>('#cmp-sw-alerts');
      const main = alerts?.querySelector<HTMLInputElement>('[data-sw-main]');
      if (alerts && main) {
        const parts = Array.from(alerts.querySelectorAll<HTMLInputElement>('[data-sw-part]'));
        on(main, 'change', () => parts.forEach((part) => (part.disabled = !main.checked)));
      }

      // Leaving home with the alarm off
      const trip = container.querySelector<HTMLElement>('#cmp-sw-trip');
      const alarm = trip?.querySelector<HTMLInputElement>('[data-sw-alarm]');
      if (trip && alarm) {
        const show = (state: 'idle' | 'missing' | 'gone') => {
          alarm.closest('label')!.toggleAttribute('data-mn-error', state === 'missing');
          alarm.setAttribute('aria-invalid', String(state === 'missing'));
          trip.querySelectorAll<HTMLElement>('[data-sw-say]').forEach((text) => (text.hidden = text.dataset.swSay !== state));
        };
        on(alarm, 'change', () => show('idle'));
        on(trip.querySelector('[data-sw-leave]'), 'click', () => {
          show(alarm.checked ? 'gone' : 'missing');
          if (!alarm.checked) alarm.focus();
        });
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },

  {
    slug: 'chips',
    title: 'Chips',
    category: 'Selección',
    icon: ICONS.sparkles,
    summary: 'Etiquetas compactas para filtrar una lista o guardar lo que has añadido.',
    keywords: ['chips', 'chip', 'chip-set', 'filter', 'filtro', 'input', 'entrada', 'assist', 'suggestion', 'remove', 'quitar', 'elevated', 'enhanceChipSet'],
    elements: ['mn-chip-set'],
    cssModule: 'controls.min.css',
    cardPreview: `
      <div style="display: inline-flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; padding: 12px 14px; border-radius: 18px; background: var(--doc-demo-card); border: 1px solid color-mix(in srgb, var(--mn-color-outline-variant) 45%, transparent); box-shadow: var(--mn-elevation-1)">
        ${chip('Fácil', { on: true, still: true })}${chip('Con perro', { still: true })}${chip('Tomás', { photo: 'portraitStudio2', still: true })}
      </div>
    `,
    heroPreview: '',
    overview: {
      introLead:
        'Un chip es una etiqueta pequeña que se toca: filtra una lista o guarda algo que has añadido.',
      introFigure: {
        preview: figurePhone(
          `<span class="mn-title-large">Rutas cerca</span>
          ${chipSet([chip('Fácil', { on: true, still: true }), chip('Con agua', { on: false, still: true }), chip('Con perro', { on: false, still: true })])}
          ${photoBlock('pineLake', 132, { radius: 16 })}
          <span class="mn-stack" style="gap: 1px"><span class="mn-title-medium mn-emphasized">Lago de los pinos</span><span class="mn-body-small mn-text-muted">8 km · fácil</span></span>
          ${buttonRow([tinyButton('Cómo llegar', { path: ICONS.place, still: true }), tinyButton('Compartir', { path: ICONS.share, still: true })])}`,
          { padding: '16px 16px 18px', width: 336 },
        ),
        caption: 'Arriba, chips que filtran. Para hacer algo con la ruta, botones extrapequeños.',
      },
      highlights: [
        'Hay dos tipos: los de filtro, para elegir, y los de entrada, para lo que añades.',
        'Al elegir un filtro, sus esquinas se redondean y aparece una marca.',
        'Pueden llevar un icono, una foto o una cruz para quitarlos.',
        'Van en grupo: pueden pasar a otra línea o deslizarse de lado.',
      ],
      examples: [
        {
          id: 'ch-tipos',
          title: 'Tipos',
          description: 'Una excursión con los dos: elige cómo es la ruta y decide quién viene.',
          preview: markedRow(
            [
              `${cardTitle('¿Qué ruta hacemos?')}${chipSet([chip('Fácil', { on: true }), chip('Con agua', { on: true }), chip('Con perro', { on: false })], 'data-mn-multiple aria-label="Qué ruta"')}`,
              `${cardTitle('¿Quién viene?')}${guestChips}`,
            ].map((body, i) => marked(i + 1, slot(344, appCard(body, { width: 344, height: 136, padding: '18px 16px', gap: 12 })))),
            '24px 28px',
          ),
          legend: [
            { num: 1, label: 'Filtro', detail: '· para elegir' },
            { num: 2, label: 'Entrada', detail: '· algo que has añadido' },
          ],
          code: `<!-- Filtro -->
<div class="mn-chip-set" data-mn-multiple aria-label="Qué ruta">
  <button type="button" class="mn-chip" aria-pressed="true">Fácil</button>
  <button type="button" class="mn-chip" aria-pressed="false">Con agua</button>
</div>

<!-- Entrada -->
<div class="mn-chip-set" aria-label="Invitados">
  <div class="mn-chip">
    <img src="elena.webp" alt="" />
    <span>Elena Gil</span>
    <button type="button" class="mn-chip-remove" aria-label="Quitar a Elena Gil"><svg>...</svg></button>
  </div>
</div>`,
        },
        {
          id: 'ch-seleccion',
          title: 'Selección',
          description: 'La dificultad admite una sola respuesta; lo demás se va sumando.',
          preview: `<div data-ch-list data-ch-dim style="inline-size: min(600px, 100%)">${appCard(
            `<div class="mn-row mn-justify-between" style="flex-wrap: nowrap"><span class="mn-title-large">Rutas cerca</span><span class="mn-label-large mn-text-muted" role="status" style="font-variant-numeric: tabular-nums"><span data-ch-total>2</span> <span>de 6</span></span></div>
            <div class="mn-row" style="gap: 12px; flex-wrap: nowrap; align-items: center">${marker(1)}${chipSet([chip('Fácil', { on: true, attrs: 'data-ch-tag="easy"' }), chip('Media', { on: false, attrs: 'data-ch-tag="mid"' }), chip('Difícil', { on: false, attrs: 'data-ch-tag="hard"' })], 'aria-label="Dificultad"')}</div>
            <div class="mn-row" style="gap: 12px; flex-wrap: nowrap; align-items: center">${marker(2)}${chipSet([chip('Con agua', { on: false, attrs: 'data-ch-tag="water"' }), chip('Con sombra', { on: false, attrs: 'data-ch-tag="shade"' }), chip('Con perro', { on: true, attrs: 'data-ch-tag="dog"' })], 'data-mn-multiple aria-label="La ruta tiene"')}</div>
            <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(min(168px, 44%), 1fr)); align-content: start; gap: 16px; padding-block-start: 6px">${ROUTES.map((route) => routeTile(route)).join('')}</div>`,
            { width: 600, padding: '22px 24px 24px', gap: 14 },
          )}</div>`,
          legend: [
            { num: 1, label: 'Una a la vez', detail: '· elegir otra quita la anterior' },
            { num: 2, label: 'Varias a la vez', detail: '· cada una suma un filtro' },
          ],
          code: `<!-- Una a la vez -->
<div class="mn-chip-set" aria-label="Dificultad">
  <button type="button" class="mn-chip" aria-checked="true">Fácil</button>
  <button type="button" class="mn-chip" aria-checked="false">Media</button>
</div>

<!-- Varias a la vez -->
<div class="mn-chip-set" data-mn-multiple aria-label="La ruta tiene">
  <button type="button" class="mn-chip" aria-pressed="false">Con agua</button>
  <button type="button" class="mn-chip" aria-pressed="true">Con perro</button>
</div>`,
        },
        {
          id: 'ch-iconos-avatar',
          title: 'Contenido',
          description: 'Un icono o una foto ayudan a reconocer el chip antes de leerlo.',
          preview: markedRow(
            [chip('Con perro', { still: true }), chip('Cerca', { path: ICONS.place, still: true }), chip('Elena Gil', { photo: 'portraitStudio1', still: true }), chip('Más cortas', { menu: true, still: true }), chip('Con agua', { remove: 'Quitar', still: true })].map((item, i) => marked(i + 1, `<div style="zoom: 1.15">${item}</div>`)),
            '28px 24px',
            'center',
            { still: true },
          ),
          legend: [
            { num: 1, label: 'Solo texto', detail: '· lo más habitual' },
            { num: 2, label: 'Con icono', detail: '· al elegirlo, deja su sitio a la marca' },
            { num: 3, label: 'Con foto', detail: '· para personas' },
            { num: 4, label: 'Con flecha', detail: '· abre un menú' },
            { num: 5, label: 'Con cruz', detail: '· se puede quitar' },
          ],
          code: `<button type="button" class="mn-chip" aria-pressed="false">
  <svg>...</svg> <span>Cerca</span>
</button>

<button type="button" class="mn-chip" popovertarget="order">
  <span>Más cortas</span> <svg>...</svg>
</button>

<div class="mn-chip">
  <span>Con agua</span>
  <button type="button" class="mn-chip-remove" aria-label="Quitar «Con agua»"><svg>...</svg></button>
</div>`,
        },
        {
          id: 'ch-variantes',
          title: 'Color',
          description: 'Al elegir uno cambian a la vez el color y la forma.',
          preview: markedRow(
            ([{}, { elevated: true }, { variant: 'filled' }, { variant: 'tonal' }] as const).map((look, i) => marked(i + 1, `<div class="mn-stack" style="gap: 14px; align-items: center; min-inline-size: 120px; zoom: 1.15">${chip('Con agua', { ...look, on: false, still: true })}${chip('Con agua', { ...look, on: true, still: true })}</div>`)),
            '28px 36px',
            'flex-end',
            { still: true },
          ),
          legend: [
            { num: 1, label: 'Contorno', detail: '· el de siempre' },
            { num: 2, label: 'Elevado', detail: '· sobre fotos y mapas' },
            { num: 3, label: 'Relleno', detail: '· discreto, sin borde' },
            { num: 4, label: 'Tonal', detail: '· con más presencia' },
          ],
          code: `<button type="button" class="mn-chip" aria-pressed="false">Con agua</button>
<button type="button" class="mn-chip" data-mn-elevated aria-pressed="false">Con agua</button>
<button type="button" class="mn-chip" data-mn-variant="filled" aria-pressed="false">Con agua</button>
<button type="button" class="mn-chip" data-mn-variant="tonal" aria-pressed="false">Con agua</button>`,
        },
        {
          id: 'ch-disabled',
          title: 'Estados',
          description: 'Un filtro elegido se reconoce por la forma, no solo por el color.',
          preview: markedRow(
            [chip('Con perro', { on: false, still: true }), chip('Con perro', { on: true, still: true }), chip('Con perro', { on: true, dragged: true, still: true }), chip('Con perro', { on: false, off: true, still: true }), chip('Con perro', { on: true, off: true, still: true })].map((item, i) => marked(i + 1, `<div style="zoom: 1.15">${item}</div>`)),
            '28px 24px',
            'center',
            { still: true },
          ),
          legend: [
            { num: 1, label: 'En reposo' },
            { num: 2, label: 'Elegido' },
            { num: 3, label: 'Al arrastrar' },
            { num: 4, label: 'Deshabilitado' },
            { num: 5, label: 'Elegido y deshabilitado' },
          ],
          code: `<button type="button" class="mn-chip" aria-pressed="true">Con perro</button>
<button type="button" class="mn-chip" aria-pressed="false" disabled>Con perro</button>

<!-- Mientras se arrastra -->
<button type="button" class="mn-chip" aria-pressed="true" data-mn-dragging>Con perro</button>`,
        },
        {
          id: 'ch-scroll',
          title: 'Desplazamiento',
          description: 'En una fila, los que no caben asoman por el borde y se deslizan. Deja también la opción de verlos todos.',
          preview: `<div id="cmp-ch-screen" data-ch-list style="inline-size: min(376px, 100%)">${appScreen(
            `<div class="mn-row mn-justify-between" style="flex-wrap: nowrap"><span class="mn-title-large">Rutas</span><button type="button" class="mn-chip" popovertarget="cmp-ch-menu"><span data-ch-order>Recomendadas</span>${icon(ICONS.chevronDown, 18)}</button><div id="cmp-ch-menu" class="mn-menu" data-mn-placement="bottom-end" popover="auto" role="menu">${([['0', 'Recomendadas'], ['1', 'Más cortas'], ['-1', 'Más largas']] as const).map(([by, text], i) => `<button type="button" class="mn-menu-item" role="menuitemradio" aria-checked="${i === 0}" data-ch-sort="${by}">${text}</button>`).join('')}</div></div>
            <div data-ch-line class="mn-chip-set" data-mn-multiple aria-label="Filtros" style="flex-wrap: nowrap; overflow: auto hidden; scrollbar-width: none; margin-inline: -18px; padding: 6px 18px">${([['Con agua', 'water'], ['Con sombra', 'shade'], ['Con perro', 'dog'], ['Fácil', 'easy'], ['Media', 'mid']] as const).map(([text, tag]) => chip(text, { on: false, attrs: `data-ch-tag="${tag}"` })).join('')}</div>
            <div data-ch-sorted class="mn-stack" style="gap: 14px">${ROUTES.map((route) => `<div data-ch-route="${route[4]}" data-ch-km="${route[2]}">${mediaRow(route[0], route[1], routeMeta(route), '', { size: 56 })}</div>`).join('')}</div>
            <div data-ch-none hidden><div class="mn-stack" style="gap: 8px; align-items: center; padding-block-start: 48px; text-align: center"><span class="mn-title-medium">Ninguna ruta lo tiene todo</span><button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="s" data-ch-clear>Quitar filtros</button></div></div>`,
            { width: 376, height: 372, gap: 12, padding: '18px', scroll: true },
          )}</div>`,
          controls: optionGroup('Chips', 'data-ch-way', [['line', 'En una fila'], ['wrap', 'En varias']]),
          code: `<div class="mn-chip-set" data-mn-multiple aria-label="Filtros"
  style="flex-wrap: nowrap; overflow-x: auto; padding-block: 6px">
  <button type="button" class="mn-chip" aria-pressed="false">Con agua</button>
  <button type="button" class="mn-chip" aria-pressed="false">Con sombra</button>
  <button type="button" class="mn-chip" aria-pressed="false">Con perro</button>
</div>`,
        },
        {
          id: 'ch-acciones',
          title: 'Acciones',
          description: 'Para responder o hacer algo con un toque no va un chip, sino un botón extrapequeño.',
          preview: markedRow(
            [
              `${incoming('¿Quedamos a las 8:00?')}${quickReplies}`,
              `${glyphRow(ICONS.calendar, 'Lago de los pinos', 'Sábado 14 · 8:00')}${buttonRow([taskButton('Añadir al calendario', 'En el calendario', ICONS.calendar), taskButton('Avisarme', 'Aviso puesto', ICONS.notifications)])}`,
            ].map((body, i) => marked(i + 1, slot(344, appCard(body, { width: 344, height: 136, padding: '18px 16px', gap: 12 })))),
            '24px 28px',
          ),
          legend: [
            { num: 1, label: 'Responder', detail: '· sin escribir' },
            { num: 2, label: 'Hacer algo', detail: '· con lo que se tiene delante' },
          ],
          code: `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">Me apunto</button>

<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs">
  <svg>...</svg> Añadir al calendario
</button>`,
        },
      ],
      guidelines: [
        {
          kind: 'do',
          title: 'Una o dos palabras',
          caption: 'Caben varios en la misma fila y se comparan de un vistazo.',
          preview: routeScreen(chipSet([chip('Fácil', { on: true, still: true }), chip('Con agua', { still: true }), chip('Con perro', { still: true })]), ROUTES.slice(0, 2)),
        },
        {
          kind: 'dont',
          title: 'Frases dentro de un chip',
          caption: 'Ocupan toda la pantalla y dejan las rutas para el final.',
          preview: routeScreen(chipSet([chip('Rutas para principiantes', { on: true, still: true }), chip('Que pasen cerca del agua', { still: true }), chip('Donde pueda ir mi perro', { still: true })]), ROUTES.slice(0, 1)),
        },
        {
          kind: 'do',
          title: 'Con fondo sobre una foto',
          caption: 'Los chips elevados se leen bien encima de cualquier imagen.',
          preview: routePhoto(chipSet([chip('Con agua', { elevated: true, still: true }), chip('Con sombra', { elevated: true, still: true }), chip('Con perro', { elevated: true, still: true })])),
        },
        {
          kind: 'dont',
          title: 'Solo el contorno sobre una foto',
          caption: 'El texto se pierde entre los árboles.',
          preview: routePhoto(chipSet([chip('Con agua', { still: true }), chip('Con sombra', { still: true }), chip('Con perro', { still: true })])),
        },
        {
          kind: 'do',
          title: 'Chips en grupo',
          caption: 'Juntos muestran las opciones que hay para elegir.',
          preview: routeScreen(chipSet([chip('Hoy', { still: true }), chip('Sábado', { on: true, still: true }), chip('Domingo', { still: true })]), ROUTES.slice(1, 3)),
        },
        {
          kind: 'dont',
          title: 'Un chip para una acción',
          caption: 'Para hacer algo va un botón: se ve antes y se toca mejor.',
          preview: routeScreen('', ROUTES.slice(1, 3), `<div style="padding-block-start: 4px">${chip('Empezar la ruta', { path: ICONS.arrowForward, still: true })}</div>`),
        },
      ],
    },
    develop: {
      intro: 'Un conjunto de chips es una sola parada del tabulador. Se encarga de elegir, de quitar y de enviar lo elegido en un formulario.',
      usageTabs: [
        {
          label: 'Web Component',
          lang: 'HTML',
          code: `<mn-chip-set name="route" multiple aria-label="La ruta tiene">
  <button type="button" class="mn-chip" value="water">Con agua</button>
  <button type="button" class="mn-chip" value="shade" aria-pressed="true">Con sombra</button>
</mn-chip-set>`,
        },
        {
          label: 'HTML',
          lang: 'HTML',
          code: `<div class="mn-chip-set" data-mn-name="route" data-mn-multiple aria-label="La ruta tiene">
  <button type="button" class="mn-chip" value="water">Con agua</button>
  <button type="button" class="mn-chip" value="shade" aria-pressed="true">Con sombra</button>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>`,
        },
        {
          label: 'JavaScript',
          lang: 'TS',
          code: `import { enhanceChipSet } from '@moni-labs/ui';

const filters = enhanceChipSet(chips, {
  multiple: true,
  onChange: ({ values }) => showRoutes(values),
});

filters.getValue(); // ['shade']
filters.setValue(['water', 'shade']);`,
        },
      ],
      examples: [
        {
          title: 'Una sola opción',
          description: 'Sin `multiple`, elegir un chip deja el anterior. Con `selection-required` siempre queda uno.',
          lang: 'HTML',
          code: `<mn-chip-set name="level" selection-required aria-label="Dificultad">
  <button type="button" class="mn-chip" value="easy" aria-checked="true">Fácil</button>
  <button type="button" class="mn-chip" value="medium">Media</button>
  <button type="button" class="mn-chip" value="hard">Difícil</button>
</mn-chip-set>`,
        },
        {
          title: 'Chips que se quitan',
          description: 'Con su cruz, o con Supr o Retroceso. Los que quedan se envían en el formulario.',
          lang: 'HTML',
          code: `<mn-chip-set name="guests" aria-label="Invitados">
  <div class="mn-chip" data-mn-value="elena">
    <img src="elena.webp" alt="" />
    <span>Elena Gil</span>
    <button type="button" class="mn-chip-remove" aria-label="Quitar a Elena Gil"><svg>...</svg></button>
  </div>
</mn-chip-set>`,
        },
        {
          title: 'Que alguno no se pueda quitar',
          description: '`remove` llega antes de quitarlo, y se puede parar.',
          lang: 'TS',
          code: `guests.addEventListener('remove', (event) => {
  if (event.detail.value === host) event.preventDefault();
});`,
        },
      ],
      attributes: [
        { name: '.mn-chip', type: 'clase', description: 'Un chip: un <button> o, si lleva una cruz dentro, un <div>.' },
        { name: 'data-mn-variant', type: '"filled" | "tonal"', description: 'En .mn-chip. Con fondo y sin borde.' },
        { name: 'data-mn-elevated', type: 'booleano', description: 'En .mn-chip. Con sombra, para ponerlo sobre una foto.' },
        { name: 'data-mn-dragging', type: 'booleano', description: 'En .mn-chip. El aspecto que tiene mientras se arrastra.' },
        { name: 'aria-pressed / aria-checked', type: '"true" | "false"', description: 'En .mn-chip. Si está elegido. El conjunto lo cambia, y usa `aria-checked` cuando solo vale uno.' },
        { name: 'value / data-mn-value', type: 'texto', defaultVal: 'su texto', description: 'En .mn-chip. Lo que se envía en el formulario.' },
        { name: '.mn-chip-remove', type: 'clase', description: 'La cruz: un <button> dentro del chip, con un `aria-label` que diga qué quita.' },
        { name: '.mn-chip-set', type: 'clase', description: 'Los chips que van juntos.' },
        { name: 'data-mn-selectable', type: 'booleano', description: 'En .mn-chip-set. Sus chips se eligen. Si tiene nombre, o alguno dice con `aria-pressed` si lo está, ya es así.' },
        { name: 'data-mn-multiple', type: 'booleano', description: 'En .mn-chip-set. Se pueden elegir varios.' },
        { name: 'data-mn-selection-required', type: 'booleano', description: 'En .mn-chip-set. Siempre queda uno elegido.' },
        { name: 'data-mn-name', type: 'texto', description: 'En .mn-chip-set. El nombre en el formulario.' },
        { name: 'disabled / aria-disabled', type: 'booleano / "true"', description: 'Apaga un chip. Con `aria-disabled` en el conjunto, todos.' },
      ],
      jsApi: [
        {
          name: 'enhanceChipSet(el, options?)',
          type: 'ChipSetHandle',
          description: 'Opciones: `selectable`, `multiple`, `selectionRequired`, `name`, `onChange` y `onRemove`. Si `onRemove` devuelve `false`, el chip se queda. Devuelve cómo quitarlo, con `getValue()` y `setValue(values)`.',
        },
      ],
      events: [
        { name: 'change', type: 'CustomEvent<ChipSetDetail>', description: 'Se ha elegido, dejado o quitado un chip. `{ chip, selected, values }`' },
        { name: 'remove', type: 'CustomEvent<ChipRemoveDetail>', description: 'Se ha pulsado la cruz de uno. Con `preventDefault()`, se queda. `{ chip, value }`' },
      ],
      notes: [
        'El conjunto se entera solo de los chips que la página añade o quita.',
        'Un chip que abre un menú, o que es un enlace, no cuenta como elegido.',
        'Si importas el CSS por componentes: controls.min.css.',
      ],
    },
    specs: {
      anatomy: {
        title: 'Anatomía de un chip',
        caption: 'Un filtro elegido, y un valor que se puede quitar.',
        markup: `
          <svg viewBox="0 -10 680 216" role="img" aria-label="Partes de un chip elegido, y de otro que se puede quitar">
            <rect x="64" y="56" width="212" height="72" rx="14" fill="none" stroke="var(--mn-color-outline)" stroke-width="1.3" stroke-dasharray="4 4" />
            <rect x="74" y="68" width="192" height="48" rx="24" fill="var(--mn-color-secondary-container)" />
            <path d="M95 92 L101 98 L112 86" fill="none" stroke="var(--mn-color-on-secondary-container)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
            <text x="126" y="98" fill="var(--mn-color-on-secondary-container)" font-family="var(--mn-font-plain)" font-size="17" font-weight="500">Filtro</text>
            <path d="M236 88 L242 95 L248 88" fill="none" stroke="var(--mn-color-on-secondary-container)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />

            <rect x="372" y="56" width="244" height="72" rx="14" fill="none" stroke="var(--mn-color-outline)" stroke-width="1.3" stroke-dasharray="4 4" />
            <rect x="382" y="68" width="224" height="48" rx="24" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline-variant)" stroke-width="1.5" />
            <circle cx="408" cy="92" r="14" fill="var(--mn-color-primary-container)" />
            <circle cx="408" cy="88" r="4.5" fill="var(--mn-color-on-primary-container)" />
            <path d="M399 101c1.8-4 5-6 9-6s7.2 2 9 6" fill="var(--mn-color-on-primary-container)" />
            <text x="434" y="98" fill="var(--mn-color-on-surface-variant)" font-family="var(--mn-font-plain)" font-size="17" font-weight="500">Nora Vidal</text>
            <path d="M574.5 84.5 L589.5 99.5 M589.5 84.5 L574.5 99.5" stroke="var(--mn-color-on-surface-variant)" stroke-width="2" />

            <line x1="170" y1="68" x2="170" y2="30" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <circle cx="170" cy="68" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline)" stroke-width="1.4" />
            ${svgCallout(170, 18, 1)}

            <line x1="408" y1="106" x2="408" y2="166" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <circle cx="408" cy="106" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline)" stroke-width="1.4" />
            ${svgCallout(408, 178, 2)}

            <line x1="484" y1="80" x2="484" y2="30" stroke="var(--mn-color-outline)" stroke-width="1.2" stroke-dasharray="2.5 2.5" />
            ${svgCallout(484, 18, 3)}

            <line x1="582" y1="105" x2="582" y2="166" stroke="var(--mn-color-outline)" stroke-width="1.2" />
            <circle cx="582" cy="105" r="3" fill="var(--mn-color-surface)" stroke="var(--mn-color-outline)" stroke-width="1.4" />
            ${svgCallout(582, 178, 4)}
          </svg>
        `,
        parts: [
          { num: 1, label: 'Contenedor', detail: '· redondo, si está elegido' },
          { num: 2, label: 'Icono o foto', detail: '· antes del texto' },
          { num: 3, label: 'Texto', detail: '· una palabra o dos' },
          { num: 4, label: 'Botón de quitar', detail: '· con su propio halo' },
        ],
      },
      measurements: [
        { property: 'Alto', tokenOrAttr: '.mn-chip', value: '32px', note: '2px menos en cada nivel de densidad, hasta 28px' },
        { property: 'Zona para pulsar', tokenOrAttr: '--mn-touch-target', value: '48px', note: 'Como mínimo, aunque el chip sea más pequeño' },
        { property: 'A los lados', tokenOrAttr: 'padding-inline', value: '16px', note: 'Junto a un icono, 8px. Junto a una foto, 4px' },
        { property: 'Entre sus partes', tokenOrAttr: 'gap', value: '4px' },
        { property: 'Icono', tokenOrAttr: '.mn-chip > svg', value: '18px', note: 'Una foto, 24px' },
        { property: 'Con botón de quitar', tokenOrAttr: '.mn-chip-remove', value: '88px', note: 'De ancho, como mínimo' },
      ],
      tokens: [
        { property: 'En reposo', tokenOrAttr: '--mn-color-outline-variant / --mn-color-on-surface-variant', value: 'borde / texto' },
        { property: 'Elegido, y Tonal', tokenOrAttr: '--mn-color-secondary-container / --mn-color-on-secondary-container', value: 'fondo / texto' },
        { property: 'Filled', tokenOrAttr: '--mn-color-surface-container-highest', value: 'fondo' },
        { property: 'Con sombra', tokenOrAttr: '--mn-color-surface-container-low / --mn-elevation-1', value: 'fondo / sombra', note: 'Con `data-mn-elevated`' },
        { property: 'Esquinas', tokenOrAttr: '--mn-shape-md', value: '12px', note: 'Elegido o con una foto, redondas' },
      ],
      states: [
        { property: 'Al pasar el cursor y al pulsar', tokenOrAttr: ':hover / :active', value: '8% / 10%', note: 'Al pulsarlo, las esquinas se cierran a 8px' },
        { property: 'Con el foco', tokenOrAttr: ':focus-visible', value: '3px', note: 'A 2px del chip' },
        { property: 'Elegido', tokenOrAttr: 'aria-pressed', value: 'color', note: 'Con una marca delante' },
        { property: 'Mientras se arrastra', tokenOrAttr: 'data-mn-dragging', value: '16%', note: 'Con la sombra más alta' },
        { property: 'Deshabilitado', tokenOrAttr: ':disabled', value: '12% / 38%', note: 'El borde o el fondo, y el texto' },
        { property: 'Alto contraste', tokenOrAttr: 'forced-colors', value: 'color', note: 'El elegido toma el color de selección del sistema' },
      ],
    },
    accessibility: {
      keyboard: [
        { keys: 'Tabulador', action: 'Entra en el conjunto y sale de él: es una sola parada.' },
        { keys: '← / → / ↑ / ↓', action: 'Pasa de un chip a otro. En RTL, ← y → van al revés.' },
        { keys: 'Inicio / Fin', action: 'Va al primero o al último.' },
        { keys: 'Letras', action: 'Va al chip que empieza así.' },
        { keys: 'Enter / Espacio', action: 'Elige el chip o lo deja. En una cruz, lo quita.' },
        { keys: 'Supr / Retroceso', action: 'Quita el chip que tiene el foco, si lleva cruz.' },
      ],
      focus: [
        'El chip con el foco lleva un borde de 3 píxeles, un poco separado.',
        'Al quitar uno, el foco pasa al que ocupa su sitio; si no queda ninguno, al conjunto.',
      ],
      aria: [
        { part: 'Conjunto', role: 'group / radiogroup', attributes: 'aria-label', state: 'radiogroup si solo vale uno' },
        { part: 'Filtro', role: 'button / radio', attributes: 'aria-pressed / aria-checked' },
        { part: 'Cruz', role: 'button', attributes: 'aria-label', state: 'Dice qué quita' },
      ],
      touchAndContrast: [
        'El chip y su cruz se tocan en 48 píxeles, aunque se vean más pequeños.',
        'Lo elegido se nota también por la forma y por la marca, no solo por el color.',
        'Con colores forzados, lo elegido usa Highlight.',
      ],
      reducedMotion: 'Con prefers-reduced-motion, la forma y la marca cambian al momento.',
      verified: [
        'Las teclas, elegir, quitar, el foco y el formulario, en Chrome, Firefox y Safari (scripts/browser-checks/choosing.ts).',
        'Sin fallos de axe en claro y en oscuro.',
      ],
      considerations: [
        'Si no caben todos en una fila, ofrece verlos a la vez: deslizar de lado cuesta con el teclado y con la pantalla ampliada.',
        'Una o dos palabras por chip. Más de 20 letras son demasiadas.',
      ],
    },
    knownIssues: [
      'En una fila que se desliza, deja 6 píxeles por arriba y por abajo: sin ellos se corta el borde del foco.',
    ],
    captureSpecimen: 'chips-filter',
    workbenchStory: 'chips',
    mount: (container, tab) => {
      if (tab !== 'resumen') return;
      const disposers: Array<() => void> = [];
      const on = (el: EventTarget | null, type: string, handler: (event: Event) => void) => {
        if (!el) return;
        el.addEventListener(type, handler);
        disposers.push(() => el.removeEventListener(type, handler));
      };
      const all = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = container) => Array.from(root.querySelectorAll<T>(selector));

      const chosen = (item: HTMLElement) => item.matches('[aria-pressed="true"], [aria-checked="true"]');

      // Routes that answer to their filters
      const filter = (list: HTMLElement) => {
        const tags = all('[data-ch-tag]', list).filter(chosen).map((item) => item.dataset.chTag!);
        const routes = all('[data-ch-route]', list);
        const fits = (route: HTMLElement) => tags.every((tag) => route.dataset.chRoute!.split(' ').includes(tag));
        // One list fades what does not fit, the other takes it off.
        routes.forEach((route) => ('chDim' in list.dataset ? (route.inert = !fits(route)) : (route.hidden = !fits(route))));
        const left = routes.filter(fits).length;
        all('[data-ch-total]', list).forEach((total) => (total.textContent = String(left)));
        all('[data-ch-none]', list).forEach((note) => (note.hidden = left > 0));
      };
      all('[data-ch-list]').forEach((list) => {
        filter(list);
        on(list, 'change', () => filter(list));
        on(list.querySelector('[data-ch-clear]'), 'click', () => {
          const tags = all('[data-ch-tag]', list);
          tags.filter(chosen).forEach((item) => item.click());
          tags[0]?.focus();
        });
      });

      // Guests come off the list and back
      all('[data-ch-guests]').forEach((guests) => {
        const set = guests.querySelector<HTMLElement>('.mn-chip-set')!;
        const again = guests.querySelector<HTMLElement>('[data-ch-again]')!;
        const people = all('.mn-chip', set);
        on(set, 'change', () => {
          again.hidden = false;
          if (!set.childElementCount) again.focus();
        });
        on(again, 'click', () => {
          set.append(...people);
          again.hidden = true;
          people[0]?.querySelector<HTMLElement>('.mn-chip-remove')?.focus();
        });
      });

      // The answer you pick is the message you send
      all('[data-ch-chat]').forEach((chat) => {
        const replies = chat.querySelector<HTMLElement>('[data-ch-replies]')!;
        const answers = all('button', replies);
        const sent = all('[data-ch-sent]', chat);
        const show = (at: number) => {
          replies.hidden = at >= 0;
          sent.forEach((message, i) => (message.hidden = i !== at));
        };
        answers.forEach((item, i) =>
          on(item, 'click', () => {
            show(i);
            sent[i]?.querySelector('button')?.focus();
          }),
        );
        sent.forEach((message, i) =>
          on(message.querySelector('button'), 'click', () => {
            show(-1);
            answers[i]?.focus();
          }),
        );
      });

      // Actions that tell when they are done
      all('[data-ch-do]').forEach((item) =>
        on(item, 'click', () => {
          const labels = all(':scope > span', item);
          labels.forEach((label) => (label.hidden = !label.hidden));
          item.querySelector('path')?.setAttribute('d', labels[0]!.hidden ? ICONS.check : item.dataset.chDo!);
        }),
      );

      // One line or several, and the order of the list
      const screen = container.querySelector<HTMLElement>('#cmp-ch-screen');
      if (screen) {
        const row = screen.querySelector<HTMLElement>('[data-ch-line]')!;
        const ways = all('[data-ch-way]');
        ways.forEach((way) =>
          on(way, 'click', () => {
            ways.forEach((other) => other.setAttribute('aria-pressed', String(other === way)));
            row.style.flexWrap = way.dataset.chWay === 'wrap' ? 'wrap' : 'nowrap';
            row.scrollLeft = 0;
          }),
        );
        const routes = screen.querySelector<HTMLElement>('[data-ch-sorted]')!;
        const start = all('[data-ch-km]', routes);
        const options = all('[data-ch-sort]', screen);
        const label = screen.querySelector('[data-ch-order]')!;
        options.forEach((option) =>
          on(option, 'click', () => {
            options.forEach((other) => other.setAttribute('aria-checked', String(other === option)));
            label.textContent = option.textContent;
            const by = Number(option.dataset.chSort);
            routes.append(...(by ? [...start].sort((a, b) => by * (Number(a.dataset.chKm) - Number(b.dataset.chKm))) : start));
          }),
        );
      }

      return () => disposers.forEach((dispose) => dispose());
    },
  },
];
