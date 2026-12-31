import { type Mail, inbox, mailNav, story, wall } from './common.ts';
import { G, box, btn, col, cover, dlg, done, drawer, fab, grow, ib, icon, job, more, nav, panel, phone, pic, row, say, snack, toolbar, tr, tx, when } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

const undoIt = () => tr('Deshacer', 'Undo');
const archived = () => tr('Correo archivado', 'Email archived');
const saved = () => tr('Foto guardada en tu álbum', 'Photo has been saved to your album');
const photoArchived = () => tr('Foto archivada', 'Your photo has been archived');
const label = () => tr('Ya tiene la etiqueta «viaje»', 'The item already has the label “travel”');
const party = () => col([row([pic('coastalSunset', { w: 'auto', h: 80, r: 0, style: 'flex: 1' }), pic('forestTrail', { w: 'auto', h: 80, r: 0, style: 'flex: 1' })], 6), row([pic('portraitStudio1', { w: 'auto', h: 210, r: 0, style: 'flex: 1' }), pic('portraitStudio2', { w: 'auto', h: 210, r: 0, style: 'flex: 1' })], 6)], 6);
const album = (float: string, o: Parameters<typeof phone>[1] = {}) => phone(party(), { w: 400, pad: '0', float, place: 'center', ...o });
const mailPhone = (float: string, o: Parameters<typeof phone>[1] = {}) => phone(inbox(3), { w: 380, pad: '4px', float, place: 'center', dock: nav([[tr('Correo', 'Mail'), G.mail], [tr('Menciones', 'Mentions'), G.at], [tr('Vídeo', 'Video'), G.videocam]]), ...o });
const noteBar = () => toolbar([more(), ib(tr('Dibujar', 'Draw'), G.brush), ib(tr('Voz', 'Voice'), G.mic), ib(tr('Imagen', 'Image'), G.image), grow, fab(tr('Crear', 'Create'), G.add, { low: true, v: 'secondary-container' })], tr('Nota', 'Note'), { docked: true, style: 'block-size: 96px; padding: 0 12px 22px' });
const leaf = (o: Parameters<typeof phone>[1] = {}) => phone(pic('botanicalStudio', { h: 230, r: 0 }), { w: 400, pad: '0 14px', dock: noteBar(), bg: 'var(--mn-color-surface-container)', place: 'center', ...o });
const wide = (float: string, place: 'center' | 'start' = 'center') =>
  phone(
    col([row((['coastalSunset', 'forestTrail', 'portraitStudio1', 'portraitStudio2'] as const).map((p) => pic(p, { w: 'auto', h: 130, r: 0, style: 'flex: 1' })), 6), row((['pineLake', 'artisanBread', 'coffeePour', 'mountainDawn'] as const).map((p) => pic(p, { w: 'auto', h: 130, r: 0, style: 'flex: 1' })), 6)], 6),
    { w: 720, pad: '0', float, place },
  );
/** Mail with its drawer: the last button has the focus and a snackbar comes over it. */
const labelled = (style: string) =>
  phone(inbox(5), { w: 640, pad: '0 4px', home: false, over: box(snack(tr('Correo eliminado', 'Your email has been deleted'), { action: undoIt() }), `position: absolute; z-index: 4; inset-block-end: 24px; ${style}`), side: box(drawer([[tr('Recibidos', 'Inbox'), G.inbox, '24'], [tr('Enviados', 'Outbox'), G.send, '100+'], [tr('Favoritos', 'Favorites'), G.favorite], [tr('Papelera', 'Trash'), G.delete]], 0, { w: 270, style: 'box-shadow: none; border-radius: 0' }) + btn(tr('Crear etiqueta', 'New label'), { v: 'outlined', i: G.add, a: 'data-of-focus', style: 'inline-size: 238px; min-block-size: 48px; margin: 4px 16px 24px' }), 'display: flex; flex-direction: column; justify-content: flex-end; block-size: 100%; background: var(--mn-color-surface-container-low)') });
