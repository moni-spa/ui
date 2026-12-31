import { barIcons, placeFav, placeRow, places } from './common.ts';
import { G, appBar, back, bar, box, btn, card, col, cover, divider, fab, face, fav, grow, ib, li, list, more, mute, phone, pic, row, seg, starBtn, stars, thumb, tip, tone, toolbar, tr, tx } from './kit.ts';
import type { PhotoMediaKey } from '../media.ts';
import { fig, yes, no, part, type OfficialGuide } from './types.ts';

const place = (index: number, star = false) => {
  const p = places()[index]!;
  return card(
    row([pic(p.photo, { w: 92, h: 118, r: 0 }), col([row([tx('title-medium', p.name), stars(p.rate, 14)], 8), mute('body-small', p.meta), mute('body-small', p.text), row([btn(tr('Reservar', 'Reserve table'), { style: 'flex: 1' }), ib(tr('Calendario', 'Calendar'), G.calendar, { v: 'tonal', style: tone('tertiary'), on: star })], 6, 'margin-block-start: 4px')], 2, 'flex: 1; padding: 10px 12px')], 0),
    { style: 'padding: 0; overflow: hidden; gap: 0' },
  );
};
const key = (label: string, path: string, style: string) => ib(label, path, { v: 'tonal', s: 'l', style: `${style}; flex: 1; inline-size: auto` });
const digit = (label: string, style = 'background-color: var(--mn-color-surface-container-highest); color: var(--mn-color-on-surface)') => `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="l" style="${style}; flex: 1; padding-inline: 0; min-inline-size: 0">${label}</button>`;
const format = (on: number) =>
  toolbar(
    ([['Negrita', 'Bold', G.bold], ['Cursiva', 'Italic', G.italic], ['Subrayado', 'Underline', G.underline], ['Color del texto', 'Text colour', G.textColor], ['Fondo', 'Fill', G.palette]] as const).map(([es, en, path], i) => ib(tr(es, en), path, { on: i === on })),
    tr('Formato', 'Format'),
  );
const cover3 = (title: string, artist: string, photo: PhotoMediaKey) =>
  card(pic(photo, { h: 96, r: 0 }) + col([tx('title-small', title), mute('body-small', artist)], 0, 'padding: 8px 12px 12px'), { style: 'padding: 0; gap: 0; overflow: hidden; inline-size: 132px; flex-shrink: 0' });

