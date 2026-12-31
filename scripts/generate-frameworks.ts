/**
 * Writes what React and Vue need to know about each web component, read from its own source: props, events
 * and which props the user changes. `bun run generate` calls it.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { handlerOf } from '../packages/elements/src/frameworks/bind.ts';
import type { ElementKey } from '../packages/elements/src/index.ts';
import { type ElementSpec, type MemberSpec, readElementSpecs } from './element-specs.ts';

/** In a framework these are plain HTML, or components of their own: parts.ts has them. */
const WITHOUT: ElementKey[] = ['shape', 'icon', 'switch', 'tabs', 'data-table'];

/** Props that the user changes, so a page can keep them or leave them to the component. */
const MODEL: Partial<Record<ElementKey, string[]>> = {
  slider: ['value', 'valueStart', 'valueEnd'],
  'number-field': ['value'],
  'date-field': ['value', 'valueStart', 'valueEnd'],
  'date-picker': ['value', 'valueStart', 'valueEnd'],
  'time-picker': ['value'],
  'scroll-field': ['value'],
  seekbar: ['value'],
  combobox: ['value', 'values'],
  select: ['value'],
  'otp-input': ['value'],
  'command-palette': ['open'],
  'button-group': ['value', 'values'],
  'chip-set': ['value', 'values'],
  carousel: ['index'],
};

/** The class that an element always gives itself. The page of a server already has it. */
const CLASS: Partial<Record<ElementKey, string>> = {
  'loading-indicator': 'loading-indicator',
  seekbar: 'seekbar',
  slider: 'slider',
  'scroll-field': 'scroll-field',
  'number-field': 'number-field',
  'date-field': 'date-field',
  'date-picker': 'date-picker',
  'time-picker': 'time-picker',
  carousel: 'carousel',
  combobox: 'combobox',
  select: 'select',
  'otp-input': 'otp-input',
  'command-palette': 'command-palette',
  'button-group': 'button-group',
  'chip-set': 'chip-set',
  tooltip: 'tooltip',
};

/** Types that say more in a framework than in the element. */
const TYPE: Record<string, string> = { 'slider.value': 'string | number', 'number-field.value': 'number | null' };

const camelCase = (key: string) => key.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
const capital = (text: string) => text[0]!.toUpperCase() + text.slice(1);
const texts = (list: string[]) => `[${list.map((text) => `'${text}'`).join(', ')}]`;

/** What a page can set. `valueAsNumber` is only another way to read `value`. */
const isProp = (member: MemberSpec) => member.kind === 'field' && !member.readonly && member.name !== 'valueAsNumber';

function typeOf(spec: ElementSpec, { name, type, values }: MemberSpec): string {
  const known = TYPE[`${spec.key}.${name}`];
  if (known) return known;
  if (values) return values.map((value) => `'${value}'`).join(' | ');
  const bare = type.replace(/ \| null$/, '');
  return bare === 'string[]' ? 'readonly string[]' : bare;
}

function propsOf(spec: ElementSpec): string {
  const lines: string[] = [];
  const add = (description: string, name: string, type: string) =>
    lines.push(`  /** ${description} */`, `  ${name}?: ${type.includes('=>') && !type.startsWith('(') ? `(${type})` : type} | undefined;`);
  for (const member of spec.members.filter(isProp)) {
    const type = typeOf(spec, member);
    const initial = typeof member.default === 'boolean' || member.default === '' || member.default === undefined ? '' : ` By default, \`${member.default}\`.`;
    add(member.description + initial, member.name, type);
    if (MODEL[spec.key]?.includes(member.name)) {
      add(`Its first \`${member.name}\`, when the component keeps it by itself.`, `default${capital(member.name)}`, type);
    }
  }
  for (const { name, type, description } of spec.events) {
    const detail = type === 'Event' ? '' : `, ${type}`;
    add(description, handlerOf(name), `((event: ElementEvent<Moni${spec.name}Element${detail}>) => void)`);
  }
  return `/** Props of ${spec.description} */\nexport interface ${spec.name}Props {\n${lines.join('\n')}\n}`;
}

function bindingOf(spec: ElementSpec): string {
  const props = spec.members.filter(isProp);
  const names = (test: (member: MemberSpec) => boolean) => texts(props.filter(test).map((member) => member.name));
  return `export const ${camelCase(spec.key)}Binding: ElementBinding = {
  key: '${spec.key}',
  define: define${spec.name},${CLASS[spec.key] ? `\n  class: '${CLASS[spec.key]}',` : ''}
  props: ${names((member) => Boolean(member.attribute) && member.type !== 'boolean')},
  flags: ${names((member) => Boolean(member.attribute) && member.type === 'boolean')},
  on: ${names((member) => Boolean(member.attribute) && member.default === true)},
  objects: ${names((member) => !member.attribute)},
  model: ${texts(MODEL[spec.key] ?? [])},
  events: ${texts(spec.events.map((event) => event.name))},
};`;
}

export async function frameworkSource(root = resolve(import.meta.dir, '..')): Promise<string> {
  const specs = (await readElementSpecs(root)).filter((spec) => !WITHOUT.includes(spec.key));
  const fromCore = new Set<string>();
  /** Types that several elements share, by the file that has them. */
  const shared = new Map<string, Set<string>>();
  const imports: string[] = [];
  const BUILTINS = new Set(['Date', 'Event', 'CustomEvent', 'HTMLElement', 'Array', 'ReadonlyArray', 'NonNullable', 'Partial', 'Required', 'Readonly', 'Record', 'Pick', 'Omit']);
  for (const spec of specs) {
    const source = await readFile(resolve(root, `packages/elements/src/elements/${spec.key}.ts`), 'utf8');
    const own: string[] = [];
    const referenced = new Set<string>();
    for (const { type } of spec.events) {
      const detail = /^CustomEvent<(\w+)>$/.exec(type)?.[1];
      if (detail) referenced.add(detail);
    }
    for (const member of spec.members.filter(isProp)) {
      for (const match of member.type.replace(/\bIntl\.\w+/g, '').matchAll(/\b([A-Z]\w+)\b/g)) {
        const id = match[1]!;
        if (!BUILTINS.has(id)) referenced.add(id);
      }
    }
    for (const id of referenced) {
      const file = new RegExp(`import (?:type )?{[^}]*\\b${id}\\b[^}]*} from '(\\.\\./[\\w-]+\\.ts)'`).exec(source)?.[1];
      if (source.includes(`export interface ${id} `) || source.includes(`export type ${id} `)) own.push(id);
      else if (file) shared.set(file, (shared.get(file) ?? new Set()).add(id));
      else fromCore.add(id);
    }
    const types = [...new Set(own), `Moni${spec.name}Element`].map((name) => `type ${name}`);
    imports.push(`import { define${spec.name}, ${types.join(', ')} } from '../elements/${spec.key}.ts';`);
  }
  return `/** Written by scripts/generate-frameworks.ts from the web components. Do not edit it by hand. */
import type { ${[...fromCore].sort().join(', ')} } from '@moni-labs/ui';
${[...shared].map(([file, ids]) => `import type { ${[...ids].sort().join(', ')} } from '${file}';\n`).join('')}import type { ElementBinding, ElementEvent } from './bind.ts';
${imports.join('\n')}

${specs.map((spec) => `${propsOf(spec)}\n${bindingOf(spec)}`).join('\n\n')}
`;
}

if (import.meta.main) {
  const root = resolve(import.meta.dir, '..');
  await writeFile(resolve(root, 'packages/elements/src/frameworks/generated.ts'), await frameworkSource(root), 'utf8');
  console.log('packages/elements/src/frameworks/generated.ts');
}
