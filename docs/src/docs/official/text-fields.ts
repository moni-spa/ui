import { barIcons } from './common.ts';
import { G, appBar, box, btn, chip, chips, col, cover, divider, dlg, done, duo, face, field, group, grow, ib, icon, map, more, mute, panel, phone, pic, pickField, row, tablet, tone, tr, tx, veil } from './kit.ts';
import { fig, yes, no, care, part, type OfficialGuide } from './types.ts';

type PhoneOptions = Parameters<typeof phone>[1];
type Options = Parameters<typeof field>[1];
/** Filled field, as in most of the pictures. */
const fill = (label: string, o: Options = {}) => field(label, { v: 'filled', ...o });
const flex = { style: 'flex: 1' };
const clear = () => ib(tr('Borrar', 'Clear'), G.cancelOutline, { a: 'data-mn-clear' });
const warn = () => `<span class="of-warn" style="display: contents">${icon(G.errorOutline, 24)}</span>`;
const lead = (path: string) => icon(path, 24);
const page = (body: string, o: PhoneOptions = {}) => phone(body, { at: 'mid', w: 400, pad: '20px', gap: 14, ...o });
/** Fields that go together, one under another. */
const joined = (...fields: readonly string[]) => `<div class="mn-field-group of-joined" data-mn-orientation="vertical">${fields.join('')}</div>`;
const pairUp = (...fields: readonly string[]) => `<div class="mn-field-group">${fields.join('')}</div>`;
const name = () => tr('Nombre', 'First name');
const surname = () => tr('Apellido', 'Last name');
const mobile = () => tr('Teléfono', 'Phone number');
const address = () => tr('Dirección', 'Address');
const email = () => tr('Correo', 'Email');
const contact = (names: readonly [string, string] | null = null, more = '') =>
  row([fill(name(), { ...flex, ...(names ? { value: names[0] } : {}) }), fill(surname(), { ...flex, ...(names ? { value: names[1] } : {}) })], 12) + (more || fill(mobile(), { lead: lead(G.call), type: 'tel' }) + fill(address(), { lead: lead(G.home) }) + fill(email(), { lead: lead(G.mail), type: 'email' }));
const portrait = () => `<span class="of-row" style="justify-content: center"><span class="mn-shape" data-mn-shape="cookie-9" style="--mn-shape-size: 104px">${pic('forestTrail', { w: 104, h: 104, r: 0 })}</span></span>`;
const newField = (v: 'filled' | 'outlined') =>
  page(pic('oceanWaves', { h: 120, r: '0 0 24px 24px', style: 'margin-block-start: -20px' }) + contact(), {
    over: veil(dlg({ title: tr('Campo nuevo', 'Add custom field'), icon: G.add, body: field(tr('Nombre', 'Label'), { v, lead: lead(G.search) }), actions: [done(tr('Cancelar', 'Cancel')), done(tr('Aceptar', 'Accept'))], w: 300, panel: 'new' }), { panel: 'new' }),
  });
const long = () => tr('Este texto es largo y sigue más allá de la línea, así que el campo tiene que decidir qué hace con él.', 'This is a long input that extends beyond the input line, so the field has to decide what to do with it.');
const cardFields = (o: { wrong?: 'one' | 'all' } = {}) =>
  page(
    joined(
      fill(tr('Número de tarjeta', 'Credit card number'), { end: icon(G.errorOutline, 24), error: tr('Falta el número de tarjeta', 'Credit card number is required') }),
      pairUp(
        fill(tr('Caducidad', 'MM / YY'), { value: '02 / 25', end: icon(o.wrong === 'all' ? G.info : G.calendar, 22), error: o.wrong === 'all' ? tr('Usa una tarjeta que no haya caducado', 'Please use an up to date credit card') : tr('Tarjeta caducada', 'Expiry date is required') }),
        o.wrong === 'all' ? fill('CVC', { end: icon(G.info, 22), error: tr('Falta el CVC', 'CVC is required') }) : fill('CVC', { end: icon(G.info, 22) }),
      ),
    ) + row([grow, btn(tr('Comprar', 'Buy now'), { v: 'tonal', style: tone('primary') })]),
    { w: 420, just: 'center' },
  );

