/** The pages of “Get started”: what the library is, how to install it, how to give it a theme. */

import { DEFAULT_LABELS, LABELS_ES, showSnackbar, type MoniLabels } from '../../../packages/core/src/index.ts';
import { icon, ICONS } from '../icons.ts';
import { cdn, ELEMENT_COUNT, kb, MAJOR, VERSION } from './facts.ts';
import {
  besideCode,
  codeBlock,
  codeTabsCard,
  dataTable,
  docCards,
  docChoices,
  docFacts,
  docHero,
  docList,
  docNote,
  docQuestions,
  docSection,
  escapeHtml,
  hubCardGrid,
  propList,
  richText,
  routeHref,
  showcaseCard,
  showCode,
} from './guide/kit.ts';
import { colorBoard, mountBoards, photoBoard } from './guide/live.ts';
import { isEnglish, translator } from './i18n.ts';
import { appCard, mediaRow, optionGroup, photoBlock } from './scene.ts';
import type { DocPage, DocsContext } from './types.ts';

/** Every key that this site writes in the browser starts like this. */
const STORED = 'mn-';

const TEXTS = Object.keys(DEFAULT_LABELS) as (keyof MoniLabels)[];
/** A text as it is said. The ones with a figure or a name inside, with one of them. */
const sampleText = (text: MoniLabels[keyof MoniLabels]): string =>
  typeof text === 'string' ? text : (text as (...values: number[]) => string)(...[[3], [2, 5], [1, 10, 95]][text.length - 1]!);

export const GET_STARTED_PAGES: readonly DocPage[] = [
  {
    route: 'empezar',
    section: 'empezar',
    groupEn: 'Get started',
    title: 'Empezar',
    titleEn: 'Get started',
    shortTitle: 'Empezar',
    shortTitleEn: 'Get started',
    icon: ICONS.rocket,
    summary: 'Por dónde empezar: instalar Moni UI, dar los primeros pasos y elegir un tema.',
    summaryEn: 'Where to start: install Moni UI, take the first steps and choose a theme.',
    keywords: ['empezar', 'get started', 'inicio', 'guía', 'instalacion'],
    keywordsEn: ['get started', 'overview', 'guide', 'installation', 'quickstart'],
    hideToc: true,
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          'empezar',
          tr('Empezar', 'Get started'),
          tr('De una página HTML a una app terminada, paso a paso.', 'From a plain HTML page to a finished app, one step at a time.'),
          `<a href="${routeHref('empezar/instalacion')}" class="mn-button">${tr('Instalar', 'Install')}</a>
           <button type="button" class="mn-button" data-mn-variant="tonal" data-open-studio>${icon(ICONS.palette, 20)} ${tr('Probar temas', 'Try themes')}</button>`,
        )}

        ${docSection(
          'inicio-3-lineas',
          tr('En tres líneas', 'In three lines'),
          tr(
            'Escribe HTML con las clases de Moni UI: los estilos hacen casi todo, y `enhanceAll()` da vida a lo que lo necesita.',
            'Write HTML with the Moni UI classes: the styles do almost everything, and `enhanceAll()` brings to life what needs it.',
          ),
          codeTabsCard(
            [
              {
                label: 'npm',
                lang: 'TS',
                code: `// npm install @moni-labs/ui
import '@moni-labs/ui/styles';
import { enhanceAll } from '@moni-labs/ui';

enhanceAll();`,
              },
              {
                label: 'CDN',
                lang: 'HTML',
                code: `<link rel="stylesheet" href="${cdn('ui', 'dist/styles/moni-ui.min.css')}">
<script type="module" src="${cdn('ui-elements', 'dist/cdn/autoload.js')}"></script>`,
              },
            ],
            p,
          ),
          besideCode(
            codeBlock(tr('<button class="mn-button">Guardar</button>', '<button class="mn-button">Save</button>'), p),
            `<button type="button" class="mn-button" data-mn-size="l">${tr('Guardar', 'Save')}</button>`,
          ),
        )}

        ${docSection(
          'guias-base',
          tr('Paso a paso', 'Step by step'),
          '',
          hubCardGrid([
            {
              route: 'empezar/instalacion',
              title: tr('Instalación', 'Installation'),
              description: tr('Con HTML, con React, con Vue o sin instalar nada.', 'With HTML, React, Vue, or without installing anything.'),
              icon: ICONS.terminal,
            },
            {
              route: 'empezar/primeros-pasos',
              title: tr('Primeros pasos', 'Quickstart'),
              description: tr('Cuatro pasos con ejemplos vivos. Cada uno sirve por sí solo.', 'Four steps with live examples. Each one is useful on its own.'),
              icon: ICONS.play,
            },
            {
              route: 'empezar/arquitectura',
              title: tr('Cómo funciona', 'How it works'),
              description: tr('Las piezas que hay, cuál usar y cómo convive con tu CSS.', 'The pieces there are, which one to use, and how it lives with your CSS.'),
              icon: ICONS.layers,
            },
            {
              route: 'empezar/temas',
              title: tr('Temas', 'Themes'),
              description: tr('Tu color, claro y oscuro, contraste y los textos en tu idioma.', 'Your color, light and dark, contrast, and the texts in your language.'),
              icon: ICONS.palette,
            },
          ]),
        )}

        ${docSection(
          'proyecto-y-soporte',
          tr('El proyecto', 'The project'),
          '',
          hubCardGrid([
            {
              route: 'empezar/por-que-moni-ui',
              title: tr('Por qué Moni UI', 'Why Moni UI'),
              description: tr('Qué la hace distinta y cuándo te conviene otra.', 'What makes it different, and when another one suits you better.'),
              icon: ICONS.sparkles,
            },
            {
              route: 'empezar/soporte-faq',
              title: tr('Navegadores y dudas', 'Browsers and questions'),
              description: tr('Dónde funciona, y qué mirar cuando algo no va.', 'Where it works, and what to look at when something does not.'),
              icon: ICONS.help,
            },
            {
              route: 'empezar/migracion',
              title: tr('Venir de otra librería', 'Coming from another library'),
              description: tr('Pantalla a pantalla, sin parar el proyecto.', 'Screen by screen, without stopping the project.'),
              icon: ICONS.history,
            },
            {
              route: 'empezar/changelog-roadmap',
              title: tr('Novedades', 'What is new'),
              description: tr('Qué trae esta versión y qué puedes esperar de las siguientes.', 'What this version brings, and what to expect from the next ones.'),
              icon: ICONS.rocket,
            },
            {
              route: 'empezar/creditos-privacidad',
              title: tr('Licencia y privacidad', 'License and privacy'),
              description: tr('Es libre, y no guarda ni envía nada.', 'It is free, and it stores and sends nothing.'),
              icon: ICONS.shield,
            },
          ]),
        )}

        ${docSection(
          'siguientes-saltos',
          tr('Y después', 'And then'),
          '',
          hubCardGrid([
            {
              route: 'componentes',
              title: tr('Componentes', 'Components'),
              description: tr('Cada uno con ejemplos, código y consejos de uso.', 'Each one with examples, code and advice.'),
              icon: ICONS.widgets,
            },
            {
              route: 'estilos',
              title: tr('Estilos', 'Styles'),
              description: tr('Color, letra, formas, movimiento y espacio.', 'Color, type, shapes, motion and space.'),
              icon: ICONS.color,
            },
            {
              route: 'desarrollar/frameworks',
              title: tr('React, Vue y otros', 'React, Vue and others'),
              description: tr('Los mismos componentes en tu framework.', 'The same components in your framework.'),
              icon: ICONS.code,
            },
            {
              route: 'desarrollar/demos',
              title: 'Demos',
              description: tr('Un correo, unos ajustes y un reproductor, terminados.', 'A mailbox, some settings and a player, finished.'),
              icon: ICONS.apps,
            },
          ]),
        )}
      `;
    },
  },

  {
    route: 'empezar/instalacion',
    section: 'empezar',
    group: 'Inicio',
    groupEn: 'Start',
    title: 'Instalación',
    titleEn: 'Installation',
    shortTitle: 'Instalación',
    shortTitleEn: 'Installation',
    icon: ICONS.terminal,
    summary: 'Cómo instalar Moni UI con HTML, etiquetas propias, React o Vue, o usarla desde un CDN.',
    summaryEn: 'How to install Moni UI with HTML, its own tags, React or Vue, or use it from a CDN.',
    keywords: ['instalacion', 'npm', 'bun', 'pnpm', 'yarn', 'cdn', 'paquetes', 'react', 'vue', 'fuente', 'cli', 'css'],
    keywordsEn: ['installation', 'install', 'npm', 'bun', 'pnpm', 'yarn', 'cdn', 'packages', 'react', 'vue', 'font', 'cli', 'css'],
    render: (ctx) => {
      const tr = translator(ctx);
      const en = isEnglish(ctx);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          'empezar/instalacion',
          tr('Instalación', 'Installation'),
          tr('Elige cómo quieres usarla. Todo lo demás es igual.', 'Choose how you want to use it. Everything else is the same.'),
        )}

        ${docSection(
          'como-usarla',
          tr('Elige tu camino', 'Choose your way'),
          tr(
            'Dan el mismo resultado y se pueden mezclar en la misma página.',
            'They give the same result, and can be mixed on the same page.',
          ),
          codeTabsCard(
            [
              {
                label: 'HTML',
                lang: 'HTML',
                code: `<!-- npm install @moni-labs/ui -->
<button class="mn-button">${tr('Guardar', 'Save')}</button>

