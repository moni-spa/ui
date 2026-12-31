import { barIcons } from './common.ts';
import { G, UNDER, appBar, box, btn, calendar, clockPick, col, cover, dateInput, done, field, flip, free, grow, hang, ib, icon, menu, more, numbers, panel, phone, pic, play, row, seg, sheet, sw, tablet, timeWheels, tone, tr, tx, uid, veil, wheel } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

type PhoneOptions = Parameters<typeof phone>[1];
const PAGE = 'var(--mn-color-surface-container-high)';
/** Rows of a settings page, one block under another. */
const pane = (...lines: readonly string[]) => box(lines.map((l) => box(l, 'padding: 8px 14px; border-radius: 6px; background: var(--mn-color-surface-container-low)')).join(''), 'display: flex; flex-direction: column; gap: 2px; flex-shrink: 0; border-radius: 20px; overflow: hidden');
const line = (path: string, label: string, end = '') => row([path ? icon(path, 20) : '', tx('body-large', label), grow, end], 14, 'min-block-size: 40px');
/** Value of a row; `name` ties it to the picker that changes it. */
const value = (text: string, name = '', panel = '') => btn(name ? `<span data-of-heard="${name}">${text}</span>` : text, { v: 'tonal', s: 'xs', style: 'background-color: var(--mn-color-surface-container-high); color: var(--mn-color-on-surface)', ...(panel ? { a: `data-of-open="${panel}" aria-expanded="true"` } : {}) });
const keys = () => ib(tr('Escribir', 'Type'), G.keyboard, { s: 'xs', a: 'data-of-write' });
const friday = () => tr('Vie, 4 nov 2026', 'Fri, Nov 4, 2026');
const page = (body: string, o: PhoneOptions = {}) => phone(body, { at: 'mid', w: 400, pad: '14px', gap: 10, bg: PAGE, ...o });
const again = (name: string) => line(G.repeat, tr('Repetir', 'Recurring'), sw(name, false, { bare: true }));
/** One wide scroll field under its row. */
const wide = (label: string, items: readonly string[], index: number, name: string, says = '') => wheel(label, items, index, { style: 'inline-size: 100%; --_field-h: 112px', a: `data-of-says="${name}" ${says}` });

const start = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
/** Range picker that fills a phone. */
const trip = (o: { from?: string; to?: string } = {}, more: PhoneOptions = {}) =>
  phone(calendar({ range: true, from: o.from ?? '2026-08-17', to: o.to ?? '2026-08-23', head: tr('Ida - vuelta', 'Depart - Return dates'), actions: false, a: 'data-of-snugcal' }).replace('class="mn-date-picker"', 'class="mn-date-picker of-full-cal"'), {
    at: 'mid', w: 400, pad: '0', ...more,
    top: appBar('', { lead: ib(tr('Cerrar', 'Close'), G.close), end: [btn(tr('Guardar', 'Save'), { v: 'text' })], style: 'background: transparent' }),
  });
/** Field with its calendar under it. */
const docked = (o: { view?: 'months' | 'years'; label?: string; date?: string; text?: string; w?: number; at?: string; style?: string } = {}) => {
  const name = uid('day');
  return hang(
    field(o.label ?? tr('Fecha', 'Date'), { value: o.text ?? tr('17/08/2026', '08/17/2026'), a: `data-of-heard="${name}"`, help: tr('dd/mm/aaaa', 'MM/DD/YYYY'), end: ib(tr('Calendario', 'Calendar'), G.calendar, { a: `data-of-open="${name}" aria-expanded="true"` }), style: 'inline-size: 100%' }),
    calendar({ value: o.date ?? '2026-08-17', docked: true, w: o.w ?? 316, a: `data-of-panel="${name}" data-of-says="${name}"${o.view ? ` data-of-view="${o.view}"` : ''}`, style: `position: absolute; z-index: 5; inset-block-start: 80px; max-inline-size: calc(100cqi - 16px); inset-inline-start: ${o.at ?? 'calc(50% - min(158px, 50cqi - 8px))'}` }),
    `inline-size: 270px; ${o.style ?? ''}`,
  );
};
const top = (html: string, pad = 24) => box(html, `align-self: flex-start; inline-size: 100%; display: flex; justify-content: center; padding-block-start: ${pad}px`);
/** Modal picker with its two faces: calendar and field. */
const modal = (first: 'calendar' | 'field', o: { title?: string; day?: string; text?: string; head?: string } = {}) => {
  const name = uid('day');
  const month = calendar({ value: o.day ?? '2026-08-17', head: o.title ?? tr('Elige un día', 'Select date'), w: 316, a: `data-of-says="${name}"`, turn: true });
  const typed = dateInput({ name, ...(o.title ? { title: o.title } : {}), ...(o.text ? { value: o.text } : {}), ...(o.head ? { head: o.head } : {}) });
  return first === 'calendar' ? flip(month, typed) : flip(typed, month);
};

