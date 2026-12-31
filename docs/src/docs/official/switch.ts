import { G, appBar, box, btn, check, col, cover, dlg, done, field, free, grow, icon, mute, panel, phone, radio, row, say, seg, sw, tr, tx, uid, veil } from './kit.ts';
import { fig, yes, no, part, type OfficialGuide } from './types.ts';

type PhoneOptions = Parameters<typeof phone>[1];
const TONE = 'background: var(--mn-color-surface-container)';
/** Setting with its switch at the end. */
const setting = (label: string, on: boolean, o: { sub?: string; lead?: string; icons?: 'both' | 'selected'; a?: string; mark?: string } = {}) =>
  row([o.lead ? icon(o.lead, 24) : '', col([tx('body-large', label), o.sub ? mute('body-medium', o.sub) : ''], 0, 'flex: 1'), `<span class="of-write-on"${o.mark ? ' data-of-words' : ''}>${sw(label, on, { bare: true, icons: o.icons, a: o.a })}</span>`], 16, 'min-block-size: 56px');
const page = (title: string, body: string, o: PhoneOptions & { plain?: boolean } = {}) => phone(body, { at: 'top', w: 400, gap: 4, ...o, top: appBar(title, { style: o.plain ? '' : TONE }) });
const stay = () => [tr('Gimnasio', 'Fitness center'), tr('Reembolsable', 'Refundable'), tr('Para familias', 'Family friendly'), tr('Admite mascotas', 'Pet friendly'), tr('Buenas vistas', 'Nice view')];
const update = () => tr('Actualizar', 'Update');
const bottom = (body: string) => phone(body, { w: 380, gap: 2, pad: '16px 22px' });
const privacy = (mark = '') =>
  page(tr('Privacidad', 'Privacy'), [[tr('Permisos', 'Permission manager'), tr('La app accede a tus datos', 'App has access to your data'), true], [tr('Cámara', 'Camera access'), tr('La app accede a tu cámara', 'App has access to your camera'), true], [tr('Mostrar la contraseña', 'Show password'), '', false]].map(([a, b, on]) => setting(a as string, on as boolean, { sub: b as string, icons: mark ? undefined : 'selected', mark })).join(''), { at: 'mid', gap: 8 });
const pair = (a: string, b: string) => free([a, b], 36, 'zoom: calc(1.35 * var(--of-fit, 1))');

