import { gallery, inbox, mailNav, story } from './common.ts';
import { G, box, col, cover, fab, fabMenu, grow, icon, li, list, map, mute, nav, phone, pic, row, seg, stack, starBtn, tip, tr, tx } from './kit.ts';
import { fig, yes, no, part, type OfficialGuide } from './types.ts';

const compose = (o: Parameters<typeof fab>[2] = {}) => fab(tr('Redactar', 'Compose'), G.edit, o);
const mail = (float: string, o: Parameters<typeof phone>[1] = {}) => phone(inbox(3), { w: 380, pad: '4px', float, dock: nav(mailNav()), ...o });
const open = (float: string) => phone(row([col([tx('title-medium', 'Grace, Christian'), mute('body-small', '10:30')], 0), grow, starBtn(false)]) + tx('title-medium', tr('Dirección', 'Leadership')) + tx('body-large', tr('¿Puedes revisar estas diapositivas y decirme qué te parecen?', 'Could you look over these slides and let me know what you think?'), 'padding-inline-end: 100px') + box('', 'block-size: 40px'), { w: 400, float, dock: nav([['Chat', G.chat], [tr('Espacios', 'Spaces'), G.group], ['Meet', G.videocam]], -1) });
const wire = (inner: string, fabHtml = '', railed = false) =>
  `<div style="align-self: center; box-sizing: border-box; display: flex; inline-size: min(100% - 40px, 560px); block-size: calc(100% - 44px); border: 1px solid var(--mn-color-outline); border-radius: 14px; background: var(--mn-color-surface); overflow: hidden">${railed ? `<div class="of-col" style="align-items: center; gap: 14px; padding: 14px 8px; inline-size: 56px; box-sizing: border-box">${icon(G.menu, 18)}${fabHtml}${[G.star, G.search, G.folder, G.settings].map((p) => `<span style="color: var(--mn-color-on-surface-variant)">${icon(p, 18)}</span>`).join('')}</div>` : ''}<div class="of-col" style="flex: 1; gap: 12px; padding: ${railed ? '12px 12px 0 0' : '12px 14px 0'}">${railed ? '' : row([icon(G.menu, 16)])}${inner}</div></div>`;
const slab = (h: number | string, style = '') => box('', `block-size: ${typeof h === 'number' ? `${h}px` : h}; border-radius: 14px; background: var(--mn-color-surface-container-highest); ${style}`);
const cells = (inner = '') => `<div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px">${Array.from({ length: 8 }, () => `<div style="position: relative; block-size: 76px; border-radius: 14px; background: var(--mn-color-surface-container-highest)">${inner}</div>`).join('')}</div>`;
const mini = (style = '') => fab(tr('Crear', 'Create'), G.add, { style: `zoom: 0.62; ${style}` });
const grid6 = (paths: readonly (readonly [string, string])[], v?: 'secondary-container', zoom = 1) => `<div style="display: grid; grid-template-columns: repeat(6, auto); gap: 18px 22px; zoom: calc(${zoom} * var(--of-fit, 1))">${paths.map(([label, path]) => fab(label, path, v ? { v } : {})).join('')}</div>`;

