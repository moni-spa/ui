import { barIcons } from './common.ts';
import { G, type TabItem, appBar, badge, bar, box, burger, col, cover, ib, icon, li, list, mute, phone, pic, row, tabs, tr, tx, uid } from './kit.ts';
import type { PhotoMediaKey } from '../media.ts';
import { fig, yes, no, part, type OfficialGuide } from './types.ts';

type PhoneOptions = Parameters<typeof phone>[1];
/** Tabs with something different under each one. */
const live = (items: readonly TabItem[], on: number, bodies: readonly string[], o: Parameters<typeof tabs>[2] = {}): [string, string] => {
  const ids = items.map(() => uid('tab'));
  let i = 0;
  return [
    tabs(items, on, o).replace(/class="mn-tab"/g, () => `class="mn-tab" aria-controls="${ids[(i += 1) - 1]}"`),
    ids.map((id, n) => `<div id="${id}" class="of-col" style="gap: 10px"${n === on ? '' : ' hidden'}>${bodies[n % bodies.length]}</div>`).join(''),
  ];
};
const two = (a: PhotoMediaKey, b: PhotoMediaKey, h = 150) => row([pic(a, { w: 'auto', h, r: 14, style: 'flex: 1' }), pic(b, { w: 'auto', h, r: 14, style: 'flex: 1' })], 10);
const WALLS: readonly (readonly [PhotoMediaKey, PhotoMediaKey])[] = [['oceanWaves', 'mountainDawn'], ['botanicalStudio', 'pineLake'], ['concertStage', 'vinylTurntable'], ['forestTrail', 'desertDunes'], ['alpineCamp', 'coastalSunset']];
const walls = (h = 150) => WALLS.map(([a, b], i) => two(a, b, h) + two(...WALLS[(i + 3) % WALLS.length]!, h));
/** Screen whose tabs change the pictures. */
const screen = (title: string, items: readonly TabItem[], on: number, o: { end?: readonly string[]; lead?: string; tab?: Parameters<typeof tabs>[2]; bodies?: readonly string[]; phone?: PhoneOptions } = {}) => {
  const [bar, body] = live(items, on, o.bodies ?? walls(), o.tab);
  return phone(body, { at: 'top', w: 400, ...o.phone, top: appBar(title, { lead: o.lead, end: o.end }) + bar });
};
const media = (badge?: string): readonly TabItem[] => [[tr('Vídeo', 'Video'), G.videocam], [tr('Fotos', 'Photos'), G.image, badge], ['Audio', G.music]];
const saved = () => tr('Mis archivos', 'My saved media');
const mediaBar = () => barIcons('attach', 'calendar', 'more');
const close = () => ib(tr('Cerrar', 'Close'), G.close);
const fungi = () => tr('Tipos de setas', 'Fungi types');
const FUNGI = ['Boletus', 'Laetiporus', 'Porcelain', 'Shiitake', 'Tremella', 'Turkey tail'] as const;
const DISHES = [['Yakitori', 'artisanBread'], ['Matcha', 'matchaCeremonial'], ['Bento', 'botanicalStudio'], ['Poke', 'ceramicMug']] as const;
const dish = (i: number) => {
  const [name, photo] = DISHES[i]!;
  return `<div class="mn-swipe-reveal" style="border-radius: 0; --mn-color-surface-container-low: var(--mn-color-surface)"><div class="mn-swipe-actions" data-mn-side="leading"><button type="button" class="mn-swipe-action" data-mn-variant="error" aria-label="${tr('Borrar', 'Delete')}">${icon(G.delete, 24)}</button></div><div class="mn-swipe-content">${li(name, { lead: pic(photo, { w: 48, h: 48, r: 0 }), still: true })}</div></div>`;
};
const chapter = (n: number) => mute('body-large', [
  tr('Hay hongos que usan la radiación como fuente de energía para crecer. Se llaman radiótrofos y se han encontrado en lugares extremos.', 'There are fungi that can use radiation as an energy source to stimulate their growth. It’s called radiotrophic fungi and they are found in extreme environments.'),
  tr('Se descubrieron en 1991, creciendo muy rápido en el agua de refrigeración de una central.', 'The mushrooms were first discovered in 1991 rapidly growing in the cooling water of a plant.'),
  tr('Ahora se estudia si pueden ayudar a limpiar residuos.', 'Researchers now study whether they can help clean up waste.'),
][n % 3]!);
const strip = (items: readonly TabItem[], o: Parameters<typeof tabs>[2] = {}, w = 380) => box(tabs(items, 0, o), `inline-size: ${w}px; max-inline-size: calc(100% - 32px); background: var(--mn-color-surface)`);
const threeTabs = () => [1, 2, 3].map((n) => `${tr('Pestaña', 'Tab')} ${n}`);

