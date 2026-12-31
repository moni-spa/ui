import { gallery, story } from './common.ts';
import { G, box, btn, col, cover, duo, fab, fabMenu, face, grow, ib, lorem, more, mute, phone, pic, row, starBtn, tablet, toolbar, tr, tx } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

type Items = Parameters<typeof fabMenu>[0];
const reply = (): Items => [[tr('Responder', 'Reply'), G.reply], [tr('A todos', 'Reply all'), G.group], [tr('Reenviar', 'Forward'), G.forward]];
const media = (): Items => [[tr('Álbum', 'Album'), G.layers], [tr('Foto', 'Photo'), G.image], [tr('Vídeo', 'Video'), G.videocam]];
const text = (float: string, o: Parameters<typeof phone>[1] = {}) => phone(story(3), { w: 300, float, gap: 10, ...o });
const both = (v?: 'secondary' | 'tertiary') => duo(text(fabMenu(media(), v ? { v, s: 'm' } : { s: 'm' })), text(fabMenu(media(), { open: true, ...(v ? { v } : {}) })));
const photos = (items: Items, o: { h?: number } = {}) => phone(gallery(o.h ?? 130), { at: 'mid', w: 340, pad: '0', float: fabMenu(items, { open: true }) });
const docs = (style: string) =>
  phone(pic('vinylTurntable', { h: 190, r: 0 }) + box('', 'block-size: 70px'), { w: 380, pad: '0', float: fabMenu([[tr('Abrir en Documentos', 'Open in Docs'), G.doc], [tr('Abrir en Hojas', 'Open in Sheets'), G.grid], [tr('Abrir en Diapositivas', 'Open in Slides'), G.image]], { open: true, a: style ? `data-of-shape="${style}"` : '' }) });

