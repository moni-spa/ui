import { barIcons, mails } from './common.ts';
import { G, appBar, bar, box, btn, burger, card, col, cover, face, ib, icon, li, list, map, more, mute, phone, pic, row, seekBar, seg, starBtn, tablet, tabs, tag, tr, tx } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

const TONE = 'background: var(--mn-color-surface-container)';
const photos = (h = 150) => row([pic('portraitStudio1', { w: 'auto', h, r: 14, style: 'flex: 1' }), pic('vinylTurntable', { w: 'auto', h, r: 14, style: 'flex: 1' })], 8);
/** Row of pictures cut like a carousel. */
const strip = (h = 150) => row([pic('forestTrail', { w: 44, h, r: 18 }), pic('mountainDawn', { w: 'auto', h, r: 24, style: 'flex: 1' }), pic('alpineCamp', { w: 44, h, r: 18 })], 8);
const avatar = () => `<button type="button" class="of-bare" aria-label="${tr('Cuenta', 'Account')}">${face(1, 32)}</button>`;
const mic = () => ib(tr('Hablar', 'Voice'), G.mic);
const clip = () => ib(tr('Adjuntar', 'Attach'), G.attach);
const spark = () => ib(tr('Sugerencias', 'Suggestions'), G.sparkles);
const save = (o = {}) => ib(tr('Guardar', 'Save'), G.bookmark, { on: true, line: true, ...o });
const wide = 'flex: 1; min-inline-size: 0';
type PhoneOptions = Parameters<typeof phone>[1];
const top = (bar: string, body: string, o: PhoneOptions = {}) => phone(body, { at: 'top', w: 400, pad: '8px 16px', top: bar, ...o });
/** Bars on their own, one under the other. */
const loose = (bars: readonly string[], w = 380) => col(bars, 14, `inline-size: ${w}px; max-inline-size: calc(100% - 32px)`);
const films = (end: readonly string[]) => top(appBar(tr('Pelis para ver', 'Must watch films'), { lead: burger(), end, style: TONE }), pic('oceanWaves', { h: 320, r: 0 }), { w: 380, pad: '0 16px 0 0' });
const trails = (o: { style?: string; short?: boolean } = {}) =>
  top(appBar(tr('Mejores rutas', 'Best hike trails'), { end: [...barIcons('search'), save()], style: `${TONE}${o.style ? `; ${o.style}` : ''}${o.short ? '; min-block-size: 0; padding-block: 0; block-size: 34px' : ''}` }), row([pic('botanicalStudio', { w: 'auto', h: 210, r: 14, style: 'flex: 1' }), pic('pineLake', { w: 'auto', h: 210, r: 14, style: 'flex: 1' })], 12) + row([tx('title-medium', tr('Explosión floral', 'Floral Explosion'), 'flex: 1'), tx('title-medium', tr('Pradera astral', 'Astral Meadow'), 'flex: 1')], 12), { w: 380, pad: '10px 14px' });
