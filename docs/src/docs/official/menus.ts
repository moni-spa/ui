import { chipMenu, mapPage, places, sports, story } from './common.ts';
import { G, type MenuItem, UNDER, UNDER_END, appBar, badge, box, btn, burger, chip, chips, col, cover, divider, duo, fab, face, field, free, grow, hang, ib, icon, menu, mute, panel, phone, pic, pickField, rail, row, sheet, split, tag, tile, tone, tr, tx, veil } from './kit.ts';
import type { PhotoMediaKey } from '../media.ts';
import { fig, yes, care, part, type OfficialGuide } from './types.ts';

type Entry = Parameters<typeof menu>[0][number];
const arrow = () => icon(G.chevronRight, 18);
/** Row that opens another menu. */
const into = (t: string, name: string, i?: string, open = false): MenuItem => ({ t, ...(i ? { i } : {}), end: arrow(), a: `data-of-open="${name}" aria-haspopup="menu" aria-expanded="${open}"` });

const contactMenu = () => [
  { t: tr('Deshacer', 'Revert'), end: icon(G.undo, 20) },
  { t: tr('Eliminar', 'Delete'), end: icon(G.delete, 20) },
  { t: tr('Ajustes', 'Settings'), end: icon(G.settings, 20) },
  { t: tr('Ayuda', 'Help & feedback'), end: icon(G.help, 20) },
];
const contact = (o: { w?: number } = {}) =>
  phone(pic('portraitStudio1', { h: '100%', r: 28 }), {
    at: 'top',
    w: o.w ?? 400,
    pad: '4px 16px 0',
    top: appBar(tr('Contacto', 'New contact'), {
      style: 'z-index: 4; overflow: visible',
      end: [btn(tr('Guardar', 'Save')), hang(ib(tr('Más opciones', 'More options'), G.moreVert, { a: 'data-of-open="more" aria-haspopup="menu" aria-expanded="true"' }), menu(contactMenu(), { v: 'vibrant', w: 190, panel: 'more', style: UNDER_END }))],
    }),
  });

const names = (n: number) => Array.from({ length: n }, (_, i) => tr(`Opción ${i + 1}`, `Item ${i + 1}`));
const editMenu = (o: Parameters<typeof menu>[1] = {}) =>
  menu(
    [
      [{ t: tr('Deshacer', 'Undo'), end: icon(G.undo, 20) }, { t: tr('Rehacer', 'Redo'), end: icon(G.redo, 20), a: 'aria-disabled="true"' }],
      [{ t: tr('Cortar', 'Cut'), end: icon(G.cut, 20) }, { t: tr('Copiar', 'Copy'), end: icon(G.copy, 20) }, { t: tr('Pegar', 'Paste'), end: icon(G.paste, 20) }],
    ],
    { w: 170, ...o },
  );
const reading = (lit: string) =>
  tx('body-large', tr('El pesto alla genovese nació en Génova, la capital de Liguria. Lleva piñones, albahaca, sal, ajo machacado y un queso curado.', 'Pesto alla genovese originated in Genoa, the capital of Liguria. It has pine nuts, basil, salt, crushed garlic and a hard cheese.')) +
  tx('body-large', `<span class="of-lit-text">${lit}</span> ${tr('Uno era el moretum, una pasta verde de ajo, sal, queso, hierbas, aceite y vinagre que se machacaba en un mortero.', 'One was moretum, a green paste of garlic, salt, cheese, herbs, oil and vinegar, pounded in a mortar.')}`) +
  story(5).split('</span>').slice(2).join('</span>');
const legend = () => tr('Se cree que tiene dos antepasados que vienen de la antigua Roma.', 'Pesto is thought to have two predecessors from ancient Rome.');

