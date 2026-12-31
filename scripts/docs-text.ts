/**
 * The docs as text, for assistants: one Markdown file for each page and an index, `llms.txt` (llmstxt.org).
 * They go beside the pages of the site, with all of it in one file too (`llms-full.txt`), and inside `@moni-labs/ui`.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, posix, resolve } from 'node:path';
import { Window, type Element, type Node } from 'happy-dom';
import { setLang, translateSection } from '../docs/src/docs/i18n.ts';
import { getLocalizedPageSummary, getLocalizedPageTitle, localizeComponentDef } from '../docs/src/docs/i18n-content.ts';
import { COMPONENTS, COMPONENTS_OF, TAGS, type Reference } from '../docs/src/docs/reference.ts';
import { ALL_COMPONENTS, ALL_DOC_PAGES, resolveRoute } from '../docs/src/docs/registry.ts';
import { formatCodeForPrefix, markCode } from '../docs/src/docs/templates.ts';
import type { ApiRow, ComponentDocDef, DocsContext, SpecRow } from '../docs/src/docs/types.ts';
import { version } from '../packages/core/package.json';

/** Lists of links, and pages to look at things: they say nothing as text. */
const NOT_TEXT = new Set([
  '',
  'empezar',
  'desarrollar',
  'estilos',
  'empezar/creditos-privacidad',
  'desarrollar/herramientas',
  'desarrollar/workbench',
  'desarrollar/lab',
  'desarrollar/demos',
  'desarrollar/galeria-estados',
]);

const TEXT_PAGES = ALL_DOC_PAGES.filter((page) => !NOT_TEXT.has(page.route));

/** The pages that have a file of their own. */
export const hasText = (route: string): boolean => /^componentes\/[^/]+$/.test(route) || TEXT_PAGES.some((page) => page.route === route);

/** Where a link of the docs leads as text, or `''`. */
type Link = (href: string) => string;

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

const LANGS: Readonly<Record<string, string>> = { html: 'html', css: 'css', js: 'js', ts: 'ts', tsx: 'tsx', jsx: 'jsx', vue: 'vue', svelte: 'svelte', json: 'json', shell: 'sh', markdown: 'md' };
const fence = (code: string, lang = 'HTML') => `\`\`\`${LANGS[lang.toLowerCase()] ?? ''}\n${code.trim()}\n\`\`\``;

/** What is there to see or to press, and not to read. A page marks its own with `data-doc-visual`. */
const SKIP = `svg, img, video, canvas, iframe, script, style, input, select, textarea, button, label, nav, hr, [aria-hidden="true"], [aria-live],
  [role="status"], [id$="-count"], [hidden]:not([role="tabpanel"]), [data-doc-visual], [data-doc-live], .doc-stage, .doc-stage-foot, .doc-code-panel-head,
  .doc-pill-tag, .doc-m3-meta-pill, .doc-type-preview, .mn-field, .mn-search-bar, .mn-chip-set, .mn-button-group`;
const INLINE = new Set(['a', 'b', 'strong', 'em', 'i', 'code', 'kbd', 'span', 'br', 'wbr', 'small', 'abbr', 'button']);

/** What a button of the docs copies: as text, its name. */
const COPIES: ReadonlyArray<readonly [attribute: string, before: string]> = [
  ['data-copy-cls', '.mn-'],
  ['data-copy-type-cls', '.mn-'],
  ['data-copy-var', '--mn-'],
  ['data-copy-color-role', '--mn-color-'],
  ['data-copy-spring', '--mn-motion-'],
  ['data-copy-icon', ''],
  ['data-pick-shape', ''],
];
/** After each of those names: a comma if another one follows, and nothing if it is the last. */
const NEXT = '\u0002';
const joinNames = (text: string) => text.replace(new RegExp(`${NEXT}\\s*(?=\`)`, 'g'), ', ').replaceAll(NEXT, ' ');

const oneLine = (text: string) => joinNames(text).replace(/\s+/g, ' ').trim();
const cell = (text: string) => oneLine(text).replaceAll('|', '\\|') || '-';
const table = (headers: readonly string[], rows: readonly (readonly string[])[]) =>
  [headers, headers.map(() => '---'), ...rows].map((row) => `| ${row.map(cell).join(' | ')} |`).join('\n');

