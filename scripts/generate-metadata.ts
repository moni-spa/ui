/**
 * What the editors read to complete what is typed, with the prefix of the build: `@moni-labs/ui` says its classes, its
 * attributes and its variables, which come from the stylesheets and the docs, and `@moni-labs/ui-elements` its tags, from their
 * code.
 *
 * - `html-custom-data.json` and `css-custom-data.json`: VS Code
 * - `web-types.json`: WebStorm, PhpStorm and the rest of JetBrains
 * - `custom-elements.json`: the tags, for any other tool (Custom Elements Manifest 1.0)
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { CSS_CLASSES, CSS_VARIABLES } from '../docs/src/docs/css-names.ts';
import { version } from '../packages/core/package.json';
import { transformHtmlPrefix } from '../packages/core/src/prefix.ts';
import { documentedNames, type DocumentedName } from './css-names.ts';
import { readElementSpecs, type ElementSpec } from './element-specs.ts';

/** Every name begins with the prefix, also in the descriptions: `<mn-switch>` → `<acme-switch>`. */
const withPrefix = (text: string, prefix: string) => (prefix === 'mn' ? text : transformHtmlPrefix(text, prefix));

function customElementsManifest(specs: readonly ElementSpec[]) {
  return {
    schemaVersion: '1.0.0',
    readme: '',
    modules: specs.map((spec) => {
      const path = `dist/elements/${spec.key}.js`;
      const name = `Moni${spec.name}Element`;
      return {
        kind: 'javascript-module',
        path,
        declarations: [
          {
            kind: 'class',
            name,
            tagName: `mn-${spec.key}`,
            customElement: true,
            formAssociated: spec.formAssociated,
            description: spec.description,
            superclass: { name: 'HTMLElement' },
            attributes: spec.members
              .filter((m) => m.attribute)
              .map((m) => ({
                name: m.attribute,
                fieldName: m.name,
                type: { text: m.type },
                ...(m.default !== undefined && { default: JSON.stringify(m.default) }),
                description: m.description,
              })),
            members: spec.members.map((m) =>
              m.kind === 'method'
                ? { kind: 'method', name: m.name, type: { text: m.type }, description: m.description }
                : {
                    kind: 'field',
                    name: m.name,
                    type: { text: m.type },
                    ...(m.default !== undefined && { default: JSON.stringify(m.default) }),
                    ...(m.readonly && { readonly: true }),
                    description: m.description,
                  },
            ),
            events: spec.events.map((e) => ({ name: e.name, type: { text: e.type }, description: e.description })),
          },
        ],
        exports: [
          { kind: 'js', name: `define${spec.name}`, declaration: { name: `define${spec.name}`, module: path } },
          { kind: 'custom-element-definition', name: `mn-${spec.key}`, declaration: { name, module: path } },
        ],
      };
    }),
  };
}

/** What the docs say of a name, with the page that says it when there are several. */
interface Named {
  name: string;
  about: string;
  values: readonly string[];
  /** `boolean`, `number`, `text`… when there is no list of values. */
  type: string;
  default: string;
}

