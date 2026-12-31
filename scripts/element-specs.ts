/**
 * What each web component offers, read from its own source: the members of its type with their comments,
 * the attributes it observes and the events it fires. The IDE manifests and the React and Vue packages
 * are generated from here, so they cannot drift from the code.
 */
import { resolve } from 'node:path';
import ts from 'typescript';
import type { PropType } from '../packages/elements/src/base.ts';
import { ELEMENT_KEYS, type ElementKey } from '../packages/elements/src/index.ts';

export interface MemberSpec {
  /** `valueStart` */
  name: string;
  /** `value-start`, when it can also be written in the HTML. */
  attribute?: string;
  kind: 'field' | 'method';
  /** As TypeScript writes it, with the names of the types resolved. */
  type: string;
  /** Texts it takes, when there is a closed list. */
  values?: string[];
  default?: string | number | boolean;
  readonly: boolean;
  description: string;
}

export interface EventSpec {
  name: string;
  /** `CustomEvent<TabsDetail>` */
  type: string;
  description: string;
}

export interface ElementSpec {
  /** `date-picker` */
  key: ElementKey;
  /** `DatePicker`: the base of `defineDatePicker` and `MoniDatePickerElement`. */
  name: string;
  description: string;
  formAssociated: boolean;
  members: MemberSpec[];
  events: EventSpec[];
}

/** `date-picker` → `DatePicker` */
export const pascalCase = (key: string): string => key.replace(/(^|-)(\w)/g, (_, _dash, letter: string) => letter.toUpperCase());

interface ElementClass {
  props: Record<string, PropType>;
  observedAttributes: string[];
  formAssociated?: boolean;
}

export async function readElementSpecs(root = resolve(import.meta.dir, '..')): Promise<ElementSpec[]> {
  // The classes only need something to extend: nothing is drawn here
  (globalThis as { HTMLElement?: unknown }).HTMLElement ??= class {};

  const dir = resolve(root, 'packages/elements');
  const fileOf = (key: string) => resolve(dir, `src/elements/${key}.ts`).replaceAll('\\', '/');
  const { config } = ts.readConfigFile(resolve(dir, 'tsconfig.json'), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config, ts.sys, dir);
  const program = ts.createProgram(ELEMENT_KEYS.map(fileOf), options);
  const checker = program.getTypeChecker();
  const comment = (symbol: ts.Symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker)).replace(/\s+/g, ' ').trim();

  const specs: ElementSpec[] = [];
  for (const key of ELEMENT_KEYS) {
    const name = pascalCase(key);
    const source = program.getSourceFile(fileOf(key))!;
    const exported = checker.getExportsOfModule(checker.getSymbolAtLocation(source)!);
    const symbol = exported.find((s) => s.name === `Moni${name}Element`);
    const node = symbol?.declarations?.find(ts.isTypeAliasDeclaration);
    if (!symbol || !node) throw new Error(`packages/elements/src/elements/${key}.ts has no type Moni${name}Element`);

    const module = (await import(fileOf(key))) as Record<string, (prefix: string) => unknown>;
    const Class = module[`create${name}`]!('mn') as ElementClass;
    const attributes = new Map(Object.keys(Class.props).map((prop, i) => [prop, Class.observedAttributes[i]!]));

    const members: MemberSpec[] = [];
    for (const member of checker.getDeclaredTypeOfSymbol(symbol).getProperties()) {
      const declaration = member.declarations?.[0];
      // The members of every HTML element, and the typed `addEventListener`
      if (!declaration || !declaration.getSourceFile().fileName.includes('/packages/elements/src/')) continue;
      if (member.name === 'addEventListener') continue;
      const type = checker.getTypeOfSymbolAtLocation(member, node);
      const options = (type.isUnion() ? type.types : [type]).filter((t) => !(t.flags & ts.TypeFlags.Null));
      const initial = Class.props[member.name];
      members.push({
        name: member.name,
        ...(attributes.has(member.name) && { attribute: attributes.get(member.name)! }),
        kind: ts.isMethodSignature(declaration) ? 'method' : 'field',
        type: checker.typeToString(type, node, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias),
        ...(options.length > 1 && options.every((t) => t.isStringLiteral()) && {
          values: options.map((t) => (t as ts.StringLiteralType).value),
        }),
        ...(initial !== undefined && typeof initial !== 'function' && { default: initial }),
        readonly: Boolean(ts.getCombinedModifierFlags(declaration) & ts.ModifierFlags.Readonly),
        description: comment(member),
      });
    }

    const events: EventSpec[] = [];
    ts.forEachChild(node.type, function visit(child) {
      if (!ts.isTypeReferenceNode(child) || child.typeName.getText() !== 'Emits') return void ts.forEachChild(child, visit);
      for (const event of checker.getTypeFromTypeNode(child.typeArguments![0]!).getProperties()) {
        const type = checker.getTypeOfSymbolAtLocation(event, child);
        events.push({ name: event.name, type: checker.typeToString(type), description: comment(event) });
      }
    });

    specs.push({
      key,
      name,
      description: comment(symbol),
      formAssociated: Class.formAssociated === true,
      members,
      events,
    });
  }
  return specs;
}

if (import.meta.main) console.log(JSON.stringify(await readElementSpecs(), null, 2));