function inline(node: Node, link: Link): string {
  if (node.nodeType === 3) return node.textContent.replace(/\s+/g, ' ');
  if (node.nodeType !== 1) return '';
  const el = node as Element;
  const copied = el.localName === 'button' && COPIES.find(([attribute]) => el.hasAttribute(attribute));
  if (copied) return `\`${copied[1]}${el.getAttribute(copied[0])}\`${NEXT}`;
  if (el.matches(SKIP)) return '';
  const inner = () => Array.from(el.childNodes, (child) => inline(child, link)).join('');
  if (el.localName === 'br') return '\n';
  if (el.localName === 'code' || el.localName === 'kbd') return `\`${el.textContent.replace(/\s+/g, ' ')}\`${el.classList.contains('doc-color-name') ? NEXT : ''}`;
  if (el.localName === 'strong' || el.localName === 'b') return inner().trim() && `**${inner().trim()}**`;
  if (el.localName === 'a') {
    const to = link(el.getAttribute('href') ?? '');
    return to ? `[${inner().trim()}](${to})` : inner();
  }
  return inner();
}

function block(el: Element, link: Link): string[] {
  const text = (node: Element | null) => (node ? oneLine(inline(node, link)) : '');
  const has = (name: string) => el.classList.contains(name);
  if (el.hasAttribute('data-doc-hero')) return [`# ${text(el.querySelector('h1'))}`, text(el.querySelector('.doc-m3-hero-desc'))];
  if (/^h[1-6]$/.test(el.localName)) return [`${'#'.repeat(Number(el.localName[1]))} ${text(el)}`];
  if (el.localName === 'p') return [text(el)];
  if (has('doc-names')) {
    // The names of one page, together
    const pages = Map.groupBy(el.querySelectorAll('code'), (name) => name.closest('a')?.getAttribute('href') ?? '');
    const lines = [...pages].map(([href, names]) => {
      const all = names.map((name) => `\`${name.textContent}\``).join(', ');
      return href ? `- [${titleOf(href)}](${link(href)}): ${all}` : all;
    });
    return [lines.join('\n')];
  }
  if (el.localName === 'ul' || el.localName === 'ol') {
    return [Array.from(el.children, (item, i) => `${el.localName === 'ol' ? `${i + 1}.` : '-'} ${blocks(item, link).join('\n\n').replaceAll('\n', '\n  ')}`).join('\n')];
  }
  if (el.localName === 'table') {
    const row = (tr: Element) => Array.from(tr.children, (td) => inline(td, link));
    return [table(row(el.querySelector('tr')!), Array.from(el.querySelectorAll('tbody tr'), row))];
  }
  if (el.localName === 'dl') {
    return [
      Array.from(el.children, (item) => {
        const names = Array.from(item.querySelectorAll('dt > code, dt > a, dt > .doc-family > code'), (name) => inline(name, link)).join(', ');
        const type = text(item.querySelector('.doc-props-type'));
        return `- ${names}${type ? ` (${type})` : ''}: ${text(item.querySelector('dd'))}`;
      }).join('\n'),
    ];
  }
  if (has('doc-code-panel') || has('doc-code-details')) {
    const tabs = Array.from(el.querySelectorAll('.mn-tab'), text);
    const name = /^(.+?) · /.exec(el.querySelector('.doc-code-panel-head')?.textContent.trim() ?? '')?.[1];
    return Array.from(el.querySelectorAll('code[data-doc-code]')).flatMap((code, i) => {
      const lang = code.getAttribute('data-doc-lang') ?? '';
      const label = tabs[i] ?? name ?? '';
      return [...(label && label !== lang ? [`**${label}**`] : []), fence(decodeURIComponent(code.getAttribute('data-doc-code')!), lang)];
    });
  }
  if (has('doc-type-row')) return [`- ${text(el.querySelector('.doc-type-meta'))}`];
  if (has('doc-spring-row')) return [`- ${text(el)}`];
  if (has('mn-callout')) return [`> ${blocks(el, link).join('\n\n').replaceAll('\n', '\n> ')}`];
  if (el.localName === 'details') {
    const [title, about] = Array.from(el.querySelector('summary')!.children, text).filter(Boolean);
    return [`**${title ?? text(el.querySelector('summary'))}**`, about ?? '', ...Array.from(el.children).slice(1).flatMap((child) => block(child, link))];
  }
  if (has('doc-hub-card')) return [`- [${text(el.querySelector('strong'))}](${link(el.getAttribute('href') ?? '')}): ${text(el.querySelector('p'))}`];
  return blocks(el, link);
}

