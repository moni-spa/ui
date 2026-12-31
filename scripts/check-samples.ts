/**
 * Fails when the docs, or what `moni-ui add` writes, say something that the packages do not have. The samples in
 * TypeScript and React go through the compiler with the real packages; in the rest, and in the texts and the live
 * examples, every class, attribute, tag, function and prop has to exist.
 *
 *   bun run check:samples
 *   bun run check:samples -- --only=combobox   # only the pages whose address contains it
 *   bun run check:samples -- --only=cli        # only what `moni-ui add` writes
 */
import { Window } from 'happy-dom';
import { resolve } from 'node:path';
import ts from 'typescript';
import { parse } from 'vue/compiler-sfc';
import { RECIPES } from '../packages/cli/src/recipes.ts';
import { kebabCase } from '../packages/core/src/options.ts';

const ROOT = resolve(import.meta.dir, '..');
const only = process.argv.find((arg) => arg.startsWith('--only='))?.slice('--only='.length);

interface Sample {
  /** Page where it is. */
  route: string;
  lang: string;
  code: string;
}

const window = new Window({ url: 'http://localhost/' });
Object.assign(globalThis, {
  window,
  document: window.document,
  navigator: window.navigator,
  localStorage: window.localStorage,
  HTMLElement: window.HTMLElement,
  location: window.location,
});

/** What each page draws, by its address. */
const pages = new Map<string, string>();
/** The functions that a page documents, with what it says of each one, and all that its develop tab says. */
const documented: Array<{ route: string; name: string; text: string; page: string }> = [];

