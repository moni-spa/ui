import { G, bar, box, btn, card, col, cover, face, grow, ib, icon, li, list, lorem, menu, more, mute, panel, phone, pic, play, row, seg, split, starBtn, tablet, tag, thumb, tone, toolbar, tr, tx } from './kit.ts';
import { fig, yes, no, part, type OfficialGuide } from './types.ts';

const GROUND = 'var(--mn-color-surface-container-highest)';
/** Split button with its menu already open under it. */
const opened = (label: string, path: string, items: Parameters<typeof menu>[0], o: { w?: number; style?: string; lead?: string; side?: 'start' | 'end'; v?: string; menuStyle?: string } = {}) =>
  `<div style="position: relative; display: inline-flex; ${o.style ?? ''}"><div class="mn-split-button" data-mn-manual data-mn-variant="${o.v ?? 'filled'}" data-mn-size="s"><button type="button" class="mn-button">${path ? icon(path, 20) : ''}<span>${label}</span></button><button type="button" class="mn-button" data-of-open="split" aria-haspopup="menu" aria-expanded="true" aria-label="${tr('Más opciones', 'More options')}">${icon(G.chevronDown, 20)}</button></div>${menu(items, { panel: 'split', w: o.w ?? 200, style: `position: absolute; z-index: 3; inset-block-start: calc(100% + 4px); inset-inline-${o.side ?? 'end'}: 0; ${o.menuStyle ?? ''}` })}</div>`;
const mug = (size: 's' | 'm' | 'l' = 'm') =>
  row([col([tx('title-medium', tr('Tazas esmaltadas', 'Enamel mugs')), mute('body-small', tr('En azul, negro, blanco, verde y cereza.', 'Comes in navy, black, white, forest, cherry.'))], 2), grow, ib(tr('Ver', 'View'), G.arrowForward, { v: 'tonal', s: 'xs' })], 8) +
  row([split(tr('7,49 €', '$7.49'), G.add, [tr('Reservar en tienda', 'Reserve in store'), tr('Regalar', 'Buy as a gift'), tr('Guardar para luego', 'Save for later')], { s: size, place: 'top-end' })], 0, 'justify-content: center; padding-block: 8px 12px');
const place = (tools: string, rtl = false) =>
  phone(
    list([li('216-938-2817', { lead: icon(G.call, 24), still: true })], { seg: true }) +
      card(row([tx('title-small', rtl ? 'مفتوح' : tr('Abierto', 'Open'), 'color: var(--mn-color-success, #146c2e)'), mute('body-small', rtl ? 'يغلق الساعة 9' : tr('· Cierra a las 21:00', '· Closes at 9 PM')), grow, ib(tr('Horario', 'Hours'), G.chevronDown, { v: 'tonal', s: 'xs' })], 6) + row([tag(tr('Más lleno de lo normal', 'Busier than usual')), tag(tr('1-2 horas de visita', 'People stay 1-2 hours'), 'secondary')], 6) + box([20, 34, 52, 70, 88, 76, 60, 64, 58, 40, 26].map((h, i) => `<i style="flex: 1; block-size: ${h}%; border-radius: 4px 4px 0 0; background: var(--mn-color-tertiary${i === 4 ? '' : '-container'})"></i>`).join(''), 'display: flex; align-items: flex-end; gap: 4px; block-size: 64px; padding-inline: 20px'), { v: 'outlined', style: 'gap: 10px; padding: 12px; border-radius: 18px' }),
    { w: 412, float: tools, place: 'center', gap: 8 },
  );
const slides = (menuItems: Parameters<typeof menu>[0], strange = false) =>
  `<div style="align-self: stretch; inline-size: 100%; background: var(--mn-color-surface); position: relative; padding: 18px 0 0 24px; box-sizing: border-box"><div class="of-row" style="gap: 10px">${ib(tr('Comentarios', 'Comments'), G.chat)}${ib(tr('Llamada', 'Call'), G.videocam)}${opened(tr('Presentar', 'Slideshow'), G.playCircle, menuItems, { w: 250, side: 'start', menuStyle: strange ? 'font-weight: 700; text-align: end' : '' })}${ib(tr('Compartir', 'Share'), G.group, { v: 'tonal' })}</div><div style="margin-block-start: 18px; block-size: 40px; background: var(--mn-color-surface-container)"></div><span style="position: absolute; inset: auto auto 18px 24px; font: italic 2.6rem 'Segoe Script', cursive; color: #1a73e8">${tr('Regalos', 'Gift ideas')}</span></div>`;

