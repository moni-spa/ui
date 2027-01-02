/** What the tags and the components of React and Vue take, as `scripts/reference.ts` reads it in the code. */
import { getLang, t } from './i18n.ts';
import spanish from './reference-es.json';
import reference from './reference.json';
import { escapeHtml, formatCodeForPrefix, propList, withCode } from './templates.ts';
import type { ApiRow } from './types.ts';

interface Row {
  name: string;
  type: string;
  default?: string;
  about: string;
  kind?: 'property' | 'method' | 'event';
}
export interface Reference {
  about: string;
  rows: readonly Row[];
  models?: readonly string[];
}
export const TAGS = reference.tags as Readonly<Record<string, Reference>>;
export const COMPONENTS = reference.components as Readonly<Record<string, Reference>>;

/** What the page of each component explains, in React and Vue. */
export const COMPONENTS_OF: Readonly<Record<string, readonly string[]>> = {
  buttons: ['Button'],
  'icon-buttons': ['IconButton'],
  'button-groups': ['ButtonGroup'],
  'split-buttons': ['SplitButton'],
  fabs: ['Fab'],
  'extended-fabs': ['Fab'],
  'fab-menu': ['FabMenu', 'FabMenuItem', 'Fab'],
  toolbars: ['Toolbar', 'ToolbarGroup'],
  badges: ['Badge'],
  'progress-indicators': ['Progress', 'LoadingIndicator', 'PullToRefresh'],
  tooltips: ['Tooltip'],
  cards: ['Card', 'CardMedia', 'CardBody', 'CardActions', 'CardAction'],
  carousel: ['Carousel', 'CarouselItem', 'CarouselMedia', 'CarouselCaption'],
  dialogs: ['Dialog'],
  sheets: ['Sheet'],
  lists: ['List', 'ListItem', 'ListItemMedia', 'ListExpand', 'SwipeReveal', 'SwipeAction'],
  'accordion-divider': ['Accordion', 'Divider'],
  'data-table': ['DataTable', 'Table', 'Paginator'],
  'avatar-callout': ['Avatar', 'AvatarGroup', 'Callout', 'Skeleton', 'EmptyState'],
  'layout-containers': ['SplitPane', 'SlideGroup', 'DrawerContainer', 'Scrollbar'],
  'app-bars': ['AppBar'],
  'navigation-bar': ['NavBar', 'NavRail', 'NavRailSection', 'NavItem'],
  'navigation-drawer': ['NavDrawer', 'NavDrawerItem', 'NavDrawerGroup', 'DrawerContainer'],
  tabs: ['Tabs', 'TabList', 'Tab', 'TabPanel'],
  'navigation-extras': ['Breadcrumb', 'BreadcrumbItem', 'Paginator', 'Stepper', 'Tree', 'TreeItem'],
  checkbox: ['Checkbox', 'Radio', 'Fieldset'],
  switch: ['Switch'],
  chips: ['ChipSet', 'Chip'],
  menus: ['Menu', 'MenuItem', 'MenuGroup', 'MenuDivider', 'ContextMenu'],
  sliders: ['Slider', 'Seekbar'],
  'date-time-pickers': ['DateField', 'DatePicker', 'TimePicker', 'ScrollField'],
  'text-fields': ['TextField', 'NumberField', 'MaskedField'],
  combobox: ['Combobox', 'ComboboxOption'],
  search: ['SearchBar', 'SearchView'],
  select: ['Select', 'SelectOption', 'NativeSelect'],
  'otp-input': ['OtpInput'],
  'command-palette': ['CommandPalette'],
};

/** Words that take the place of a type or a value. */
const WORDS = {
  es: { content: 'contenido', component: 'etiqueta o componente', property: 'propiedad', method: 'método', event: 'evento', required: 'obligatorio' },
  en: { content: 'content', component: 'tag or component', property: 'property', method: 'method', event: 'event', required: 'required' },
};

const say = (about: string): string => (getLang() === 'en' ? about : (spanish as Record<string, string>)[about] ?? about);

/** What a tag is, in one or two sentences: `slider`. */
export const tagAbout = (key: string): string => say(TAGS[key]!.about);

function rowsOf({ rows }: Reference): ApiRow[] {
  const words = WORDS[getLang()];
  return rows.map(({ name, type, default: initial, about, kind }) => ({
    name,
    ...(kind ? { kind: words[kind] } : initial === '*' && { kind: words.required }),
    type: type === 'content' || type === 'component' ? words[type] : type === 'void' ? '' : type,
    ...(initial && initial !== '*' && { defaultVal: initial }),
    description: say(about),
  }));
}

function block(id: string, title: string, intro: string, entries: ReadonlyArray<[name: string, reference: Reference]>, prefix: string): string {
  return `
    <section class="doc-section-block mn-stack mn-gap-3" id="${id}">
      <div class="doc-showcase-head">
        <h2 class="doc-showcase-title mn-m-0">${title}</h2>
        <p class="doc-showcase-desc mn-m-0">${withCode(intro)}</p>
      </div>
      <div class="doc-reference">
        ${entries
          .map(
            ([name, entry]) => `
              <details class="mn-accordion"${entries.length === 1 ? ' open' : ''}>
                <summary><span class="doc-reference-name"><code>${escapeHtml(name)}</code><span>${withCode(say(entry.about))}</span></span></summary>
                <div class="mn-accordion-body">
                  ${entry.rows.length ? propList(rowsOf(entry), prefix) : ''}
                  ${entry.models ? `<p class="doc-reference-foot mn-m-0">${withCode(t('comp.vueModels', { models: entry.models.map((model) => `\`${model}\``).join(', ') }))}</p>` : ''}
                </div>
              </details>`,
          )
          .join('')}
      </div>
    </section>`;
}

/** Two sections: what some tags take, and what their components of React and Vue do. */
export function renderReference(tags: readonly string[], components: readonly string[], prefix: string): string {
  const entry = (name: string, of: Reference | undefined): [string, Reference] => {
    if (!of) throw new Error(`docs: there is no reference of ${name}`);
    return [name, of];
  };
  return [
    tags.length
      ? block('etiquetas', t('comp.tags'), t('comp.tagsIntro'), tags.map((tag) => entry(formatCodeForPrefix(`<${tag}>`, prefix, 'HTML'), TAGS[tag.replace('mn-', '')])), prefix)
      : '',
    components.length
      ? block('react-vue', t('comp.frameworks'), t('comp.frameworksIntro'), components.map((name) => entry(`<${name}>`, COMPONENTS[name])), prefix)
      : '',
  ].join('');
}
