/** The last pages of “Develop”: everything that can be imported, the editors, and the pages to look at a component. */

import { icon, ICONS } from '../icons.ts';
import { apiModule } from './api-names.ts';
import { ELEMENT_COUNT } from './facts.ts';
import { isEnglish, translator } from './i18n.ts';
import { mountNameIndex, nameIndex, nameList } from './name-index.ts';
import {
  codeBlock,
  codeTabsCard,
  dataTable,
  docCards,
  docHero,
  docNote,
  docSection,
  escapeHtml,
  hubCardGrid,
  propList,
  routeHref,
} from './templates.ts';
import type { DocPage } from './types.ts';

const GROUP = { group: 'Referencia y pruebas', groupEn: 'Reference and trials' } as const;

/** The tools take the colors, the density and the direction of these docs. */
function toolAddress(file: string, ctx: Parameters<DocPage['render']>[0], extra: Record<string, string> = {}): string {
  const theme: Record<string, string> = { seed: '#6750A4', variant: 'expressive', contrast: 'standard', density: '0', dir: 'ltr' };
  try {
    const page = document.documentElement;
    theme.density = page.getAttribute('data-mn-density') ?? '0';
    if (page.dir === 'rtl') theme.dir = 'rtl';
    const saved = JSON.parse(localStorage.getItem('moni-ui-docs-theme-v2') ?? '{}') as Record<string, unknown>;
    for (const key of ['seed', 'variant', 'contrast'] as const) if (typeof saved[key] === 'string') theme[key] = saved[key];
  } catch {
    // Without a page or its storage, the ones above
  }
  return `./${file}?${new URLSearchParams({ ...extra, ...theme, scheme: ctx.getEffectiveScheme() })}`;
}

const toolFrame = (src: string, alone: string, title: string, open: string) => `
  <div class="doc-tool-frame-wrap">
    <iframe id="doc-tool-iframe" class="doc-tool-iframe" src="${escapeHtml(src)}" title="${title}"></iframe>
    <a class="mn-button doc-tool-popout" data-mn-variant="tonal" data-mn-size="xs" href="${escapeHtml(alone)}" target="_blank" rel="noopener">${open} ${icon(ICONS.openInNew, 16)}</a>
  </div>`;

const keys = (...names: readonly string[]) => names.map((name) => `<kbd class="doc-kbd">${name}</kbd>`).join(' ');

