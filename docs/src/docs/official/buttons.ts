import { SONGS, bin, dish, priceRow, song, songs, totals } from './common.ts';
import { G, bar, box, btn, burger, card, chip, chips, col, cover, divider, dlg, done, fab, face, fav, free, grow, ib, icon, li, list, mute, nav, panel, phone, pic, rail, row, say, seg, split, stars, tablet, tr, tx } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

const order = () => tr('Añadir al pedido', 'Add to order');
const payment = (label = 'title-large') =>
  col([tx('headline-small', 'So Duri'), mute('label-large', '@so-duri')], 0, 'align-items: center') +
  tx('body-medium', tr('¡Gracias por hacer la compra! La semana que viene me toca a mí. 🛒', 'Thanks for doing the grocery shopping! I’ll do it next week. 🛒'), 'max-inline-size: 260px') +
  tx(label, tr('159,32 €', '$159.32')) +
  btn(tr('Pagar', 'Make payment'), { s: 's', w: '224px', style: 'min-block-size: 48px' });

const bill = (actions: string) =>
  phone(
    list(
      [
        ['1', tr('Ensalada de rúcula', 'Spicy arugula salad'), tr('6,00 €', '$6.00')],
        ['4', tr('Bollos al vapor', 'Pork buns'), tr('17,90 €', '$17.90')],
        ['1', tr('Gofre', 'Waffle'), tr('4,00 €', '$4.00')],
      ].map(([n, name, price]) => li(name!, { lead: mute('label-large', n!), meta: price })),
      { seg: true },
    ) +
      totals([[tr('Envío', 'Delivery fee'), tr('Gratis', 'Free')], ['Total', tr('27,90 €', '$27.90')]]) +
      row([grow, actions], 8, 'margin-block-start: 8px'),
    { at: 'mid', w: 380, gap: 10 },
  );

const recipes = (label: string) =>
  box(
    pic('artisanBread', { w: 130, h: '100%', r: 0 }) +
      col([tx('headline-small', tr('Recetas fáciles que les encantarán', 'Easy recipes the kids will love')), tx('body-medium', tr('Con mucha verdura fresca y cereales integrales, para que coman bien hasta los más difíciles.', 'They use lots of fresh vegetables and whole grains, so even your pickiest kid will eat well.')), row([label])], 14, 'padding: 24px 28px 24px 20px; justify-content: center'),
    'align-self: flex-start; display: flex; inline-size: 420px; max-inline-size: calc(100% - 24px); block-size: calc(100% - 24px); margin-inline-end: auto; background: var(--mn-color-surface); border-radius: 0 0 28px; overflow: hidden',
  );
const playlist = (action: string) => phone(songs(2) + row([grow, action]), { w: 380 });
const sizes = (scroll = false) => chips([['XS'], ['S'], ['M', true], ['L'], ['XL']].map(([t, on]) => chip(t as string, { on: Boolean(on) })), { scroll });
const album = (title: string, artist: string, photo: 'portraitStudio1' | 'portraitStudio2', action: string, w = 230) =>
  box(pic(photo, { w: '100%', h: '100%', r: 28, style: 'position: absolute; inset: 0; filter: grayscale(1) brightness(.72)' }) + `<div class="of-col" style="position: absolute; inset: auto 18px 18px; gap: 4px; align-items: flex-start; color: #fff; text-shadow: 0 1px 6px rgb(0 0 0 / .5)">${tx('headline-small', title)}${tx('body-medium', artist)}<span style="margin-block-start: 8px">${action}</span></div>`, `position: relative; flex-shrink: 0; inline-size: ${w}px; block-size: 230px; border-radius: 28px; overflow: hidden`);
const player = (on: boolean) =>
  phone(list([song(SONGS[1]!)]) + bar(0.42, tr('Progreso', 'Progress'), { wavy: on }) + row([ib(tr('Anterior', 'Previous'), G.skipPrevious, { v: 'outlined', s: 'm' }), btn(tr('Reproducir', 'Play'), { v: 'filled', s: 'l', i: G.play, altIcon: G.pause, alt: tr('Pausar', 'Pause'), on, style: 'flex: 1 1 0; min-inline-size: 0; padding-inline: 8px' }), ib(tr('Siguiente', 'Next'), G.skipNext, { v: 'outlined', s: 'm' })], 12, 'padding-block: 8px 14px'), { w: 400 });