function gather(rows: readonly DocumentedName[]): Named[] {
  return [...Map.groupBy(rows, ({ name }) => name)].map(([name, of]) => {
    const texts = [...Map.groupBy(of, ({ page }) => page)].map(([page, rows]) => ({ page, about: [...new Set(rows.map((row) => said(row.about, row.default)))].join(' ') }));
    const values = [...new Set(of.flatMap(({ type }) => [...type.matchAll(/"([^"]*)"/g)].map(([, value]) => value!)))];
    const types = [...new Set(of.map(({ type }) => type))];
    return {
      name,
      about: texts.length === 1 ? texts[0]!.about : texts.map(({ page, about }) => `**${page}**: ${about}`).join('\n\n'),
      values,
      type: types.length === 1 ? types[0]! : '',
      default: types.length === 1 && of.length === 1 ? of[0]!.default : '',
    };
  });
}

/** The classes with what they do, and the variables with their value, in the order of the docs. */
function styleNames(documented: readonly DocumentedName[]) {
  const about = new Map(gather(documented.filter(({ name }) => name.startsWith('.'))).map((row) => [row.name, row.about]));
  for (const { names, en, css } of CSS_CLASSES.flatMap(({ rows }) => rows)) {
    names.forEach((name, i) => {
      const values = css?.includes(' / ') && names.length > 1 ? css.split(/: | \/ /) : undefined;
      if (!about.has(name)) about.set(name, en ?? `\`${values ? `${values[0]}: ${values[i + 1]}` : css}\``);
    });
  }
  return {
    classes: [...about].map(([name, text]) => ({ name: name.slice(1), about: text })),
    variables: CSS_VARIABLES.map(({ name, value, en }) => ({ name, about: said(`${en}.`, value) })),
  };
}

const markdown = (value: string) => ({ kind: 'markdown', value });

/** For VS Code. What is there or not has the set of values `v`: it is completed without quotes. */
const htmlCustomData = (data: { tags?: readonly object[]; globalAttributes?: readonly object[] }) => ({ version: 1.1, ...data });
const customAttribute = (name: string, about: string, values: readonly string[] = [], type = '') => ({
  name,
  description: markdown(about),
  ...(type === 'boolean' && { valueSet: 'v' }),
  ...(values.length && { values: values.map((value) => ({ name: value })) }),
});

/** For the editors of JetBrains. */
const webTypes = (name: string, contributions: { html?: object; css?: object }) => ({
  $schema: 'https://json.schemastore.org/web-types',
  name,
  version,
  'js-types-syntax': 'typescript',
  'description-markup': 'markdown',
  contributions,
});
const webAttribute = (name: string, description: string, values: readonly string[] = [], type = '', initial: unknown = '') => ({
  name,
  description,
  value: {
    kind: type === 'boolean' ? 'no-value' : 'plain',
    type: values.length ? values.map((value) => `"${value}"`).join(' | ') : type === 'boolean' || type === 'number' ? type : 'string',
    required: false,
    ...(initial !== '' && initial !== false && { default: String(initial) }),
  },
});

const said = (about: string, initial: unknown) => (initial === undefined || initial === '' || initial === false ? about : `${about} By default, \`${initial}\`.`);

export async function generateMetadata({ prefix, coreDist, elementsDist }: { prefix: string; coreDist: string; elementsDist: string }): Promise<void> {
  const write = async (folder: string, file: string, data: unknown) => {
    await mkdir(folder, { recursive: true });
    await writeFile(resolve(folder, file), withPrefix(JSON.stringify(data, null, 2), prefix) + '\n', 'utf8');
  };

  const documented = documentedNames();
  const attributes = gather(documented.filter(({ name }) => name.startsWith('data-mn-')));
  const { classes, variables } = styleNames(documented);
  const specs = await readElementSpecs();
  const ofTag = (spec: ElementSpec) => spec.members.filter((m) => m.attribute);

  await Promise.all([
    write(coreDist, 'html-custom-data.json', htmlCustomData({ globalAttributes: attributes.map(({ name, about, values, type }) => customAttribute(name, about, values, type)) })),
    write(coreDist, 'css-custom-data.json', { version: 1.1, properties: variables.map(({ name, about }) => ({ name, description: markdown(about) })) }),
    write(
      coreDist,
      'web-types.json',
      webTypes('@moni-labs/ui', {
        html: { attributes: attributes.map(({ name, about, values, type, default: initial }) => webAttribute(name, about, values, type, initial.replace(/^"|"$/g, ''))) },
        css: {
          classes: classes.map(({ name, about }) => ({ name, description: about })),
          properties: variables.map(({ name, about }) => ({ name, description: about })),
        },
      }),
    ),
    write(elementsDist, 'custom-elements.json', customElementsManifest(specs)),
    write(
      elementsDist,
      'html-custom-data.json',
      htmlCustomData({
        tags: specs.map((spec) => ({
          name: `mn-${spec.key}`,
          description: markdown(spec.description),
          attributes: ofTag(spec).map((m) => customAttribute(m.attribute!, said(m.description, m.default), m.values, m.type)),
        })),
      }),
    ),
    write(
      elementsDist,
      'web-types.json',
      webTypes('@moni-labs/ui-elements', {
        html: {
          elements: specs.map((spec) => ({
            name: `mn-${spec.key}`,
            description: spec.description,
            attributes: ofTag(spec).map((m) => webAttribute(m.attribute!, m.description, m.values, m.type, m.default)),
            js: {
              properties: spec.members
                .filter((m) => m.kind !== 'method')
                .map((m) => ({ name: m.name, description: m.description, type: m.type, ...(m.readonly && { 'read-only': true }) })),
              events: spec.events.map((e) => ({ name: e.name, description: e.description, type: e.type })),
            },
          })),
        },
      }),
    ),
  ]);
}