const spacing = () => [tr('Sencillo', 'Single'), '1,15', tr('Doble', 'Double'), tr('Propio: 1,2', 'Custom: 1.2')];
/** Text editor with its Format menu and a submenu open. */
const editor = (side: 'below' | 'beside') => {
  const top = ([[tr('Insertar', 'Insert')], [tr('Formato', 'Format')], [tr('Herramientas', 'Tools')], [tr('Tablas', 'Tables')], [tr('Ayuda', 'Help')]] as const).map(([t]) => btn(t, { v: 'text', s: 'xs' }));
  const items: Entry[] =
    side === 'below'
      ? [{ t: tr('Tachado', 'Strikethrough'), i: G.strike, end: '⌘⇧X' }, { t: tr('Superíndice', 'Superscript'), i: G.superscript, end: '⌘.' }, { t: tr('Subíndice', 'Subscript'), i: G.subscript, end: '⌘,' }, '-', { t: tr('Alinear', 'Align'), i: G.alignLeft }, into(tr('Interlineado', 'Line spacing'), 'sub', G.lineSpacing, true), { t: tr('Listas', 'List options'), i: G.bullets }, '-', { t: tr('Borrar formato', 'Clear formatting'), i: G.eraser, end: '⌘/' }]
      : [{ t: tr('Texto', 'Text'), i: G.bold }, { t: tr('Alinear', 'Align & indent'), i: G.alignLeft }, into(tr('Interlineado', 'Line spacing'), 'sub', G.lineSpacing, true), '-', { t: tr('Tabla', 'Table'), i: G.table }, { t: tr('Imagen', 'Image'), i: G.image }, { t: tr('Bordes', 'Borders & lines'), i: G.remove }, '-', { t: tr('Borrar formato', 'Clear formatting'), i: G.eraser, end: '⌘/' }];
  const sub = menu([...spacing().map((t, i) => ({ t, on: i === 3, one: true })), '-', { t: tr('Espacio antes', 'Add space before') }, { t: tr('Espacio después', 'Add space after') }, '-', { t: tr('Otro interlineado…', 'Custom spacing…') }], { w: 210, panel: 'sub', style: `position: absolute; z-index: 6; inset-inline-start: 226px; inset-block-start: ${side === 'below' ? 208 : 92}px` });
  return phone(reading(legend()), {
    w: 700,
    at: 'mid',
    pad: '16px 28px',
    top: box(
      row([top[0]!, hang(btn(tr('Formato', 'Format'), { v: 'text', s: 'xs', a: 'data-of-open="format" aria-haspopup="menu" aria-expanded="true"' }), menu(items, { w: 228, panel: 'format', style: UNDER }) + box(sub, 'position: absolute; inset-block-start: 36px; inset-inline-start: 0')), ...top.slice(2)], 2) +
        row([ib(tr('Cortar', 'Cut'), G.cut, { s: 'xs' }), ib(tr('Quitar formato', 'Clear'), G.cancelOutline, { s: 'xs' }), ...([[tr('Negrita', 'Bold'), G.bold], [tr('Cursiva', 'Italic'), G.italic], [tr('Subrayado', 'Underline'), G.underline], [tr('Lista', 'List'), G.bullets], [tr('Alinear', 'Align'), G.alignLeft]] as const).map(([l, p], i) => ib(l, p, { s: 'xs', on: i === 0 }))], 6, 'justify-content: flex-end; padding: 6px 12px; border-radius: 24px; background: var(--mn-color-surface-container)'),
      'position: relative; z-index: 4; display: flex; flex-direction: column; gap: 6px; padding: 10px 20px 0',
    ),
  });
};

const recipes = () => ([['matchaCeremonial', tr('Obleas caseras para dumplings', 'Homemade Dumpling Wrappers')], ['artisanBread', tr('Pan con corteza sencilla', 'Simple Crusted Bread')], ['ceramicMug', tr('La receta más difícil que harás', 'The Most Complicated Recipe You’ll Make')]] as const);
const recipeRow = (i: number) => { const [p, name] = recipes()[i]!; return row([pic(p, { w: 72, h: 72, r: 14 }), col([mute('label-medium', tr('Receta', 'Recipe')), tx('title-medium', name)], 2)], 14); };

