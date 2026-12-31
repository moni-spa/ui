import { barIcons, gallery, inbox, story } from './common.ts';
import { G, appBar, back, box, btn, burger, calendar, check, chip, chips, clockPick, col, cover, dlg, done, duo, face, field, grow, ib, icon, map, mute, nav, panel, phone, pic, radio, row, say, searchField, seg, snack, tablet, tag, tr, tx, uid, veil } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

type PhoneOptions = Parameters<typeof phone>[1];
/** Dialog over a screen: a phone with its veil. `opener` lets the page bring it back. */
const over = (body: string, dialog: string, o: PhoneOptions = {}) => phone(body, { at: 'mid', w: 380, ...o, over: veil(dialog, { panel: 'dialog' }) });
const cancel = () => done(tr('Cancelar', 'Cancel'));
const ok = () => done(tr('Aceptar', 'OK'));
const settings = () =>
  ([[tr('Búsqueda por voz', 'Voice search'), tr('Español (España)', 'English (US)')], [tr('Privacidad', 'Privacy'), tr('Permisos y actividad', 'Permissions and activity')], [tr('Cifrado', 'Encryption'), tr('Activado', 'On')], [tr('Notificaciones', 'Notifications'), tr('Todas', 'All')], [tr('Sonido del teléfono', 'Phone ringtone'), 'Callisto'], [tr('Con la pantalla bloqueada', 'When device is locked'), tr('Mostrar todo', 'Show all notification content')]] as const)
    .map(([a, b]) => col([tx('body-large', a), mute('body-medium', b)], 0, 'padding: 8px 4px'))
    .join('');
const bar = (title: string, end: readonly string[] = barIcons('search', 'more')) => appBar(title, { end });
const ringtone = (on = 1) => {
  const name = uid('tone');
  return dlg({ title: tr('Tono de llamada', 'Phone ringtone'), w: 280, panel: 'dialog', body: box([tr('Ninguno', 'None'), 'Callisto', 'Europa', 'Ganymede', 'Luna', 'Titania'].map((t, i) => radio(t, name, i === on)).join(''), 'display: flex; flex-direction: column; block-size: 190px; overflow-y: auto; margin-inline: -24px; padding-inline: 14px; border-block: 1px solid var(--mn-color-outline-variant)', 'tabindex="0" data-of-choice'), actions: [cancel(), done(tr('Aceptar', 'OK'), on < 0 ? { a: 'disabled data-of-needs' } : {})] });
};
/** Map with a place and its bar, behind a dialog. */
const city = (dialog: string, o: PhoneOptions = {}) =>
  over('', dialog, { at: 'bottom', w: 380, pad: '0', dock: col([row([col([tx('title-medium', 'Dandelion Chocolate'), mute('body-small', tr('Chocolatería · 25 min', 'Chocolate Shop · 25 min'))], 0), grow, btn(tr('Navegar', 'Navigate'), { s: 'xs' })], 8, 'padding: 14px 16px'), nav([[tr('Explorar', 'Explore'), G.explore], [tr('Guardado', 'Saved'), G.bookmark], [tr('Cuenta', 'Account'), G.person]])], 0, 'background: var(--mn-color-surface)'), ...o }).replace('<div class="of-screen" style="padding: 0; gap: 12px">', `<div class="of-screen" style="padding: 0">${map('100%', [[60, 30], [30, 60]])}`);
