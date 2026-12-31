import { barIcons, places } from './common.ts';
import { G, appBar, box, check, col, cover, dlg, done, face, field, grow, ib, icon, menu, panel, phone, pic, radio, row, say, sw, tablet, tr, tx, uid, veil } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

type PhoneOptions = Parameters<typeof phone>[1];
const TONE = 'background: var(--mn-color-surface-container)';
const page = (title: string, body: string, o: PhoneOptions & { end?: readonly string[] } = {}) => phone(body, { at: 'top', w: 400, gap: 0, ...o, top: appBar(title, { end: o.end ?? barIcons('more'), style: TONE }) });
const line = 'border-block-end: 1px solid var(--mn-color-outline-variant); min-block-size: 56px';
/** Parent checkbox with its children under it. */
const family = (parent: string, kids: readonly string[], on: readonly number[], o: { gap?: number } = {}) => {
  const all = on.length === kids.length;
  return `<div data-of-family class="of-col" style="gap: ${o.gap ?? 4}px">${check(parent, all, { a: `data-of-parent${on.length && !all ? ' data-of-mixed' : ''}` })}<div class="of-col" style="gap: ${o.gap ?? 4}px; padding-inline-start: 32px">${kids.map((k, i) => check(k, on.includes(i))).join('')}</div></div>`;
};
const meal = (on: readonly number[]) => family(tr('Ingredientes', 'Additions'), [tr('Pepinillos', 'Pickles'), tr('Tomate', 'Tomato'), tr('Lechuga', 'Lettuce'), tr('Queso', 'Cheese')], on);
const mealPage = (on: readonly number[], o: PhoneOptions = {}) => page(tr('Opciones del menú', 'Meal options'), meal(on), o);
const radios = (labels: readonly string[], on = 0, o: { cls?: string; style?: string } = {}) => {
  const name = uid('radio');
  return col(labels.map((l, i) => radio(l, name, i === on, { cls: o.cls })), 6, o.style ?? '');
};
const options = (n = 3) => Array.from({ length: n }, (_, i) => `${tr('Opción', 'Option')} ${i + 1}`);
const LANGS = () => [tr('Inglés', 'English'), tr('Chino (mandarín)', 'Chinese (Mandarin)'), tr('Español', 'Spanish')];
const mail = () => [tr('Diarios', 'Daily'), tr('Semanales', 'Weekly'), tr('Mensuales', 'Monthly'), tr('Avisos de seguridad', 'Safe announcements')];
const mailTitle = () => tr('Ajustes del correo', 'Email settings');
const access = (items: readonly (readonly [string, boolean])[]) => items.map(([label, on]) => check(label, on, { end: true, wrap: `style="${line}"` })).join('');
const big = 'zoom: calc(1.15 * var(--of-fit, 1))';

