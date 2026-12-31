import { G, TIP, back, bar, box, btn, col, cover, done, duo, fab, face, grow, ib, more, named, phone, pic, richTip, row, starBtn, tip, tipped, tr, tx } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

const people = () => col([pic('portraitStudio1', { h: 150, r: '14px 14px 0 0' }), row([pic('portraitStudio2', { w: 'auto', h: 170, r: 0, style: 'flex: 2' }), pic('artisanBread', { w: 'auto', h: 170, r: 0, style: 'flex: 1' })], 6)], 6);
const addOthers = (action = tr('Más información', 'Learn more')) => richTip(tr('Comparte la colección con familia y amigos. Quienes añadas podrán subir y borrar fotos.', 'Share this collection with friends and family. People you add to this album will also be able to add and delete media.'), { title: tr('Añadir a otros', 'Add others'), actions: [done(action)], w: 264 });
const quality = (o: { title?: string; actions?: readonly string[] } = {}) => richTip(tr('Ahora puedes cambiar la calidad de las fotos que subes y ampliar tu espacio.', 'Now you can adjust the uploaded image quality, and upgrade your available storage space.'), { title: o.title ?? tr('Ajustes nuevos', 'New settings available'), actions: o.actions ?? [done(tr('Más información', 'Learn more'))], w: 260 });
/** Column of icons beside photos, with a tooltip open on one of them. */
const sideIcons = (items: readonly string[], o: Parameters<typeof phone>[1] = {}) => phone(people(), { at: 'mid', w: 420, pad: '0', side: col(items, 6, 'align-items: center; padding: 20px 10px; inline-size: 62px; box-sizing: border-box; justify-content: center'), a: 'data-of-loose', ...o });
const gear = (tooltip: string) => phone(people(), { w: 400, pad: '0', side: col([grow, tipped(ib(tr('Ajustes', 'Settings'), G.settings, { v: 'tonal', ...TIP }), tooltip, 'end-up')], 0, 'padding: 20px 10px 34px; inline-size: 60px; box-sizing: border-box'), a: 'data-of-loose' });
const homeBar = (last: string) => phone(row([pic('portraitStudio2', { w: 'auto', h: 160, r: '18px 18px 0 0', style: 'flex: 1' }), pic('portraitStudio1', { w: 'auto', h: 160, r: '90px 90px 0 0', style: 'flex: 1.4' })], 8), { at: 'top', w: 420, pad: '0 14px', a: 'data-of-loose', top: row([grow, last], 6, 'position: relative; z-index: 5; padding: 8px 16px 16px') });
const paint = (side: 'end-down' | 'end-up' | 'start-down' | 'start-up') => {
  const down = side.endsWith('down');
  const end = side.startsWith('start');
  const tool = tipped(ib(tr('Pincel', 'Paint'), G.brush, { v: 'tonal', ...TIP }), richTip(tr('Dibuja y resalta sobre la foto.', 'Add annotations and highlights with the paint tool.'), { title: tr('Pincel', 'Paint tool'), actions: [done(tr('Más información', 'Learn more'))], w: 220 }), side);
  const bar = row(end ? [grow, tool] : [tool, grow], 0, 'position: relative; z-index: 5; padding: 6px 12px');
  return phone(down ? bar + pic('portraitStudio1', { h: 190, r: 0 }) : pic('coffeePour', { h: 150, r: 0 }) + bar, { at: down ? 'top' : 'bottom', w: 340, pad: '0', gap: 0, home: false, a: 'data-of-loose' });
};
const alone = (trigger: string) => box(tipped(trigger, richTip(tr('Lo encontrarás luego en tus favoritos.', 'Find this later in your favorites.'), { title: tr('Favorito', 'Favorite'), w: 230 }), 'end-down'), 'align-self: center; margin-inline-end: 220px; margin-block-end: 70px');

