import { barIcons, files, inbox, mailNav, story, tasks, tasksNav } from './common.ts';
import { G, appBar, back, box, btn, burger, check, chip, chips, col, cover, dlg, duo, fab, face, grow, ib, icon, li, list, lorem, map, more, mute, nav, phone, pic, rail, row, say, seg, stack, toolbar, tr, tx, veil } from './kit.ts';
import { fig, yes, no, part, type OfficialGuide } from './types.ts';

const add = (text = tr('Añadir', 'Add item'), o: Parameters<typeof fab>[2] = {}) => fab(text, G.add, { text, ...o });
const shopping = (items: readonly string[], on: readonly number[], float: string, o: Parameters<typeof phone>[1] = {}) => phone(tasks(items, on), { w: 400, float, dock: nav(tasksNav()), ...o });
const listItems = () => [tr('Huevos', 'Eggs'), tr('Azúcar', 'Sugar'), tr('Leche', 'Milk')];
const vinyl = (float: string, o: Parameters<typeof phone>[1] = {}) =>
  phone(
    row([tx('title-large', 'Mix Vinyl'), grow, tx('title-medium', tr('19,50 €', '$19.50'))]) + mute('body-small', tr('Hip hop variado en un vinilo de 12 pulgadas.', 'Eclectic hip hop mix on 12 inch vinyl.')) + tx('label-large', tr('Elige el formato', 'Select type')) + chips([chip(tr('Solo vinilo', 'Vinyl only'), { on: true }), chip(tr('Vinilo y descarga', 'Vinyl + digital download'), { on: false })]) + tx('label-large', tr('También te gustará', 'Related items')) + row([pic('vinylTurntable', { w: 'auto', h: 120, r: 16, style: 'flex: 3' }), pic('desertDunes', { w: 'auto', h: 120, r: 16, style: 'flex: 1' })], 6),
    { w: 380, float, place: 'center', gap: 10, ...o },
  );
const basket = () => fab(tr('Añadir a la cesta', 'Add to basket'), G.cart, { text: tr('Añadir a la cesta', 'Add to basket') });
const city = (float: string) => phone('', { w: 400, pad: '0', over: '', dock: nav([[tr('Sitios', 'Places'), G.store], [tr('Transporte', 'Transit'), G.bus], [tr('Cuenta', 'Account'), G.person]], 0), float: float, a: 'data-of-map' }).replace('<div class="of-screen"', `<div style="position: absolute; inset: 0">${map('100%', [[30, 34], [62, 24], [44, 60]])}</div><div class="of-screen"`);
const article = (float: string, o: Parameters<typeof phone>[1] = {}) => phone(story(1) + pic('artisanBread', { h: 120, r: '16px 60px 16px 60px' }), { w: 400, float, ...o });
const setup = (end: string) => phone(tasks([tr('Haz un primer ingreso', 'Deposit some starter funds'), tr('Ponte una meta de ahorro', 'Set a savings goal')], [0, 1]) + row([grow, btn(tr('Atrás', 'Back'), { v: 'text' }), end], 8, 'padding-block-start: 10px'), { w: 380 });
const crowd = (s?: 'm' | 'l') => phone(inbox(3), { w: 330, pad: '4px', float: fab(tr('Responder', 'Reply'), G.reply, { text: tr('Responder', 'Reply'), ...(s ? { s } : {}) }), dock: nav([[tr('Menciones', 'Mentions'), G.chat], [tr('Vídeo', 'Video'), G.videocam]]) });

