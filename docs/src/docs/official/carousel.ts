import { G, box, btn, col, cover, divider, free, grow, ib, icon, more, mute, nav, phone, pic, row, tile, tr, tx } from './kit.ts';
import type { PhotoMediaKey } from '../media.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

type Slide = PhotoMediaKey | readonly [photo: PhotoMediaKey, caption: string] | readonly [photo: PhotoMediaKey, caption: string, aspect: string];
const strip = (slides: readonly Slide[], o: { v?: 'multi-browse' | 'hero' | 'hero-centered' | 'uncontained' | 'uncontained-multi-aspect' | 'fullscreen'; h?: number; item?: number; r?: number; a?: string; label?: string; style?: string } = {}): string =>
  `<div class="mn-carousel" data-mn-variant="${o.v ?? 'multi-browse'}" data-mn-item-width="${o.item ?? 190}" ${o.a ?? ''} aria-label="${o.label ?? tr('Fotos', 'Photos')}" style="block-size: ${o.h ?? 180}px; inline-size: 100%${o.style ? `; ${o.style}` : ''}"><div class="mn-carousel-track">${slides
    .map((slide) => {
      const [photo, caption, aspect] = typeof slide === 'string' ? [slide, '', undefined] : slide;
      return `<div class="mn-carousel-item"${aspect ? ` data-mn-aspect="${aspect}"` : ''}${o.r === undefined ? '' : ` style="border-radius: ${o.r}px"`}><div class="mn-carousel-media">${pic(photo, { h: '100%', r: 0 })}</div>${caption ? `<div class="mn-carousel-caption">${caption}</div>` : ''}</div>`;
    })
    .join('')}</div></div>`;
const showAll = (o = {}) => btn(tr('Ver todo', 'Show all'), { v: 'text', a: 'data-of-open="all" aria-expanded="false"', style: 'align-self: flex-end', ...o });
const count = (n: number, text: string) => `<span class="of-col" style="align-items: center; gap: 0">${tx('headline-small', String(n))}${tx('body-medium', text)}</span>`;
const events = (): readonly Slide[] => [['concertStage', count(79, tr('Eventos', 'Events'))], ['forestTrail', count(12, tr('Ciudades', 'Cities'))], ['portraitStudio2', count(8, tr('Amigos', 'Friends'))], ['coastalSunset', count(24, tr('Viajes', 'Trips'))], ['ceramicVases', count(5, tr('Talleres', 'Workshops'))]];
const party: readonly Slide[] = ['concertStage', 'forestTrail', 'portraitStudio2', 'coastalSunset', 'ceramicVases', 'mountainDawn'];
/** Every item in a grid, over the page. */
const all = (slides: readonly Slide[]) => box(row([ib(tr('Volver', 'Back'), G.arrowBack, { a: 'data-of-close' }), tx('title-large', tr('Todas', 'All'))], 8) + `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px">${slides.map((s) => pic(typeof s === 'string' ? s : s[0], { h: 110, r: 16 })).join('')}</div>`, 'position: absolute; inset: 0; z-index: 5; display: flex; flex-direction: column; gap: 8px; padding: 34px 14px 0; background: var(--mn-color-surface)', 'data-of-panel="all" hidden');
const page = (body: string, o: Parameters<typeof phone>[1] = {}, slides: readonly Slide[] = party) => phone(body, { at: 'top', w: 380, pad: '8px 14px', gap: 8, over: all(slides), ...o });
const lists = () => [[tr('Sitios destacados', 'Starred places'), G.star], [tr('Etiquetados', 'Labeled'), G.bookmark]].map(([a, b]) => row([tile(b!, 40), col([tx('title-small', a!), mute('body-small', tr('Privada · 62 sitios', 'Private · 62 places'))], 0), grow, more()], 12)).join('');
const listsPage = (body: string) => phone(btn(tr('Más listas', 'More lists'), { v: 'tonal', end: G.add }) + divider() + row([tx('title-medium', tr('Tus listas', 'Your lists')), icon(G.arrowForward, 20)], 6) + body + divider() + tx('title-medium', tr('Tus listas', 'Your lists')) + lists(), { at: 'mid', w: 400, gap: 14 });
/** Item drawn on its own, at one of its widths. */
const still = (w: number, caption: string) => box(pic('portraitStudio1', { h: '100%', r: 0 }) + box(caption, 'position: absolute; inset-inline: 0; inset-block-end: 0; padding: 40px 16px 14px; color: #fff; background: linear-gradient(transparent, rgb(0 0 0 / 0.6)); white-space: nowrap'), `position: relative; flex-shrink: 0; inline-size: ${w}px; block-size: 200px; border-radius: 28px; overflow: hidden`);
const sided = (style: string, o: { v: 'standard' | 'tonal' }) => box(strip(events(), { h: 220 }) + ib(tr('Anterior', 'Previous'), G.chevronLeft, { ...o, style: `position: absolute; inset-block-start: 90px; ${style.replace('SIDE', 'inset-inline-start')}` }) + ib(tr('Siguiente', 'Next'), G.chevronRight, { ...o, style: `position: absolute; inset-block-start: 90px; ${style.replace('SIDE', 'inset-inline-end')}` }), `position: relative; ${o.v === 'standard' ? 'padding-inline: 30px' : ''}`);