export const tooltips: OfficialGuide = {
  slug: 'tooltips',
  cover: () => cover('communication', sideIcons([tipped(ib(tr('Añadir a otros', 'Add others'), G.personAdd, { v: 'tonal', ...TIP }), addOthers(tr('Empezar', 'Get started')), 'end-down'), starBtn(), ib(tr('Comprar', 'Buy'), G.cart), ib(tr('Más opciones', 'More options'), G.dots)], { w: 380 })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(1415, 'El simple pone nombre a un icono. El enriquecido explica algo.', 'Plain ones label an icon. Rich ones explain something.', () =>
        duo(
          phone(people(), { w: 330, pad: '0', a: 'data-of-loose', float: tipped(fab(tr('Subir', 'Upload'), G.add, TIP), tip(tr('Subir', 'Upload'))) }),
          gear(quality()).replace('--of-w: 400px', '--of-w: 380px'),
          20,
        ), { h: 330 }),
      yes(1417, 'Usa el simple en los botones que solo tienen icono.', 'Use plain tooltips to label icon-only buttons.', () =>
        phone(pic('portraitStudio1', { h: 200, r: 0 }), { w: 480, pad: '0', a: 'data-of-loose', home: false, dock: row([named(tr('Micrófono', 'Microphone'), G.mic, { v: 'tonal' }), named(tr('Cámara', 'Camera'), G.videocam, { v: 'tonal' }), named(tr('Reaccionar', 'React'), G.mood, { v: 'tonal' }), tipped(ib(tr('Presentar', 'Present now'), G.present, { v: 'tonal', ...TIP }), tip(tr('Presentar', 'Present now'))), more({ v: 'tonal' }), ib(tr('Colgar', 'End call'), G.callEnd, { v: 'filled', w: 'wide' })], 8, 'position: relative; z-index: 5; justify-content: center; padding: 14px') })),
      no(1418, 'Sobra si el botón ya tiene texto.', 'Not needed when the element already has a label.', () => phone(pic('artisanBread', { h: 260, r: 0 }), { w: 400, pad: '0 60px 0 0', a: 'data-of-loose', float: tipped(fab(tr('Editar', 'Edit'), G.edit, { text: tr('Editar', 'Edit'), v: 'secondary-container', ...TIP }), tip(tr('Editar', 'Edit'))) })),
      yes(1419, 'Usa el enriquecido para explicar una función nueva.', 'Use rich tooltips to explain an element or new feature.', () => sideIcons([tipped(ib(tr('Añadir a otros', 'Add others'), G.personAdd, { v: 'tonal', ...TIP }), addOthers(), 'end-down'), starBtn(), ib(tr('Comprar', 'Buy'), G.cart), ib(tr('Más opciones', 'More options'), G.dots)])),
      no(1420, 'No escondas ahí algo crítico: usa un diálogo.', 'Don’t hide critical information in them: use a dialog.', () => sideIcons([ib(tr('Añadir a otros', 'Add others'), G.personAdd), tipped(ib(tr('Borrado automático', 'Auto-delete all'), G.delete, { v: 'tonal', ...TIP }), richTip(tr('Borra ya todas las fotos de la colección. No se puede deshacer.', 'Immediately deletes all photos in this collection. You can’t undo this action.'), { title: tr('Borrar todo', 'Auto-delete all'), w: 264 }), 'end-down'), ib(tr('Comprar', 'Buy'), G.cart), ib(tr('Más opciones', 'More options'), G.dots)])),
    ),
    part(
      'Texto',
      'Supporting text',
      yes(1422, 'Di qué es en una o dos palabras.', 'Briefly describe the element.', () => homeBar(named(tr('Ajustes', 'Settings'), G.settings, {}, 'bottom') + tipped(ib(tr('Avisos', 'Notifications'), G.notifications, { v: 'tonal', ...TIP }), tip(tr('Avisos', 'Notifications')), 'bottom') + face(1, 36))),
      care(1423, 'Evita varias líneas o demasiados datos.', 'Avoid multiple lines or too much information.', () => homeBar(named(tr('Ajustes', 'Settings'), G.settings, {}, 'bottom') + named(tr('Avisos', 'Notifications'), G.notifications, {}, 'bottom') + tipped(`<button type="button" class="of-bare" data-of-open="tip" aria-expanded="true" aria-label="${tr('Cuenta', 'Account')}">${face(1, 36)}</button>`, tip('Lee Villanueva<br>lee@example.com', 'text-align: end; translate: none; inset-inline: auto 0'), 'bottom'))),
      yes(1425, 'Un título que resuma el mensaje.', 'Summarize the message in a few words.', () => gear(quality()), { h: 330 }),
      no(1426, 'Que no pase de una línea.', 'Avoid wrapping to more than one line.', () => gear(quality({ title: tr('Hay ajustes nuevos para la calidad de imagen', 'There are new settings available for image quality.') })), { h: 330 }),
      care(1427, 'No apiles los botones.', 'Avoid stacking buttons.', () => box(quality({ actions: [`<span class="of-col" style="align-items: flex-start; margin-inline-start: -12px">${btn(tr('Más información', 'Learn more'), { v: 'text' })}${btn(tr('Ir a Ajustes', 'Go to settings'), { v: 'text' })}</span>`] }), 'align-self: center'), { bg: 'plain', wide: true }),
    ),
    part(
      'Posición',
      'Positioning',
      fig(1428, 'El simple queda a 4dp del botón.', 'Plain tooltips sit 4dp from their button.', () => box(tipped(ib(tr('Añadir a la lista', 'Add to list'), G.bullets, { v: 'tonal', ...TIP }), tip(tr('Añadir a la lista', 'Add to list'))), 'align-self: center'), { bg: 'plain', h: 200 }),
      fig(1429, 'El enriquecido cambia de esquina según el sitio que haya.', 'Rich tooltips change corner depending on the available space.', () => `<div class="of-quad">${(['end-down', 'end-up', 'start-down', 'start-up'] as const).map((side) => `<div>${paint(side)}</div>`).join('')}</div>`, { h: 560 }),
    ),
    part(
      'Comportamiento',
      'Behavior',
      no(1431, 'Muestra solo uno a la vez.', 'Only display one tooltip at a time.', () => phone(row([pic('forestTrail', { w: 'auto', h: 170, r: 16, style: 'flex: 1' }), pic('botanicalStudio', { w: 'auto', h: 170, r: 16, style: 'flex: 2' })], 8), { at: 'top', w: 460, status: false, a: 'data-of-loose', top: row([back(), tx('title-large', tr('Comida en casa de Lee', 'Lunch at Lee’s')), grow, ib(tr('Añadir a otros', 'Add others'), G.personAdd), tipped(starBtn(false, TIP), tip(tr('Destacar', 'Star'), 'translate: -72%'), 'bottom'), tipped(more(TIP), tip(tr('Más', 'More')), 'bottom')], 2, 'position: relative; z-index: 5; padding: 12px 10px 26px') }), { wide: true }),
      no(1432, 'No dejes fijo uno enriquecido en un botón de icono.', 'Don’t use a persistent rich tooltip on icon buttons.', () => phone(pic('portraitStudio2', { h: 200, r: 20 }), { at: 'top', w: 480, status: false, a: 'data-of-loose', top: col([row([box(row([tx('body-medium', 'moni.example'), grow, starBtn(false, { s: 'xs' })], 8), 'flex: 1; padding: 0 6px 0 16px; border-radius: 20px; background: var(--mn-color-surface-container-high)'), face(1, 30), more({ s: 'xs' })], 8), row([grow, tipped(ib(tr('Añadir a otros', 'Add others'), G.personAdd, TIP), richTip(tr('Comparte tus mejores recuerdos con tu gente.', 'Share some of your best memories with friends.'), { title: tr('Comparte con amistades', 'Share with friends'), actions: [done(tr('Más información', 'Learn more'))], w: 220 }), 'start-down'), starBtn(), more()], 2, 'position: relative; z-index: 5')], 8, 'padding: 12px 14px 20px') }), { h: 340, wide: true }),
      fig(1434, 'Aparece al pasar por encima o con el foco del teclado…', 'It can appear on hover or keyboard focus…', () => alone(starBtn(false, { v: 'tonal', ...TIP })), { wide: false, h: 280 }),
      fig(1435, '… o al pulsar el elemento.', '… or when the element is selected.', () => alone(ib(tr('Información', 'Information'), G.info, { v: 'filled', ...TIP })), { wide: false, h: 280 }),
    ),
  ],
};