const album3 = (a: 'text' | 'outlined', b: 'filled' | 'outlined') =>
  phone(list(SONGS.slice(0, 2).map((item) => song(item))) + divider() + row([grow, btn(tr('Editar', 'Edit'), { v: a }), btn(tr('Descargar', 'Download'), { v: b, i: G.download })]), { w: 380 });
const trips = (actions: string) =>
  card(pic('modernPavilion', { h: 96, r: 0 }) + col([mute('label-medium', tr('Viajes', 'Travel')), tx('title-medium', tr('Las 5 mejores cafeterías', 'Top 5 coffee bars')), mute('body-small', tr('Seattle está llena de cafés increíbles: estos son nuestros favoritos.', 'Seattle is full of amazing cafes. Here are 5 of the best ones.')), box(actions, 'margin-block-start: 6px')], 4, 'padding: 14px 16px 16px'), { v: 'filled', style: 'padding: 0; gap: 0; overflow: hidden' });
const flight = (from: string, to: string) =>
  box(
    row([col([mute('body-small', tr('9:15', '9:15 AM')), tx('headline-small', from)], 0), box('', 'flex: 1; border-block-end: 2px dashed var(--mn-color-outline-variant)'), icon(G.flight, 20), box('', 'flex: 1; border-block-end: 2px dashed var(--mn-color-outline-variant)'), col([mute('body-small', tr('13:40', '1:40 PM')), tx('headline-small', to)], 0, 'align-items: flex-end')], 10) +
      row(
        [[tr('Vuelo', 'Flight'), 'LC349'], [tr('Puerta', 'Gate'), 'B2'], [tr('Asiento', 'Seat'), '24C']].map(([a, b]) => col([mute('body-small', a!), tx('title-small', b!)], 0)).concat(box(tr('A tiempo', 'On time'), 'padding: 4px 10px; border-radius: 8px; background: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container); font-size: .75rem; font-weight: 500')),
        12,
        'justify-content: space-between',
      ),
    'display: flex; flex-direction: column; gap: 14px; padding: 16px; border-radius: 20px; background: var(--mn-color-surface-container)',
  );
const flightNav = () => nav([[tr('Vuelos', 'Flights'), G.flight], [tr('Hoteles', 'Hotels'), G.bed], [tr('Restaurantes', 'Restaurants'), G.restaurant]]);

