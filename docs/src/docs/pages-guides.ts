/** The guides of “Develop”: forms, what opens on top, your own components, accessibility, server, weight and prefix. */

import {
  assertValidPrefix,
  bindFormValue,
  confirmDialog,
  createRovingTabindex,
  observeWindowSizeClass,
  showSnackbar,
  validateField,
} from '../../../packages/core/src/index.ts';
import type { SizeRow } from '../../../scripts/sizes.ts';
import { icon, ICONS } from '../icons.ts';
import { decimal, kb, SIZES } from './facts.ts';
import {
  codeBlock,
  codeTabsCard,
  dataTable,
  docCards,
  docHero,
  docList,
  docNote,
  docSection,
  escapeHtml,
  formatCodeForPrefix,
  propList,
  showcaseCard,
  weightBars,
  withCode,
} from './guide/kit.ts';
import { isEnglish, translator } from './i18n.ts';
import { appCard, iconBtn, marked, markedRow, mediaRow } from './scene.ts';
import type { DocPage } from './types.ts';

const GROUP = { group: 'Guías', groupEn: 'Guides' } as const;

const code = (text: string) => `<code>${escapeHtml(text)}</code>`;

/** Prefixes to try. */
const PREFIXES = ['mn', 'acme', 'nova', 'ui'];
/** The one of the steps to have your own: with Moni UI there is nothing to do. */
const ownPrefix = (prefix: string) => (prefix === 'mn' ? 'acme' : prefix);
/** The functions that write a name with the prefix of the page, and what they give with this one. */
const prefixNames = (own: string, tr: (es: string, en: string) => string) =>
  propList(
    [
      { name: "cls('button')", type: `"${own}-button"`, description: tr('Una clase.', 'A class.') },
      { name: "sel('button')", type: `".${own}-button"`, description: tr('La misma, para buscarla en la página.', 'The same, to look for it on the page.') },
      { name: "tagName('switch')", type: `"${own}-switch"`, description: tr('Una etiqueta.', 'A tag.') },
      { name: "dataAttr('variant')", type: `"data-${own}-variant"`, description: tr('Un atributo.', 'An attribute.') },
      { name: "cssVar('color-primary')", type: `"--${own}-color-primary"`, description: tr('Una variable de CSS.', 'A CSS variable.') },
      { name: 'getPrefix()', type: `"${own}"`, description: tr('El de la página.', 'The one of the page.') },
      { name: 'assertValidPrefix(prefix)', type: 'string', description: tr('Lo devuelve, o avisa de por qué no vale.', 'Returns it, or says why it will not do.') },
      { name: 'transformCssPrefix(css, prefix)', type: 'string', description: tr('Una hoja de estilos entera, con ese prefijo.', 'A whole stylesheet, with that prefix.') },
      { name: 'transformHtmlPrefix(html, prefix)', type: 'string', description: tr('Un trozo de HTML o de JSX, con ese prefijo.', 'A piece of HTML or JSX, with that prefix.') },
    ],
    'mn',
  );

/** What each control sends with the form, as `[tag, example, what it is]`. */
const SENT: readonly (readonly [tag: string, sent: string, es: string, en: string])[] = [
  ['<mn-switch>', 'wifi=on', 'Su valor, si está encendido', 'Its value, while it is on'],
  ['<mn-slider>', 'price=80&price=240', 'El número, o los dos extremos', 'The number, or both ends'],
  ['<mn-number-field>', 'guests=1250', 'La cifra, sin puntos ni moneda', 'The number, without commas or currency'],
  ['<mn-date-field>', 'day=2026-03-15', 'El día, o el primero y el último', 'The day, or the first and the last'],
  ['<mn-time-picker>', 'time=18:45', 'La hora, siempre en 24 horas', 'The time, always in 24 hours'],
  ['<mn-select>', 'language=es', 'El valor de la opción', 'The value of the option'],
  ['<mn-combobox>', 'city=mad&city=lpz', 'Uno por cada opción elegida', 'One for each chosen option'],
  ['<mn-chip-set>', 'type=photo&type=video', 'Uno por cada chip elegido', 'One for each chosen chip'],
  ['<mn-button-group>', 'beds=2', 'El valor del botón elegido', 'The value of the chosen button'],
  ['<mn-otp-input>', 'code=482915', 'El código entero', 'The whole code'],
  ['<mn-scroll-field>', 'minutes=30', 'El texto del centro', 'The text in the center'],
];

