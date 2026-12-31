/**
 * The names that the CSS gives to a page. The utility classes with what each one does, and the variables with their
 * value, are read from the stylesheets; what the other classes and the attributes are for, from the docs. The docs,
 * their search and the data of the editors take them from here. The build calls it.
 */
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { Window, type Element, type Node } from 'happy-dom';
import { getLang, setLang } from '../docs/src/docs/i18n.ts';
import { getLocalizedComponentTitle, getLocalizedPageTitle, localizeComponentDef } from '../docs/src/docs/i18n-content.ts';
import { ALL_COMPONENTS, ALL_DOC_PAGES, resolveRoute } from '../docs/src/docs/registry.ts';
import { markCode } from '../docs/src/docs/templates.ts';
import type { DocsContext } from '../docs/src/docs/types.ts';

export interface CssNames {
  /** The utility classes of the main stylesheet: `['row', 'display: flex; flex-wrap: wrap']`. */
  classes: (readonly [name: string, css: string])[];
  /** The ones of `@moni-labs/ui/styles/utilities`. */
  utilities: (readonly [name: string, css: string])[];
  /** The variables, with the value they have before a page or a theme changes them. */
  variables: (readonly [name: string, value: string])[];
}

interface Rule {
  /** Its selector, inside the at-rules it is in. */
  inside: readonly string[];
  declarations: readonly (readonly [property: string, value: string])[];
}

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim();
/** At the commas that are not inside a parenthesis. */
const list = (text: string) => text.split(/,(?![^(]*\))/).map((one) => one.trim());

function rulesOf(css: string, inside: readonly string[] = [], found: Rule[] = []): Rule[] {
  const declarations: string[] = [];
  let start = 0;
  for (let i = 0; i < css.length; i++) {
    if (css[i] === ';') {
      declarations.push(css.slice(start, i));
      start = i + 1;
    } else if (css[i] === '{') {
      let end = i + 1;
      for (let depth = 1; depth; end++) depth += css[end] === '{' ? 1 : css[end] === '}' ? -1 : 0;
      rulesOf(css.slice(i + 1, end - 1), [...inside, oneLine(css.slice(start, i))], found);
      start = end;
      i = end - 1;
    }
  }
  declarations.push(css.slice(start));
  const pairs = declarations.filter((text) => text.includes(':')).map((text) => {
    const [property = '', ...value] = oneLine(text).split(':');
    return [property.trim(), value.join(':').trim()] as const;
  });
  if (pairs.length) found.push({ inside, declarations: pairs });
  return found;
}

/** The first sources win: the ones that say what a value is, before the ones that change it. */
const FIRST = ['generated/theme-default.css', 'foundations/tokens.css', 'generated/springs.css'];