const phoneKinds = (): MenuItem[] => [{ t: tr('Trabajo', 'Business'), i: G.work }, { t: tr('Móvil', 'Mobile'), i: G.mobile }, { t: tr('Casa', 'Home'), i: G.home }];
const airports = () => ['San Antonio, TX', 'San Diego, CA', 'San Francisco, CA', 'Cabo San Lucas, MX', tr('San Sebastián, España', 'San Sebastián, Spain'), 'South San Francisco, CA'];
const diets = () => [tr('Sin gluten', 'Gluten-free'), 'Kosher', tr('Sin frutos secos', 'Nut-free'), tr('Vegana', 'Vegan'), tr('Vegetariana', 'Vegetarian')];

export const menus: OfficialGuide = {
  slug: 'menus',
  cover: () => cover('selection', contact()),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(818, 'Los colores vivos destacan la opción elegida.', 'Vibrant colors help selected menu items stand out.', () => box(pickField(tr('Etiqueta', 'Label'), names(3), 1, { open: true, w: 240 }), 'align-self: flex-start; padding-block-start: 48px'), { h: 330 }),
      fig(821, 'El estilo vivo es más expresivo; el normal, más práctico.', 'The vibrant color style is more expressive, and the standard one is more utilitarian.', () =>
        duo(
          phone(row([face(2, 40), col([tx('title-small', 'Sofia Sacchi'), mute('body-small', tr('hace 10 min', '10 min ago'))], 0), grow], 12) + tx('body-large', tr('Acabo de ver que la cabaña está libre este finde. ¿Vamos?', 'I just saw the cabin is free this weekend. Shall we go?')) + pic('alpineCamp', { h: 170, r: 20 }), {
            at: 'top', w: 300, bg: 'var(--mn-color-surface)', a: 'data-mn-scheme="dark"',
            top: appBar(tr('La cabaña', 'Our cabin'), { style: 'z-index: 4; overflow: visible', end: [hang(ib(tr('Más opciones', 'More options'), G.moreVert, { a: 'data-of-open="mail" aria-haspopup="menu" aria-expanded="true"' }), menu([{ t: tr('Destacar', 'Add to favorites'), end: icon(G.star, 20) }, { t: tr('Compartir', 'Share'), end: icon(G.share, 20) }, { t: tr('Imprimir', 'Print'), end: icon(G.print, 20) }], { v: 'vibrant', w: 180, panel: 'mail', style: UNDER_END }))] }),
          }),
          phone(`<div class="of-col" data-of-context="text" style="gap: 12px">${reading(legend())}</div>${editMenu({ panel: 'text', style: 'position: absolute; z-index: 5; inset-block-start: 88px; inset-inline-start: 130px' })}`, { at: 'top', w: 340, status: false, pad: '24px' }),
          20,
        ), { h: 420 }),
      fig(822, 'En la web, un menú puede abrir otro.', 'On web, menus can open submenus.', () => editor('below'), { h: 610, bg: 'plain' }),
      fig(823, 'Aparece por delante de todo lo demás.', 'Menus appear in front of all other UI elements.', () =>
        phone(`<div class="of-col" data-of-context="text" style="gap: 12px">${reading(legend())}</div>${editMenu({ panel: 'text', style: 'position: absolute; z-index: 5; inset-block-start: 20px; inset-inline-end: 34px' })}`, { w: 660, pad: '20px 28px', float: fab(tr('Editar', 'Edit'), G.edit, { v: 'primary-container', s: 'm' }) }), { h: 330 }),
    ),
    part(
      'Grupos',
      'Groups',
      fig(824, 'Agrupar las opciones ayuda a leerlas: menú normal y menú con grupos.', 'Items can be grouped to be more scannable: standard and grouped menu.', () =>
        free([menu(names(4).map((t, i) => ({ t, on: i === 1, one: true })), { w: 180 }), menu([names(5).slice(0, 3).map((t, i) => ({ t, on: i === 1, one: true })), names(5).slice(3)], { w: 180 })], 72, 'align-items: center'), { h: 340, bg: 'dots' }),
      fig(828, 'Los huecos separan las opciones con formas expresivas.', 'Gaps separate menu items using expressive shapes.', () =>
        free(([undefined, 'vibrant'] as const).map((v) => {
          const [a, b, c, d, e] = names(5) as [string, string, string, string, string];
          return menu([[{ t: a }, { t: b, on: true }, { t: c, end: arrow() }], [{ t: d, end: '⌘C' }, { t: e }]], { w: 200, ...(v ? { v } : {}) });
        }), 56, 'align-items: center'), { h: 340, bg: 'dots' }),
      fig(829, 'Los divisores las separan en los menús de la web.', 'Dividers separate menu items on web.', () => menu([{ t: tr('Vista previa', 'Preview'), i: G.visibility }, { t: tr('Compartir', 'Share'), i: G.personAdd }, { t: tr('Copiar enlace', 'Get link'), i: G.link }, '-', { t: tr('Quitar', 'Remove'), i: G.delete }, { t: tr('Descargar', 'Download'), i: G.download }], { w: 210 }), { h: 320, bg: 'dots' }),
      care(831, 'Cambia el contenido de una fila solo si sigue siendo accesible y fácil de usar.', 'Reserve slots for uses that keep the menu accessible and functional.', () =>
        menu(([[G.shirt, tr('Ropa', 'Apparel'), tr('Tendencias y estilos', 'Latest trends & styles')], [G.shoe, tr('Calzado', 'Footwear'), tr('Mejora tu paso', 'Step up your game')], [G.watch, tr('Accesorios', 'Accessories'), tr('Completa tu look', 'Finish your look today')]] as const).map(([path, t, sup], i) => ({ t: `<span class="of-slot">${tile(path, 40, 'secondary', '50%')}<span><span class="of-row" style="gap: 6px">${t}${i ? '' : badge(tr('Rebajas', 'Sale'), { pos: false })}</span><span class="mn-body-medium" style="color: var(--mn-color-on-surface-variant)">${sup}</span></span></span>` })), { w: 260 }), { h: 320 }),
      fig(827, '«Rehacer» se apaga cuando no hay nada que rehacer.', 'The Redo action is disabled when it isn’t available.', () =>
        phone(`<div class="of-col" data-of-context="text" style="gap: 12px">${reading(legend())}</div>${editMenu({ panel: 'text', style: 'position: absolute; z-index: 5; inset-block-start: 56px; inset-inline-start: 210px' })}`, { at: 'mid', w: 600, pad: '20px 28px' }), { h: 340, bg: 'dots' }),
    ),
    part(
      'Dónde aparece',
      'Placement',
      fig(825, 'Con clic derecho sale un menú con las acciones de ese contenido. Pruébalo sobre la noticia.', 'A context menu appears when right clicking. Try it on the story.', () => {
        const small = (title: string, meta: string, p: PhotoMediaKey) => box(row([col([tx('title-small', title), mute('body-small', meta)], 6, 'flex: 1'), pic(p, { w: 64, h: 64, r: 10 })], 10, 'align-items: flex-start'), 'padding: 14px; border-radius: 14px; background: var(--mn-color-surface-container-lowest)');
        return phone(
          row([
            box(pic('vinylTurntable', { h: 150, r: 12 }) + tx('title-large', tr('Por qué los botones triunfan en el directo', 'What Buttons Are Pushing When They Perform Live')) + mute('body-small', tr('Lo más leído · hace 1 h', 'Top news · 1 hour ago')), 'display: flex; flex-direction: column; gap: 12px; flex: 1.2; padding: 14px; border-radius: 14px; background: var(--mn-color-surface-container-lowest)', 'data-of-context="link"'),
            col([box(tx('title-small', tr('En directo: la asamblea', 'Live: the general assembly')), `padding: 12px 14px; border-radius: 14px; ${tone('tertiary')}`), small(tr('La revolución tranquila de la salud', 'The Quiet, Yet Powerful Healthcare Revolution'), tr('Diario · hace 1 h', 'Daily news · 1 hour ago'), 'portraitStudio2'), small(tr('Mercados y clima en una época de cambio', 'Stocks and Cryptocurrency in a Climate Change Era'), tr('Para ti · hace 2 h', 'For you · 2 hours ago'), 'modernPavilion')], 8, 'flex: 1'),
          ], 8, 'align-items: flex-start') + menu([{ t: tr('Abrir en otra ventana', 'Open in new window'), end: icon(G.openInNew, 20) }, { t: tr('Guardar enlace', 'Save link as'), end: icon(G.link, 20) }, { t: tr('Copiar dirección', 'Copy address'), end: icon(G.copy, 20) }, { t: tr('Inspeccionar', 'Inspect'), end: icon(G.code, 20) }], { w: 220, panel: 'link', style: 'position: absolute; z-index: 5; inset-block-start: 110px; inset-inline-start: 220px' }),
          { at: 'mid', w: 680, pad: '12px 12px 12px 0', bg: 'var(--mn-color-surface-container)', side: rail([[tr('Cuenta', 'Account'), G.person], [tr('Mundo', 'Global'), G.globe], [tr('Favoritos', 'Favorites'), G.star], [tr('Biblioteca', 'Library'), G.library]], 0, { style: 'padding-block-start: 16px' }) },
        );
      }, { h: 400 }),
      fig(833, 'El submenú va al lado de la opción que lo abre.', 'Position submenus to the side of the parent item.', () => editor('beside'), { h: 540, bg: 'plain' }),
      fig(834, 'En pantallas pequeñas, una hoja inferior puede hacer de menú.', 'A bottom sheet can replace a menu on smaller screens.', () =>
        phone(recipeRow(1) + recipeRow(2), {
          w: 400,
          over: veil(sheet(recipeRow(0) + divider() + row([btn(tr('Vista previa', 'Preview'), { v: 'tonal' }), btn(tr('Favorito', 'Add to favorites'), { v: 'tonal', i: G.favorite, on: false }), btn(tr('Copiar enlace', 'Copy link'), { v: 'tonal', i: G.link })], 8, 'overflow: auto hidden; scrollbar-width: none') + tx('title-medium', tr('Compartir', 'Share')) + row([face(1, 48), face(2, 48), face('M', 48), face('L', 48, 'primary'), face('Z', 48, 'secondary')], 16), { style: 'inline-size: 100%' }), { align: 'flex-end', pad: '0' }),
        }), { h: 420, wide: false }),
      fig(835, 'En pantallas grandes suele ir mejor un menú.', 'On large screens, a menu is often more appropriate than a bottom sheet.', () =>
        phone(chips([tr('Entre semana', 'Weeknight'), tr('Vegetariana', 'Vegetarian'), tr('Fácil', 'Easy')].map((t) => chip(t, { on: false }))) + [0, 1, 2].map((i) => `<button type="button" class="of-pickrow"${i ? '' : ' data-of-open="recipe" aria-haspopup="menu" aria-expanded="true"'} style="padding: 8px; border: 0; border-radius: 16px; color: inherit; font: inherit; text-align: start; cursor: pointer; background: ${i ? 'none' : 'var(--mn-color-surface-container-high)'}">${recipeRow(i)}</button>`).join('') + menu([{ t: tr('Vista previa', 'Preview'), end: icon(G.visibility, 20) }, { t: tr('Compartir', 'Share'), end: icon(G.share, 20) }, { t: tr('Favorito', 'Add to favorites'), end: icon(G.favorite, 20) }, { t: tr('Copiar enlace', 'Copy link'), end: icon(G.link, 20) }], { v: 'vibrant', w: 200, panel: 'recipe', style: 'position: absolute; z-index: 5; inset-block-start: 90px; inset-inline-start: 150px' }), { at: 'mid', w: 420, gap: 8 }), { h: 420, wide: false }),
    ),
    part(
      'Cómo se abre',
      'Appearing',
      fig(837, 'Desde un botón dividido.', 'From a split button.', () =>
        phone(tx('display-small', tr('Ideas para regalar', 'My Gift Ideas'), 'font-family: cursive; color: var(--mn-color-primary); text-align: center; padding-block-start: 130px'), {
          at: 'top', w: 480, status: false, pad: '12px 20px',
          top: box(row([ib(tr('Comentarios', 'Comments'), G.note), ib(tr('Vídeo', 'Video'), G.videocam), grow, hang(`<span class="mn-split-button" data-mn-variant="filled" data-mn-size="s"><button type="button" class="mn-button">${icon(G.present, 20)}<span>${tr('Presentar', 'Slideshow')}</span></button><button type="button" class="mn-button" data-of-open="show" aria-haspopup="menu" aria-expanded="true" aria-label="${tr('Más formas de presentar', 'More ways to present')}">${icon(G.chevronDown, 20)}</button></span>`, menu([{ t: tr('Vista del presentador', 'Open presenter view'), i: G.note }, { t: tr('Desde el principio', 'Start from beginning'), i: G.skipPrevious }, { t: tr('Presentar', 'Start slideshow'), i: G.playCircle }], { w: 220, panel: 'show', style: UNDER_END })), ib(tr('Compartir', 'Share'), G.personAdd, { v: 'tonal' })], 8), 'position: relative; z-index: 4; padding: 18px 20px 6px'),
        }), { h: 320, wide: false }),
      fig(839, 'Desde un campo de texto.', 'From a text field.', () =>
        phone(row([field(tr('Nombre', 'First name'), { v: 'filled', value: 'Ping', style: 'flex: 1' }), field(tr('Apellido', 'Last name'), { v: 'filled', value: 'Qiang', style: 'flex: 1' })], 12) + row([field(tr('Teléfono', 'Phone'), { v: 'filled', value: '555 0142', style: 'flex: 1' }), pickField(tr('Tipo', 'Phone type'), phoneKinds(), 1, { v: 'filled', w: 190, open: true })], 12, 'position: relative; z-index: 3') + field(tr('Dirección', 'Address'), { v: 'filled', value: '18 Grattan Street' }) + pickField(tr('Estado', 'State'), ['CA', 'NY', 'TX'], 0, { v: 'filled', w: 130 }), { at: 'mid', w: 460, gap: 16, pad: '24px' }), { h: 320, wide: false }),
      fig(840, 'Desde un chip de filtro.', 'From a filter chip.', () => mapPage(tr('Rutas', 'Trail selector'), [ib(tr('Filtros', 'Filters'), G.filterList, { s: 'xs' }), chipMenu(tr('Caminar', 'Walking'), sports(1), { on: true, open: true, shows: true, name: 'sport' }), chipMenu(tr('Tiempo', 'Time'), ['30 min', '1 h', '2 h'], { w: 120 })], { close: true }), { h: 420, wide: false }),
      fig(843, 'Al escribir, solo quedan las opciones que coinciden.', 'As a person types, the options filter to match the input.', () => {
        const places = airports();
        return phone(row([hang(field(tr('¿Desde dónde?', 'Where from?'), { value: 'San', a: 'role="combobox" autocomplete="off" aria-haspopup="menu" data-of-search="from" data-of-shows="from"', lead: icon(G.flight, 22), style: 'inline-size: 100%' }), menu(places.map((t) => ({ t, on: false, one: true })), { w: 230, panel: 'from', style: UNDER }), 'inline-size: 200px'), field(tr('¿Adónde?', 'Where to?'), { style: 'flex: 1' })], 10, 'position: relative; z-index: 3') + row([chip(tr('Ida y vuelta', 'Round trip'), { on: true }), chip(tr('Varios destinos', 'Multi-city'), { on: false })], 8) + row((['coastalSunset', 'concertStage'] as const).map((p) => pic(p, { w: 'auto', h: 170, r: 16, style: 'flex: 1' })), 10), { at: 'top', w: 420, top: appBar(tr('Reservar vuelos', 'Book flights'), { lead: burger() }) });
      }, { h: 420, wide: false }),
      fig(845, 'El icono abre el menú y no cambia al elegir.', 'Tapping the icon opens the menu. Choosing an option doesn’t change the icon.', () =>
        phone(tx('headline-small', tr('Mis archivos', 'My files')) + divider() + ([['01/12', tr('Fotos', 'Photos')], ['01/17', tr('Recetas', 'Recipes')], ['01/28', tr('Trabajo', 'Work')], ['12/22', tr('Documentos', 'Documents')], ['09/19', tr('Apuntes', 'Sketches')]] as const).map(([date, name], i) => row([tx('body-large', name), grow, mute('body-small', date), hang(ib(`${tr('Opciones de', 'Options of')} ${name}`, G.moreVert, { a: `data-of-open="file${i}" aria-haspopup="menu" aria-expanded="${i === 0}"` }), menu([[{ t: tr('Vista previa', 'Preview'), i: G.visibility }, { t: tr('Compartir', 'Share'), i: G.personAdd, end: arrow() }, { t: tr('Copiar enlace', 'Get link'), i: G.link }], [{ t: tr('Quitar', 'Remove'), i: G.delete }]], { w: 200, panel: `file${i}`, hidden: i !== 0, style: `${i > 2 ? UNDER_END.replace('block-start', 'block-end') : UNDER_END}` }))], 8)).join(''), { w: 400, at: 'full', gap: 6, pad: '8px 20px' }), { h: 460, wide: false }),
      fig(846, 'Se puede elegir una opción o varias.', 'Menus can be single- or multi-select.', () => box(free([pickField(tr('Dieta', 'Diet'), diets(), 2, { open: true, w: 230 }), pickField(tr('Dieta', 'Diet'), diets(), [2, 3], { open: true, w: 230 })], 56), 'align-self: flex-start; inline-size: 100%; padding-block-start: 32px', 'data-of-fit'), { h: 370, bg: 'dots' }),
      fig(848, 'La densidad va de 0 a -3.', 'Density of menus from 0 to -3.', () => free([0, -1, -2, -3].map((n) => col([tag(String(n), 'secondary'), menu([{ t: tr('Ítem 1', 'Item 1'), i: G.visibility }, { t: tr('Ítem 2', 'Item 2'), i: G.copy, end: '⌘C' }, { t: tr('Ítem 3', 'Item 3'), i: G.edit, end: arrow() }], { w: 156, style: `position: static; --mn-density: ${n}` })], 14, 'align-items: center; flex-shrink: 0')), 10, 'align-items: flex-start; flex-wrap: nowrap'), { h: 280, bg: 'plain' }),
      yes(852, 'Una opción apagada puede recibir el foco. Muévete con las flechas.', 'Disabled menu items can receive focus. Move with the arrow keys.', () => menu([{ t: tr('Vista previa', 'Preview'), i: G.visibility }, { t: tr('Compartir', 'Share'), i: G.personAdd, a: 'aria-disabled="true" data-of-ring' }, { t: tr('Copiar enlace', 'Get link'), i: G.link }], { w: 220 }), { h: 300, bg: 'dots' }),
    ),
  ],
};