const week = () => row([tr('D', 'S'), tr('L', 'M'), tr('M', 'T'), tr('X', 'W'), tr('J', 'T'), tr('V', 'F'), tr('S', 'S')].map((t, i) => btn(t, { v: 'tonal', s: 'xs', on: i > 0 && i < 6, style: 'flex: 1; min-inline-size: 0; padding-inline: 0' })), 4);
const alarm = (extra = '') =>
  phone(pane(line(G.alarm, '7:10', sw('7:10', true, { bare: true, icons: 'selected' })), line(G.alarm, '8:30', sw('8:30', false, { bare: true, icons: 'selected' }))), {
    at: 'mid', w: 400, bg: PAGE,
    over: veil(sheet(timeWheels(7, 0) + week() + extra, { style: 'inline-size: 100%' }), { align: 'flex-end', pad: '0' }),
  });
const eventForm = () => pane(line(G.schedule, tr('Todo el día', 'All day'), sw(tr('Todo el día', 'All day'), false, { bare: true })), line('', tr('Empieza', 'Start'), value('7:00', 'when')), line('', tr('Termina', 'End'), value('8:00'))) + pane(line(G.globe, tr('Hora de Madrid', 'Pacific time')), line(G.repeat, tr('No se repite', 'Does not repeat'))) + pane(line(G.group, tr('Añadir personas', 'Add people')), line(G.videocam, tr('Videollamada', 'Video call')), line(G.place, tr('Añadir sitio', 'Add location'))) + pane(line(G.notifications, tr('30 minutos antes', '30 minutes before')));
const dialOver = (o: { h24?: boolean } = {}) => page(eventForm(), { over: veil(clockPick(o.h24 ? '20:00' : '7:00', { ...o, a: 'data-of-says="when"' }), { pad: '12px' }) });
const newEvent = (over: string) =>
  tablet(tx('headline-small', tr('Evento nuevo', 'New event')) + field(tr('Título', 'Event title'), { value: tr('Cumpleaños sorpresa de Ruichi', 'Ruichi’s Surprise Birthday Party') }) + field(tr('Sitio', 'Location'), { value: 'Cafe Isarfräulein', lead: icon(G.place, 22) }) + row([field(tr('Desde', 'From'), { value: tr('Mar, 26 sep', 'Tues, Sep 26'), lead: icon(G.calendar, 22), style: 'flex: 1' }), field(tr('Hasta', 'To'), { value: tr('Mar, 26 sep', 'Tues, Sep 26'), lead: icon(G.calendar, 22), style: 'flex: 1' })], 16) + row([field(tr('Empieza', 'Start'), { value: '19:00', a: 'data-of-heard="when"', style: 'flex: 1' }), field(tr('Termina', 'End'), { value: '23:00', style: 'flex: 1' })], 16), { w: 760, at: 'mid', pad: '28px', gap: 18, over });
const slots = () => ['17:45', '18:00', '18:15', '18:30', '18:45', '19:00', '19:15', '19:30', '19:45'];
const clocked = (t: string) => { const [h = 0, m = 0] = t.split(':').map(Number); return tr(t, `${h % 12 || 12}:${String(m).padStart(2, '0')} PM`); };