const strip = (button: string) => row([box(row([tx('body-large', tr('Buscar', 'Search')), grow, icon(G.search, 22)], 8), 'flex: 1; padding: 11px 16px; border-radius: 0 24px 24px 0; background: var(--mn-color-surface-container-highest)'), button, ib(tr('Ayuda', 'Help'), G.help), ib(tr('Ajustes', 'Settings'), G.settings), ib(tr('Cuenta', 'Account'), G.person)], 8, 'inline-size: 100%; min-inline-size: 404px; box-sizing: border-box; padding: 10px 14px 10px 0; background: var(--mn-color-surface)');

export const snackbar: OfficialGuide = {
  slug: 'snackbar',
  cover: () => cover('communication', phone(inbox(3), { w: 400, pad: '4px', float: snack(archived(), { action: undoIt(), close: true }), place: 'center', dock: nav(mailNav({ meet: '1' })) })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(1196, 'Avisa de algo que la app ha hecho o va a hacer.', 'It informs of a process the app has performed or will perform.', () => phone(wall([[['mountainDawn', 1], ['portraitStudio1', 1], ['alpineCamp', 1], ['artisanBread', 1]], [['pineLake', 1], ['portraitStudio2', 1], ['coffeePour', 1], ['oceanWaves', 1]], [['ceramicMug', 1], ['desertDunes', 1], ['forestTrail', 1], ['coastalSunset', 1]]], 92), { w: 400, pad: '0', float: snack(tr('No se envió. Reintento en 5 s.', 'Can’t send photo. Retry in 5 seconds.'), { action: tr('Reintentar', 'Retry') }), place: 'center' })),
      fig(1198, 'Sale abajo, por encima de la navegación, y no interrumpe.', 'It appears at the bottom, above the navigation, without interrupting.', () => mailPhone(snack(archived(), { action: undoIt() }))),
      fig(1199, 'Si hay que decidir ya, usa un diálogo.', 'When action is required right away, use a dialog.', () => dlg({ title: tr('Inicia sesión otra vez', 'Sign in again to sync'), w: 320, body: say(tr('Se han restablecido tus datos desde otro dispositivo. Entra de nuevo para seguir sincronizando tus fotos.', 'Your account credentials were reset from another device. Sign into your account again to continue syncing your photos.')), actions: [done(tr('Cancelar', 'Cancel')), done(tr('Entrar', 'Sign in'))], panel: 'signin' }), { dark: true, h: 320 }),
      fig(1200, 'Da el aviso también junto al botón que lo causó. Pulsa «Guardar».', 'Also show the news next to the button that triggered it. Tap Save.', () => col([job(500, strip(when('idle', btn(tr('Guardar', 'Save'), { v: 'outlined', a: 'data-of-run' })) + when('wait ready', btn(tr('Guardado', 'Saved'), { v: 'outlined', i: G.check, a: 'data-of-open="saved"' }))) + when('wait ready', box(snack(tr('Todo guardado', 'All changes saved'), { panel: 'saved', style: 'inline-size: 260px' }), 'align-self: center; margin-block-start: 48px')), true)], 0, 'inline-size: min(100%, 720px); align-self: stretch; padding-block-start: 52px; box-sizing: border-box'), { h: 260 }),
    ),
    part(
      'Texto',
      'Text label',
      yes(1203, 'Una sola línea, si puede ser.', 'Keep it to one line when possible.', () => album(snack(saved()))),
      yes(1204, 'En móviles, dos como mucho.', 'On mobile, up to two lines.', () => album(snack(tr('Ya tiene la etiqueta «viaje».<br>Puedes añadir otra.', 'The item already has the label “travel.”<br>You can add a new label.')))),
      care(1205, 'Evita los iconos. Si hacen falta, prueba con un diálogo.', 'Avoid adding icons. If you need one, consider a dialog.', () => album(snack(row([icon(G.image, 22), saved()], 10)))),
      no(1206, 'Sin estilos ni enlaces en el texto.', 'Avoid stylized text or inline links.', () => album(snack(tr('Foto <strong>eliminada</strong>. Ver la papelera <u style="color: var(--mn-color-inverse-primary)">aquí</u>.', 'Photo has been <strong>deleted</strong>. View trash <u style="color: var(--mn-color-inverse-primary)">here</u>.')))),
    ),
    part(
      'Contenedor',
      'Container',
      no(1208, 'La acción no puede tener el color del texto.', 'The label shouldn’t share the same colour as the action.', () => album(snack(photoArchived(), { action: undoIt(), style: '--mn-color-inverse-primary: var(--mn-color-inverse-on-surface)' }))),
      no(1209, 'Ni ser un botón relleno: llama demasiado la atención.', 'Don’t use a filled button: it draws too much attention.', () => album(snack(photoArchived()).replace('</span></div>', `</span>${done(undoIt(), { v: 'tonal' })}</div>`))),
      yes(1210, 'En pantallas anchas, alárgalo si el texto lo pide.', 'In wide layouts, extend it for longer labels.', () => phone(story(3), { at: 'mid', w: 640, float: snack(tr('Sin conexión. Ves la última versión guardada.', 'Connection timed out. Showing the latest saved version.'), { action: tr('Reintentar', 'Retry') }), place: 'center' }), { wide: true, h: 260 }),
      care(1211, 'Admite un poco de transparencia si se sigue leyendo bien.', 'Slight transparency is fine if the text stays legible.', () => album(snack(label(), { style: 'background: color-mix(in srgb, var(--mn-color-inverse-surface) 80%, transparent)' }))),
      no(1212, 'No cambies su forma.', 'Avoid altering its shape.', () => album(snack(label(), { style: 'border-radius: 32px; padding-inline: 24px' }))),
    ),
    part(
      'Acción',
      'Action',
      fig(1213, 'Se distingue por el color.', 'It stands out through its colour.', () => album(snack(tr('No se envió la foto', 'Couldn’t send photo'), { action: tr('Reintentar', 'Retry') }))),
      yes(1214, 'Si es larga, ponla en otra línea.', 'If it’s long, put it on its own line.', () => album(snack(tr('Ya tiene la etiqueta «viaje». Puedes añadir otra.', 'The item already has the label “travel.” You can add a new label.'), { action: tr('Añadir una etiqueta', 'Add a new label'), style: 'flex-wrap: wrap; justify-content: flex-end; row-gap: 0' }))),
      yes(1215, 'Deja deshacer lo que se ha hecho.', 'Let people undo the change.', () => album(snack(photoArchived(), { action: undoIt() }))),
      care(1216, 'No hace falta un botón de cerrar: se va solo.', 'A dismiss action is unnecessary: it goes away on its own.', () => album(snack(photoArchived(), { action: tr('Cerrar', 'Dismiss') })), { wide: true }),
    ),
    part(
      'Ubicación',
      'Placement',
      yes(1217, 'Por delante del contenido principal.', 'In front of the main content.', () => leaf({ float: box(snack(tr('Foto eliminada', 'Photo deleted'), { action: undoIt() }), 'inline-size: 100%; margin-block-end: 78px') })),
      no(1218, 'No tapes la navegación ni los controles.', 'Don’t place it in front of navigation or controls.', () => leaf({ float: box(snack(tr('Foto eliminada', 'Photo deleted'), { action: undoIt() }), 'inline-size: 100%; margin-block-end: -14px') })),
      yes(1219, 'Ajusta su tamaño para que se vea lo que tiene el foco.', 'Adjust the size to avoid blocking elements in focus.', () => labelled('inset-inline: 62px 90px'), { wide: true, h: 320 }),
      no(1220, 'No lo tapes del todo.', 'Don’t let the snackbar fully cover elements in focus.', () => labelled('inset-inline: 8px 144px'), { wide: true, h: 320 }),
      care(1221, 'Puede ocupar todo el ancho, sin tapar nada importante.', 'It can span the full width, off other important elements.', () => leaf({ home: false, dock: noteBar().replace('block-size: 96px; padding: 0 12px 22px', 'padding: 0 12px') + snack(tr('Foto eliminada', 'Photo deleted'), { action: undoIt(), style: 'border-radius: 0; flex-shrink: 0' }) })),
      fig(1222, 'Encima del FAB.', 'Above the FAB.', () => mailPhone(col([snack(archived(), { action: undoIt() }), row([grow, fab(tr('Redactar', 'Compose'), G.edit, { s: 'm' })])], 12, 'inline-size: 100%')), { wide: false }),
      no(1223, 'Nunca delante de un FAB.', 'Don’t place it in front of a FAB.', () => mailPhone(box(fab(tr('Redactar', 'Compose'), G.edit, { s: 'm' }), 'position: absolute; inset-inline-end: 4px; inset-block-end: 14px; z-index: -1') + snack(archived(), { action: undoIt() }))),
      no(1224, 'Ni detrás.', 'Or behind it.', () => mailPhone(snack(archived(), { action: undoIt() }) + box(fab(tr('Redactar', 'Compose'), G.edit, { s: 'm' }), 'position: absolute; inset-inline-end: 0; inset-block-end: 0'))),
      fig(1227, 'En pantallas medianas o grandes, al inicio…', 'In medium and larger windows, at the leading edge…', () => wide(snack(photoArchived(), { action: undoIt(), style: 'inline-size: 344px' }), 'start'), { h: 280 }),
      fig(1228, '… o en el centro.', '… or centred.', () => wide(snack(photoArchived(), { action: undoIt(), style: 'inline-size: 344px' })), { h: 280 }),
      no(1229, 'No lo pegues a un borde.', 'Don’t place it flush to one edge.', () => wide(box(snack(photoArchived(), { action: undoIt(), style: 'inline-size: 344px; border-radius: 0 4px 4px 0' }), 'margin-inline-start: -16px'), 'start'), { wide: true, h: 280 }),
      no(1230, 'No pongas dos al lado.', 'Don’t place two side by side.', () => wide(row([snack(photoArchived(), { action: undoIt() }), snack(photoArchived(), { action: undoIt(), panel: 'snack2' })], 10, 'inline-size: 100%')), { wide: true, h: 280 }),
    ),
    part(
      'Aparición',
      'Appearing',
      yes(1231, 'Se va solo a los 4 segundos. Borra la foto.', 'It goes away on its own after 4 seconds. Delete the photo.', () => leaf({ float: box(snack(tr('Foto eliminada', 'Photo deleted'), { action: undoIt() }).replace('data-of-panel="snack"', 'data-of-panel="snack" data-of-for="4000" hidden'), 'inline-size: 100%; margin-block-end: 78px'), dock: toolbar([ib(tr('Eliminar', 'Delete'), G.delete, { v: 'tonal', a: 'data-of-open="snack"' }), ib(tr('Dibujar', 'Draw'), G.brush), ib(tr('Voz', 'Voice'), G.mic), grow, fab(tr('Crear', 'Create'), G.add, { low: true, v: 'secondary-container' })], tr('Foto', 'Photo'), { docked: true, style: 'block-size: 96px; padding: 0 12px 22px' }) })),
      no(1234, 'De uno en uno: no los apiles.', 'One at a time: don’t stack them.', () => leaf({ float: col([snack(tr('No se pudo guardar en favoritos', 'Can’t add photo to your favorites'), { action: tr('Reintentar', 'Retry') }), snack(tr('Foto añadida a favoritos', 'Photo added to your favorites'), { action: undoIt(), panel: 'snack2' })], 6, 'inline-size: 100%; margin-block-end: 78px') })),
    ),
  ],
};
