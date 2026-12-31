import { letter, mailNav, mailRow, mails } from './common.ts';
import { G, appBar, back, box, btn, burger, chip, chips, col, cover, duo, fab, face, grow, ib, icon, li, list, more, mute, nav, panel, phone, pic, rail, row, searchField, seekBar, seg, starBtn, tablet, tile, tr, tx, wipe } from './kit.ts';
import { mediaImg } from '../media.ts';
import { fig, care, part, type OfficialGuide } from './types.ts';

type PhoneOptions = Parameters<typeof phone>[1];
/** Photo of the account at the end of a search bar. */
const me = () => `<button type="button" class="mn-search-bar-avatar" aria-label="${tr('Cuenta', 'Account')}">${mediaImg('portraitStudio1')}</button>`;
const mic = () => ib(tr('Hablar', 'Voice input'), G.mic);
const past = (path: string) => tile(path, 36, 'secondary', '50%');
const terms = () => ['Renée', tr('Fin de curso', 'End of school year'), tr('Cacahuete', 'Peanut'), tr('Vuelos a Lisboa', 'Flights to Lisbon'), tr('Clase de cerámica', 'Pottery class')];
const inboxText = (path: string = G.search): string => list(terms().map((t) => li(t, { lead: past(path) })), { a: 'data-of-panel="found"' });
const mailList = (n = 5, o: { star?: boolean } = {}) => list(mails().slice(0, n).map((m, i) => mailRow(m, o.star ? { end: starBtn(i === 1, { s: 'xs' }) } : {})), { a: 'data-of-panel="found"' });
const bar = (hint: string, o: Parameters<typeof searchField>[1] = {}) => searchField(hint, { in: 'found', style: 'flex-shrink: 0', ...o });
const page = (body: string, o: PhoneOptions = {}) => phone(body, { at: 'top', w: 420, pad: '8px 12px', gap: 12, ...o });
const title = (text: string) => tx('title-small', text, 'padding-inline: 8px');
const messages = () => tr('Buscar en los mensajes', 'Search your messages');
const faces = (names: readonly (readonly [string, 1 | 2 | string])[], size = 48) => row(names.map(([n, f]) => col([face(f, size), tx('label-medium', n)], 6, 'align-items: center')), 16, 'padding: 4px 8px');
const people = () => [['Britta', 'B'], ['Elie', 2], ['Sandra', 1], ['Aki', 'A'], ['David', 'D']] as const;
/** Three pictures, the last one narrow, as the items of a carousel. */
const trio = (h = 190) => row(([['matchaCeremonial', 10, 28], ['modernPavilion', 9, 28], ['coffeePour', 2.4, 20]] as const).map(([p, share, r]) => pic(p, { w: 'auto', h, r, style: `flex: ${share} 1 0` })), 8);
/** Bar that a search icon brings over the title. */
const photos = (o: { h?: number; me?: boolean } = {}) =>
  page(trio(o.h) + title(tr('Hoy', 'Today')) + row([pic('artisanBread', { w: 'auto', h: 190, r: 28, style: 'flex: 1.6' }), pic('ceramicMug', { w: 'auto', h: 190, r: 28, style: 'flex: 1' })], 8), {
    top: box(
      appBar(tr('Fotos', 'Photos'), { center: true, lead: ib(tr('Buscar', 'Search'), G.search, { a: 'data-of-open="over" aria-expanded="false"' }), end: o.me ? [face(1, 32)] : [] }) +
        `<div data-of-panel="over" hidden style="position: absolute; inset: 4px 12px auto; z-index: 3">${searchField(tr('Buscar en las fotos', 'Search your photos'), { lead: ib(tr('Volver', 'Back'), G.arrowBack, { a: 'data-of-close' }), end: wipe() })}</div>`,
      'position: relative; z-index: 3',
    ),
  });
const suggestions = (hint: string, o: { bg?: string; path?: string } = {}) => page(bar(hint, { lead: back(), end: mic() }) + inboxText(o.path ?? G.history), o.bg ? { bg: o.bg } : {});