export const fabs: OfficialGuide = {
  slug: 'fabs',
  cover: () => cover('actions', phone(inbox(4), { w: 340, pad: '4px', float: compose({ s: 'm' }), dock: nav([[tr('Recibidos', 'Inbox'), G.mail], ['Chat', G.chat], [tr('Vídeo', 'Video'), G.videocam]]) })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(250, 'Hay varios tamaños, que crecen con la pantalla.', 'Several sizes that scale with the window.', () => stack((['l', 'm', undefined] as const).map((s) => mail(compose({ v: 'tertiary-container', ...(s ? { s } : {}) }), { w: 330, dock: nav([[tr('Correo', 'Mail'), G.mail], ['Chat', G.chat], ['Meet', G.videocam]]) })))),
      fig(251, 'Sigue los colores dinámicos del tema.', 'It follows the dynamic colours of the theme.', () => mail(compose({ s: 'm' }), { w: 400 })),
      fig(253, 'El mediano sirve en casi todas las pantallas.', 'Medium works in most windows.', () => open(compose({ s: 'm' })), { wide: false }),
      fig(254, 'El grande, cuando la acción debe destacar.', 'Large, when the action needs to be prominent.', () => open(compose({ s: 'l' })), { wide: false }),
      yes(255, 'No todas las pantallas lo necesitan: aquí mandan las fotos.', 'Not every screen needs one: here the photos lead.', () => phone(row([tx('title-large', tr('Fotos', 'Photos')), grow, tx('headline-medium', '19')]) + gallery(108), { at: 'full', w: 270, pad: '4px 10px' }), { dark: true, h: 420 }),
      no(256, 'No muestres varios a la vez.', 'Don’t display several at once.', () => phone(pic('botanicalStudio', { h: 130, r: 18 }) + row([fab(tr('Llamar', 'Call'), G.call), fab(tr('Mensaje', 'Message'), G.chat), fab(tr('Correo', 'Mail'), G.mail)], 10, 'justify-content: center; margin-block-start: -36px') + col([tx('title-large', 'Lily MacDonald'), mute('body-small', 'they/them')], 0, 'align-items: center') + list([[tr('Móvil', 'Mobile'), '555-012-3456'], [tr('Casa', 'Home'), '555-012-9876']].map(([a, b]) => li(b!, { over: a, still: true })), { seg: true }), { at: 'full', w: 270, pad: '4px 12px' }), { dark: true, h: 420 }),
      fig(257, 'Si hace falta texto, usa el FAB extendido.', 'When text is needed, use the extended FAB.', () => phone(gallery(130), { w: 400, pad: '0', float: fab(tr('Compartir', 'Share'), G.share, { text: tr('Compartir', 'Share') }) }), { wide: false, h: 320 }),
      fig(258, 'Si hay varias acciones, usa el menú FAB.', 'When there are several actions, use the FAB menu.', () => phone(gallery(130), { w: 400, pad: '0', float: fabMenu([[tr('Correo', 'Email'), G.mail], [tr('Mensaje', 'Message'), G.chat], [tr('Carpeta compartida', 'Shared folder'), G.folder]], { open: true }) }), { wide: false, h: 320 }),
    ),
    part(
      'Acciones e iconos',
      'Actions and icons',
      yes(259, 'Para acciones principales y positivas.', 'For primary, positive actions.', () => grid6([[tr('Añadir', 'Add'), G.add], [tr('Editar', 'Edit'), G.edit], [tr('Destacar', 'Star'), G.star], [tr('Favorito', 'Favorite'), G.favorite], [tr('Responder', 'Reply'), G.reply], [tr('Invitar', 'Invite'), G.group], [tr('Ubicación', 'Location'), G.place], [tr('Cómo llegar', 'Directions'), G.directions], [tr('Explorar', 'Explore'), G.explore], [tr('Llamar', 'Call'), G.call], [tr('Hablar', 'Speak'), G.mic], [tr('Reproducir', 'Play'), G.play]], undefined, 0.78), { bg: 'plain' }),
      no(260, 'No para acciones menores, confusas o que borran.', 'Not for minor, unclear or destructive actions.', () => grid6([[tr('Archivar', 'Archive'), G.archive], [tr('Eliminar', 'Delete'), G.delete], [tr('Carpeta', 'Folder'), G.folder], [tr('Error', 'Error'), G.report], [tr('Copiar', 'Copy'), G.copy], [tr('Avisos', 'Alerts'), G.notifications], [tr('Cortar', 'Cut'), G.cut], [tr('Texto', 'Text'), G.textColor], [tr('Sonido', 'Sound'), G.volumeUp], [tr('Medir', 'Trends'), G.trending], [tr('Recortar', 'Crop'), G.crop], [tr('Ajustes', 'Settings'), G.settings], [tr('Volver', 'Back'), G.arrowBack], [tr('Menú', 'Menu'), G.menu], [tr('Más', 'More'), G.moreVert], [tr('Abrir', 'Expand'), G.chevronDown], ['Chat', G.chat], [tr('Cerrar', 'Close'), G.close]], 'secondary-container', 0.78), { bg: 'plain' }),
      yes(263, 'Iconos claros: mensaje, añadir, editar.', 'Clear icons: message, add, edit.', () => `<div style="display: grid; grid-template-columns: auto auto; gap: 24px 34px">${[[tr('Mensaje', 'Message'), G.chat], [tr('Añadir', 'Add'), G.add], [tr('Editar', 'Edit'), G.edit], [tr('Color', 'Color'), G.palette]].map(([l, p], i) => `<span style="position: relative">${fab(l!, p!, { s: 'm' })}${i ? '' : `<span style="position: absolute; inset-block-start: calc(100% - 2px); inset-inline: -20px; display: grid; justify-items: center">${tip(l!)}</span>`}</span>`).join('')}</div>`, { bg: 'plain' }),
      no(264, 'Nada de dibujos que se puedan leer de varias formas.', 'No icons that can be read in several ways.', () => `<div style="display: grid; grid-template-columns: auto auto; gap: 24px 34px">${[['1', G.repeat], ['2', G.leaf], ['3', G.shapes ?? G.grid], ['4', G.autoMode]].map(([l, p]) => fab(`${tr('Icono', 'Icon')} ${l}`, p!, { s: 'm' })).join('')}</div>`, { bg: 'plain' }),
    ),
    part(
      'Pantallas grandes',
      'Adaptive design',
      fig(265, 'En pantallas grandes, arriba a la izquierda.', 'On large screens, place it at the top left.', () => wire(slab(130) + cells(), mini(), true), { h: 300 }),
      yes(266, 'Puede ir dentro del riel de navegación.', 'It can live inside a navigation rail.', () => wire(slab(100) + row([box('', 'inline-size: 40px; block-size: 40px; border-radius: 50%; background: var(--mn-color-surface-container-highest)'), box('', 'inline-size: 86px; block-size: 86px; border-radius: 50%; background: var(--mn-color-surface-container-highest)'), box('', 'inline-size: 40px; block-size: 86px; border-radius: 20px; background: var(--mn-color-surface-container-highest)')], 20, 'justify-content: center; padding-block: 8px'), mini(), true)),
      no(267, 'Las tarjetas no llevan su propio FAB.', 'Cards shouldn’t have their own FAB.', () => wire(slab(70) + cells(mini('position: absolute; inset-inline-end: 4px; inset-block-end: 4px'))), { h: 300 }),
    ),
    part(
      'Comportamiento',
      'Behavior',
      fig(270, 'Se queda fijo mientras el contenido se mueve. Desliza el texto.', 'It stays put while the content moves. Scroll the text.', () => phone(pic('artisanBread', { h: 120, r: 16 }) + story(5, { title: true }), { w: 400, scroll: true, float: fab(tr('Guardar', 'Save'), G.bookmark), dock: nav([[tr('Historias', 'Stories'), G.book], [tr('Amigos', 'Friends'), G.group], [tr('Perfil', 'Profile'), G.person]]) }), { h: 340 }),
      fig(271, 'Al cambiar de página, desaparece y vuelve con la acción nueva. Cambia de sección.', 'When switching pages, it leaves and returns with the new action. Switch sections.', () => phone(inbox(3), { w: 400, pad: '4px', float: `<span class="of-swap" data-of-swap>${compose()}${fab(tr('Nuevo chat', 'New chat'), G.chat)}${fab(tr('Nueva llamada', 'New call'), G.videocam)}</span>`, dock: nav([[tr('Correo', 'Mail'), G.mail], ['Chat', G.chat], ['Meet', G.videocam]]) }), { h: 320 }),
      fig(276, 'En pantallas estrechas, abajo y al final, cerca del pulgar.', 'In compact windows, at the bottom trailing edge, near the thumb.', () => phone('', { w: 400, pad: '0', home: false, float: fab(tr('Cómo llegar', 'Directions'), G.directions, { s: 'l', v: 'tertiary-container' }) }).replace('<div class="of-screen"', `<div style="position: absolute; inset: 0">${map('100%')}</div><div class="of-screen"`), { h: 300 }),
    ),
  ],
};
