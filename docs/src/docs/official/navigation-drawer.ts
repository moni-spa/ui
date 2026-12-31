import { barIcons, inbox } from './common.ts';
import { type DrawerItem, G, appBar, box, burger, col, cover, drawer, duo, face, ib, list, mute, nav, panel, phone, rail, row, searchField, tr, tx, veil, when } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

type PhoneOptions = Parameters<typeof phone>[1];
const main = (n = ''): readonly Exclude<DrawerItem, string>[] => [[tr('Recibidos', 'Inbox'), G.inbox, '24'], [tr('Enviados', 'Outbox'), G.send, n || undefined], [tr('Favoritos', 'Favorites'), G.favorite], [tr('Papelera', 'Trash'), G.delete]];
const folders = (): readonly DrawerItem[] => [tr('Carpetas', 'Personal folders'), [tr('Amistades', 'Friends'), G.folder], [tr('Voluntariado', 'Volunteering'), G.folder], [tr('Trabajo', 'Work'), G.folder], [tr('Viajes', 'Trips'), G.folder]];
const title = () => tr('Correo', 'Mail');
const noIcons = (items: readonly DrawerItem[]) => items.map((item) => (typeof item === 'string' ? item : ([item[0], undefined, item[2]] as const)));
/** Drawer over a phone, on its veil. */
const modal = (items: readonly DrawerItem[], o: PhoneOptions & { head?: string | null } = {}) =>
  phone(inbox(5), { at: 'top', w: 380, pad: '0', top: appBar(title(), { lead: ib(tr('Menú', 'Menu'), G.menu, { a: 'data-of-open="drawer"' }), end: barIcons('search') }), ...o, over: veil(drawer(items, 0, { title: o.head === null ? undefined : (o.head ?? title()), w: 306, style: 'block-size: 100%; margin-inline-end: auto; overflow: hidden' }), { panel: 'drawer', align: 'stretch', pad: '0' }) });
/** Drawer beside a list of messages. */
const beside = (side: string, o: PhoneOptions = {}) => phone(replies(), { at: 'top', w: 700, pad: '16px', gap: 10, status: false, side, ...o });
const note = (who: string, when: string, head: string, text: string, f: 1 | 2 | string) =>
  box(row([face(f, 36), col([tx('label-large', who), mute('label-medium', when)], 0)], 10) + tx('title-medium', head) + mute('body-medium', text), 'display: flex; flex-direction: column; gap: 8px; padding: 14px; border-radius: 16px; background: var(--mn-color-surface-container)');
const replies = () =>
  searchField(tr('Buscar respuestas', 'Search replies')) +
  note('Elie Pietersen', tr('hace 10 min', '10 min ago'), tr('Voluntariado con animales', 'Adoption volunteering'), tr('Acabo de enterarme de esta oportunidad: buscan ayuda para mejorar cómo encuentran casa.', 'I just learned about this volunteering opportunity. The pet adoption organization is looking for help with improving their connect'), 2) +
  note('In Yeong-hui', tr('hace 20 min', '20 min ago'), tr('Excursión al museo', 'Museum field trip'), tr('Se han apuntado 26 personas. ¿Cuántas familias harán falta para acompañar?', 'So far, about 26 students signed up. How many parent volunteers will we need as chaperones?'), 1) +
  note('B. Bhatia', tr('hace 2 horas', '2 hours ago'), tr('Cena del viernes', 'Friday dinner'), tr('Reservé para ocho.', 'I booked for eight.'), 'B');
const half = (items: readonly DrawerItem[], o: { style?: string; w?: number; head?: string | null } = {}) => phone('', { at: 'top', w: 380, status: false, pad: '0', side: drawer(items, 0, { title: o.head === null ? undefined : title(), w: o.w ?? 330, style: `border-radius: 0; box-shadow: none; block-size: 100%${o.style ? `; ${o.style}` : ''}` }) });
const long = () => tr('Mensajes para contactos destacados', 'Send Message Through Starred Recipients');
const longRows = (label: string): readonly DrawerItem[] => [main()[0]!, [label, G.send], main()[2]!, main()[3]!];