const album = (dialog: string) => over(row([chip(tr('Años', 'Years')), searchField(tr('Buscar', 'Search'), { end: face(1, 28), style: 'flex: 1; min-inline-size: 0' })], 8) + row([pic('portraitStudio1', { w: 'auto', h: 150, r: 14, style: 'flex: 1' }), pic('forestTrail', { w: 'auto', h: 150, r: 14, style: 'flex: 1.6' })], 6) + row([pic('coastalSunset', { w: 'auto', h: 170, r: 14, style: 'flex: 1.6' }), pic('portraitStudio2', { w: 'auto', h: 170, r: 14, style: 'flex: 1' })], 6), dialog, { w: 400, gap: 6 });
const select = (label: string, value: string, style = '') => field(label, { value, style, end: icon(G.chevronDown, 22), a: 'readonly' });
const eventForm = (o: { head?: string } = {}) =>
  (o.head ?? '') + select(tr('Cuenta', 'Label'), 'lee@example.com') + field(tr('Evento', 'Event name'), { value: tr('Fiesta sorpresa de Carmen', 'Carmen’s birthday surprise party') }) + field(tr('Lugar', 'Place'), { value: '123 El Camino, Cleveland' }) + tx('label-medium', tr('Desde', 'From')) + row([select(tr('Día', 'Date'), tr('17 ago', 'Aug 17'), 'flex: 1'), select(tr('Hora', 'Time'), '17:00', 'flex: 1')], 8);
const eventBar = (title: string, action: string, o = {}) => appBar(title, { lead: ib(tr('Cerrar', 'Close'), G.close, { a: 'data-of-open="dialog"' }), end: [btn(action, { v: 'text', ...o })] });
const event = (title: string, action: string, dialog = '', o: PhoneOptions = {}) => {
  const options: PhoneOptions = { at: 'top', w: 400, gap: 14, top: eventBar(title, action), ...o };
  return dialog ? over(eventForm(), dialog, options) : phone(eventForm(), options);
};
const newEvent = () => tr('Evento nuevo', 'New event');
const location = (title: string, actions: readonly string[], o = {}) => dlg({ title, panel: 'dialog', w: 300, body: say(tr('Las apps podrán saber dónde estás. Se enviarán datos anónimos de tu ubicación aunque no las uses.', 'Let this service help other apps determine your location. This means sharing anonymous location data, even when no apps are running.')), actions, ...o });
const no2 = () => done(tr('No acepto', 'Disagree'));
const yes2 = (o = {}) => done(tr('Acepto', 'Agree'), o);
const albumForm = (o: { bad?: boolean } = {}) => field(tr('Título del álbum', 'Album title'), o.bad ? { error: tr('Hace falta un título', 'A title is required') } : {}) + field(tr('Descripción', 'Description'), o.bad ? { value: '#NewMusicFriday', error: tr('No admite caracteres especiales', 'Special characters aren’t allowed') } : {});
const crew = () => ['Alejandro Ortega', 'Ana Russo', 'Carmen Villanueva', 'Marty Reyes'].map((name, i) => row([face(i < 2 ? ((i + 1) as 1 | 2) : name[0]!, 36), tx('body-large', name), grow, check(name, i < 2, { bare: true })], 14)).join('');
const albumTitle = () => tr('Álbum nuevo', 'Create a new album');