export const splitButtons: OfficialGuide = {
  slug: 'split-buttons',
  cover: () => cover('actions', phone(pic('ceramicMug', { h: 280, r: 14 }) + mug('m'), { w: 350 })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(347, 'Por sí solo ya llama la atención.', 'On its own it grabs attention.', () => tablet(row([col([row([split('Canadá', G.folder, ['Toronto', 'Montreal', 'Vancouver']), grow, ib(tr('Compartir', 'Share'), G.share, { v: 'tonal' }), starBtn(false, { v: 'tonal' }), ib(tr('Guardar', 'Save'), G.bookmark, { v: 'tonal', on: false, line: true })], 6), tx('display-small', 'Toronto'), list([li(tr('Comer', 'Food'), { lead: thumb('artisanBread'), sup: tr('Restaurantes, cafés y bares', 'Restaurants, cafes, bars'), end: more({ s: 'xs' }) })], { seg: true })], 16, 'flex: 1'), box(tx('title-small', tr('Julio', 'July')) + mute('body-medium', tr('Mis parques preferidos, reservas naturales y rutas, con algún café por el camino para reponer fuerzas.', 'My favorite greenspaces like nature parks and hiking trails, along with some cute cafes to stop for sustenance.')), `flex: 0 0 240px; display: flex; flex-direction: column; gap: 10px; padding: 18px; border-radius: 20px; background: var(--mn-color-surface-container)`)], 24, 'align-items: stretch'), { at: 'top', pad: '12px 24px' }), { h: 300 }),
      fig(348, 'En grande, da fuerza a un momento especial.', 'Large, it adds emphasis to a hero moment.', () => phone(pic('ceramicMug', { h: 100, r: 14, style: 'margin-block-start: -16px' }) + mug('l'), { at: 'mid', w: 412 }), { h: 290 }),
      fig(349, 'Convive bien con otros botones.', 'It works well with regular buttons.', () => place(toolbar([split(tr('Ir', 'Start'), G.car, [tr('A pie', 'Walk'), tr('En transporte', 'Transit')], { place: 'top-end' }), ib(tr('Guardar', 'Save'), G.bookmark, { on: false, line: true }), ib(tr('Compartir', 'Share'), G.share)], tr('Lugar', 'Place'))), { h: 300 }),
      fig(350, 'Los controles principales, grandes; el secundario, pequeño.', 'Main controls are larger; the secondary one is small.', () =>
        box(
          bar(0.32, tr('Progreso', 'Progress')) +
            row([ib(tr('Atrás 10 s', 'Back 10 s'), G.undo, { v: 'tonal', s: 'l' }), play(true, { s: 'l', w: 'wide' }), ib(tr('Adelante 10 s', 'Forward 10 s'), G.redo, { v: 'tonal', s: 'l' }), box(opened('1,5×', '', [{ t: '0,5×', on: false, one: true }, { t: '1×', on: false, one: true }, { t: '1,5×', on: true, one: true }, { t: '2×', on: false, one: true }], { w: 128, v: 'tonal', menuStyle: 'inset-block: auto calc(100% + 6px)' }), 'margin-inline-start: 20px')], 10),
          'align-self: flex-end; inline-size: 100%; box-sizing: border-box; display: flex; flex-direction: column; gap: 18px; padding: 0 28px 24px; background: linear-gradient(transparent, var(--mn-color-surface) 20%)',
        ),
        { dark: true, bg: 'plain', h: 320 },
      ),
      yes(351, 'La flecha abre un menú.', 'The arrow opens a menu.', () => slides([{ t: tr('Vista del presentador', 'Open presenter view'), i: G.list }, { t: tr('Desde el principio', 'Start from beginning'), i: G.arrowForward }, { t: tr('Empezar aquí', 'Start slideshow'), i: G.playCircle, on: true, one: true }]), { bg: 'plain', h: 330 }),
      no(352, 'No deformes ni cambies el menú.', 'Don’t change the menu in unusual ways.', () => slides([{ t: tr('Vista del presentador', 'Open presenter view') }, { t: tr('Desde el principio', 'Start from beginning') }, { t: tr('Empezar aquí', 'Start slideshow'), a: `style="${tone('tertiary')}; border-radius: 40px 40px 0 0; justify-content: center"` }], true), { bg: 'plain', h: 330 }),
    ),
    part(
      'Partes',
      'Anatomy',
      no(354, 'Evita textos muy largos y no cambies el icono de la flecha.', 'Avoid very long labels and don’t change the trailing icon.', () => place(toolbar([`<div class="mn-split-button" data-mn-variant="tonal" data-mn-size="s"><button type="button" class="mn-button">${icon(G.car, 20)}<span>${tr('A 32 minutos', '32 minutes away')}</span></button><button type="button" class="mn-button" aria-label="${tr('Actualizar', 'Refresh')}">${icon(G.refresh, 20)}</button></div>`, btn(tr('Guardar', 'Save'), { v: 'tonal', i: G.bookmark })], tr('Lugar', 'Place'))), { wide: true, h: 300 }),
      fig(355, 'De derecha a izquierda, el orden se invierte.', 'In right-to-left languages the order is mirrored.', () => phone(list([li('303 شارع قدموا', { lead: icon(G.place, 24), still: true }), li('bluestonelane.com', { lead: icon(G.globe, 24), still: true }), li('216-938-2817', { lead: icon(G.call, 24), still: true })], { seg: true }) + row([grow, split('مشاركة', G.share, ['نسخ الرابط', 'إرسال'], { place: 'top-end' })]), { w: 412 }), { rtl: true, h: 300 }),
    ),
    part(
      'Dónde sale el menú',
      'Menu placement',
      fig(357, 'Alineado con la flecha.', 'Aligned with the trailing button.', () =>
        box(row([box(tx('title-small', tr('Mié', 'Wed')) + tx('headline-medium', '18'), `display: grid; justify-items: center; align-content: center; flex-shrink: 0; inline-size: 72px; block-size: 80px; border-radius: 18px; ${tone('primary')}`), opened(tr('Sí', 'Yes'), G.check, [{ t: tr('Sí', 'Yes'), on: true, one: true }, { t: tr('Sí, en una sala', 'Yes, in a room'), i: G.group }, { t: tr('Sí, en línea', 'Yes, joining virtually'), i: G.videocam }], { w: 210, side: 'start' }), btn('No', { v: 'tonal' }), btn(tr('Quizá', 'Maybe'), { v: 'tonal' }), more({ v: 'tonal', w: 'narrow' })], 10) + box(tx('title-medium', tr('Puesta en común', 'UXR share out')) + mute('body-medium', tr('Hola a todos: Hope, del equipo de investigación, nos cuenta lo que ha encontrado.', 'Hi everyone, Hope is a researcher on the Hub team and will share what they found.')) + lorem(3), 'display: flex; flex-direction: column; gap: 10px; padding: 20px; border-radius: 20px; background: var(--mn-color-surface-container)'), 'align-self: stretch; inline-size: 100%; box-sizing: border-box; display: flex; flex-direction: column; gap: 14px; padding: 20px 28px 0; background: var(--mn-color-surface)'),
        { bg: 'plain', h: 300 },
      ),
      fig(358, 'Si no cabe, al lado de cualquiera de las dos mitades.', 'If it doesn’t fit, beside either half.', () =>
        box(row([ib(tr('Historial', 'History'), G.history), ib(tr('Comentarios', 'Comments'), G.chat), opened(tr('Presentar', 'Slideshow'), G.playCircle, [{ t: tr('Vista del presentador', 'Open presenter view'), i: G.list }, { t: tr('Desde el principio', 'Start from beginning'), i: G.arrowForward }, { t: tr('Empezar aquí', 'Start slideshow'), i: G.playCircle, on: true, one: true }], { w: 250, side: 'start', menuStyle: 'inset-inline-start: -56px' }), split(tr('Compartir', 'Share'), G.group, [tr('Copiar enlace', 'Copy link'), tr('Invitar', 'Invite')], { v: 'tonal' }), grow, face(2, 36)], 8) + box('', `block-size: 36px; border-radius: 18px; background: ${GROUND}`) + `<span style="font: italic 2.8rem 'Segoe Script', cursive; color: #1a73e8; padding-block-start: 40px">${tr('Regalos de cumpleaños', 'Birthday gift ideas')} 🥳</span>`, 'align-self: stretch; inline-size: 100%; box-sizing: border-box; display: flex; flex-direction: column; gap: 14px; padding: 18px 20px 0; background: var(--mn-color-surface)'),
        { bg: 'plain', h: 290 },
      ),
    ),
  ],
};