export async function readCssNames(root = resolve(import.meta.dir, '..')): Promise<CssNames> {
  const folder = resolve(root, 'packages/core/src/styles');
  const names = (await readdir(folder, { recursive: true })).map((name) => name.replaceAll('\\', '/')).filter((name) => name.endsWith('.css') && !name.includes('themes/'));
  const files = [...FIRST.filter((name) => names.includes(name)), ...names.filter((name) => !FIRST.includes(name)).sort()];
  const sources = new Map(await Promise.all(files.map(async (name) => [name, (await readFile(resolve(folder, name), 'utf8')).replace(/\/\*[\s\S]*?\*\//g, '')] as const)));

  const helpers = (name: string) => {
    const classes = new Map<string, string>();
    for (const { inside, declarations } of rulesOf(sources.get(name)!)) {
      if (inside[0] !== '@layer mn.utilities' || inside.some((at) => /^@(?:keyframes|supports)|forced-colors/.test(at))) continue;
      const css = declarations.filter(([property]) => !property.startsWith('--_')).map(([property, value]) => `${property}: ${value}`).join('; ');
      const window = inside.find((at) => at.startsWith('@media'));
      const [, group = inside.at(-1)!] = /^:is\((.+)\)$/.exec(inside.at(-1)!) ?? [];
      for (const selector of list(group)) {
        const name = /^\.mn-([\w-]+)$/.exec(selector)?.[1];
        if (name) classes.set(name, [classes.get(name), window ? `${window} { ${css} }` : css].filter(Boolean).join('; '));
      }
    }
    return [...classes];
  };

  const variables = new Map<string, string>();
  const rest = new Map<string, string>();
  for (const css of sources.values()) {
    for (const { declarations } of rulesOf(css)) {
      for (const [property, value] of declarations) if (property.startsWith('--mn-') && !variables.has(property.slice(5))) variables.set(property.slice(5), value);
    }
    // The ones that only a page writes, with the value that is used without them
    for (const [, name, fallback] of css.matchAll(/var\(--mn-([\w-]+)(?:,\s*((?:[^()]|\([^()]*\))+))?\)/g)) if (!rest.get(name!)) rest.set(name!, fallback ?? '');
  }
  for (const [name, fallback] of rest) if (!variables.has(name)) variables.set(name, oneLine(fallback));

  return {
    classes: ['foundations/layout.css', 'foundations/surfaces.css', 'foundations/typography.css'].flatMap(helpers),
    utilities: helpers('components/utilities.css'),
    // The points of a spring are only useful to draw it
    variables: [...variables].map(([name, value]) => [name, value.replace(/linear\([^)]{40,}\)/, 'linear(…)')] as const),
  };
}

export interface DocumentedName {
  /** `.mn-button`, `data-mn-variant`, `--mn-badge-dot-size`, `aria-pressed`… */
  name: string;
  /** `class`, `boolean`, `number`, `text`, or its values: `"s" | "m"`. */
  type: string;
  default: string;
  /** In English and in Markdown. */
  about: string;
  route: string;
  /** The title of its page. */
  page: string;
}

const CTX: DocsContext = {
  getCodePrefix: () => 'mn',
  setCodePrefix: () => {},
  navigate: () => {},
  refreshCodeBlocks: () => {},
  openThemeStudio: () => {},
  openSearch: () => {},
  getEffectiveScheme: () => 'light',
  getLang: () => 'en',
};

/** What the docs say of each class, attribute and variable, in English: once for each page that explains it. */
export function documentedNames(): DocumentedName[] {
  const before = getLang();
  setLang('en');
  const found: DocumentedName[] = [];
  const add = (names: readonly string[], types: string, initial: string, about: string, route: string, page: string) => {
    const each = types.split(' / ');
    names.forEach((name, i) => found.push({ name, type: (each.length === names.length ? each[i]! : types).trim(), default: initial, about, route, page }));
  };
  for (const source of ALL_COMPONENTS) {
    const { title, develop } = localizeComponentDef(source, 'en');
    for (const { name, type = '', defaultVal = '', description } of develop.attributes) {
      add(name.split(' / '), type, defaultVal.replace(/^`|`$/g, ''), markCode(description), `componentes/${source.slug}/desarrollo`, title);
    }
  }
  const { document } = new Window();
  const text = (node: Node): string => {
    if (node.nodeType !== 1) return node.textContent ?? '';
    const el = node as Element;
    if (el.classList.contains('doc-props-default')) return '';
    return el.localName === 'code' ? `\`${el.textContent}\`` : Array.from(el.childNodes, text).join('');
  };
  for (const page of ALL_DOC_PAGES) {
    if (page.route === NAMES_PAGE) continue;
    document.body.innerHTML = page.render(CTX);
    for (const row of document.querySelectorAll('dl.doc-props > div')) {
      const names = Array.from(row.querySelectorAll('dt > code'), (code) => code.textContent);
      if (!/^(?:\.|data-|--)mn-/.test(names[0] ?? '')) continue;
      add(
        names,
        row.querySelector('.doc-props-type')?.textContent ?? '',
        row.querySelector('.doc-props-default code')?.textContent ?? '',
        oneLine(text(row.querySelector('dd')!)),
        page.route,
        getLocalizedPageTitle(page, 'en'),
      );
    }
  }
  setLang(before);
  // The ones that are only named in what is said of another: `.mn-list-item-headline` in the body of a row. Where it
  // goes does not explain it: “On `.mn-list`. …”
  const own = new Set(found.map(({ name }) => name));
  for (const row of [...found]) {
    const said = row.about.replace(/^(?:On|In)(?:[^.`]|`[^`]*`)*\./, '');
    for (const [, name = '', value] of said.matchAll(/`((?:\.|data-)mn-[\w-]+)(?:="([^"`]*)")?`/g)) {
      if (!own.has(name)) found.push({ ...row, name, type: value ? `"${value}"` : name.startsWith('.') ? 'class' : '', default: '' });
    }
  }
  return found;
}

/** The page that gathers all of them, and explains none. */
const NAMES_PAGE = 'estilos/clases-y-variables';

/** Writes what the docs need of them. */
export async function writeCssNames(root: string): Promise<void> {
  const explained: Record<string, string[]> = {};
  for (const { name, route } of documentedNames()) {
    if (!/^(?:\.|data-)mn-/.test(name)) continue;
    const routes = (explained[name] ??= []);
    if (!routes.includes(route)) routes.push(route);
  }
  // One line for each name: a change is read at a glance
  const lines = (rows: readonly string[]) => (rows.length ? `\n    ${rows.join(',\n    ')}\n  ` : '');
  const { classes, utilities, variables } = await readCssNames(root);
  const groups = Object.entries({ classes, utilities, variables }).map(([group, rows]) => `  "${group}": [${lines(rows.map((row) => JSON.stringify(row)))}]`);
  const title = (route: string, lang: 'es' | 'en') => {
    const found = resolveRoute(`#/${route}`);
    return found.kind === 'component' ? getLocalizedComponentTitle(found.component, lang) : found.kind === 'doc' ? getLocalizedPageTitle(found.page, lang) : '';
  };
  const routes = new Set([...ALL_DOC_PAGES.filter(({ section, route }) => section === 'estilos' && route !== NAMES_PAGE).map(({ route }) => route), ...Object.values(explained).flat()]);
  const byKey = (entries: readonly (readonly [string, readonly string[]])[]) => `{${lines(entries.map(([key, value]) => `${JSON.stringify(key)}: ${JSON.stringify(value)}`))}}`;
  const pages = byKey(Object.keys(explained).sort().map((name) => [name, explained[name]!]));
  const titles = byKey([...routes].sort().map((route) => [route, [title(route, 'es'), title(route, 'en')]]));
  await writeFile(resolve(root, 'docs/src/docs/css-names.json'), `{\n${groups.join(',\n')},\n  "explained": ${pages},\n  "pages": ${titles}\n}\n`, 'utf8');
}

if (import.meta.main) {
  await writeCssNames(resolve(import.meta.dir, '..'));
  console.log('docs/src/docs/css-names.json');
}
