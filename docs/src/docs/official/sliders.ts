import { barIcons } from './common.ts';
import { G, appBar, box, col, cover, field, free, hang, ib, icon, li, mute, phone, pic, row, slider, slider2, sw, tag, tone, tr, tx } from './kit.ts';
import { fig, yes, no, part, type OfficialGuide } from './types.ts';

const across = (extra = '') => `data-mn-min="0" data-mn-max="100" ${extra}`;
const up = (extra = '') => across(`data-mn-orientation="vertical" ${extra}`);
const centred = 'data-mn-mode="centered" data-mn-min="-100" data-mn-max="100"';
const ranged = 'data-mn-mode="range" data-mn-min="0" data-mn-max="100"';
const W = 'inline-size: 260px';
const TALL = 'block-size: 240px';
const volume = () => tr('Volumen', 'Volume');
const level = (label: string, path: string, value: number, ticks = false) =>
  col([row([icon(path, 24), tx('title-medium', label)], 14), slider2(label, across(`data-mn-value="${value}"${ticks ? ' data-mn-ticks data-mn-step="10"' : ''}`))], 2);
const beside = (label: string, path: string, value: number) => row([icon(path, 24), col([tx('title-medium', label), slider2(label, across(`data-mn-value="${value}"`))], 2, 'flex: 1')], 16);
/** One slider alone on the stage. */
const alone = (html: string) => free([html]);
const lamp = (title: string, path: string, body: string, o: { w?: number } = {}) => phone(col([`<span style="display: grid; opacity: calc(0.35 + var(--of-light, 60) / 150)">${icon(path, 32)}</span>`, tx('headline-small', title)], 6, 'align-items: center') + body, { at: 'top', w: o.w ?? 400, gap: 24, align: 'center', pad: '20px' });
const bright = 'filter: brightness(calc(0.45 + var(--of-light, 65) / 100 * 0.75))';