/** The text of what is inside, one piece after another. */
function blocks(el: Element, link: Link): string[] {
  const out: string[] = [];
  let loose = '';
  const flush = () => {
    const text = joinNames(loose).trim();
    if (text) out.push(text);
    loose = '';
  };
  for (const node of el.childNodes) {
    if (node.nodeType !== 1 || INLINE.has((node as Element).localName)) {
      loose += inline(node, link);
      continue;
    }
    flush();
    if (!(node as Element).matches(SKIP)) out.push(...block(node as Element, link));
  }
  flush();
  return out.filter(Boolean);
}

/** With a line between one piece and the next, but not between the items of a list. */
const join = (parts: readonly string[]) => parts.reduce((text, part, i) => `${text}${i ? (part.startsWith('- ') && parts[i - 1]!.startsWith('- ') ? '\n' : '\n\n') : ''}${part}`, '');

const window = new Window();
function fromHtml(html: string, link: Link): string {
  const host = window.document.createElement('div');
  host.innerHTML = html;
  return join(blocks(host, link));
}

const rowsText = (rows: readonly ApiRow[]) =>
  rows
    .map(({ name, kind, type, defaultVal, description }) => {
      const said = [kind, type && `\`${type}\``, defaultVal && `default ${/`/.test(defaultVal) ? defaultVal : `\`${defaultVal}\``}`].filter(Boolean).join(', ');
      return `- ${name.split(' / ').map((one) => `\`${one}\``).join(', ')}${said ? ` (${said})` : ''}: ${markCode(description)}`;
    })
    .join('\n');

const referenceText = (name: string, { about, rows, models }: Reference) =>
  [
    `### \`${name}\``,
    markCode(about),
    rowsText(
      rows.map((row) => ({
        name: row.name,
        kind: [row.kind, row.default === '*' && 'required'].filter(Boolean).join(', '),
        type: row.type === 'void' ? '' : row.type,
        ...(row.default && row.default !== '*' && { defaultVal: row.default }),
        description: row.about,
      })),
    ),
    models?.length ? `In Vue, also: ${models.map((model) => `\`${model}\``).join(', ')}.` : '',
  ].filter(Boolean);

const specsText = (title: string, rows: readonly SpecRow[] = []) =>
  rows.length ? [`### ${title}`, table(['What', 'Variable or attribute', 'Value', 'Note'], rows.map((row) => [row.property, `\`${row.tokenOrAttr}\``, row.value, markCode(row.note ?? '')]))] : [];