export const extendedFabs: OfficialGuide = {
  slug: 'extended-fabs',
  cover: () => cover('actions', phone([tr('Sal', 'Salt'), tr('Café', 'Coffee'), tr('Guindillas', 'Ghost peppers'), tr('Galletas', 'Cookies'), 'Pepto Bismo'].map((text) => check(text, false, { cls: 'of-round', wrap: 'style="padding: 8px 4px; border-block-end: 1px solid var(--mn-color-outline-variant)"' })).join(''), { w: 340, gap: 4, float: add(), dock: nav([[tr('Lista', 'List'), G.doc], [tr('Notas', 'Notes'), G.sticky], [tr('Ajustes', 'Settings'), G.settings]]) })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(171, 'Llama más la atención que un FAB normal.', 'More prominent than a regular FAB.', () => phone(inbox(3), { w: 380, pad: '4px', float: fab(tr('Redactar', 'Compose'), G.edit, { text: tr('Redactar', 'Compose'), v: 'tertiary-container' }), dock: nav(mailNav()) })),
      fig(172, 'Deja la acción principal siempre a la vista.', 'Keeps the main action visible at all times.', () => phone(mute('label-large', '01-02', 'text-align: center') + box(row([pic('coffeePour', { w: 'auto', h: 110, r: 0, style: 'flex: 1' }), pic('artisanBread', { w: 'auto', h: 110, r: 0, style: 'flex: 1' })], 4), 'padding: 14px 14px 40px; background: #48484f'), { w: 380, float: fab(tr('Pagar', 'Check out'), G.cart, { text: tr('Pagar', 'Check out'), v: 'tertiary-container' }), place: 'center', dock: nav([[tr('Diseño', 'Layout'), G.grid], [tr('Estilos', 'Styles'), G.palette], [tr('Perfil', 'Profile'), G.person]]) })),
      fig(173, 'En páginas largas, da acceso constante a la acción.', 'On long pages, it gives constant access to the action.', () => phone(pic('coffeePour', { h: 100, r: '16px 16px 80px 80px' }) + story(1), { w: 412, float: fab(tr('Publicar', 'Publish'), G.arrowUp, { text: tr('Publicar', 'Publish') }), dock: nav([[tr('Historias', 'Stories'), G.book], [tr('Amigos', 'Friends'), G.group], [tr('Perfil', 'Profile'), G.person]]) }), { h: 360 }),
      fig(174, 'Subraya la acción principal de la página.', 'Emphasizes the primary action of a page.', () => shopping(listItems(), [0, 1, 2], add(tr('Nueva tarea', 'New task')), { w: 412 }), { h: 330 }),
      fig(175, 'Va bien cuando un icono solo no basta.', 'Useful when an icon alone is too vague.', () =>
        phone([[[tr('CABINA', 'CABIN'), tr('Turista', 'Economy')], [tr('SALE', 'DEPARTS'), '11:00'], [tr('LLEGA', 'ARRIVES'), '12:30']], [[tr('VUELO', 'FLIGHT NO.'), 'Delta 173'], [tr('TERMINAL', 'TERMINAL'), '2'], [tr('PUERTA', 'GATE'), '5']]].map((cells) => row(cells.map(([a, b]) => col([mute('label-small', a!), tx('body-large', b!)], 2, 'flex: 1')), 8)).join('') + row([tx('title-medium', 'SEA'), icon(G.flight, 18), box('', 'flex: 1; block-size: 2px; background: var(--mn-color-outline-variant)'), tx('title-medium', 'BOS')], 8, 'margin-block-start: 66px'), { w: 412, float: fab(tr('Buscar vuelos', 'Find flights'), G.flight, { text: tr('Buscar vuelos', 'Find flights') }), place: 'center', dock: nav([[tr('Vuelos', 'Flights'), G.flight], [tr('Hoteles', 'Hotels'), G.bed], [tr('Historial', 'History'), G.history], [tr('Cuenta', 'Account'), G.person]]) }),
        { dark: true, h: 320 },
      ),
      yes(176, 'Una sola acción destacada a la vez.', 'Show one prominent action at a time.', () => city(fab(tr('Navegar', 'Navigate'), G.directions, { text: tr('Navegar', 'Navigate') })), { h: 320 }),
      no(177, 'Dos FAB extendidos compiten entre sí.', 'Two extended FABs compete with each other.', () => city(row([fab(tr('Navegar', 'Navigate'), G.directions, { text: tr('Navegar', 'Navigate') }), fab(tr('Fijar', 'Pin'), G.place, { text: tr('Fijar', 'Pin'), v: 'secondary-container' })], 8)), { h: 320 }),
      yes(178, 'Dentro de un grupo, usa un botón con el estilo adecuado.', 'In a group of actions, use a button with the right style.', () => setup(btn(tr('Terminar', 'Finish setup'), { i: G.check }))),
      no(179, 'El FAB extendido no es una opción más del grupo.', 'The extended FAB isn’t one more option in the group.', () => setup(fab(tr('Terminar', 'Finish setup'), G.check, { text: tr('Terminar', 'Finish setup'), v: 'secondary-container' }))),
    ),
    part(
      'Tamaño y partes',
      'Size and anatomy',
      fig(180, 'Hay tres tamaños.', 'There are three sizes.', () => stack([crowd('l'), crowd('m'), crowd()]), { h: 320 }),
      fig(182, 'El contenedor se ciñe al icono y al texto.', 'The container hugs the icon and text.', () => vinyl(basket(), { w: 400 }), { h: 320 }),
      yes(183, 'El icono es opcional.', 'The icon is optional.', () => article(fab(tr('Guardar borrador', 'Save draft'), '', { text: tr('Guardar borrador', 'Save draft') }))),
      no(184, 'El texto no: sin él, usa un FAB normal.', 'The text isn’t: without it, use a regular FAB.', () => article(fab(tr('Guardar', 'Save'), G.doc, { style: 'inline-size: 96px' }))),
      yes(185, 'Texto corto; el icono añade contexto.', 'Keep it short; the icon adds context.', () => article(fab(tr('Guardar', 'Save'), G.doc, { text: tr('Guardar', 'Save') }))),
      no(186, 'No partas ni cortes el texto.', 'Don’t wrap or truncate the text.', () => article(fab(tr('Guardar', 'Save'), G.doc, { text: tr('Guardar borrador<br>en la carpeta', 'Save draft<br>in folder'), style: 'white-space: normal; text-align: start; block-size: auto; padding-block: 8px; line-height: 1.25' }))),
    ),
    part(
      'Ubicación',
      'Placement',
      yes(187, 'Por encima del contenido, sin tapar las barras.', 'Above the content, off the bars.', () => shopping([tr('Huevos', 'Eggs'), tr('Azúcar', 'Sugar')], [0, 1], add(tr('Nueva tarea', 'New task')))),
      no(188, 'No lo pongas encima de una barra.', 'Don’t place it on top of a bar.', () => phone(tasks([tr('Huevos', 'Eggs'), tr('Azúcar', 'Sugar')], [0, 1]), { w: 400, dock: box(ib(tr('Lista', 'List'), G.doc) + `<span style="translate: 0 -26px">${add(tr('Nueva tarea', 'New task'))}</span>` + ib(tr('Avisos', 'Alerts'), G.notifications), 'position: relative; z-index: 4; display: flex; align-items: center; justify-content: space-between; block-size: 86px; padding: 0 20px 14px; background: var(--mn-color-surface-container)') })),
      no(189, 'Ni en la mitad de arriba: corta la lectura.', 'Nor in the upper half: it gets in the way of reading.', () => phone(box(row([tx('title-medium', 'SEA'), grow, tx('title-medium', 'BOS')]) + tx('title-medium', tr('12 de abril', 'April 12')) + row([[tr('CABINA', 'CABIN'), tr('Turista', 'Economy')], [tr('SALE', 'DEPARTS'), '17:00'], [tr('LLEGA', 'ARRIVES'), '20:00']].map(([a, b]) => col([mute('label-small', a!), tx('body-medium', b!)], 2, 'flex: 1'))), 'display: flex; flex-direction: column; gap: 14px; padding: 18px; border: 1px solid var(--mn-color-outline-variant); border-radius: 14px') + `<div style="position: absolute; inset-block-start: 20px; inset-inline-start: 10px">${fab(tr('Buscar vuelos', 'Find flights'), G.flight, { text: tr('Buscar vuelos', 'Find flights') })}</div>`, { at: 'top', w: 380, top: appBar(tr('Resumen del viaje', 'Trip summary'), { end: barIcons('search') }) }).replace('class="of-screen" style="', 'class="of-screen" style="position: relative; ')),
      no(190, 'Ni dentro de tarjetas u otros contenedores.', 'Nor inside cards or other containers.', () => phone('', { at: 'mid', w: 400, over: veil(dlg({ title: tr('Confirma tu ubicación', 'Confirm your location'), icon: G.place, body: say(tr('Parece que estás en Sevilla. Confírmalo para ver servicios cercanos.', 'It looks like you’re currently in Des Moines. Confirm your location to get relevant services.')), actions: [fab(tr('Confirmar', 'Confirm'), '', { text: tr('Confirmar', 'Confirm') })] })) })),
      no(191, 'Una barra flotante va con un FAB, no con uno extendido.', 'A floating toolbar pairs with a FAB, not an extended one.', () => phone(['Hola, Ethan:', tr('¿Podrías pasarme los detalles del viaje? Me hace mucha ilusión.', 'Would it be possible for you to send over details for our upcoming trip?'), tr('¿Sabemos cuántas habitaciones hay? ¿Y la dirección?', 'Do we know how many bedrooms? Address?')].map((t) => tx('body-large', t)).join('') + box('', 'block-size: 70px'), { w: 412, float: row([toolbar([ib(tr('Archivar', 'Archive'), G.archive), ib(tr('Eliminar', 'Delete'), G.delete), ib(tr('Correo', 'Mail'), G.mail), more()], tr('Acciones', 'Actions'), { v: 'vibrant' }), fab(tr('Responder', 'Reply'), G.reply, { text: tr('Responder', 'Reply'), v: 'tertiary-container' })], 8), place: 'center' })),
    ),
    part(
      'Pantallas',
      'Responsive layout',
      fig(192, 'Con poco sitio, pasa a ser un FAB normal.', 'When space is limited, it becomes a regular FAB.', () => duo(phone(files(5), { at: 'full', w: 250, gap: 0, home: false, top: appBar(tr('Mis archivos', 'My files'), { lead: burger() }), pad: '0 16px', float: fab(tr('Crear', 'Create'), G.add) }), phone(files(5), { at: 'full', w: 380, home: false, gap: 0, top: appBar(tr('Mis archivos', 'My files'), { lead: burger(), end: barIcons('attach', 'calendar', 'more') }), pad: '0 16px', float: add(tr('Crear', 'Create')) })), { h: 380 }),
      fig(194, 'De derecha a izquierda, el icono va a la derecha del texto.', 'In right-to-left languages, the icon goes to the right of the label.', () => phone(pic('portraitStudio2', { h: 90, r: '16px 16px 80px 80px' }) + list([['الاسم', 'فابيان ريزا'], ['العنوان', '2000 Main Street'], ['الشقة أو المبنى', 'الوحدة رقم 303']].map(([a, b]) => li(b!, { over: a, still: true })), { seg: true }), { w: 360, float: fab('حفظ', G.doc, { text: 'حفظ التغييرات' }) }), { dark: true, rtl: true, wide: false, h: 340 }),
      fig(195, 'Puede ir centrado.', 'It can be centred.', () => vinyl(basket()), { dark: true, wide: false, h: 340 }),
      fig(196, 'O pegado al borde final.', 'Or aligned to the trailing edge.', () => vinyl(basket(), { place: 'end' }), { dark: true, wide: false, h: 340 }),
      fig(198, 'Arriba del riel, cuando está abierto.', 'At the top of the expanded rail.', () => phone(row([back(), grow]) + row([face(2, 40), tx('title-medium', 'Ali Connors')], 12) + lorem(7), { at: 'top', w: 560, shift: 110, side: rail([[tr('Recibidos', 'Inbox'), G.inbox], [tr('Artículos', 'Articles'), G.doc], [tr('Mensajes', 'Messages'), G.chat]], 0, { expanded: true, style: 'inline-size: 230px', top: burger() + fab(tr('Redactar', 'Compose'), G.edit, { text: tr('Redactar', 'Compose'), v: 'tertiary-container', low: true }) }) }), { wide: false, h: 420 }),
    ),
    part(
      'Al desplazar',
      'Scrolling',
      fig(202, 'Se encoge al bajar y se abre al subir. Pruébalo.', 'It shrinks on the way down and opens on the way up. Try it.', () => phone(story(5, { title: true }), { w: 400, scroll: true, float: fab(tr('Publicar', 'Publish'), G.edit, { text: tr('Publicar', 'Publish'), a: 'data-of-scroll="collapse"' }), dock: nav([[tr('Historias', 'Stories'), G.book], [tr('Amigos', 'Friends'), G.group], [tr('Perfil', 'Profile'), G.person]]) }), { h: 360 }),
      fig(203, 'Un FAB también puede extenderse. Pulsa para verlo.', 'A FAB can also extend. Tap to see it.', () => phone(files(6), { at: 'full', w: 340, gap: 0, top: appBar(tr('Mis archivos', 'My files'), { lead: burger() }), pad: '0 16px', float: `<span data-of-grow>${fab(tr('Crear', 'Create'), G.add, { text: tr('Crear', 'Create'), a: 'data-mn-collapsed' })}</span>` }), { h: 380 }),
    ),
  ],
};