<script type="module">
  import '@moni-labs/ui/styles';
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
</script>`,
              },
              {
                label: tr('Etiquetas', 'Tags'),
                lang: 'HTML',
                code: `<!-- npm install @moni-labs/ui @moni-labs/ui-elements -->
<mn-slider aria-label="${tr('Volumen', 'Volume')}" value="60"></mn-slider>

<script type="module">
  import '@moni-labs/ui/styles';
  import '@moni-labs/ui-elements/autoload';
</script>`,
              },
              {
                label: 'React',
                lang: 'TSX',
                code: `// npm install @moni-labs/ui @moni-labs/ui-react
import '@moni-labs/ui/styles';
import { Button, Switch } from '@moni-labs/ui-react';

export function Settings() {
  return (
    <>
      <Switch name="news">${tr('Novedades', 'News')}</Switch>
      <Button>${tr('Guardar', 'Save')}</Button>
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
import { Button, Switch } from '@moni-labs/ui-vue';
</script>

<template>
  <Switch name="news">${tr('Novedades', 'News')}</Switch>
  <Button>${tr('Guardar', 'Save')}</Button>
</template>`,
              },
              {
                label: 'CDN',
                lang: 'HTML',
                code: `<link rel="stylesheet" href="${cdn('ui', 'dist/styles/moni-ui.min.css')}">
<script type="module" src="${cdn('ui-elements', 'dist/cdn/autoload.js')}"></script>

<button class="mn-button">${tr('Guardar', 'Save')}</button>`,
              },
            ],
            p,
          ),
          docNote(
            tr(
              'Svelte, Angular, Solid, Astro… usan HTML o las etiquetas. En [React, Vue y otros](#/desarrollar/frameworks) está cómo.',
              'Svelte, Angular, Solid, Astro… use HTML or the tags. [React, Vue and others](#/desarrollar/frameworks) says how.',
            ),
          ),
        )}

        ${docSection(
          'paquetes',
          tr('Los paquetes', 'The packages'),
          tr('Solo el primero es imprescindible. Ninguno trae dependencias de otros.', 'Only the first one is a must. None of them brings dependencies of others.'),
          propList(
            [
              { name: '@moni-labs/ui', description: tr('Los estilos y el comportamiento de todos los componentes.', 'The styles and the behavior of every component.') },
              {
                name: '@moni-labs/ui-elements',
                description: tr(
                  `${ELEMENT_COUNT} etiquetas, como \`<mn-select>\` o \`<mn-data-table>\`, que sirven en cualquier parte.`,
                  `${ELEMENT_COUNT} tags, such as \`<mn-select>\` or \`<mn-data-table>\`, that work anywhere.`,
                ),
              },
              {
                name: '@moni-labs/ui-react / @moni-labs/ui-vue',
                description: tr('Los mismos componentes, con las costumbres y los tipos de cada uno.', 'The same components, with the ways and the types of each one.'),
              },
              { name: '@moni-labs/ui-theme', description: tr('La paleta entera a partir de un color o de una foto.', 'The whole palette from one color or from a photo.') },
              { name: '@moni-labs/ui-icons', description: tr('Más iconos, por grupos.', 'More icons, in groups.') },
              { name: '@moni-labs/ui-cli', description: tr('Prepara el proyecto desde la terminal.', 'Prepares the project from the terminal.') },
            ],
            p,
            'tiles',
          ),
        )}

        ${docSection(
          'letra',
          tr('La letra', 'The font'),
          tr(
            'La librería no descarga ninguna. Usa Google Sans Flex, Roboto Flex o Roboto, la primera que encuentre; si no hay ninguna, la del sistema. Más en [Tipografía](#/estilos/tipografia).',
            'The library downloads none. It uses Google Sans Flex, Roboto Flex or Roboto, the first one it finds; otherwise, that of the system. More in [Typography](#/estilos/tipografia).',
          ),
          codeTabsCard(
            [
              {
                label: 'Google Fonts',
                lang: 'HTML',
                code: `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Google+Sans+Flex:wght@400..700&display=swap"
>`,
              },
              {
                label: tr('En tu servidor', 'On your server'),
                lang: 'CSS',
                code: `/* npm install @fontsource-variable/google-sans-flex */
@import '@fontsource-variable/google-sans-flex';

:root {
  --mn-font-brand: 'Google Sans Flex Variable', sans-serif;
  --mn-font-plain: 'Google Sans Flex Variable', sans-serif;
}`,
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'cli',
          tr('Desde la terminal', 'From the terminal'),
          tr(
            'Reconoce si tu proyecto es de React, Next, Vue o HTML, escribe la hoja de estilos con tu color y te dice qué instalar.',
            'It recognizes whether your project is React, Next, Vue or HTML, writes the stylesheet with your color, and says what to install.',
          ),
          codeBlock(`npx @moni-labs/ui-cli init --seed=#006874`, p, 'Shell'),
          propList(
            [
              { name: 'init', description: tr('Escribe `moni-ui.css`, con los estilos y tu tema, y `moni-ui.json`, con lo que elegiste.', 'Writes `moni-ui.css`, with the styles and your theme, and `moni-ui.json`, with what you chose.') },
              { name: 'add dialog', description: tr('Copia un ejemplo en tu proyecto, para cambiarlo a tu gusto. `add --list` dice cuáles hay.', 'Copies an example into your project, to change it as you like. `add --list` says which ones there are.') },
              { name: 'theme --seed=#006874', description: tr('Escribe solo el tema.', 'Writes the theme only.') },
              { name: 'doctor', description: tr('Mira si falta algo.', 'Looks for anything missing.') },
            ],
            p,
          ),
        )}

        ${docSection(
          'antes-de-publicar',
          tr('Antes de publicar', 'Before you ship'),
          '',
          docFacts([
            [
              kb('css', en),
              tr(
                `Todos los estilos juntos son ${kb('css', en)}. Si usas pocos componentes, puedes importar [solo los suyos](#/desarrollar/estilos-css).`,
                `All the styles together are ${kb('css', en)}. With a few components, you can import [only theirs](#/desarrollar/estilos-css).`,
              ),
            ],
            [
              `@${VERSION}`,
              tr(
                `Desde un CDN, escribe la versión entera (\`@${VERSION}\`): así nada cambia sin que tú lo decidas.`,
                `From a CDN, write the whole version (\`@${VERSION}\`): that way nothing changes until you decide it.`,
              ),
            ],
            [
              '2024',
              tr(
                'Funciona desde Chrome 125, Firefox 128 y Safari 17.5. [Qué cambia en cada uno](#/empezar/soporte-faq).',
                'It works from Chrome 125, Firefox 128 and Safari 17.5. [What changes in each one](#/empezar/soporte-faq).',
              ),
            ],
          ]),
        )}
      `;
    },
  },

  {
    route: 'empezar/primeros-pasos',
    section: 'empezar',
    group: 'Inicio',
    groupEn: 'Start',
    title: 'Primeros pasos',
    titleEn: 'Quickstart',
    shortTitle: 'Primeros pasos',
    shortTitleEn: 'Quickstart',
    icon: ICONS.play,
    summary: 'Cuatro pasos con ejemplos vivos: solo CSS, comportamiento, etiquetas propias, y claro y oscuro.',
    summaryEn: 'Four steps with live examples: CSS alone, behavior, custom tags, and light and dark.',
    keywords: ['primeros pasos', 'tutorial', 'quickstart', 'enhanceAll', 'autoload', 'scheme'],
    keywordsEn: ['quickstart', 'tutorial', 'getting started', 'enhanceAll', 'autoload', 'scheme'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          'empezar/primeros-pasos',
          tr('Primeros pasos', 'Quickstart'),
          tr('Cuatro pasos, y cada uno sirve por sí solo. Para donde te baste.', 'Four steps, each one useful on its own. Stop where you have enough.'),
        )}

        ${showcaseCard({
          id: 'paso-1',
          prefix: p,
          openCode: true,
          title: tr('1. Solo CSS', '1. CSS alone'),
          description: tr(
            'Con la hoja de estilos puesta, botones, campos e interruptores ya funcionan: son HTML normal con una clase.',
            'With the stylesheet in place, buttons, fields and switches already work: they are plain HTML with a class.',
          ),
          preview: appCard(
            `
              ${mediaRow('coastalSunset', tr('Atardecer en la costa', 'Sunset on the coast'), tr('12 fotos', '12 photos'))}
              <label class="mn-switch" style="justify-content: space-between; flex-direction: row-reverse; inline-size: 100%"><input type="checkbox" checked /> ${tr('Avisar', 'Notify')}</label>
              <div class="mn-row mn-gap-2">
                <button type="button" class="mn-button">${tr('Publicar', 'Publish')}</button>
                <button type="button" class="mn-button" data-mn-variant="outlined">${tr('Borrador', 'Draft')}</button>
              </div>
            `,
            { width: 340, gap: 16 },
          ),
          code: `<label class="mn-switch"><input type="checkbox" checked> ${tr('Avisar', 'Notify')}</label>

<button class="mn-button">${tr('Publicar', 'Publish')}</button>
<button class="mn-button" data-mn-variant="outlined">${tr('Borrador', 'Draft')}</button>`,
        })}

        ${showcaseCard({
          id: 'paso-2',
          prefix: p,
          openCode: true,
          title: tr('2. El comportamiento', '2. The behavior'),
          description: tr(
            'Una llamada da vida a pestañas, menús, fechas y todo lo que se mueve. Pone también lo que necesita un lector de pantalla.',
            'One call brings tabs, menus, dates and everything that moves to life. It also adds what a screen reader needs.',
          ),
          preview: appCard(
            `
              <div class="mn-tabs" data-mn-variant="secondary">
                <button type="button" class="mn-tab" aria-selected="true" aria-controls="gs-t1">${tr('Fotos', 'Photos')}</button>
                <button type="button" class="mn-tab" aria-selected="false" aria-controls="gs-t2">${tr('Álbumes', 'Albums')}</button>
              </div>
              <div style="padding: 0 16px 16px; min-block-size: 132px">
                <div id="gs-t1"><div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px">${(['pineLake', 'desertDunes', 'oceanWaves'] as const).map((photo) => photoBlock(photo, 116, { radius: 14 })).join('')}</div></div>
                <div id="gs-t2" hidden><div class="mn-stack" style="gap: 14px">
                  ${mediaRow('alpineCamp', tr('Sierra', 'Mountains'), tr('48 fotos', '48 photos'))}
                  ${mediaRow('coastalSunset', tr('Costa', 'Coast'), tr('12 fotos', '12 photos'))}
                </div></div>
              </div>
            `,
            { width: 420, gap: 16, padding: '0' },
          ),
          code: `<div class="mn-tabs" data-mn-variant="secondary">
  <button class="mn-tab" aria-controls="photos">${tr('Fotos', 'Photos')}</button>
  <button class="mn-tab" aria-controls="albums">${tr('Álbumes', 'Albums')}</button>
</div>
<div id="photos">...</div>
<div id="albums">...</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
</script>`,
        })}

        ${showcaseCard({
          id: 'paso-3',
          prefix: p,
          openCode: true,
          title: tr('3. Las etiquetas', '3. The tags'),
          description: tr(
            `Hay ${ELEMENT_COUNT} componentes que también son una etiqueta: menos HTML que escribir, y sin llamar a nada.`,
            `${ELEMENT_COUNT} components are a tag too: less HTML to write, and nothing to call.`,
          ),
          preview: appCard(
            `
              <div class="mn-row mn-justify-between" style="flex-wrap: nowrap">
                <strong class="mn-title-medium mn-emphasized">${tr('Luz del salón', 'Living room')}</strong>
                <mn-switch checked aria-label="${tr('Luz del salón', 'Living room light')}"></mn-switch>
              </div>
              <mn-slider value="70" size="s" aria-label="${tr('Brillo', 'Brightness')}"></mn-slider>
              <div class="mn-row mn-body-medium mn-text-muted" style="gap: 12px; flex-wrap: nowrap"><mn-loading-indicator size="32px"></mn-loading-indicator> ${tr('Buscando otras luces', 'Looking for other lights')}</div>
            `,
            { width: 340, gap: 18, padding: '20px' },
          ),
          code: `<mn-switch checked aria-label="${tr('Luz del salón', 'Living room light')}"></mn-switch>
<mn-slider value="70" size="s" aria-label="${tr('Brillo', 'Brightness')}"></mn-slider>
<mn-loading-indicator size="32px"></mn-loading-indicator>

<script type="module">
  import '@moni-labs/ui-elements/autoload';
</script>`,
        })}

        ${showcaseCard({
          id: 'paso-4',
          backdrop: 'tone',
          prefix: p,
          openCode: true,
          title: tr('4. Claro y oscuro', '4. Light and dark'),
          description: tr(
            'La página sigue al sistema sin hacer nada. Un atributo la fija entera, o solo una zona.',
            'The page follows the system without doing anything. One attribute sets all of it, or just one area.',
          ),
          preview: `
            <div class="mn-grid mn-w-full" style="--mn-grid-min: 220px; gap: 16px">
              ${(['light', 'dark'] as const)
                .map(
                  (scheme) => `
                    <div class="mn-stack" data-mn-scheme="${scheme}" style="gap: 14px; padding: 16px; border-radius: 24px; background: var(--doc-demo-card); color: var(--mn-color-on-surface)">
                      ${photoBlock('pineLake', 132)}
                      <div class="mn-row mn-justify-between" style="flex-wrap: nowrap; gap: 12px">
                        <span class="mn-stack" style="gap: 1px; min-inline-size: 0">
                          <strong class="mn-title-medium mn-emphasized">${tr('Lago del pinar', 'Pine lake')}</strong>
                          <span class="mn-body-medium mn-text-muted">${tr('A dos horas a pie', 'Two hours on foot')}</span>
                        </span>
                        <button type="button" class="mn-button">${tr('Ruta', 'Route')}</button>
                      </div>
                    </div>
                  `,
                )
                .join('')}
            </div>
          `,
          centered: false,
          code: `<section class="mn-surface" data-mn-scheme="light">...</section>
<section class="mn-surface" data-mn-scheme="dark">...</section>`,
        })}

        ${docSection(
          'siguiente',
          tr('Sigue por aquí', 'Where to go next'),
          '',
          hubCardGrid([
            {
              route: 'componentes',
              title: tr('Componentes', 'Components'),
              description: tr('Copia el que necesites: cada uno trae su código.', 'Copy the one you need: each comes with its code.'),
              icon: ICONS.widgets,
            },
            {
              route: 'empezar/temas',
              title: tr('Temas', 'Themes'),
              description: tr('Pon tu color en toda la página.', 'Put your color on the whole page.'),
              icon: ICONS.palette,
            },
            {
              route: 'desarrollar/frameworks',
              title: tr('React, Vue y otros', 'React, Vue and others'),
              description: tr('Lo mismo, con las costumbres de tu framework.', 'The same, the way your framework does it.'),
              icon: ICONS.code,
            },
          ]),
        )}
      `;
    },
  },

  {
    route: 'empezar/arquitectura',
    section: 'empezar',
    group: 'Inicio',
    groupEn: 'Start',
    title: 'Cómo funciona',
    titleEn: 'How it works',
    shortTitle: 'Cómo funciona',
    shortTitleEn: 'How it works',
    icon: ICONS.layers,
    summary: 'Las tres piezas de Moni UI, cuál usar en tu proyecto y cómo convive con tu CSS.',
    summaryEn: 'The three pieces of Moni UI, which one to use in your project, and how it lives with your CSS.',
    keywords: ['arquitectura', 'cómo funciona', 'layer', 'capas', 'light dom', 'shadow dom', 'scope', 'aislar', 'especificidad'],
    keywordsEn: ['architecture', 'how it works', 'layer', 'light dom', 'shadow dom', 'scope', 'isolate', 'specificity'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          'empezar/arquitectura',
          tr('Cómo funciona', 'How it works'),
          tr('El CSS hace casi todo. JavaScript entra solo cuando hace falta.', 'CSS does almost everything. JavaScript comes in only when it is needed.'),
        )}

        ${docSection(
          'piezas',
          tr('Tres piezas', 'Three pieces'),
          tr('Cada una se apoya en la anterior. Usa hasta donde te haga falta.', 'Each one rests on the one before. Use as many as you need.'),
          docCards([
            [
              ICONS.color,
              tr('Estilos', 'Styles'),
              tr('Clases como `.mn-button` sobre HTML normal. Con ellas ya se ve y se usa casi todo, sin JavaScript.', 'Classes such as `.mn-button` on plain HTML. With them almost everything already looks right and works, without JavaScript.'),
            ],
            [
              ICONS.sparkles,
              tr('Comportamiento', 'Behavior'),
              tr('`enhanceAll()` da a esas mismas clases las teclas, el foco, los menús y el arrastre.', '`enhanceAll()` gives those same classes their keys, focus, menus and dragging.'),
            ],
            [
              ICONS.widgets,
              tr('Componentes', 'Components'),
              tr('Etiquetas como `<mn-select>`, o los de React y Vue. Escriben ese HTML por ti y se ponen en marcha solos.', 'Tags such as `<mn-select>`, or those of React and Vue. They write that HTML for you and start on their own.'),
            ],
          ]),
        )}

        ${docSection(
          'cual-usar',
          tr('Cuál usar', 'Which one to use'),
          '',
          docChoices([
            [
              ICONS.book,
              tr(
                'Una web de páginas, con el servidor que sea: las clases y `@moni-labs/ui/autoload`, que solo descarga el código de lo que hay en cada página.',
                'A site of pages, with any server: the classes and `@moni-labs/ui/autoload`, which only downloads the code of what each page has.',
              ),
            ],
            [ICONS.apps, tr('Una app de React o de Vue: [sus componentes](#/desarrollar/frameworks).', 'A React or Vue app: [their components](#/desarrollar/frameworks).')],
            [
              ICONS.code,
              tr('Otro framework: [las etiquetas](#/desarrollar/web-components), y las clases para lo demás.', 'Another framework: [the tags](#/desarrollar/web-components), and the classes for the rest.'),
            ],
          ]),
        )}

        ${docSection(
          'tu-css-gana',
          tr('Tu CSS siempre gana', 'Your CSS always wins'),
          tr(
            'Los estilos de Moni UI van en una capa (`@layer`), y en CSS lo que está fuera de las capas gana. No hacen falta `!important` ni selectores más largos.',
            'The styles of Moni UI are in a layer (`@layer`), and in CSS what is outside the layers wins. There is no need for `!important` or longer selectors.',
          ),
          besideCode(
            codeBlock(
              `<button class="mn-button buy">${tr('Comprar', 'Buy')}</button>

<style>
  .buy {
    border-radius: 8px;
  }
</style>`,
              p,
            ),
            `<button type="button" class="mn-button" data-mn-size="l" style="border-radius: 8px">${tr('Comprar', 'Buy')}</button>`,
          ),
          docNote(
            tr(
              'Si tu CSS también usa capas, como el de Tailwind, [di en qué orden van](#/desarrollar/tailwind).',
              'If your CSS uses layers too, as Tailwind does, [say in which order they go](#/desarrollar/tailwind).',
            ),
          ),
        )}

        ${showcaseCard({
          id: 'scope-live-demo',
          backdrop: 'tone',
          prefix: p,
          title: tr('Dentro de una web que ya existe', 'Inside an existing site'),
          description: tr(
            'Con `@moni-labs/ui/styles/scoped` en lugar de `@moni-labs/ui/styles`, los estilos se quedan en `.mn-scope` y no tocan el resto de la página. El modo y el contraste se dicen en ese mismo elemento.',
            'With `@moni-labs/ui/styles/scoped` instead of `@moni-labs/ui/styles`, the styles stay in `.mn-scope` and leave the rest of the page alone. The mode and the contrast are set on that same element.',
          ),
          centered: false,
          openCode: true,
          preview: `
            <div class="mn-grid mn-w-full" style="--mn-grid-min: 230px; gap: 16px">
              <div style="padding: 20px; border-radius: 4px; background: #ffffff; color: #222222; border: 1px solid #cccccc; font-family: Georgia, 'Times New Roman', serif">
                <div style="font-size: 18px; margin-block-end: 4px">${tr('Tu web', 'Your site')}</div>
                <div style="font-size: 14px; color: #555555; margin-block-end: 16px">${tr('Se queda como siempre.', 'Looks the same as always.')}</div>
                <button type="button" style="font: inherit; font-size: 14px; padding: 7px 14px; border: 1px solid #888888; background: #eeeeee; color: #111111; border-radius: 2px; cursor: pointer">${tr('Comprar', 'Buy')}</button>
              </div>
              <div class="mn-scope" style="padding: 20px; border-radius: 24px; background: var(--doc-demo-card); color: var(--mn-color-on-surface)">
                <div class="mn-title-medium mn-emphasized">${tr('Tu zona nueva', 'Your new area')}</div>
                <div class="mn-body-medium mn-text-muted" style="margin-block-end: 14px">${tr('Con los estilos de Moni UI.', 'With the Moni UI styles.')}</div>
                <div class="mn-row mn-gap-2">
                  <button type="button" class="mn-button">${tr('Comprar', 'Buy')}</button>
                  <button type="button" class="mn-button" data-mn-variant="tonal">${tr('Guardar', 'Save')}</button>
                </div>
              </div>
            </div>
          `,
          code: `<button>${tr('Comprar', 'Buy')}</button>

<section class="mn-scope">
  <button class="mn-button">${tr('Comprar', 'Buy')}</button>
  <button class="mn-button" data-mn-variant="tonal">${tr('Guardar', 'Save')}</button>
</section>`,
        })}

        ${docSection(
          'html-de-verdad',
          tr('HTML de verdad', 'Real HTML'),
          tr(
            'Las etiquetas escriben HTML normal en tu página, sin shadow DOM. Por eso tu CSS llega a todo, `<label>` las reconoce y los formularios las envían.',
            'The tags write plain HTML in your page, without shadow DOM. That is why your CSS reaches everything, `<label>` knows them and forms send them.',
          ),
          besideCode(
            codeBlock(
              `<form>
  <label>${tr('Avisar', 'Notify')} <mn-switch name="notify"></mn-switch></label>
  <button class="mn-button">${tr('Guardar', 'Save')}</button>
</form>`,
              p,
            ),
            `<div class="mn-stack" style="gap: 24px; align-items: center">
              <label class="mn-row mn-title-large" style="gap: 16px">${tr('Avisar', 'Notify')} <mn-switch name="notify" checked></mn-switch></label>
              <button type="button" class="mn-button" data-mn-size="m">${tr('Guardar', 'Save')}</button>
            </div>`,
          ),
        )}
      `;
    },
  },

  {
    route: 'empezar/temas',
    section: 'empezar',
    group: 'Inicio',
    groupEn: 'Start',
    title: 'Temas y configuración',
    titleEn: 'Themes and configuration',
    shortTitle: 'Temas',
    shortTitleEn: 'Themes',
    icon: ICONS.palette,
    summary: 'Cómo poner tu color, recordar el modo oscuro y cambiar los textos y lo que los componentes hacen por defecto.',
    summaryEn: 'How to set your color, remember dark mode, and change the texts and what the components do by default.',
    keywords: ['temas', 'theme', 'color', 'semilla', 'oscuro', 'contraste', 'densidad', 'applyTheme', 'configureMoni', 'idioma', 'i18n', 'textos'],
    keywordsEn: ['themes', 'theme', 'color', 'seed', 'dark', 'contrast', 'density', 'applyTheme', 'configureMoni', 'language', 'i18n', 'labels'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          'empezar/temas',
          tr('Temas y configuración', 'Themes and configuration'),
          tr('Parte de un color, o de una foto, y consigue toda la paleta.', 'Start from one color, or from a photo, and get the whole palette.'),
          `<button type="button" class="mn-button" data-open-studio>${icon(ICONS.palette, 20)} ${tr('Probar temas', 'Try themes')}</button>`,
        )}

        ${docSection(
          'tu-color',
          tr('Tu color', 'Your color'),
          tr(
            'De un solo color salen los 61 que usa la librería, en claro y en oscuro. Desde la terminal es solo CSS; con JavaScript puede cambiar mientras se usa la página.',
            'One color gives the 61 that the library uses, in light and dark. From the terminal it is only CSS; with JavaScript it can change while the page is in use.',
          ),
          colorBoard(tr),
          codeTabsCard(
            [
              {
                label: tr('Terminal', 'Terminal'),
                lang: 'Shell',
                code: `# ${tr('Escribe src/theme.css. Impórtalo después de los estilos', 'It writes src/theme.css. Import it after the styles')}
npx @moni-labs/ui-cli theme --seed=#006874 --out=src/theme.css`,
              },
              {
                label: 'JavaScript',
                lang: 'TS',
                code: `// npm install @moni-labs/ui-theme
import { applyTheme } from '@moni-labs/ui-theme';

applyTheme({ seed: '#006874' });`,
              },
              {
                label: 'React',
                lang: 'TSX',
                code: `import { applyTheme } from '@moni-labs/ui-theme';
import { useEffect } from 'react';

export function useTheme(seed: string) {
  useEffect(() => applyTheme({ seed }), [seed]);
}`,
              },
              {
                label: 'Vue',
                lang: 'TS',
                code: `import { applyTheme } from '@moni-labs/ui-theme';
import { type Ref, watchEffect } from 'vue';

export function useTheme(seed: Ref<string>) {
  watchEffect((onCleanup) => onCleanup(applyTheme({ seed: seed.value })));
}`,
              },
              {
                label: tr('Ya hecho', 'Ready-made'),
                lang: 'HTML',
                code: `<!-- ${tr('Sin color propio: una de las nueve paletas', 'Without a color of your own: one of the nine palettes')} -->
<html data-mn-theme="vibrant">

<script type="module">
  import '@moni-labs/ui/styles';
  import '@moni-labs/ui/styles/themes/vibrant.min.css';
</script>`,
              },
            ],
            p,
          ),
          propList(
            [
              { name: 'seed', type: 'string', defaultVal: '"#6750A4"', description: tr('El color del que sale todo.', 'The color that everything comes from.') },
              {
                name: 'variant',
                type: '"expressive" | "vibrant" | "neutral"…',
                defaultVal: '"expressive"',
                description: tr('Cómo sale la paleta de ese color. [Las nueve, una al lado de la otra](#/estilos/color).', 'How the palette comes out of that color. [The nine of them, side by side](#/estilos/color).'),
              },
              {
                name: 'scheme',
                type: '"auto" | "light" | "dark"',
                description: tr('Fija el modo. Sin él se queda el que haya.', 'Sets the mode. Without it, the current one stays.'),
              },
              {
                name: 'contrast',
                type: '"standard" | "medium" | "high" | number',
                description: tr('Cuánto se separan los textos de su fondo. Un número va de 0 a 1.', 'How far text stands from its background. A number goes from 0 to 1.'),
              },
              {
                name: 'colors',
                type: 'Record<string, string>',
                description: tr(
                  'Colores tuyos que casan con los demás: `{ promo: "#ff0066" }` crea los roles `promo`, `on-promo`, `promo-container` y `on-promo-container`.',
                  'Colors of your own that match the rest: `{ promo: "#ff0066" }` creates the roles `promo`, `on-promo`, `promo-container` and `on-promo-container`.',
                ),
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'foto',
          tr('Desde una foto', 'From a photo'),
          tr('La portada de un disco, el producto o la foto de alguien también valen para empezar.', 'The cover of an album, a product or a portrait will do as a start too.'),
          photoBoard(tr),
          codeBlock(
            `import { applyTheme, extractSeedFromImage } from '@moni-labs/ui-theme';

const cover = document.querySelector<HTMLImageElement>('#cover')!;

applyTheme({ seed: await extractSeedFromImage(cover) });`,
            p,
            'TS',
          ),
          docNote(
            tr(
              'Si la foto viene de otra web, ponle `crossorigin` a la imagen: sin eso, el navegador no deja leer sus colores.',
              'If the photo comes from another site, put `crossorigin` on the image: without it, the browser does not let its colors be read.',
            ),
          ),
        )}

        ${docSection(
          'funciones-tema',
          tr('Todo lo que trae @moni-labs/ui-theme', 'Everything in @moni-labs/ui-theme'),
          tr(
            'Todas reciben las opciones de arriba. Sirven igual en el servidor, menos las que pintan o leen la página.',
            'They all take the options above. They work on the server too, except for the ones that paint or read the page.',
          ),
          propList(
            [
              {
                name: 'applyTheme(options?)',
                type: '() => void',
                description: tr(
                  'Pinta la página. Con `target`, solo un elemento o un shadow DOM. Devuelve cómo quitarlo.',
                  'Paints the page. With `target`, only an element or a shadow DOM. Returns how to undo it.',
                ),
              },
              {
                name: 'generateThemeCss(options?)',
                type: 'string',
                description: tr(
                  'El mismo tema como texto, para guardarlo en un archivo `.css`. Con `selector`, solo para esa parte.',
                  'The same theme as text, to keep it in a `.css` file. With `selector`, only for that part.',
                ),
              },
              {
                name: 'generateThemeTokens(options?)',
                type: 'ThemeTokens',
                description: tr('Los 61 colores como datos: `{ light, dark }`.', 'The 61 colors as data: `{ light, dark }`.'),
              },
              {
                name: 'extractSeedFromImage(image)',
                type: 'Promise<string>',
                description: tr('El color de una `<img>`, un `ImageBitmap` o un archivo.', 'The color of an `<img>`, an `ImageBitmap` or a file.'),
              },
              {
                name: 'extractSeedFromRgba(pixels)',
                type: 'string',
                description: tr('Lo mismo desde los píxeles de un `<canvas>`.', 'The same from the pixels of a `<canvas>`.'),
              },
              {
                name: 'defineThemeElement(options?)',
                type: 'string',
                description: tr(
                  'Registra `<mn-theme seed="#006874">`, que da su tema a lo que lleva dentro.',
                  'Registers `<mn-theme seed="#006874">`, which gives its theme to what is inside.',
                ),
              },
              { name: 'THEME_VARIANTS', type: 'readonly string[]', description: tr('Los nombres de las nueve paletas.', 'The names of the nine palettes.') },
            ],
            p,
          ),
        )}

        ${showcaseCard({
          id: 'scheme-contraste',
          backdrop: 'tone',
          prefix: p,
          openCode: true,
          title: tr('Claro, contraste y tamaño', 'Light, contrast and size'),
          description: tr(
            'Sin hacer nada se sigue lo que cada persona eligió en su sistema. Estos atributos lo cambian en `<html>` o en una sola zona.',
            'Without doing anything it follows what each person chose in their system. These attributes change it on `<html>` or in one area.',
          ),
          controls: [
            optionGroup(tr('Modo', 'Mode'), 'data-th-scheme', [['light', tr('Claro', 'Light')], ['dark', tr('Oscuro', 'Dark')]]),
            optionGroup(tr('Contraste', 'Contrast'), 'data-th-contrast', [['standard', tr('Normal', 'Regular')], ['medium', tr('Medio', 'Medium')], ['high', tr('Alto', 'High')]]),
            optionGroup(tr('Densidad', 'Density'), 'data-th-density', [['0', '0'], ['-1', '-1'], ['-2', '-2'], ['-3', '-3']]),
          ].join(''),
          centered: false,
          preview: `
            <div id="themes-mini-stage" class="mn-stack" data-mn-scheme="light" data-mn-contrast="standard" style="gap: 16px; inline-size: 100%; max-inline-size: 420px; margin-inline: auto; padding: 20px; box-sizing: border-box; border-radius: 24px; background: var(--doc-demo-card); color: var(--mn-color-on-surface)">
              ${mediaRow('ceramicVases', tr('Taller de cerámica', 'Pottery workshop'), tr('Sábado, 10:00', 'Saturday, 10 AM'), '', { size: 56 })}
              <div class="mn-field">
                <div class="mn-field-box">
                  <input id="themes-mini-input" class="mn-field-input" value="Nora Silva" placeholder=" " />
                  <label class="mn-field-label" for="themes-mini-input">${tr('Nombre', 'Name')}</label>
                </div>
              </div>
              <div class="mn-row mn-gap-2">
                <button type="button" class="mn-button">${tr('Reservar', 'Book')}</button>
                <button type="button" class="mn-button" data-mn-variant="tonal">${tr('Compartir', 'Share')}</button>
              </div>
            </div>
          `,
          code: `<section class="mn-surface" data-mn-scheme="light">...</section>`,
        })}

        ${docSection(
          'recordar-modo',
          tr('Recordar el modo', 'Remembering the mode'),
          tr(
            'Si dejas elegir, guárdalo y aplícalo en `<head>`, antes de los estilos. Así la página no parpadea al abrirse.',
            'If you let people choose, store it and apply it in `<head>`, before the styles. That way the page does not flash when it opens.',
          ),
          codeTabsCard(
            [
              {
                label: '<head>',
                lang: 'HTML',
                code: `<script>
  document.documentElement.dataset.mnScheme = localStorage.getItem('scheme') ?? 'auto';
</script>`,
              },
              {
                label: tr('El botón', 'The button'),
                lang: 'HTML',
                code: `<div id="mode" class="mn-button-group" data-mn-variant="connected" data-mn-selection-required>
  <button class="mn-button" data-mn-value="light">${tr('Claro', 'Light')}</button>
  <button class="mn-button" data-mn-value="dark">${tr('Oscuro', 'Dark')}</button>
  <button class="mn-button" data-mn-value="auto">${tr('Automático', 'Automatic')}</button>
</div>

<script type="module">
  document.querySelector('#mode').addEventListener('change', (event) => {
    const [scheme] = event.detail.values;
    document.documentElement.dataset.mnScheme = scheme;
    localStorage.setItem('scheme', scheme);
  });
</script>`,
              },
            ],
            p,
          ),
        )}

        ${docSection(
          'config-global',
          tr('Textos y valores por defecto', 'Texts and defaults'),
          tr(
            'La librería dice algunas cosas por su cuenta, casi todas para el lector de pantalla: «Cerrar», «3 resultados». Vienen en inglés, y hay un juego en español. Llámalo antes que a lo demás.',
            'The library says a few things on its own, most of them for the screen reader: “Close”, “3 results”. They come in English, and any of them can be changed. Call it before anything else.',
          ),
          codeBlock(
            tr(
              `import { configureMoni, LABELS_ES } from '@moni-labs/ui';

configureMoni({
  labels: { ...LABELS_ES, noResults: 'Aquí no hay nada' },
});`,
              `import { configureMoni } from '@moni-labs/ui';

configureMoni({
  labels: { noResults: 'Nothing here' },
});`,
            ),
            p,
            'TS',
          ),
          propList(
            [
              { name: 'labels', type: 'Partial<MoniLabels>', description: tr('Los textos. Cambia los que quieras.', 'The texts. Change the ones you want.') },
              {
                name: 'defaults',
                type: 'ComponentDefaults',
                description: tr(
                  'En React y Vue, lo que toman los botones, tarjetas, campos y barras cuando no dicen otra cosa: `{ button: { variant: "tonal" } }`.',
                  'In React and Vue, what buttons, cards, fields and toolbars take when they do not say otherwise: `{ button: { variant: "tonal" } }`.',
                ),
              },
              {
                name: 'ripple',
                type: 'boolean',
                defaultVal: 'true',
                description: tr('La onda sale de donde se pulsa. Con `false`, del centro.', 'The ripple starts where it is pressed. With `false`, from the center.'),
              },
              {
                name: 'prefix',
                type: 'string',
                defaultVal: '"mn"',
                description: tr('Cómo empiezan las clases, las etiquetas y las variables: [tu prefijo](#/desarrollar/prefijo).', 'How the classes, the tags and the variables start: [your prefix](#/desarrollar/prefijo).'),
              },
            ],
            p,
          ),
          `<details class="mn-accordion">
            <summary>${tr(`Los ${TEXTS.length} textos`, `The ${TEXTS.length} texts`)}</summary>
            <div class="mn-accordion-body">${dataTable(
              [tr('Nombre', 'Name'), 'DEFAULT_LABELS', 'LABELS_ES'],
              TEXTS.map((key) => [`<code>${key}</code>`, escapeHtml(sampleText(DEFAULT_LABELS[key])), escapeHtml(sampleText(LABELS_ES[key]))]),
              true,
            )}</div>
          </details>`,
        )}
      `;
    },
    mount: (container, ctx) => {
      const stage = container.querySelector<HTMLElement>('#themes-mini-stage');
      const code = container.querySelector<HTMLElement>('#scheme-contraste');
      const chosen = { scheme: 'light', contrast: 'standard', density: '0' };

      const show = () => {
        if (!stage || !code) return;
        const attrs = Object.entries(chosen).filter(([name, value]) => name === 'scheme' || !['standard', '0'].includes(value));
        for (const name of Object.keys(chosen)) stage.removeAttribute(`data-mn-${name}`);
        // A level says so even when it is the regular one: here it does not follow the page
        for (const [name, value] of [...attrs, ['contrast', chosen.contrast]] as const) stage.setAttribute(`data-mn-${name}`, value);
        showCode(code, `<section class="mn-surface" ${attrs.map(([name, value]) => `data-mn-${name}="${value}"`).join(' ')}>...</section>`, ctx.getCodePrefix());
      };

      const onClick = (event: MouseEvent) => {
        const button = (event.target as Element | null)?.closest<HTMLElement>('button');
        if (!button) return;
        if (button.matches('[data-open-studio]')) return ctx.openThemeStudio();
        const { thScheme, thContrast, thDensity } = button.dataset;
        if (thScheme) chosen.scheme = thScheme;
        else if (thContrast) chosen.contrast = thContrast;
        else if (thDensity) chosen.density = thDensity;
        else return;
        show();
      };
      container.addEventListener('click', onClick);
      const stopBoards = mountBoards(container, '#tu-color', () => ctx.getCodePrefix());
      return () => {
        container.removeEventListener('click', onClick);
        stopBoards();
      };
    },
  },

  {
    route: 'empezar/por-que-moni-ui',
    section: 'empezar',
    group: 'El proyecto',
    groupEn: 'The project',
    title: 'Por qué Moni UI',
    titleEn: 'Why Moni UI',
    shortTitle: 'Por qué Moni UI',
    shortTitleEn: 'Why Moni UI',
    icon: ICONS.sparkles,
    summary: 'Qué hace distinta a Moni UI, en qué se diferencia de otras librerías y cuándo te conviene otra.',
    summaryEn: 'What makes Moni UI different, how it compares with other libraries, and when another one suits you better.',
    keywords: ['por qué', 'comparativa', 'material web', 'beer css', 'mui', 'material ui', 'alternativas', 'ventajas'],
    keywordsEn: ['why', 'comparison', 'material web', 'beer css', 'mui', 'material ui', 'alternatives', 'benefits'],
    render: (ctx) => {
      const tr = translator(ctx);
      const en = isEnglish(ctx);
      return `
        ${docHero(
          'empezar/por-que-moni-ui',
          tr('Por qué Moni UI', 'Why Moni UI'),
          tr('Qué la hace distinta y cuándo te conviene otra.', 'What makes it different, and when another one suits you better.'),
        )}

        ${docSection(
          'lo-distinto',
          tr('Lo que la hace distinta', 'What makes it different'),
          '',
          docCards(
            [
              [
                ICONS.speed,
                tr('Ligera', 'Light'),
                tr(
                  `Casi todo es CSS: ${kb('css', en)} con todos los componentes. De JavaScript solo se descarga el de lo que hay en la página.`,
                  `Almost all of it is CSS: ${kb('css', en)} with every component. Of the JavaScript, only that of what is on the page is downloaded.`,
                ),
              ],
              [
                ICONS.shapes,
                tr('Expressive de verdad', 'Really Expressive'),
                tr(
                  'Las 35 formas, los muelles, los grupos de botones que ceden sitio y el indicador de carga, medidos con las guías de Material.',
                  'The 35 shapes, the springs, the button groups that make room and the loading indicator, measured against the Material guidelines.',
                ),
              ],
              [
                ICONS.code,
                tr('Con lo que ya usas', 'With what you already use'),
                tr(
                  'HTML, React, Vue o cualquier framework, con los mismos componentes y los mismos nombres.',
                  'HTML, React, Vue or any framework, with the same components and the same names.',
                ),
              ],
              [
                ICONS.accessibility,
                tr('Para todo el mundo', 'For everyone'),
                tr(
                  'Teclado, lector de pantalla, alto contraste y menos movimiento, probados en los motores de Chrome, Firefox y Safari.',
                  'Keyboard, screen reader, high contrast and less motion, tested in the engines of Chrome, Firefox and Safari.',
                ),
              ],
            ],
          ),
        )}

        ${docSection(
          'otras-librerias',
          tr('Frente a otras', 'Next to others'),
          tr('Todas son buenas en lo suyo. Revisado en diciembre de 2026.', 'All of them are good at what they do. Checked in December 2026.'),
          docCards(
            [
              [
                ICONS.shield,
                'Material Web',
                tr(
                  'Las etiquetas de Google. Están en mantenimiento, y las que siguen el diseño Expressive aún son de prueba. Quédate si ya la usas y te basta.',
                  'The tags by Google. They are in maintenance, and the ones that follow the Expressive design are still experimental. Stay if you already use it and it is enough.',
                ),
              ],
              [
                ICONS.speed,
                'Beer CSS',
                tr(
                  'Clases muy cortas sobre HTML y muy poco JavaScript. Elígela para maquetar rápido, si no necesitas tablas de datos, calendarios ni listas con búsqueda.',
                  'Very short classes on HTML and very little JavaScript. Choose it to lay out pages fast, if you do not need data tables, calendars or lists with search.',
                ),
              ],
              [
                ICONS.widgets,
                '@m3e/web',
                tr(
                  'Un catálogo muy amplio de etiquetas Expressive, de otro autor. Elígela si solo quieres etiquetas y aquí te falta alguna pieza.',
                  'A very wide catalog of Expressive tags, by another author. Choose it if you only want tags and miss a piece here.',
                ),
              ],
              [
                ICONS.layers,
                'Material UI',
                tr(
                  'La más completa para React, con el diseño de Material 2. Elígela si quieres su ecosistema más que el aspecto nuevo.',
                  'The most complete one for React, with the Material 2 design. Choose it if you want its ecosystem more than the new look.',
                ),
              ],
            ],
          ),
        )}

        ${docSection(
          'cuando-no',
          tr('Cuándo no', 'When not to'),
          '',
          docChoices([
            [ICONS.palette, tr('Tu diseño no se parece a Material. Cambiar el color y las esquinas es fácil; quitarle su carácter, no.', 'Your design does not look like Material. Changing the color and the corners is easy; taking its character away is not.')],
            [ICONS.history, tr('Tienes que llegar a navegadores anteriores a mediados de 2024.', 'You have to reach browsers from before mid-2024.')],
            [ICONS.grid, tr('Necesitas miles de filas a la vez en pantalla, o una hoja de cálculo. La tabla de aquí va por páginas.', 'You need thousands of rows on screen at once, or a spreadsheet. The table here goes page by page.')],
          ]),
        )}
      `;
    },
  },

  {
    route: 'empezar/soporte-faq',
    section: 'empezar',
    group: 'El proyecto',
    groupEn: 'The project',
    title: 'Navegadores y dudas',
    titleEn: 'Browsers and questions',
    shortTitle: 'Navegadores y dudas',
    shortTitleEn: 'Browsers and questions',
    icon: ICONS.help,
    summary: 'En qué navegadores funciona, qué cambia en cada uno, qué mirar si algo no va y preguntas frecuentes.',
    summaryEn: 'Which browsers it works in, what changes in each one, what to look at when something fails, and frequent questions.',
    keywords: ['navegadores', 'soporte', 'chrome', 'firefox', 'safari', 'faq', 'dudas', 'preguntas', 'problemas', 'no funciona', 'licencia'],
    keywordsEn: ['browsers', 'support', 'chrome', 'firefox', 'safari', 'faq', 'questions', 'problems', 'not working', 'troubleshooting', 'license'],
    render: (ctx) => {
      const tr = translator(ctx);
      return `
        ${docHero(
          'empezar/soporte-faq',
          tr('Navegadores y dudas', 'Browsers and questions'),
          tr('Dónde funciona, y qué mirar cuando algo no va.', 'Where it works, and what to look at when something does not.'),
        )}

        ${docSection(
          'navegadores-objetivo',
          tr('Navegadores', 'Browsers'),
          tr('Estas versiones o más nuevas, también en el móvil. Todas son de 2024.', 'These versions or newer, on the phone too. All of them are from 2024.'),
          `<div class="guide-browsers">
            ${[
              ['Chrome / Edge', '125'],
              ['Firefox', '128'],
              ['Safari', '17.5'],
            ]
              .map(([name, version]) => `<article><h3>${name}</h3><strong>${version}</strong></article>`)
              .join('')}
          </div>`,
        )}

        ${docSection(
          'que-cambia',
          tr('Qué cambia de uno a otro', 'What changes between them'),
          tr('Todo se puede usar en los tres. Lo que falta en alguno son detalles.', 'Everything can be used in all three. What some of them lack are details.'),
          docList([
            tr('El acordeón se abre de golpe donde aún no se puede animar su altura, como en Firefox.', 'The accordion opens at once where its height cannot be animated yet, as in Firefox.'),
            tr('Las esquinas `squircle` se ven redondas donde todavía no existen, como en Firefox.', 'The `squircle` corners look round where they do not exist yet, as in Firefox.'),
            tr(
              'Si solo usas los estilos, sin `enhanceAll()` ni `autoload`, en Firefox y Safari lo que se cierra desaparece sin movimiento.',
              'If you use only the styles, without `enhanceAll()` or `autoload`, what closes in Firefox and Safari goes away without movement.',
            ),
            tr(
              'Los botones con `commandfor` y los diálogos con `closedby` son recientes: `enhanceAll()` y `autoload` los hacen funcionar también en las versiones que no los traen.',
              'Buttons with `commandfor` and dialogs with `closedby` are recent: `enhanceAll()` and `autoload` make them work in the versions that lack them too.',
            ),
          ]),
          docNote(
            tr(
              'Con «reducir movimiento» activado en el sistema, nada se desplaza ni rebota: las cosas aparecen y se van en un instante.',
              'With “reduce motion” on in the system, nothing slides or bounces: things appear and go in an instant.',
            ),
          ),
        )}

        ${docSection(
          'si-algo-no-va',
          tr('Si algo no va', 'If something does not work'),
          '',
          docQuestions([
            [
              tr('Se ve sin estilos', 'It has no styles'),
              tr('Falta la hoja: `import "@moni-labs/ui/styles"`, o el `<link>` del CDN. Si importas el CSS por componentes, no olvides `@moni-labs/ui/styles/base`.', 'The stylesheet is missing: `import "@moni-labs/ui/styles"`, or the `<link>` of the CDN. If you import the CSS by component, do not forget `@moni-labs/ui/styles/base`.'),
            ],
            [
              tr('Un menú o unas pestañas no responden', 'A menu or some tabs do not respond'),
              tr('Falta el comportamiento: `enhanceAll()` después de que el HTML esté en la página, o `@moni-labs/ui/autoload`.', 'The behavior is missing: `enhanceAll()` once the HTML is on the page, or `@moni-labs/ui/autoload`.'),
            ],
            [
              tr('Lo que añado después no funciona', 'What I add later does not work'),
              tr('`enhanceAll()` prepara lo que hay cuando lo llamas. Llámalo otra vez con la parte nueva, `enhanceAll(panel)`, o usa `@moni-labs/ui/autoload`, que está pendiente él solo.', '`enhanceAll()` sets up what is there when you call it. Call it again with the new part, `enhanceAll(panel)`, or use `@moni-labs/ui/autoload`, which keeps watching.'),
            ],
            [
              tr('Una etiqueta `<mn-…>` se queda vacía', 'An `<mn-…>` tag stays empty'),
              tr('Nadie la ha registrado: importa `@moni-labs/ui-elements/autoload`, o llama a `defineElements()`.', 'Nobody has registered it: import `@moni-labs/ui-elements/autoload`, or call `defineElements()`.'),
            ],
            [
              tr('Un botón envía el formulario sin querer', 'A button sends the form by mistake'),
              tr('Es lo que hace cualquier `<button>` dentro de un formulario. Ponle `type="button"`; en React y Vue ya lo lleva.', 'It is what any `<button>` inside a form does. Give it `type="button"`; in React and Vue it already has it.'),
            ],
            [
              tr('La página parpadea en claro antes de ponerse oscura', 'The page flashes light before it turns dark'),
              tr('Aplica el modo en `<head>`, antes de los estilos. Está en [Recordar el modo](#/empezar/temas).', 'Apply the mode in `<head>`, before the styles. It is in [Remembering the mode](#/empezar/temas).'),
            ],
          ]),
        )}

        ${docSection(
          'faq',
          tr('Preguntas frecuentes', 'Frequent questions'),
          '',
          docQuestions([
            [
              tr('¿Es gratis?', 'Is it free?'),
              tr('Sí, también para proyectos comerciales. Tiene [licencia MIT](#/empezar/creditos-privacidad).', 'Yes, also for commercial projects. It has the [MIT license](#/empezar/creditos-privacidad).'),
            ],
            [
              tr('¿Es de Google?', 'Is it by Google?'),
              tr('No. Sigue las guías públicas de Material Design, pero Google no la hace ni la respalda.', 'No. It follows the public Material Design guidelines, but Google neither makes it nor endorses it.'),
            ],
            [
              tr('¿Puedo usar solo un par de componentes?', 'Can I use just a couple of components?'),
              tr('Sí. El JavaScript que no usas no se descarga, y el CSS también se puede [importar por partes](#/desarrollar/estilos-css).', 'Yes. The JavaScript you do not use is not downloaded, and the CSS can be [imported in parts](#/desarrollar/estilos-css) too.'),
            ],
            [
              tr('¿Funciona con Tailwind?', 'Does it work with Tailwind?'),
              tr('Sí, y sus clases pueden usar los colores, las formas y el movimiento de Moni UI. Mira [Tailwind](#/desarrollar/tailwind).', 'Yes, and its classes can use the colors, shapes and motion of Moni UI. See [Tailwind](#/desarrollar/tailwind).'),
            ],
            [
              tr('¿Y con Next, Nuxt o Astro?', 'And with Next, Nuxt or Astro?'),
              tr('Sí. El HTML sale del servidor ya con su aspecto. Mira [En el servidor](#/desarrollar/ssr-seguridad).', 'Yes. The HTML leaves the server with its looks on. See [On the server](#/desarrollar/ssr-seguridad).'),
            ],
            [
              tr('¿Sirve para escribir de derecha a izquierda?', 'Does it work right to left?'),
              tr('Sí. Con `dir="rtl"` se dan la vuelta la disposición, las flechas del teclado y los iconos que señalan un sentido.', 'Yes. With `dir="rtl"`, the layout, the arrow keys and the icons that point somewhere turn around.'),
            ],
            [
              tr('¿Puedo cambiar el comienzo `mn-` de las clases?', 'Can I change how the classes start, `mn-`?'),
              tr('Sí, creando una versión con el tuyo. Mira [Prefijo](#/desarrollar/prefijo).', 'Yes, by building a version with your own. See [Prefix](#/desarrollar/prefijo).'),
            ],
          ]),
        )}
      `;
    },
  },

  {
    route: 'empezar/migracion',
    section: 'empezar',
    group: 'El proyecto',
    groupEn: 'The project',
    title: 'Venir de otra librería',
    titleEn: 'Coming from another library',
    shortTitle: 'Venir de otra librería',
    shortTitleEn: 'From another library',
    icon: ICONS.history,
    summary: 'Cómo pasar de Material Web o Beer CSS a Moni UI pantalla a pantalla, con las dos a la vez en la página.',
    summaryEn: 'How to move from Material Web or Beer CSS to Moni UI screen by screen, with both on the page at once.',
    keywords: ['migracion', 'migrar', 'material web', 'beer css', 'equivalencias', 'convivir', 'scope'],
    keywordsEn: ['migration', 'migrate', 'upgrading', 'material web', 'beer css', 'equivalents', 'coexist', 'scope'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      const field = `<div class="mn-field">
  <div class="mn-field-box">
    <input id="name" class="mn-field-input" placeholder=" ">
    <label class="mn-field-label" for="name">${tr('Nombre', 'Name')}</label>
  </div>
</div>`;
      return `
        ${docHero(
          'empezar/migracion',
          tr('Venir de otra librería', 'Coming from another library'),
          tr('Pantalla a pantalla, sin parar el proyecto.', 'Screen by screen, without stopping the project.'),
        )}

        ${docSection(
          'convivir',
          tr('Las dos a la vez', 'Both at once'),
          tr(
            'Carga la versión que se queda en su zona, y pasa a Moni UI lo que vayas tocando. Lo demás sigue igual.',
            'Load the version that stays in its area, and move to Moni UI what you touch. The rest stays the same.',
          ),
          codeBlock(
            `<!-- ${tr('Lo de siempre', 'The old one')} -->
<md-filled-button>${tr('Pagar', 'Pay')}</md-filled-button>

<!-- ${tr('Lo nuevo', 'The new one')} -->
<section class="mn-scope">
  <button class="mn-button">${tr('Pagar', 'Pay')}</button>
</section>

<script type="module">
  import '@moni-labs/ui/styles/scoped';
</script>`,
            p,
          ),
        )}

        ${docSection(
          'mismos-colores',
          tr('Con los mismos colores', 'With the same colors'),
          tr(
            'Mientras duren las dos, haz que la antigua tome los colores de la nueva. No se notará el cambio de una pantalla a otra.',
            'While both are there, let the old one take the colors of the new one. Going from one screen to another will not show.',
          ),
          codeTabsCard(
            [
              {
                label: 'Material Web',
                lang: 'CSS',
                code: `:root {
  --md-sys-color-primary: var(--mn-color-primary);
  --md-sys-color-on-primary: var(--mn-color-on-primary);
  --md-sys-color-surface: var(--mn-color-surface);
  --md-sys-color-on-surface: var(--mn-color-on-surface);
}`,
              },
              {
                label: 'Beer CSS',
                lang: 'CSS',
                code: `body {
  --primary: var(--mn-color-primary);
  --on-primary: var(--mn-color-on-primary);
  --surface: var(--mn-color-surface);
  --on-surface: var(--mn-color-on-surface);
}`,
              },
            ],
            p,
          ),
          docNote(
            tr(
              'Los roles se llaman igual en las tres: cambia solo el comienzo. La versión aislada define los suyos en `.mn-scope`: carga también `@moni-labs/ui/styles/tokens` para tenerlos en `:root`.',
              'The roles have the same name in all three: only the start changes. The scoped version defines its own in `.mn-scope`: load `@moni-labs/ui/styles/tokens` too to have them in `:root`.',
            ),
          ),
        )}

        ${docSection(
          'equivalencias',
          tr('Qué es qué', 'What is what'),
          tr('Lo más usado, antes y después. Lo demás está en [Componentes](#/componentes).', 'The most used, before and after. The rest is in [Components](#/componentes).'),
          codeTabsCard(
            [
              {
                label: 'Material Web',
                lang: 'HTML',
                code: `<!-- ${tr('Antes', 'Before')} -->
<md-filled-button>${tr('Guardar', 'Save')}</md-filled-button>
<md-outlined-text-field label="${tr('Nombre', 'Name')}"></md-outlined-text-field>
<md-switch selected></md-switch>
<md-slider value="50"></md-slider>

<!-- ${tr('Después', 'After')} -->
<button class="mn-button">${tr('Guardar', 'Save')}</button>
${field}
<mn-switch checked></mn-switch>
<mn-slider value="50"></mn-slider>`,
              },
              {
                label: 'Beer CSS',
                lang: 'HTML',
                code: `<!-- ${tr('Antes', 'Before')} -->
<button>${tr('Guardar', 'Save')}</button>
<div class="field label border">
  <input type="text">
  <label>${tr('Nombre', 'Name')}</label>
</div>
<label class="switch"><input type="checkbox" checked><span></span></label>

<!-- ${tr('Después', 'After')} -->
<button class="mn-button">${tr('Guardar', 'Save')}</button>
${field}
<label class="mn-switch"><input type="checkbox" checked></label>`,
              },
            ],
            p,
          ),
        )}
      `;
    },
  },

  {
    route: 'empezar/changelog-roadmap',
    section: 'empezar',
    group: 'El proyecto',
    groupEn: 'The project',
    title: 'Novedades',
    titleEn: 'What is new',
    shortTitle: 'Novedades',
    shortTitleEn: 'What is new',
    icon: ICONS.rocket,
    summary: 'Qué trae esta versión de Moni UI y qué puedes esperar de las siguientes.',
    summaryEn: 'What this version of Moni UI brings, and what to expect from the next ones.',
    keywords: ['novedades', 'changelog', 'versiones', 'semver', 'estabilidad', 'cambios', 'roadmap'],
    keywordsEn: ['what is new', 'changelog', 'versions', 'semver', 'stability', 'changes', 'releases', 'roadmap'],
    render: (ctx) => {
      const tr = translator(ctx);
      const en = isEnglish(ctx);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          'empezar/changelog-roadmap',
          tr('Novedades', 'What is new'),
          tr('Qué trae esta versión y qué puedes esperar de las siguientes.', 'What this version brings, and what to expect from the next ones.'),
        )}

        ${docSection(
          'version-actual',
          'Moni UI 1.0',
          tr('La primera versión estable. Lo que ves en estas páginas es lo que hay.', 'The first stable version. What you see on these pages is what there is.'),
          docFacts([
            ['M3', tr('Todos los componentes de Material 3 Expressive para la web, y otros que faltan allí: tablas de datos, listas con búsqueda, paleta de comandos y campos de fecha.', 'Every component of Material 3 Expressive for the web, and some that are missing there: data tables, lists with search, a command palette and date fields.')],
            [String(ELEMENT_COUNT), tr(`Con clases sobre HTML, con ${ELEMENT_COUNT} etiquetas, o con componentes de React y de Vue.`, `With classes on HTML, with ${ELEMENT_COUNT} tags, or with components for React and Vue.`)],
            ['9', tr('Un tema entero a partir de un color o de una foto, con nueve maneras de sacarlo y tres niveles de contraste.', 'A whole theme from one color or one photo, with nine ways to get it and three levels of contrast.')],
            ['35', tr('Las 35 formas y los muelles de Material, hechos con CSS.', 'The 35 shapes and the springs of Material, made with CSS.')],
            [kb('css', en), tr(`Todos los estilos en ${kb('css', en)}, y sin dependencias.`, `Every style in ${kb('css', en)}, and no dependencies.`)],
          ]),
        )}

        ${docSection(
          'versiones',
          tr('Las siguientes', 'The next ones'),
          tr('Los números dicen qué esperar, y los tres se leen igual en todos los paquetes.', 'The numbers say what to expect, and the three of them mean the same in every package.'),
          propList(
            [
              { name: '1.0.3', description: tr('Arregla fallos. Actualiza sin mirar.', 'Fixes faults. Update without looking.') },
              { name: '1.1.0', description: tr('Añade cosas. Lo que ya tienes sigue igual.', 'Adds things. What you already have stays the same.') },
              { name: '2.0.0', description: tr('Puede pedirte algún cambio, y dirá cuál.', 'May ask you for some change, and will say which one.') },
            ],
            p,
            'tiles',
          ),
        )}

        ${docSection(
          'estable',
          tr('Con qué puedes contar', 'What you can count on'),
          tr('Esto no cambia sin pasar a la siguiente versión grande.', 'This does not change without going to the next big version.'),
          docChoices([
            [ICONS.color, tr('Las clases, los atributos `data-mn-*` y las variables `--mn-*` que salen en estas páginas.', 'The classes, the `data-mn-*` attributes and the `--mn-*` variables that appear on these pages.')],
            [ICONS.widgets, tr('Las etiquetas y los componentes, con sus propiedades y sus eventos.', 'The tags and the components, with their properties and their events.')],
            [ICONS.code, tr('Las funciones de cada paquete y sus opciones.', 'The functions of each package and their options.')],
          ]),
          docNote(
            tr(
              'Las variables que empiezan por `--_`, `@moni-labs/ui/internal` y el HTML que una etiqueta escribe por dentro son cosa nuestra, y pueden cambiar en cualquier versión.',
              'The variables that start with `--_`, `@moni-labs/ui/internal` and the HTML that a tag writes inside itself are ours, and may change in any version.',
            ),
            'warning',
          ),
        )}
      `;
    },
  },

  {
    route: 'empezar/creditos-privacidad',
    section: 'empezar',
    group: 'El proyecto',
    groupEn: 'The project',
    title: 'Licencia y privacidad',
    titleEn: 'License and privacy',
    shortTitle: 'Licencia y privacidad',
    shortTitleEn: 'License and privacy',
    icon: ICONS.shield,
    summary: 'La licencia de Moni UI, el trabajo de otros que incluye y lo que esta web guarda en tu navegador.',
    summaryEn: 'The license of Moni UI, the work of others it includes, and what this site stores in your browser.',
    keywords: ['licencia', 'mit', 'creditos', 'apache', 'privacidad', 'cookies', 'localstorage', 'borrar preferencias'],
    keywordsEn: ['license', 'mit', 'credits', 'apache', 'privacy', 'cookies', 'localstorage', 'clear preferences'],
    render: (ctx) => {
      const tr = translator(ctx);
      return `
        ${docHero(
          'empezar/creditos-privacidad',
          tr('Licencia y privacidad', 'License and privacy'),
          tr('Es libre, y no guarda ni envía nada.', 'It is free, and it stores and sends nothing.'),
        )}

        ${docSection(
          'licencia',
          tr('Licencia', 'License'),
          tr(
            'MIT: puedes usarla, cambiarla y venderla dentro de lo tuyo, también en proyectos cerrados. Solo tienes que conservar su aviso.',
            'MIT: you can use it, change it and sell it inside your own work, closed projects included. You only have to keep its notice.',
          ),
          docNote(
            tr('No es un producto de Google, ni Google la respalda. Material Design es una marca suya.', 'It is not a Google product, and Google does not endorse it. Material Design is a trademark of theirs.'),
          ),
        )}

        ${docSection(
          'creditos',
          tr('Trabajo de otros', 'Work by others'),
          tr('Lleva dentro tres cosas con licencia Apache 2.0:', 'It has three things inside with the Apache 2.0 license:'),
          docChoices([
            [ICONS.shapes, tr('Las 35 formas salen de [AndroidX](https://github.com/androidx/androidx).', 'The 35 shapes come from [AndroidX](https://github.com/androidx/androidx).')],
            [ICONS.star, tr('Los iconos incluidos salen de [Material Icons](https://github.com/google/material-design-icons).', 'The built-in icons come from [Material Icons](https://github.com/google/material-design-icons).')],
            [ICONS.palette, tr('Los colores se calculan con [Material Color Utilities](https://github.com/material-foundation/material-color-utilities).', 'The colors are worked out with [Material Color Utilities](https://github.com/material-foundation/material-color-utilities).')],
          ]),
          `<p class="mn-body-medium mn-m-0">${richText(
            tr(
              'Y ha aprendido de otras librerías: [Material Web](https://github.com/material-components/material-web), [Beer CSS](https://github.com/beercss/beercss), [matraic/m3e](https://github.com/matraic/m3e) y [mtrl](https://github.com/floor/material). Las fotos de estas páginas están hechas con inteligencia artificial.',
              'And it has learned from other libraries: [Material Web](https://github.com/material-components/material-web), [Beer CSS](https://github.com/beercss/beercss), [matraic/m3e](https://github.com/matraic/m3e) and [mtrl](https://github.com/floor/material). The photos on these pages are made with artificial intelligence.',
            ),
          )}</p>`,
        )}

        ${docSection(
          'privacidad',
          tr('En tu proyecto', 'In your project'),
          tr(
            'Los paquetes no envían datos, no ponen cookies y no guardan nada. Hay una sola excepción, y es cuando tú la pides: `loadMaterialSymbols()`, de `@moni-labs/ui-icons`, descarga los iconos de Iconify y los guarda en el navegador.',
            'The packages send no data, set no cookies and store nothing. There is one exception, and only when you ask for it: `loadMaterialSymbols()`, from `@moni-labs/ui-icons`, downloads the icons from Iconify and keeps them in the browser.',
          ),
        )}

        ${docSection(
          'esta-web',
          tr('En esta web', 'On this site'),
          tr(
            'Sin cookies ni estadísticas. El tema, el idioma y lo que eliges en las demos se quedan en tu navegador. La letra viene de Google Fonts.',
            'No cookies and no statistics. The theme, the language and what you choose in the demos stay in your browser. The font comes from Google Fonts.',
          ),
          `<article class="guide-status">
            <span id="priv-status" role="status"></span>
            <button type="button" id="priv-clear-btn" class="mn-button" data-mn-size="m">${icon(ICONS.delete, 20)} ${tr('Borrar', 'Clear')}</button>
          </article>`,
        )}
      `;
    },
    mount: (container, ctx) => {
      const tr = translator(ctx);
      const status = container.querySelector<HTMLElement>('#priv-status');
      const clear = container.querySelector<HTMLButtonElement>('#priv-clear-btn');

      /** Browsers can forbid it: then there is nothing stored either. */
      const stored = (): string[] => {
        try {
          return Object.keys(localStorage).filter((key) => key.startsWith(STORED));
        } catch {
          return [];
        }
      };
      const show = () => {
        const { length } = stored();
        if (status) {
          status.textContent = length
            ? tr(`${length} ${length === 1 ? 'ajuste guardado' : 'ajustes guardados'}`, `${length} ${length === 1 ? 'setting' : 'settings'} stored`)
            : tr('No hay nada guardado', 'There is nothing stored');
        }
        if (clear) clear.disabled = !length;
      };
      const onClear = () => {
        for (const key of stored()) localStorage.removeItem(key);
        show();
        showSnackbar(tr('Ajustes borrados', 'Settings cleared'));
      };

      clear?.addEventListener('click', onClear);
      show();
      return () => clear?.removeEventListener('click', onClear);
    },
  },
];