export const sliders: OfficialGuide = {
  slug: 'sliders',
  cover: () => cover('selection', phone(level(tr('Volumen de llamada', 'Call volume'), G.call, 50) + level(tr('Volumen de la alarma', 'Alarm volume'), G.alarm, 50, true) + level(tr('Volumen del tono', 'Ring volume'), G.notifications, 20) + level(tr('Volumen multimedia', 'Media volume'), G.music, 20), { at: 'mid', w: 420, pad: '24px', gap: 18 })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(1157, 'Sirven para elegir un valor de un rango, como el volumen.', 'Use sliders to pick a value from a range, like volume loudness.', () => phone(beside(tr('Volumen de llamada', 'Call volume'), G.call, 50) + beside(tr('Volumen de la alarma', 'Alarm volume'), G.alarm, 0) + beside(tr('Volumen del tono', 'Ring volume'), G.notifications, 30), { at: 'top', w: 440, pad: '16px 20px', gap: 14, top: appBar(tr('Sonido', 'Sound'), { end: barIcons('more') }) }), { h: 420, wide: false }),
      fig(1158, 'El cambio se ve al momento. Mueve el brillo.', 'Selection changes are immediate. Move the brightness.', () =>
        phone(tx('title-small', tr('Brillo', 'Brightness')) + slider2(tr('Brillo', 'Brightness'), across('data-mn-value="65" data-mn-size="m" data-of-tunes="light"')) + li(tr('Brillo automático', 'Adaptive brightness'), { still: true, end: sw(tr('Brillo automático', 'Adaptive brightness'), true, { bare: true, icons: 'selected' }), style: 'padding-inline: 0' }) + pic('mountainDawn', { h: 160, r: 20, style: bright }), { at: 'top', w: 440, pad: '16px 20px', top: appBar(tr('Pantalla', 'Display'), { end: barIcons('more') }) }), { h: 420, wide: false }),
      fig(1151, 'El valor cambia a lo largo del rango.', 'Sliders change values along a range.', () => lamp(tr('Luz del dormitorio', 'Bedroom Lights'), G.sun, slider2(tr('Luz', 'Light'), up('data-mn-value="70" data-mn-size="l" data-of-tunes="light"'), 'block-size: 250px', '', true)), { h: 460, wide: false }),
      fig(1153, 'Si está centrado, empieza en el medio y no en un extremo.', 'Centered sliders start from the middle instead of one end.', () => phone(pic('alpineCamp', { h: 250, r: 16, style: 'filter: brightness(calc(1 + var(--of-tone, -25) / 100 * 0.7))' }) + tx('title-large', tr('Brillo', 'Brightness'), 'padding-block-start: 12px') + slider2(tr('Brillo', 'Brightness'), `${centred} data-mn-value="-25" data-of-tunes="tone"`, '', '', true), { w: 440, pad: '20px 24px' }), { h: 460, dark: true, wide: false }),
      fig(1159, 'Normal, en horizontal.', 'Horizontal standard slider.', () => alone(slider2(volume(), across('data-mn-value="50"'), W)), { h: 220, wide: false, bg: 'dots' }),
      fig(1161, 'Centrado, en horizontal.', 'Horizontal centered slider.', () => alone(slider2(tr('Balance', 'Balance'), `${centred} data-mn-value="-50"`, W)), { h: 220, wide: false, bg: 'dots' }),
      fig(1160, 'Normal, en vertical.', 'Vertical standard slider.', () => alone(slider2(volume(), up('data-mn-value="50"'), TALL)), { h: 320, wide: false, bg: 'dots' }),
      fig(1162, 'Centrado, en vertical.', 'Vertical centered slider.', () => alone(slider2(tr('Balance', 'Balance'), `${centred} data-mn-orientation="vertical" data-mn-value="50"`, TALL)), { h: 320, wide: false, bg: 'dots' }),
      yes(1163, 'De rango, en horizontal.', 'Horizontal range slider.', () => alone(slider2(tr('Precio', 'Price'), `${ranged} data-mn-value-start="22" data-mn-value-end="60"`, W)), { h: 320, bg: 'dots' }),
      no(1164, 'El de rango cuesta más de entender: no lo pongas en vertical.', 'A range slider takes more effort: avoid using it in vertical orientation.', () => alone(slider2(tr('Precio', 'Price'), `${ranged} data-mn-orientation="vertical" data-mn-value-start="22" data-mn-value-end="60"`, TALL)), { h: 320, bg: 'dots' }),
    ),
    part(
      'Riel y valor',
      'Track and value',
      fig(1166, 'El riel enseña todo el rango. Cambia el tamaño del texto.', 'The track shows the available range. Change the font size.', () =>
        phone(tx('title-medium', tr('Tamaño del texto', 'Font size')) + slider2(tr('Tamaño del texto', 'Font size'), 'data-mn-min="0" data-mn-max="10" data-mn-step="1" data-mn-ticks data-mn-value="5" data-of-tunes="text"') + tx('title-medium', tr('Tamaño de la pantalla', 'Display size')) + slider2(tr('Tamaño de la pantalla', 'Display size'), 'data-mn-min="0" data-mn-max="10" data-mn-step="1" data-mn-ticks data-mn-value="10"') + `<span style="font-size: calc(11px + var(--of-text, 5) * 1.4px); line-height: 1.4">${tr('Así se verá el texto.', 'This is how text will look.')}</span>`, { at: 'top', w: 440, pad: '16px 24px', gap: 10, top: appBar(tr('Tamaño', 'Display size'), { end: barIcons('more') }) }), { h: 380 }),
      fig(1169, 'El valor puede salir mientras se mueve el tirador.', 'A value can appear while the handle is being pressed or dragged.', () => alone(slider2(volume(), across('data-mn-value="50"'), W, '', true)), { h: 280, wide: false, bg: 'dots' }),
      fig(1170, 'Con dos tiradores, solo sale en uno a la vez.', 'For range sliders, the value only appears on one handle at a time.', () => alone(slider2(tr('Precio', 'Price'), `${ranged} data-mn-value-start="50" data-mn-value-end="75"`, W, '', true)), { h: 280, wide: false, bg: 'dots' }),
      fig(1171, 'El valor también puede ir en un campo. Escríbelo ahí o mueve el tirador.', 'The value can also be in a text field. Type it there or move the handle.', () => row([mute('label-large', '0'), box(slider(volume(), 50, { a: 'data-of-tunes="amount"' }), 'inline-size: 260px'), mute('label-large', '100'), field(volume(), { v: 'filled', value: '50', type: 'number', a: 'min="0" max="100" data-of-tunes="amount"', style: 'inline-size: 104px' })], 14), { h: 200, bg: 'plain' }),
      fig(1172, 'Los puntos señalan cada valor posible.', 'Stop indicators show each available value.', () => alone(slider2(volume(), across('data-mn-step="10" data-mn-ticks data-mn-value="50"'), 'inline-size: 340px')), { h: 200, bg: 'dots' }),
      fig(1173, 'A los lados puede llevar menos y más, o texto. Funcionan.', 'Minus and plus icons, or text, can go on both sides. They work.', () => row([ib(tr('Menos', 'Less'), G.remove, { a: 'data-of-step="-"' }), slider2(volume(), across('data-mn-step="10" data-mn-ticks data-mn-value="50"'), 'inline-size: 320px'), ib(tr('Más', 'More'), G.add, { a: 'data-of-step="+"' })], 12), { h: 200, bg: 'plain' }),
    ),
    part(
      'Icono dentro',
      'Inset icon',
      yes(1176, 'El icono se cambia de lado según el tirador.', 'Inset icons change placement based on the handle.', () => col([slider2(volume(), across('data-mn-size="m" data-mn-value="50"'), W, G.volumeUp), slider2(volume(), across('data-mn-size="m" data-mn-value="0"'), W, G.volumeOff)], 48), { h: 300, bg: 'dots' }),
      no(1177, 'No pongas icono en rieles de menos de 40dp.', 'Don’t use an inset icon with tracks under 40dp.', () => alone(`<span class="of-hang">${slider2(volume(), across('data-mn-value="0"'), W)}<span class="of-spill" aria-hidden="true">${icon(G.volumeOff, 24)}</span></span>`), { h: 300, bg: 'dots' }),
      no(1178, 'Ni en uno centrado.', 'Don’t use an inset icon on a centered slider.', () => alone(`<span class="of-hang">${slider2(tr('Contraste', 'Contrast'), `${centred} data-mn-size="m" data-mn-value="-50"`, W)}<span class="of-spill" aria-hidden="true">${icon(G.tune, 24)}</span></span>`), { h: 260, bg: 'dots' }),
      no(1179, 'Ni en uno de rango.', 'Don’t use an inset icon on a range slider.', () => alone(`<span class="of-hang">${slider2(tr('Precio', 'Price'), `${ranged} data-mn-size="m" data-mn-value-start="22" data-mn-value-end="60"`, W)}<span class="of-spill" aria-hidden="true">${icon(G.card, 24)}</span></span>`), { h: 260, bg: 'dots' }),
    ),
    part(
      'Orientación y tamaño',
      'Orientation and size',
      fig(1174, 'En horizontal.', 'In horizontal orientation.', () => alone(slider2(volume(), across('data-mn-size="m" data-mn-value="50"'), W)), { h: 320, wide: false, bg: 'dots' }),
      fig(1175, 'En vertical.', 'In vertical orientation.', () => alone(slider2(volume(), up('data-mn-size="m" data-mn-value="50"'), TALL)), { h: 320, wide: false, bg: 'dots' }),
      fig(1180, 'Cinco tamaños: XS 16dp, S 24dp, M 40dp, L 56dp y XL 96dp.', 'Five sizes: XS 16dp, S 24dp, M 40dp, L 56dp and XL 96dp.', () => col((['xs', 's', 'm', 'l', 'xl'] as const).map((s) => row([`<span style="inline-size: 44px">${tag(s.toUpperCase(), 'secondary')}</span>`, slider2(`${volume()} ${s.toUpperCase()}`, across(`data-mn-size="${s}" data-mn-value="50"`), 'inline-size: 320px')], 16)), 16), { h: 500, bg: 'plain' }),
      fig(1181, 'El XL es para lo más importante de la página.', 'XL sliders should be the focus of the page.', () => lamp(tr('Salón', 'Living Room'), G.home, slider2(tr('Temperatura', 'Temperature'), 'data-mn-min="50" data-mn-max="90" data-mn-orientation="vertical" data-mn-value="72" data-mn-size="xl"', "block-size: 280px; --of-unit: '°'", '', true), { w: 440 }), { h: 500 }),
    ),
  ],
};
