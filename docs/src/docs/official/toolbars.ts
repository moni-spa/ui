import { barIcons, inbox, letter, story } from './common.ts';
import { G, appBar, box, btn, burger, col, cover, duo, fab, face, grow, ib, icon, lorem, menu, more, mute, nav, panel, phone, pic, rail, row, split, starBtn, tablet, tone, toolbar, tr, tx } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

const undo = () => ib(tr('Deshacer', 'Undo'), G.undo);
const redo = () => ib(tr('Rehacer', 'Redo'), G.redo);
const formats = (n = 5, on: readonly number[] = [0]) => ([[tr('Negrita', 'Bold'), G.bold], [tr('Cursiva', 'Italic'), G.italic], [tr('Subrayado', 'Underline'), G.underline], [tr('Color del texto', 'Text colour'), G.textColor], [tr('Relleno', 'Fill'), G.fill], [tr('Alinear', 'Align'), G.alignLeft], [tr('Lista', 'List'), G.bullets]] as const).slice(0, n).map(([label, path], i) => ib(label, path, { on: on.includes(i) }));
const pages = (o: { sq?: boolean; plain?: boolean } = {}) => [ib(tr('Atrás', 'Back'), G.arrowBack), ib(tr('Adelante', 'Forward'), G.arrowForward), ...(o.plain ? [] : [ib(tr('Pestaña nueva', 'New tab'), G.add, { v: 'filled', w: o.sq ? undefined : 'wide', sq: o.sq })]), ib(tr('Pestañas', 'Tabs'), G.tab), more()];
const letterTools = () => [ib(tr('Archivar', 'Archive'), G.archive), ib(tr('Eliminar', 'Delete'), G.delete), ib(tr('Correo', 'Mail'), G.mail), ib(tr('Posponer', 'Snooze'), G.alarm), more()];
const ACTIONS = () => tr('Acciones', 'Actions');
const answer = (v: 'primary' | 'tertiary-container' = 'tertiary-container') => fab(tr('Responder', 'Reply'), G.reply, { v: v === 'primary' ? undefined : v });
const hang = () => fab(tr('Colgar', 'End call'), G.callEnd, { style: tone('error', true) });
const page = (float: string, o: Parameters<typeof phone>[1] = {}) => phone(story(3), { w: 380, float, place: 'center', gap: 14, ...o });
const loose = (...rows: string[]) => col(rows, 18, 'align-items: center; align-self: center');
const pills = (items: readonly (string | readonly [string, string])[], label: string) => toolbar(items.map((item, i) => (typeof item === 'string' ? btn(item, { v: 'text', a: `aria-pressed="${i === 0}"` }) : btn(item[0], { v: 'text', i: item[1], a: `aria-pressed="${i === 0}"` }))), label, { a: 'data-of-one' });
const views = () => pills([[tr('Favoritos', 'Favorites'), G.star], tr('Guardado', 'Saved'), tr('Biblioteca', 'Library')], tr('Vista', 'View'));
const write = (text: string) => `<input class="of-write mn-body-large" value="${text}" aria-label="${tr('Mensaje', 'Message')}">`;
const dish2 = () => row([pic('matchaCeremonial', { w: 'auto', h: 300, r: 0, style: 'flex: 2' }), pic('artisanBread', { w: 'auto', h: 300, r: 0, style: 'flex: 1' })], 6);
const steps = () => toolbar([btn(tr('Anterior', 'Previous'), { v: 'text', i: G.arrowBack, s: 's' }), btn(tr('Siguiente', 'Next'), { end: G.arrowForward, s: 's' })], tr('Pasos', 'Steps'));
const scrolling = (float: string) => phone(story(5, { title: true }), { w: 340, scroll: true, float, place: 'center' });

