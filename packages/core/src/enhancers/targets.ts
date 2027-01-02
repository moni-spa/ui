import { dataAttr, type EnhanceOptions, sel } from '../prefix.ts';

/** Makes an element work and returns how to undo it. It is a method so that each one can ask for its own kind of element. */
export type Enhance = { run(el: HTMLElement, options: EnhanceOptions): () => void }['run'];

/** What each behavior looks for in the page. */
export const TARGETS = {
  tabs: (p) => sel('tabs', p),
  slider: (p) => sel('slider', p),
  loadingIndicator: (p) => sel('loading-indicator', p),
  progress: (p) => `:is(${sel('progress', p)}, ${sel('progress-circular', p)})`,
  progressWavy: (p) => sel('progress-wavy', p),
  progressCircularWavy: (p) => sel('progress-circular-wavy', p),
  buttonGroup: (p) => sel('button-group', p),
  chipSet: (p) => sel('chip-set', p),
  list: (p) => `${sel('list', p)}:is([${dataAttr('selectable', p)}], [${dataAttr('arrows', p)}], [${dataAttr('reorderable', p)}])`,
  menu: (p) => sel('menu', p),
  contextMenu: (p) => `[${dataAttr('context-menu', p)}]`,
  splitButton: (p) => sel('split-button', p),
  tooltip: (p) => `[${dataAttr('tooltip', p)}]`,
  fabMenu: (p) => `[${dataAttr('fab-menu', p)}]`,
  navBar: (p) => `${sel('nav-bar', p)}[${dataAttr('scroll-behavior', p)}]`,
  navRail: (p) => `${sel('nav-rail', p)}:not(dialog)`,
  appBar: (p) => `${sel('app-bar', p)}:is([${dataAttr('scroll-behavior', p)}], [${dataAttr('overflow', p)}])`,
  morph: (p) => `[${dataAttr('morph-for', p)}]`,
  sideSheet: (p) => `dialog${sel('sheet', p)}[${dataAttr('resizable', p)}]`,
  seekbar: (p) => sel('seekbar', p),
  carousel: (p) => sel('carousel', p),
  swipeReveal: (p) => sel('swipe-reveal', p),
  combobox: (p) => sel('combobox', p),
  searchView: (p) => sel('search-view', p),
  dataTable: (p) => sel('data-table', p),
  paginator: (p) => `${sel('paginator', p)}[${dataAttr('count', p)}]`,
  select: (p) => sel('select', p),
  commandPalette: (p) => sel('command-palette', p),
  otpInput: (p) => sel('otp-input', p),
  tree: (p) => sel('tree', p),
  stepper: (p) => sel('stepper', p),
  numberField: (p) => sel('number-field', p),
  maskedField: (p) => `input[${dataAttr('mask', p)}]`,
  dateField: (p) => sel('date-field', p),
  datePicker: (p) => sel('date-picker', p),
  timePicker: (p) => sel('time-picker', p),
  scrollField: (p) => sel('scroll-field', p),
  splitPane: (p) => sel('split-pane', p),
  slideGroup: (p) => sel('slide-group', p),
  drawerContainer: (p) => sel('drawer-container', p),
  bottomSheet: (p) => `dialog${sel('sheet', p)}[${dataAttr('detents', p)}]`,
  toolbar: (p) => sel('toolbar', p),
  pullToRefresh: (p) => sel('pull-to-refresh', p),
  scrollbar: (p) => sel('scrollbar', p),
  form: (p) => `form[${dataAttr('validate', p)}]`,
  // A search bar only has its button to look after
  field: (p) => `:is(${sel('field', p)}, ${sel('search-bar', p)}:has([${dataAttr('clear', p)}]))`,
} satisfies Record<string, (prefix: string) => string>;

export type Behavior = keyof typeof TARGETS;

/** Someone else looks after it: the page, with `data-<prefix>-manual`, or itself, if it is a web component. */
export const isManual = (el: HTMLElement, prefix: string): boolean =>
  el.hasAttribute(dataAttr('manual', prefix)) || el.localName.includes('-');