export const TOOL_PAGES: readonly DocPage[] = [
  {
    route: 'desarrollar/api',
    section: 'desarrollar',
    ...GROUP,
    title: 'API',
    titleEn: 'API',
    icon: ICONS.code,
    summary: 'Todo lo que se puede importar de cada paquete, con buscador y la página que lo explica.',
    summaryEn: 'Everything that can be imported from each package, with a search box and the page that explains it.',
    keywords: ['api', 'importar', 'import', 'exports', 'funciones', 'tipos', 'typescript', 'rutas', 'paquetes', 'módulos'],
    keywordsEn: ['api', 'import', 'exports', 'functions', 'types', 'typescript', 'paths', 'packages', 'modules'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      /** What a package gives: how it is imported, its names, and its types folded under them. */
      const names = (path: string) => {
        const { values, types } = apiModule(path);
        return `
          ${nameList(values)}
          <details class="mn-accordion">
            <summary>${tr('Tipos', 'Types')}</summary>
            <div class="mn-accordion-body">${nameList(types)}</div>
          </details>`;
      };
      return `
        ${docHero(
          tr('Desarrollar · Referencia y pruebas', 'Develop · Reference and trials'),
          'API',
          tr('Todo lo que se puede importar de cada paquete. Cada nombre lleva a la página que lo explica.', 'Everything that can be imported from each package. Each name leads to the page that explains it.'),
        )}

        ${nameIndex(
          tr('Busca un nombre', 'Search for a name'),
          `
          ${docSection(
            'funciones',
            tr('Funciones', 'Functions'),
            tr('Las de `@moni-labs/ui`: dan vida al HTML y hacen cosas desde tu código.', 'The ones of `@moni-labs/ui`: they bring the HTML to life and do things from your code.'),
            codeBlock(
              `import { enhanceSlider, showSnackbar } from '@moni-labs/ui';
import type { SliderDetail } from '@moni-labs/ui';`,
              p,
              'TS',
            ),
            names('@moni-labs/ui'),
          )}

          ${docSection(
            'react-y-vue',
            tr('React y Vue', 'React and Vue'),
            tr('Los dos paquetes dan los mismos nombres.', 'Both packages give the same names.'),
            codeTabsCard(
              [
                { label: 'React', lang: 'TS', code: "import { Button, Dialog } from '@moni-labs/ui-react';" },
                { label: 'Vue', lang: 'TS', code: "import { Button, Dialog } from '@moni-labs/ui-vue';" },
              ],
              p,
            ),
            names('@moni-labs/ui-react'),
          )}

          ${docSection(
            'etiquetas',
            tr('Etiquetas', 'Tags'),
            tr('Una función para cada una: `defineSlider()` registra `<mn-slider>`.', 'One function for each: `defineSlider()` registers `<mn-slider>`.'),
            codeBlock("import { defineSlider } from '@moni-labs/ui-elements';", p, 'JS'),
            names('@moni-labs/ui-elements'),
          )}

          ${docSection(
            'temas',
            tr('Temas', 'Themes'),
            tr('Una paleta entera a partir de un color.', 'A whole palette from one color.'),
            codeBlock("import { applyTheme } from '@moni-labs/ui-theme';", p, 'JS'),
            names('@moni-labs/ui-theme'),
          )}

          ${docSection(
            'iconos',
            tr('Iconos', 'Icons'),
            tr('Packs de iconos, y el catálogo de Material Symbols por nombre.', 'Icon packs, and the catalog of Material Symbols by name.'),
            codeBlock("import { registerIconPack, MEDIA_ICONS } from '@moni-labs/ui-icons';", p, 'JS'),
            names('@moni-labs/ui-icons'),
          )}

          ${docSection(
            'rutas',
            tr('Se importan sin nombres', 'Imported without names'),
            tr('Hacen lo suyo al importarlas, o son un archivo de datos.', 'They do their job when imported, or are a data file.'),
            propList(
              [
                {
                  name: '@moni-labs/ui/styles',
                  description: tr('Los estilos. Las demás hojas están en [CSS](#/desarrollar/estilos-css).', 'The styles. The other stylesheets are in [CSS](#/desarrollar/estilos-css).'),
                },
                {
                  name: '@moni-labs/ui/autoload',
                  description: tr('Se ocupa de todo el HTML de la página, también del que llega después. [JavaScript](#/desarrollar/enhancers)', 'Looks after all the HTML of the page, also the one that comes later. [JavaScript](#/desarrollar/enhancers)'),
                },
                {
                  name: '@moni-labs/ui-elements/autoload',
                  description: tr('Registra cada etiqueta cuando aparece por primera vez. [Web components](#/desarrollar/web-components)', 'Registers each tag when it first appears. [Web components](#/desarrollar/web-components)'),
                },
                {
                  name: '@moni-labs/ui-elements/register',
                  description: tr(`Registra las ${ELEMENT_COUNT} de una vez.`, `Registers all ${ELEMENT_COUNT} at once.`),
                },
                {
                  name: '@moni-labs/ui-elements/register/slider',
                  description: tr('Registra solo esa, con el nombre de la que quieras.', 'Registers only that one, with the name of the one you want.'),
                },
                {
                  name: '@moni-labs/ui/tokens/catalogue.json',
                  description: tr('Los nombres de todos los colores y variantes, para tus propias herramientas.', 'The names of every color and variant, for your own tools.'),
                },
                {
                  name: '@moni-labs/ui/web-types.json / @moni-labs/ui/html-custom-data.json / @moni-labs/ui/css-custom-data.json',
                  description: tr('Las clases, los atributos y las variables, para tu editor. [Editores y asistentes](#/desarrollar/mcp)', 'The classes, the attributes and the variables, for your editor. [Editors and assistants](#/desarrollar/mcp)'),
                },
                {
                  name: '@moni-labs/ui-elements/web-types.json / @moni-labs/ui-elements/html-custom-data.json / @moni-labs/ui-elements/custom-elements.json',
                  description: tr('Las etiquetas, para tu editor y para otras herramientas.', 'The tags, for your editor and for other tools.'),
                },
              ],
              p,
            ),
            docNote(
              tr(
                '`@moni-labs/ui/internal` y `@moni-labs/ui-elements/frameworks` son para los otros paquetes de Moni UI: pueden cambiar en cualquier versión.',
                '`@moni-labs/ui/internal` and `@moni-labs/ui-elements/frameworks` are for the other Moni UI packages: they can change in any version.',
              ),
              'warning',
            ),
          )}`,
        )}
      `;
    },
    mount: mountNameIndex,
  },

  {
    route: 'desarrollar/mcp',
    section: 'desarrollar',
    ...GROUP,
    title: 'Editores y asistentes',
    titleEn: 'Editors and assistants',
    icon: ICONS.robot,
    summary: 'Que el editor complete las etiquetas, los atributos y las variables, y que tu asistente de IA conozca la librería.',
    summaryEn: 'Let the editor complete the tags, the attributes and the variables, and let your AI assistant know the library.',
    keywords: ['editor', 'vs code', 'webstorm', 'autocompletado', 'custom-elements.json', 'web-types', 'ia', 'asistente', 'llms.txt', 'mcp', 'AGENTS.md', 'claude', 'cursor', 'copilot'],
    keywordsEn: ['editor', 'vs code', 'webstorm', 'autocomplete', 'custom-elements.json', 'web-types', 'ai', 'assistant', 'llms.txt', 'mcp', 'AGENTS.md', 'claude', 'cursor', 'copilot'],
    render: (ctx) => {
      const tr = translator(ctx);
      const p = ctx.getCodePrefix();
      return `
        ${docHero(
          tr('Desarrollar · Referencia y pruebas', 'Develop · Reference and trials'),
          tr('Editores y asistentes', 'Editors and assistants'),
          tr('Que tu editor complete los nombres, y que tu asistente de IA sepa cómo se usan.', 'Let your editor complete the names, and your AI assistant know how to use them.'),
        )}

        ${docSection(
          'vs-code',
          'VS Code',
          tr(
            'Con este ajuste en tu proyecto completa las etiquetas, los atributos y sus valores, y explica cada uno al pasar por encima.',
            'With this setting in your project it completes the tags, the attributes and their values, and explains each one when you point at it.',
          ),
          codeBlock(
            `{
  "html.customData": [
    "./node_modules/@moni-labs/ui/dist/html-custom-data.json",
    "./node_modules/@moni-labs/ui-elements/dist/html-custom-data.json"
  ],
  "css.customData": ["./node_modules/@moni-labs/ui/dist/css-custom-data.json"]
}`,
            p,
            'JSON',
            '.vscode/settings.json',
          ),
          docNote(
            tr('En React y Vue no hace falta: los tipos de los componentes ya lo completan todo.', 'React and Vue do not need it: the types of the components already complete everything.'),
          ),
        )}

        ${docSection(
          'vs-code-variables',
          tr('Las variables, en VS Code', 'The variables, in VS Code'),
          tr(
            'Dentro de `var()` hace falta una extensión, [CSS Variable Autocomplete](https://marketplace.visualstudio.com/items?itemName=vunguyentuan.vscode-css-variables), y decirle dónde están:',
            'Inside `var()` it takes an extension, [CSS Variable Autocomplete](https://marketplace.visualstudio.com/items?itemName=vunguyentuan.vscode-css-variables), and telling it where they are:',
          ),
          codeBlock(
            `{
  "cssVariables.lookupFiles": [
    "**/*.css",
    "node_modules/@moni-labs/ui/dist/styles/tokens.min.css"
  ]
}`,
            p,
            'JSON',
            '.vscode/settings.json',
          ),
        )}

        ${docSection(
          'otros-editores',
          tr('Otros editores', 'Other editors'),
          '',
          docCards(
            [
              [
                ICONS.code,
                'WebStorm, PhpStorm…',
                tr(
                  'No hay que hacer nada: con los paquetes instalados completan las etiquetas, los atributos, las clases y las variables.',
                  'There is nothing to do: with the packages installed they complete the tags, the attributes, the classes and the variables.',
                ),
              ],
              [
                ICONS.tune,
                tr('Los demás', 'The rest'),
                tr(
                  'Los que entienden `custom-elements.json`, el formato común de las etiquetas, lo encuentran en el `package.json` de `@moni-labs/ui-elements`.',
                  'The ones that understand `custom-elements.json`, the common format for tags, find it in the `package.json` of `@moni-labs/ui-elements`.',
                ),
              ],
            ],
            280,
          ),
        )}

        ${docSection(
          'asistentes',
          tr('Tu asistente de IA', 'Your AI assistant'),
          tr(
            'Toda esta documentación viene también como texto dentro de `@moni-labs/ui`, en inglés y siempre de la versión que tienes instalada. Díselo en el archivo que lee tu asistente: `AGENTS.md`, `CLAUDE.md`…',
            'All these docs also come as text inside `@moni-labs/ui`, always of the version that you have installed. Tell your assistant so in the file that it reads: `AGENTS.md`, `CLAUDE.md`…',
          ),
          codeBlock(
            `## Interface

This project uses the Moni UI components.
Before you write or change an interface:

1. Read \`node_modules/@moni-labs/ui/dist/docs/llms.txt\`.
   It lists every component and guide, one file each.
2. Open the file of each component that you are going to use,
   and start from its markup.
3. Use only the classes, attributes and props that are written there.`,
            p,
            'Markdown',
            'AGENTS.md',
          ),
          propList(
            [
              {
                name: 'llms.txt',
                description: tr('El índice: qué es Moni UI, cómo se instala y una línea por página. [Abrirlo](./llms.txt)', 'The index: what Moni UI is, how to install it, and one line for each page. [Open it](./llms.txt)'),
              },
              {
                name: 'llms-full.txt',
                description: tr('Todas las páginas en un solo archivo, para subirlo a un proyecto de tu asistente. [Abrirlo](./llms-full.txt)', 'Every page in one single file, to upload it to a project of your assistant. [Open it](./llms-full.txt)'),
              },
              {
                name: 'index.md',
                description: tr(
                  'Cada página tiene al lado su texto: [el de los botones](./componentes/buttons/index.md).',
                  'Each page has its text beside it: [the one of the buttons](./componentes/buttons/index.md).',
                ),
              },
            ],
            p,
          ),
        )}
      `;
    },
  },

  {
    route: 'desarrollar/herramientas',
    section: 'desarrollar',
    ...GROUP,
    title: 'Mirar de cerca',
    titleEn: 'Look up close',
    icon: ICONS.search,
    summary: 'Las páginas para probar un componente en todos sus estados, medirlo y verlo en varios anchos.',
    summaryEn: 'The pages to try a component in every state, measure it, and see it in several widths.',
    keywords: ['workbench', 'lab', 'capture', 'medidas', 'reglas', 'retícula', 'estados', 'atajos', 'herramientas'],
    keywordsEn: ['workbench', 'lab', 'capture', 'measures', 'rulers', 'grid', 'states', 'shortcuts', 'tools'],
    render: (ctx) => {
      const tr = translator(ctx);
      return `
        ${docHero(
          tr('Desarrollar · Referencia y pruebas', 'Develop · Reference and trials'),
          tr('Mirar de cerca', 'Look up close'),
          tr('Las páginas con las que se revisa cada componente de Moni UI.', 'The pages used to check every component of Moni UI.'),
        )}

        ${docSection(
          'paginas',
          tr('Tres páginas', 'Three pages'),
          '',
          hubCardGrid(
            [
              {
                route: 'desarrollar/workbench',
                title: 'Workbench',
                description: tr('Un componente y todas sus opciones: tamaño, estado, contraste, densidad y sentido de lectura.', 'One component and all its options: size, state, contrast, density and reading direction.'),
                icon: ICONS.widgets,
              },
              {
                route: 'desarrollar/lab',
                title: 'Lab',
                description: tr('Una pantalla en varios anchos a la vez, con reglas, retícula y el orden del foco.', 'One screen in several widths at once, with rulers, a grid and the order of the focus.'),
                icon: ICONS.grid,
              },
              {
                href: toolAddress('capture.html', ctx, { comp: 'button-filled', preview: '1' }),
                title: tr('Una pieza ampliada', 'One piece, enlarged'),
                description: tr('Un solo componente, hasta cuatro veces más grande, con sus cajas y sus medidas encima.', 'One single component, up to four times larger, with its boxes and its measures on top.'),
                icon: ICONS.zoomIn,
              },
            ],
            240,
          ),
        )}

        ${docSection(
          'atajos',
          tr('Atajos de teclado', 'Keyboard shortcuts'),
          '',
          dataTable(
            [tr('En esta web', 'On this site'), tr('Qué hace', 'What it does')],
            [
              [`${keys('Ctrl K')} ${tr('o', 'or')} ${keys('/')}`, tr('Busca en toda la documentación', 'Searches all the docs')],
              [keys('Escape'), tr('Cierra lo que está abierto', 'Closes what is open')],
            ],
            true,
          ),
          dataTable(
            [tr('En el Lab', 'In the Lab'), tr('Qué hace', 'What it does')],
            [
              [keys('V', 'H', 'I'), tr('Usar, mover el lienzo o medir', 'Use, move the canvas or measure')],
              [keys('Shift G', 'Shift R'), tr('Enseña o esconde la retícula y las reglas', 'Shows or hides the grid and the rulers')],
              [keys('Shift F'), tr('Numera los controles según el orden del foco', 'Numbers the controls in the order of the focus')],
              [keys('+', '-'), tr('Acerca y aleja', 'Zooms in and out')],
              [keys('Shift 1', 'Shift 0'), tr('Todo a la vista, o a tamaño real', 'Everything in view, or real size')],
            ],
            true,
          ),
        )}
      `;
    },
  },

  {
    route: 'desarrollar/workbench',
    section: 'desarrollar',
    ...GROUP,
    title: 'Workbench',
    titleEn: 'Workbench',
    icon: ICONS.tune,
    summary: 'Un componente y todas sus opciones, para probarlo en cada estado.',
    summaryEn: 'One component and all its options, to try it in every state.',
    keywords: ['workbench', 'opciones', 'estados', 'contraste', 'densidad', 'rtl', 'probar'],
    keywordsEn: ['workbench', 'options', 'states', 'contrast', 'density', 'rtl', 'try'],
    hideToc: true,
    render: (ctx) => {
      const comp = typeof location === 'object' ? new URLSearchParams(location.hash.split('?')[1]).get('comp') : null;
      const story: Record<string, string> = comp ? { comp } : {};
      return toolFrame(
        toolAddress('workbench.html', ctx, { embed: 'docs', ...story }),
        toolAddress('workbench.html', ctx, story),
        'Workbench',
        isEnglish(ctx) ? 'Open on its own' : 'Abrir aparte',
      );
    },
  },

  {
    route: 'desarrollar/lab',
    section: 'desarrollar',
    ...GROUP,
    title: 'Lab',
    titleEn: 'Lab',
    icon: ICONS.grid,
    summary: 'Una pantalla en varios anchos a la vez, con reglas y retícula.',
    summaryEn: 'One screen in several widths at once, with rulers and a grid.',
    keywords: ['lab', 'anchos', 'reglas', 'retícula', 'foco', 'contraste', 'responsive'],
    keywordsEn: ['lab', 'widths', 'rulers', 'grid', 'focus', 'contrast', 'responsive'],
    hideToc: true,
    render: (ctx) =>
      toolFrame(toolAddress('lab.html', ctx, { embed: 'docs' }), toolAddress('lab.html', ctx), 'Lab', isEnglish(ctx) ? 'Open on its own' : 'Abrir aparte'),
  },
];