/** Every sample as the page shows it, once for each text. */
async function collect(): Promise<Sample[]> {
  const { ALL_COMPONENTS, ALL_DOC_PAGES } = await import('../docs/src/docs/registry.ts');
  const { renderComponentPage } = await import('../docs/src/docs/templates.ts');
  const { setLang } = await import('../docs/src/docs/i18n.ts');
  const { localizeComponentDef } = await import('../docs/src/docs/i18n-content.ts');
  const found = new Map<string, Sample>();
  const read = (route: string, html: string) => {
    if (only && !route.includes(only)) return;
    pages.set(route, (pages.get(route) ?? '') + html);
    for (const [, code, lang] of html.matchAll(/data-doc-code="([^"]*)" data-doc-lang="([^"]*)"/g)) {
      const text = decodeURIComponent(code!);
      if (!found.has(text)) found.set(text, { route, lang: lang!.toLowerCase(), code: text });
    }
  };
  for (const lang of ['es', 'en'] as const) {
    setLang(lang);
    const context = {
      getCodePrefix: () => 'mn',
      setCodePrefix: () => {},
      navigate: () => {},
      refreshCodeBlocks: () => {},
      openThemeStudio: () => {},
      openSearch: () => {},
      getEffectiveScheme: () => 'light' as const,
      getLang: () => lang,
    };
    for (const def of ALL_COMPONENTS) {
      const { develop } = localizeComponentDef(def, lang);
      const page = [...develop.attributes, ...(develop.jsApi ?? [])].map((row) => `${row.name} ${row.type} ${row.description}`).join('\n');
      for (const row of develop.jsApi ?? []) {
        const name = /^(\w+)\(/.exec(row.name)?.[1];
        if (name && (!only || def.slug.includes(only))) documented.push({ route: `${lang} componentes/${def.slug}`, name, text: row.description, page });
      }
      for (const tab of ['resumen', 'guia', 'desarrollo', 'especificaciones', 'accesibilidad'] as const) {
        read(`${lang} componentes/${def.slug}`, renderComponentPage(def, tab, context));
      }
    }
    for (const page of ALL_DOC_PAGES) read(`${lang} ${page.route || 'inicio'}`, page.render(context));
  }
  for (const { id, react, vue, html } of RECIPES) {
    const route = `cli ${id}`;
    if (only && !route.includes(only)) continue;
    found.set(react, { route, lang: 'tsx', code: react });
    found.set(vue, { route, lang: 'vue', code: vue });
    found.set(html, { route, lang: 'html', code: html });
  }
  return [...found.values()];
}

const samples = await collect();
const problems: string[] = [];
const report = ({ route, code }: Sample, line: number, what: string) =>
  problems.push(`${route}\n    ${what}\n    ${(code.split('\n')[line] ?? '').trim().slice(0, 150)}`);

/* ------------------------------------------------------------------------- TypeScript, JavaScript and React */

const SCRIPTS = new Set(['ts', 'typescript', 'js', 'javascript', 'tsx', 'jsx', 'react']);
/** Names that belong to the page of the reader, not to the sample. */
const FINE = new Set([
  2304, // Cannot find name
  2552, // Cannot find name. Did you mean …?
  18004, // No value exists in scope for the shorthand property
  2307, // Cannot find module: the ones of the reader. Ours are looked at below
]);

const config = ts.readConfigFile(resolve(ROOT, 'tsconfig.json'), ts.sys.readFile).config;
const { options } = ts.parseJsonConfigFileContent(config, ts.sys, ROOT);
/** The ones of a project that has every check on: the code that `moni-ui add` writes is for any of them. */
const strictOptions: ts.CompilerOptions = { ...options, noEmit: true };
const compilerOptions: ts.CompilerOptions = {
  ...strictOptions,
  // A sample does not check what `querySelector` finds
  strict: false,
  strictNullChecks: false,
  noImplicitAny: false,
  noUncheckedIndexedAccess: false,
  noImplicitOverride: false,
  verbatimModuleSyntax: false,
  isolatedModules: false,
  // A name that is not known is the only problem of its line
  allowUnreachableCode: true,
  allowUnusedLabels: true,
};
const files = new Map<string, Sample>();
for (const [i, sample] of samples.entries()) {
  if (!SCRIPTS.has(sample.lang)) continue;
  // The names of the attributes are other ones in Solid and Preact
  if (/from '(solid-js|preact)/.test(sample.code)) continue;
  const hasTags = /^\s*(return )?\(?<[A-Za-z]/m.test(sample.code);
  files.set(resolve(ROOT, 'docs/src', `sample-${i}.${hasTags ? 'tsx' : 'ts'}`), sample);
}
const host = ts.createCompilerHost(compilerOptions);
const own = { fileExists: host.fileExists, readFile: host.readFile, getSourceFile: host.getSourceFile };
const virtual = (file: string) => files.get(resolve(file));
// Several files in one sample say which one each is with a comment, and all of them are read as one
const textOf = ({ code }: Sample) => `${code}\nexport {};\n`;
host.fileExists = (file) => Boolean(virtual(file)) || own.fileExists(file);
host.readFile = (file) => (virtual(file) ? textOf(virtual(file)!) : own.readFile(file));
host.getSourceFile = (file, target, ...rest) =>
  virtual(file) ? ts.createSourceFile(file, textOf(virtual(file)!), target, true) : own.getSourceFile(file, target, ...rest);
// With the elements in the page, `querySelector` knows their tags
const setting = resolve(ROOT, 'docs/src/sample-setting.ts');
files.set(setting, { route: '', lang: 'ts', code: "import '@moni-labs/ui-elements';\nimport * as core from '@moni-labs/ui';\nimport * as theme from '@moni-labs/ui-theme';\nimport * as icons from '@moni-labs/ui-icons';\ncore;\ntheme;\nicons;" });
function compile(names: string[], options: ts.CompilerOptions): ts.Program {
  const program = ts.createProgram(names, options, host);
  for (const file of names) {
    const source = program.getSourceFile(file)!;
    for (const { code, messageText, start = 0 } of [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)]) {
      const text = ts.flattenDiagnosticMessageText(messageText, ' ');
      if (FINE.has(code) && !text.includes('@moni-labs/ui')) continue;
      // Plain JavaScript has no way to say what the target of an event is
      if (files.get(file)!.lang === 'js' && text.endsWith("on type 'EventTarget'.")) continue;
      report(files.get(file)!, source.getLineAndCharacterOfPosition(start).line, `TS${code}: ${text.slice(0, 260)}`);
    }
  }
  return program;
}
const isRecipe = (file: string) => files.get(file)!.route.startsWith('cli ');
const program = compile([...files.keys()].filter((file) => !isRecipe(file)), compilerOptions);
compile([...files.keys()].filter(isRecipe), strictOptions);

/* ----------------------------------------------------------------------------- The tables of each function */

const checker = program.getTypeChecker();
/** What `import * as` finds, types included. */
const exported = new Map<string, ts.Symbol>();
for (const statement of program.getSourceFile(setting)!.statements) {
  if (!ts.isImportDeclaration(statement)) continue;
  const module = checker.getSymbolAtLocation(statement.moduleSpecifier);
  for (const symbol of module ? checker.getExportsOfModule(module) : []) exported.set(symbol.name, symbol);
}
for (const { route, name, text, page } of documented) {
  const tell = (what: string) => problems.push(`${route}\n    ${what}\n    in the table of ${name}()`);
  const symbol = exported.get(name);
  if (!symbol) continue;
  const source = program.getSourceFile(setting)!;
  const parameter = checker.getTypeOfSymbolAtLocation(symbol, source).getCallSignatures()[0]?.parameters.at(-1);
  const type = parameter && checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(parameter, source));
  if (!parameter || !type || !/options/.test(parameter.name)) continue;
  const options = type.getProperties().filter((option) => option.name !== 'prefix');
  // «Opciones: mask, onInput y onChange, que reciben { value }.»
  const said = /(?:Opciones|Options): (.*?)(?:\. |\.$)/.exec(text)?.[1]?.replace(/\{.*?\}|\(.*?\)|, (?:que|which) .*/g, '').match(/[a-zA-Z]\w+/g) ?? ([] as string[]);
  if (!said.length && options.length) tell('it does not say its options');
  if (said.length) {
    for (const option of options) if (!said.includes(option.name)) tell(`it does not say ${option.name}`);
    for (const word of said) if (word !== 'and' && !options.some((option) => option.name === word)) tell(`it has no ${word}`);
  }
  // What can be written in HTML has its row
  for (const option of name.startsWith('enhance') ? options : []) {
    const { types = [checker.getTypeOfSymbolAtLocation(option, source)] } = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(option, source)) as ts.UnionType;
    const isWritten = types.every((one) => one.flags & (ts.TypeFlags.StringLike | ts.TypeFlags.NumberLike | ts.TypeFlags.BooleanLike | ts.TypeFlags.Null));
    const attribute = kebabCase(option.name);
    if (isWritten && !new RegExp(`(?<![\\w-])(?:data-mn-)?${attribute}(?![\\w-])`).test(page.replaceAll(text, ''))) tell(`no row for data-mn-${attribute}`);
  }
}

