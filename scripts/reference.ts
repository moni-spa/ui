/**
 * What each web component and each component of React and Vue takes, read from their own types and comments, for the
 * tables of the docs: they cannot say anything else than the code. `bun run generate` calls it.
 */
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import ts from 'typescript';
import { readElementSpecs } from './element-specs.ts';

export interface ReferenceRow {
  name: string;
  /** What it takes: `"s" | "m"`, `number`… For what a page writes inside, `content`. */
  type: string;
  /** Its value when the page says nothing, or `*` when it has to say it. */
  default?: string;
  /** What it does, in English. */
  about: string;
  /** How it is used, when it is not an attribute or a prop: only from JavaScript, a call, an event. */
  kind?: 'property' | 'method' | 'event';
}

export interface Reference {
  about: string;
  rows: ReferenceRow[];
  /** What `v-model` can be tied to in Vue: `v-model`, `v-model:open`… */
  models?: string[];
}

/** Part of every control of a form, as in the ones of the browser. The docs say it once for all of them. */
const OF_ANY_CONTROL = new Set([
  'form',
  'labels',
  'willValidate',
  'validity',
  'validationMessage',
  'checkValidity',
  'reportValidity',
  'setCustomValidity',
]);

const quoted = (values: readonly string[]) => values.map((value) => `"${value}"`).join(' | ');
/** Types as a page reads them: with double quotes, and without the `null` or the `undefined` of not saying anything. */
const plain = (type: string) =>
  type
    .replace(/import\("[^"]*"\)\./g, '')
    .replace(/ \| (null|undefined)\b/g, '')
    .replace(/'([^']*)'/g, '"$1"')
    .replace(/^\((\(.*\) => .*)\)$/, '$1');