export const carousel: OfficialGuide = {
  slug: 'carousel',
  cover: () => cover('containment', page(strip(['forestTrail', 'coastalSunset', 'portraitStudio2', 'mountainDawn', 'botanicalStudio'], { h: 170 }) + tx('title-medium', tr('Tus listas', 'Your lists'), 'padding-block-start: 8px') + lists(), { w: 400, gap: 12 })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(429, 'Muestra una colección que se desplaza. Arrástralo.', 'It shows a collection of items that can be scrolled. Drag it.', () => page(strip(['botanicalStudio', 'forestTrail', 'ceramicVases', 'mountainDawn'], { v: 'hero', item: 320 }) + showAll()), { h: 320 }),
      fig(430, 'Los elementos se adaptan al ancho de la ventana.', 'Items adapt to the window width.', () => page(strip([['forestTrail', tr('Lo último', 'Recent highlights')], ['portraitStudio1', 'La Familia'], ['concertStage', tr('Festivales', 'Festivals')], ['botanicalStudio', tr('Plantas', 'Plants')], ['coastalSunset', tr('Costa', 'Coast')], ['pineLake', tr('Lagos', 'Lakes')]], { item: 170 }) + showAll(), { w: 680 }), { h: 320 }),
      fig(431, 'Combina elementos de distinto tamaño.', 'A carousel can contain different sized items.', () => page(strip(events()) + showAll(), {}, events()), { h: 320 }),
      yes(432, 'Que el elemento grande permita leer el texto y ver la imagen.', 'Make the large item big enough to read and recognize.', () => listsPage(strip(events(), { h: 160, item: 180 })), { h: 400 }),
      no(433, 'No los hagas tan pequeños que no se reconozca la imagen.', 'Avoid items so small that the image isn’t recognizable.', () => listsPage(row([pic('concertStage', { w: 'auto', h: 160, r: 28, style: 'flex: 1' }), pic('forestTrail', { w: 'auto', h: 160, r: 28, style: 'flex: 0.7' }), pic('portraitStudio2', { w: 16, h: 160, r: '16px 0 0 16px' })], 8)), { h: 400 }),
    ),
    part(
      'Variantes',
      'Variants',
      care(436, 'Varios a la vista: en móvil, más de tres solo si se entienden bien.', 'Multi-browse: on phones, more than three only if they’re easy to recognize.', () => page(strip(['artisanBread', 'coffeePour', 'portraitStudio1', 'portraitStudio2', 'ceramicMug', 'matchaCeremonial'], { item: 104 }) + showAll()), { wide: true, h: 320 }),
      fig(437, 'Sin contenedor: todos del mismo tamaño.', 'Uncontained: all items are the same size.', () => page(strip(party, { v: 'uncontained', item: 140, style: 'inline-size: calc(100% + 14px)' }) + showAll()), { wide: false, h: 320 }),
      fig(438, 'Sin contenedor y con varios formatos.', 'Uncontained multi-aspect ratio: items of various sizes.', () => page(strip([['forestTrail', '', '9:16'], ['portraitStudio2', '', '1:1'], ['coastalSunset', '', '16:9'], ['concertStage', '', '3:4'], ['mountainDawn', '', '16:9']], { v: 'uncontained-multi-aspect', h: 170, style: 'inline-size: calc(100% + 14px)' }) + showAll()), { wide: false, h: 320 }),
      fig(439, 'Destacado: uno grande y uno pequeño.', 'Hero: one large item and one small item.', () => page(strip(party, { v: 'hero', item: 320 }) + showAll()), { wide: false, h: 320 }),
      fig(440, 'Destacado en el centro: uno grande entre dos pequeños.', 'Center-aligned hero: a large item between two small ones.', () => page(strip(party, { v: 'hero-centered', item: 240, a: 'data-mn-loop data-mn-index="1"' }) + showAll()), { wide: false, h: 320 }),
      fig(441, 'A pantalla completa: uno cada vez, en vertical.', 'Full-screen: one at a time, scrolling vertically.', () => phone(strip(['forestTrail', 'concertStage', 'coastalSunset', 'pineLake'], { v: 'fullscreen', a: 'data-mn-orientation="vertical"', h: 420, r: 0, style: 'block-size: 420px' }), { at: 'full', w: 230, pad: '0', status: false, h: 420 }), { h: 480 }),
    ),
    part(
      'Texto',
      'Item text',
      care(447, 'En móvil, no pases de dos líneas salvo sobre un fondo liso.', 'On phones, avoid more than two lines unless the background is simple.', () => page(row([[tr('Acuario del centro', 'Downtown Aquarium'), tr('Con piscinas para tocar', 'Aquatic destination with touch pools'), '0,5 km', 1.5], [tr('Zoo del bosque', 'Woodland Zoo'), tr('120 animales salvajes', '120 different wildlife animals'), '2,3 km', 1]].map(([a, b, c, f]) => box(col([grow, tx('title-medium', a as string), tx('body-small', b as string), tx('body-small', c as string)], 6, 'block-size: 100%'), `flex: ${f}; block-size: 190px; box-sizing: border-box; padding: 16px 14px; border-radius: 28px; background: var(--mn-color-surface-container-highest)`)).concat(box('', 'inline-size: 48px; block-size: 190px; border-radius: 24px; background: var(--mn-color-surface-container-highest)')), 8)), { wide: true, bg: 'dots', h: 320 }),
      fig(448, 'Al encoger, se queda solo el texto que cabe.', 'As an item shrinks, only the text that fits remains.', () => free([still(250, tx('title-medium', 'La Familia', 'display: block') + tx('body-large', tr('Hace 1 año', '1 year ago'))), still(136, tx('body-large', tr('Hace 1 año', '1 year ago'))), still(56, tx('body-large', tr('1 a', '1 yr'))).replace('padding: 40px 16px 14px', 'padding: 40px 0 14px; text-align: center')], 50, 'flex-wrap: nowrap'), { bg: 'dots', h: 300 }),
    ),
    part(
      'Pantallas y desplazamiento',
      'Adaptive design and scrolling',
      fig(449, 'En pantallas grandes caben más.', 'Carousels can show more items on larger screens.', () => page(strip(['portraitStudio1', 'forestTrail', 'portraitStudio2', 'coastalSunset', 'pineLake', 'ceramicVases', 'desertDunes', 'oceanWaves', 'mountainDawn', 'alpineCamp'], { item: 92, h: 170 }) + showAll(), { w: 760 }), { h: 300 }),
      no(451, 'A pantalla completa, no dejes que pare entre dos.', 'Avoid scrolling freely on full-screen carousels.', () => phone(col([pic('concertStage', { h: 210, r: '0 0 24px 24px' }), pic('forestTrail', { h: 210, r: 24 }), pic('coastalSunset', { h: 210, r: 24 })], 8), { at: 'top', w: 330, pad: '0', status: false, scroll: true }), { wide: true, h: 340 }),
      fig(452, 'Sin título, un botón «Ver todo». Púlsalo.', 'Without a header, a Show all button. Tap it.', () => page(strip(events(), { h: 130, item: 150 }) + showAll() + tx('title-medium', tr('Por el barrio', 'Around town')) + pic('modernPavilion', { h: 130, r: 20 }), { at: 'full', w: 300, dock: nav([[tr('Inicio', 'Home'), G.home], [tr('Sitios', 'Places'), G.place], [tr('Fotos', 'Photos'), G.image], [tr('Perfil', 'Profile'), G.person]]) }, events()), { wide: false, h: 500 }),
      fig(454, 'Con título, una flecha a su lado.', 'With a header, an arrow next to it.', () => page([[tr('Conciertos', 'Recent shows'), events()], [tr('Verano', 'Summer moments'), ['coastalSunset', 'oceanWaves', 'desertDunes', 'pineLake']]].map(([a, s]) => row([tx('title-medium', a as string), ib(tr('Ver todo', 'Show all'), G.arrowForward, { s: 'xs', a: 'data-of-open="all" aria-expanded="false"' })], 2) + strip(s as readonly Slide[], { h: 130, item: 150 })).join(''), { at: 'full', w: 300, dock: nav([[tr('Inicio', 'Home'), G.home], [tr('Sitios', 'Places'), G.place], [tr('Fotos', 'Photos'), G.image], [tr('Perfil', 'Profile'), G.person]]) }), { wide: false, h: 500 }),
      no(456, 'No pongas botones dentro ni al lado: van encima o debajo.', 'Avoid buttons in or beside the carousel: place them above or below.', () => page(sided('SIDE: -8px', { v: 'standard' }), { w: 400 }), { h: 340 }),
      no(457, 'No lo tapes con botones.', 'Don’t cover the carousel with buttons.', () => page(sided('SIDE: -10px', { v: 'tonal' }), { w: 400, pad: '8px 26px' }), { h: 340 }),
    ),
  ],
};