export const buttons: OfficialGuide = {
  slug: 'buttons',
  cover: () => cover('actions', phone(face(1, 132) + payment('headline-large'), { at: 'mid', w: 340, align: 'center', just: 'center', gap: 18, pad: '0 24px' })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(118, 'Usa el botón relleno para la acción más importante.', 'Use the filled button for the most important action.', () =>
        phone(pic('portraitStudio2', { h: 96, r: 16 }) + col([tx('title-medium', tr('Cita con Thea', 'Appointment · Thea')), mute('body-small', tr('Hoy, 10:30', 'Today, 10:30'))], 0, 'align-items: center') + row([ib(tr('Vídeo', 'Video'), G.videocam, { v: 'tonal', s: 'm' }), btn(tr('Unirme', 'Check in'), { s: 'm' }), ib(tr('Llamar', 'Call'), G.call, { v: 'tonal', s: 'm' })], 10, 'justify-content: center; padding-block-end: 12px'), { w: 340 }),
      ),
      yes(119, 'Un botón para cada acción concreta.', 'Use buttons for discrete actions.', () => bill(btn(tr('Pedir', 'Place order'), { s: 'm' })), { dark: true, h: 330 }),
      no(120, 'No llenes la pantalla de botones. Lleva las acciones menores a un menú o a botones de icono.', 'Don’t clutter the screen. Move minor actions to a menu or to icon buttons.', () => bill(btn(tr('Editar', 'Edit order')) + btn(tr('Guardar', 'Save')) + btn(tr('Pedir', 'Place order'))), { dark: true, h: 330 }),
      yes(121, 'El ancho se ajusta al texto.', 'The width fits the label.', () => dish(btn(order()) + grow + bin())),
      yes(122, 'También puede estirarse para llenar el hueco.', 'It can also stretch to fill the space.', () => dish(btn(order(), { style: 'flex: 1' }) + bin())),
      no(123, 'Nunca más estrecho que su texto.', 'Never narrower than its label.', () => dish(btn(order(), { w: '86px', style: 'min-inline-size: 0; padding: 0; overflow: hidden; justify-content: center' }) + grow + bin())),
      fig(125, 'En un grupo, el tamaño dice cuál es la acción principal.', 'In a group, size tells the main action apart.', () => player(false)),
      fig(82, 'Cada tipo tiene su sitio: relleno para lo importante, texto para lo secundario y FAB para la acción estrella.', 'Each type has its place: filled for what matters, text for the minor ones and a FAB for the star action.', () =>
        phone(tx('title-medium', 'Seattle') + trips(row([btn(tr('Leer', 'View entry')), btn(tr('Ver más', 'Related entries'), { v: 'text' })])) + pic('coastalSunset', { h: 90, r: 16 }), { at: 'mid', w: 340, float: fab(tr('Nueva entrada', 'New entry'), G.edit, { text: tr('Nueva entrada', 'New entry'), v: 'tertiary-container' }) }),
        { h: 420 },
      ),
      yes(83, 'Con varias acciones, la importante lleva más énfasis: relleno junto a texto.', 'With several actions, the important one gets more emphasis: filled next to text.', () => album3('text', 'filled')),
      yes(84, 'Con contorno junto a relleno.', 'Outlined next to filled.', () => album3('outlined', 'filled')),
      yes(85, 'Texto junto a contorno.', 'Text next to outlined.', () => album3('text', 'outlined')),
      yes(86, 'Un botón relleno, él solo, para una única acción importante.', 'A filled button on its own for one important action.', () => phone(payment('headline-large'), { w: 380, align: 'center', gap: 14 })),
      no(87, 'No pongas un botón debajo de otro si caben uno al lado del otro.', 'Don’t stack two buttons when they fit side by side.', () => phone(trips(col([btn(tr('Leer', 'View entry')), btn(tr('Ver más', 'Related entries'), { v: 'text' })], 4, 'align-items: flex-start')), { at: 'mid', w: 340 })),
    ),
    part(
      'Botones de alternancia',
      'Toggle buttons',
      fig(126, 'Para acciones de dos estados, como iniciar y parar.', 'For actions with two states, like start and stop.', () =>
        phone(box(ring214(), 'display: grid; place-items: center') + row([ib(tr('Volver a cero', 'Reset'), G.refresh, { v: 'tonal', s: 'm' }), btn(tr('Iniciar', 'Start'), { s: 'm', on: true, alt: tr('Parar', 'Stop') }), ib(tr('Añadir un minuto', 'Add a minute'), G.add, { v: 'tonal', s: 'm' })], 10, 'justify-content: center; padding-block-end: 10px'), { w: 320 }),
      ),
      yes(127, 'Los dos textos miden casi lo mismo.', 'Keep both labels about the same length.', () => col([btn(tr('Iniciar', 'Start'), { s: 'm', on: false, alt: tr('Parar', 'Reset') }), btn(tr('Iniciar', 'Start'), { s: 'm', on: true, alt: tr('Parar', 'Reset') })], 32, 'align-items: center'), { bg: 'dots' }),
      no(128, 'El texto no debería crecer de golpe.', 'The label shouldn’t change length dramatically.', () => col([btn(tr('Iniciar', 'Start'), { s: 'm', on: false, alt: tr('Volver al principio', 'Reset back to beginning') }), btn(tr('Iniciar', 'Start'), { s: 'm', on: true, alt: tr('Volver al principio', 'Reset back to beginning') })], 32, 'align-items: center'), { bg: 'dots' }),
    ),
    part(
      'Texto',
      'Label text',
      yes(130, 'Solo la primera letra en mayúscula.', 'Use sentence case.', () => recipes(btn(tr('Ver recetas', 'See all recipes')))),
      no(131, 'No partas el texto en dos líneas.', 'Don’t wrap the label.', () => recipes(btn(tr('Ver<br>recetas', 'See all<br>recipes'), { style: 'white-space: normal; block-size: auto; min-block-size: 60px; line-height: 1.2; text-align: center' }))),
      care(132, 'Un botón con contorno se confunde con los chips. Mejor uno relleno o tonal.', 'An outlined button looks a lot like chips. Consider filled or tonal.', () =>
        phone(row([stars(4.5, 18), mute('body-small', '4,5 (103)')], 6, '--of-star: #f5b400') + tx('body-medium', tr('Cocina china de barrio, con dim sum y buenos precios.', 'An out-of-the-way spot for Chinese fare with a focus on dim sum.')) + tx('title-small', tr('Mesas para esta noche', 'Tonight’s availability')) + chips(['17:30', '17:45', '19:45', '20:15', '21:30'].map((h) => chip(h, { on: false })), { scroll: true }) + row([btn(tr('Reservar mesa', 'Reserve table'), { v: 'outlined' })]), { at: 'mid', w: 380, just: 'center' }),
        { wide: true },
      ),
    ),
    part(
      'Contenedor',
      'Container',
      yes(135, 'El ancho sigue al texto.', 'The width follows the label.', () => playlist(btn(tr('Editar lista', 'Edit playlist'), { v: 'tonal' })), { dark: true }),
      no(136, 'Un ancho fijo puede cortar el texto.', 'A fixed width can squeeze the label.', () => playlist(btn(tr('Editar lista', 'Edit playlist'), { v: 'tonal', w: '72px', style: 'min-inline-size: 0; padding: 4px; white-space: normal; line-height: 1.1; text-align: center' })), { dark: true }),
      fig(142, 'El botón elevado se separa de un fondo con mucho detalle.', 'Elevated buttons stand apart from a busy background.', () =>
        box(pic('artisanBread', { w: '100%', h: '100%', r: 0, style: 'position: absolute; inset: 0; filter: brightness(.6)' }) + `<div class="of-col" style="position: relative; align-items: center; gap: 6px; color: #fff">${tx('headline-medium', tr('Los mejores panes', 'Top bread recipes'))}${tx('body-medium', tr('Hornea por todo el mundo', 'Bake your way around the world'))}<span style="margin-block-start: 14px">${btn(tr('Ver recetas', 'Explore recipes'), { v: 'elevated' })}</span></div>`, 'align-self: flex-end; position: relative; box-sizing: border-box; display: grid; place-items: center; inline-size: min(100% - 28px, 420px); block-size: calc(100% - 26px); border: 8px solid var(--of-bezel); border-block-end: 0; border-radius: 34px 34px 0 0; overflow: hidden'),
      ),
      care(143, 'Cuanta más elevación, más llama la atención.', 'The higher the elevation, the more it stands out.', () =>
        phone(priceRow(tr('Gorra', 'Trucker Hat'), tr('25 €', '$25')) + priceRow(tr('Camiseta', 'Basic T-Shirt'), tr('20 €', '$20')) + priceRow(tr('Sudadera con logo', 'Logo Hooded Sweatshirt'), tr('120 €', '$120')) + tx('label-large', tr('Elige la talla', 'Select size')) + sizes() + box(btn(tr('Comprar', 'Place order'), { v: 'elevated', i: G.cart, w: '200px' }), 'display: grid; justify-content: center'), { at: 'mid', w: 380 }),
        { wide: true, h: 360 },
      ),
    ),
    part(
      'Icono',
      'Icon',
      yes(137, 'El icono va a la izquierda del texto cuando se lee de izquierda a derecha.', 'Place the icon to the left of the label in left-to-right languages.', () => btn(tr('Enviar', 'Send'), { i: G.send, s: 'm' }), { bg: 'plain' }),
      yes(138, 'Y a la derecha cuando se lee de derecha a izquierda.', 'And to the right in right-to-left languages.', () => btn('שלח', { i: G.send, s: 'm' }), { bg: 'plain', rtl: true }),
      yes(139, 'Usa iconos que se entiendan solos.', 'Use icons that clearly say what they do.', () =>
        phone(priceRow(tr('Sudadera con logo', 'Logo Hooded Sweatshirt'), tr('120 €', '$120')) + tx('label-large', tr('Elige la talla', 'Select size')) + sizes(true) + btn(tr('Añadir al carrito', 'Add to cart'), { i: G.cart, w: '100%', s: 'm' }), { at: 'mid', w: 460, shift: 24, pad: '16px 24px' }),
      ),
      no(140, 'No pongas el icono encima del texto.', 'Don’t stack the icon over the label.', () =>
        phone(pic('artisanBread', { h: 110, r: 0, style: 'margin-inline: -16px; inline-size: calc(100% + 32px)' }) + row([col([tx('title-large', tr('La gran panadería', 'The Great Bakery')), mute('body-medium', tr('¿Quién ganará?', 'Who will take home the prize?'))], 2), grow, btn(`${icon(G.add, 20)}<br>${tr('A mi lista', 'Watch list')}`, { style: 'block-size: 60px; line-height: 1.2; text-align: center' })]) + tx('body-medium', tr('Doce panaderos ponen a prueba su oficio.', 'Follow 12 bakers as they work to prove their skills.')), { at: 'mid', w: 400 }),
      ),
      no(141, 'Un botón lleva como mucho un icono.', 'Don’t use two icons in the same button.', () => playlist(btn(tr('Descargar', 'Download'), { i: G.download, end: G.close }))),
    ),
    part(
      'Relleno',
      'Filled',
      fig(144, 'Es el que más pesa: guárdalo para lo importante.', 'Filled buttons have the most impact. Save them for what matters.', () => phone(payment('headline-large'), { at: 'mid', w: 412, align: 'center', gap: 14 })),
      fig(145, 'Puede crecer con la cuadrícula para destacar la acción principal.', 'It can grow with the layout grid to stress the main action.', () => player(true)),
    ),
    part(
      'Tonal',
      'Tonal',
      fig(146, 'Pesa menos que el relleno: sirve cuando se repite en una lista.', 'Less emphasis than filled: good for repeated actions in a list.', () =>
        phone(
          [[tr('499,99 €', '$499.99'), tr('+34,50 €', '+$34.50')], [tr('239,99 €', '$239.99'), tr('+19,80 €', '+$19.80')]].map(([price, tax], i) => row([thumb2(i), col([tx('title-medium', price!), mute('body-small', `${tax} ${tr('de impuestos', 'tax')}`), row([icon(G.store, 16), tx('label-medium', i ? 'Lopen' : 'YooBuy')], 4)], 2), grow, btn(tr('Ver tienda', 'Visit site'), { v: 'tonal' })], 14, `padding-block: 10px${i ? '' : '; border-block-end: 1px solid var(--mn-color-outline-variant)'}`)).join(''),
          { w: 412, dock: nav([[tr('Inicio', 'Home'), G.home], [tr('Guardado', 'Saved'), G.bookmark], [tr('Cuenta', 'Account'), G.person], [tr('Carrito', 'Cart'), G.cart]]) },
        ),
      ),
    ),
    part(
      'Con contorno',
      'Outlined',
      fig(147, 'Para acciones que acompañan a la principal.', 'For actions that support the main one.', () =>
        phone(
          row([pic('forestTrail', { w: 210, h: 110, r: '0 0 20px 20px' }), pic('botanicalStudio', { w: 84, h: 110, r: '0 0 20px 20px' }), pic('pineLake', { w: 60, h: 110, r: '0 0 20px 20px' })], 6, 'justify-content: center; margin-block-start: -16px') +
            col([tx('title-large', tr('El reino de las setas', 'Magical Mycelium')), row([stars(4.5, 18), mute('body-small', '(4,5)')], 6)], 4, 'align-items: center') +
            tx('body-medium', tr('De los bosques de Francia a lo más hondo de la tierra: un documental sobre los hongos que no vemos.', 'From the forests of France to deep underground: a documentary about the fungi we never see.')) +
            row([ib(tr('Anterior', 'Back'), G.arrowBack, { v: 'outlined' }), grow, btn(tr('Siguiente', 'Next movie'), { v: 'outlined' })]),
          { at: 'mid', w: 412 },
        ),
        { h: 360 },
      ),
      fig(148, 'Un trazo fino rodea el contenedor.', 'A thin stroke outlines the container.', () => phone(priceRow(tr('Sudadera con logo', 'Logo Hooded Sweatshirt'), tr('120 €', '$120')) + tx('label-large', tr('Elige la talla', 'Select size')) + sizes() + box(btn(tr('Añadir al carrito', 'Add to cart'), { v: 'outlined', i: G.cart, w: '200px' }), 'display: grid; justify-content: center'), { at: 'mid', w: 412 }), { h: 280 }),
      yes(149, 'Funciona sobre un degradado suave.', 'It works over a soft gradient.', () =>
        box(col([mute('label-large', tr('32 cumpleaños', '32nd birthday party')), tx('label-small', tr('CUÁNDO', 'WHEN')), tx('headline-small', tr('2 de noviembre<br>a las 19:00', 'November 2nd<br>at 7pm'), 'text-align: center'), tx('label-small', tr('DÓNDE', 'WHERE')), tx('title-large', 'Café Amelie'), btn(tr('Añadir al calendario', 'Add to calendar'), { v: 'outlined', style: 'margin-block-start: 6px; color: inherit; border-color: currentColor' })], 8, 'align-items: center'), 'align-self: flex-start; box-sizing: border-box; inline-size: 280px; block-size: calc(100% - 26px); padding: 14px 20px 22px; display: flex; flex-direction: column; justify-content: flex-end; border: 8px solid var(--of-bezel); border-block-start: 0; border-radius: 0 0 34px 34px; color: #31111d; --mn-color-on-surface-variant: #4a2c3a; background: linear-gradient(160deg, #ffb1f3, #d9a5ff 60%, #b98cff)'),
      ),
      care(150, 'Sobre una foto puede no leerse: dale un fondo.', 'Over a photo it may be hard to read: give it a fill.', () => box(album('405 / LA Divide', 'Jameer', 'portraitStudio2', btn(tr('Escuchar', 'Listen'), { v: 'outlined', style: 'background: #fff; color: #4f378b' })) + album('In the Dark', 'Sole R. Rey', 'portraitStudio1', btn(tr('Escuchar', 'Listen'), { v: 'outlined', style: 'background: #fff; color: #4f378b' })), 'display: flex; gap: 12px; padding-inline-start: 40px; inline-size: 100%')),
    ),
    part(
      'Texto',
      'Text',
      fig(151, 'Para las acciones menos importantes.', 'For the lowest-priority actions.', () =>
        phone(list([li(tr('10 minutos antes', '10 minutes before'), { lead: icon(G.notifications, 24), still: true }), li(tr('6 invitados', '6 guests'), { lead: icon(G.group, 24), sup: tr('3 sí, 1 no, 2 quizá', '3 yes, 1 no, 2 maybe'), still: true })]) + row([tx('title-small', tr('¿Vas?', 'Going?')), grow, btn('No', { v: 'text' }), btn(tr('Quizá', 'Maybe'), { v: 'text' }), split(tr('Sí', 'Yes'), G.check, [tr('Solo esta vez', 'This event'), tr('Siempre', 'All events')])], 4), { w: 400 }),
      ),
      fig(152, 'En un aviso, el botón de texto no roba protagonismo.', 'In a snackbar, a text button stays in the background.', () =>
        phone(pic('coffeePour', { h: 220, r: '50% 50% 0 0', style: 'margin-block-end: -16px' }), { w: 400, pad: '0', dock: nav([[tr('Explorar', 'Explore'), G.explore], [tr('Mapa', 'Map'), G.map], [tr('Perfil', 'Profile'), G.person]]), float: snackRetry(), place: 'center' }),
        { wide: false, h: 330 },
      ),
      fig(153, 'Sobre una foto, con suficiente contraste.', 'Over a photo, with enough contrast.', () =>
        phone(tx('title-medium', tr('Tus álbumes', 'Your top albums')) + row([album('In the Dark', 'Sole R. Rey', 'portraitStudio1', btn(tr('Ver álbum', 'View album'), { v: 'text', style: 'color: #d0bcff; padding-inline: 0' }), 210), album('Kites', 'Sole R. Rey', 'portraitStudio2', btn(tr('Ver álbum', 'View album'), { v: 'text', style: 'color: #d0bcff; padding-inline: 0' }), 210)], 10), { at: 'mid', w: 460, shift: 50, pad: '16px 24px' }),
        { wide: false, h: 330 },
      ),
      fig(154, 'En una tarjeta.', 'In a card.', () =>
        box(pic('artisanBread', { h: 84, r: 0 }) + col([row([tx('title-medium', tr('Masa madre', 'Sourdough bread')), grow, fav(true, { s: 'xs' })]), tx('body-medium', tr('Un pan con un punto ácido muy suyo, que nace de una fermentación lenta con levaduras silvestres.', 'Known for its distinct tangy taste, it comes from a slow leavening with wild yeasts.')), row([btn(tr('Saber más', 'Learn more'), { v: 'text', style: 'margin-inline-start: -12px' })])], 8, 'padding: 12px 18px 14px'), 'align-self: flex-start; inline-size: min(100% - 28px, 320px); overflow: hidden; border-radius: 0 0 16px 16px; background: var(--mn-color-surface); box-shadow: var(--mn-elevation-1)'),
        { wide: false, h: 300 },
      ),
      fig(155, 'En un diálogo.', 'In a dialog.', () => dlg({ panel: 'news', title: tr('¿Te apuntas al boletín?', 'Subscribe to our newsletter?'), body: say(tr('Recetas nuevas, reseñas y entrevistas cada semana.', 'New recipes, restaurant reviews and interviews every week.')), w: 400, actions: [done(tr('Cancelar', 'Cancel')), done(tr('Suscribirme', 'Subscribe'))] }), { wide: false, h: 300, bg: 'plain' }),
    ),
    part(
      'Tamaño y posición',
      'Resizing and placement',
      fig(156, 'En una pantalla estrecha, debajo de los datos y al final.', 'On a compact window, below the details and end-aligned.', () => phone(flight('SEA', 'LAX') + row([grow, btn(tr('Facturar', 'Check in'))]), { w: 412, dock: flightNav() })),
      fig(157, 'En una ancha, junto a los datos y al principio.', 'On a large window, beside the details and start-aligned.', () =>
        tablet(
          tx('title-large', tr('Vuelos', 'Flights'), 'text-align: center') +
            [['19', 'SEA', 'LAX'], ['23', 'LAX', 'SEA']]
              .map(([d, a, b], i) => row([col([tx('title-medium', `${d} ${tr('oct', 'Oct')}`), mute('body-small', tr('Mañana, 9:15', 'Tomorrow, 9:15')), btn(i ? tr('Detalles', 'Flight details') : tr('Facturar', 'Check in'), { style: 'margin-block-start: 8px' })], 0, 'inline-size: 150px; flex-shrink: 0; align-items: flex-start'), box(flight(a!, b!), 'flex: 1')], 20))
              .join(''),
          { at: 'top', side: rail([[tr('Vuelos', 'Flights'), G.flight], [tr('Hoteles', 'Hotels'), G.bed], [tr('Comer', 'Eat'), G.restaurant]], 0, { top: burger() }), gap: 16, pad: '8px 28px' },
        ),
        { h: 420 },
      ),
      yes(158, 'Icono y texto siempre juntos y centrados.', 'Keep the icon and label together and centred.', () => col([btn(tr('Enviar', 'Send'), { i: G.send }), btn(tr('Enviar', 'Send'), { i: G.send, w: '220px' })], 28, 'align-items: center'), { bg: 'plain' }),
      no(159, 'No los separes hacia los lados.', 'Don’t pull them apart.', () => col([btn(tr('Enviar', 'Send'), { i: G.send }), btn(tr('Enviar', 'Send'), { i: G.send, w: '260px', style: 'justify-content: space-between' })], 28, 'align-items: center'), { bg: 'plain' }),
      no(160, 'Un botón muy largo y casi vacío cuesta de leer.', 'Avoid long, flat buttons with very little in them.', () =>
        tablet(row([col([pic('ceramicVases', { h: 190, r: 16 }), tx('title-medium', tr('El pan en la antigüedad: ¿a qué sabía?', 'Historical cooking: what did ancient bread taste like?')), btn(tr('Compartir', 'Share'), { i: G.share, w: '100%', v: 'tonal' })], 12, 'flex: 1'), col(SONGS.slice(0, 4).map(([t, a, p]) => row([pic(p, { w: 84, h: 52, r: 8 }), col([tx('label-large', t), mute('body-small', a)], 0)], 10)), 10, 'inline-size: 220px')], 20, 'align-items: flex-start'), { at: 'top', pad: '12px 24px' }),
        { wide: true, h: 380 },
      ),
      fig(161, 'Pueden cambiar de sitio, pero no de orden.', 'They can move, but the order stays the same.', () =>
        free(
          [
            card(pic('artisanBread', { h: 100, r: 0 }) + col([tx('title-medium', tr('Recetas fáciles', 'Easy recipes')), mute('body-small', tr('Para toda la familia', 'The whole family will love them')), row([grow, btn(tr('Ver todas', 'See all'), { s: 'xs' })])], 6, 'padding: 12px 14px'), { style: 'padding: 0; gap: 0; overflow: hidden; inline-size: 230px', v: 'elevated' }),
            card(row([pic('artisanBread', { w: 120, h: 130, r: 0 }), col([tx('title-medium', tr('Recetas fáciles', 'Easy recipes')), mute('body-small', tr('Para toda la familia', 'The whole family will love them')), btn(tr('Ver todas', 'See all'), { s: 'xs' })], 8, 'padding: 14px; align-items: flex-start')], 0), { style: 'padding: 0; overflow: hidden; inline-size: 330px', v: 'elevated' }),
          ],
          24,
        ),
      ),
      care(163, 'Con la letra al 200 %, un texto corto evita que se parta o se corte.', 'At 200% text size, a short label avoids wrapping and truncation.', () => phone(list([song(SONGS[1]!, { size: 64 })], { seg: true, style: 'zoom: 1.25' }) + row([grow, btn(tr('Descargar la lista para escucharla sin conexión', 'Download playlist for offline access'), { v: 'tonal', style: 'white-space: normal; block-size: auto; padding: 12px 22px; font-size: 1.35rem; line-height: 1.25; text-align: center; max-inline-size: 290px; border-radius: 48px' })]), { w: 400 }), { dark: true, wide: true, h: 320 }),
    ),
  ],
};

function ring214() {
  return `<div style="display: grid; place-items: center"><span style="grid-area: 1 / 1">${`<div class="mn-progress-circular-wavy" data-mn-value="62" role="progressbar" aria-label="${tr('Tiempo', 'Time')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="62" style="--mn-progress-size: 176px"></div>`}</span><span class="mn-display-medium" style="grid-area: 1 / 1; font-variant-numeric: tabular-nums">2:14</span></div>`;
}
function thumb2(i: number) {
  return pic(i ? 'ceramicVases' : 'modernPavilion', { w: 64, h: 64, r: 12 });
}
function snackRetry() {
  return `<div class="mn-snackbar" data-mn-open data-of-panel="retry" role="status" style="position: relative; inset: auto; margin: 0; min-inline-size: 0; inline-size: 100%; max-inline-size: none"><span>${tr('No se envió. Reintento en 5 s.', 'Couldn’t send. Retry in 5 seconds.')}</span><button type="button" class="mn-snackbar-action" data-of-close>${tr('Reintentar', 'Retry')}</button></div>`;
}