export const textFields: OfficialGuide = {
  slug: 'text-fields',
  cover: () => cover('pink', page(contact() + fill(tr('Empresa', 'Company'), { lead: lead(G.work) }), { w: 420, gap: 18, pad: '24px' })),
  sections: [
    part(
      'Uso',
      'Usage',
      fig(1313, 'Pueden ir sueltos o agrupados, según lo compleja que sea la página.', 'They can be standalone or grouped depending on the complexity of the page.', () =>
        duo(page(contact() + fill(tr('Empresa', 'Company'), { lead: lead(G.work) }) + row([grow, btn(tr('Guardar', 'Save'))]), { at: 'bottom', w: 340 }), page(portrait() + tx('headline-small', tr('Crea tu cuenta', 'Create your account'), 'text-align: center') + joined(fill(name()), fill(surname()), fill(email())), { at: 'top', w: 340 }), 24), { h: 460 }),
      fig(1314, 'Sirven para pedir datos, como en un contacto.', 'They can be used to enter personal information in a contact form.', () => page(pic('oceanWaves', { h: 130, r: '0 0 24px 24px', style: 'margin-block-start: -20px' }) + contact(['Odette', 'D’Ambricourt'], fill(mobile(), { lead: lead(G.call), end: clear(), value: '555 0142', type: 'tel' }) + fill(address(), { lead: lead(G.home) }) + fill(email(), { lead: lead(G.mail), type: 'email' })), { w: 440 }), { h: 420 }),
      fig(1315, 'Relleno: el fondo tiene color.', 'Filled text fields have a set container color.', () => col([fill(tr('Etiqueta', 'Label text'), { lead: lead(G.search) }), fill(tr('Etiqueta', 'Label text'), { lead: lead(G.search), value: tr('Texto escrito', 'Input text'), end: clear() })], 40, 'inline-size: 270px'), { h: 300, wide: false }),
      fig(1316, 'Con borde: sin fondo.', 'Outlined text fields have no fill color.', () => col([field(tr('Etiqueta', 'Label text'), { lead: lead(G.search) }), field(tr('Etiqueta', 'Label text'), { lead: lead(G.search), value: tr('Texto escrito', 'Input text'), end: clear() })], 40, 'inline-size: 270px'), { h: 300, wide: false, bg: 'dots' }),
      yes(1318, 'Usa el de borde cuando haga falta más contraste.', 'Use an outlined text field when sharper contrast is needed.', () => newField('outlined'), { h: 420 }),
      no(1317, 'No uses el relleno sobre un fondo casi del mismo color.', 'Don’t use a filled text field when the background is too similar to the container.', () => newField('filled'), { h: 420 }),
      no(1319, 'No mezcles los dos en la misma página.', 'Don’t use a mix of filled and outlined text fields in the same page.', () => page(pic('oceanWaves', { h: 90, r: '0 0 24px 24px', style: 'margin-block-start: -20px' }) + contact(['Odette', 'D’Ambricourt'], fill(mobile(), { lead: lead(G.call), type: 'tel' }) + field(address(), { lead: lead(G.home) }) + fill(email(), { lead: lead(G.mail), type: 'email' }))), { h: 420 }),
    ),
    part(
      'Una o varias líneas',
      'Lines',
      fig(1320, 'De una línea: el texto sigue de lado.', 'Single-line allows the text to continue horizontally.', () => box(fill(tr('Etiqueta', 'Label text'), { value: long() }), 'inline-size: 280px'), { h: 240, wide: false, bg: 'plain' }),
      fig(1321, 'De varias: crece según haga falta. Sigue escribiendo.', 'Multi-line adds vertical length as needed. Keep typing.', () => box(fill(tr('Etiqueta', 'Label text'), { value: tr('Este texto es largo y sigue', 'This is a long input that extends'), area: true, a: 'rows="1"' }), 'inline-size: 280px'), { h: 240, wide: false, bg: 'plain' }),
      fig(1322, 'De alto fijo: el texto se desplaza por dentro.', 'Fixed height maintains its length, and scrolls as needed.', () => box(fill(tr('Etiqueta', 'Label text'), { value: `${long()} ${long()}`, area: true, a: 'data-of-fixed' }), 'inline-size: 320px'), { h: 240, bg: 'plain' }),
    ),
    part(
      'Etiqueta',
      'Label text',
      no(1325, 'No cortes la etiqueta: que sea corta y se vea entera.', 'Don’t truncate label text. Keep it short, clear, and fully visible.', () => box(fill(tr('Invita a los demás desde tu lista de contactos', 'Invite the others from your contact list'), { value: ' ', end: clear() }), 'inline-size: 240px', 'class="of-cut-label"'), { h: 240 }),
      no(1326, 'Ni dejes que ocupe varias líneas.', 'Don’t allow label text to extend multiple lines.', () => box(fill(tr('El mejor número para llamarte', 'The best number to reach you on'), { value: ' ', end: clear() }), 'inline-size: 240px', 'class="of-long-label"'), { h: 240 }),
      fig(1327, 'Si casi todos son obligatorios, señala los que no lo son.', 'When most fields are required, indicate optional fields using supporting text.', () => page(tx('headline-large', tr('Regístrate', 'Sign up')) + tx('body-small', tr('Todo es obligatorio si no se dice lo contrario', 'All fields are required unless otherwise identified as optional')) + contact(null, fill(tr('Calle', 'Street address')) + fill(tr('Piso', 'Apt, suite etc'), { help: tr('Opcional', 'Optional') }) + fill(tr('Ciudad', 'City'))), { at: 'top' }), { h: 480, wide: false }),
      fig(1328, 'También puedes señalar los obligatorios.', 'Supporting text can mark required fields.', () => page(`<span style="display: block; block-size: 110px; flex-shrink: 0; overflow: hidden; border-radius: 0 0 20px 20px; margin-block-start: -20px">${map('110px')}</span>` + tx('title-large', tr('Guarda este sitio', 'Save location to favorites'), 'text-align: center') + fill(tr('Piso', 'Apt, suite etc'), { help: tr('Obligatorio', 'Required') }) + pickField(tr('Tipo', 'Category'), [tr('Casa', 'Home'), tr('Trabajo', 'Work'), tr('Otro', 'Other')], [], { v: 'filled', w: 340 }) + fill(tr('Descripción', 'Description'), { area: true, a: 'data-of-fixed' })), { h: 480, wide: false }),
      fig(1329, 'Antes del texto puede ir la moneda.', 'Prefix text can include icons, like a currency symbol.', () => box(fill(tr('Precio', 'Price'), { prefix: tr('€', '$'), value: '24', end: clear(), a: 'inputmode="decimal"' }), 'inline-size: 270px'), { h: 220, wide: false }),
      fig(1330, 'Y después, una unidad o el máximo.', 'Suffix text can show units of measure, like a maximum amount.', () => box(fill(tr('Cantidad', 'Amount'), { suffix: '/100', value: '80', a: 'inputmode="numeric" style="text-align: end"' }), 'inline-size: 270px'), { h: 220, wide: false }),
      fig(1331, 'O algo fijo, como el dominio de un correo.', 'Or fixed details, like an email domain.', () => box(fill(email(), { suffix: '@gmail.com', value: 'ping', a: 'style="text-align: end"' }), 'inline-size: 270px'), { h: 220 }),
    ),
    part(
      'Texto de ayuda y errores',
      'Supporting and error text',
      fig(1332, 'Si hay un límite, se cuentan los caracteres.', 'Length limits should appear as character or word counters.', () => page(pic('matchaCeremonial', { h: 90, r: '0 0 20px 20px', style: 'margin-block-start: -20px' }) + fill(tr('Nombre', 'Name'), { value: 'Glass & Grace' }) + fill(address(), { value: '18 S Denver Rd' }) + fill(tr('Descripción', 'Description'), { value: tr('Cocina de temporada', 'Seasonal cooking'), help: tr('Sale en los resultados de búsqueda', 'This is shown in search results'), count: 200, end: clear() })), { h: 420, wide: false }),
      fig(1333, 'Un campo de solo lectura no se puede cambiar.', 'A read-only text field can’t be altered.', () => page(fill(tr('Archivo', 'File name'), { value: tr('Vídeos favoritos de Ping', 'Ping’s favorite videos'), a: 'readonly', help: tr('El nombre no se puede cambiar', 'File name can’t be edited') }) + row([grow, btn(tr('Pedir permiso', 'Request edit access'), { v: 'tonal', style: tone('primary') })]), { just: 'center' }), { h: 420, wide: false }),
      fig(1334, 'El error ocupa el sitio de la ayuda y dice cómo arreglarlo. Escribe cuatro letras o más.', 'Error text replaces supporting text and explains how to fix the entry. Type four letters or more.', () => page(field(tr('Usuario', 'Username'), { value: 'Sam', help: tr('Obligatorio', '*required'), error: tr('Escribe cuatro letras o más', 'At least four characters required'), end: warn(), a: 'data-of-rule="^.{4,}$"' }) + field(mobile(), { type: 'tel' }), { at: 'top', top: appBar(tr('Regístrate', 'Sign up'), { lead: ib(tr('Cerrar', 'Close'), G.close) }) }), { h: 340, wide: false }),
      fig(1337, 'El icono de error ayuda a verlo.', 'The error icon can serve as a second visual indicator for errors.', () => box(fill(tr('Contraseña', 'Password*'), { type: 'password', value: '12345', help: tr('Obligatoria', '*required'), error: tr('Debe tener 8 caracteres o más', 'Password must be 8 or more characters'), end: warn(), a: 'autocomplete="off" data-of-rule="^.{8,}$"' }), 'inline-size: 280px'), { h: 340, wide: false, bg: 'dots' }),
      no(1335, 'No sumes el error a la ayuda: mueve lo que hay debajo.', 'Don’t add error text in addition to supporting text, as it shifts content.', () => page(fill(tr('Titular', 'Cardholder name'), { value: 'Elisa Beckett' }) + box(fill(tr('Número de tarjeta', 'Credit card number*'), { value: '5555 5555 5555 4444', end: icon(G.errorOutline, 24), error: tr('El número no es válido', 'Credit card number is not valid') }) + mute('body-small', tr('* Obligatorio', '*Required'), 'padding-inline-start: 16px'), '') + row([fill('MM / YY', flex), fill('CVC', { ...flex, end: icon(G.info, 22) })], 12) + row([grow, btn(tr('Guardar', 'Save'))]), { just: 'center' }), { h: 420 }),
      care(1336, 'Un error largo puede ocupar varias líneas si el resto se adapta. Mejor que sea corto.', 'Longer errors can wrap as long as the spacing adjusts. Avoid very long errors.', () => page(tx('headline-medium', tr('Crea tu cuenta', 'Create account')) + fill(tr('Usuario', 'Username'), { value: 'Sam_murrells' }) + fill(tr('Contraseña', 'Password'), { type: 'password', value: 'abcdefg', help: tr('Obligatoria', '*required'), end: warn(), error: tr('Pon al menos una mayúscula, una minúscula y un número.', 'Password must contain an uppercase letter, a lowercase letter, and a numeric character.'), a: 'autocomplete="off" data-of-rule="^(?=.*\\p{Lu})(?=.*\\p{Ll})(?=.*\\d).+$"' }) + fill(tr('Repítela', 'Confirm password'), { type: 'password', a: 'autocomplete="off"' }), { just: 'center' }), { h: 420 }),
      fig(1338, 'Dentro caben iconos e imágenes: para qué es, un error, borrar, la voz, un menú o una tarjeta.', 'They can hold icons and images: a signifier, an error, clear, voice input, a dropdown arrow or a card.', () => {
        const w = { style: 'inline-size: 250px' };
        return `<div class="of-two">${[
          fill(tr('Llegada', 'Arrival date'), { ...w, lead: lead(G.calendar) }),
          fill(tr('¿Adónde?', 'Where to?'), { ...w, end: ib(tr('Hablar', 'Voice input'), G.mic) }),
          `<div class="mn-field" data-mn-variant="filled" data-mn-error style="inline-size: 250px">${fill(tr('Ciudad', 'City'), { end: icon(G.errorOutline, 24) }).replace(/^<div[^>]*>/, '').replace(/<\/div>$/, '')}</div>`,
          pickField(tr('Moneda', 'Currency'), ['EUR', 'USD', 'JPY'], [], { v: 'filled', w: 250 }),
          fill(tr('Provincia', 'State'), { ...w, value: 'Denver', end: clear() }),
          fill(tr('Tarjeta', 'Credit card number'), { ...w, value: '5555 5555', end: `<span style="display: grid; place-items: center; inline-size: 38px; block-size: 24px; margin-inline-end: 12px; border-radius: 4px; background: #000"><svg viewBox="0 0 24 14" width="24" height="14" aria-hidden="true"><circle cx="8" cy="7" r="6" fill="#eb001b"/><circle cx="16" cy="7" r="6" fill="#f79e1b"/></svg></span>` }),
        ].join('')}</div>`;
      }, { h: 380, dark: true }),
    ),
    part(
      'En cada pantalla',
      'Layouts',
      yes(1340, 'En un móvil pueden ocupar todo el ancho.', 'At compact breakpoints, text fields can span the full width of a window.', () => page(fill(tr('Título', 'Album title'), { value: tr('Ruta de primavera', 'Spring hike') }) + fill(tr('Descripción', 'Description'), { area: true, value: tr('Nos atascamos en el barro, casi no llegamos a la cima y nadamos en un lago helado. ¡Hay que repetir el año que viene!', 'We got stuck in the mud, we barely made it to the summit, we swam in a freezing lake, and we left no trace. Can’t wait to do it all again next year!') }) + tx('title-small', tr('Compartido con', 'Shared with')) + row([face(1, 44), face(2, 44), face('M', 44), face('L', 44, 'primary')], 14), { at: 'top', top: appBar(tr('Álbum nuevo', 'Create a new album'), { end: barIcons('search') }) }), { h: 440, wide: true }),
      yes(1341, 'En las mayores, ponles un margen, un contenedor u otra cosa al lado.', 'For larger ones, bound them by margins, containers, or place them alongside other elements.', () => phone(row([pic('ceramicVases', { w: 'auto', h: 400, r: '0 40px 0 0', style: 'flex: 0.8; align-self: flex-end' }), col([tx('body-medium', tr('Plantas del desierto en macetas hechas aquí. Elige entre suculentas y cactus, o un poco de todo.', 'Hand selected from a variety of rare and exotic desert plants presented in a locally crafted ceramic.')), divider(), tx('title-medium', tr('Elige el tamaño', 'Select size')), `<div class="of-chips" data-of-one>${[tr('Pequeña', 'Small'), tr('Mediana', 'Medium'), tr('Grande', 'Large')].map((t, i) => chip(t, { on: i === 1 })).join('')}</div>`, fill(mobile(), { type: 'tel' }), fill(address()), fill(tr('Ciudad', 'City'))], 14, 'flex: 1; padding: 20px 24px 20px 0')], 24, 'align-items: stretch'), { at: 'mid', w: 640, pad: '0' }), { h: 440, wide: true }),
      no(1339, 'En pantallas grandes, evita los campos larguísimos.', 'At larger breakpoints, avoid long, full-width text fields.', () => tablet(fill(name(), { value: 'Odette' }) + fill(surname(), { value: 'D’Ambricourt' }) + fill(mobile(), { type: 'tel' }) + fill(address()), { w: 900, at: 'top', pad: '24px 32px', gap: 16 }), { h: 380, wide: true }),
      fig(1342, 'De derecha a izquierda, el texto empieza por la derecha y los iconos cambian de lado.', 'In RTL languages, text starts from the right, and icons are flipped.', () => page(fill('عنوان الألبوم', { value: 'رحلة الربيع', help: 'مطلوب', end: clear() }) + fill('الوصف', { count: 80 }) + row([btn('حفظ', { v: 'tonal', style: tone('primary') })]), { w: 420, just: 'center' }), { h: 340, rtl: true }),
    ),
    part(
      'Campos conectados',
      'Connected text fields',
      fig(1343, 'Unirlos enseña que van juntos.', 'Connected fields create relationships between similar kinds of content.', () =>
        duo(page(portrait() + tx('headline-small', tr('Crea tu cuenta', 'Create your account'), 'text-align: center') + joined(fill(name()), fill(surname()), fill(email())), { at: 'top', w: 340 }), page(tx('headline-small', tr('Entra en tu cuenta', 'Sign in to your account'), 'text-align: center; padding-block-end: 12px') + joined(fill(email()), fill(tr('Contraseña', 'Password'), { type: 'password', a: 'autocomplete="off"' })) + row([btn(tr('No me acuerdo', 'Forgot password'), { v: 'text' }), grow, btn(tr('Entrar', 'Sign in'), { v: 'tonal', style: tone('primary') })]) + '<span style="block-size: 60px"></span>', { at: 'bottom', w: 340 }), 24), { h: 440 }),
      yes(1344, 'Une tres campos como mucho.', 'Group three or fewer text fields together.', () => page(fill(tr('Titular', 'Cardholder name')) + joined(fill(tr('Número de tarjeta', 'Credit card number')), pairUp(fill('MM / YY'), fill('CVC'))), { just: 'center', gap: 28 }), { h: 380 }),
      no(1345, 'No unas más de tres.', 'Avoid grouping more than three text fields.', () => page(joined(fill(name()), fill(mobile()), fill(tr('País', 'Country / region')), fill(tr('Piso (opcional)', 'Apt, suite, etc (optional)')), fill(tr('Ciudad', 'City')), pairUp(fill(tr('Provincia', 'State')), fill(tr('Código', 'Zip')))), { just: 'center' }), { h: 380, dark: true }),
      fig(1346, 'Cada error sale debajo de su campo.', 'Errors in connected fields still appear beneath each field.', () => cardFields({ wrong: 'one' }), { h: 380 }),
      no(1347, 'Si un error necesita dos líneas, no los unas.', 'If a second line of error text is needed, don’t connect the text fields.', () => cardFields({ wrong: 'all' }), { h: 380 }),
    ),
  ],
};