export const switchGuide: OfficialGuide = {
  slug: 'switch',
  cover: () => cover('selection', phone(tx('title-small', 'General') + setting('Wi-Fi', true, { icons: 'selected' }) + setting('Bluetooth', false, { icons: 'selected' }) + setting(tr('No molestar', 'Do not disturb'), false, { icons: 'selected' }) + setting(tr('Modo avión', 'Airplane mode'), false, { icons: 'selected' }), { at: 'top', w: 420, gap: 8, pad: '12px 22px', top: appBar(tr('Ajustes', 'Settings')) })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(1247, 'Encienden y apagan algo al momento. Prueba.', 'Use a switch to turn an option on and off. Try it.', () => page(tr('Ajustes', 'Settings'), tx('title-small', tr('Pantalla', 'Display options'), 'color: var(--mn-color-primary)') + setting(tr('Modo oscuro', 'Dark Mode'), false, { a: 'data-of-dark' })), { h: 280, wide: false }),
      fig(1248, 'Se ven mucho en los ajustes del móvil.', 'Commonly used on mobile to turn settings on or off.', () => page(tr('Reproducción', 'Playback'), tx('title-small', tr('Avisos', 'Notification settings'), 'color: var(--mn-color-primary)') + setting(tr('Sonar sobre los avisos', 'Play over notifications'), true, { sub: tr('Sigue sonando aunque otras apps, como los mapas, hagan ruido', 'Keep playing even when other apps, like notifications or navigation, play sounds'), icons: 'selected' }), { plain: true }), { h: 280, wide: false }),
      yes(1249, 'Entre dos vistas, un grupo de botones.', 'Use a connected button group to choose between opposing options.', () => box(seg(tr('Vista', 'View'), [[tr('Lista', 'List View'), G.list], [tr('Mapa', 'Map View'), G.map]], 0, { s: 'm' }), ''), { bg: 'plain', h: 280 }),
      no(1250, 'Un interruptor no elige entre dos cosas opuestas.', 'Avoid using switches to toggle between opposing options.', () => row([tx('title-medium', tr('Lista', 'List view'), 'color: var(--mn-color-primary)'), sw(tr('Vista', 'View'), true, { bare: true, icons: 'selected' }), tx('title-medium', tr('Mapa', 'Map view'), 'color: var(--mn-color-primary)')], 20), { bg: 'plain', h: 280 }),
    ),
    part(
      'Otros controles',
      'Alternate selection controls',
      yes(1253, 'Para elegir varias cosas, casillas.', 'Use checkboxes to select one or more options from a list.', () => bottom(stay().map((s, i) => check(s, i > 0 && i < 4)).join('') + row([grow, btn(update(), { s: 'm' })])), { h: 400 }),
      no(1254, 'No sustituye a un botón.', 'A switch can’t replace a button.', () => bottom(stay().map((s, i) => check(s, i > 0 && i < 4)).join('') + row([grow, tx('body-large', update()), sw(update(), true, { bare: true })], 12)), { h: 400 }),
      yes(1255, 'Para elegir solo una, botones de opción.', 'Use radio buttons when only one item can be selected.', () => {
        const name = uid('radio');
        return phone(tx('headline-medium', tr('Entrar', 'Login')) + field(tr('Correo', 'Email')) + field(tr('Contraseña', 'Password'), { type: 'password' }), { at: 'mid', w: 380, gap: 28, pad: '28px', over: veil(dlg({ icon: G.globe, title: tr('Elige tu idioma', 'Choose your language'), panel: 'dialog', w: 300, body: say(tr('Lo puedes cambiar luego.', 'You can always change this later.')) + [tr('Inglés', 'English'), tr('Chino (mandarín)', 'Chinese (Mandarin)'), tr('Español', 'Spanish')].map((l, i) => radio(l, name, i === 0)).join(''), actions: [done(tr('Cancelar', 'Cancel')), done(tr('Continuar', 'Continue'))] }), { panel: 'dialog' }) });
      }, { h: 400 }),
      no(1256, 'Si hay que guardar, no uses interruptores: su efecto es inmediato.', 'Switches should be immediate: avoid them for options that require people to save.', () => bottom(stay().map((s, i) => setting(s, i === 1 || i === 3)).join('') + row([grow, btn(update(), { s: 'm' })])), { h: 400 }),
    ),
    part(
      'Icono y texto',
      'Icon and label',
      fig(1258, 'El icono siempre dice si está encendido.', 'The icon should always communicate the switch’s selection.', () => pair(sw('A', false, { bare: true, icons: 'both' }), sw('B', true, { bare: true, icons: 'both' })), { bg: 'dots', h: 220 }),
      yes(1259, 'Una equis y una marca se entienden bien.', 'Use icons that clearly communicate on or off, such as an X and a checkmark.', () => pair(sw(tr('Apagado', 'Off'), false, { bare: true, icons: 'both' }), sw(tr('Encendido', 'On'), true, { bare: true, icons: 'both' })), { bg: 'dots', h: 260 }),
      no(1260, 'Una luna o un lápiz, no.', 'Avoid ambiguous icons, such as a moon or a pencil.', () => pair(`<span data-of-odd="moon">${sw(tr('Luna', 'Moon'), false, { bare: true })}</span>`, `<span data-of-odd="edit">${sw(tr('Lápiz', 'Pencil'), true, { bare: true })}</span>`), { bg: 'dots', h: 260 }),
      yes(1261, 'Etiquetas cortas que digan qué pasa al encenderlo.', 'Keep labels short: describe what the control does when it’s on.', () => privacy(), { h: 320 }),
      no(1262, 'No metas texto dentro: sería demasiado pequeño.', 'Don’t add text into the switch: it would be too small.', () => privacy('on'), { h: 320 }),
    ),
    part(
      'Dónde van',
      'Placement',
      fig(1263, 'Lo normal es verlos en los ajustes.', 'Settings screens are common places to use switches.', () => phone(tx('title-small', 'General', 'color: var(--mn-color-primary)') + setting('Wi-Fi', false) + setting('Bluetooth', true) + setting(tr('No molestar', 'Do not disturb'), false) + setting(tr('Modo avión', 'Airplane mode'), true), { at: 'mid', w: 400, gap: 2, pad: '16px 22px' }), { h: 320, wide: false }),
      fig(1264, 'Al encenderlo, el botón se desliza al otro lado.', 'When selected, the handle slides to the opposite end.', () => phone(tx('headline-small', tr('Red e internet', 'Network and Internet')) + setting(tr('Internet', 'Internet'), true, { sub: 'Public Campus Wi-Fi', lead: G.wifi, icons: 'selected' }) + setting(tr('Modo avión', 'Airplane mode'), false, { lead: G.flight, icons: 'selected' }), { at: 'mid', w: 400, gap: 10, pad: '14px 22px', top: appBar('', {}) }), { dark: true, h: 320, wide: false }),
    ),
  ],
};