export const search: OfficialGuide = {
  slug: 'search',
  cover: () => cover('search', page(bar(messages(), { lead: back(), value: 'Ping', end: wipe() }) + mailList(5), { w: 400 })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(1055, 'Ayuda a encontrar algo cuando hay mucho, como mensajes. Escribe un nombre.', 'Search helps people find information in large inboxes. Type a name.', () => page(bar(messages(), { end: mic() }) + title(tr('Recibidos', 'Inbox')) + mailList(4), { w: 440 }), { h: 400 }),
      fig(1056, 'Debajo del título, busca en lo de esa página.', 'Add a search bar below a title to search specific content.', () => page(bar(messages()) + title(tr('Recibidos', 'Inbox')) + mailList(4), { top: appBar(tr('Conversaciones', 'Conversations'), { center: true }) }), { h: 420, wide: false }),
      fig(1057, 'Para buscar en toda la app, métela en la barra de arriba.', 'For global search, use a search app bar.', () => page(pic('oceanWaves', { h: 220, r: 28 }) + tx('title-large', tr('Vuelven las garzas a la costa', 'Egrets are back on the coast')), { top: seekBar(tr('Buscar noticias', 'Search news'), { end: [face(1, 32)] }) }), { h: 420, wide: false }),
      fig(1058, 'Si buscar es secundario, basta un icono. Púlsalo.', 'Use a search icon button when search is a secondary action. Press it.', () => photos(), { h: 420, wide: false }),
      fig(1059, 'Al entrar, se abre con sugerencias o resultados en una lista.', 'When focused, it expands to show suggestions or results in a list.', () => suggestions(tr('Buscar mensajes', 'Search messages')), { h: 420, wide: false }),
      fig(1060, 'También puede ser un destino de la barra de navegación.', 'Focused search can be a destination in a navigation bar.', () =>
        page(bar(tr('Buscar contactos', 'Search contacts'), { lead: back(), end: wipe() }) + title(tr('Sugerencias', 'Suggested')) + list(([['In Yeong-hui', tr('Móvil', 'Mobile'), 'I', G.videocam], ['Renée Claes', tr('Trabajo', 'Work'), 'R', G.call], ['555 0142', tr('Desconocido', 'Unknown'), '5', G.call]] as const).map(([n, k, f, path]) => li(n, { lead: face(f, 40), sup: k, end: ib(tr('Llamar', 'Call'), path) })), { a: 'data-of-panel="found"' }), { at: 'bottom', w: 420, just: 'flex-start', dock: nav([[tr('Llamadas', 'Calls'), G.call], [tr('Buscar', 'Search'), G.search], [tr('Contactos', 'Contacts'), G.group]], 1) }), { h: 420 }),
    ),
    part(
      'Sugerencias y resultados',
      'Suggestions and results',
      fig(1061, 'Enseña primero lo importante, como las personas.', 'Include high-priority items like avatars.', () =>
        tablet(
          row([
            col([bar(tr('Buscar respuestas', 'Search replies'), { lead: back(), end: mic() }), box(list(terms().slice(0, 3).map((t) => li(t, { lead: icon(G.schedule, 24) })), { a: 'data-of-panel="found"' }) + title(tr('Contactos', 'Contacts')) + faces(people()), 'display: flex; flex-direction: column; gap: 10px; padding: 8px 8px 16px; border-radius: 28px; background: var(--mn-color-surface-container-high)')], 4, 'inline-size: 340px; flex-shrink: 0'),
            box(col([tx('title-large', tr('Cena del club', 'Dinner Club')), mute('body-small', tr('3 mensajes', '3 messages')), letter({ lines: 6 })], 10), 'flex: 1; min-inline-size: 0'),
          ], 20, 'align-items: flex-start'),
          { w: 800, at: 'top', pad: '12px 20px 0 0', side: rail(mailNav({ mail: '4' }).slice(0, 3), 0, { top: col([burger(), fab(tr('Redactar', 'Compose'), G.edit, { v: 'primary-container' })], 8, 'align-items: center; padding-block: 12px') }) },
        ), { h: 440 }),
      fig(1062, 'Un hueco separa los grupos.', 'To separate items into distinct groups, use a gap.', () => {
        const part2 = (html: string, r: string) => box(html, `display: flex; flex-direction: column; gap: 10px; padding: 10px; border-radius: ${r}; background: var(--mn-color-surface-container-high)`);
        return tablet(`${row([pic('botanicalStudio', { w: 'auto', h: 420, r: 0, style: 'flex: 1' }), pic('forestTrail', { w: 'auto', h: 420, r: 0, style: 'flex: 1.4' })], 6)}${box(bar(tr('Buscar en las fotos', 'Search your photos'), { lead: back(), end: mic() }) + part2(list([[G.place, tr('Múnich', 'Munich')], [G.calendar, tr('Hace un año', 'One year ago')], [G.favorite, tr('Favoritas', 'Favorites')]].map(([path, t]) => li(t!, { lead: icon(path!, 24) })), { a: 'data-of-panel="found"' }), '28px 28px 6px 6px') + part2(title(tr('Personas y mascotas', 'People & pets')) + faces([['Daisy', 'D'], ['Peanut', 'P'], ['Odette', 1]]), '6px 6px 28px 28px'), 'position: absolute; inset-block-start: 16px; inset-inline-start: 170px; display: flex; flex-direction: column; gap: 3px; inline-size: 380px')}`, { w: 700, at: 'mid', pad: '0' });
      }, { h: 440 }),
      fig(1083, 'Los resultados, en una lista corta con un título como «Resultados».', 'Show results in a compact, organized list, with an indicator like Quick results.', () => page(bar(tr('Buscar', 'Search'), { lead: back(), value: tr('Cacahuete', 'Peanut'), end: wipe() }) + list([tr('Cacahuete', 'Peanut'), tr('Recetas para Cacahuete', 'Recipes for Peanut'), tr('Veterinario', 'Vet')].map((t) => li(t, { lead: past(G.search) })), { a: 'data-of-panel="found"' }) + title(tr('Resultados', 'Quick results')) + list([li(tr('Recetas para Cacahuete', 'Recipes for Peanut'), { lead: face(1, 40), sup: tr('Unas recetas sanas. ¡Hoy se ha portado genial!', 'Here are some healthy recipes. Peanut was such a good boy today!'), meta: tr('21 abr', 'Apr 21') })])), { h: 400, wide: false }),
      fig(1075, 'Al escribir puede salir un icono para borrar.', 'Focused search can show an optional clear icon.', () => page(bar(tr('Buscar', 'Search'), { lead: back(), value: tr('Cacahuete', 'Peanut'), end: wipe() }) + list([tr('Recetas para Cacahuete', 'Recipes for Peanut'), tr('Paseos', 'Walks'), tr('Veterinario', 'Vet')].map((t) => li(t, { lead: past(G.search) })), { a: 'data-of-panel="found"' })), { h: 400, wide: false }),
    ),
    part(
      'Dónde ponerla',
      'Placement',
      fig(1063, 'Puede ser lo principal de la página.', 'A search bar can be the primary focus of a page.', () => page(tx('headline-medium', tr('Ajustes', 'Settings'), 'text-align: center; padding-block: 16px 8px') + bar(tr('Buscar ajustes', 'Search settings'), { end: me() }) + list(([[G.wifi, tr('Red e internet', 'Network & Internet'), tr('Wi-Fi, móvil y datos', 'Wi-Fi, mobile, data usage')], [G.bluetooth, tr('Dispositivos', 'Connected devices'), 'Bluetooth, Android Auto, NFC'], [G.apps, 'Apps', tr('Recientes y predeterminadas', 'Recent and default apps')], [G.notifications, tr('Avisos', 'Notifications'), tr('Historial y conversaciones', 'History, conversations')]] as const).map(([path, t, sup]) => li(t, { lead: tile(path, 40, 'primary', '50%'), sup })), { seg: true, a: 'data-of-panel="found"' })), { h: 480, wide: false }),
      fig(1064, 'Lo normal es que vaya arriba del todo.', 'Search bars should usually be placed at the top of the content.', () => page(bar(tr('Buscar contactos', 'Search contacts'), { lead: burger(), end: more() }) + row([title(tr('Favoritos', 'Favorites')), grow, btn(tr('Añadir', 'Add'), { v: 'text', s: 'xs', i: G.add })]) + `<div class="of-people" data-of-panel="found">${([['Britta', 'B'], ['Sandra', 1], ['Elie', 2], ['Odette', 'O'], ['Aki', 'A']] as const).map(([n, f]) => `<span data-of-hit>${face(f, 84)}${tx('label-large', n)}</span>`).join('')}</div>`), { h: 480, wide: false }),
      fig(1065, 'O una acción secundaria, con un icono.', 'Search can be a secondary action.', () => photos({ me: true, h: 150 }), { h: 440, wide: false }),
      fig(1077, 'Cerca de lo que busca, en cualquier pantalla.', 'Keep the search bar close to the content it searches, on any screen.', () => page(bar(tr('Buscar respuestas', 'Search replies'), { end: me() }) + mailList(4, { star: true }), { w: 400 }), { h: 440, wide: false }),
      fig(1066, 'En una tableta, los resultados quedan pegados debajo.', 'On a tablet, results are docked under the bar.', () => tablet(box(bar(tr('Buscar correos', 'Search mail'), { lead: back(), value: 'Re', end: wipe() }) + box(title(tr('Resultados', 'Results')) + mailList(5, { star: true }), 'display: flex; flex-direction: column; gap: 6px; padding: 14px 6px; border-radius: 8px 8px 28px 28px; background: var(--mn-color-surface-container-high)'), 'display: flex; flex-direction: column; gap: 3px; inline-size: 460px; margin-inline: auto'), { w: 720, at: 'top', pad: '16px' }), { h: 480, dark: true }),
    ),
    part(
      'Color e iconos',
      'Color and icons',
      fig(1070, 'Su color contrasta con el de la página.', 'Search bars use surface container high to provide clear contrast.', () => duo(suggestions(tr('Buscar respuestas', 'Search replies'), { bg: 'var(--mn-color-surface-container-lowest)' }), suggestions(tr('Buscar respuestas', 'Search replies')), 0).replace(/--of-w: 420px/g, '--of-w: 340px'), { h: 320 }),
      care(1071, 'Sobre un fondo con color se distingue peor.', 'On a surface container background the contrast is reduced and may affect accessibility.', () => suggestions(tr('Buscar respuestas', 'Search replies'), { bg: 'var(--mn-color-surface-container)' }), { h: 320, wide: true }),
      fig(1072, 'La lupa del principio puede ser solo un dibujo.', 'A search bar can contain a non-functional search icon.', () => tablet(row([`<div class="of-chips" data-of-one>${[tr('Días', 'Days'), tr('Meses', 'Months'), tr('Años', 'Years')].map((t, i) => chip(t, { on: i === 0, lead: '' })).join('')}</div>`, bar(tr('Buscar en la biblioteca', 'Search your library'), { end: me(), style: 'flex: 1' })], 16) + row([pic('botanicalStudio', { w: 'auto', h: 240, r: 8, style: 'flex: 1' }), pic('alpineCamp', { w: 'auto', h: 240, r: 8, style: 'flex: 1.4' })], 6), { w: 760, at: 'top', pad: '12px 24px', gap: 16 }), { h: 320 }),
      fig(1073, 'Al final, dos iconos como mucho.', 'Use a maximum of two trailing icons.', () => page(bar(messages(), { end: mic() + more() }) + title(tr('Recibidos', 'Inbox')) + mailList(3)), { h: 340, wide: false }),
      fig(1074, 'O la foto de la cuenta y un icono más.', 'Combine an avatar with up to one other icon button.', () => page(bar(tr('Buscar en la biblioteca', 'Search your library'), { end: mic() + me() }) + trio()), { h: 340, wide: false }),
    ),
  ],
};
