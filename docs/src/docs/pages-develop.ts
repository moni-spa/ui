/** The pages of “Develop” about using the library in a project: frameworks, tags, JavaScript, CSS and Tailwind. */

import { ICONS } from '../icons.ts';
import { cdn, ELEMENT_COUNT, kb, SIZES } from './facts.ts';
import {
  codeBlock,
  codeTabsCard,
  dataTable,
  docCards,
  docHero,
  docList,
  docNote,
  docQuestions,
  docSection,
  escapeHtml,
  formatCodeForPrefix,
  hubCardGrid,
  inTiles,
  live,
  propList,
  routeHref,
  weightBars,
  withCode,
} from './guide/kit.ts';
import { isEnglish, translator } from './i18n.ts';
import { COMPONENTS_OF, TAGS, tagAbout } from './reference.ts';
import type { DocPage } from './types.ts';

const GROUP = { group: 'En tu proyecto', groupEn: 'In your project' } as const;

/** Where each tag is explained. The rest are in the page of their component. */
const TAG_PAGES: Readonly<Record<string, string>> = { shape: 'estilos/formas', icon: 'estilos/iconos' };

/** The families that `@moni-labs/ui/styles` leaves out. */
const APART = new Set(['css-media', 'css-grid', 'css-utilities', 'css-prose']);