export const dateTimePickers: OfficialGuide = {
  slug: 'date-time-pickers',
  cover: () => cover('selection', trip()),
  sections: [
    part(
      'Fecha',
      'Date',
      fig(545, 'Anclado a su campo, en el escritorio. Elige un día y el campo se rellena.', 'Docked to its field, on desktop. Pick a day and the field fills in.', () =>
        tablet(row([field(tr('Teléfono', 'Phone'), { value: '889-3456', style: 'flex: 1' }), docked({ label: tr('Nacimiento', 'DOB'), date: '1979-08-18', text: tr('18/08/1979', '08/18/1979'), at: '0px', style: 'z-index: 3' })], 24, 'align-items: flex-start; padding-inline-end: 60px') + field(tr('Nombre', 'Name'), { value: 'Thea Schröder' }) + field(tr('Dirección', 'Address'), { value: '282 N Main St' }) + field(tr('Ciudad', 'City'), { value: 'Coeur d’Alene', style: 'inline-size: 260px' }), { w: 680, at: 'mid', pad: '24px', gap: 18 }), { h: 540 }),
      fig(547, 'Uno: anclado a un campo.', 'One: docked date picker.', () => top(docked()), { h: 580, wide: false, bg: 'dots' }),
      fig(548, 'Dos: en un diálogo. El lápiz cambia a escribir la fecha.', 'Two: modal date picker. The pencil switches to typing the date.', () => modal('calendar'), { h: 580, wide: false, bg: 'dots' }),
      fig(560, 'El mes se elige en una lista.', 'Month selection in the docked picker.', () => top(docked({ view: 'months' })), { h: 460, wide: false, bg: 'plain' }),
      fig(561, 'Y el año, también.', 'Year selection in the docked picker.', () => top(docked({ view: 'years' })), { h: 460, wide: false, bg: 'plain' }),
      fig(549, 'Tres: un diálogo para escribir la fecha.', 'Three: modal date input.', () => modal('field'), { h: 580, wide: false, bg: 'dots' }),
      yes(567, 'Úsalo de entrada si no hace falta ver el calendario, como en un cumpleaños.', 'For dates that don’t require a calendar view, it can be the default view.', () => modal('field', { title: tr('Fecha de nacimiento', 'Date of birth'), day: '1979-08-18', text: tr('18/08/1979', '08/18/1979'), head: tr('18 ago 1979', 'Aug 18, 1979') }), { h: 580, bg: 'dots' }),
      yes(568, 'En un formulario basta un campo que diga cómo escribirla.', 'In a form, a text field with a hint can prompt for dates.', () => phone([field(tr('Nombre', 'Name'), { value: 'Ping Qiang' }), field(tr('Fecha de nacimiento', 'Date of birth'), { ph: tr('dd/mm/aaaa', 'mm/dd/yyyy'), help: tr('Día, mes y año', 'Month, date, year'), a: 'inputmode="numeric"' }), field(tr('Dirección', 'Address'))].join(''), { at: 'mid', w: 380, gap: 16, pad: '20px 24px', top: appBar(tr('Tus datos', 'Passenger Information'), { v: 'medium', end: barIcons('attach', 'calendar', 'more') }) }), { h: 420 }),
      fig(564, 'Para un rango, toca el primer día y después el último.', 'For a range, tap the first day and then the last one.', () => trip({}, { at: 'top' }), { h: 640, wide: false }),
      fig(571, 'En el móvil puede ocupar toda la pantalla.', 'On mobile it can be full-screen.', () => trip({ from: '2026-08-05', to: '2026-08-14' }, { at: 'top' }), { h: 640, wide: false }),
      fig(573, 'Los días elegidos van rellenos; hoy, solo con el borde.', 'Selected dates are filled; today only has an outline.', () => {
        const now = new Date();
        const from = now.getDate() < 15 ? 17 : 3;
        const at = (d: number) => start(now.getFullYear(), now.getMonth() + 1, d);
        return calendar({ range: true, from: at(from), to: at(from + 6), head: tr('Ida - vuelta', 'Depart - Return dates'), w: 344 });
      }, { h: 600, wide: false }),
      no(576, 'No lo agrandes para llenar una pantalla mayor.', 'Don’t scale the date picker responsively to a larger size.', () => tablet(`${tx('headline-small', tr('Vuelos', 'Flights'))}${row([field(tr('Ida', 'Departing'), { value: tr('17 ago', 'Aug 17'), style: 'flex: 1' }), field(tr('Vuelta', 'Returning'), { value: tr('23 ago', 'Aug 23'), style: 'flex: 1' })], 16)}`, { w: 700, at: 'mid', over: veil(calendar({ value: '2026-08-17', head: tr('Elige un día', 'Select date'), w: 430 }), { pad: '16px' }) }), { h: 690, wide: true }),
    ),
    part(
      'Hora',
      'Time',
      fig(592, 'Tres formas de elegir la hora: con ruedas, escribiéndola o en el reloj.', 'Three ways to pick a time: scrolling, typing or on the dial.', () =>
        `<div class="of-trio">${phone(pane(line(G.alarm, '7:10', sw('7:10', true, { bare: true })), line(G.alarm, '8:30', sw('8:30', false, { bare: true }))), { at: 'full', w: 340, bg: PAGE, over: veil(sheet(timeWheels(7, 0) + week() + pane(line(G.calendar, tr('Próxima alarma', 'Upcoming alarm'), value(tr('Hoy', 'Today')))), { style: 'inline-size: 100%' }), { align: 'flex-end', pad: '0' }) })}${phone(pane(line(G.calendar, tr('Fecha', 'Date'), value(friday())), line(G.schedule, tr('Hora', 'Time'), value('07:00 AM', 'typed')), clockPick('7:00', { input: true, a: 'data-of-typed data-of-says="typed"' }).replace('class="mn-time-picker"', 'class="mn-time-picker of-inline"')) + pane(again(tr('Repetir', 'Recurring'))), { at: 'full', w: 340, pad: '12px', bg: PAGE, top: appBar(tr('Editar', 'Edit starter'), { style: 'background: transparent' }) })}${phone(eventForm(), { at: 'full', w: 340, pad: '12px', bg: PAGE, over: veil(clockPick('7:00', { a: 'data-of-says="when"' }), { pad: '8px' }) })}</div>`, { h: 480 }),
      fig(593, 'Las ruedas pueden ir dentro de la página.', 'Scroll time pickers can be used inline.', () => page(pane(line(G.calendar, tr('Fecha', 'Date'), value(friday())), line(G.schedule, tr('Hora', 'Time'), value('07:00 AM', 'alert')), timeWheels(7, 0, { name: 'alert' })) + pane(again(tr('Repetir', 'Recurring')))), { h: 340, dark: true, wide: false }),
      fig(595, 'O un selector para escribirla, con AM y PM.', 'Or an input time picker, with AM and PM.', () => page(pane(line(G.schedule, tr('Hora', 'Time'), value('02:30 AM', 'typed')), clockPick('2:30', { input: true, a: 'data-of-typed data-of-says="typed"' }).replace('class="mn-time-picker"', 'class="mn-time-picker of-inline"')) + pane(again(tr('Repetir', 'Recurring')))), { h: 340, dark: true, wide: false }),
      fig(594, 'Con reloj de 12 horas se ven AM y PM.', 'For a 12-hour clock, the AM and PM selector is visible.', () => alarm(), { h: 380, wide: false }),
      fig(598, 'Con el de 24 horas no hacen falta.', '24-hour pickers have no AM and PM buttons.', () => page(seg(tr('Cuándo', 'When'), [tr('Hora', 'Time'), tr('Amanecer', 'Sunrise'), tr('Atardecer', 'Sunset')], 0, { w: '100%' }) + pane(line(G.calendar, tr('Fecha', 'Date'), value(friday())), line(G.schedule, tr('Hora', 'Time'), keys() + value('18:30', 'evening')), timeWheels(18, 30, { h24: true, name: 'evening', bare: true }))), { h: 380, wide: false }),
      fig(596, 'El reloj de 12 horas solo lleva números en el anillo de fuera.', 'With a 12-hour clock, numbers only appear in the outer ring.', () => dialOver(), { h: 580, wide: false }),
      fig(599, 'El de 24 horas añade otro anillo por dentro.', 'The 24-hour dial adds an inner ring.', () => dialOver({ h24: true }), { h: 580, wide: false, dark: true }),
      fig(597, 'El icono del teclado cambia a escribir; el del reloj, a la esfera.', 'The keyboard icon switches to direct input; the clock icon goes back to the dial.', () => clockPick('7:00', { input: true, style: 'zoom: calc(0.8 * var(--of-fit, 1))' }), { h: 420 }),
      yes(600, 'Si faltan horas libres, enséñalas con botones.', 'Use button groups when certain time options are unavailable.', () =>
        phone(pane(line(G.calendar, tr('Fecha', 'Date'), value(friday())), line(G.schedule, tr('Hora', 'Time'), value(clocked('18:45'), 'slot')), `<div class="of-slots" data-of-one data-of-tell="slot">${slots().map((t, i) => btn(clocked(t), { v: 'tonal', s: 'xs', on: i === 4, a: i === 6 || i === 7 ? 'disabled' : '' })).join('')}</div>`), { at: 'mid', w: 380, pad: '14px', bg: PAGE, top: appBar(tr('Pide cita', 'Book an appointment'), { v: 'medium', style: 'background: transparent', end: [btn(tr('Guardar', 'Save'))] }) }), { h: 440 }),
      yes(601, 'Si son pocas y seguidas, usa un menú.', 'Use menus when time options are limited and part of a range.', () =>
        phone(row([value(friday()), hang(value(clocked('20:00'), '', 'hours').replace('<span>', '<span data-of-shows="hours">'), menu(['20:00', '20:15', '20:30', '20:45'].map((t, i) => ({ t: clocked(t), on: i === 0, one: true })), { v: 'vibrant', w: 170, panel: 'hours', style: UNDER })), tx('body-medium', tr('a', 'to')), value(clocked('21:00'))], 6, 'position: relative; z-index: 3') + pane(line(G.schedule, tr('Todo el día', 'All day'), sw(tr('Todo el día', 'All day'), false, { bare: true })), line(G.globe, tr('Hora de Madrid', 'Mountain time')), line(G.repeat, tr('No se repite', 'Does not repeat')), line(G.group, tr('Añadir personas', 'Add people'))), { at: 'top', w: 400, bg: PAGE, top: appBar('Chat', { lead: ib(tr('Cerrar', 'Close'), G.close), style: 'background: transparent' }) }), { h: 440, dark: true }),
      fig(604, 'Con contenedor, en un diálogo; sin él, dentro de la página.', 'With a container, in a modal; without it, inline.', () => free([clockPick('7:00', { input: true }), clockPick('7:00', { input: true, actions: false }).replace('class="mn-time-picker"', 'class="mn-time-picker of-inline"')], 24, 'flex-wrap: nowrap; align-items: center; zoom: calc(0.8 * var(--of-fit, 1))'), { h: 420, bg: 'dots' }),
      no(605, 'No quites el botón de teclado sin dar otra forma de escribir la hora.', 'Don’t remove the toggle button without another way to switch.', () => clockPick('7:00', { a: 'data-of-nokeys', style: 'zoom: calc(0.8 * var(--of-fit, 1))' }), { dark: true, h: 420, wide: true }),
      fig(608, 'En un diálogo bloquea lo demás, pero ahorra sitio.', 'Modals block all other actions, though they save space in a busy UI.', () => newEvent(veil(clockPick('19:00', { input: true, a: 'data-of-says="when"' }))), { h: 520 }),
      no(610, 'No cortes el reloj: ponlo en horizontal o usa otro selector.', 'Don’t cut off the dial. Swap to horizontal orientation or another picker.', () => newEvent(veil(clockPick('7:00', { actions: false }), { align: 'flex-start', pad: '20px' })), { h: 340, wide: true }),
      fig(613, 'Una hora que no existe se señala como error. Escribe otra con el teclado.', 'A time that doesn’t exist shows as an error. Type another one with the keys.', () =>
        phone(pane(line(G.calendar, tr('Fecha', 'Date'), value(friday())), line(G.schedule, tr('Hora', 'Time'), value('07:00 AM')), clockPick('7:00', { input: true, actions: false, a: 'data-of-typed data-of-hour="29"' }).replace('class="mn-time-picker"', 'class="mn-time-picker of-inline"') + `<span class="mn-body-small" data-of-wrong role="alert" style="color: var(--mn-color-error)">${tr('Escribe una hora válida', 'Enter a valid time')}</span>`) + `<div class="of-pad">${[['1'], ['2'], ['3'], ['−', 'minus'], ['4'], ['5'], ['6'], ['␣', 'space'], ['7'], ['8'], ['9'], ['⌫', 'back'], [',', 'comma'], ['0'], ['.', 'dot'], ['✓', 'ok']].map(([t, k]) => `<button type="button" data-of-key="${k ?? t}"${k === 'back' ? ` aria-label="${tr('Borrar', 'Delete')}"` : ''}>${t}</button>`).join('')}</div>`, { w: 380, pad: '12px', gap: 12, bg: PAGE }), { h: 580, wide: false }),
    ),
    part(
      'Campos de desplazamiento',
      'Scroll fields',
      fig(1027, 'Se arrastran, se giran con la rueda del ratón o se escribe en ellos.', 'Drag them, use the mouse wheel or type in them.', () => row([wheel(tr('Cantidad', 'Amount'), numbers(1, 40, 1, (n) => (n / 10).toFixed(1).replace('.', tr(',', '.'))), 26, { style: 'inline-size: 132px' }), wheel(tr('Unidad', 'Unit'), ['L', 'oz', 'ml'], 0, { style: 'inline-size: 132px' })], 6), { h: 280 }),
      fig(1030, 'Van mejor con listas de números.', 'Best used for choosing from a list of numbers.', () => page(pane(line(G.calendar, tr('Fecha', 'Date'), value(friday())), line(G.schedule, tr('Hora', 'Time'), value('16:59')), line(G.favorite, tr('Pulso', 'Heart rate'), keys() + value(tr('68 lpm', '68 BPM'), 'pulse')), wide(tr('Pulso', 'Heart rate'), numbers(40, 180), 28, 'pulse', `data-of-after=" ${tr('lpm', 'BPM')}"`))), { h: 340, wide: false }),
      fig(1034, 'El teclado cambia a escribir el número.', 'The keyboard icon switches to text input.', () => page(pane(line(G.calendar, tr('Fecha', 'Date'), value(friday())), line(G.schedule, tr('Hora', 'Time'), value('18:30')), line(G.run, tr('Calorías', 'Calories'), keys() + value('600', 'kcal')), wide(tr('Calorías', 'Calories'), numbers(100, 1500, 10), 50, 'kcal'))), { h: 340, wide: false }),
      fig(1031, 'Dos juntos sirven para una temperatura y su unidad.', 'Temperature can be set through paired scroll fields.', () => {
        const pair = (title: string, path: string, at: number, name: string) => pane(line(path, title, keys() + value(`${at} °F`, name)), row([wheel(title, numbers(50, 95), at - 50, { style: 'flex: 1; min-inline-size: 0' }), wheel(tr('Unidad', 'Unit'), ['°F', '°C'], 0, { style: 'flex: 1; min-inline-size: 0' })], 6, '').replace('<div', `<div data-of-says="${name}" data-of-join=" " data-of-wheels`));
        return page(pair(tr('Máxima', 'High'), G.arrowUp, 72, 'high') + pair(tr('Mínima', 'Low'), G.chevronDown, 67, 'low'), { top: appBar(tr('Temperatura', 'Temperature'), { center: true, sub: tr('Para toda la casa', 'Set defaults for home'), end: barIcons('more'), style: 'background: transparent' }) });
      }, { h: 420, dark: true, wide: false }),
      fig(1033, 'Ponles nombre si cada uno cambia una cosa.', 'Add labels to scroll fields affecting different values.', () => {
        const unit = (text: string, max: number, at: number) => col([wheel(text, numbers(0, max), at, { loop: true, style: 'inline-size: 100%; min-inline-size: 0' }), tx('label-large', text)], 8, 'flex: 1; min-inline-size: 0; align-items: center');
        return page(box(row([unit(tr('horas', 'hour'), 23, 2), unit('min', 59, 30), unit(tr('seg', 'sec'), 59, 0)], 6), 'padding: 14px; border-radius: 20px; background: var(--mn-color-surface-container-low)') + row([ib(tr('Quitar', 'Clear'), G.close, { v: 'tonal', s: 'l', style: 'border-radius: 20px' }), play(false, { s: 'l', style: `flex: 1; border-radius: 20px; ${tone('primary', true)}` })], 8) + pane(line(G.calendar, tr('Fecha', 'Date'), value(friday()))));
      }, { h: 420, dark: true, wide: false }),
      fig(1032, 'Con los días de la semana, la alarma queda más precisa.', 'Use them along with options for day to add precision.', () => alarm(pane(line(G.calendar, tr('Próxima alarma', 'Upcoming alarm'), value(tr('Hoy', 'Today'))))), { h: 420, wide: false }),
      fig(1042, 'Dentro de la página van bien los valores que se ajustan juntos.', 'Inline scroll fields are ideal for values that should be set together.', () => page(pic('oceanWaves', { h: 90, r: '0 0 20px 20px', style: 'margin-block-start: -14px' }) + pane(line(G.camera, tr('Apertura', 'Aperture'), value('f/1.4')), line(G.timer, tr('Velocidad', 'Shutter speed'), value('1/1000')), line(G.tune, 'ISO', keys() + value('400', 'iso')), wide('ISO', ['50', '100', '200', '400', '800', '1600', '3200'], 3, 'iso'))), { h: 420, wide: false }),
      fig(1040, 'Tres anchos: pequeño, mediano y grande, de dos a cuatro cifras.', 'Three widths: small, medium and large, from two to four digits.', () => row([wheel(tr('Pequeño', 'Small'), numbers(0, 99, 1, (n) => String(n).padStart(2, '0')), 7), wheel(tr('Mediano', 'Medium'), numbers(100, 300), 7, { a: 'data-mn-digits="3"' }), wheel(tr('Grande', 'Large'), numbers(1000, 1300), 7, { a: 'data-mn-digits="4"' })], 12), { h: 240, dark: true }),
      no(1041, 'Con cinco cifras o más hay que girar demasiado.', 'Using five or more digits implies a long scroll time.', () => page(pane(line(G.calendar, tr('Fecha', 'Date'), value(tr('24 dic 2026', 'Dec 24, 2026'))), line(G.card, tr('Pagar con', 'Pay from'), value(tr('Cuenta (…2189)', 'Account (…2189)'))), line(G.cart, tr('Cantidad', 'Amount'), keys() + value(tr('11.607 €', '$11,607'), 'sum')), wide(tr('Cantidad', 'Amount'), numbers(11500, 11700, 1, (n) => n.toLocaleString(tr('es-ES', 'en-US'), { useGrouping: true })), 107, 'sum', tr('data-of-after=" €"', 'data-of-before="$"'))), { at: 'top', top: appBar(tr('Enviar dinero', 'Transfer money'), { center: true, sub: tr('¿Cuánto le mandas a Ping?', 'Enter amount to send to Ping'), end: [ib(tr('Listo', 'Done'), G.check, { v: 'filled' })], style: 'background: transparent' }) }), { h: 448 }),
      care(1044, 'Un diálogo que bloquea la página, solo si hace falta.', 'Scroll fields can be placed in modals if needed.', () => page(pane(line(G.arrowUp, tr('Máxima', 'High'), value('73 °F', 'high')), line(G.chevronDown, tr('Mínima', 'Low'), value('67 °F'))), { over: veil(box(row([wheel(tr('Máxima', 'High'), numbers(50, 110), 23, { style: 'flex: 1; min-inline-size: 0' }), wheel(tr('Unidad', 'Unit'), ['°F', '°C'], 0, { style: 'flex: 0.7; min-inline-size: 0' })], 6).replace('<div', '<div data-of-says="high" data-of-join=" " data-of-wheels') + row([keys(), grow, done(tr('Cancelar', 'Cancel')), done(tr('Aceptar', 'OK'))], 4), 'display: flex; flex-direction: column; gap: 12px; inline-size: 300px; padding: 14px; border-radius: 28px; background: var(--mn-color-surface-container-high)', 'data-of-panel="temp"'), { panel: 'temp' }) }), { h: 448 }),
      fig(1043, 'Si falta sitio, pueden ir en un diálogo que no bloquea.', 'When space is limited, they can be placed in a non-modal dialog.', () =>
        page(pane(line(G.cafe, tr('Agua', 'Water'), value('710 ml')), row([sw(tr('Otra cantidad', 'Custom amount'), true, { bare: true, icons: 'selected' }), tx('body-large', tr('Otra cantidad', 'Custom amount')), grow, value(tr('2,7 L', '2.7 L'), 'water', 'water')], 12)) + tx('title-small', tr('Añadir foto', 'Add photo')) + box(btn(tr('Subir', 'Upload'), { v: 'text', i: G.arrowUp }), 'display: flex; align-items: flex-end; justify-content: center; block-size: 170px; padding: 12px; border-radius: 20px; background: var(--mn-color-surface-container-low)') + box(row([wheel(tr('Cantidad', 'Amount'), numbers(1, 40, 1, (n) => (n / 10).toFixed(1).replace('.', tr(',', '.'))), 26, { style: 'inline-size: 108px' }), wheel(tr('Unidad', 'Unit'), ['L', 'oz', 'ml'], 0, { style: 'inline-size: 100px' })], 6).replace('<div', '<div data-of-says="water" data-of-join=" "'), 'position: absolute; z-index: 3; inset-block-start: 122px; inset-inline-end: 14px; padding: 12px; border-radius: 24px; background: var(--mn-color-surface-container-highest); box-shadow: var(--mn-elevation-3)', 'data-of-panel="water"')), { h: 360, dark: true }),
    ),
  ],
};