const trip = () => tr('Rutas con Elie en Santa Mónica y Joshua Tree', 'Hiking trips with Elie in Santa Monica and Joshua Tree');
const tripIcons = () => [ib(tr('Mapa', 'Map'), G.map), ib(tr('A pie', 'On foot'), G.walk)];
const tripPhotos = () => row((['forestTrail', 'alpineCamp', 'pineLake'] as const).map((p) => pic(p, { w: 'auto', h: 170, r: 16, style: 'flex: 1' })), 8) + pic('mountainDawn', { h: 160, r: 20 });
const thrift = (line: boolean) => {
  const options = { on: false, line } as const;
  const mark = (label: string, path: string) => (line ? ib(label, path, options) : ib(label, path));
  return top(appBar(tr('Tiendas de segunda mano', 'Thrift stores in LA'), { end: [mark(tr('Carpeta', 'Folder'), G.folder), mark(tr('Favorito', 'Favorite'), G.favorite)], style: TONE }), pic('desertDunes', { h: 300, r: 0 }), { w: 380, pad: '0 16px 0 0' });
};
const story = () => [
  tr('Material Next es la nueva generación del sistema de diseño, pensada para muchos dispositivos. Es un estilo nuevo y una forma nueva de hacer interfaces.', 'Material Next is Google’s next-gen design system built for the needs of multi-device experiences. It’s a new visual style and design language for apps and system UI.'),
  tr('Es el trabajo de muchos equipos: los de Material Design, Android, Búsqueda, Mapas y otros.', 'Next is a collaborative cross-PA effort, bringing together teams from Material Design, Android, Search, Geo, and others.'),
  tr('Los componentes son más flexibles, con formas y movimientos más vivos, y se adaptan a pantallas grandes sin esfuerzo.', 'Components are more flexible, with livelier shapes and motion, and they adapt to large screens with little effort.'),
  tr('Al bajar por la página, el color de la barra la separa de lo que pasa por debajo.', 'As you scroll down the page, the color of the bar separates it from the content beneath.'),
  tr('Vuelve arriba y el color se va.', 'Go back to the top and the color goes away.'),
].map((t) => mute('body-large', t)).join('');
const pair = (n: string, make: (centered: boolean) => string) => [make(false), make(true)].map((b) => box(b, 'min-inline-size: 0', `data-n="${n}"`)).join('');