export const navigationDrawer: OfficialGuide = {
  slug: 'navigation-drawer',
  cover: () => cover('navigation', modal([...main(), ...folders()], { w: 420 })),
  sections: [
    part(
      'Uso',
      'Usage',
      yes(912, 'Para cinco destinos o más, o con varios niveles.', 'Use it for 5 or more destinations, or more than 1 level of hierarchy.', () => modal([...main(), ...folders()]), { h: 560 }),
      care(913, 'No pongas dos navegaciones en la misma pantalla.', 'Avoid using two navigation components on the same screen.', () => phone('', { at: 'full', w: 520, status: false, pad: '0', side: drawer([...main(), ...folders()], 0, { title: title(), w: 230, style: 'block-size: 100%; overflow: hidden' }), dock: nav([[tr('Favoritos', 'Favorites'), G.favorite], [tr('Papelera', 'Trash'), G.delete]], -1, { a: 'data-of-snug' }) }), { dark: true, h: 560 }),
      fig(916, 'El estándar va al lado del contenido.', 'The standard drawer sits next to app content.', () => beside(drawer([...main('100+'), ...folders()], 0, { title: title(), w: 300, style: 'block-size: 100%; box-shadow: none; overflow: hidden' })), { h: 620 }),
      fig(917, 'El modal, encima, con un velo que bloquea lo demás. Ábrelo desde el menú.', 'The modal drawer uses a scrim to block the rest. Open it from the menu.', () => modal([...main(), ...folders()]), { dark: true, h: 560 }),
      yes(921, 'Sale por la izquierda en idiomas que se leen de izquierda a derecha.', 'It opens from the left side for left-to-right languages.', () => modal([...main(), ...folders()], { w: 420 }), { h: 480, wide: true }),
    ),
    part(
      'Divisores y secciones',
      'Dividers and sections',
      yes(922, 'Un divisor separa grupos.', 'Use full-width dividers to separate groups of destinations.', () => half([...main(), ...folders()]), { h: 636 }),
      no(923, 'No separes cada destino con uno.', 'Don’t use dividers to separate individual destinations.', () => half([...main(), ...folders()], { style: '' }).replace('class="mn-nav-drawer"', 'class="mn-nav-drawer" data-of-lines'), { h: 636 }),
      fig(932, 'Un título corto agrupa los que van juntos.', 'Related destinations can be grouped using short section labels.', () => phone('', { at: 'mid', w: 380, pad: '0', over: veil(drawer([...main().slice(2), ...folders()], -1, { w: 306, style: 'block-size: 100%; margin-inline-end: auto; overflow: hidden; border-radius: 0' }), { align: 'stretch', pad: '0' }) }), { h: 420 }),
    ),
    part(
      'Texto e iconos',
      'Label text and icons',
      fig(926, 'Los iconos son opcionales.', 'Navigation drawers can use text labels without icons.', () => modal(noIcons(main().map((item) => [item[0]!] as const)), { head: null, w: 420 }), { h: 320 }),
      yes(927, 'Textos cortos; si se pasan del ancho, se cortan.', 'Keep labels concise, but truncate them if they extend beyond the container.', () => half(longRows(long()), { w: 290 }).replace('class="mn-nav-drawer"', 'class="mn-nav-drawer" data-of-cut'), { dark: true, h: 366 }),
      no(928, 'No los partas en dos líneas.', 'Don’t wrap label text.', () => half(longRows(long()), { w: 270 }), { dark: true, h: 366 }),
      no(929, 'Ni achiques la letra para que quepan.', 'Don’t shrink text size to fit a label on a single line.', () => half(longRows(`<small style="font-size: 10.5px; white-space: nowrap">${long()}</small>`), { w: 290 }), { dark: true, h: 366 }),
      yes(930, 'Usa iconos que todo el mundo conozca.', 'Use recognizable icons when conventions exist.', () => half(main()), { h: 366 }),
      no(931, 'O todos llevan icono, o ninguno.', 'Icons should be used for all destinations, or none.', () => half([main()[0]!, [tr('Enviados', 'Outbox')], [tr('Favoritos', 'Favorites')], main()[3]!]), { h: 366 }),
    ),
    part(
      'Tamaños y visibilidad',
      'Sizes and visibility',
      fig(934, 'En pantallas medianas se queda en un riel.', 'It changes size to suit the device’s screen.', () =>
        duo(
          phone('', { at: 'top', w: 220, status: false, side: rail([[tr('Recibidos', 'Inbox'), G.inbox, '3'], ...main().slice(1).map(([label, path]) => [label!, path!] as const)], 0, { top: burger() }) }),
          phone('', { at: 'top', w: 440, status: false, pad: '0', side: drawer([[tr('Recibidos', 'Inbox'), G.inbox, '3'], ...main().slice(1), ...folders()], 0, { w: 300, style: 'block-size: 100%; border-radius: 0; box-shadow: none; overflow: hidden' }).replace('<button', `${box(burger(), 'padding: 0 0 12px 8px')}<button`) }),
          -8,
        ), { h: 560 }),
      fig(939, 'El botón de menú lo abre y lo cierra. Púlsalo.', 'The menu icon opens and closes it. Tap it.', () => beside(drawer([...main(), ...folders()], 0, { w: 270, a: 'data-of-panel="drawer"', style: 'block-size: 100%; box-shadow: none; overflow: hidden' }), { gap: 10 }).replace('<div class="of-screen"', `${appBar(tr('Recibidos', 'Inbox'), { lead: ib(tr('Menú', 'Menu'), G.menu, { a: 'data-of-open="drawer" aria-expanded="true"' }) })}<div class="of-screen"`), { h: 540 }),
      fig(940, 'En el escritorio puede estar siempre a la vista.', 'It can be permanently visible on desktop.', () => beside(drawer([...main('100+'), ...folders()], 0, { title: title(), w: 300, style: 'block-size: 100%; box-shadow: none; overflow: hidden; border-radius: 0' }), { w: 740 }), { h: 560 }),
    ),
  ],
};