export const checkbox: OfficialGuide = {
  slug: 'checkbox',
  cover: () => cover('selection', phone(tx('title-small', tr('Permitir el acceso', 'Allow access')) + access([[tr('Al micrófono', 'Microphone access'), true], [tr('A la ubicación', 'Location access'), true], [tr('A la vibración', 'Haptics'), false], [tr('A la cámara', 'Camera access'), false], [tr('A los contactos', 'Contacts access'), false]]), { at: 'top', w: 420, gap: 0, pad: '24px 20px' })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(470, 'Casillas en una lista de opciones.', 'Checkboxes in a list of items.', () => mealPage([1]), { h: 380, wide: false }),
      fig(471, 'Para elegir varias cosas que tienen que ver.', 'Checkboxes select multiple, related options.', () => phone(pic('vinylTurntable', { h: 90, r: '0 0 24px 24px' }) + tx('title-large', tr('¿Tus canciones de los 80?', 'Favorite songs of the 80s?')) + col([check(tr('«Jessie’s Girl», de Rick Springfield', '“Jessie’s Girl” by Rick Springfield')), check(tr('«Another One Bites the Dust», de Queen', '“Another One Bites the Dust” by Queen'), true), check(tr('«When Doves Cry», de Prince', '“When Doves Cry” by Prince')), check(tr('«I Wanna Dance With Somebody», de Whitney Houston', '“I Wanna Dance With Somebody” by Whitney Houston'), true)], 4), { at: 'mid', w: 420, gap: 14, pad: '0 18px' }), { h: 380, wide: false }),
      yes(472, 'Con una casilla principal se marcan o quitan todas. Pruébala.', 'A parent checkbox selects or deselects all items. Try it.', () => page(mailTitle(), family(tr('Recibir correos', 'Receive emails'), mail(), [1]), { end: [] }), { h: 380 }),
      no(473, 'Para una lista de opciones no uses interruptores: ocupan más y no parecen relacionados.', 'For multiple options, don’t use switches: they take more space and don’t look related.', () => page(mailTitle(), mail().map((m, i) => box(sw(m, i % 2 === 1, { icons: 'selected' }), 'padding-block: 8px')).join(''), { end: [] }), { h: 380 }),
      fig(477, 'En pantallas grandes pueden ir juntas en un panel lateral.', 'A side sheet can group related controls on larger screens.', () =>
        tablet(
          row([
            col([row([col([pic('coastalSunset', { h: 200, r: 16 }), tx('label-large', 'Marea')], 8, 'flex: 1'), col([pic('portraitStudio1', { h: 200, r: 16 }), tx('label-large', 'Olives')], 8, 'flex: 1')], 12)], 8, 'flex: 1.6'),
            box(tx('title-small', tr('Filtrar por', 'Filter by')) + family(tr('Ver todo', 'View all'), ['Rock', 'Pop', 'Hip Hop', 'Jazz'], []), 'flex: 1; display: flex; flex-direction: column; gap: 10px; padding: 18px; border-radius: 20px; background: var(--mn-color-surface-container-high)'),
          ], 16, 'align-items: flex-start; padding: 20px; border-radius: 24px; background: var(--mn-color-surface-container)'),
          { at: 'top', w: 740, status: false, top: row([grow, ib(tr('Cesta', 'Cart'), G.cart, { v: 'tonal', sq: true }), face(2, 40)], 12, 'padding: 14px 20px 6px') },
        ), { dark: true, h: 420 }),
    ),
    part(
      'Qué hacen',
      'Behavior',
      fig(479, 'La principal ahorra tiempo cuando hay muchas.', 'Use a parent checkbox to select many items at once.', () => mealPage([0, 1, 2, 3]), { h: 380, wide: false }),
      fig(480, 'También activan o desactivan algo. Marca «Modo oscuro».', 'They can also turn an item on or off. Check “Dark mode”.', () => page(tr('Ajustes', 'Setting'), col([tx('title-small', tr('Aspecto', 'Appearance')), check(tr('Modo oscuro', 'Dark mode'), false, { a: 'data-of-dark' }), check(tr('Texto grande', 'Large text mode'), false, { a: 'data-of-large' })], 10)), { h: 380, wide: false }),
    ),
    part(
      'Botones de opción',
      'Radio buttons',
      fig(1002, 'Para elegir solo una cosa.', 'To select just one option.', () => page(tr('Tono de llamada', 'Ringtone'), radios([tr('Ninguno', 'None'), 'Callisto', 'Ganymede', 'Luna'], 1)), { h: 340, wide: false }),
      fig(1006, 'Siempre con su texto al lado.', 'Always accompanied by clear inline labels.', () => `${veil(dlg({ icon: G.globe, title: tr('Elige tu idioma', 'Choose your language'), panel: 'dialog', w: 310, body: say(tr('Lo puedes cambiar luego.', 'You can always change this later.')) + radios(LANGS(), 1), actions: [done(tr('Cancelar', 'Cancel')), done(tr('Continuar', 'Continue'))] }), { panel: 'dialog' })}`, { h: 340, wide: false }),
      fig(1007, 'Aquí solo se elige uno; con las casillas, varios.', 'Radio buttons are single-select; checkboxes are multi-select.', () => {
        const name = uid('radio');
        const choice = (label: string, on: boolean) => radio(label, name, on, { end: true, wrap: `style="${line}"` });
        return phone(tx('title-small', tr('Avisos', 'Notifications')) + choice(tr('Permitir los avisos', 'Allow notifications'), true) + choice(tr('Desactivar los avisos', 'Turn off notifications'), false) + tx('title-small', tr('Permitir el acceso', 'Allow access'), 'padding-block-start: 16px') + access([[tr('Al micrófono', 'Microphone access'), true], [tr('A la ubicación', 'Location access'), true]]), { at: 'mid', w: 420, gap: 0, pad: '14px 20px' });
      }, { h: 360 }),
      yes(1008, 'Botones de opción cuando solo vale una.', 'Use radio buttons when only one option can be selected.', () => page(tr('Filtros', 'Filters'), tx('title-small', tr('Ordenar por', 'Sort by'), 'padding-block-end: 6px') + radios([tr('Relevancia', 'Relevance'), tr('Precio más bajo', 'Lowest price'), tr('Mejor nota', 'Highest rating'), tr('Más comentados', 'Most reviewed')]), { at: 'mid' }), { h: 340 }),
      yes(1009, 'Casillas cuando valen varias.', 'Use checkboxes when multiple options can be selected.', () => mealPage([0, 1, 2, 3], { at: 'mid' }), { h: 340 }),
      no(1010, 'No metas unos dentro de otros.', 'Don’t nest radio buttons.', () => { const a = uid('radio'); return col([radio(`${tr('Opción', 'Option')} 1`, a, true), box(radios([`${tr('Opción', 'Option')} A`, `${tr('Opción', 'Option')} B`], -1), 'padding-inline-start: 32px'), radio(`${tr('Opción', 'Option')} 2`, a)], 6, big); }, { bg: 'plain', h: 300 }),
      no(1011, 'No dejes marcar varios.', 'Don’t allow radio buttons to select multiple options.', () => col(options().map((l, i) => radio(l, uid('radio'), i < 2)), 6, big), { bg: 'plain', h: 300 }),
      yes(1014, 'Van bien con cinco opciones o menos.', 'Use them when there are five or fewer options.', () => col([tx('title-small', tr('Idioma', 'Language')), radios(LANGS(), 0, { style: 'padding-inline-start: 8px' })], 10, big), { bg: 'plain', h: 360 }),
      yes(1015, 'Si no hay sitio, mejor un menú desplegable.', 'Consider a drop-down menu when space is constrained.', () => {
        const places = [tr('Sin etiqueta', 'No label'), tr('Casa', 'Home'), tr('Trabajo', 'Work'), tr('Otra', 'Other'), tr('Personalizada', 'Custom')];
        return box(field(tr('Etiqueta', 'Label'), { value: places[1], a: 'readonly data-of-open="menu" data-of-shows="menu"', end: icon(G.chevronDown, 22) }) + menu(places.map((t, i) => ({ t, on: i === 1, one: true })), { w: 260, panel: 'menu' }), 'display: flex; flex-direction: column; gap: 6px; inline-size: 260px; align-self: flex-start; padding-block-start: 24px');
      }, { bg: 'plain', h: 360 }),
      yes(1019, 'Uno siempre viene marcado.', 'Radio buttons should always have one option pre-selected.', () => radios(options(), 0, { style: big }), { bg: 'plain', h: 280 }),
      care(1020, 'Evita ponerlos en fila.', 'Avoid horizontal radio button lists.', () => { const name = uid('radio'); return row(options(2).map((l, i) => radio(l, name, i === 0)), 24, big); }, { bg: 'plain', h: 280 }),
      fig(1018, 'En una página de ajustes.', 'On a settings page.', () => page(tr('Ajustes', 'Settings'), tx('title-small', tr('Idioma', 'Language'), 'padding-block: 8px') + radios(LANGS()), { at: 'mid' }), { h: 320, wide: false }),
      fig(1021, 'Tienen efecto al momento. Cambia el tema.', 'They take effect immediately. Change the theme.', () => {
        const name = uid('radio');
        return page(tr('Pantalla', 'Display'), col([[tr('Claro', 'Light'), 'light'], [tr('Oscuro', 'Dark'), 'dark'], [tr('El del sistema', 'System default'), 'auto']].map(([l, v]) => radio(l!, name, v === 'dark', { a: `data-of-dark="${v}"` })), 6));
      }, { dark: true, h: 320, wide: false }),
    ),
  ],
};