/** The value by default goes in its own column, and not in the text. */
const apart = (about: string): Pick<ReferenceRow, 'about' | 'default'> => {
  const [, text, value] = /^(.*) By default, `([^`]+)`\.$/.exec(about) ?? [];
  return text ? { about: text, default: /^(-?[\d.]+|\w+\(.*)$/.test(value!) ? value! : `"${value}"` } : { about };
};

/** `<mn-slider>: a value…` → `A value…`: the table already has the name on top. */
const unnamed = (about: string) => about.replace(/^`<mn-[\w-]+>`: (\w)/, (_, letter: string) => letter.toUpperCase());

async function readTags(root: string): Promise<Record<string, Reference>> {
  const tags: Record<string, Reference> = {};
  for (const spec of await readElementSpecs(root)) {
    const rows: ReferenceRow[] = [];
    for (const member of spec.members) {
      if (OF_ANY_CONTROL.has(member.name)) continue;
      const initial = member.default;
      const told = apart(member.description);
      rows.push({
        name: member.kind === 'method' ? `${member.name}${member.type.slice(0, member.type.indexOf(' =>'))}` : member.attribute ?? member.name,
        type: member.kind === 'method' ? member.type.slice(member.type.indexOf('=> ') + 3) : member.values ? quoted(member.values) : plain(member.type),
        ...told,
        ...(initial !== undefined && initial !== '' && initial !== false && { default: typeof initial === 'string' ? `"${initial}"` : String(initial) }),
        ...(member.kind === 'method' ? { kind: 'method' as const } : !member.attribute && { kind: 'property' as const }),
      });
    }
    for (const event of spec.events) rows.push({ name: event.name, type: event.type, about: event.description, kind: 'event' });
    tags[spec.key] = { about: unnamed(spec.description), rows };
  }
  return tags;
}

/** Whether a prop is of the component, and not one of the attributes of the HTML that it draws. */
const isOwn = (symbol: ts.Symbol) =>
  symbol.declarations?.some((declaration) => /\/packages\/(elements|react)\/src\//.test(declaration.getSourceFile().fileName)) ?? false;

function readComponents(root: string): Record<string, Reference> {
  const open = (name: 'react' | 'vue') => {
    const dir = resolve(root, 'packages', name);
    const { config } = ts.readConfigFile(resolve(dir, 'tsconfig.json'), ts.sys.readFile);
    const { options } = ts.parseJsonConfigFileContent(config, ts.sys, dir);
    const program = ts.createProgram([resolve(dir, 'src/index.ts')], options);
    const checker = program.getTypeChecker();
    const source = program.getSourceFile(resolve(dir, 'src/index.ts').replaceAll('\\', '/'))!;
    const of = (symbol: ts.Symbol) => (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol);
    const comment = (symbol: ts.Symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, ' ').trim();
    return { checker, source, comment, exported: checker.getExportsOfModule(checker.getSymbolAtLocation(source)!).map(of) };
  };

  const vue = open('vue');
  const models = new Map(vue.exported.map((symbol) => [symbol.name, vue.comment(symbol).match(/`v-model[^`]*`/g)?.map((text) => text.slice(1, -1))]));

  const { checker, source, comment, exported } = open('react');
  const components: Record<string, Reference> = {};
  for (const symbol of exported) {
    if (!/^[A-Z][a-z]/.test(symbol.name) || !(symbol.flags & (ts.SymbolFlags.Variable | ts.SymbolFlags.Function))) continue;
    // The last signature is the one of the tag that it draws by itself
    const signature = checker.getTypeOfSymbolAtLocation(symbol, source).getCallSignatures().at(-1);
    if (!signature) continue;
    const props = signature.getParameters()[0];
    const rows: ReferenceRow[] = [];
    const own = (props ? checker.getTypeOfSymbolAtLocation(props, source).getProperties() : []).filter(isOwn);
    const named = new Set(own.map((prop) => prop.name));
    for (const prop of own) {
      if (prop.name === 'as') continue;
      // `defaultValue` goes with `value`
      if (/^default[A-Z]/.test(prop.name) && named.has(prop.name[7]!.toLowerCase() + prop.name.slice(8))) continue;
      const first = `default${prop.name[0]!.toUpperCase()}${prop.name.slice(1)}`;
      let type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, source));
      if (type.flags & ts.TypeFlags.Never) type = checker.getNonNullableType(checker.getTypeAtLocation(prop.declarations![0]!));
      const parts = type.isUnion() ? type.types : [type];
      const text = parts.every((part) => part.isStringLiteral())
        ? quoted(parts.map((part) => (part as ts.StringLiteralType).value))
        : plain(checker.typeToString(type, source, ts.TypeFormatFlags.NoTruncation));
      const isEvent = /^on[A-Z]/.test(prop.name);
      const event = isEvent && (/CustomEvent<\w+>/.exec(text)?.[0] ?? /, (Event)>/.exec(text)?.[1]);
      rows.push({
        name: named.has(first) ? `${prop.name} / ${first}` : prop.name,
        // What `ReactNode` is made of
        type: event || (text.includes('bigint') ? 'content' : text),
        ...apart(comment(prop)),
        ...(!(prop.flags & ts.SymbolFlags.Optional) && { default: '*' }),
        ...(isEvent && { kind: 'event' as const }),
      });
    }
    if (named.has('as')) rows.push({ name: 'as', type: 'component', about: 'Another tag, or a component of the page, to draw it with: the link of a router, for example.' });
    const ties = models.get(symbol.name);
    components[symbol.name] = { about: comment(symbol), rows, ...(ties && { models: [...new Set(ties)] }) };
  }
  return components;
}

export async function readReference(root = resolve(import.meta.dir, '..')) {
  return { tags: await readTags(root), components: readComponents(root) };
}

if (import.meta.main) {
  const root = resolve(import.meta.dir, '..');
  const { tags, components } = await readReference(root);
  // One line for each row: a change is read at a glance
  const block = (group: Record<string, Reference>) =>
    Object.entries(group)
      .map(([name, { rows, ...rest }]) => {
        const lines = rows.map((row) => `        ${JSON.stringify(row)}`).join(',\n');
        return `    ${JSON.stringify(name)}: {\n      ${JSON.stringify(rest).slice(1, -1)},\n      "rows": [${lines && `\n${lines}\n      `}]\n    }`;
      })
      .join(',\n');
  await writeFile(resolve(root, 'docs/src/docs/reference.json'), `{\n  "tags": {\n${block(tags)}\n  },\n  "components": {\n${block(components)}\n  }\n}\n`, 'utf8');
  console.log('docs/src/docs/reference.json');
}