export const iconButtons: OfficialGuide = {
  slug: 'icon-buttons',
  cover: () =>
    cover(
      'actions',
      phone(row([back(), grow, fav(true, { v: 'filled', sq: true, line: false }), ib(tr('Compartir', 'Share'), G.share), more({ v: 'tonal', w: 'narrow' })], 4, 'margin-inline: -8px') + col([tx('headline-small', 'Terracotta'), stars(4, 20), mute('body-medium', tr('Americana · $$ · a 2,3 km', 'American · $$ · 2.3 miles away')), mute('body-medium', tr('Del huerto a la mesa, con aire sureño', 'Farm-to-table fare with a Southern twist'))], 4) + pic('artisanBread', { h: 200, r: 12 }), { at: 'top', w: 340, pad: '8px 18px' }),
    ),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(286, 'Van dentro de otros componentes, como una barra de herramientas o una tarjeta.', 'They live inside other components, like a toolbar or a card.', () =>
        phone(
          box(row([face(1, 36), col([tx('title-small', 'Fabian Reza'), mute('body-small', tr('Ayer', 'Yesterday'))], 0), grow, starBtn(true, { v: 'tonal', sq: true, style: tone('tertiary') })], 12) + tx('title-medium', tr('Una receta para probar', 'Recipe to try')) + mute('body-medium', tr('Llevamos una temporada con ganas de cocinarla juntos este fin de semana.', 'We’ve been meaning to cook this one together over the weekend.')), 'display: flex; flex-direction: column; gap: 8px; padding: 14px; border-radius: 18px; background: var(--mn-color-surface-container); padding-block-end: 44px'),
          { w: 412, float: toolbar([ib(tr('Eliminar', 'Delete'), G.delete), ib(tr('Archivar', 'Archive'), G.archive), ib(tr('Correo', 'Mail'), G.mail), more(), ib(tr('Responder', 'Reply'), G.reply, { v: 'filled', w: 'wide' })], tr('Acciones del mensaje', 'Message actions')), place: 'center' },
        ),
      ),
    ),
    part(
      'Color',
      'Color',
      yes(288, 'Con fondo se ven bien sobre cualquier superficie.', 'With a background they stand out on any surface.', () =>
        box(box(pic('coffeePour', { w: 150, h: 200, r: 0 }) + `<span style="position: absolute; inset-inline-start: 14px; inset-block-end: 14px">${fav(false, { v: 'tonal', s: 'm' })}</span>`, 'position: relative; flex-shrink: 0') + col([tx('title-medium', tr('Pan para todos sin manchar la cocina', 'Baking for a whole mess without making a mess')), mute('body-medium', tr('Una cena para muchos, hecha en casa.', 'A big dinner party, all homemade.')), row([face('S', 32), col([tx('label-medium', 'Salty Cooking'), mute('body-small', tr('1 M suscriptores', '1M subscribers'))], 0)], 10)], 10, 'padding: 14px; flex: 1; justify-content: center'), 'display: flex; inline-size: min(480px, 100% - 32px); block-size: 200px; flex-shrink: 0; align-self: center; border-radius: 16px; overflow: hidden; background: var(--mn-color-surface-container); color: var(--mn-color-on-surface)'),
        { dark: true, bg: 'plain' },
      ),
      yes(289, 'Si mezclas botones, el color deja clara la acción principal.', 'When mixing buttons, colour makes the main action clear.', () => phone(place(1) + place(0), { w: 380, gap: 8 }), { h: 320 }),
      fig(290, 'El relleno, para acciones como descargar o eliminar.', 'Filled, for actions like downloading or deleting.', () =>
        phone(
          tx('headline-medium emphasized', tr('favoritos', 'favorites'), 'color: var(--mn-color-tertiary); text-align: center') +
            `<div class="mn-swipe-reveal" data-of-swiped style="border-radius: 16px"><div class="mn-swipe-actions" data-mn-side="trailing" style="gap: 6px; padding-inline-end: 6px; background: transparent">${ib(tr('Compartir', 'Share'), G.share, { v: 'tonal', s: 'm' })}${ib(tr('Descargar', 'Download'), G.download, { v: 'tonal', s: 'm' })}${ib(tr('Eliminar', 'Delete'), G.delete, { v: 'filled', s: 'm' })}</div><div class="mn-swipe-content">${li('21st Century Strangers', { lead: thumb('modernPavilion'), sup: 'For Now', end: more({ s: 'xs' }) })}</div></div>` +
            list([li('Decorations', { lead: thumb('ceramicVases'), sup: 'Personal Voice', end: more({ s: 'xs' }) }), li('Play it as it lays', { lead: thumb('concertStage'), sup: 'Triology', end: more({ s: 'xs' }) })]),
          { at: 'mid', w: 380, gap: 6 },
        ),
        { h: 300 },
      ),
      fig(291, 'Cada color tiene su peso y guía hacia lo importante.', 'Each colour has its weight and leads to what matters.', () => row([ib(tr('Levantar la mano', 'Raise hand'), G.hand, { v: 'tonal', s: 'm', on: true }), more({ v: 'outlined', s: 'm', w: 'narrow' }), ib(tr('Colgar', 'End call'), G.callEnd, { v: 'error', s: 'm', w: 'wide' })], 8), { dark: true, bg: 'plain', h: 200 }),
      fig(292, 'Con contorno, avisa de que hay más sin llamar la atención.', 'Outlined, it hints there is more without grabbing attention.', () => row([ib(tr('Anterior', 'Previous'), G.chevronLeft, { v: 'outlined' }), cover3('Play it as it lays', 'Triology', 'portraitStudio2'), cover3('Prime', 'Trapezoid', 'vinylTurntable'), cover3('Intuition cities', 'Me & Others', 'mountainDawn'), ib(tr('Siguiente', 'Next'), G.chevronRight, { v: 'outlined' })], 12, 'zoom: calc(0.92 * var(--of-fit, 1))'), { bg: 'plain', h: 240 }),
    ),
    part(
      'Tamaño y ancho',
      'Size and width',
      fig(293, 'Colores y tamaños distintos ordenan lo que más importa.', 'Different colours and sizes rank what matters.', () => phone(col([tx('display-large emphasized', '2:16', 'color: var(--mn-color-primary); font-variant-numeric: tabular-nums'), bar(0.7, tr('Tiempo', 'Time'), { wavy: true, style: 'inline-size: 200px' })], 6, 'align-items: center') + row([ib(tr('Pausar', 'Pause'), G.pause, { v: 'tonal', s: 'm', w: 'wide', on: false, onPath: G.play, style: tone('tertiary') }), ib(tr('Parar', 'Stop'), 'M6 6h12v12H6z', { v: 'filled', s: 'l' }), ib(tr('Repetir', 'Repeat'), G.repeat, { v: 'outlined', s: 'm', w: 'wide' })], 16, 'justify-content: center; padding-block: 6px 10px'), { w: 400 })),
      fig(294, 'Si todo pesa igual, usa un solo tamaño.', 'When everything weighs the same, use one size.', () => phone(tx('display-medium', '0', 'text-align: end; padding-inline: 16px') + row([digit('÷', tone('primary')), key(tr('Sumar', 'Add'), G.add, tone('primary')), digit('%', tone('primary')), digit('=', tone('tertiary'))], 6) + row([digit('7'), digit('8'), digit('9'), digit('×', tone('tertiary'))], 6), { at: 'top', w: 412, gap: 8 }), { h: 320 }),
    ),
    part(
      'Icono y contenedor',
      'Icon and container',
      fig(296, 'El dibujo se entiende solo, como un corazón para guardar.', 'The meaning is clear, like a heart for favorites.', () => phone(seg(tr('Tipo de local', 'Place type'), [tr('Restaurantes', 'Restaurants'), tr('Bares', 'Bars')], 0, { w: '240px', style: 'margin-inline: auto' }) + [placeRow(places()[0]!, tipped()), divider(), placeRow(places()[1]!, placeFav()), divider(), placeRow(places()[2]!, placeFav(true))].join(''), { at: 'mid', w: 420, gap: 10 })),
      fig(297, 'Los iconos sin relleno se ven más gruesos al elegirlos.', 'Icons without a fill get bolder when selected.', () => col([format(-1), format(0)], 20), { h: 220 }),
      fig(298, 'El fondo los separa de la foto.', 'The container separates them from the photo.', () =>
        phone(box(pic('portraitStudio2', { h: 130, r: '0 0 16px 16px' }) + `<div class="of-row" style="gap: 6px; position: absolute; inset: auto 0 10px; justify-content: center">${ib(tr('Micrófono', 'Microphone'), G.mic, { v: 'tonal', on: false })}${ib(tr('Cámara', 'Camera'), G.videocam, { v: 'tonal', on: false })}</div>`, 'position: relative; margin: -16px -4px 0') + col([tx('title-large', tr('Cita con Thea', 'Appointment with Thea')), mute('body-small', tr('Aún no hay nadie', 'No one else is here')), btn(tr('Entrar', 'Join meeting'), { v: 'tonal', style: 'margin-block-start: 8px' })], 0, 'align-items: center'), { at: 'mid', w: 412 }),
        { h: 280 },
      ),
    ),
    part(
      'Ubicación',
      'Placement',
      fig(299, 'La barra de la aplicación suele llevar varios.', 'App bars often contain several.', () => phone(col([stars(4, 18), mute('body-small', places()[1]!.meta), mute('body-small', places()[1]!.text)], 3) + box(pic('artisanBread', { h: 180, r: 14 }) + `<span style="position: absolute; inset-block-start: 12px; inset-inline-end: 12px">${fav(false, { v: 'tonal' })}</span>`, 'position: relative'), { at: 'top', w: 400, top: appBar('Terracotta', { end: barIcons('share', 'more') }), pad: '0 18px' }), { h: 320 }),
      fig(300, 'Una barra de herramientas es un conjunto de botones de icono.', 'A toolbar is a collection of icon buttons.', () => row([toolbar([ib(tr('Archivar', 'Archive'), G.archive), ib(tr('Eliminar', 'Delete'), G.delete), ib(tr('Correo', 'Mail'), G.mail), ib(tr('Posponer', 'Snooze'), G.alarm), more()], tr('Acciones del correo', 'Mail actions')), fab(tr('Responder', 'Reply'), G.reply)], 10), { h: 220 }),
    ),
    part(
      'Selección',
      'Selection',
      yes(302, 'Usa el de alternancia cuando algo se puede marcar.', 'Use a toggle when something can be marked.', () => phone(tx('title-large', tr('Escuchado hace poco', 'Recently played')) + box(pic('portraitStudio2', { h: 190, r: 16, style: 'filter: grayscale(1)' }) + `<span style="position: absolute; inset: 10px auto auto 10px">${starBtn(true, { v: 'tonal' })}</span>`, 'position: relative') + tx('headline-small', 'Play it as it lays'), { at: 'mid', w: 340 }), { dark: true, h: 320 }),
      no(303, 'No lo uses si no hay nada que marcar, como al abrir un menú.', 'Don’t use it when there is nothing to mark, like opening a menu.', () => phone(row([grow, fav(false), ib(tr('Compartir', 'Share'), G.share), more({ v: 'filled', on: true })], 4) + pic('coffeePour', { h: 200, r: 16 }), { at: 'top', w: 380, shift: -40, pad: '4px 16px' }), { dark: true, h: 320 }),
      fig(304, 'Al guardar, el icono pasa de contorno a relleno.', 'When you save, the icon goes from outlined to filled.', () =>
        col(
          ([[tr('Panes de la antigüedad', 'Historical cooking: ancient bread'), 'artisanBread', false], [tr('Pan para todos sin manchar', 'Baking without making a mess'), 'coffeePour', true]] as const).map(([title, photo, on]) =>
            card(row([pic(photo, { w: 130, h: 108, r: 0 }), col([tx('title-small', title), mute('body-small', tr('Uno de los alimentos más antiguos que se conocen.', 'Bread is one of the oldest prepared foods.')), row([face('A', 24), mute('label-medium', 'Ancient Meals'), grow, ib(tr('Guardar', 'Save'), G.bookmark, { on, line: true, s: 'xs' })], 8)], 4, 'flex: 1; padding: 10px 12px')], 0), { v: 'elevated', style: 'padding: 0; overflow: hidden; inline-size: 400px; max-inline-size: 100%' }),
          ),
          12,
          'max-inline-size: calc(100% - 32px)',
        ),
      ),
      fig(309, 'Al pasar por encima, un texto breve dice qué hace.', 'On hover, a short label says what it does.', () => col([fav(false, { v: 'tonal', s: 'm', style: 'background-color: var(--mn-color-surface-container-highest)' }), tip(tr('Añadir a favoritos', 'Add to favorites'))], 10, 'align-items: center'), { bg: 'plain', h: 220 }),
    ),
  ],
};
function tipped() {
  return box(placeFav() + `<span style="position: absolute; inset-block-start: 36px; inset-inline-end: -6px; z-index: 2">${tip(tr('Favorito', 'Favorite'))}</span>`, 'position: relative');
}