export const DEVELOP_PAGES: readonly DocPage[] = [
  {
    route: 'desarrollar',
    section: 'desarrollar',
    title: 'Desarrollar',
    titleEn: 'Develop',
    shortTitle: 'Desarrollar',
    shortTitleEn: 'Develop',
    icon: ICONS.code,
    summary: 'Cómo usar Moni UI en tu proyecto: frameworks, etiquetas, JavaScript, CSS, formularios y todo lo que hay detrás.',
    summaryEn: 'How to use Moni UI in your project: frameworks, tags, JavaScript, CSS, forms, and everything behind them.',
    keywords: ['desarrollar', 'desarrollo', 'guías', 'integrar', 'framework', 'api'],
    keywordsEn: ['develop', 'development', 'guides', 'integrate', 'framework', 'api'],
    hideToc: true,
    render: (ctx) => {
      const tr = translator(ctx);
      return `
        ${docHero(
          'desarrollar',
          tr('Desarrollar', 'Develop'),
          tr('Cómo usar Moni UI en tu proyecto, y lo que hay detrás.', 'How to use Moni UI in your project, and what is behind it.'),
        )}

        ${docSection(
          'en-tu-proyecto',
          tr('En tu proyecto', 'In your project'),
          '',
          hubCardGrid([
            {
              route: 'desarrollar/frameworks',
              title: tr('React, Vue y otros', 'React, Vue and others'),
              description: tr('Los mismos componentes en tu framework, también en Next.', 'The same components in your framework, Next included.'),
              icon: ICONS.code,
            },
            {
              route: 'desarrollar/web-components',
              title: 'Web components',
              description: tr(`${ELEMENT_COUNT} etiquetas que funcionan en cualquier página.`, `${ELEMENT_COUNT} tags that work in any page.`),
              icon: ICONS.widgets,
            },
            {
              route: 'desarrollar/enhancers',
              title: 'JavaScript',
              description: tr('Dar vida a tu HTML, y manejarlo desde tu código.', 'Bring your HTML to life, and drive it from your code.'),
              icon: ICONS.sparkles,
            },
            {
              route: 'desarrollar/estilos-css',
              title: 'CSS',
              description: tr('Qué hojas hay, cuánto pesan y cómo cambiar lo que quieras.', 'Which stylesheets there are, what they weigh, and how to change anything.'),
              icon: ICONS.color,
            },
            {
              route: 'desarrollar/tailwind',
              title: 'Tailwind CSS',
              description: tr('Los colores, la letra y las formas de Moni UI como clases de Tailwind.', 'The colors, type and shapes of Moni UI as Tailwind classes.'),
              icon: ICONS.air,
            },
          ]),
        )}

        ${docSection(
          'guias',
          tr('Guías', 'Guides'),
          '',
          hubCardGrid([
            {
              route: 'desarrollar/formularios',
              title: tr('Formularios', 'Forms'),
              description: tr('Qué envía cada control, los errores y los formatos.', 'What each control sends, errors and formats.'),
              icon: ICONS.check,
            },
            {
              route: 'desarrollar/eventos-overlays',
              title: tr('Lo que se abre encima', 'What opens on top'),
              description: tr('Avisos, diálogos y menús, desde el HTML o desde tu código.', 'Notices, dialogs and menus, from HTML or from your code.'),
              icon: ICONS.layers,
            },
            {
              route: 'desarrollar/layout-observadores',
              title: tr('Para montar lo tuyo', 'To build your own'),
              description: tr('Las piezas que usa la librería por dentro, para tus componentes.', 'The pieces that the library uses inside, for your own components.'),
              icon: ICONS.settings,
            },
            {
              route: 'desarrollar/accesibilidad',
              title: tr('Accesibilidad', 'Accessibility'),
              description: tr('Qué viene hecho y qué te toca a ti.', 'What comes done, and what is up to you.'),
              icon: ICONS.accessibility,
            },
            {
              route: 'desarrollar/ssr-seguridad',
              title: tr('Servidor y seguridad', 'Server and security'),
              description: tr('Páginas que llegan ya dibujadas, y políticas estrictas.', 'Pages that arrive already drawn, and strict policies.'),
              icon: ICONS.shield,
            },
            {
              route: 'desarrollar/rendimiento',
              title: tr('Rendimiento', 'Performance'),
              description: tr('Cuánto pesa cada parte y cómo llevar solo lo que usas.', 'What each part weighs, and how to carry only what you use.'),
              icon: ICONS.speed,
            },
            {
              route: 'desarrollar/prefijo',
              title: tr('Prefijo propio', 'Your own prefix'),
              description: tr('Cambia «mn-» por el nombre que quieras.', 'Change “mn-” for the name that you want.'),
              icon: ICONS.label,
            },
          ]),
        )}

        ${docSection(
          'referencia',
          tr('Referencia y pruebas', 'Reference and trials'),
          '',
          hubCardGrid([
            {
              route: 'desarrollar/api',
              title: 'API',
              description: tr('Todo lo que se puede importar, con buscador.', 'Everything that can be imported, with a search box.'),
              icon: ICONS.list,
            },
            {
              route: 'desarrollar/mcp',
              title: tr('Editores y asistentes', 'Editors and assistants'),
              description: tr('Que tu editor complete los nombres, y esta documentación como texto para una IA.', 'Let your editor complete the names, and these docs as text for an AI.'),
              icon: ICONS.robot,
            },
            {
              route: 'desarrollar/demos',
              title: 'Demos',
              description: tr('Un correo, unos ajustes y un reproductor, terminados.', 'A mailbox, some settings and a player, finished.'),
              icon: ICONS.apps,
            },
            {
              route: 'desarrollar/galeria-estados',
              title: 'Playground',
              description: tr('Mueve las opciones de un componente y copia su código.', 'Move the options of a component and copy its code.'),
              icon: ICONS.play,
            },
            {
              route: 'desarrollar/herramientas',
              title: tr('Mirar de cerca', 'Look up close'),
              description: tr('Las páginas con las que se revisa cada componente.', 'The pages used to check every component.'),
              icon: ICONS.search,
            },
          ]),
        )}
      `;
    },
  },

  {
    route: 'desarrollar/frameworks',
    section: 'desarrollar',
    ...GROUP,
    title: 'React, Vue y otros',
    titleEn: 'React, Vue and others',
    shortTitle: 'React, Vue y otros',
    shortTitleEn: 'React, Vue and others',
    icon: ICONS.code,
    summary: 'Los componentes de Moni UI en React, Next y Vue, y cómo usarla en Svelte, Solid, Angular, Astro o HTMX.',
    summaryEn: 'The Moni UI components in React, Next and Vue, and how to use it in Svelte, Solid, Angular, Astro or HTMX.',
    keywords: ['frameworks', 'react', 'next', 'vue', 'nuxt', 'svelte', 'solid', 'angular', 'astro', 'htmx', 'use client', 'v-model', 'useEnhancer', 'hooks'],
    keywordsEn: ['frameworks', 'react', 'next', 'vue', 'nuxt', 'svelte', 'solid', 'angular', 'astro', 'htmx', 'use client', 'v-model', 'useEnhancer', 'hooks'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          'desarrollar/frameworks',
          tr('React, Vue y otros', 'React, Vue and others'),
          tr('React y Vue tienen sus componentes. En lo demás, HTML y una línea.', 'React and Vue have their own components. Everywhere else, HTML and one line.'),
        )}

        ${docSection(
          'react-vue',
          tr('React y Vue', 'React and Vue'),
          tr(
            'Cada componente se pone en marcha al aparecer y se recoge al irse. La página de cada uno trae su código en React y en Vue, y todas sus propiedades.',
            'Each component starts when it appears, and cleans up when it leaves. The page of each one has its code in React and in Vue, and all its props.',
          ),
          codeTabsCard(
            [
              {
                label: 'React',
                lang: 'TSX',
                code: `// npm install @moni-labs/ui @moni-labs/ui-react
import '@moni-labs/ui/styles';
import { useState } from 'react';
import { Button, Dialog, Slider } from '@moni-labs/ui-react';

export function Settings() {
  const [volume, setVolume] = useState(40);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Slider
        aria-label="${tr('Volumen', 'Volume')}"
        value={volume}
        onChange={(event) => setVolume(Number(event.currentTarget.value))}
      />
      <Button onClick={() => setOpen(true)}>${tr('Borrar la cuenta', 'Delete the account')}</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="${tr('¿Borrar la cuenta?', 'Delete the account?')}"
        actions={<Button onClick={() => setOpen(false)}>${tr('Borrar', 'Delete')}</Button>}
      >
        ${tr('No se puede deshacer.', 'It cannot be undone.')}
      </Dialog>
    </>
  );
}`,
              },
              {
                label: 'Vue',
                lang: 'VUE',
                code: `<!-- npm install @moni-labs/ui @moni-labs/ui-vue -->
<script setup lang="ts">
import '@moni-labs/ui/styles';
import { ref } from 'vue';
import { Button, Dialog, Slider } from '@moni-labs/ui-vue';

const volume = ref(40);
const open = ref(false);
</script>

<template>
  <Slider v-model="volume" aria-label="${tr('Volumen', 'Volume')}" />
  <Button @click="open = true">${tr('Borrar la cuenta', 'Delete the account')}</Button>
  <Dialog v-model="open" title="${tr('¿Borrar la cuenta?', 'Delete the account?')}">
    ${tr('No se puede deshacer.', 'It cannot be undone.')}
    <template #actions>
      <Button @click="open = false">${tr('Borrar', 'Delete')}</Button>
    </template>
  </Dialog>
</template>`,
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'costumbres',
          tr('Lo que tienen en común', 'What they have in common'),
          '',
          docList([
            tr(
              '`id`, `class`, `style`, `aria-*`, `data-*` y `ref` llegan al elemento de la página.',
              '`id`, `class`, `style`, `aria-*`, `data-*` and `ref` reach the element of the page.',
            ),
            tr(
              'Tus funciones reciben el evento: el valor está en `event.currentTarget.value`, y lo demás en `event.detail`, con sus tipos.',
              'Your functions receive the event: the value is in `event.currentTarget.value`, and the rest in `event.detail`, with their types.',
            ),
            tr(
              'En React, con `value` manda tu código y con `defaultValue` el componente. En Vue, `v-model`.',
              'In React, with `value` your code is in charge, and with `defaultValue` the component is. In Vue, `v-model`.',
            ),
            tr(
              'Con un enrutador, di su enlace en `as`: `<Button as={Link} href="/ajustes">` o `<Button :as="RouterLink" to="/ajustes">`.',
              'With a router, give its link in `as`: `<Button as={Link} href="/settings">` or `<Button :as="RouterLink" to="/settings">`.',
            ),
            tr(
              '`showSnackbar()`, `confirmDialog()` y `configureMoni()` se importan del mismo paquete.',
              '`showSnackbar()`, `confirmDialog()` and `configureMoni()` are imported from the same package.',
            ),
            tr(
              'Si escribes la función aparte, el tipo del evento es `ElementEvent<Elemento, Evento>`: su `currentTarget` ya es tu elemento.',
              'If you write the function apart, the type of the event is `ElementEvent<Element, Event>`: its `currentTarget` is already your element.',
            ),
          ]),
        )}

        ${docSection(
          'next',
          'Next',
          tr(
            'Usa los componentes en cualquier página: los que solo se ven se dibujan en el servidor y no envían código. Lo que lleva estado o funciones va en un archivo con `\'use client\'`, como siempre.',
            'Use the components in any page: the ones that are only seen are drawn on the server and send no code. What has state or functions goes in a file with `\'use client\'`, as always.',
          ),
          codeTabsCard(
            [
              {
                label: 'layout.tsx',
                lang: 'TSX',
                code: `import '@moni-labs/ui/styles';
import type { ReactNode } from 'react';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="${tr('es', 'en')}">
      <body>{children}</body>
    </html>
  );
}`,
              },
              {
                label: 'page.tsx',
                lang: 'TSX',
                code: `import Link from 'next/link';
import { AppBar, Button, Card, CardBody, Select } from '@moni-labs/ui-react';
import { Volume } from './volume';

const languages = [
  { value: 'es', label: '${tr('Español', 'Spanish')}' },
  { value: 'en', label: '${tr('Inglés', 'English')}' },
];

export default function Page() {
  return (
    <>
      <AppBar title="${tr('Ajustes', 'Settings')}" />
      <Card>
        <CardBody>
          <Select label="${tr('Idioma', 'Language')}" name="language" options={languages} />
          <Volume />
        </CardBody>
      </Card>
      <Button as={Link} href="/account">${tr('Mi cuenta', 'My account')}</Button>
    </>
  );
}`,
              },
              {
                label: 'volume.tsx',
                lang: 'TSX',
                code: `'use client';

import { useState } from 'react';
import { Slider } from '@moni-labs/ui-react';

export function Volume() {
  const [volume, setVolume] = useState(40);

  return (
    <Slider
      aria-label="${tr('Volumen', 'Volume')}"
      value={volume}
      onChange={(event) => setVolume(Number(event.currentTarget.value))}
    />
  );
}`,
              },
            ],
            p,
          ),
          docNote(
            tr(
              'Los textos en tu idioma se dan una vez en el servidor y otra en el navegador: [aquí está cómo](#/desarrollar/ssr-seguridad).',
              'The texts in your language are given once on the server and once in the browser: [here is how](#/desarrollar/ssr-seguridad).',
            ),
          ),
        )}

        ${docSection(
          'use-enhancer',
          tr('Tu propio HTML', 'Your own HTML'),
          tr(
            '`useEnhancer()` pone en marcha cualquier función de `@moni-labs/ui` en un elemento tuyo, y la quita cuando se va. Aquí, un formulario que enseña cada error en su campo.',
            '`useEnhancer()` starts any function of `@moni-labs/ui` on an element of yours, and removes it when it leaves. Here, a form that shows each error in its field.',
          ),
          codeTabsCard(
            [
              {
                label: 'React',
                lang: 'TSX',
                code: `import { enhanceForm } from '@moni-labs/ui';
import { Button, TextField, useEnhancer } from '@moni-labs/ui-react';

export function SignUp() {
  const form = useEnhancer<HTMLFormElement>(enhanceForm);

  return (
    <form ref={form} action="/signup">
      <TextField label="${tr('Correo', 'Email')}" name="email" type="email" required />
      <Button type="submit">${tr('Crear cuenta', 'Create account')}</Button>
    </form>
  );
}`,
              },
              {
                label: 'Vue',
                lang: 'VUE',
                code: `<script setup lang="ts">
import { enhanceForm } from '@moni-labs/ui';
import { Button, TextField, useEnhancer } from '@moni-labs/ui-vue';

const form = useEnhancer<HTMLFormElement>(enhanceForm);
</script>

<template>
  <form ref="form" action="/signup">
    <TextField label="${tr('Correo', 'Email')}" name="email" type="email" required />
    <Button type="submit">${tr('Crear cuenta', 'Create account')}</Button>
  </form>
</template>`,
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'otros',
          tr('Svelte, Solid, Angular, Astro, HTMX…', 'Svelte, Solid, Angular, Astro, HTMX…'),
          tr(
            'Escribe el HTML de cada componente. Con `@moni-labs/ui/autoload`, lo que aparezca funciona, también si llega después, y se recoge al quitarlo.',
            'Write the HTML of each component. With `@moni-labs/ui/autoload`, whatever appears works, also when it arrives later, and it is cleaned up when it goes away.',
          ),
          codeTabsCard(
            [
              {
                label: 'Svelte',
                lang: 'SVELTE',
                code: `<!-- main.js -->
<!-- import '@moni-labs/ui/styles'; -->
<!-- import '@moni-labs/ui/autoload'; -->

<script>
  let part = $state(0);
</script>

<div class="mn-tabs" onchange={(event) => (part = event.detail.index)}>
  <button class="mn-tab">${tr('Vuelos', 'Flights')}</button>
  <button class="mn-tab">${tr('Hoteles', 'Hotels')}</button>
</div>

{#if part === 0}<Flights />{:else}<Hotels />{/if}`,
              },
              {
                label: 'Solid',
                lang: 'JSX',
                code: `import '@moni-labs/ui/styles';
import '@moni-labs/ui/autoload';
import { createSignal, Show } from 'solid-js';

export function Trip() {
  const [part, setPart] = createSignal(0);

  return (
    <>
      <div class="mn-tabs" onChange={(event) => setPart(event.detail.index)}>
        <button class="mn-tab">${tr('Vuelos', 'Flights')}</button>
        <button class="mn-tab">${tr('Hoteles', 'Hotels')}</button>
      </div>
      <Show when={part() === 0} fallback={<Hotels />}>
        <Flights />
      </Show>
    </>
  );
}`,
              },
              {
                label: 'Angular',
                lang: 'TS',
                code: `// styles.css: @import '@moni-labs/ui/styles';
// main.ts: import '@moni-labs/ui/autoload';
import { Component, signal } from '@angular/core';
import type { TabsDetail } from '@moni-labs/ui';

@Component({
  selector: 'app-trip',
  template: \`
    <div class="mn-tabs" (change)="choose($event)">
      <button class="mn-tab">${tr('Vuelos', 'Flights')}</button>
      <button class="mn-tab">${tr('Hoteles', 'Hotels')}</button>
    </div>
  \`,
})
export class Trip {
  part = signal(0);

  choose(event: Event) {
    this.part.set((event as CustomEvent<TabsDetail>).detail.index);
  }
}`,
              },
              {
                label: 'Astro',
                lang: 'ASTRO',
                code: `---
import '@moni-labs/ui/styles';
---

<div class="mn-tabs">
  <button class="mn-tab">${tr('Vuelos', 'Flights')}</button>
  <button class="mn-tab">${tr('Hoteles', 'Hotels')}</button>
</div>

<script>
  import '@moni-labs/ui/autoload';
</script>`,
              },
              {
                label: 'HTMX',
                lang: 'HTML',
                code: `<link rel="stylesheet" href="${cdn('ui', 'dist/styles/moni-ui.min.css')}">
<script type="module" src="${cdn('ui-elements', 'dist/cdn/autoload.js')}"></script>

<button class="mn-button" hx-get="/rooms" hx-target="#rooms">
  ${tr('Ver habitaciones', 'See the rooms')}
</button>
<div id="rooms"></div>`,
              },
            ],
            p,
          ),
          docNote(
            tr(
              'Si prefieres llevarlo tú, `enhanceAll(root)` al montar una vista y, al quitarla, la función que devuelve.',
              'If you would rather do it yourself, `enhanceAll(root)` when a view is mounted and, when it is removed, the function that it returns.',
            ),
          ),
        )}

        ${docSection(
          'etiquetas',
          tr('Las etiquetas en una plantilla', 'The tags in a template'),
          tr(
            'Las de [`@moni-labs/ui-elements`](#/desarrollar/web-components) valen en todos. A dos de ellos hay que decirles que no son un error.',
            'Those of [`@moni-labs/ui-elements`](#/desarrollar/web-components) work in all of them. Two of them have to be told that they are not a mistake.',
          ),
          propList(
            [
              {
                name: 'Vue',
                description: tr(
                  'En `vite.config.ts`: `vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith(\'mn-\') } } })`. Con los componentes de `@moni-labs/ui-vue` no hace falta.',
                  'In `vite.config.ts`: `vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith(\'mn-\') } } })`. The components of `@moni-labs/ui-vue` do not need it.',
                ),
              },
              {
                name: 'Angular',
                description: tr(
                  'En el componente: `schemas: [CUSTOM_ELEMENTS_SCHEMA]`. Con una referencia sabes su tipo: `<mn-slider #light (change)="set(light.value)">`.',
                  'In the component: `schemas: [CUSTOM_ELEMENTS_SCHEMA]`. With a reference you get its type: `<mn-slider #light (change)="set(light.value)">`.',
                ),
              },
              {
                name: 'Svelte / Astro',
                description: tr('Nada: escribe la etiqueta y ya.', 'Nothing: just write the tag.'),
              },
            ],
            p,
          ),
          docNote(
            tr(
              'Si las opciones de un `<mn-select>` o de un `<mn-combobox>` cambian, pásalas en su propiedad `options` en vez de escribirlas con un bucle. En Angular, `[options]="cities"`.',
              'When the options of an `<mn-select>` or an `<mn-combobox>` change, pass them in its `options` property instead of writing them with a loop. In Angular, `[options]="cities"`.',
            ),
          ),
        )}

        ${docSection(
          'si-algo-no-va',
          tr('Si algo no va', 'If something does not work'),
          '',
          docQuestions([
            [
              tr('En Next, un botón no hace nada', 'In Next, a button does nothing'),
              tr(
                'Una función como `onClick` solo llega al navegador desde un archivo con `\'use client\'`. Pasa ese trozo a un archivo suyo.',
                'A function such as `onClick` only reaches the browser from a file with `\'use client\'`. Move that piece to a file of its own.',
              ),
            ],
            [
              tr('El valor vuelve atrás', 'The value goes back'),
              tr(
                'Con `value` o `checked`, manda tu código: guarda lo nuevo en `onChange`. Si solo quieres un valor de partida, usa `defaultValue` o `defaultChecked`.',
                'With `value` or `checked`, your code is in charge: keep the new one in `onChange`. If you only want something to start with, use `defaultValue` or `defaultChecked`.',
              ),
            ],
            [
              tr('Los textos salen en inglés', 'I want the texts in another language'),
              tr(
                'Es el idioma de partida. Con `configureMoni({ labels: LABELS_ES })` pasan a español, y cada uno se puede cambiar: [Temas y textos](#/empezar/temas).',
                'They start in English. With `configureMoni({ labels: LABELS_ES })` they change to Spanish, and each one can be changed: [Themes and texts](#/empezar/temas).',
              ),
            ],
            [
              tr('Algo se mueve al cargar la página', 'Something moves when the page loads'),
              tr(
                'Si importas el CSS por componentes, añade `elements.min.css`: guarda el sitio de lo que se dibuja en el navegador, como un slider.',
                'If you import the CSS by components, add `elements.min.css`: it keeps the place of what is drawn in the browser, such as a slider.',
              ),
            ],
            [
              tr('Lo que aparece después no funciona', 'What appears later does not work'),
              tr(
                '`enhanceAll()` solo mira lo que hay en ese momento. Usa `@moni-labs/ui/autoload`, que sigue pendiente.',
                '`enhanceAll()` only looks at what is there at that time. Use `@moni-labs/ui/autoload`, which keeps watching.',
              ),
            ],
          ]),
        )}
      `;
    },
  },

  {
    route: 'desarrollar/web-components',
    section: 'desarrollar',
    ...GROUP,
    title: 'Web components',
    titleEn: 'Web components',
    shortTitle: 'Web components',
    shortTitleEn: 'Web components',
    icon: ICONS.widgets,
    summary: `Las ${ELEMENT_COUNT} etiquetas de Moni UI: cómo importar solo las que usas, sus valores, sus eventos y los formularios.`,
    summaryEn: `The ${ELEMENT_COUNT} tags of Moni UI: how to import only the ones you use, their values, their events, and forms.`,
    keywords: ['web components', 'custom elements', 'elementos', 'etiquetas', 'elements', 'registrar', 'autoload', 'cdn', 'state'],
    keywordsEn: ['web components', 'custom elements', 'elements', 'tags', 'register', 'autoload', 'cdn', 'state'],
    render: (ctx) => {
      const tr = translator(ctx);
      const en = isEnglish(ctx);
      const p = ctx.getCodePrefix();
      const pageOf = (key: string): string =>
        TAG_PAGES[key] ?? `componentes/${Object.keys(COMPONENTS_OF).find((slug) => COMPONENTS_OF[slug]!.some((name) => name.toLowerCase() === key.replaceAll('-', '')))}`;
      return `
        ${docHero(
          'desarrollar/web-components',
          'Web components',
          tr('Componentes que se escriben como una etiqueta más, en cualquier página.', 'Components that are written as one more tag, in any page.'),
        )}

        ${docSection(
          'registro',
          tr('Importa las que usas', 'Import the ones you use'),
          tr(
            `Una línea por etiqueta. \`<mn-switch>\` pesa ${kb('element', en)}; todas juntas, ${kb('elements', en)}.`,
            `One line for each tag. \`<mn-switch>\` weighs ${kb('element', en)}; all of them together, ${kb('elements', en)}.`,
          ),
          codeTabsCard(
            [
              {
                label: tr('Una a una', 'One by one'),
                lang: 'JS',
                code: `import '@moni-labs/ui/styles';

import '@moni-labs/ui-elements/register/slider';
import '@moni-labs/ui-elements/register/switch';`,
              },
              {
                label: tr('Según aparecen', 'As they appear'),
                lang: 'JS',
                code: `import '@moni-labs/ui/styles';

// ${tr('Descarga cada etiqueta la primera vez que sale en la página', 'Downloads each tag the first time it is in the page')}
import '@moni-labs/ui-elements/autoload';`,
              },
              {
                label: tr('Todas', 'All of them'),
                lang: 'JS',
                code: `import '@moni-labs/ui/styles';
import '@moni-labs/ui-elements/register';`,
              },
              {
                label: tr('Sin instalar nada', 'Without installing'),
                lang: 'HTML',
                code: `<link rel="stylesheet" href="${cdn('ui', 'dist/styles/moni-ui.min.css')}">
<script type="module" src="${cdn('ui-elements', 'dist/cdn/autoload.js')}"></script>

<mn-switch checked aria-label="Wi-Fi"></mn-switch>`,
              },
            ],
            p,
          ),
          docNote(
            tr(
              'La hoja de estilos les guarda el sitio mientras llegan, para que nada se mueva. Si importas el CSS por componentes, es `elements.min.css`.',
              'The stylesheet keeps their place while they arrive, so that nothing moves. If you import the CSS by components, it is `elements.min.css`.',
            ),
          ),
        )}

        ${docSection(
          'valor-y-eventos',
          tr('Como los controles del navegador', 'Like the controls of the browser'),
          tr(
            'El atributo `value` es el de partida y la propiedad, el de ahora. `input` avisa en cada paso, y `change` al terminar. Cambiar el valor desde tu código no avisa.',
            'The `value` attribute is the first one, and the property is the one now. `input` tells each step, and `change` the end. Changing the value from your code tells nothing.',
          ),
          codeBlock(
            `<form id="room">
  <mn-slider name="light" aria-label="${tr('Luz', 'Light')}" value="40"></mn-slider>
  <mn-switch name="heating" aria-label="${tr('Calefacción', 'Heating')}"></mn-switch>
</form>

<script type="module">
  const light = document.querySelector('mn-slider');

  light.value = '60';
  light.addEventListener('change', (event) => {
    console.log(event.detail.value);
  });
</script>`,
            p,
          ),
          docList([
            tr(
              'Van en un `<form>` como cualquier control: se envían con su `name`, y `required` y el botón de vaciar funcionan.',
              'They go in a `<form>` like any control: they are sent with their `name`, and `required` and the reset button work.',
            ),
            tr(
              'Escriben HTML normal, sin shadow DOM: tu CSS llega a todo, y un `<label>` alrededor les da nombre.',
              'They write plain HTML, without shadow DOM: your CSS reaches everything, and a `<label>` around gives them a name.',
            ),
            tr(
              'Un atributo de dos palabras lleva guion, y su propiedad no: `show-value` y `showValue`.',
              'An attribute of two words has a hyphen, and its property does not: `show-value` and `showValue`.',
            ),
            tr(
              'Con TypeScript, `document.querySelector(\'mn-slider\')` ya sabe su tipo y el de sus eventos.',
              'With TypeScript, `document.querySelector(\'mn-slider\')` already knows its type, and that of its events.',
            ),
          ]),
        )}

        ${docSection(
          'catalogo-wc',
          tr('Todas las etiquetas', 'Every tag'),
          tr('En la página de cada una están sus atributos, sus eventos y sus ejemplos.', 'The page of each one has its attributes, its events and its examples.'),
          inTiles(`<dl class="doc-props">
            ${Object.keys(TAGS)
              .map(
                (key) => `
                  <div>
                    <dt><a href="${routeHref(`${pageOf(key)}${TAG_PAGES[key] ? '' : '/desarrollo'}`)}"><code>${escapeHtml(formatCodeForPrefix(`<mn-${key}>`, p, 'HTML'))}</code></a></dt>
                    <dd>${withCode(tagAbout(key))}</dd>
                  </div>`,
              )
              .join('')}
          </dl>`),
        )}

        ${docSection(
          'estados',
          tr('Estilo según el estado', 'Styles for each state'),
          tr(
            'Las que van en un formulario dicen cuándo están mal o apagadas, y `<mn-switch>`, cuándo está encendido.',
            'The ones that go in a form say when they are wrong or off, and `<mn-switch>`, when it is on.',
          ),
          codeBlock(
            `mn-select:state(invalid) {
  outline: 2px solid var(--mn-color-error);
}

label:has(mn-switch:state(checked)) {
  background: var(--mn-color-primary-container);
}`,
            p,
            'CSS',
          ),
        )}

        ${docSection(
          'con-otro-nombre',
          tr('Con otro nombre', 'With another name'),
          tr(
            'Si `mn-` ya está cogido en tu página, regístralas con el tuyo. Los estilos tienen que llevar [el mismo prefijo](#/desarrollar/prefijo).',
            'If `mn-` is already taken in your page, register them with yours. The styles have to carry [the same prefix](#/desarrollar/prefijo).',
          ),
          codeBlock(
            `import { defineElements, defineSwitch } from '@moni-labs/ui-elements';

defineSwitch({ prefix: 'acme' }); // <acme-switch>
defineElements({ prefix: 'acme' }); // ${tr('todas', 'all of them')}`,
            p,
            'JS',
          ),
          docNote(
            tr(
              'Hay una función por etiqueta, de `defineButtonGroup()` a `defineTooltip()`. `defineElements({ include: [\'slider\', \'tabs\'] })` registra varias; todos los nombres están en `ELEMENT_KEYS`.',
              'There is one function for each tag, from `defineButtonGroup()` to `defineTooltip()`. `defineElements({ include: [\'slider\', \'tabs\'] })` registers several; all the names are in `ELEMENT_KEYS`.',
            ),
          ),
        )}
      `;
    },
  },

  {
    route: 'desarrollar/enhancers',
    section: 'desarrollar',
    ...GROUP,
    title: 'JavaScript',
    titleEn: 'JavaScript',
    shortTitle: 'JavaScript',
    shortTitleEn: 'JavaScript',
    icon: ICONS.sparkles,
    summary: 'Cómo dar vida al HTML de Moni UI: que se ocupe solo, uno a uno o todo de una vez, con sus opciones y sus eventos.',
    summaryEn: 'How to bring the HTML of Moni UI to life: on its own, one by one or all at once, with its options and its events.',
    keywords: ['javascript', 'enhancers', 'enhance', 'autoload', 'autocargador', 'enhanceAll', 'manual', 'opciones', 'eventos', 'change', 'detail'],
    keywordsEn: ['javascript', 'enhancers', 'enhance', 'autoload', 'enhanceAll', 'manual', 'options', 'events', 'change', 'detail'],
    render: (ctx) => {
      const tr = translator(ctx);
      const en = isEnglish(ctx);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          'desarrollar/enhancers',
          'JavaScript',
          tr('Da a tu HTML las teclas, el foco, los menús y el arrastre.', 'Gives your HTML its keys, its focus, its menus and its dragging.'),
        )}

        ${docSection(
          'empezar-js',
          tr('Tres formas de empezar', 'Three ways to start'),
          tr(
            'React, Vue y las etiquetas ya lo hacen solos. Esto es para el HTML con clases.',
            'React, Vue and the tags already do it on their own. This is for HTML with classes.',
          ),
          codeTabsCard(
            [
              {
                label: tr('Que se ocupe solo', 'Let it take care'),
                lang: 'JS',
                code: `import '@moni-labs/ui/autoload';`,
              },
              {
                label: tr('Uno a uno', 'One by one'),
                lang: 'JS',
                code: `import { enhanceTabs } from '@moni-labs/ui';

const tabs = enhanceTabs(document.querySelector('.mn-tabs'), {
  onChange: ({ index }) => console.log(index),
});

tabs.select(1); // ${tr('las mueve desde tu código', 'moves them from your code')}
tabs(); // ${tr('quita el comportamiento', 'removes the behavior')}`,
              },
              {
                label: tr('Todo de una vez', 'All at once'),
                lang: 'JS',
                code: `import { enhanceAll } from '@moni-labs/ui';

const undo = enhanceAll(document.querySelector('main'));

undo(); // ${tr('cuando esa parte de la página se va', 'when that part of the page goes away')}`,
              },
            ],
            p,
          ),
          propList(
            [
              {
                name: '@moni-labs/ui/autoload',
                description: tr(
                  `Descarga el código de cada componente cuando aparece, también si llega después, y lo recoge cuando se va. Empieza con ${kb('autoload', en)}.`,
                  `Downloads the code of each component when it appears, also when it arrives later, and cleans up when it leaves. It starts with ${kb('autoload', en)}.`,
                ),
              },
              {
                name: 'enhanceTabs()…',
                description: tr(
                  `Una función por componente. Tu app solo lleva las que importas: las pestañas son ${kb('tabs', en)}.`,
                  `One function for each component. Your app only carries the ones you import: the tabs are ${kb('tabs', en)}.`,
                ),
              },
              {
                name: 'enhanceAll()',
                description: tr(
                  `Todos los componentes que hay en ese momento dentro de lo que le das. Lleva el código de todos: ${kb('enhance-all', en)}.`,
                  `Every component that is there at that time, inside what you give it. It carries the code of all of them: ${kb('enhance-all', en)}.`,
                ),
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'opciones',
          tr('Las opciones, en el HTML o en el código', 'The options, in the HTML or in the code'),
          tr(
            'Toda opción que no sea una función se puede escribir como atributo: `autoplayMs` es `data-mn-autoplay-ms`. Lo que está en el código gana.',
            'Every option that is not a function can be written as an attribute: `autoplayMs` is `data-mn-autoplay-ms`. What is in the code wins.',
          ),
          codeTabsCard(
            [
              {
                label: 'HTML',
                lang: 'HTML',
                code: `<div class="mn-carousel" data-mn-loop data-mn-autoplay-ms="5000">
  ...
</div>`,
              },
              {
                label: 'JavaScript',
                lang: 'JS',
                code: `import { enhanceCarousel } from '@moni-labs/ui';

enhanceCarousel(carousel, { loop: true, autoplayMs: 5000 });`,
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'eventos',
          tr('Los eventos', 'The events'),
          tr(
            'Se escuchan como los del navegador, y lo que ha pasado está en `event.detail`. Es lo mismo que reciben las funciones `onChange`, `onInput` u `onOpenChange` de las opciones.',
            'They are listened to like those of the browser, and what happened is in `event.detail`. It is the same that the `onChange`, `onInput` or `onOpenChange` functions of the options receive.',
          ),
          codeBlock(
            `carousel.addEventListener('change', (event) => {
  console.log(event.detail.index);
});`,
            p,
            'JS',
          ),
          propList(
            [
              { name: 'change', description: tr('Hay un valor nuevo, y es el definitivo.', 'There is a new value, and it is the final one.') },
              { name: 'input', description: tr('En cada paso: mientras se arrastra o se escribe.', 'At each step: while dragging or typing.') },
              {
                name: 'openchange',
                description: tr('Algo se ha abierto o cerrado. No sube por la página: escúchalo en el propio elemento.', 'Something has opened or closed. It does not go up the page: listen to it on the element itself.'),
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'conviene-saber',
          tr('Conviene saber', 'Good to know'),
          '',
          docList([
            tr(
              'Lo tuyo manda: si montas un elemento con tus opciones, ocupa el lugar de lo que había puesto el autoload o `enhanceAll()`.',
              'Yours is in charge: if you set up an element with your options, it takes the place of what the autoload or `enhanceAll()` had set up.',
            ),
            tr(
              '`data-mn-manual` deja un elemento fuera del autoload y de `enhanceAll()`.',
              '`data-mn-manual` leaves an element out of the autoload and of `enhanceAll()`.',
            ),
            tr(
              'No hace falta escribir `role`, `aria-expanded` o `tabindex`: los pone el comportamiento.',
              'There is no need to write `role`, `aria-expanded` or `tabindex`: the behavior adds them.',
            ),
            tr(
              'Si solo importas funciones sueltas, llama una vez a `installPress()`, para que la onda salga de donde se pulsa y lo deshabilitado no responda, y a `installPolyfills()`, que da a algunos navegadores lo que aún no tienen. El autoload y `enhanceAll()` ya lo hacen.',
              'If you only import single functions, call `installPress()` once, so that the ripple starts where it is pressed and what is disabled does not answer, and `installPolyfills()`, which gives some browsers what they still lack. The autoload and `enhanceAll()` already do it.',
            ),
            tr(
              'Las funciones están en la pestaña Desarrollo de cada componente, y todas juntas en la [API](#/desarrollar/api).',
              'The functions are in the Develop tab of each component, and all of them together in the [API](#/desarrollar/api).',
            ),
          ]),
        )}
      `;
    },
  },

  {
    route: 'desarrollar/estilos-css',
    section: 'desarrollar',
    ...GROUP,
    title: 'CSS',
    titleEn: 'CSS',
    shortTitle: 'CSS',
    shortTitleEn: 'CSS',
    icon: ICONS.color,
    summary: 'Las hojas de estilo de Moni UI, cuánto pesa cada una y cómo cambiar un componente con tu CSS.',
    summaryEn: 'The stylesheets of Moni UI, what each one weighs, and how to change a component with your CSS.',
    keywords: ['css', 'estilos', 'hojas', 'layer', 'capas', 'módulos', 'scope', 'tokens', 'variables', 'personalizar', 'peso'],
    keywordsEn: ['css', 'styles', 'stylesheets', 'layer', 'modules', 'scope', 'tokens', 'variables', 'customize', 'weight'],
    render: (ctx) => {
      const tr = translator(ctx);
      const en = isEnglish(ctx);
      const p = ctx.getCodePrefix();
      const file = (id: string) => SIZES.css.find((row) => row.id === id)!.file.split('/').at(-1)!;
      return `
        ${docHero(
          'desarrollar/estilos-css',
          'CSS',
          tr('Una hoja para todo, o solo las piezas que uses.', 'One stylesheet for everything, or only the pieces you use.'),
        )}

        ${docSection(
          'hojas',
          tr('Qué importar', 'What to import'),
          tr('Lo normal es la primera. El peso es comprimido, como llega al navegador.', 'The usual one is the first. The weight is compressed, as it reaches the browser.'),
          propList(
            [
              { name: '@moni-labs/ui/styles', kind: kb('css', en), description: tr('Todos los componentes.', 'Every component.') },
              {
                name: '@moni-labs/ui/styles/base',
                kind: kb('css-base', en),
                description: tr('Los colores, la letra y las superficies, sin componentes. Es la base para ir pieza a pieza.', 'The colors, the type and the surfaces, without components. It is the base to go piece by piece.'),
              },
              {
                name: '@moni-labs/ui/styles/tokens',
                kind: kb('css-tokens', en),
                description: tr('Solo los valores: no pinta nada. Para usar los colores y las formas en tus propios componentes.', 'Only the values: it paints nothing. To use the colors and the shapes in your own components.'),
              },
              {
                name: '@moni-labs/ui/styles/scoped',
                description: tr('Todo, pero solo dentro de `.mn-scope`. Para [una web que ya existe](#/empezar/arquitectura).', 'Everything, but only inside `.mn-scope`. For [an existing site](#/empezar/arquitectura).'),
              },
              {
                name: '@moni-labs/ui/styles/tailwind',
                description: tr('Los valores como [clases de Tailwind](#/desarrollar/tailwind).', 'The values as [Tailwind classes](#/desarrollar/tailwind).'),
              },
            ],
            p,
            'tiles',
          ),
        )}

        ${docSection(
          'modulos-css',
          tr('Pieza a pieza', 'Piece by piece'),
          tr('Importa la base y las familias que uses. Las marcadas «aparte» no vienen en la hoja completa.', 'Import the base and the families you use. The ones marked “apart” are not in the whole stylesheet.'),
          codeBlock(
            `import '@moni-labs/ui/styles/base';
import '@moni-labs/ui/styles/components/button.min.css';
import '@moni-labs/ui/styles/components/field.min.css';
import '@moni-labs/ui/styles/components/overlays.min.css';`,
            p,
            'JS',
          ),
          weightBars(
            SIZES.css
              .filter((row) => row.file.startsWith('components/'))
              .map((row) => [`<code>${file(row.id).replace('.min', '<wbr>.min')}</code>`, row[en ? 'en' : 'es'], row.brotli, kb(row.id, en), APART.has(row.id) ? tr('Aparte', 'Apart') : '']),
            [tr('Archivo', 'File'), tr('Qué viste', 'What it dresses'), tr('Pesa', 'Weighs')],
          ),
        )}

        ${docSection(
          'cambiar',
          tr('Cambiar lo que quieras', 'Change what you want'),
          tr(
            'Escribe CSS normal sobre la clase: [siempre gana](#/empezar/arquitectura) al de Moni UI. Con las variables `--mn-*` cambias a la vez todo lo que las usa, en la página o en una parte.',
            'Write plain CSS on the class: [it always wins](#/empezar/arquitectura) over that of Moni UI. With the `--mn-*` variables you change everything that uses them at once, in the page or in a part.',
          ),
          codeBlock(
            `/* ${tr('Todos los botones', 'Every button')} */
.mn-button {
  text-transform: uppercase;
}

/* ${tr('Esquinas más rectas en toda la página', 'Squarer corners in the whole page')} */
:root {
  --mn-shape-lg: 8px;
  --mn-shape-xl: 12px;
}

/* ${tr('Otro color solo en esta parte', 'Another color only in this part')} */
.checkout {
  --mn-color-primary: #0b6b3a;
  --mn-color-on-primary: #ffffff;
}`,
            p,
            'CSS',
          ),
          docList([
            tr('Los valores de cada cosa están en [Estilos](#/estilos).', 'The values of each thing are in [Styles](#/estilos).'),
            tr(
              'Las variables que empiezan por `--_` son de cada componente y pueden cambiar en cualquier versión.',
              'The variables that start with `--_` belong to each component, and can change in any version.',
            ),
            tr('Para una paleta entera, mejor [un tema](#/empezar/temas): cuida el contraste.', 'For a whole palette, better [a theme](#/empezar/temas): it takes care of the contrast.'),
          ]),
        )}

        ${docSection(
          'orden-capas',
          tr('Con otras capas', 'With other layers'),
          tr(
            'Los estilos de Moni UI van en capas que empiezan por `mn.`, siempre en este orden. Si tu CSS también usa capas, di primero en qué orden van: la última gana.',
            'The styles of Moni UI go in layers that start with `mn.`, always in this order. If your CSS uses layers too, say first in which order they go: the last one wins.',
          ),
          codeBlock(
            `/* ${tr('Dentro de Moni UI: reset, tokens, base, surfaces, components, variants, utilities', 'Inside Moni UI: reset, tokens, base, surfaces, components, variants, utilities')} */
@layer reset, mn, components;

@import '@moni-labs/ui/styles';`,
            p,
            'CSS',
          ),
        )}
      `;
    },
  },

  {
    route: 'desarrollar/tailwind',
    section: 'desarrollar',
    ...GROUP,
    title: 'Tailwind CSS',
    titleEn: 'Tailwind CSS',
    shortTitle: 'Tailwind CSS',
    shortTitleEn: 'Tailwind CSS',
    icon: ICONS.air,
    summary: 'Los componentes de Moni UI con las clases de Tailwind 4, y sus colores, su letra y sus formas como clases nuevas.',
    summaryEn: 'The Moni UI components with the classes of Tailwind 4, and its colors, type and shapes as new classes.',
    keywords: ['tailwind', 'tailwindcss', 'clases', 'utilidades', 'theme', 'layer', 'dark', 'bg-primary'],
    keywordsEn: ['tailwind', 'tailwindcss', 'classes', 'utilities', 'theme', 'layer', 'dark', 'bg-primary'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          'desarrollar/tailwind',
          'Tailwind CSS',
          tr('Los componentes de Moni UI y las clases de Tailwind 4, juntos.', 'The Moni UI components and the classes of Tailwind 4, together.'),
        )}

        ${docSection(
          'configuracion',
          tr('Prepararlo', 'Set it up'),
          tr(
            'La primera línea es la importante: con ese orden, tus clases ganan a los componentes, y los componentes a los ajustes de partida de Tailwind.',
            'The first line is the important one: in that order, your classes win over the components, and the components over the starting settings of Tailwind.',
          ),
          codeTabsCard(
            [
              {
                label: tr('Con los componentes', 'With the components'),
                lang: 'CSS',
                code: `@layer theme, base, mn, components, utilities;

@import 'tailwindcss';
@import '@moni-labs/ui/styles';
@import '@moni-labs/ui/styles/tailwind';`,
              },
              {
                label: tr('Solo los valores', 'Only the values'),
                lang: 'CSS',
                code: `/* ${tr('Tus componentes, con los colores, la letra y las formas de Moni UI', 'Your components, with the colors, type and shapes of Moni UI')} */
@import 'tailwindcss';
@import '@moni-labs/ui/styles/tokens';
@import '@moni-labs/ui/styles/tailwind';`,
              },
            ],
            p,
          ),
          docNote(
            tr(
              'No cambia nada de lo que Tailwind ya tiene: `rounded-lg`, `md:` o `font-mono` siguen igual.',
              'It changes nothing that Tailwind already has: `rounded-lg`, `md:` or `font-mono` stay the same.',
            ),
          ),
        )}

        ${docSection(
          'combinar',
          tr('Juntos', 'Together'),
          tr(
            'Moni UI pone los componentes, y Tailwind los coloca. Una clase de Tailwind sobre un componente también lo cambia.',
            'Moni UI brings the components, and Tailwind places them. A Tailwind class on a component changes it too.',
          ),
          live(`<article class="mn-card" style="inline-size: min(380px, 100%); gap: 16px; padding: 24px; border-radius: 28px; background: var(--doc-demo-card)">
            <div class="mn-row mn-justify-between">
              <strong class="mn-title-large">${tr('Resumen de junio', 'Summary of June')}</strong>
              <span class="mn-label-medium" style="padding: 4px 12px; border-radius: 99px; background: var(--mn-color-tertiary-container); color: var(--mn-color-on-tertiary-container)">+12%</span>
            </div>
            <p class="mn-body-medium mn-text-muted mn-m-0">${tr('Más ventas que en mayo.', 'More sales than in May.')}</p>
            <button type="button" class="mn-button" style="align-self: flex-end; padding-inline: 40px">${tr('Ver más', 'See more')}</button>
          </article>`),
          codeBlock(
            `<article class="mn-card gap-4 p-6">
  <div class="flex items-center justify-between">
    <h3 class="text-title-large">${tr('Resumen de junio', 'Summary of June')}</h3>
    <span class="rounded-mn-full bg-tertiary-container px-3 py-1 text-label-medium">+12%</span>
  </div>
  <p class="text-body-medium text-on-surface-variant">${tr('Más ventas que en mayo.', 'More sales than in May.')}</p>
  <button class="mn-button self-end px-10">${tr('Ver más', 'See more')}</button>
</article>`,
            p,
          ),
        )}

        ${docSection(
          'clases',
          tr('Las clases nuevas', 'The new classes'),
          '',
          propList(
            [
              {
                name: 'bg-primary / text-on-surface-variant / border-outline-variant',
                description: tr(
                  'Los 61 colores, con el nombre de [su papel](#/estilos/color). También con transparencia: `bg-primary/50`.',
                  'The 61 colors, with the name of [their role](#/estilos/color). Also with transparency: `bg-primary/50`.',
                ),
              },
              {
                name: 'text-display-large / text-title-medium / text-label-small',
                description: tr(
                  'Los 15 [estilos de letra](#/estilos/tipografia), con su altura de línea y su peso. Y `font-brand` y `font-plain`.',
                  'The 15 [type styles](#/estilos/tipografia), with their line height and weight. And `font-brand` and `font-plain`.',
                ),
              },
              {
                name: 'rounded-mn-xs / rounded-mn-lg / rounded-mn-full',
                description: tr('Las [esquinas](#/estilos/formas): `none`, `xs`, `sm`, `md`, `lg`, `lg-inc`, `xl`, `xl-inc`, `xxl` y `full`.', 'The [corners](#/estilos/formas): `none`, `xs`, `sm`, `md`, `lg`, `lg-inc`, `xl`, `xl-inc`, `xxl` and `full`.'),
              },
              { name: 'shadow-mn-1 / shadow-mn-5', description: tr('Los cinco niveles de [sombra](#/estilos/elevacion).', 'The five levels of [shadow](#/estilos/elevacion).') },
              {
                name: 'medium: / expanded: / large: / extra-large:',
                description: tr(
                  'Los tamaños de ventana de Material: desde 600, 840, 1200 y 1600 px. Al revés, `max-medium:`.',
                  'The window sizes of Material: from 600, 840, 1200 and 1600 px. The other way round, `max-medium:`.',
                ),
              },
              {
                name: 'ease-mn-spatial / duration-mn-spatial',
                description: tr(
                  'Los [resortes](#/estilos/movimiento), siempre en pareja. También `-spatial-fast`, `-spatial-slow` y los mismos con `effects`.',
                  'The [springs](#/estilos/movimiento), always in pairs. Also `-spatial-fast`, `-spatial-slow` and the same ones with `effects`.',
                ),
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'modo-oscuro',
          tr('Modo oscuro', 'Dark mode'),
          tr(
            'Los colores cambian solos, así que casi nunca necesitas `dark:`. Si lo usas para otra cosa y fijas el modo con `data-mn-scheme`, díselo a Tailwind.',
            'The colors change on their own, so you hardly ever need `dark:`. If you use it for something else and set the mode with `data-mn-scheme`, tell Tailwind.',
          ),
          codeBlock(
            `@custom-variant dark (&:where([data-mn-scheme='dark'], [data-mn-scheme='dark'] *));`,
            p,
            'CSS',
          ),
        )}
      `;
    },
  },
];
