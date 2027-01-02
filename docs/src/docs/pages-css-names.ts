/** The page with every class, attribute and variable of the CSS, and a box to search among them. */

import { ICONS } from '../icons.ts';
import { COLOR_GROUPS } from './color-roles.ts';
import { CSS_CLASSES, CSS_VARIABLES, EXPLAINED, PAGE_TITLES, VARIABLE_GROUPS, type CssClass, type CssVariable } from './css-names.ts';
import { isEnglish, translator } from './i18n.ts';
import { find, mountNameIndex, nameIndex, nameList } from './name-index.ts';
import { codeBlock, docSection, escapeHtml, formatCodeForPrefix, routeHref, withCode } from './templates.ts';
import { coverArtReference, stCover } from './styles/covers.ts';
import type { DocPage } from './types.ts';

export const CSS_NAMES_PAGE: DocPage = {
  route: 'estilos/clases-y-variables',
  section: 'estilos',
  group: 'Referencia',
  groupEn: 'Reference',
  title: 'Clases y variables',
  titleEn: 'Classes and variables',
  icon: ICONS.code,
  summary: 'Todas las clases, los atributos y las variables del CSS, con buscador.',
  summaryEn: 'Every class, attribute and variable of the CSS, with a search box.',
  keywords: ['clases', 'utilidades', 'utilities', 'variables', 'tokens', 'atributos', 'data-mn', 'css', 'gap', 'padding', 'margin', 'row', 'stack', 'referencia'],
  keywordsEn: ['classes', 'utilities', 'variables', 'tokens', 'attributes', 'data-mn', 'css', 'gap', 'padding', 'margin', 'row', 'stack', 'reference'],
  render: (ctx) => {
    const tr = translator(ctx);
    const en = isEnglish(ctx);
    const p = ctx.getCodePrefix();
    const mine = (name: string) => escapeHtml(formatCodeForPrefix(name, p, 'CSS'));
    const code = (text: string) => `<code>${escapeHtml(formatCodeForPrefix(text, p, 'CSS'))}</code>`;

    /** One name after another, with what each is at its side. A family goes in one: `.mn-gap-0`, `1`, `2`… */
    const list = (rows: readonly { names: readonly string[]; note?: string; about: string; words?: string }[]) => `
      <dl class="doc-props">
        ${rows
          .map(({ names, note, about, words = '' }) => {
            const [first = '', second = ''] = names;
            let shared = 0;
            while (second && first[shared] === second[shared]) shared += 1;
            const stem = first.slice(0, first.lastIndexOf('-', shared) + 1);
            return `
              <div ${find(...names, words)}>
                <dt>
                  <span class="doc-family">${names.map((name, i) => `<code>${i ? escapeHtml(name.slice(stem.length)) : mine(name)}</code>`).join(' ')}</span>
                  ${note ? `<span class="doc-props-type">${note}</span>` : ''}
                </dt>
                <dd>${about}</dd>
              </div>`;
          })
          .join('')}
      </dl>`;

    const classRow = ({ names, es, en: english, css, apart }: CssClass) => ({
      names,
      note: apart ? tr('En otra hoja', 'In another sheet') : '',
      about: css ? code(css) : withCode(tr(es!, english!)),
      words: tr(es ?? '', english ?? ''),
    });

    /** Painted with itself: it says more than its declarations. */
    const colorNames = (rows: readonly CssClass[]) => `
      <div class="mn-row mn-gap-2">
        ${rows
          .map(({ names: [name = ''] }) => `<code class="doc-color-name ${name.slice(1)}${/-text-/.test(name) ? '' : ' mn-border'}" ${find(name)}>${mine(name)}</code>`)
          .join('')}
      </div>`;

    const pageTitle = (route: string) => PAGE_TITLES[route]![en ? 1 : 0]!;
    const more = (route: string) => (route === 'componentes' ? '' : `[${pageTitle(route)}](#/${route})`);

    const own = new Set(CSS_CLASSES.flatMap(({ rows }) => rows.flatMap(({ names }) => names)));
    const parts = Object.entries(EXPLAINED).filter(([name]) => name.startsWith('.') && !own.has(name));
    const attributes = Object.entries(EXPLAINED).filter(([name]) => name.startsWith('data-'));

    /** The ones that say the same are one family. */
    const variableRows = (names: ReadonlySet<string>) => {
      const rows: { names: string[]; values: string[]; first: CssVariable }[] = [];
      for (const variable of CSS_VARIABLES) {
        if (!names.has(variable.name)) continue;
        const [, style] = /^--mn-type-(.+)-(?:size|line-height|tracking|weight)$/.exec(variable.name) ?? [];
        const same = rows.find(({ first, names: [name = ''] }) => (style ? name === `--mn-type-${style}-size` : first.es === variable.es && !/^La misma/.test(first.es)));
        if (same) {
          same.names.push(variable.name);
          same.values.push(variable.value);
        } else rows.push({ names: [variable.name], values: [variable.value], first: variable });
      }
      return list(
        rows.map(({ names, values, first }) => {
          const about = /^--mn-type-/.test(first.name)
            ? tr('Tamaño, altura de línea, espacio entre letras, grosor y grosor con énfasis', 'Size, line height, room between letters, weight and emphasized weight')
            : tr(first.es, first.en);
          return { names, note: values.some(Boolean) ? code(values.join(' / ')) : '', about: withCode(about), words: about };
        }),
      );
    };
    const named = (rows: readonly (readonly [name: string, ...rest: unknown[]])[]) => new Set(rows.map(([name]) => `--mn-${name}`));

    const sections = `
      ${CSS_CLASSES.map(({ group, rows }) =>
        docSection(
          group.id,
          tr(group.title, group.titleEn),
          group.id === 'clases-colores'
            ? tr('Cada una pinta el fondo con el color de su nombre y el texto con el suyo. Las que empiezan por `text-`, solo el texto.', 'Each one paints the background with the color of its name, and the text with its own. The ones that start with `text-`, only the text.')
            : `${tr('Más en', 'More in')} ${more(group.route)}.`,
          group.id === 'clases-colores' ? colorNames(rows) : list(rows.map(classRow)),
        ),
      ).join('')}

      ${docSection(
        'clases-componentes',
        tr('De los componentes', 'Of the components'),
        tr('Cada una lleva a la página que la explica.', 'Each one leads to the page that explains it.'),
        nameList(parts.map(([name, [route = '']]) => ({ name: mine(name), route }))),
      )}

      ${docSection(
        'atributos',
        tr('Atributos', 'Attributes'),
        tr('Los que escribes tú, con los componentes que los tienen.', 'The ones that you write, with the components that have them.'),
        list(
          attributes.map(([name, routes]) => ({
            names: [name],
            about: routes.map((route) => `<a class="mn-link" href="${routeHref(route)}">${pageTitle(route)}</a>`).join(', '),
          })),
        ),
      )}

      ${VARIABLE_GROUPS.map((group) =>
        docSection(
          group.id,
          `${tr('Variables', 'Variables')} · ${tr(group.title, group.titleEn)}`,
          group.route === 'componentes' ? '' : `${tr('Más en', 'More in')} ${more(group.route)}.`,
          group.id === 'variables-color'
            ? `${COLOR_GROUPS.map(
                ({ title, titleEn, roles }) => `
                  <div class="mn-stack mn-gap-3" data-part>
                    <h3 class="mn-title-medium mn-m-0">${en ? titleEn : title}</h3>
                    <ul class="doc-names">${roles
                      .map(([role]) => `<li class="doc-color-row" ${find(`--mn-color-${role}`)}><span style="background: var(--mn-color-${role})"></span><code>${mine(`--mn-color-${role}`)}</code></li>`)
                      .join('')}</ul>
                  </div>`,
              ).join('')}${variableRows(new Set(['--mn-color-on-scrim', '--mn-seed']))}`
            : variableRows(named(group.rows)),
          group.folded
            ? `<details class="mn-accordion">
                <summary>${tr(group.folded.title, group.folded.titleEn)}</summary>
                <div class="mn-accordion-body">${variableRows(named(group.folded.rows))}</div>
              </details>`
            : '',
        ),
      ).join('')}`;

    const classCount = CSS_CLASSES.reduce((sum, g) => sum + g.rows.reduce((s, r) => s + r.names.length, 0), 0) + parts.length;
    const varCount = CSS_VARIABLES.length;

    return `
      ${stCover({
        title: tr('Clases y variables', 'Classes and variables'),
        description: tr('Todos los nombres del CSS, sus atributos y sus variables, en un índice con buscador.', 'Every CSS class, attribute, and variable in one searchable index.'),
        art: coverArtReference(p),
        canvas: 'lavender',
        facts: [
          tr(`${classCount} clases`, `${classCount} classes`),
          tr(`${attributes.length} atributos`, `${attributes.length} attributes`),
          tr(`${varCount} variables`, `${varCount} variables`),
        ],
      })}

      <section class="st-section" id="hojas">
        <div class="st-head">
          <h2>${tr('Dónde están', 'Where they are')}</h2>
          <p>${tr(
            'Casi todo viene en la hoja principal. Lo que dice «En otra hoja» son clases sueltas que se importan aparte, solo si las usas.',
            'Almost everything comes in the main stylesheet. What says “In another sheet” are utility classes that are imported apart, only if you use them.',
          )}</p>
        </div>
        ${codeBlock("import '@moni-labs/ui/styles';\nimport '@moni-labs/ui/styles/utilities';", p, 'JS')}
      </section>

      ${nameIndex(tr('Busca una clase, un atributo o una variable', 'Search for a class, an attribute or a variable'), sections)}
    `;
  },
  mount: mountNameIndex,
};