/* ------------------------------------------------------------------------ HTML, texts and live examples */

const read = async (pattern: string) => {
  let text = '';
  for await (const file of new Bun.Glob(pattern).scan(ROOT)) text += `\n${await Bun.file(resolve(ROOT, file)).text()}`;
  return text;
};
const styles = await read('packages/core/src/styles/**/*.css');
const behaviors = (await Promise.all(['core', 'elements', 'theme', 'react', 'vue', 'cli', 'icons'].map((name) => read(`packages/${name}/src/**/*.ts`)))).join('\n');
const all = (text: string, pattern: RegExp) => Array.from(text.matchAll(pattern), (match) => match[1]!);
// `mn-scope` is the one that the build puts around the styles of a part of the page
const classes = new Set(['scope', ...all(styles, /\.mn-([a-z0-9-]+)/g), ...all(behaviors, /\b(?:cls|sel|make)\((?:'[a-z0-9]+', )?'([a-z0-9-]+)'/g)]);
const attributes = new Set([
  ...all(styles, /data-mn-([a-z0-9-]+)/g),
  ...all(behaviors, /\b(?:dataAttr|attr|has|flag|marker)\('([a-z0-9-]+)'/g),
  ...all(behaviors, /\[data-mn-([a-z0-9-]+)/g),
  // The options that a behavior reads from HTML
  ...Array.from(behaviors.matchAll(/readOptions\([\s\S]*?\{([\s\S]*?)\n?\s*\}/g), ([, body]) => all(body!, /(?:^|[\s,{])([a-zA-Z0-9]+)\??:/g).map(kebabCase)).flat(),
]);
const variables = new Set([...all(styles, /(--mn-[a-z0-9-]+)/g), ...all(behaviors, /(--mn-[a-z0-9-]+)/g)]);
const tags = new Set(['theme', ...all(behaviors, /'mn-([a-z0-9-]+)'/g), ...all(behaviors, /tagName\('([a-z0-9-]+)'/g)]);
const functions = new Set([
  ...Object.keys(await import('../packages/core/src/index.ts')),
  ...Object.keys(await import('../packages/elements/src/index.ts')),
  ...Object.keys(await import('../packages/theme/src/index.ts')),
]);

/** Names that a text says and nobody has. */
function unknown(text: string): string[] {
  const wrong = new Set<string>();
  for (const name of all(text, /(?<![\w-])data-mn-([a-z0-9-]*[a-z0-9])(?![\w-]*\*)/g)) if (!attributes.has(name)) wrong.add(`no attribute data-mn-${name}`);
  for (const list of all(text, /class(?:Name)?="([^"{]*)"/g)) {
    for (const name of list.split(/\s+/)) if (name.startsWith('mn-') && !classes.has(name.slice(3))) wrong.add(`no class ${name}`);
  }
  for (const name of all(text, /(?<![\w/@-])\.mn-([a-z0-9-]*[a-z0-9])(?![\w-]*\*)/g)) if (!classes.has(name)) wrong.add(`no class mn-${name}`);
  for (const name of all(text, /(?:<|&lt;)\/?mn-([a-z0-9-]*[a-z0-9])/g)) if (!tags.has(name)) wrong.add(`no tag <mn-${name}>`);
  for (const name of all(text, /(--mn-[a-z0-9-]*[a-z0-9])(?![\w-]*[-*])/g)) if (!variables.has(name)) wrong.add(`no property ${name}`);
  // The variables that start with `--_` belong to each component, and can change at any time
  for (const name of all(text, /(--_[a-z0-9-]+)/g)) wrong.add(`${name} is private`);
  for (const name of all(text, /\b((?:enhance|define)(?!Props|Emits|Slots|Model|Component|Config|Nuxt)[A-Z]\w+)/g)) if (!functions.has(name)) wrong.add(`no function ${name}`);
  for (const name of all(text, /(?<!Intl\.)\b([A-Z]\w+(?:Detail|Handle|Options))\b/g)) if (!exported.has(name)) wrong.add(`no type ${name}`);
  return [...wrong];
}

for (const sample of samples) {
  if (['json', 'shell', 'bash'].includes(sample.lang)) continue;
  sample.code.split('\n').forEach((line, i) => {
    for (const what of unknown(line)) report(sample, i, what);
  });
}
for (const [route, html] of pages) {
  // Their samples have been looked at above
  // …and the live examples can tune what no reader sees
  const rest = html
    .replace(/data-doc-(?:code|copy)="[^"]*"/g, '')
    .replace(/<pre[\s\S]*?<\/pre>/g, '')
    .replace(/ style="[^"]*"/g, (style) => style.replace(/--_/g, '--'));
  for (const what of unknown(rest)) problems.push(`${route}\n    ${what}\n    in its texts or its examples`);
}

/* ------------------------------------------------------------------------------------------------- Vue */

/** What a Vue component takes, as it says itself. */
const vue = (await import('../packages/vue/src/index.ts')) as unknown as Record<string, { props?: Record<string, unknown> } | undefined>;
const camel = (name: string) => name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
/** What it hands on to the element inside: the generated reference has it all. */
const reference = (await import('../docs/src/docs/reference.json')).default.components as Record<string, { models?: string[]; rows: Array<{ name: string }> } | undefined>;
const handedOn = (tag: string, name: string) => {
  const { models = [], rows = [] } = reference[tag] ?? {};
  return models.some((model) => model === (name === 'modelValue' ? 'v-model' : `v-model:${name}`)) || rows.some((row) => row.name.split(' / ').includes(name));
};
/** Attributes and events of any element. */
const NATIVE = /^(id|class|style|key|ref|type|name|value|checked|disabled|required|href|for|is|as|rows|multiple|title|lang|dir|slot|placeholder|pattern|autocomplete|inputmode|minlength|maxlength|min|max|step|readonly|accept|src|alt|width|height|tabindex|target|role|open|to|form|aria-.*|data-.*|on(Click|Submit|Input|Change|Close|Focus|Blur|Keydown|Toggle|Invalid|Reset))$/;
for (const sample of samples.filter(({ lang }) => lang === 'vue')) {
  const { descriptor, errors } = parse(sample.code);
  for (const error of errors) report(sample, 0, `Vue: ${error.message}`);
  const walk = (node: any) => {
    const component = /^[A-Z]/.test(node.tag ?? '') ? vue[node.tag] : undefined;
    const line = (node.loc?.start.line ?? 1) - 1;
    if (component?.props) {
      for (const prop of node.props ?? []) {
        // 6 is an attribute and 7 a directive
        let name: string | undefined = prop.type === 6 ? prop.name : prop.name === 'bind' ? prop.arg?.content : undefined;
        if (prop.type === 7 && prop.name === 'on' && prop.arg) name = `on${prop.arg.content[0].toUpperCase()}${camel(prop.arg.content.slice(1))}`;
        if (prop.type === 7 && prop.name === 'model') name = prop.arg?.content ?? 'modelValue';
        if (name && !(camel(name) in component.props) && !NATIVE.test(name) && !handedOn(node.tag, camel(name))) report(sample, line, `<${node.tag}> has no ${name}`);
      }
    }
    for (const child of node.children ?? []) walk(child);
  };
  if (descriptor.template?.ast) walk(descriptor.template.ast);
}

console.log(problems.length ? `${problems.join('\n')}\n\n${problems.length} problem(s) in ${samples.length} samples.` : `${samples.length} samples, all of them right.`);
process.exit(problems.length ? 1 : 0);