export const fabMenuGuide: OfficialGuide = {
  slug: 'fab-menu',
  cover: () => cover('actions', phone(pic('matchaCeremonial', { h: '100%', r: 0 }), { w: 340, pad: '0', float: fabMenu([[tr('Documento', 'Document'), G.doc], [tr('Mensaje', 'Message'), G.chat], [tr('Carpeta', 'Folder'), G.folder]], { open: true }) }).replace('class="of-screen" style="', 'class="of-screen" style="position: absolute; inset: 0; ')),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(215, 'Muestra varias acciones relacionadas de forma muy visible.', 'Shows several related actions in a prominent way.', () => phone(row([pic('concertStage', { w: 'auto', h: 120, r: 14, style: 'flex: 1' }), pic('forestTrail', { w: 'auto', h: 120, r: 14, style: 'flex: 1' })], 8) + tx('title-large', tr('Viajero', 'Traveler')) + pic('oceanWaves', { h: 90, r: 14 }), { w: 340, float: fabMenu([[tr('Nueva lista', 'New playlist'), G.music], [tr('Nueva colección', 'New collection'), G.layers], [tr('Nueva emisora', 'New station'), G.mic]], { open: true, v: 'tertiary' }) }), { h: 320 }),
      fig(216, 'Siempre se abre desde un FAB. Pulsa el de la izquierda.', 'It always opens from a FAB. Tap the one on the left.', () => duo(text(fabMenu(reply(), { path: G.reply })), text(fabMenu(reply(), { open: true }))), { h: 320 }),
      fig(217, 'De derecha a izquierda, el menú y sus iconos se invierten.', 'In right-to-left languages, the menu and its icons are mirrored.', () => {
        const items: Items = [['رد', G.reply], ['الرد على الكل', G.group], ['إعادة توجيه', G.forward]];
        return duo(text(fabMenu(items, { path: G.reply })), text(fabMenu(items, { open: true })));
      }, { rtl: true, h: 320 }),
      yes(218, 'De dos a seis acciones.', 'From two to six items.', () => photos([[tr('Mascotas', 'Pets'), G.pets], [tr('Paisajes', 'Landscapes'), G.image], [tr('Comida', 'Food'), G.restaurant], [tr('Personas', 'People'), G.person], [tr('Naturaleza', 'Nature'), G.leaf]], { h: 160 }), { h: 440 }),
      no(219, 'Con una sola, basta un FAB.', 'With just one, a FAB is enough.', () => photos([[tr('Naturaleza', 'Nature'), G.leaf]], { h: 160 }), { h: 440 }),
      yes(220, 'Un FAB puede ir junto a una barra de herramientas.', 'A FAB can sit next to a toolbar.', () => withBar(fab(tr('Responder', 'Reply'), G.reply, { v: 'tertiary-container' }))),
      no(221, 'El menú FAB, no.', 'A FAB menu shouldn’t.', () => withBar(fabMenu([[tr('A todos', 'Reply all'), G.group], [tr('Responder', 'Reply'), G.reply]], { open: true, v: 'tertiary' }), true)),
    ),
    part(
      'Color',
      'Color sets',
      fig(222, 'FAB primario con menú primario.', 'Primary FAB, primary menu.', () => both(), { h: 350 }),
      fig(223, 'FAB secundario con menú secundario.', 'Secondary FAB, secondary menu.', () => both('secondary'), { h: 350 }),
      fig(224, 'FAB terciario con menú terciario.', 'Tertiary FAB, tertiary menu.', () => both('tertiary'), { h: 350 }),
    ),
    part(
      'Partes',
      'Anatomy',
      care(226, 'Quita el icono solo si hace falta: ayuda a distinguir cada acción.', 'Remove the icon only if necessary: it helps tell items apart.', () => photos([[tr('Comida', 'Food'), ''], [tr('Personas', 'People'), ''], [tr('Naturaleza', 'Nature'), '']]), { h: 320 }),
      no(227, 'No quites el texto.', 'Don’t remove the label.', () => photos([[tr('Comida', 'Food'), G.restaurant], [tr('Gente', 'People'), G.person], [tr('Plantas', 'Plants'), G.leaf]]).replace(/(role="menuitem")(.*?)<span>([^<]*)<\/span><\/button>/g, '$1 aria-label="$3"$2</button>'), { h: 320 }),
      yes(228, 'El mismo espacio entre borde, icono y texto en todos.', 'Keep the same spacing around icon and text.', () => docs(''), { dark: true, h: 320 }),
      no(229, 'No estires los botones para igualarlos.', 'Don’t stretch the containers to match.', () => docs('wide'), { dark: true, h: 320 }),
      no(230, 'No cambies su forma.', 'Don’t change their shape.', () => docs('square'), { dark: true, h: 320 }),
    ),
    part(
      'Comportamiento',
      'Behavior',
      fig(232, 'En escritorio, un FAB mayor y más margen.', 'On desktop, a larger FAB and wider margins.', () => tablet(row([tx('headline-small', tr('Proyecto', 'Project')), grow]) + lorem(3) + box('', 'block-size: 120px'), { at: 'bottom', pad: '24px 32px', float: box(fabMenu([[tr('Tarea', 'Task'), G.check], [tr('Nota', 'Note'), G.sticky], [tr('Archivo', 'File'), G.folder], [tr('Reunión', 'Meeting'), G.calendar]], { open: true, s: 'm' }), 'margin-inline-end: 12px') }), { h: 400 }),
      yes(235, 'Lo que hay debajo se sigue viendo y se puede pulsar.', 'What sits behind stays visible and reachable.', () => phone(row([col([tx('title-large', tr('Cena del club', 'Dinner club')), mute('body-small', tr('3 mensajes', '3 messages'))], 0), grow, more()]) + row([face(1, 36), col([tx('title-small', 'So Duri'), mute('body-small', tr('hace 20 min', '20 min ago'))], 0)], 12) + tx('body-medium', tr('Creo que ya toca probar ese sitio de fideos del centro.', 'I think it’s time for us to finally try that new noodle shop downtown.')) + row([btn(tr('Responder', 'Reply'), { v: 'tonal', style: 'flex: 1' }), btn(tr('A todos', 'Reply all'), { v: 'tonal', style: 'flex: 1' })]) + box('', 'block-size: 52px'), { w: 380, float: fabMenu(reply(), { open: true }) }), { h: 360 }),
      no(236, 'No tapes del todo un control ni su marca de foco.', 'Don’t block an actionable element and its focus indicator completely.', () => phone(row([face(1, 36), col([tx('title-small', 'So Duri'), mute('body-small', tr('hace 20 min', '20 min ago'))], 0), grow, starBtn()], 12) + tx('body-medium', tr('Creo que ya toca probar ese sitio de fideos del centro. ¿Alguien tiene otra idea para la cena?', 'I think it’s time for us to finally try that new noodle shop downtown. Anyone else have other suggestions for dinner club?')) + row([btn(tr('Responder', 'Reply'), { v: 'tonal', style: 'flex: 1' }), btn(tr('A todos', 'Reply all'), { v: 'tonal', style: 'flex: 1' })]) + row([face(2, 36), col([tx('title-small', tr('Yo', 'Me')), mute('body-small', tr('hace 4 min', '4 min ago'))], 0), grow, starBtn(false, { a: 'data-of-ring' })], 12, 'padding-block-end: 8px'), { w: 380, float: fabMenu(reply(), { open: true, a: 'data-of-through' }) }), { h: 360 }),
      fig(237, 'Si no cabe en alto, la lista se desplaza.', 'If the window is too short, the list scrolls.', () => text(fabMenu([[tr('Carpeta', 'Folder'), G.folder], [tr('Subir', 'Upload'), G.arrowUp], [tr('Escanear', 'Scan'), G.camera], [tr('Documentos', 'Documents'), G.doc], [tr('Hojas', 'Spreadsheets'), G.grid], [tr('Diapositivas', 'Slides'), G.image]], { open: true, v: 'tertiary', a: 'data-of-short' }), { w: 412 }), { h: 280 }),
    ),
  ],
};
function withBar(end: string, over = false) {
  return phone(tx('body-large', tr('¿Podrías pasarme los detalles del viaje? Me hace mucha ilusión, pero tengo dudas.', 'Would it be possible for you to send over details for our upcoming trip? Really looking forward to it.')) + tx('body-large', tr('¿Cuántas habitaciones hay? ¿Y la dirección?', 'Do we know how many bedrooms? Address?')) + box('', 'block-size: 56px'), { w: 412, float: row([box(toolbar([ib(tr('Archivar', 'Archive'), G.archive), ib(tr('Eliminar', 'Delete'), G.delete), ib(tr('Correo', 'Mail'), G.mail), ib(tr('Posponer', 'Snooze'), G.alarm), more()], tr('Acciones', 'Actions')), 'flex-shrink: 0'), over ? box(end, 'inline-size: 56px; display: flex; justify-content: flex-end') : end], 8, 'align-items: flex-end'), place: 'center' });
}