export const dialogs: OfficialGuide = {
  slug: 'dialogs',
  cover: () => cover('containment', over(settings(), ringtone(), { w: 400, gap: 10, just: 'center' })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(629, 'Hay dos: básico y de pantalla completa.', 'There are two: basic and full-screen.', () =>
        duo(
          over('', dlg({ title: tr('Título del diálogo', 'Basic dialog title'), w: 250, panel: 'dialog', body: say(tr('Aparece delante de la app para dar información crítica o pedir una decisión.', 'A dialog is a modal window that appears in front of app content to provide critical information or ask for a decision.')), actions: [cancel(), ok()] }), { at: 'top', w: 320 }),
          phone(select(tr('Etiqueta', 'Label'), tr('Valor', 'Input')) + field(tr('Evento', 'Event name')) + tx('label-medium', tr('Desde', 'From')) + row([select(tr('Día', 'Date'), tr('17 ago', 'Aug 17'), 'flex: 1'), select(tr('Hora', 'Time'), '17:00', 'flex: 1')], 8), { at: 'top', w: 330, gap: 12, top: eventBar(tr('Título', 'Dialog title'), tr('Guardar', 'Save')) }),
          20,
        ), { h: 380 }),
      yes(630, 'Para lo que bloquea la app o pide una decisión.', 'For prompts that block the app or require a decision.', () => album(dlg({ title: tr('¿Borrar las imágenes elegidas?', 'Delete selected images?'), panel: 'dialog', body: say(tr('Se quitarán de tu cuenta y de todos tus dispositivos.', 'Images will be permanently removed from your account and all synced devices.')), actions: [cancel(), done(tr('Eliminar', 'Delete'))] })), { h: 330 }),
      no(631, 'No para lo que puede decir un aviso breve.', 'Not for low-priority information: use a snackbar.', () => album(dlg({ title: tr('Subida terminada', 'Upload completed'), panel: 'dialog', body: say(tr('17 imágenes añadidas al álbum «Aventuras».', '17 images added to your album titled “Wilderness adventures”.')), actions: [ok()] })), { h: 330 }),
    ),
    part(
      'Contenedor y título',
      'Container and headline',
      fig(635, 'El básico va sobre un velo que oscurece la app.', 'Basic dialogs appear over a scrim.', () => tablet(row([tx('title-large', tr('Fotos', 'Photos')), mute('body-medium', tr('12–19 jun', 'June 12–19')), seg(tr('Agrupar', 'Group by'), [tr('Días', 'Days'), tr('Meses', 'Months'), tr('Años', 'Years')], 0, { s: 'xs' }), grow, searchField(tr('Buscar', 'Search'), { end: face(1, 28), style: 'inline-size: 220px' })], 14) + row([pic('portraitStudio2', { w: 'auto', h: 210, r: 16, style: 'flex: 1.6' }), pic('coastalSunset', { w: 'auto', h: 210, r: 16, style: 'flex: 1' })], 8) + row([pic('forestTrail', { w: 'auto', h: 160, r: 16, style: 'flex: 1' }), pic('portraitStudio1', { w: 'auto', h: 160, r: 80, style: 'flex: 1.2' }), pic('alpineCamp', { w: 'auto', h: 160, r: 16, style: 'flex: 1' })], 8), { at: 'full', w: 700, over: veil(dlg({ icon: G.delete, title: tr('¿Eliminar del todo?', 'Permanently delete?'), panel: 'dialog', body: say(tr('También se quitarán de tus otros dispositivos.', 'Deleting the selected messages will also remove them from all synced devices.')), actions: [cancel(), done(tr('Eliminar', 'Delete'), { v: 'tonal' })] }), { panel: 'dialog' }) }), { h: 440 }),
      yes(636, 'Un título que diga qué se pide.', 'A title that poses a specific question.', () => city(location(tr('¿Usar tu ubicación?', 'Use location service?'), [no2(), yes2({ v: 'tonal' })])), { dark: true, h: 340 }),
      no(637, 'No hagas preguntas ambiguas.', 'Don’t pose an ambiguous question.', () => city(location(tr('¿Seguro?', 'Are you sure?'), [no2(), yes2({ v: 'tonal' })])), { dark: true, h: 340 }),
      care(638, 'Un título largo se corta en la barra.', 'Long headlines get truncated in the app bar.', () => phone(eventForm(), { at: 'top', w: 380, gap: 14, top: eventBar(tr('Seguro de responsabilidad civil', 'Liability insurance for adults'), tr('Guardar', 'Save')) }), { h: 330 }),
      yes(639, 'Pon uno corto y deja el largo para el contenido.', 'Shorten it and place the long one in the content.', () => phone(eventForm({ head: tx('title-medium', tr('Seguro de responsabilidad civil para mayores de 25 años', 'Liability insurance for adults over 25 years')) }), { at: 'top', w: 380, gap: 14, top: eventBar(tr('Cita nueva', 'New event'), tr('Guardar', 'Save')) }), { h: 330 }),
    ),
    part(
      'Botones',
      'Buttons',
      yes(640, 'Desactiva «Aceptar» hasta que se elija algo. Prueba.', 'Disable the confirming action until a choice is made. Try it.', () => over(settings(), ringtone(-1), { at: 'top', top: bar(tr('Ajustes', 'Settings')) }), { dark: true, h: 420 }),
      no(641, 'No pongas la acción de cancelar a la derecha.', 'Don’t place the dismissive action to the right.', () => event(newEvent(), tr('Guardar', 'Save'), dlg({ panel: 'dialog', w: 260, body: say(tr('¿Descartar el borrador?', 'Discard draft?')), actions: [done(tr('Descartar', 'Discard')), cancel()] })), { dark: true, h: 420 }),
      yes(642, 'Una sola acción, solo si es un «enterado».', 'A single action only if it’s an acknowledgement.', () => over(row([pic('ceramicMug', { w: 'auto', h: 120, r: 0, style: 'flex: 1' }), pic('vinylTurntable', { w: 'auto', h: 120, r: 0, style: 'flex: 1' })], 4) + row([tx('headline-small', tr('Auriculares', 'Headphones')), grow, tx('title-large', tr('49,50 €', '$49.50'))], 8, 'padding-inline: 14px') + box(chips([chip(tr('Cómodos', 'Comfortable'), { on: false }), chip(tr('De colores', 'Colorful'), { on: false }), chip(tr('Universales', 'Universal'), { on: false })]), 'padding-inline: 14px'), dlg({ title: tr('Agotado', 'Out of stock'), panel: 'dialog', body: say(tr('El artículo de tu cesta ya no está disponible.', 'The item in your cart is no longer available.')), actions: [ok()] }), { w: 400, pad: '0' }), { dark: true, h: 320 }),
      no(643, 'No des opciones que no se entiendan: aquí no hay nada que cancelar.', 'Avoid unclear choices: there’s nothing to cancel here.', () => city(dlg({ title: tr('La ubicación ha mejorado', 'Location service just got better'), panel: 'dialog', body: say(tr('Ahora también puedes leer reseñas de restaurantes y dejar la tuya.', 'You can also read reviews of local restaurants and leave feedback of your own.')), actions: [cancel(), done(tr('Entendido', 'Got it'))] })), { dark: true, h: 320 }),
      yes(644, 'Dos botones de texto, uno al lado del otro.', 'Display two text buttons next to one another.', () => city(location(tr('¿Usar tu ubicación?', 'Use location service?'), [no2(), yes2()])), { dark: true, h: 340 }),
      care(645, 'Apilados caben textos más largos, pero ocupan más. La acción que confirma va arriba.', 'Stacked buttons fit longer text but take more room. The confirming action goes on top.', () => city(dlg({ title: tr('¿Activar el modo rápido?', 'Turn on speed boost?'), panel: 'dialog', w: 300, body: say(tr('Comprime los datos para cargar antes los mapas. Puede bajar la calidad.', 'Speed boost compresses data to load maps faster. Map details may appear lower resolution.')), actions: [done(tr('Activar el modo rápido', 'Turn on speed boost')), done(tr('No, gracias', 'No thanks'))] }).replace('class="mn-dialog-actions"', 'class="mn-dialog-actions" style="flex-direction: column; align-items: flex-end"')), { dark: true, h: 340 }),
      care(646, '«Más información» saca a la gente de aquí y puede dejar la tarea a medias.', 'Learn more navigates away from the dialog, leaving it in an indeterminate state.', () => `<div style="position: absolute; inset: 0">${map('100%')}</div>${veil(dlg({ title: tr('¿Usar tu ubicación?', 'Use location service?'), panel: 'dialog', w: 540, body: say(tr('Las apps podrán saber dónde estás. Se enviarán datos anónimos aunque no las uses.', 'Let this service help other apps determine your location. This means sharing anonymous location data, even when no apps are running.')), actions: [btn(tr('Más información', 'Learn more'), { v: 'text', style: 'margin-inline-end: auto' }), no2(), yes2()] }), { panel: 'dialog' })}`, { wide: true, h: 280 }),
    ),
    part(
      'Básico',
      'Basic dialog',
      fig(647, 'No se cierra hasta que alguien decide.', 'It closes only after a person takes action.', () => event(newEvent(), tr('Guardar', 'Save'), dlg({ panel: 'dialog', w: 280, body: say(tr('¿Descartar el borrador?', 'Discard draft?')), actions: [cancel(), done(tr('Descartar', 'Discard'))] })), { wide: false, dark: true, h: 420 }),
      fig(648, 'Permite confirmar una elección.', 'It lets people confirm a choice.', () => over(settings(), ringtone(), { at: 'top', top: bar(tr('Ajustes', 'Settings')) }), { wide: false, dark: true, h: 420 }),
      fig(649, 'O elegir un día.', 'Or pick a date.', () => over(inbox(4), calendar({ value: '2026-08-17', head: tr('Elige un día', 'Select date'), w: 316, a: 'data-of-panel="dialog"' }), { at: 'top', pad: '4px', top: appBar(tr('Recibidos', 'Inbox'), { lead: burger(), end: barIcons('search') }) }), { wide: false, dark: true, h: 580 }),
      fig(650, 'O una hora.', 'Or a time.', () => over(settings(), clockPick('7:00', { a: 'data-of-panel="dialog"' }), { at: 'top', top: bar(tr('Ajustes', 'Settings'), barIcons('search')) }), { wide: false, dark: true, h: 580 }),
    ),
    part(
      'Pantalla completa',
      'Full-screen dialog',
      fig(652, 'Al cerrar sin guardar sale un diálogo básico. Pulsa la X.', 'A basic dialog appears when it’s closed without saving. Tap the X.', () => over(eventForm(), dlg({ title: tr('¿Descartar los cambios?', 'Discard unsaved changes?'), panel: 'dialog', body: say(tr('Si cierras, se perderán.', 'You have changes that won’t be saved if you close.')), actions: [done(tr('Seguir editando', 'Keep editing')), done(tr('Descartar', 'Discard'))] }), { at: 'top', w: 360, gap: 14, top: eventBar(newEvent(), tr('Guardar', 'Save')) }).replace('class="of-veil" data-of-panel="dialog"', 'class="of-veil" data-of-panel="dialog" hidden'), { dark: true, h: 420 }),
      yes(653, '«Crear» deja claro lo que va a pasar.', 'A Create button is clear about what will happen.', () => event(newEvent(), tr('Crear', 'Create')), { dark: true, h: 320 }),
      no(654, 'No preguntes otra vez al confirmar.', 'Don’t ask again when the confirming action is selected.', () => event(newEvent(), tr('Crear', 'Create'), dlg({ title: tr('¿Seguro que quieres crearlo?', 'Are you sure you want to create this event?'), panel: 'dialog', body: say(tr('Podrás borrarlo más tarde.', 'You can always delete the event later.')), actions: [cancel(), done(tr('Crear', 'Create'))] })), { dark: true, h: 320 }),
      yes(655, 'Confirma antes de descartar cambios.', 'Confirm before discarding unsaved changes.', () => event(newEvent(), tr('Guardar', 'Save'), dlg({ title: tr('¿Descartar los cambios?', 'Discard unsaved changes?'), panel: 'dialog', body: say(tr('Si cierras, se perderán.', 'You have changes that won’t be saved if you close.')), actions: [done(tr('Seguir editando', 'Keep editing')), done(tr('Descartar', 'Discard'))] })), { dark: true, h: 320 }),
      no(656, 'No uses la acción principal para cerrar.', 'Don’t use the confirming action to dismiss it.', () => event(newEvent(), tr('Cerrar', 'Close')), { dark: true, h: 320 }),
      yes(657, 'Los errores de un campo van junto a él.', 'Errors related to fields go inline.', () => phone(albumForm({ bad: true }), { at: 'top', w: 400, gap: 14, top: eventBar(albumTitle(), tr('Guardar', 'Save')) }), { h: 320 }),
      care(658, 'Los demás pueden ir en un diálogo básico.', 'Other errors can go in a basic dialog.', () => over(albumForm() + crew(), dlg({ title: tr('No se guardó', 'Failed to save'), panel: 'dialog', body: say(tr('Falló la conexión. Prueba dentro de un momento.', 'Something went wrong with your connection. Try again shortly.')), actions: [done(tr('Cerrar', 'Close'))] }), { at: 'top', w: 400, gap: 14, top: eventBar(albumTitle(), tr('Guardar', 'Save')) }), { h: 320 }),
      fig(659, 'Pantalla completa en el móvil; diálogo en la tableta.', 'Full-screen on mobile; a dialog on a tablet.', () =>
        duo(
          phone(albumForm() + tx('label-medium', tr('Compartir con', 'Share with')) + crew(), { at: 'top', w: 280, gap: 12, top: eventBar(tr('Álbum', 'Album'), tr('Guardar', 'Save')) }),
          phone(gallery(180), { at: 'top', w: 400, pad: '0', over: veil(dlg({ title: albumTitle(), panel: 'dialog', w: 320, body: col([albumForm(), tx('label-medium', tr('Compartir con', 'Share with')), crew()], 12), actions: [cancel(), done(tr('Guardar', 'Save'))] }), { panel: 'dialog' }) }),
          16,
        ), { h: 660 }),
    ),
    part(
      'Escritorio',
      'Desktop',
      fig(661, 'Atraen la atención hacia la acción que hace falta.', 'They call attention to the required action.', () => phone(row([col([searchField(tr('Buscar', 'Search replies'), { end: face(1, 28) }), inbox(3)], 8, 'flex: 1'), col([tx('title-large', tr('Cena del club', 'Dinner Club')), story(2), row([btn(tr('Responder', 'Reply'), { v: 'tonal' }), btn(tr('A todos', 'Reply all'), { v: 'tonal' })], 8)], 12, 'flex: 1')], 20, 'align-items: flex-start'), { at: 'top', w: 740, status: false, over: veil(dlg({ icon: G.delete, title: tr('¿Eliminar del todo?', 'Permanently delete?'), panel: 'dialog', body: say(tr('También se quitarán de tus otros dispositivos.', 'Deleting the selected messages will also remove them from all synced devices.')), actions: [cancel(), done(tr('Eliminar', 'Delete'), { v: 'tonal' })] }), { panel: 'dialog' }) }), { h: 360 }),
      yes(666, 'Lo que no es crítico va en otro sitio, como un aviso breve.', 'Present non-critical information within the app’s flow.', () => phone(row([tag(tr('8 jun', 'Jun 8'), 'primary'), tx('headline-small', tr('Hoy', 'Today'))], 10, 'padding: 6px 12px') + gallery(110), { w: 340, pad: '0', gap: 6, float: snack(tr('Se sincronizaron tres fotos', 'Three new photos were synced to your device')), place: 'center' }), { dark: true, h: 420 }),
      no(667, 'No interrumpas con un diálogo para eso.', 'Avoid putting non-critical information in a dialog.', () => over(row([tag(tr('8 jun', 'Jun 8'), 'primary'), tx('headline-small', tr('Hoy', 'Today'))], 10, 'padding: 6px 12px') + gallery(110), dlg({ title: tr('Todo sincronizado', 'Sync complete'), panel: 'dialog', w: 270, body: say(tr('Se sincronizaron tres fotos.', 'Three new photos were synced to your device.')), actions: [ok()] }), { at: 'bottom', w: 340, pad: '0', gap: 6 }), { dark: true, h: 420 }),
    ),
  ],
};