export const toolbars: OfficialGuide = {
  slug: 'toolbars',
  cover: () => cover('navigation', phone(letter({ photo: 'alpineCamp' }) + box('', 'block-size: 62px'), { w: 400, pad: '14px', float: row([toolbar([ib(tr('Buscar', 'Search'), G.search), ib(tr('Eliminar', 'Delete'), G.delete), ib(tr('Archivar', 'Archive'), G.archive), ib(tr('Reenviar', 'Forward'), G.forward)], ACTIONS(), { v: 'vibrant' }), fab(tr('Crear', 'Create'), G.add, { v: 'tertiary-container' })], 8), place: 'center' })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(1362, 'Sirven para muchas cosas.', 'They suit a wide variety of uses.', () =>
        loose(
          row([toolbar(pages(), tr('Navegador', 'Browser')), pills([[tr('Fotos', 'Photos'), G.image], tr('Recuerdos', 'Memories'), tr('Biblioteca', 'Library')], tr('Fotos', 'Photos'))], 20, 'flex-wrap: wrap; justify-content: center; row-gap: 14px'),
          row([toolbar(formats(), tr('Formato', 'Format'), { v: 'vibrant' }), row([toolbar([ib(tr('Cámara', 'Camera'), G.videocamOff), ib(tr('Micrófono', 'Microphone'), G.mic), ib(tr('Levantar la mano', 'Raise hand'), G.hand, { on: true }), more()], tr('Llamada', 'Call')), hang()], 8)], 20, 'flex-wrap: wrap; justify-content: center; row-gap: 14px'),
          box(toolbar([ib(tr('Archivar', 'Archive'), G.archive, { on: true }), ib(tr('Eliminar', 'Delete'), G.delete), ib(tr('Correo', 'Mail'), G.mail), ib(tr('Posponer', 'Snooze'), G.alarm), starBtn()], ACTIONS(), { docked: true, style: 'inline-size: 360px' }), 'max-inline-size: 100%'),
        ), { bg: 'plain' }),
      fig(1363, 'Reúne acciones de la página que estás viendo.', 'It provides actions related to the current page.', () => page(row([toolbar(letterTools(), ACTIONS(), { v: 'vibrant' }), answer()], 8))),
      fig(1364, 'La acoplada muestra controles generales.', 'Docked toolbar shows global controls.', () => page('', { dock: toolbar(pages({ sq: true }), tr('Navegador', 'Browser'), { docked: true, style: 'justify-content: space-around' }) }), { wide: false }),
      fig(1365, 'La flotante, controles de esta página.', 'Floating toolbar shows controls relevant to the current page.', () => page(row([toolbar(letterTools(), ACTIONS()), answer('primary')], 8)), { wide: false }),
      fig(1366, 'Una acción puede abrir un menú.', 'Toolbar actions can open a menu.', () => page(row([box(menu([tr('Silenciar', 'Mute'), { t: tr('Es spam', 'Report spam') }, tr('Imprimir todo', 'Print all'), tr('Añadir a Tareas', 'Add to Tasks')], { panel: 'more', w: 190, style: 'position: absolute; inset-block-end: 100%; inset-inline-end: 0; margin-block-end: 8px' }) + toolbar([...letterTools().slice(0, 4), more({ a: 'data-of-open="more" aria-expanded="true"' })], ACTIONS(), { v: 'vibrant' }), 'position: relative'), answer()], 8)), { h: 360 }),
      fig(1367, 'El color estándar deja la atención en el contenido.', 'The standard colours keep the focus on the content.', () => loose(row([toolbar([ib(tr('Cámara', 'Camera'), G.videocamOff), ib(tr('Micrófono', 'Microphone'), G.mic), ib(tr('Levantar la mano', 'Raise hand'), G.hand, { on: false }), more()], tr('Llamada', 'Call')), hang()], 8)), { wide: false, bg: 'plain' }),
      fig(1368, 'El vibrante la lleva a los controles.', 'The vibrant ones draw it to the controls.', () => loose(row([toolbar([ib(tr('Compartir', 'Share'), G.share), ib(tr('Comentar', 'Comment'), G.chat), ib(tr('Descargar', 'Download'), G.download), more()], ACTIONS(), { v: 'vibrant' }), fab(tr('Crear', 'Create'), G.add, { v: 'tertiary-container' })], 8)), { wide: false, bg: 'plain' }),
    ),
    part(
      'Con la barra de navegación',
      'With navigation bars',
      fig(1369, 'Barra de navegación en la página principal; de herramientas, en la que abres desde ella.', 'Navigation bar on a primary page, toolbar on the page you open from it.', () =>
        duo(
          phone(inbox(4), { at: 'full', w: 330, pad: '4px', home: false, top: appBar(tr('Recibidos', 'Inbox'), { lead: burger(), end: barIcons('search') }), float: fab(tr('Redactar', 'Compose'), G.edit, { text: tr('Redactar', 'Compose') }), dock: nav([['Mail', G.mail], ['Chat', G.chat], ['Meet', G.videocam]]) }),
          phone(tx('headline-medium', tr('La cabaña del finde', 'Our cabin for the weekend')) + row([face(2, 32), col([tx('title-small', 'Ethan Kelly'), mute('body-small', '20 feb')], 0)], 10) + story(2), { at: 'full', w: 330, home: false, top: appBar('', { end: [starBtn()] }), float: row([toolbar(letterTools().slice(0, 4), ACTIONS(), { v: 'vibrant' }), answer()], 8), place: 'center' }),
          20,
        ), { h: 520 }),
      yes(1370, 'Usa la barra de herramientas para moverte dentro de una página.', 'Use a toolbar for local navigation on a specific page.', () => page(views())),
      no(1371, 'No juntes dos barras para navegar.', 'Don’t show a navigation bar and a toolbar with navigation at the same time.', () => page(views(), { dock: nav([[tr('Tareas', 'Tasks'), G.check], [tr('Avisos', 'Reminders'), G.notifications], [tr('Ajustes', 'Settings'), G.settings]]) })),
    ),
    part(
      'Contenedor',
      'Container',
      yes(1373, 'La acoplada lleva las esquinas rectas.', 'Use straight corners for docked toolbars.', () => page('', { dock: toolbar(pages({ sq: true }), tr('Navegador', 'Browser'), { docked: true, style: 'justify-content: space-around' }) })),
      no(1374, 'No cambies la forma del contenedor.', 'Avoid modifying the container shape.', () => page('', { dock: toolbar(pages({ sq: true }), tr('Navegador', 'Browser'), { docked: true, style: 'justify-content: space-around; border-radius: 40px 40px 0 0' }) })),
      no(1375, 'No la llenes de controles.', 'Don’t overwhelm people with too many controls.', () => page('', { dock: toolbar([...formats(7, []), more()], tr('Formato', 'Format'), { docked: true }) })),
      yes(1376, 'Deja a la vista solo lo esencial.', 'Show only the most essential actions.', () => page(toolbar([...formats(5, []), more()], tr('Formato', 'Format')))),
      no(1377, 'La flotante no debe salirse de la ventana.', 'Floating toolbars shouldn’t exceed the edge of the window.', () => page(toolbar([...formats(7, []), more()], tr('Formato', 'Format'), { style: 'max-inline-size: none' }), { w: 340, place: 'start' })),
    ),
    part(
      'Contenido',
      'Slots',
      fig(1379, 'Los huecos admiten acciones de muchos tipos.', 'Slots can contain many kinds of actions.', () =>
        loose(
          toolbar([ib(tr('Compartir', 'Share'), G.share), ib(tr('Comentar', 'Comment'), G.chat), ib(tr('Descargar', 'Download'), G.download), more()], ACTIONS()),
          toolbar([write(tr('¡Voy para allá!', 'I’ll be there shortly!')), ib(tr('Reaccionar', 'React'), G.mood)], tr('Mensaje', 'Message')),
          toolbar(pages(), tr('Navegador', 'Browser')),
          pills([[tr('Fotos', 'Photos'), G.image], tr('Recuerdos', 'Memories'), tr('Biblioteca', 'Library')], tr('Fotos', 'Photos')),
        ), { bg: 'plain', h: 360 }),
      fig(1380, 'Dos formas de destacar una acción: dentro o al lado.', 'Two ways to emphasize an action: inside or beside it.', () => loose(toolbar(pages(), tr('Navegador', 'Browser')), row([toolbar(pages({ plain: true }), tr('Navegador', 'Browser')), fab(tr('Pestaña nueva', 'New tab'), G.add)], 8)), { bg: 'plain' }),
      no(1381, 'No destaques varias a la vez.', 'Don’t emphasize several at once.', () => page(row([toolbar([ib(tr('Lista', 'List'), G.check), ib(tr('Pincel', 'Brush'), G.brush), ib(tr('Micrófono', 'Microphone'), G.mic), ib(tr('Escribir', 'Write'), G.edit, { v: 'filled', w: 'wide' })], ACTIONS()), fab(tr('Crear', 'Create'), G.add)], 8))),
      no(1382, 'No mezcles demasiados controles distintos.', 'Avoid mixing too many different controls.', () => page(toolbar([ib(tr('Compartir', 'Share'), G.share, { v: 'tonal' }), ...formats(2, []), ib(tr('Color del texto', 'Text colour'), G.textColor, { v: 'filled' }), btn(tr('Formato', 'Format'), { i: G.edit })], tr('Formato', 'Format')))),
      no(1383, 'No pongas botones cuadrados en una flotante.', 'Don’t use square filled buttons in floating toolbars.', () => page(toolbar([ib(tr('Compartir', 'Share'), G.share, { v: 'tonal', sq: true }), ...formats(2, []), ib(tr('Color del texto', 'Text colour'), G.textColor, { v: 'filled', sq: true })], tr('Formato', 'Format')))),
      fig(1384, 'La flotante puede ir con un FAB.', 'Floating toolbars can be paired with FABs.', () =>
        loose(
          row([toolbar([ib(tr('Lista', 'List'), G.check), ib(tr('Pincel', 'Brush'), G.brush), ib(tr('Voz', 'Voice'), G.mic), ib(tr('Imagen', 'Image'), G.image)], tr('Nota', 'Note')), fab(tr('Crear', 'Create'), G.add)], 8),
          row([toolbar([ib(tr('Cámara', 'Camera'), G.videocamOff), ib(tr('Micrófono', 'Microphone'), G.mic), ib(tr('Levantar la mano', 'Raise hand'), G.hand, { on: true }), more()], tr('Llamada', 'Call')), hang()], 8),
          row([toolbar([write(tr('¡Hasta luego!', 'See you soon!')), ib(tr('Reaccionar', 'React'), G.mood)], tr('Mensaje', 'Message')), fab(tr('Enviar', 'Send'), G.send, { v: 'tertiary-container' })], 8),
        ), { bg: 'plain' }),
    ),
    part(
      'Posición',
      'Position',
      fig(1385, 'La acoplada va siempre abajo.', 'Docked toolbars are always at the bottom.', () => page('', { w: 412, dock: toolbar(pages({ sq: true }), tr('Navegador', 'Browser'), { docked: true, style: 'justify-content: space-around' }) }), { wide: false }),
      fig(1386, 'La flotante, a 16dp del borde o más.', 'Floating ones, at least 16dp from the edge.', () => page(toolbar(formats(), tr('Formato', 'Format')), { w: 412 }), { wide: false }),
      fig(1387, 'La vertical deja un margen de 24dp.', 'Vertical ones keep a 24dp margin.', () => page(box(toolbar(formats(), tr('Formato', 'Format'), { vertical: true }), 'margin-inline-end: 8px'), { at: 'mid', w: 412, place: 'side', pad: '16px 92px 16px 16px' }), { wide: false, h: 320 }),
      no(1388, 'Los botones anchos ensanchan la barra vertical y tapan más.', 'Wide buttons widen vertical toolbars and hide more.', () => phone(pic('matchaCeremonial', { h: 160, r: 0 }) + pic('artisanBread', { h: 160, r: 0 }), { at: 'mid', w: 412, pad: '0', gap: 4, float: toolbar([ib(tr('Deshacer', 'Undo'), G.undo, { v: 'filled', w: 'wide' }), ib(tr('Rehacer', 'Redo'), G.redo, { v: 'filled', w: 'wide' }), ib(tr('Añadir', 'Add'), G.add), ib(tr('Texto', 'Text'), G.textColor), more()], ACTIONS(), { v: 'vibrant', vertical: true }), place: 'side' }), { h: 320 }),
      fig(1389, 'Con un riel, la flotante va en vertical y en el lado contrario.', 'Next to a nav rail, it goes vertical on the opposite edge.', () =>
        tablet(
          `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 14px 16px; padding-inline-end: 80px">${([['PIC00123.gif', 'mountainDawn'], ['alligator_and_bird.jpg', 'pineLake'], ['IMG_20240715_001.jpg', 'coastalSunset'], ['mountains_and_moon.png', 'alpineCamp'], ['birds_at_sunset.jpeg', 'desertDunes'], ['DSCN3048.png', 'oceanWaves']] as const).map(([name, photo]) => col([pic(photo, { h: 118, r: 12 }), tx('body-small', name)], 4)).join('')}</div>`,
          { at: 'full', w: 720, pad: '20px', float: toolbar([ib(tr('Compartir', 'Share'), G.share), ib(tr('Descargar', 'Download'), G.download), ib(tr('Mover', 'Move'), G.folder), ib(tr('Comentar', 'Comment'), G.chat), more()], ACTIONS(), { v: 'vibrant', vertical: true }), place: 'side', side: rail([[tr('Archivos', 'All files'), G.folder], [tr('Recientes', 'Recent'), G.history], [tr('Imágenes', 'Images'), G.image, '3']], 0, { top: burger() + fab(tr('Crear', 'Create'), G.edit, { low: true }) }) },
        ), { h: 480 }),
    ),
    part(
      'Acoplada',
      'Docked',
      fig(1390, 'En pantallas pequeñas, reparte los controles por igual.', 'In compact windows, space the items evenly.', () => page('', { w: 412, dock: toolbar(pages({ sq: true }), tr('Navegador', 'Browser'), { docked: true, style: 'justify-content: space-around' }) })),
      fig(1391, 'En las medianas o mayores, júntalos en el centro.', 'In medium windows and larger, centre them.', () => phone(row([col([story(2)], 0, 'flex: 1'), pic('matchaCeremonial', { w: 'auto', h: 190, r: 8, style: 'flex: 1' })], 20, 'align-items: flex-start'), { w: 720, dock: toolbar(pages({ sq: true }), tr('Navegador', 'Browser'), { docked: true, style: 'justify-content: center; gap: 24px' }) }), { h: 260 }),
      fig(1393, 'En la web puede ser redonda e ir en otra parte de la página.', 'On web it can be rounded and sit in other parts of the page.', () =>
        phone(tx('body-large', tr('El plan de lanzamiento marca los objetivos, el público y las tareas de cada equipo.', 'Our initial strategy launch aims to establish a clear and actionable plan for achieving our key objectives.'), 'padding-inline: 60px') + box(lorem(4), 'padding-inline: 60px'), { at: 'top', w: 760, status: false, top: col([row([ib(tr('Atrás', 'Back'), G.arrowBack), ib(tr('Adelante', 'Forward'), G.arrowForward), ib(tr('Recargar', 'Reload'), G.refresh), box(row([icon(G.lock, 16), tx('body-medium', 'www.url.com')], 8), 'flex: 1; padding: 9px 16px; border-radius: 20px; background: var(--mn-color-surface-container-high)'), more()], 4), row([burger(), tx('title-large', tr('Plan de lanzamiento', 'Initial strategy launch')), grow, split(tr('Compartir', 'Share'), G.share, [tr('Copiar enlace', 'Copy link'), tr('Enviar por correo', 'Email')], { v: 'tonal' }), face(1, 36)], 10), toolbar([undo(), redo(), ...formats(7, []), more()], tr('Formato', 'Format'), { style: 'max-inline-size: 100%; inline-size: 100%; justify-content: space-between; box-shadow: none' })], 6, 'padding: 10px 14px 0') }), { h: 300 }),
    ),
    part(
      'Flotante',
      'Floating',
      no(1394, 'No añadas más espacio del que piden los controles.', 'Don’t add space beyond its necessary items.', () => page(toolbar(formats(), tr('Formato', 'Format'), { style: 'inline-size: 340px; max-inline-size: none; justify-content: center' }))),
      care(1396, 'En vertical y en un móvil puede tapar algo importante.', 'Vertical ones can cover important content on phones.', () => phone(pic('forestTrail', { h: 150, r: 75 }) + tx('headline-small', tr('Las setas que comen residuos', 'Nuclear-waste eating mushrooms that will clean up the world')) + mute('body-small', tr('Tecnología · hace 1 h', 'Technology · 1 hour ago')), { at: 'mid', w: 400, float: toolbar([starBtn(true), ib(tr('Buscar', 'Search'), G.search), ib(tr('Descargar', 'Download'), G.download), ib(tr('Compartir', 'Share'), G.share), more()], ACTIONS(), { vertical: true }), place: 'side', a: 'dir="rtl"' }).replace('class="of-screen"', 'dir="ltr" class="of-screen"'), { h: 320 }),
      fig(1397, 'Varias barras con estilos distintos separan tipos de acciones.', 'Several toolbars with different styles tell kinds of actions apart.', () => phone('', { w: 720, bg: 'var(--mn-color-surface-container-lowest)', float: row([toolbar([undo(), redo()], tr('Historial', 'History')), grow, toolbar(drawing(5), tr('Dibujo', 'Drawing'), { v: 'vibrant' })], 8, 'inline-size: 100%'), place: 'center' }), { h: 220 }),
      no(1398, 'En ventanas pequeñas, usa una sola.', 'Avoid several toolbars in smaller windows.', () => phone('', { w: 380, bg: 'var(--mn-color-surface-container-lowest)', float: row([toolbar([undo(), redo()], tr('Historial', 'History')), grow, toolbar(drawing(3), tr('Dibujo', 'Drawing'), { v: 'vibrant' })], 6, 'inline-size: 100%'), place: 'center' })),
      fig(1400, 'De izquierda a derecha, «Siguiente» va al final.', 'In left-to-right languages, Next sits at the end.', () => phone(dish2(), { w: 400, pad: '0', float: steps(), place: 'center' }), { wide: false }),
      fig(1401, 'De derecha a izquierda, también: ahora queda a la izquierda.', 'In right-to-left languages too: now on the left.', () => phone(dish2(), { w: 400, pad: '0', float: steps(), place: 'center' }), { wide: false, rtl: true }),
    ),
    part(
      'Al desplazar',
      'Scrolling',
      fig(1403, 'Puede salir de la pantalla al bajar. Pruébalo.', 'It can leave the screen on the way down. Try it.', () => scrolling(box(toolbar(formats(), tr('Formato', 'Format')), '', 'data-of-scroll="hide" class="of-slide"')), { wide: false, h: 320 }),
      fig(1404, 'O quedarse en una sola acción.', 'Or collapse into a single action.', () => scrolling(box(toolbar(pages(), tr('Navegador', 'Browser')), '', 'data-of-scroll="hide" class="of-fold"')), { wide: false, h: 320 }),
    ),
  ],
};
function drawing(n: number) {
  return [...([[tr('Lápiz', 'Pencil'), G.edit], [tr('Pincel', 'Brush'), G.brush], [tr('Goma', 'Eraser'), G.eraser], [tr('Seleccionar', 'Select'), G.cursor], [tr('Insertar', 'Insert'), G.add]] as const).slice(0, n).map(([label, path], i) => ib(label, path, { on: i === 0 })), more()];
}