export const GUIDE_PAGES: readonly DocPage[] = [
  {
    route: 'desarrollar/formularios',
    section: 'desarrollar',
    ...GROUP,
    title: 'Formularios',
    titleEn: 'Forms',
    icon: ICONS.input,
    summary: 'Los errores de cada campo, lo que envía cada control y el formato de lo que se escribe.',
    summaryEn: 'The errors of each field, what each control sends, and the format of what is typed.',
    keywords: ['formularios', 'validación', 'errores', 'name', 'required', 'FormData', 'enhanceForm', 'validateField', 'validateForm', 'máscara', 'teléfono', 'moneda'],
    keywordsEn: ['forms', 'validation', 'errors', 'name', 'required', 'FormData', 'enhanceForm', 'validateField', 'validateForm', 'mask', 'phone', 'currency'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          'desarrollar/formularios',
          tr('Formularios', 'Forms'),
          tr('Un formulario normal. El navegador revisa cada campo y Moni UI enseña el error en su sitio.', 'A normal form. The browser checks each field, and Moni UI shows the error in its place.'),
        )}

        ${showcaseCard({
          id: 'form-validado',
          prefix: p,
          openCode: true,
          title: tr('Se revisa solo', 'It checks itself'),
          description: tr('Envíalo vacío: cada campo dice qué le falta y el cursor va al primero.', 'Send it empty: each field says what is missing, and the cursor goes to the first one.'),
          preview: `
            <form id="dev-val-form" class="mn-stack mn-gap-4 mn-w-full" style="max-inline-size: 420px" data-mn-validate>
              <strong class="mn-title-large mn-emphasized">${tr('Crea tu cuenta', 'Create your account')}</strong>
              <div class="mn-field">
                <div class="mn-field-box">
                  <input id="dev-f-email" name="email" type="email" required class="mn-field-input" placeholder=" " />
                  <label class="mn-field-label" for="dev-f-email">${tr('Correo', 'Email')}</label>
                </div>
                <div class="mn-field-supporting">${tr('Aquí te llegarán las reservas', 'We will send your bookings here')}</div>
              </div>
              <div class="mn-field">
                <div class="mn-field-box">
                  <input id="dev-f-pass" name="password" type="password" required minlength="8" class="mn-field-input" placeholder=" " />
                  <label class="mn-field-label" for="dev-f-pass">${tr('Contraseña', 'Password')}</label>
                  <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" data-mn-password-toggle aria-pressed="false" aria-label="${tr('Mostrar la contraseña', 'Show the password')}">${icon(ICONS.visibility, 24)}</button>
                </div>
                <div class="mn-field-supporting">${tr('Al menos 8 caracteres', 'At least 8 characters')}</div>
              </div>
              <div class="mn-field">
                <div class="mn-field-box">
                  <input id="dev-f-bio" name="bio" maxlength="40" class="mn-field-input" placeholder=" " />
                  <label class="mn-field-label" for="dev-f-bio">${tr('Sobre ti', 'About you')}</label>
                </div>
                <div class="mn-field-supporting">
                  ${tr('Se verá en tu perfil', 'It shows on your profile')}
                  <span data-mn-counter>0 / 40</span>
                </div>
              </div>
              <div class="mn-row mn-gap-2">
                <button type="submit" class="mn-button">${tr('Crear cuenta', 'Create account')}</button>
                <button type="reset" class="mn-button" data-mn-variant="text">${tr('Vaciar', 'Clear')}</button>
              </div>
            </form>
          `,
          code: `<form data-mn-validate>
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="email" name="email" type="email" required
        class="mn-field-input" placeholder=" ">
      <label class="mn-field-label" for="email">${tr('Correo', 'Email')}</label>
    </div>
    <div class="mn-field-supporting">${tr('Aquí te llegarán las reservas', 'We will send your bookings here')}</div>
  </div>

  <button type="submit" class="mn-button">${tr('Crear cuenta', 'Create account')}</button>
</form>`,
        })}

        ${docSection(
          'mensajes',
          tr('El texto de los errores', 'The text of the errors'),
          tr(
            'Las reglas son las de HTML: `required`, `type`, `pattern`, `min`… Si no dices nada, el mensaje lo pone el navegador, en el idioma de cada persona.',
            'The rules are the ones of HTML: `required`, `type`, `pattern`, `min`… If you say nothing, the browser writes the message, in the language of each person.',
          ),
          codeTabsCard(
            [
              {
                label: tr('Con tus palabras', 'In your words'),
                lang: 'HTML',
                code: `<div class="mn-field">
  <div class="mn-field-box">
    <input id="email" name="email" type="email" required
      class="mn-field-input" placeholder=" ">
    <label class="mn-field-label" for="email">${tr('Correo', 'Email')}</label>
  </div>
  <div class="mn-field-supporting">
    <span data-mn-error-msg>${tr('Escribe un correo, como nora@correo.es', 'Write an email, like nora@mail.com')}</span>
  </div>
</div>`,
              },
              {
                label: tr('Desde el servidor', 'From the server'),
                lang: 'TS',
                code: `import { validateField } from '@moni-labs/ui';

const email = form.elements.namedItem('email') as HTMLInputElement;

if (response.status === 409) {
  email.setCustomValidity('${tr('Ya hay una cuenta con este correo', 'There is already an account with this email')}');
  validateField(email.closest<HTMLElement>('.mn-field')!);
  email.addEventListener('input', () => email.setCustomValidity(''), { once: true });
}`,
              },
              {
                label: tr('Por pasos', 'Step by step'),
                lang: 'TS',
                code: `import { validateForm } from '@moni-labs/ui';

nextButton.addEventListener('click', () => {
  const step = form.querySelector<HTMLFieldSetElement>('fieldset:not([hidden])')!;
  if (validateForm(step)) showNextStep();
});`,
              },
            ],
            p,
          ),
          docList([
            tr(
              'En una casilla o un grupo de opciones, el mensaje va en un elemento con `data-mn-error-msg` justo después.',
              'For a checkbox or a group of options, the message goes in an element with `data-mn-error-msg` right after it.',
            ),
            tr(
              '`configureMoni({ labels: { required: \'Falta este dato\' } })` cambia el de todos los campos vacíos a la vez.',
              '`configureMoni({ labels: { required: \'This one is missing\' } })` changes the one of every empty field at once.',
            ),
            tr(
              '`submit` solo llega a tu código cuando todo está bien. Un botón con `formnovalidate` envía sin revisar.',
              '`submit` only reaches your code when everything is right. A button with `formnovalidate` sends without checking.',
            ),
            tr(
              'En React y Vue, pon el formulario en marcha con [`useEnhancer(enhanceForm)`](#/desarrollar/frameworks).',
              'In React and Vue, start the form with [`useEnhancer(enhanceForm)`](#/desarrollar/frameworks).',
            ),
          ]),
        )}

        ${showcaseCard({
          id: 'form-valores',
          prefix: p,
          openCode: true,
          title: tr('Cada control envía su valor', 'Each control sends its value'),
          description: tr('Cambia algo: abajo está lo que recibiría tu servidor.', 'Change something: below is what your server would receive.'),
          preview: `
            <form id="dev-send-form" class="mn-stack mn-gap-5 mn-w-full" style="max-inline-size: 420px">
              <strong class="mn-title-large mn-emphasized">${tr('Busca habitación', 'Find a room')}</strong>
              <mn-button-group name="beds" variant="connected" resizing="flexible" selection-required aria-label="${tr('Camas', 'Beds')}">
                <button type="button" class="mn-button" value="1" aria-pressed="true">${tr('Una cama', 'One bed')}</button>
                <button type="button" class="mn-button" value="2">${tr('Dos camas', 'Two beds')}</button>
              </mn-button-group>
              <div class="mn-stack mn-gap-3">
                <span class="mn-label-large">${tr('Precio por noche', 'Price per night')}</span>
                <mn-slider mode="range" name="price" max="400" step="10" value-start="80" value-end="240" aria-label="${tr('Precio por noche', 'Price per night')}"></mn-slider>
              </div>
              <label class="mn-row mn-justify-between mn-body-large" style="flex-wrap: nowrap">${tr('Con desayuno', 'With breakfast')} <mn-switch name="breakfast" checked></mn-switch></label>
              <output id="dev-send-out" class="mn-body-medium mn-tabular-nums" style="padding: 14px 18px; border-radius: 16px; background: var(--mn-color-secondary-container); color: var(--mn-color-on-secondary-container); overflow-wrap: anywhere"></output>
            </form>
          `,
          code: `<form action="/rooms">
  <mn-button-group name="beds" selection-required aria-label="${tr('Camas', 'Beds')}">
    <button class="mn-button" value="1" aria-pressed="true">${tr('Una cama', 'One bed')}</button>
    <button class="mn-button" value="2">${tr('Dos camas', 'Two beds')}</button>
  </mn-button-group>

  <mn-slider mode="range" name="price" max="400" value-start="80" value-end="240"
    aria-label="${tr('Precio por noche', 'Price per night')}"></mn-slider>

  <label>${tr('Con desayuno', 'With breakfast')} <mn-switch name="breakfast" checked></mn-switch></label>
</form>`,
        })}

        ${docSection(
          'que-envia',
          tr('Qué envía cada uno', 'What each one sends'),
          tr(
            'Todos necesitan un `name`. Los que admiten varios valores los envían con el mismo nombre, uno detrás de otro.',
            'They all need a `name`. The ones that take several values send them with the same name, one after another.',
          ),
          dataTable(
            [tr('Control', 'Control'), tr('Por ejemplo', 'For example'), tr('Qué es', 'What it is')],
            SENT.map(([tag, sent, es, en]) => [code(formatCodeForPrefix(tag, p, 'HTML')), code(sent), escapeHtml(tr(es, en))]),
            true,
          ),
          docList([
            tr(
              'Con clases es igual: el nombre va en `data-mn-name`, y en un campo, en su `<input>`.',
              'With classes it is the same: the name goes in `data-mn-name`, and in a field, in its `<input>`.',
            ),
            tr(
              'Vaciar el formulario, `<fieldset disabled>` y volver atrás en el navegador funcionan como en cualquier control.',
              'Clearing the form, `<fieldset disabled>` and going back in the browser work like in any other control.',
            ),
          ]),
        )}

        ${showcaseCard({
          id: 'con-formato',
          prefix: p,
          openCode: true,
          title: tr('Con su formato', 'With its format'),
          description: tr('Escribe solo las cifras: los espacios, los puntos y la moneda aparecen solos.', 'Type only the digits: the dashes, the commas and the currency appear on their own.'),
          preview: `
            <div class="mn-grid mn-w-full" style="--mn-grid-min: 230px; gap: 16px; max-inline-size: 560px">
              <div class="mn-field">
                <div class="mn-field-box">
                  <input id="dev-mask-phone" class="mn-field-input" type="tel" data-mn-mask="${tr('000 000 000', '000-000-0000')}" value="${tr('600123', '555014')}" placeholder=" " />
                  <label class="mn-field-label" for="dev-mask-phone">${tr('Teléfono', 'Phone')}</label>
                </div>
                <div class="mn-field-supporting">${tr('Nueve cifras', 'Ten digits')}</div>
              </div>
              <div class="mn-number-field" data-mn-currency="${tr('EUR', 'USD')}" lang="${tr('es', 'en')}">
                <div class="mn-field">
                  <div class="mn-field-box">
                    <input id="dev-num-input" class="mn-field-input" type="number" value="1250" min="0" max="10000" step="50" placeholder=" " />
                    <label class="mn-field-label" for="dev-num-input">${tr('Presupuesto', 'Budget')}</label>
                  </div>
                  <div class="mn-field-supporting">${tr('También con las flechas ↑ y ↓', 'The ↑ and ↓ arrows work too')}</div>
                </div>
              </div>
            </div>
          `,
          code: `<div class="mn-field">
  <div class="mn-field-box">
    <input id="phone" name="phone" type="tel" data-mn-mask="${tr('000 000 000', '000-000-0000')}"
      class="mn-field-input" placeholder=" ">
    <label class="mn-field-label" for="phone">${tr('Teléfono', 'Phone')}</label>
  </div>
</div>

<div class="mn-number-field" data-mn-currency="${tr('EUR', 'USD')}">
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="budget" name="budget" type="number" step="50"
        class="mn-field-input" placeholder=" ">
      <label class="mn-field-label" for="budget">${tr('Presupuesto', 'Budget')}</label>
    </div>
  </div>
</div>`,
        })}

        ${docSection(
          'mascaras',
          tr('Escribir una máscara', 'Writing a mask'),
          tr(
            'Va en `data-mn-mask`. Lo que no está en esta lista se escribe tal cual, y lo pone el campo.',
            'It goes in `data-mn-mask`. What is not in this list is written as it is, and the field puts it.',
          ),
          propList(
            [
              { name: '0 / 9', description: tr('Una cifra. Con `9` puede faltar.', 'A digit. With `9` it can be missing.') },
              { name: 'L / ?', description: tr('Una letra. Con `?` puede faltar.', 'A letter. With `?` it can be missing.') },
              { name: 'A / a', description: tr('Una letra o una cifra. Con `a` puede faltar.', 'A letter or a digit. With `a` it can be missing.') },
              { name: '> / <', description: tr('Lo que sigue, en mayúsculas o en minúsculas: `>LL-0000`.', 'What follows, in capitals or in small letters: `>LL-0000`.') },
              { name: '||', description: tr('Entre dos máscaras: se usa la que mejor encaja.', 'Between two masks: the one that fits best is used.') },
              { name: '\\', description: tr('Delante de una de estas letras, la deja tal cual.', 'Before one of these letters, it leaves it as it is.') },
            ],
            p,
          ),
        )}
      `;
    },
    mount: (container, ctx) => {
      const tr = translator(ctx);
      const form = container.querySelector<HTMLFormElement>('#dev-val-form')!;
      const sendForm = container.querySelector<HTMLFormElement>('#dev-send-form')!;
      const sent = container.querySelector<HTMLElement>('#dev-send-out')!;
      const stop = new AbortController();
      const { signal } = stop;

      form.addEventListener(
        'submit',
        (event) => {
          event.preventDefault();
          showSnackbar(tr('Cuenta creada', 'Account created'), { durationMs: 2000 });
          form.reset();
        },
        { signal },
      );

      const show = () => {
        const fields = [...new FormData(sendForm)].map(([name, value]) => [name, String(value)]);
        sent.textContent = `/rooms?${new URLSearchParams(fields)}`;
      };
      for (const type of ['input', 'change']) sendForm.addEventListener(type, show, { signal });
      sendForm.addEventListener('submit', (event) => event.preventDefault(), { signal });
      show();
      return () => stop.abort();
    },
  },

  {
    route: 'desarrollar/eventos-overlays',
    section: 'desarrollar',
    ...GROUP,
    title: 'Lo que se abre encima',
    titleEn: 'What opens on top',
    icon: ICONS.layers,
    summary: 'Diálogos, menús y avisos: con qué se abre cada uno, cuál queda arriba y cómo saber que se ha cerrado.',
    summaryEn: 'Dialogs, menus and notices: what opens each one, which one stays on top, and how to know that it has closed.',
    keywords: ['diálogo', 'menú', 'aviso', 'popover', 'escape', 'z-index', 'confirmDialog', 'showSnackbar', 'enhanceContextMenu', 'commandfor', 'openchange'],
    keywordsEn: ['dialog', 'menu', 'notice', 'popover', 'escape', 'z-index', 'confirmDialog', 'showSnackbar', 'enhanceContextMenu', 'commandfor', 'openchange'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      const opens = [
        [tr('Diálogo y hoja', 'Dialog and sheet'), 'commandfor="id" command="show-modal"', 'dialog.showModal()'],
        [tr('Menú', 'Menu'), 'popovertarget="id"', 'menu.showPopover()'],
        [tr('Menú del botón derecho', 'Right-click menu'), 'data-mn-context-menu="id"', 'enhanceContextMenu()'],
        [tr('Panel lateral y riel', 'Drawer and rail'), 'commandfor="id" command="--toggle"', 'drawer.toggle()'],
        [tr('Un botón que se convierte en lo que abre', 'A button that turns into what it opens'), 'data-mn-morph-for="id"', 'openMorph()'],
        [tr('Ayuda de un control', 'Help of a control'), 'data-mn-tooltip="id"', 'enhanceTooltip()'],
        [tr('Aviso', 'Notice'), '', 'showSnackbar()'],
        [tr('Pregunta', 'Question'), '', 'confirmDialog()'],
      ] as const;
      return `
        ${docHero(
          'desarrollar/eventos-overlays',
          tr('Lo que se abre encima', 'What opens on top'),
          tr('Diálogos, menús y avisos, cada uno encima de quien toca.', 'Dialogs, menus and notices, each one on top of the right one.'),
        )}

        ${showcaseCard({
          id: 'uno-encima-de-otro',
          prefix: p,
          openCode: true,
          title: tr('Uno encima de otro', 'One on top of another'),
          description: tr(
            'Comparte el álbum, abre el menú del diálogo y pulsa Escape: se cierra solo lo último que abriste.',
            'Share the album, open the menu of the dialog and press Escape: only the last thing you opened closes.',
          ),
          preview: `
            <div class="mn-stack" style="inline-size: 100%; align-items: center; gap: 14px">
              ${appCard(
                `
                  <div id="ov-album" tabindex="0" role="group" aria-label="${tr('Costa, álbum', 'Coast, album')}" data-mn-context-menu="ov-album-menu" style="cursor: context-menu; border-radius: 12px">
                    ${mediaRow('coastalSunset', tr('Costa', 'Coast'), tr('12 fotos', '12 photos'), '', { size: 64 })}
                  </div>
                  <div class="mn-row mn-gap-2">
                    <button type="button" class="mn-button" commandfor="ov-dialog" command="show-modal">${tr('Compartir', 'Share')}</button>
                    <button type="button" id="ov-download" class="mn-button" data-mn-variant="tonal">${tr('Descargar', 'Download')}</button>
                    <button type="button" id="ov-delete" class="mn-button" data-mn-variant="text">${tr('Borrar', 'Delete')}</button>
                  </div>
                `,
                { width: 380, gap: 16 },
              )}
              <p id="ov-log" class="mn-body-medium mn-text-muted mn-m-0" role="status" style="text-align: center">${tr('El álbum también tiene un menú con el botón derecho, o con Mayús + F10.', 'The album also has a menu with a right-click, or with Shift + F10.')}</p>

              <dialog id="ov-dialog" class="mn-dialog" closedby="any" aria-labelledby="ov-title" style="max-inline-size: 440px">
                <h3 id="ov-title" class="mn-dialog-title">${tr('Compartir el álbum', 'Share the album')}</h3>
                <div class="mn-dialog-body mn-stack mn-gap-4">
                  <p class="mn-body-medium mn-m-0">${tr('Elige quién puede ver las fotos de la costa.', 'Choose who can see the photos from the coast.')}</p>
                  <div class="mn-row mn-gap-2">
                    <button type="button" class="mn-button" data-mn-variant="tonal" popovertarget="ov-who">
                      <span data-ov-who>${tr('Solo invitados', 'Only guests')}</span> ${icon(ICONS.chevronDown, 18)}
                    </button>
                    <button type="button" id="ov-copy" class="mn-button" data-mn-variant="outlined">${tr('Copiar enlace', 'Copy link')}</button>
                  </div>
                </div>
                <div class="mn-dialog-actions">
                  <button type="button" class="mn-button" commandfor="ov-dialog" command="close">${tr('Listo', 'Done')}</button>
                </div>
                <div id="ov-who" class="mn-menu" popover>
                  <button type="button" class="mn-menu-item">${icon(ICONS.group, 18)} <span>${tr('Solo invitados', 'Only guests')}</span></button>
                  <button type="button" class="mn-menu-item">${icon(ICONS.link, 18)} <span>${tr('Quien tenga el enlace', 'Anyone with the link')}</span></button>
                  <button type="button" class="mn-menu-item">${icon(ICONS.lock, 18)} <span>${tr('Solo yo', 'Just me')}</span></button>
                </div>
              </dialog>

              <div id="ov-album-menu" class="mn-menu" popover>
                <button type="button" class="mn-menu-item" data-ov-say="${tr('Álbum añadido a favoritos', 'Album added to favorites')}">${icon(ICONS.star, 18)} ${tr('Añadir a favoritos', 'Add to favorites')}</button>
                <button type="button" class="mn-menu-item" data-ov-say="${tr('Álbum archivado', 'Album archived')}">${icon(ICONS.archive, 18)} ${tr('Archivar', 'Archive')}</button>
              </div>
            </div>
          `,
          code: `<button class="mn-button" commandfor="share" command="show-modal">${tr('Compartir', 'Share')}</button>

<dialog class="mn-dialog" id="share" closedby="any" aria-labelledby="share-title">
  <h2 class="mn-dialog-title" id="share-title">${tr('Compartir el álbum', 'Share the album')}</h2>
  <div class="mn-dialog-body">
    <button class="mn-button" popovertarget="who">${tr('Solo invitados', 'Only guests')}</button>

    <!-- ${tr('El menú de un diálogo se escribe dentro de él', 'The menu of a dialog is written inside it')} -->
    <div class="mn-menu" id="who" popover>
      <button class="mn-menu-item">${tr('Solo invitados', 'Only guests')}</button>
      <button class="mn-menu-item">${tr('Solo yo', 'Just me')}</button>
    </div>
  </div>
  <div class="mn-dialog-actions">
    <button class="mn-button" commandfor="share" command="close">${tr('Listo', 'Done')}</button>
  </div>
</dialog>`,
        })}

        ${docSection(
          'quien-queda-arriba',
          tr('Quién queda arriba', 'Which one stays on top'),
          '',
          docList([
            tr('Lo último que se abre, esté donde esté en la página.', 'The last one to open, wherever it is in the page.'),
            tr('Escape cierra solo lo de arriba. Tocar fuera cierra los menús, y también los diálogos con `closedby="any"`.', 'Escape closes only the top one. A press outside closes the menus, and also the dialogs with `closedby="any"`.'),
            tr('Con un diálogo abierto, lo de fuera no se puede usar: sus menús y sus ayudas se escriben dentro de él.', 'With a dialog open, what is outside cannot be used: its menus and its help go inside it.'),
            tr('Los avisos y las preguntas se ponen solos en su sitio, también encima de un diálogo.', 'Notices and questions take their place on their own, also on top of a dialog.'),
          ]),
        )}

        ${docSection(
          'con-que-se-abre',
          tr('Con qué se abre cada uno', 'What opens each one'),
          tr('Lo del HTML va en el botón que lo abre.', 'What is in the HTML goes on the button that opens it.'),
          dataTable(
            [tr('Qué', 'What'), tr('En el HTML', 'In the HTML'), tr('Desde tu código', 'From your code')],
            opens.map(([what, html, js]) => [escapeHtml(what), html ? code(formatCodeForPrefix(html, p, 'HTML')) : '—', code(js)]),
            true,
          ),
        )}

        ${docSection(
          'avisos-y-preguntas',
          tr('Avisos y preguntas', 'Notices and questions'),
          tr('No hace falta escribir nada en la página. Si llegan varios avisos, cada uno espera su turno.', 'There is nothing to write in the page. If several notices arrive, each one waits its turn.'),
          codeBlock(
            `import { confirmDialog, showSnackbar } from '@moni-labs/ui';

showSnackbar('${tr('Foto archivada', 'Photo archived')}', {
  actionLabel: '${tr('Deshacer', 'Undo')}',
  onAction: () => restore(photo),
});

const sure = await confirmDialog({
  title: '${tr('¿Borrar el álbum?', 'Delete the album?')}',
  body: '${tr('Se borrarán también sus 12 fotos.', 'Its 12 photos will be deleted too.')}',
  confirmLabel: '${tr('Borrar', 'Delete')}',
  destructive: true,
});
if (sure) remove(album);`,
            p,
            'TS',
          ),
        )}

        ${docSection(
          'saber-cuando',
          tr('Saber cuándo se abre y se cierra', 'Knowing when it opens and closes'),
          '',
          propList(
            [
              { name: 'close', type: tr('diálogo, hoja', 'dialog, sheet'), description: tr('Ya se ha cerrado. `dialog.returnValue` dice con qué botón.', 'It has closed. `dialog.returnValue` says with which button.') },
              { name: 'cancel', type: tr('diálogo, hoja', 'dialog, sheet'), description: tr('Va a cerrarse con Escape o tocando fuera. Con `event.preventDefault()` sigue abierto.', 'It is about to close, with Escape or a press outside. With `event.preventDefault()` it stays open.') },
              { name: 'toggle', type: tr('menú', 'menu'), description: tr('Se ha abierto o cerrado: `event.newState` es `open` o `closed`.', 'It has opened or closed: `event.newState` is `open` or `closed`.') },
              { name: 'openchange', type: tr('lo demás', 'the rest'), description: tr('Se ha abierto o cerrado: `event.detail.open` dice cómo está.', 'It has opened or closed: `event.detail.open` says how it is.') },
            ],
            p,
          ),
          codeBlock(
            `dialog.addEventListener('cancel', (event) => {
  if (hasChanges) event.preventDefault(); // ${tr('sigue abierto', 'it stays open')}
});

rail.addEventListener('openchange', (event) => {
  localStorage.setItem('rail', event.detail.open);
});`,
            p,
            'JS',
          ),
        )}
      `;
    },
    mount: (container, ctx) => {
      const tr = translator(ctx);
      const find = <T extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<T>(selector)!;
      const dialog = find<HTMLDialogElement>('#ov-dialog');
      const menu = find('#ov-who');
      const stop = new AbortController();
      const { signal } = stop;
      const log = (text: string) => (find('#ov-log').textContent = text);

      find('[commandfor="ov-dialog"][command="show-modal"]').addEventListener('click', () => log(tr('Diálogo abierto.', 'Dialog open.')), { signal });
      dialog.addEventListener('close', () => log(tr('Diálogo cerrado.', 'Dialog closed.')), { signal });
      menu.addEventListener(
        'toggle',
        (event) => {
          if (!dialog.open) return;
          log(
            (event as ToggleEvent).newState === 'open'
              ? tr('Menú abierto encima del diálogo.', 'Menu open on top of the dialog.')
              : tr('Menú cerrado. El diálogo sigue abierto.', 'Menu closed. The dialog is still open.'),
          );
        },
        { signal },
      );
      menu.addEventListener(
        'click',
        (event) => {
          const item = (event.target as Element).closest('.mn-menu-item');
          if (item) find('[data-ov-who]').textContent = item.querySelector('span')!.textContent;
        },
        { signal },
      );
      find('#ov-album-menu').addEventListener(
        'click',
        (event) => {
          const text = (event.target as Element).closest<HTMLElement>('[data-ov-say]')?.dataset.ovSay;
          if (text) showSnackbar(text, { immediate: true });
        },
        { signal },
      );
      find('#ov-copy').addEventListener('click', () => showSnackbar(tr('Enlace copiado', 'Link copied'), { immediate: true }), { signal });
      find('#ov-download').addEventListener(
        'click',
        () => {
          showSnackbar(tr('Descargando 12 fotos', 'Downloading 12 photos'), { durationMs: 1800 });
          showSnackbar(tr('Álbum descargado', 'Album downloaded'), { durationMs: 2000, closeButton: true });
          log(tr('Dos avisos, uno detrás de otro.', 'Two notices, one after the other.'));
        },
        { signal },
      );
      find('#ov-delete').addEventListener(
        'click',
        async () => {
          const sure = await confirmDialog({
            title: tr('¿Borrar el álbum?', 'Delete the album?'),
            body: tr('Se borrarán también sus 12 fotos.', 'Its 12 photos will be deleted too.'),
            confirmLabel: tr('Borrar', 'Delete'),
            cancelLabel: tr('Cancelar', 'Cancel'),
            destructive: true,
          });
          log(sure ? tr('Has dicho que sí.', 'You said yes.') : tr('Has dicho que no.', 'You said no.'));
        },
        { signal },
      );
      return () => stop.abort();
    },
  },

  {
    route: 'desarrollar/layout-observadores',
    section: 'desarrollar',
    ...GROUP,
    title: 'Para montar lo tuyo',
    titleEn: 'To build your own',
    icon: ICONS.settings,
    summary: 'Las piezas que usa la librería por dentro, para tus componentes: teclas, lectores de pantalla, gestos, sitio y ventana.',
    summaryEn: 'The pieces that the library uses inside, for your own components: keys, screen readers, gestures, place and window.',
    keywords: ['componente propio', 'flechas', 'createRovingTabindex', 'announce', 'positionAnchored', 'gestos', 'swipe', 'bindFormValue', 'observeWindowSizeClass', 'tamaño de ventana'],
    keywordsEn: ['own component', 'arrows', 'createRovingTabindex', 'announce', 'positionAnchored', 'gestures', 'swipe', 'bindFormValue', 'observeWindowSizeClass', 'window size'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      const star = '<path d="m12 17.27 5.18 3.13-1.38-5.89 4.58-3.96-6.03-.51L12 4.5l-2.35 5.54-6.03.51 4.58 3.96-1.38 5.89L12 17.27Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" />';
      return `
        ${docHero(
          'desarrollar/layout-observadores',
          tr('Para montar lo tuyo', 'To build your own'),
          tr('Las piezas que usa la librería por dentro, sueltas y listas para tus componentes.', 'The pieces that the library uses inside, loose and ready for your own components.'),
        )}

        ${showcaseCard({
          id: 'un-control-tuyo',
          prefix: p,
          openCode: true,
          lang: 'JS',
          title: tr('Un control tuyo', 'A control of your own'),
          description: tr(
            'Cinco botones de icono que se eligen con las flechas y viajan con el formulario.',
            'Five icon buttons that are chosen with the arrows, and that travel with the form.',
          ),
          preview: `
            <form id="own-form" class="mn-stack mn-gap-4" style="align-items: center">
              <strong class="mn-title-medium">${tr('¿Qué tal la estancia?', 'How was your stay?')}</strong>
              <div id="own-stars" role="radiogroup" aria-label="${tr('Valoración', 'Rating')}" class="mn-row" style="gap: 2px; flex-wrap: nowrap">
                ${[1, 2, 3, 4, 5]
                  .map(
                    (n) =>
                      `<button type="button" class="mn-button mn-icon-button" data-mn-variant="standard" role="radio" aria-checked="${n === 4}" aria-label="${n === 1 ? tr('1 estrella', '1 star') : tr(`${n} estrellas`, `${n} stars`)}"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">${star}</svg></button>`,
                  )
                  .join('')}
              </div>
              <output id="own-out" class="mn-body-medium mn-text-muted mn-tabular-nums"></output>
            </form>
          `,
          code: `import { bindFormValue, createRovingTabindex } from '@moni-labs/ui';

const stars = [...rating.querySelectorAll('[role="radio"]')];
let value = 4;

// ${tr('Pone el valor en el formulario, y vuelve al primero al vaciarlo', 'Puts the value in the form, and goes back to the first one on clearing it')}
const field = bindFormValue(rating, () => [['stars', String(value)]], () => choose(4));

function choose(next) {
  value = next;
  stars.forEach((star, i) => star.setAttribute('aria-checked', String(i + 1 === value)));
  field.sync();
}

// ${tr('Flechas, Inicio y Fin; la tecla Tabulador entra una sola vez', 'Arrows, Home and End; the Tab key enters only once')}
createRovingTabindex(rating, '[role="radio"]', {
  onActivate: (star, index) => choose(index + 1),
});
stars.forEach((star, i) => star.addEventListener('click', () => choose(i + 1)));`,
        })}

        ${docSection(
          'piezas',
          tr('Las piezas', 'The pieces'),
          tr('Todas se importan de `@moni-labs/ui`. Las que se quedan escuchando devuelven cómo pararlas.', 'They are all imported from `@moni-labs/ui`. The ones that stay listening return how to stop them.'),
          propList(
            [
              {
                name: 'createRovingTabindex()',
                kind: tr('Teclado', 'Keyboard'),
                description: tr(
                  'Un grupo que se recorre con las flechas, Inicio, Fin y las letras. Opciones: `orientation`, `loop`, `textOf` y `onActivate`.',
                  'A group to go through with the arrows, Home, End and the letters. Options: `orientation`, `loop`, `textOf` and `onActivate`.',
                ),
              },
              {
                name: 'createTypeahead()',
                kind: tr('Teclado', 'Keyboard'),
                description: tr('Encuentra una opción por sus primeras letras, sin fijarse en los acentos.', 'Finds an option by its first letters, whatever its accents.'),
              },
              {
                name: 'createFocusTrap()',
                kind: tr('Teclado', 'Keyboard'),
                description: tr('Deja el foco dentro de un elemento y lo devuelve al terminar. Un `<dialog>` modal ya lo hace solo.', 'Keeps the focus inside an element, and gives it back at the end. A modal `<dialog>` already does it on its own.'),
              },
              {
                name: 'announce()',
                kind: tr('Lector de pantalla', 'Screen reader'),
                description: tr('Dice en voz alta algo que solo se ve: `announce(\'Quedan 3 plazas\')`.', 'Says out loud something that is only seen: `announce(\'3 seats left\')`.'),
              },
              {
                name: 'positionAnchored()',
                kind: tr('Sitio', 'Place'),
                description: tr(
                  'Pone algo junto a su botón y lo mantiene en la ventana. Opciones: `placement`, `offset`, `padding`, `matchAnchorWidth`, `clipToAncestors` y `repositionStrategy`.',
                  'Puts something next to its button, and keeps it in the window. Options: `placement`, `offset`, `padding`, `matchAnchorWidth`, `clipToAncestors` and `repositionStrategy`.',
                ),
              },
              {
                name: 'createGestureRecognizer()',
                kind: tr('Dedo y ratón', 'Finger and mouse'),
                description: tr(
                  'Arrastrar, deslizar, tocar y mantener pulsado, con su velocidad. Opciones: `axis`, `threshold`, `swipeVelocity`, `longPressMs`, `shouldStart` y `suppressClickAfterDrag`.',
                  'Dragging, swiping, tapping and holding, with their speed. Options: `axis`, `threshold`, `swipeVelocity`, `longPressMs`, `shouldStart` and `suppressClickAfterDrag`.',
                ),
              },
              {
                name: 'bindTapSelect()',
                kind: tr('Dedo y ratón', 'Finger and mouse'),
                description: tr('Elegir de una lista sin que cuente como toque el dedo que la mueve. Opciones: `slop` y `preserveFocus`.', 'Choosing from a list without taking for a tap the finger that moves it. Options: `slop` and `preserveFocus`.'),
              },
              {
                name: 'bindFormValue()',
                kind: tr('Formulario', 'Form'),
                description: tr('El valor de un control tuyo, enviado con el formulario.', 'The value of a control of your own, sent with the form.'),
              },
              {
                name: 'createMask()',
                kind: tr('Formulario', 'Form'),
                description: tr('Da formato a un texto o lo revisa, con [las mismas máscaras](#/desarrollar/formularios) que los campos.', 'Gives a text its format, or checks it, with [the same masks](#/desarrollar/formularios) as the fields.'),
              },
              {
                name: 'compileSpring()',
                kind: tr('Movimiento', 'Motion'),
                description: tr('Un muelle convertido en una curva de CSS. Los de la librería están en [Movimiento](#/estilos/movimiento).', 'A spring turned into a CSS curve. The ones of the library are in [Motion](#/estilos/movimiento).'),
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'arrastrar',
          tr('Deslizar para pasar', 'Swipe to move on'),
          '',
          codeBlock(
            `import { createGestureRecognizer } from '@moni-labs/ui';

const stop = createGestureRecognizer(photo, {
  axis: 'x', // ${tr('de arriba abajo, la página se sigue moviendo', 'up and down, the page keeps moving')}
  onMove: ({ dx }) => (photo.style.translate = \`\${dx}px\`),
  onEnd: () => (photo.style.translate = ''),
  onSwipe: (direction) => (direction === 'left' ? showNext() : showPrevious()),
});`,
            p,
            'JS',
          ),
        )}

        <section class="doc-section-block mn-stack mn-gap-4" id="ventana">
          <div class="mn-row mn-justify-between mn-gap-3" style="flex-wrap: wrap">
            <h2 class="doc-showcase-title mn-m-0">${tr('El tamaño de la ventana', 'The size of the window')}</h2>
            <span id="own-window" class="doc-pill-tag mn-label-large mn-tabular-nums"></span>
          </div>
          <p class="doc-showcase-desc mn-m-0">${tr(
            'Material reparte las ventanas en cinco tamaños, con el mismo nombre en el CSS, en Tailwind y aquí.',
            'Material splits windows into five sizes, with the same name in CSS, in Tailwind and here.',
          )}</p>
          ${dataTable(
            [tr('Nombre', 'Name'), tr('Ancho', 'Width'), tr('Solo ahí', 'Only there'), tr('Menos ahí', 'All but there')],
            (
              [
                ['compact', tr('menos de 600 px', 'under 600 px')],
                ['medium', '600 – 839 px'],
                ['expanded', '840 – 1199 px'],
                ['large', '1200 – 1599 px'],
                ['extra-large', tr('1600 px o más', '1600 px or more')],
              ] as const
            ).map(([name, width]) => [code(name), escapeHtml(width), code(`.${p}-only-${name}`), code(`.${p}-hide-${name}`)]),
            true,
          )}
          ${codeBlock(
            `import { observeColorScheme, observeReducedMotion, observeWindowSizeClass } from '@moni-labs/ui';

// ${tr('Avisan al empezar y en cada cambio', 'They tell you at the start, and on every change')}
observeWindowSizeClass((size, width) => showPanel(size !== 'compact'));
observeColorScheme((scheme) => drawChart(scheme));
observeReducedMotion((reduced) => (video.autoplay = !reduced));`,
            p,
            'JS',
          )}
        </section>
      `;
    },
    mount: (container, ctx) => {
      const tr = translator(ctx);
      const rating = container.querySelector<HTMLElement>('#own-stars')!;
      const out = container.querySelector<HTMLElement>('#own-out')!;
      const badge = container.querySelector<HTMLElement>('#own-window')!;
      const stars = [...rating.querySelectorAll<HTMLElement>('[role="radio"]')];
      const stop = new AbortController();
      let value = 4;

      const choose = (next: number) => {
        value = next;
        stars.forEach((star, i) => {
          star.setAttribute('aria-checked', String(i + 1 === value));
          star.querySelector('path')!.setAttribute('fill', i < value ? 'currentColor' : 'none');
          star.style.color = i < value ? 'var(--mn-color-primary)' : '';
        });
        field.sync();
        out.textContent = tr(`Se envía stars=${value}`, `It sends stars=${value}`);
      };
      const field = bindFormValue(rating, () => [['stars', String(value)]], () => choose(4));
      const stopKeys = createRovingTabindex(rating, '[role="radio"]', { onActivate: (_, index) => choose(index + 1) });
      stars.forEach((star, i) => star.addEventListener('click', () => choose(i + 1), { signal: stop.signal }));
      choose(value);

      const show = (size: string) => (badge.textContent = tr(`La tuya: ${size}, ${innerWidth} px`, `Yours: ${size}, ${innerWidth} px`));
      let size = '';
      const stopWindow = observeWindowSizeClass((next) => show((size = next)));
      addEventListener('resize', () => show(size), { passive: true, signal: stop.signal });

      return () => {
        stop.abort();
        stopWindow();
        stopKeys();
        field.dispose();
      };
    },
  },

  {
    route: 'desarrollar/accesibilidad',
    section: 'desarrollar',
    ...GROUP,
    title: 'Accesibilidad',
    titleEn: 'Accessibility',
    icon: ICONS.accessibility,
    summary: 'Lo que ya hace la librería por quien usa el teclado, un lector de pantalla o más contraste, y lo que te toca a ti.',
    summaryEn: 'What the library already does for whoever uses the keyboard, a screen reader or more contrast, and what is up to you.',
    keywords: ['accesibilidad', 'a11y', 'wcag', 'teclado', 'foco', 'lector de pantalla', 'contraste', 'aria', 'rtl', 'alto contraste', 'movimiento reducido'],
    keywordsEn: ['accessibility', 'a11y', 'wcag', 'keyboard', 'focus', 'screen reader', 'contrast', 'aria', 'rtl', 'high contrast', 'reduced motion'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      const pair = (dir: 'ltr' | 'rtl', back: string, next: string) =>
        `<div dir="${dir}" class="mn-button-group" data-mn-variant="connected" role="group" aria-label="${dir === 'ltr' ? tr('Páginas, de izquierda a derecha', 'Pages, from left to right') : tr('Páginas, de derecha a izquierda', 'Pages, from right to left')}">
          <button type="button" class="mn-button" data-mn-variant="tonal">${icon(ICONS.chevronLeft, 20)} ${back}</button>
          <button type="button" class="mn-button" data-mn-variant="tonal">${next} ${icon(ICONS.chevronRight, 20)}</button>
        </div>`;
      const zone = (specimen: string) => `<span class="doc-touch-target">${specimen}</span>`;
      return `
        ${docHero(
          'desarrollar/accesibilidad',
          tr('Accesibilidad', 'Accessibility'),
          tr('Qué viene hecho y qué te toca a ti.', 'What comes done, and what is up to you.'),
        )}

        ${docSection(
          'viene-hecho',
          tr('Viene hecho', 'It comes done'),
          tr('La pestaña Accesibilidad de cada componente trae sus teclas y lo que dice a un lector de pantalla.', 'The Accessibility tab of each component has its keys, and what it says to a screen reader.'),
          docCards([
            [ICONS.input, tr('Teclado', 'Keyboard'), tr('Todo se usa sin ratón: flechas, Inicio y Fin, letras y Escape.', 'Everything works without a mouse: arrows, Home and End, letters and Escape.')],
            [ICONS.tune, tr('Foco', 'Focus'), tr('El anillo sale con el teclado, y al cerrar algo el foco vuelve a su botón.', 'The ring shows with the keyboard, and on closing something the focus goes back to its button.')],
            [ICONS.volumeUp, tr('Lector de pantalla', 'Screen reader'), tr('Cada control dice qué es y cómo está. Lo que solo se ve se anuncia.', 'Each control says what it is and how it is. What is only seen is announced.')],
            [ICONS.color, tr('Contraste', 'Contrast'), tr('Los textos llegan a 4,5:1 con cualquier color de partida, y a 7:1 con el contraste alto.', 'Texts reach 4.5:1 with any starting color, and 7:1 with high contrast.')],
            [ICONS.motion, tr('Menos movimiento', 'Less motion'), tr('Si alguien lo pide en su sistema, nada se desplaza ni rebota.', 'If someone asks for it in their system, nothing slides or bounces.')],
            [ICONS.settings, tr('Alto contraste de Windows', 'Windows high contrast'), tr('Con los colores del sistema se siguen viendo los bordes, el foco y lo elegido.', 'With the colors of the system, the edges, the focus and what is chosen can still be seen.')],
          ]),
        )}

        ${docSection(
          'te-toca',
          tr('Te toca a ti', 'It is up to you'),
          '',
          docList([
            tr('Dar nombre a lo que solo lleva un icono: `aria-label="Cerrar"`, y `label` en React y Vue.', 'Giving a name to what only has an icon: `aria-label="Close"`, and `label` in React and Vue.'),
            tr('Decir el idioma de la página, `<html lang="es">`, y poner los textos de la librería en él: `configureMoni({ labels: LABELS_ES })`.', 'Saying the language of the page, `<html lang="en">`, and giving the texts of the library in it if it is not English.'),
            tr('Describir las fotos con `alt`, o dejarlo vacío si solo adornan.', 'Describing the pictures with `alt`, or leaving it empty if they are only decoration.'),
            tr('Ordenar los títulos: un `<h1>` por página y los demás sin saltos. El de una tarjeta o un diálogo lo escribes tú.', 'Ordering the headings: one `<h1>` for each page and the rest without jumps. You write the one of a card or a dialog.'),
            tr('No decir algo solo con el color: acompáñalo de un texto o un icono.', 'Not saying something only with color: put a text or an icon next to it.'),
            tr('Escribir errores que digan cómo arreglarlo.', 'Writing errors that say how to fix them.'),
          ]),
        )}

        ${showcaseCard({
          id: 'con-el-teclado',
          prefix: p,
          title: tr('Con el teclado', 'With the keyboard'),
          description: tr(
            'Pulsa Tabulador para ir de uno a otro, y Enter o Espacio para usarlos. Al apagado también se llega, y dice que lo está.',
            'Press Tab to go from one to another, and Enter or Space to use them. The one that is off can be reached too, and says that it is.',
          ),
          preview: `
            <div class="mn-stack" style="gap: 24px; align-items: center">
              <div id="dev-keys" class="mn-row" style="gap: 16px; justify-content: center">
                <button type="button" class="mn-button">${tr('Guardar', 'Save')}</button>
                <button type="button" class="mn-button" data-mn-variant="tonal" aria-pressed="false">${tr('Seguir', 'Follow')}</button>
                <button type="button" class="mn-button" data-mn-variant="outlined" aria-disabled="true">${tr('Agotado', 'Sold out')}</button>
                <label class="mn-switch"><input type="checkbox" checked /> <span>${tr('Avisos', 'Alerts')}</span></label>
              </div>
              <p id="dev-keys-log" class="mn-body-medium mn-text-muted mn-m-0" role="status">${tr('Todavía no has llegado a ninguno.', 'You have not reached any of them yet.')}</p>
            </div>
          `,
          code: `<button class="mn-button">${tr('Guardar', 'Save')}</button>
<button class="mn-button" aria-pressed="false">${tr('Seguir', 'Follow')}</button>

<!-- ${tr('Se alcanza con el teclado y no hace nada al pulsarlo', 'The keyboard reaches it, and pressing it does nothing')} -->
<button class="mn-button" aria-disabled="true">${tr('Agotado', 'Sold out')}</button>`,
        })}

        ${showcaseCard({
          id: 'en-los-dos-sentidos',
          prefix: p,
          title: tr('En los dos sentidos', 'In both directions'),
          description: tr(
            'Con `dir="rtl"`, para el árabe o el hebreo, todo se da la vuelta: el orden, las flechas del teclado y los iconos que apuntan.',
            'With `dir="rtl"`, for Arabic or Hebrew, everything turns around: the order, the arrow keys and the icons that point.',
          ),
          preview: markedRow([marked(1, pair('ltr', tr('Anterior', 'Previous'), tr('Siguiente', 'Next'))), marked(2, pair('rtl', 'السابق', 'التالي'))]),
          legend: [
            { num: 1, label: tr('De izquierda a derecha', 'From left to right') },
            { num: 2, label: tr('De derecha a izquierda', 'From right to left') },
          ],
          code: `<html dir="rtl" lang="ar">`,
        })}

        ${showcaseCard({
          id: 'con-el-dedo',
          prefix: p,
          title: tr('Con el dedo', 'With a finger'),
          description: tr('Los botones pequeños responden en 48 × 48 px, aunque se vean menores.', 'Small buttons answer in 48 × 48 px, even if they look smaller.'),
          preview: `<div id="dev-touch">${markedRow([
            marked(1, zone(`<button type="button" class="mn-button" data-mn-size="xs">${tr('Ir', 'Go')}</button>`)),
            marked(2, zone(`<button type="button" class="mn-button" data-mn-size="s">${tr('Ir', 'Go')}</button>`)),
            marked(3, zone(iconBtn(tr('Favorito', 'Favorite'), ICONS.star, { size: 'xs', variant: 'tonal' }))),
            marked(4, zone(`<label class="mn-checkbox"><input type="checkbox" checked aria-label="${tr('Elegir', 'Choose')}" /></label>`)),
          ])}</div>`,
          legend: [
            { num: 1, label: 'xs', detail: '· 32 px' },
            { num: 2, label: 's', detail: '· 40 px' },
            { num: 3, label: tr('Icono', 'Icon'), detail: '· 32 px' },
            { num: 4, label: tr('Casilla', 'Checkbox'), detail: '· 18 px' },
          ],
          controls: `<button type="button" class="mn-button" data-mn-variant="tonal" data-mn-size="xs" id="dev-touch-toggle" aria-pressed="true">${tr('Ver dónde responden', 'Show where they answer')}</button>`,
          code: `<button class="mn-button" data-mn-size="xs">${tr('Ir', 'Go')}</button>`,
        })}

        ${docSection(
          'mas-foco',
          tr('Un foco que se vea más', 'A focus that shows more'),
          tr('En toda la página, o cambiando solo su color y su grosor.', 'In the whole page, or changing only its color and its width.'),
          codeTabsCard(
            [
              { label: 'HTML', lang: 'HTML', code: `<html data-mn-strong-focus>` },
              {
                label: 'CSS',
                lang: 'CSS',
                code: `:root {
  --mn-focus-color: var(--mn-color-tertiary);
  --mn-focus-width: 4px;
}`,
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'como-se-comprueba',
          tr('Cómo se comprueba', 'How it is checked'),
          tr(
            'Cada componente pasa axe, con las reglas AA de WCAG 2.2, en claro, en oscuro y con los colores del sistema. Las teclas se prueban en Chromium, Firefox y WebKit.',
            'Each component passes axe, with the AA rules of WCAG 2.2, in light, in dark and with the colors of the system. The keys are tested in Chromium, Firefox and WebKit.',
          ),
          docNote(
            tr(
              'Un programa no encuentra todo: prueba tu página con el teclado y con un lector de pantalla antes de darla por buena.',
              'A program does not find everything: try your page with the keyboard and with a screen reader before you call it done.',
            ),
          ),
        )}
      `;
    },
    mount: (container, ctx) => {
      const tr = translator(ctx);
      const keys = container.querySelector<HTMLElement>('#dev-keys')!;
      const log = container.querySelector<HTMLElement>('#dev-keys-log')!;
      const zones = container.querySelector<HTMLElement>('#dev-touch')!;
      const toggle = container.querySelector<HTMLElement>('#dev-touch-toggle')!;
      const stop = new AbortController();
      const { signal } = stop;
      const nameOf = (target: EventTarget | null) => (target as Element | null)?.closest('button, label')?.textContent?.trim() ?? '';

      keys.addEventListener('focusin', (event) => (log.textContent = tr(`Estás en «${nameOf(event.target)}».`, `You are on “${nameOf(event.target)}”.`)), { signal });
      keys.addEventListener(
        'click',
        (event) => {
          const button = (event.target as Element).closest('button');
          if (button?.hasAttribute('aria-pressed')) button.ariaPressed = String(button.ariaPressed !== 'true');
          if (button || (event.target as Element).matches('input')) log.textContent = tr(`Has usado «${nameOf(event.target)}».`, `You used “${nameOf(event.target)}”.`);
        },
        { signal },
      );
      toggle.addEventListener(
        'click',
        () => {
          const on = toggle.ariaPressed !== 'true';
          toggle.ariaPressed = String(on);
          zones.toggleAttribute('data-hide-zones', !on);
        },
        { signal },
      );
      return () => stop.abort();
    },
  },
  {
    route: 'desarrollar/ssr-seguridad',
    section: 'desarrollar',
    ...GROUP,
    title: 'Servidor y seguridad',
    titleEn: 'Server and security',
    icon: ICONS.shield,
    summary: 'Lo que llega dibujado del servidor, el tema sin parpadeos y una política de seguridad estricta.',
    summaryEn: 'What arrives drawn from the server, the theme without a flicker, and a strict security policy.',
    keywords: ['servidor', 'ssr', 'next', 'nuxt', 'hidratación', 'cookie', 'tema', 'parpadeo', 'seguridad', 'csp', 'trusted types', 'nonce', 'xss'],
    keywordsEn: ['server', 'ssr', 'next', 'nuxt', 'hydration', 'cookie', 'theme', 'flicker', 'security', 'csp', 'trusted types', 'nonce', 'xss'],
    render: (ctx) => {
      const p = ctx.getCodePrefix();
      const tr = translator(ctx);
      return `
        ${docHero(
          'desarrollar/ssr-seguridad',
          tr('Servidor y seguridad', 'Server and security'),
          tr('La página llega dibujada, y funciona con una política de seguridad estricta.', 'The page arrives drawn, and it works under a strict security policy.'),
        )}

        ${docSection(
          'del-servidor',
          tr('Lo que llega dibujado', 'What arrives drawn'),
          tr(
            'Las clases son solo CSS: el HTML de cualquier servidor se ve bien antes de que llegue el JavaScript.',
            'The classes are only CSS: the HTML of any server looks right before the JavaScript arrives.',
          ),
          docList([
            tr(
              'React y Vue dibujan en el servidor los botones, las tarjetas, los campos, los select y las pestañas, con su contenido.',
              'React and Vue draw the buttons, the cards, the fields, the selects and the tabs on the server, with their content.',
            ),
            tr(
              'Un slider o un calendario se dibujan al llegar al navegador. La hoja de estilos les guarda el sitio y nada se mueve.',
              'A slider or a calendar is drawn once it reaches the browser. The stylesheet keeps their place, and nothing moves.',
            ),
            tr(
              'Todos los paquetes se pueden importar en el servidor: ninguno toca la página al cargarse.',
              'Every package can be imported on the server: none of them touches the page when it loads.',
            ),
          ]),
        )}

        ${docSection(
          'next',
          tr('En Next', 'In Next'),
          tr(
            'Tus textos y tus iconos se dan en los dos lados, y el tema que elige cada persona viaja en una cookie: el servidor ya lo sabe y nada parpadea.',
            'Your texts and your icons are given on both sides, and the theme that each person chooses travels in a cookie: the server already knows it, and nothing flickers.',
          ),
          codeTabsCard(
            [
              {
                label: 'layout.tsx',
                lang: 'TSX',
                code: `import '@moni-labs/ui/styles';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import './moni-ui';
import { MoniUI } from './moni-ui-client';

export default async function Layout({ children }: { children: ReactNode }) {
  const scheme = (await cookies()).get('scheme')?.value;

  return (
    <html lang="${tr('es', 'en')}" data-mn-scheme={scheme}>
      <body>
        <MoniUI />
        {children}
      </body>
    </html>
  );
}`,
              },
              {
                label: 'moni-ui.ts',
                lang: 'TS',
                code: `import { configureMoni, ${tr('LABELS_ES, ', '')}registerIcons } from '@moni-labs/ui-react';

configureMoni({ labels: ${tr('LABELS_ES', "{ close: 'Close this window' }")} });
registerIcons({ ticket: 'M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z' });`,
              },
              {
                label: 'moni-ui-client.tsx',
                lang: 'TSX',
                code: `'use client';

// ${tr('Lo mismo, ahora en el navegador', 'The same, now in the browser')}
import './moni-ui';

export function MoniUI() {
  return null;
}`,
              },
              {
                label: 'theme-toggle.tsx',
                lang: 'TSX',
                code: `'use client';

import { Button } from '@moni-labs/ui-react';

function choose(scheme: 'light' | 'dark') {
  document.documentElement.setAttribute('data-mn-scheme', scheme);
  document.cookie = \`scheme=\${scheme}; path=/; max-age=31536000\`;
}

export function ThemeToggle() {
  return (
    <>
      <Button onClick={() => choose('light')}>${tr('Claro', 'Light')}</Button>
      <Button onClick={() => choose('dark')}>${tr('Oscuro', 'Dark')}</Button>
    </>
  );
}`,
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'nuxt',
          tr('En Nuxt', 'In Nuxt'),
          tr('Un plugin ya se ejecuta en los dos lados, y `useCookie()` recuerda el tema.', 'A plugin already runs on both sides, and `useCookie()` remembers the theme.'),
          codeTabsCard(
            [
              {
                label: 'nuxt.config.ts',
                lang: 'TS',
                code: `export default defineNuxtConfig({
  css: ['@moni-labs/ui/styles'],
});`,
              },
              {
                label: 'plugins/moni-ui.ts',
                lang: 'TS',
                code: `import { configureMoni${tr(', LABELS_ES', '')} } from '@moni-labs/ui-vue';

export default defineNuxtPlugin(() => {
  configureMoni({ labels: ${tr('LABELS_ES', "{ close: 'Close this window' }")} });
});`,
              },
              {
                label: 'app.vue',
                lang: 'VUE',
                code: `<script setup lang="ts">
import { Button } from '@moni-labs/ui-vue';

const scheme = useCookie('scheme', { maxAge: 31536000 });
useHead({ htmlAttrs: { 'data-mn-scheme': scheme } });
</script>

<template>
  <Button @click="scheme = 'light'">${tr('Claro', 'Light')}</Button>
  <Button @click="scheme = 'dark'">${tr('Oscuro', 'Dark')}</Button>
</template>`,
              },
            ],
            p,
          ),
          docNote(
            tr(
              '¿Una web de archivos, sin servidor? [Un script de dos líneas](#/empezar/temas) recuerda el tema igual de bien.',
              'A site made of files, without a server? [A script of two lines](#/empezar/temas) remembers the theme just as well.',
            ),
          ),
        )}

        ${docSection(
          'politica',
          tr('Una política de seguridad estricta', 'A strict security policy'),
          tr(
            'La librería no ejecuta texto, no lo convierte en HTML ni añade etiquetas `<style>`. Con esta cabecera funciona todo:',
            'The library does not run text, does not turn it into HTML, and does not add `<style>` tags. With this header everything works:',
          ),
          codeBlock(`Content-Security-Policy: default-src 'self'; require-trusted-types-for 'script'`, p, 'HTTP'),
          dataTable(
            [tr('Si usas…', 'If you use…'), tr('Añade', 'Add')],
            (
              [
                [tr('El script del tema en el `<head>`', 'The script of the theme in the `<head>`'), "script-src 'self' 'nonce-…'"],
                [tr('`size` o `style` en lo que dibuja el servidor', '`size` or `style` in what the server draws'), "style-src-attr 'unsafe-inline'"],
                [tr('Los archivos de jsDelivr', 'The files of jsDelivr'), "script-src 'self' https://cdn.jsdelivr.net; style-src 'self' https://cdn.jsdelivr.net"],
                [tr('Las letras de Google Fonts', 'The type of Google Fonts'), "style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com"],
                [tr('Los iconos de `loadMaterialSymbols()`', 'The icons of `loadMaterialSymbols()`'), 'connect-src https://api.iconify.design'],
              ] as const
            ).map(([what, add]) => [withCode(what), add.split('; ').map(code).join('<br>')]),
            true,
          ),
          docNote(
            tr(
              'Todos los componentes se prueban con esa cabecera en Chromium, Firefox y WebKit.',
              'Every component is tested with that header in Chromium, Firefox and WebKit.',
            ),
          ),
        )}

        ${showcaseCard({
          id: 'texto-de-otros',
          prefix: p,
          openCode: true,
          lang: 'JS',
          title: tr('Lo que escribe la gente', 'What people write'),
          description: tr(
            'Los avisos, los diálogos y las opciones enseñan cada texto tal cual, sin interpretarlo. Escribe HTML y míralo.',
            'Notices, dialogs and options show each text as it is, without interpreting it. Write some HTML and see.',
          ),
          preview: `
            <form id="srv-form" class="mn-row mn-gap-3 mn-w-full" style="max-inline-size: 460px; align-items: flex-start; flex-wrap: nowrap">
              <div class="mn-field mn-w-full">
                <div class="mn-field-box">
                  <input id="srv-name" class="mn-field-input" value="&lt;b&gt;Ana&lt;/b&gt;" placeholder=" " autocomplete="off" />
                  <label class="mn-field-label" for="srv-name">${tr('Nombre', 'Name')}</label>
                </div>
              </div>
              <button type="submit" class="mn-button" data-mn-size="m">${tr('Avisar', 'Tell')}</button>
            </form>
          `,
          code: `import { showSnackbar } from '@moni-labs/ui';

showSnackbar(\`\${name} ${tr('se ha unido', 'has joined')}\`); // <b>Ana</b> ${tr('se ha unido', 'has joined')}`,
        })}
      `;
    },
    mount: (container, ctx) => {
      const tr = translator(ctx);
      const form = container.querySelector<HTMLFormElement>('#srv-form')!;
      const name = container.querySelector<HTMLInputElement>('#srv-name')!;
      const tell = (event: Event) => {
        event.preventDefault();
        showSnackbar(`${name.value || tr('Alguien', 'Someone')} ${tr('se ha unido', 'has joined')}`, { immediate: true });
      };
      form.addEventListener('submit', tell);
      return () => form.removeEventListener('submit', tell);
    },
  },
  {
    route: 'desarrollar/rendimiento',
    section: 'desarrollar',
    ...GROUP,
    title: 'Peso y rendimiento',
    titleEn: 'Weight and performance',
    shortTitle: 'Rendimiento',
    shortTitleEn: 'Performance',
    icon: ICONS.speed,
    summary: 'Lo que pesa cada parte, cómo llevar solo lo que usas y qué hace Moni UI para ir rápido.',
    summaryEn: 'What each part weighs, how to ship only what you use, and what Moni UI does to be fast.',
    keywords: ['rendimiento', 'peso', 'tamaño', 'rápido', 'brotli', 'gzip', 'autoload', 'memoria', 'medir'],
    keywordsEn: ['performance', 'weight', 'size', 'fast', 'brotli', 'gzip', 'autoload', 'memory', 'measure'],
    render: (ctx) => {
      const p = ctx.getCodePrefix();
      const en = isEnglish(ctx);
      const tr = translator(ctx);
      const weights = (rows: readonly SizeRow[]) =>
        weightBars(
          rows.map((row) => [escapeHtml(tr(row.es, row.en)), `${decimal(row.gzip, en)} KB`, row.brotli, `${decimal(row.brotli, en)} KB`]),
          [tr('Parte', 'Part'), 'Gzip', 'Brotli'],
        );
      return `
        ${docHero(
          'desarrollar/rendimiento',
          tr('Peso y rendimiento', 'Weight and performance'),
          tr('La página se pinta solo con CSS, y cada archivo tiene un límite de peso.', 'The page is painted with CSS alone, and every file has a weight limit.'),
        )}

        ${docSection(
          'de-un-vistazo',
          tr('De un vistazo', 'At a glance'),
          tr('Comprimido, como llega al navegador.', 'Compressed, as it reaches the browser.'),
          docCards(
            [
              [ICONS.palette, kb('css', en), tr('Todo el CSS. Solo la base, con los colores y la letra, son ' + kb('css-base', en) + '.', 'All the CSS. The base alone, with the colors and the type, is ' + kb('css-base', en) + '.')],
              [ICONS.speed, kb('autoload', en), tr('El JavaScript que baja primero. Después, solo el de lo que hay en la página.', 'The JavaScript that is downloaded first. Then, only that of what is on the page.')],
              [ICONS.widgets, kb('element', en), tr('Una etiqueta sola, como `<mn-switch>`.', 'One tag alone, such as `<mn-switch>`.')],
            ],
          ),
        )}

        ${docSection(
          'solo-lo-que-usas',
          tr('Lleva solo lo que usas', 'Ship only what you use'),
          tr(
            'En React y Vue ya es así: cada componente trae lo suyo y nada más. En lo demás, importa las piezas o deja que lleguen solas.',
            'In React and Vue it already works that way: each component brings what it needs and nothing else. Everywhere else, import the pieces or let them arrive on their own.',
          ),
          codeTabsCard(
            [
              {
                label: tr('Que lleguen solas', 'On their own'),
                lang: 'JS',
                code: `import '@moni-labs/ui/autoload'; // ${tr('el código de cada clase, cuando aparece', 'the code of each class, when it appears')}
import '@moni-labs/ui-elements/autoload'; // ${tr('cada etiqueta, cuando aparece', 'each tag, when it appears')}`,
              },
              {
                label: 'JavaScript',
                lang: 'JS',
                code: `import { enhanceTabs } from '@moni-labs/ui';

enhanceTabs(document.querySelector('.mn-tabs'));`,
              },
              {
                label: tr('Etiquetas', 'Tags'),
                lang: 'JS',
                code: `import '@moni-labs/ui-elements/register/switch';
import '@moni-labs/ui-elements/register/slider';`,
              },
              {
                label: 'CSS',
                lang: 'JS',
                code: `import '@moni-labs/ui/styles/base';
import '@moni-labs/ui/styles/components/button.min.css';
import '@moni-labs/ui/styles/components/field.min.css';`,
              },
            ],
            p,
          ),
          docNote(tr('El peso de cada hoja de estilos está en [CSS](#/desarrollar/estilos-css).', 'The weight of each stylesheet is in [CSS](#/desarrollar/estilos-css).')),
        )}

        ${docSection(
          'lo-que-pesa',
          tr('Lo que pesa cada parte', 'What each part weighs'),
          tr(
            'Cada una se mide sola, con todo lo que necesita: varias juntas pesan menos que su suma.',
            'Each one is measured on its own, with everything it needs: several together weigh less than their sum.',
          ),
          weights([...SIZES.start, ...SIZES.js]),
        )}

        ${docSection(
          'para-ir-rapido',
          tr('Qué hace para ir rápido', 'What it does to be fast'),
          '',
          docList([
            tr('Se pinta sin JavaScript: los botones, los campos, las tarjetas y casi todo lo demás son solo CSS.', 'It is painted without JavaScript: the buttons, the fields, the cards and almost everything else are only CSS.'),
            tr('Una sola función se ocupa de las ondas de todos los botones.', 'A single function looks after the ripples of every button.'),
            tr('Las animaciones que no acaban se paran cuando no se ven.', 'The animations that never end stop when they are not seen.'),
            tr('Los muelles del movimiento son curvas de CSS, ya calculadas.', 'The springs of the motion are CSS curves, already worked out.'),
            tr('Cuando un componente sale de la página, no deja nada en memoria.', 'When a component leaves the page, it leaves nothing in memory.'),
          ]),
        )}

        ${docSection(
          'midelo',
          tr('Mídelo tú', 'Measure it yourself'),
          tr('En el repositorio, estas órdenes fallan si algo pasa de su límite o deja memoria sin soltar.', 'In the repository, these commands fail if something goes over its limit or leaves memory behind.'),
          codeBlock(
            `bun run build
bun run size
bun run check:heap`,
            p,
            'Shell',
          ),
        )}
      `;
    },
  },
  {
    route: 'desarrollar/prefijo',
    section: 'desarrollar',
    ...GROUP,
    title: 'Tu prefijo',
    titleEn: 'Your prefix',
    icon: ICONS.label,
    summary: 'Las clases, las etiquetas y las variables, con el nombre de tu marca en vez de Moni UI.',
    summaryEn: 'The classes, the tags and the variables, with the name of your brand instead of Moni UI.',
    keywords: ['prefijo', 'marca', 'nombre', 'configureMoni', 'transformCssPrefix', 'transformHtmlPrefix', 'acme', 'cli'],
    keywordsEn: ['prefix', 'brand', 'name', 'configureMoni', 'transformCssPrefix', 'transformHtmlPrefix', 'acme', 'cli'],
    render: (ctx) => {
      const p = ctx.getCodePrefix();
      const tr = translator(ctx);
      const own = ownPrefix(p);
      return `
        ${docHero(
          'desarrollar/prefijo',
          tr('Tu prefijo', 'Your prefix'),
          tr('Las clases, las etiquetas y las variables pueden empezar por el nombre de tu marca.', 'The classes, the tags and the variables can start with the name of your brand.'),
        )}

        ${docSection(
          'pruebalo',
          tr('Pruébalo', 'Try it'),
          tr('Escribe uno. Cambian los ejemplos de aquí y los de toda la web.', 'Type one. The samples here change, and so do all the ones on this site.'),
          `<div class="guide-try">
            <b class="guide-big" data-guide-prefix aria-hidden="true" data-doc-visual><span>${escapeHtml(p)}</span><i>-button</i></b>
            <div class="mn-row mn-gap-4" style="align-items: flex-start">
            <div class="mn-field" id="px-field" style="inline-size: min(280px, 100%)">
              <div class="mn-field-box">
                <input id="px-input" class="mn-field-input" value="${escapeHtml(p)}" placeholder=" " autocomplete="off" autocapitalize="none" spellcheck="false" />
                <label class="mn-field-label" for="px-input">${tr('Prefijo', 'Prefix')}</label>
              </div>
            </div>
            <mn-chip-set id="px-presets" aria-label="${tr('Ejemplos', 'Examples')}" selectable style="min-block-size: 56px">
              ${PREFIXES.map((name) => `<button type="button" class="mn-chip" value="${name}" aria-pressed="${name === p}">${name}</button>`).join('')}
            </mn-chip-set>
            </div>
          </div>`,
          codeTabsCard(
            [
              {
                label: 'HTML',
                lang: 'HTML',
                code: `<button class="mn-button" data-mn-variant="tonal">${tr('Guardar', 'Save')}</button>

<mn-switch checked aria-label="Wi-Fi"></mn-switch>`,
              },
              {
                label: 'CSS',
                lang: 'CSS',
                code: `.mn-button {
  background: var(--mn-color-primary);
  border-radius: var(--mn-shape-md);
}`,
              },
            ],
            p,
          ),
          docNote(
            tr(
              'En React y Vue los componentes se llaman igual: `<Button>` escribe tus clases.',
              'In React and Vue the components keep their names: `<Button>` writes your classes.',
            ),
          ),
        )}

        <div id="px-steps" class="doc-page-stack">
          ${docSection(
            'en-tu-proyecto',
            tr('En tu proyecto', 'In your project'),
            tr('Dos pasos: la hoja de estilos con tu prefijo, y decírselo al código.', 'Two steps: the stylesheet with your prefix, and telling the code.'),
            codeTabsCard(
              [
                {
                  label: tr('1. Los estilos', '1. The styles'),
                  lang: 'Shell',
                  code: `npx @moni-labs/ui-cli init --prefix=${own}

# ${tr('Cada vez que actualices la librería', 'Every time you update the library')}
npx @moni-labs/ui-cli styles`,
                },
                {
                  label: tr('2. El código', '2. The code'),
                  lang: 'JS',
                  code: `// moni-ui.js
import { configureMoni } from '@moni-labs/ui';

configureMoni({ prefix: '${own}' });

// main.js
import './moni-ui.js'; // ${tr('Antes que nada de la librería', 'Before anything else of the library')}
import './moni-ui.css';
import '@moni-labs/ui/autoload';`,
                },
              ],
              p,
            ),
            docList([
              tr('`init` escribe `moni-ui.css` con todas las reglas y tu prefijo. No hace falta importar `@moni-labs/ui/styles`.', '`init` writes `moni-ui.css` with every rule and your prefix. There is no need to import `@moni-labs/ui/styles`.'),
              tr('`npx @moni-labs/ui-cli add button` trae los componentes con tu prefijo puesto.', '`npx @moni-labs/ui-cli add button` brings the components with your prefix on.'),
              tr(
                'En un servidor, el prefijo se da en los dos lados: [Servidor y seguridad](#/desarrollar/ssr-seguridad).',
                'With a server, the prefix is given on both sides: [Server and security](#/desarrollar/ssr-seguridad).',
              ),
            ]),
          )}

          ${docSection(
            'tus-piezas',
            tr('En tus propias piezas', 'In your own pieces'),
            tr('Para que tu código escriba siempre los nombres con el prefijo de la página, sea cual sea.', 'So that your code always writes the names with the prefix of the page, whatever it is.'),
            `<div id="px-names">${prefixNames(own, tr)}</div>`,
          )}

          ${docSection(
            'tu-version',
            tr('O tu propia versión', 'Or your own version'),
            tr(
              'Si la vais a usar en muchos proyectos, compila el repositorio con tu prefijo: salen los mismos paquetes, y no hay nada que ajustar en cada uno.',
              'If many projects are going to use it, build the repository with your prefix: the same packages come out, and there is nothing to set in each project.',
            ),
            codeBlock(`bun run build --prefix=${own} --out=dist-${own}`, p, 'Shell'),
          )}
        </div>
      `;
    },
    mount: (container, ctx) => {
      const tr = translator(ctx);
      const input = container.querySelector<HTMLInputElement>('#px-input')!;
      const field = container.querySelector<HTMLElement>('#px-field')!;
      const presets = container.querySelector<HTMLElement & { value: string }>('#px-presets')!;
      const steps = container.querySelector<HTMLElement>('#px-steps')!;
      const stop = new AbortController();
      const { signal } = stop;
      let shown = ownPrefix(ctx.getCodePrefix());

      const choose = (prefix: string) => {
        try {
          assertValidPrefix(prefix);
          input.setCustomValidity('');
        } catch {
          input.setCustomValidity(tr('Letras minúsculas, números y guiones, y la primera es una letra.', 'Small letters, numbers and hyphens, and the first one is a letter.'));
        }
        if (!validateField(field).valid) return;
        presets.value = prefix;
        const next = ownPrefix(prefix);
        for (const el of steps.querySelectorAll<HTMLElement>('[data-doc-code], [data-doc-copy]')) {
          for (const key of ['docCode', 'docCopy'] as const) {
            const text = el.dataset[key];
            if (text) el.dataset[key] = encodeURIComponent(decodeURIComponent(text).replaceAll(`prefix=${shown}`, `prefix=${next}`).replaceAll(`dist-${shown}`, `dist-${next}`).replaceAll(`prefix: '${shown}'`, `prefix: '${next}'`));
          }
        }
        shown = next;
        container.querySelector('#px-names')!.innerHTML = prefixNames(next, tr);
        container.querySelector('[data-guide-prefix] > span')!.textContent = prefix;
        ctx.setCodePrefix(prefix);
      };
      input.addEventListener('input', () => choose(input.value.trim()), { signal });
      presets.addEventListener(
        'change',
        () => {
          input.value = presets.value || 'mn';
          choose(input.value);
        },
        { signal },
      );
      return () => stop.abort();
    },
  },
];