/** `whole`: with the measurements, which the CSS already takes care of. */
function componentText(source: ComponentDocDef, link: Link, whole: boolean): string {
  const def = localizeComponentDef(source, 'en');
  const { overview, develop, specs, accessibility: a11y } = def;
  const tags = def.elements ?? [];
  const components = COMPONENTS_OF[def.slug] ?? [];
  const list = (items: readonly string[] = []) => (items.length ? [items.map((item) => `- ${markCode(item)}`).join('\n')] : []);
  const withTitle = (title: string, parts: readonly string[]) => (parts.length ? [`## ${title}`, ...parts] : []);
  const parts = [
    `# ${def.title}`,
    markCode(def.summary),
    markCode(overview.introLead ?? ''),
    ...list(overview.highlights),
    `Stylesheet, when the styles are imported by component: \`@moni-labs/ui/styles/components/${def.cssModule}\`.`,
    ...withTitle(
      'Use',
      [markCode(develop.intro ?? ''), ...develop.usageTabs.flatMap((tab) => [`**${tab.label}**`, fence(tab.code, tab.lang ?? tab.label)])].filter(Boolean),
    ),
    ...withTitle(
      'Examples',
      [...overview.examples, ...(develop.examples ?? [])].flatMap((example) => [`### ${example.title}`, markCode(example.description ?? ''), fence(example.code, example.lang)]),
    ),
    ...withTitle('Custom elements', tags.flatMap((tag) => referenceText(`<${tag}>`, TAGS[tag.slice('mn-'.length)]!))),
    ...withTitle('React and Vue', components.flatMap((name) => referenceText(`<${name}>`, COMPONENTS[name]!))),
    ...withTitle('Classes and attributes', develop.attributes.length ? [rowsText(develop.attributes)] : []),
    ...withTitle('JavaScript', develop.jsApi?.length ? [rowsText(develop.jsApi)] : []),
    ...withTitle('Events', develop.events?.length ? [rowsText(develop.events)] : []),
    ...withTitle('Notes', list([...(develop.notes ?? []), ...(def.knownIssues ?? [])])),
    ...withTitle('Accessibility', [
      ...(a11y.keyboard.length ? [table(['Key', 'What it does'], a11y.keyboard.map((row) => [`\`${row.keys}\``, markCode(row.action)]))] : []),
      ...list([...a11y.focus, ...a11y.touchAndContrast, a11y.reducedMotion, ...(a11y.considerations ?? [])]),
    ]),
    ...withTitle('Measurements and colors', whole ? [...specsText('Measurements', specs.measurements), ...specsText('Colors and shapes', specs.tokens), ...specsText('States', specs.states)] : []),
  ];
  return parts.filter(Boolean).join('\n\n').replace(/\[([^\]]+)\]\((#[^)\s]*)\)/g, (_, label: string, href: string) => (link(href) ? `[${label}](${link(href)})` : label));
}

/** The page of an address of the docs, without its tab or its section. */
function pageOf(href: string): string {
  if (!href.startsWith('#/')) return '';
  const found = resolveRoute(href);
  const route = found.kind === 'component' ? `componentes/${found.component.slug}` : found.canonicalRoute;
  return hasText(route) ? route : '';
}
const titleOf = (href: string) => {
  const found = resolveRoute(href);
  return found.kind === 'component' ? localizeComponentDef(found.component, 'en').title : found.kind === 'doc' ? getLocalizedPageTitle(found.page, 'en') : '';
};

export interface TextPage {
  route: string;
  title: string;
  summary: string;
  section: string;
  /** With links to the files that `fileOf` names; without `whole`, it leaves out the measurements of a component. */
  text: (fileOf: FileOf, whole?: boolean) => string;
}

/** Where the text of a page goes, inside its folder. */
type FileOf = (route: string) => string;

/** Every page of the docs that says something as text, in English. */
export function textPages(): TextPage[] {
  const linkFrom = (route: string, fileOf: FileOf): Link => (href) => {
    if (/^https?:/.test(href)) return href;
    const to = pageOf(href);
    return to && to !== route ? posix.relative(posix.dirname(fileOf(route)), fileOf(to)) : '';
  };
  return [
    ...TEXT_PAGES.map((page) => ({
      route: page.route,
      title: getLocalizedPageTitle(page, 'en'),
      summary: getLocalizedPageSummary(page, 'en'),
      section: page.section === 'desarrollar' ? (page.groupEn ?? '') : translateSection(page.section, 'en'),
      text: (fileOf: FileOf) => fromHtml(page.render(CTX), linkFrom(page.route, fileOf)),
    })),
    ...ALL_COMPONENTS.map((source) => {
      const def = localizeComponentDef(source, 'en');
      const route = `componentes/${def.slug}`;
      return {
        route,
        title: def.title,
        summary: def.summary,
        section: 'Components',
        text: (fileOf: FileOf, whole = true) => componentText(source, linkFrom(route, fileOf), whole),
      };
    }),
  ];
}

/** The order of the index, first how to put it in a project and then what there is, with the folder of each in the package. */
const SECTIONS: Readonly<Record<string, string>> = {
  'Get started': 'get-started',
  Components: 'components',
  'In your project': 'your-project',
  Guides: 'guides',
  Styles: 'styles',
  'Reference and trials': 'reference',
};

const INTRO = `# Moni UI

> Material Design 3 Expressive for any web project: CSS classes, custom elements, and components for React and Vue, all with the same stylesheet. It has no dependencies.

Version ${version}. To write an interface with Moni UI:

- Import the styles once: \`import '@moni-labs/ui/styles'\`.
- React and Vue have their own components, with the same names and props in both: \`import { Button } from '@moni-labs/ui-react'\` or \`'@moni-labs/ui-vue'\`. Use them instead of writing the classes by hand.
- In any other project, write HTML with the classes of each page, and import \`@moni-labs/ui/autoload\` once: it looks after the keys, the focus and the menus. The tags (\`<mn-slider>\`) also need \`@moni-labs/ui-elements/autoload\`.
- A class is the component (\`.mn-button\`), and its options are attributes: \`data-mn-variant="tonal"\`, \`data-mn-size="l"\`. What is chosen, open or off is said with the usual ones: \`aria-pressed\`, \`aria-selected\`, \`open\`, \`disabled\`.
- Use only the classes, attributes and props that these pages name. There are no others.
- Take the colors from the theme, always a background with its text: \`var(--mn-color-primary)\` with \`var(--mn-color-on-primary)\`. Dark mode and contrast then work on their own.
- A project can have its own prefix instead of \`mn\`: it is in its \`moni-ui.json\` or in \`configureMoni({ prefix })\`.`;

const indexText = (pages: readonly TextPage[], fileOf: FileOf, full: string) =>
  [
    INTRO,
    ...Object.keys(SECTIONS).flatMap((section) => {
      const items = pages.filter((page) => page.section === section);
      return items.length ? [`## ${section}`, items.map((page) => `- [${page.title}](${fileOf(page.route)}): ${markCode(page.summary)}`).join('\n')] : [];
    }),
    ...(full ? ['## Everything in one file', `- [${full}](${full}): Every page but the measurements of the components.`] : []),
  ].join('\n\n') + '\n';

/** The files that go in a package: `components/buttons.md`, `guides/forms.md`. */
function fileInPackage(pages: readonly TextPage[]): FileOf {
  const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const files = new Map(pages.map(({ route, title, section }) => [route, `${SECTIONS[section]}/${section === 'Components' ? route.split('/').at(-1)! : slug(title)}.md`]));
  return (route) => files.get(route)!;
}

export interface DocsTextOptions {
  prefix?: string;
  /** For the site: each text beside its page (`componentes/buttons/index.md`), and one more file with all of them. */
  site?: boolean;
}

/** Writes the index and a file for each page. */
export async function writeDocsText(dir: string, { prefix = 'mn', site = false }: DocsTextOptions = {}): Promise<TextPage[]> {
  setLang('en');
  try {
    const pages = textPages();
    const lost = pages.filter((page) => !SECTIONS[page.section]);
    if (lost.length) throw new Error(`These pages are in no section of llms.txt: ${lost.map((page) => page.route).join(', ')}`);
    const fileOf = site ? (route: string) => `${route}/index.md` : fileInPackage(pages);
    const write = async (file: string, text: string) => {
      const path = resolve(dir, file);
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, prefix === 'mn' ? text : `${formatCodeForPrefix(text, prefix, 'HTML')}\n`, 'utf8');
    };
    await Promise.all(pages.map((page) => write(fileOf(page.route), `${page.text(fileOf)}\n`)));
    await write('llms.txt', indexText(pages, fileOf, site ? 'llms-full.txt' : ''));
    if (site) {
      const ordered = Object.keys(SECTIONS).flatMap((section) => pages.filter((page) => page.section === section));
      // In one file, the links between pages lead nowhere
      const texts = ordered.map((page) => page.text(fileOf, false).replace(/\[([^\]]+)\]\((?!https?:)[^)\s]*\)/g, '$1'));
      await write('llms-full.txt', `${[INTRO, ...texts].join('\n\n---\n\n')}\n`);
    }
    return pages;
  } finally {
    setLang('es');
  }
}

if (import.meta.main) {
  const started = performance.now();
  const site = process.argv.includes('--site');
  const pages = await writeDocsText(resolve(process.argv.slice(2).find((arg) => !arg.startsWith('--')) ?? '.tmp/docs-text'), { site });
  console.log(`${pages.length} pages in ${Math.round(performance.now() - started)} ms`);
}