export const appBars: OfficialGuide = {
  slug: 'app-bars',
  cover: () =>
    cover('violet', top(appBar(tr('Podcasts guardados', 'Saved podcasts'), { v: 'medium', end: barIcons('attach', 'calendar', 'more') }), photos(170) + photos(170), { w: 440, gap: 8 })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(5, 'Al bajar, la barra toma color y se separa del contenido. Desplázate.', 'On scroll, a color fill separates the app bar from the content. Give it a scroll.', () => top(appBar('Material 3', { end: barIcons('share'), a: 'data-of-behavior="elevate"' }), story(), { scroll: true, gap: 16 }), { h: 360 }),
      fig(6, 'Dice en qué página estás y qué se puede hacer en ella.', 'It shows information about the page, key actions, and navigation.', () => top(appBar(tr('Las 10 mejores rutas', 'Top 10 hiking trails'), { v: 'medium', sub: tr('Descubre las más populares', 'Discover popular trails'), end: [ib(tr('Guardar', 'Save'), G.bookmark, { v: 'tonal' })] }), strip(170) + photos(120)), { h: 360 }),
      fig(7, 'Contenido y acciones de la página actual.', 'Content and actions related to the current page.', () => top(appBar(tr('El mejor sushi de la ciudad y cerca', 'The best sushi spots in Los Angeles and Orange County'), { v: 'medium', end: [ib(tr('Compartir', 'Share'), G.share, { v: 'tonal' })] }), row([pic('matchaCeremonial', { w: 'auto', h: 180, r: 16, style: 'flex: 1.2' }), pic('artisanBread', { w: 'auto', h: 180, r: 16, style: 'flex: 1' })], 6)), { h: 340, wide: false }),
      fig(8, 'Una sola acción puede destacar.', 'It can display one high visibility action.', () => top(appBar(tr('Imagen', 'Image'), { v: 'medium', sub: '7.2 MB · PNG', end: [btn(tr('Enviar', 'Send'), { i: G.send })] }), pic('ceramicVases', { h: 240, r: 20 })), { h: 340, wide: false }),
      yes(9, 'Usa un botón relleno o tonal para lo importante.', 'Use a filled or tonal button for important actions.', () => films([ib(tr('Listo', 'Done'), G.check, { v: 'filled', w: 'wide' })]), { h: 320 }),
      no(10, 'No pongas varios botones rellenos en la barra.', 'Don’t put multiple filled or tonal buttons in the app bar.', () => films([more({ v: 'filled' }), ib(tr('Listo', 'Done'), G.check, { v: 'filled' })]), { h: 320 }),
      fig(11, 'Hay cuatro: con búsqueda, pequeña, mediana y grande.', 'There are four: search, small, medium flexible, and large flexible.', () => loose([seekBar(tr('Buscar', 'Search'), { end: [`<button type="button" class="of-bare" aria-label="${tr('Cuenta', 'Account')}">${face('A', 32, 'primary')}</button>`] }), appBar(tr('Pequeña', 'Small'), { end: barIcons('search', 'calendar') }), appBar(tr('Mediana', 'Medium flexible'), { v: 'medium', end: barIcons('search', 'calendar') }), appBar(tr('Grande', 'Large flexible'), { v: 'large', end: barIcons('search', 'calendar') })]), { h: 540 }),
    ),
    part(
      'Con búsqueda',
      'Search app bar',
      fig(13, 'Un campo de búsqueda en lugar del título. Escribe.', 'A search field instead of heading text. Type in it.', () => top(seekBar(tr('Buscar productos', 'Search product'), { end: [avatar()] }), pic('alpineCamp', { h: 260, r: 20 })), { h: 320 }),
      fig(14, 'Di qué se busca, con su nombre bien escrito.', 'Say what’s being searched, with proper capitalization.', () => loose([tr('Buscar', 'Search'), tr('Buscar en recibidos', 'Search inbox'), tr('Buscar en Fotos', 'Search Photos')].map((t) => seekBar(t, { end: [avatar()] })), 420), { h: 300 }),
      fig(15, 'La acción más usada, a la izquierda.', 'Put the most used actions on the left.', () => top(seekBar(tr('Buscar música', 'Search music'), { inside: mic() + clip(), end: [avatar()] }) + tabs([tr('Listas', 'Playlists'), tr('Artistas', 'Artists'), tr('Discos', 'Albums'), tr('Canciones', 'Songs')], 2), photos(200)), { h: 340 }),
      fig(16, 'Delante puede ir el logotipo.', 'The leading element can be a product logo.', () => top(seekBar(tr('Buscar en la revista', 'Search The Fortnightly'), { lead: `<span class="of-face" aria-hidden="true" style="inline-size: 32px; block-size: 32px; border: 1px solid var(--mn-color-outline-variant); font: 700 18px serif">F</span>`, end: [avatar()] }), pic('pineLake', { h: 260, r: 20 })), { h: 320, wide: false }),
      no(17, 'No juntes tres iconos y un avatar.', 'Don’t use three icons and an avatar.', () => top(seekBar(tr('Buscar noticias', 'Search news'), { inside: mic() + clip(), end: [spark(), avatar()] }), pic('ceramicVases', { h: 260, r: 40 })), { h: 320 }),
      fig(18, 'En pantallas anchas caben hasta cuatro iconos al final.', 'Larger screens allow for up to four trailing icons.', () => tablet(row([[ '38°', G.sun, tr('Calidad del aire 37', '37 AQI')], ['GOOG', '', '$141.98'], ['ABNB', '', '$141.98']].map(([a, i, b], n) => card(row([i ? icon(i, 20) : '', tx('label-large', a!), mute('body-medium', b!), n ? tag('↑ 0,15%', 'secondary') : ''], 8, 'padding: 8px 12px'), { v: 'outlined', style: 'padding: 0; flex-shrink: 0' })), 8) + row([pic('concertStage', { w: 'auto', h: 180, r: 28, style: 'flex: 5' }), pic('oceanWaves', { w: 'auto', h: 180, r: 28, style: 'flex: 1' }), pic('desertDunes', { w: 'auto', h: 180, r: 28, style: 'flex: 0.6' })], 8), { at: 'top', w: 740, pad: '8px 20px', top: seekBar(tr('Buscar noticias', 'Search news'), { end: [spark(), avatar()] }) }), { h: 320 }),
      fig(19, 'Con otro color contrasta mejor con lo que la rodea.', 'It can use a brighter surface for improved contrast.', () => top(seekBar(tr('Buscar en el correo', 'Search mail'), { bright: true, inside: spark(), end: [avatar()], style: 'background: transparent' }), card(row([face('S', 32), face('T', 24, 'primary'), col([tx('body-medium', 'So Duri, Thea Schöder'), mute('label-medium', '11:41')], 0, wide), starBtn(false, { s: 'xs' })], 10) + row([tx('title-medium', tr('Novedades del proyecto', 'Recent project updates')), tag('3')], 8, 'padding-block-start: 10px') + mute('body-medium', tr('Ya hay fecha para la entrega. Os cuento los cambios.', 'There’s a date for the release. Here’s what changed.')), { v: 'elevated', style: 'padding: 14px; box-shadow: none; background: var(--mn-color-surface-bright)' }) + list([mails()[0]!, mails()[2]!].map((m) => li(m.who, { lead: face(m.face, 40), sup: m.subject })), { seg: true, white: true }), { bg: 'var(--mn-color-surface-container-high)', gap: 6, pad: '8px' }), { h: 360 }),
    ),
    part(
      'Contenedor',
      'Container',
      yes(21, 'Con las esquinas rectas.', 'Use straight corners.', () => trails(), { dark: true, h: 330 }),
      no(22, 'Curvas no: parece que se puede desplegar.', 'Don’t use curved shapes: they imply that it can expand.', () => trails({ style: 'border-radius: 0 0 32px 32px' }), { dark: true, h: 330 }),
      yes(23, 'La altura por defecto deja leer bien.', 'Default heights ensure readability.', () => trails(), { h: 330 }),
      no(24, 'No la hagas más baja.', 'Don’t make it shorter than its default height.', () => trails({ short: true }), { h: 330 }),
      fig(25, 'En la pequeña, un logotipo puede ocupar el sitio del texto.', 'An image logo can replace all text in a small app bar.', () => top(appBar('<span style="font: 700 24px serif">The Fortnightly</span>', { center: true, end: [save({ on: false })] }), pic('artisanBread', { h: 260, r: 20 })), { h: 320 }),
    ),
    part(
      'Título y subtítulo',
      'Headline and subtitle',
      yes(27, 'Si el título es largo, usa la mediana o la grande, en dos líneas como mucho.', 'If the headline is long, use a medium or large flexible app bar and wrap it to two lines maximum.', () => top(appBar(trip(), { v: 'medium', end: tripIcons(), style: TONE }), tripPhotos(), { w: 380 }), { h: 440 }),
      no(28, 'No partas el texto en una pequeña.', 'Don’t wrap text in a small app bar.', () => top(appBar(trip(), { end: tripIcons(), style: TONE }).replace('class="mn-app-bar-title"', 'class="mn-app-bar-title" style="white-space: normal; font-size: 18px; line-height: 22px"'), tripPhotos(), { w: 380 }), { h: 440 }),
      fig(29, 'Cada barra tiene su tamaño de título, al inicio o centrado.', 'Each app bar has its headline style, aligned or centered.', () => `<div style="display: grid; grid-template-columns: repeat(2, minmax(300px, 1fr)); gap: 16px; inline-size: calc(100% - 32px); min-inline-size: 616px; max-inline-size: 680px">${pair('1', () => seekBar(tr('Cuerpo grande', 'Body Large'), { end: [avatar()] }))}${pair('2', (center) => appBar(tr('Título grande', 'Title Large'), { center, end: barIcons('calendar') }))}${pair('3', (center) => appBar(tr('Titular mediano', 'Headline Medium'), { v: 'medium', center, end: barIcons('search', 'calendar') }))}${pair('4', (center) => appBar(tr('Destacado', 'Display Small'), { v: 'large', center, end: barIcons('search', 'calendar') }))}</div>`, { dark: true, h: 560 }),
      fig(30, 'El subtítulo crece con ella.', 'The subtitle grows with it.', () => loose([appBar(tr('Título grande', 'Title Large'), { center: true, sub: tr('Etiqueta mediana', 'Label Medium'), end: barIcons('calendar') }), appBar(tr('Titular mediano', 'Headline Medium'), { v: 'medium', center: true, sub: tr('Etiqueta grande', 'Label Large'), end: barIcons('search', 'calendar') }), appBar(tr('Destacado', 'Display Small'), { v: 'large', center: true, sub: tr('Título mediano', 'Title Medium'), end: barIcons('search', 'calendar') })], 420), { dark: true, h: 520 }),
    ),
    part(
      'Iconos',
      'Icon buttons',
      fig(31, 'El más usado a la izquierda y el menos usado a la derecha.', 'Put the most used actions on the left and least used on the right.', () => top(appBar(tr('Segunda mano', 'Thrift stores in LA'), { end: tripIcons() }), pic('portraitStudio2', { h: 260, r: 20 })), { h: 300 }),
      yes(32, 'Iconos rellenos para acciones claras.', 'Use filled icons for clear, visible actions.', () => thrift(false), { h: 300 }),
      care(33, 'Con contorno, si hace falta o si se pueden activar.', 'Outlined icons can be used as needed, or for toggle buttons.', () => thrift(true), { h: 300 }),
      fig(37, 'De derecha a izquierda, todo se refleja.', 'The layout is mirrored for right-to-left languages.', () => phone(map(260), { at: 'top', w: 400, pad: '8px 16px', top: appBar('התנדבות בתחום האימוץ', { v: 'medium', end: [ib('יומן', G.calendar), ib('שמירה', G.bookmark)] }) }).replaceAll('of-map"', 'of-map" data-round'), { rtl: true, h: 340 }),
    ),
    part(
      'Al desplazarse',
      'Scrolling',
      fig(38, 'La pequeña se llena de color.', 'The small one fills with contrasting color.', () => top(appBar(tr('Lo más leído', 'Top Stories'), { end: barIcons('more'), a: 'data-of-behavior="elevate"' }), mute('label-large', tr('Miércoles, 21 de octubre', 'Wed, October 21')) + pic('botanicalStudio', { h: 170, r: 40 }) + tx('title-large', tr('Las setas que comen residuos y podrían limpiar el mundo', 'Nuclear-Waste Eating Mushrooms That Will Clean Up the World')) + mute('body-medium', tr('Ciencia · hace 1 hora', 'Science · 1 hour ago')) + pic('mountainDawn', { h: 170, r: 24 }) + tx('title-large', tr('El pueblo que solo cierra los lunes', 'The town that only closes on Mondays')) + pic('desertDunes', { h: 170, r: 24 }), { scroll: true, w: 360 }), { wide: false, h: 420 }),
      fig(42, 'La mediana y la grande encogen hasta ser una pequeña. Pruébalo.', 'Medium and large ones compress into a small app bar. Try it.', () => top(appBar(tr('Resumen del 12 al 19 de junio', 'Recap from June 12–19'), { v: 'medium', end: barIcons('search', 'fav'), a: 'data-of-behavior="compress"' }).replace('<span style="flex: 1"></span>', `<span class="mn-app-bar-title" aria-hidden="true">${tr('Resumen del 12 al 19 de junio', 'Recap from June 12–19')}</span>`), row([pic('alpineCamp', { w: 'auto', h: 170, r: 20, style: 'flex: 1.4' }), pic('concertStage', { w: 'auto', h: 170, r: 20, style: 'flex: 1' })], 8) + row([pic('portraitStudio1', { w: 'auto', h: 120, r: 60, style: 'flex: 1' }), pic('coastalSunset', { w: 'auto', h: 120, r: 20, style: 'flex: 1.4' })], 8) + pic('mountainDawn', { h: 190, r: 28 }) + row([pic('coffeePour', { w: 'auto', h: 170, r: 20, style: 'flex: 1' }), pic('forestTrail', { w: 'auto', h: 170, r: 20, style: 'flex: 1' })], 8), { scroll: true, w: 360, gap: 8 }), { wide: false, h: 420 }),
    ),
  ],
};
