/** Every name that can be imported, and the page that explains it. `tests/docs-api.test.ts` fails if one has none. */

import api from './api.json';
import { ALL_COMPONENTS } from './components.ts';
import { COMPONENTS_OF } from './reference.ts';

export interface ApiName {
  readonly name: string;
  readonly route: string;
}
export interface ApiModule {
  readonly values: readonly ApiName[];
  readonly types: readonly ApiName[];
}

const component = (slug: string) => `componentes/${slug}/desarrollo`;

/** The names that belong to no component, or to several. */
const EXPLAINED: ReadonlyArray<readonly [route: string, names: string]> = [
  [
    'desarrollar/enhancers',
    'enhanceAll installPolyfills installPress EnhanceOptions OpenDetail ValueHandle',
  ],
  [
    'desarrollar/web-components',
    'ELEMENT_KEYS defineElements DefineElementsOptions DefineOptions ElementKey FormMembers',
  ],
  ['desarrollar/frameworks', 'useEnhancer ElementEvent'],
  ['desarrollar/formularios', 'enhanceForm validateField validateForm FieldValidationResult'],
  ['desarrollar/formularios?s=mascaras', 'createMask enhanceMaskedField Mask'],
  [
    'desarrollar/layout-observadores',
    `announce bindFormValue bindTapSelect createFocusTrap createGestureRecognizer createRovingTabindex createTypeahead
     getWindowSizeClass observeColorScheme observeReducedMotion observeWindowSizeClass positionAnchored
     AnchorHandle AnchorPlacement AnchorPositionOptions FormBinding GestureAxis GestureEventDetail GestureOptions
     RovingOptions TapSelectOptions Typeahead WindowSizeClass`,
  ],
  [
    'desarrollar/prefijo?s=tus-piezas',
    'assertValidPrefix cls cssVar dataAttr getPrefix sel tagName transformCssPrefix transformHtmlPrefix',
  ],
  [
    'empezar/temas',
    'configureMoni DEFAULT_LABELS LABELS_ES ComponentDefaults MoniConfig MoniLabels',
  ],
  [
    'empezar/temas?s=funciones-tema',
    `THEME_VARIANTS applyTheme defineThemeElement extractSeedFromImage extractSeedFromRgba generateThemeCss generateThemeTokens
     ApplyThemeOptions MoniThemeElement ThemeContrast ThemeCssOptions ThemeOptions ThemeScheme ThemeTokens ThemeVariant`,
  ],
  [
    'estilos/formas',
    'M3E_SHAPES M3E_SHAPE_NAMES morphShapesToPolygon morphShapesToSvgPath M3EShapeData M3EShapeName Shape defineShape MoniShapeElement',
  ],
  [
    'estilos/iconos',
    `createIconElement getIconPath listRegisteredIcons registerIcons IconOptions Icon defineIcon MoniIconElement
     ACTION_ICONS ALL_ICON_PACKS COMMUNICATION_ICONS FILE_ICONS MEDIA_ICONS NAVIGATION_ICONS SOCIAL_COMMERCE_ICONS STATUS_ICONS
     loadMaterialSymbols registerAllIcons registerIconPack registerIconifyCollection
     BuiltinPackIconName IconifyCollection IconifyIconData MaterialSymbolsLoadOptions`,
  ],
  [
    'estilos/movimiento',
    'M3E_SPRINGS advanceSpring compileSpring prefersReducedMotion CompiledSpring MotionScheme SpringCategory SpringSpec SpringSpeed SpringState',
  ],
  [component('carousel'), 'CarouselVariant'],
  [component('chips'), 'ChipRemoveDetail'],
  [component('command-palette'), 'CommandItem'],
  [component('data-table'), 'DataTableColumn DataTableReason DataTableRow DataTableState SortDirection'],
  [component('date-time-pickers'), 'civilDate parseIsoDate toIsoDate DateInput'],
  [component('lists'), 'ListReorderDetail SwipeActionDetail SwipeDismissDetail SwipeSide'],
  [component('navigation-extras'), 'PaginatorState TreeOpenDetail'],
  [component('search'), 'SearchViewInputDetail'],
  [component('select'), 'Choice'],
  [component('sheets'), 'SheetDetent'],
  [component('snackbar'), 'SnackbarCloseReason SnackbarOptions'],
  [component('text-fields'), 'NumberLimits'],
];

const pages = new Map<string, string>();
const explain = (name: string, route: string) => {
  if (!pages.has(name)) pages.set(name, route);
};
for (const [route, names] of EXPLAINED) for (const name of names.split(/\s+/)) explain(name, route);

const pascal = (tag: string) => tag.replace(/^mn/, '').replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase());
for (const def of ALL_COMPONENTS) {
  const route = component(def.slug);
  for (const { name } of def.develop.jsApi ?? []) {
    const fn = /^(\w+)\(/.exec(name)?.[1];
    if (!fn) continue;
    explain(fn, route);
    const own = fn.replace(/^(?:enhance|show)/, '');
    for (const kind of ['Options', 'Handle', 'Detail']) explain(own[0]!.toUpperCase() + own.slice(1) + kind, route);
  }
  for (const tag of def.elements ?? []) {
    explain(`define${pascal(tag)}`, route);
    explain(`Moni${pascal(tag)}Element`, route);
  }
}
for (const [slug, names] of Object.entries(COMPONENTS_OF)) for (const name of names) explain(name, component(slug));

const MODULES: Readonly<Record<string, { values: readonly string[]; types: readonly string[] }>> = api;

/** The names of a package, in alphabetical order; those without a page are left with an empty address. */
export function apiModule(path: string): ApiModule {
  const listed = (names: readonly string[]): ApiName[] =>
    names
      .map((name) => ({ name, route: pages.get(name) ?? '' }))
      .sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
  const { values, types } = MODULES[path]!;
  return { values: listed(values), types: listed(types) };
}

/** The packages whose names are for everybody. */
export const PUBLIC_MODULES = ['@moni-labs/ui', '@moni-labs/ui-react', '@moni-labs/ui-vue', '@moni-labs/ui-elements', '@moni-labs/ui-theme', '@moni-labs/ui-icons'] as const;