export const tabsGuide: OfficialGuide = {
  slug: 'tabs',
  cover: () => cover('navigation', screen(saved(), media(), 2, { end: mediaBar(), bodies: walls(180), phone: { w: 440 } })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(1275, 'Texto corto, con icono si ayuda. Cambia de pestaña.', 'Labels can include icons and short text. Switch tabs.', () => screen(saved(), media(), 0, { end: mediaBar() }), { h: 340 }),
      fig(1276, 'Principales, arriba del todo; secundarias, dentro del contenido.', 'Primary tabs go at the top; secondary tabs, within content.', () => col([strip(threeTabs()), strip(threeTabs(), { v: 'secondary' })], 28, 'align-items: center; inline-size: 100%'), { bg: 'dots', h: 260 }),
      yes(1277, 'Para grupos de contenido que tienen que ver.', 'Categorize related groups of content into clearly defined sets.', () => screen(tr('Música', 'Music'), ['Ambient', tr('Paisajes', 'Soundscapes'), 'Jazz'], 0, { lead: burger(), end: barIcons('share') }), { h: 340 }),
      no(1278, 'No para algo que se lee en orden.', 'Don’t use tabs for sequential content that needs to be read in order.', () => screen(tr('Setas que limpian', 'Helpful mushrooms'), [1, 2, 3, 4].map((n) => `${tr('Capítulo', 'Chapter')} ${n}`), 1, { lead: burger(), end: barIcons('share'), tab: { scroll: true }, bodies: [0, 1, 2].map((n) => chapter(n) + chapter(n + 1)) }), { h: 340 }),
      fig(1289, 'Van bien bajo una barra, en una zona o en una tarjeta.', 'They can be joined with app bars or nested into cards and sheets.', () => screen(tr('Mascotas', 'Pets'), [tr('Aves', 'Birds'), tr('Gatos', 'Cats'), tr('Perros', 'Dogs')], 2, { lead: burger(), end: barIcons('share', 'search', 'more') }), { h: 320, wide: false }),
      fig(1290, 'Las secundarias dan más detalle dentro de la página.', 'Secondary tabs assist with greater detail.', () => {
        const [bar, body] = live([tr('Resumen', 'Overview'), tr('Ingredientes', 'Ingredients'), tr('Pasos', 'Instructions')], 0, [
          tx('body-medium', tr('El poke es un plato hawaiano muy popular, de aperitivo o principal, con dados de pescado crudo.', 'The Poke bowl is a popular Hawaiian appetizer or main course that is made up of diced raw fish.')),
          tx('body-medium', tr('Atún, arroz, aguacate, pepino, sésamo y salsa de soja.', 'Tuna, rice, avocado, cucumber, sesame, and soy sauce.')),
          tx('body-medium', tr('Cuece el arroz, corta el pescado y mézclalo todo justo antes de servir.', 'Cook the rice, dice the fish, and mix everything right before serving.')),
        ], { v: 'secondary' });
        return phone(pic('matchaCeremonial', { h: 130, r: 20 }) + col([tx('title-small', tr('30 min de preparación', '30 mins prep time')), mute('body-small', tr('Dificultad: fácil', 'Difficulty: Easy'))], 0) + box(bar, 'margin-inline: -16px') + body, { at: 'mid', w: 400, gap: 14 });
      }, { h: 320, wide: false }),
    ),
    part(
      'Icono y texto',
      'Icon and label',
      fig(1281, 'Admiten avisos.', 'They can show badges.', () => screen(saved(), media('999+'), 0, { end: mediaBar() }), { h: 320 }),
      yes(1282, 'Solo iconos, si se entienden en cualquier sitio.', 'Use globally recognized icons when using icons alone.', () => screen(tr('Contactos', 'Contacts'), [[tr('Personas', 'People'), G.person, undefined, true], [tr('Favoritos', 'Favorites'), G.favorite, undefined, true], [tr('Sitios', 'Places'), G.place, undefined, true]], 1, { end: [...barIcons('share'), close(), ...barIcons('more')], bodies: [['Alejandro Ortega', 'Sofia Sacchi'], ['Sander Bachmann', 'Ana Russo'], ['Golden Pear', 'Terracotta']].map((names) => list(names.map((n) => li(n, { end: ib(tr('Llamar', 'Call'), G.call, { line: true }) })), { style: 'margin-inline: -16px' })) }), { h: 340 }),
      no(1283, 'No mezcles pestañas con icono y sin él.', 'Don’t use icons on only some tabs.', () => screen(tr('Tienda', 'Shop'), [tr('Deseos', 'Wishlist'), [tr('Pedidos', 'Orders'), G.cart], tr('Cuenta', 'Account')], 1, { end: barIcons('share', 'search', 'more'), bodies: [list([li(tr('Juego de tazas de camping', 'Enamel camping mug set'), { sup: tr('Disponible', 'In stock'), meta: tr('70 €', '$70') }), li(tr('Linterna', 'Lantern'), { sup: tr('Disponible', 'In stock'), meta: tr('35 €', '$35') })], { style: 'margin-inline: -16px' })] }), { h: 340 }),
      fig(1284, 'Etiquetas breves y ligadas al título.', 'Labels should be short and related to the title above.', () => screen(fungi(), FUNGI, 1, { end: [...barIcons('share'), close(), ...barIcons('more')], tab: { scroll: true } }), { h: 320 }),
      yes(1285, 'Si se desplazan, la primera empieza a 52dp del borde: así se ve que hay más.', 'Offset the first scrollable tab 52dp from the leading edge so it’s clear that more content is available.', () => screen(fungi(), FUNGI, 1, { end: barIcons('share'), tab: { scroll: true, style: 'padding-inline: 52px' } }).replace('class="mn-tabs"', 'class="mn-tabs" data-of-offset'), { h: 320 }),
      no(1286, 'No las cortes si no hace falta.', 'Don’t truncate labels unless required.', () => screen(fungi(), FUNGI.map((f) => (f.length > 7 ? `${f.slice(0, 6)}…` : f)), 1, { end: barIcons('share'), tab: { scroll: true } }), { h: 320 }),
    ),
    part(
      'Ancho y estados',
      'Width and states',
      fig(1291, 'Se reparten el ancho por igual.', 'Tabs grow in width in relation to their number.', () => strip([[tr('Explorar', 'Explore'), G.place], [tr('Vuelos', 'Flights'), G.flight], [tr('Viajes', 'Trips'), G.hotel], [tr('Comprar', 'Buy'), G.cart]], {}, 460), { bg: 'dots', h: 240 }),
      fig(1292, 'Pasa por encima, llega con el teclado y pulsa: cada estado se nota.', 'Hover, focus, and press: each state shows.', () => strip([tr('Uno', 'Item one'), tr('Dos', 'Item two'), tr('Tres', 'Item three')], { v: 'secondary' }, 460), { bg: 'dots', h: 240 }),
    ),
    part(
      'Al desplazarse',
      'Scrolling',
      no(1297, 'Evita filas que se deslizan debajo: es fácil mover lo que no era.', 'Avoid swipeable items below tabs, as people may swipe the wrong one.', () => screen(tr('Recetas', 'Recipes'), [tr('Últimas', 'Latest'), tr('Favoritas', 'Favorites')], 0, { lead: burger(), end: barIcons('share'), bodies: [[0, 1, 2, 3], [2, 0]].map((n) => n.map(dish).join('')), phone: { pad: '0', gap: 0 } }), { h: 380, wide: true }),
      fig(1298, 'Si no caben, se desplazan de lado. El margen no cambia.', 'If they don’t fit, they scroll. Padding stays the same.', () => screen(fungi(), [...FUNGI, 'Enoki', 'Morchella'], 2, { end: [...barIcons('share'), close(), ...barIcons('more')], tab: { scroll: true } }), { h: 380, wide: false }),
      yes(1300, 'Pueden salir de la pantalla al bajar y volver al subir.', 'Tabs can scroll offscreen, and reappear when the page is scrolled up.', () => {
        const poster = (p: PhotoMediaKey, name: string) => `<span class="of-col" style="flex: 1; gap: 6px">${pic(p, { h: 190, r: 16 })}${tx('label-large', name)}</span>`;
        const shows = [
          row([poster('portraitStudio1', 'Middle Summer'), poster('desertDunes', 'Best Bess')], 10) + tx('title-large', tr('Descubre', 'Discover')) + row([poster('oceanWaves', 'Tide'), poster('concertStage', 'Encore')], 10) + row([poster('mountainDawn', 'Dawn'), poster('forestTrail', 'Trail')], 10),
          list(['Lumière', 'Odeón', 'Capitol', 'Metro', 'Avenida', 'Roxy', 'Ideal', 'Astoria', 'Rex'].map((n, i) => li(n, { sup: `${(i * 0.7 + 0.4).toFixed(1)} km` })), { style: 'margin-inline: -16px' }),
        ];
        return screen(tr('Cine cerca de ti', 'Movies near me'), [tr('Películas', 'Movies'), tr('Salas', 'Theatres')], 0, { end: barIcons('share'), bodies: shows, phone: { scroll: true, w: 380 } }).replace('class="mn-tabs"', 'class="mn-tabs" data-of-scroll="hide"');
      }, { h: 440 }),
    ),
  ],
};
