/** What the components of React and Vue need once they are in the page, and how to undo it. */
import {
  type AppBarOptions,
  createRovingTabindex,
  dataAttr,
  installPress,
  enhanceAppBar,
  enhanceNavBar,
  enhanceBottomSheet,
  enhanceContextMenu,
  enhanceDrawerContainer,
  enhanceField,
  enhanceList,
  enhanceMaskedField,
  enhanceMenu,
  enhancePullToRefresh,
  enhanceScrollbar,
  enhanceSearchView,
  enhanceSideSheet,
  enhanceSlideGroup,
  enhanceSplitButton,
  enhanceSplitPane,
  enhanceSwipeReveal,
  enhanceToolbar,
  enhanceTree,
  installPolyfills,
  type DrawerContainerHandle,
  type ListDetail,
  type ListHandle,
  openMorph,
  type PullToRefreshHandle,
  type ScrollbarOptions,
  type SearchViewHandle,
  type SearchViewOptions,
  sel,
  type SheetDetent,
  type SplitPaneDetail,
  type SplitPaneHandle,
  type SplitPaneOptions,
  type SwipeRevealOptions,
  type ValueHandle,
} from '@moni-labs/ui';
import { errorText, whenReleased } from '@moni-labs/ui/internal';
import type { Part } from './parts.ts';
import { type KeptTable, tableOf, type TableSource } from './table.ts';

/** What a component keeps from one time to the next. */
export interface Memory<Kept = unknown> {
  readonly now: Kept;
  /** Keeps something else, and draws the component again. */
  set(next: Kept): void;
}

export interface Living<Props> {
  /** The page has drawn it again. */
  update?(props: Props, memory: Memory<never>): void;
  stop(): void;
}
/** Starts a component. `main` is the element that takes the `ref`. */
export type Live<Props> = (main: HTMLElement, props: Props, memory: Memory<never>) => Living<Props>;

const nothing = () => {};

/** It starts over when what `key` gives changes. `start` says how to undo it. */
function restarting<Props>(
  props: Props,
  start: (props: Props) => (() => void) | false | undefined,
  key: (props: Props) => string,
): { update(props: Props): void; stop(): void } {
  let stop = start(props);
  let before = key(props);
  return {
    update(next) {
      if (key(next) === before) return;
      before = key(next);
      if (stop) stop();
      stop = start(next);
    },
    stop: () => (stop || nothing)(),
  };
}

export const splitButton: Live<object> = (main) => ({ stop: enhanceSplitButton(main.parentElement!) });

interface ScrollProps {
  scrollExit?: boolean | undefined;
  scrollTarget?: string | undefined;
  exitDirection?: string | undefined;
  overflow?: boolean | undefined;
  overflowLabel?: string | undefined;
}
export const toolbar: Live<ScrollProps> = (main, props) =>
  restarting(
    props,
    () => enhanceToolbar(main),
    (p) => `${p.scrollExit} ${p.scrollTarget} ${p.exitDirection} ${p.overflow} ${p.overflowLabel}`,
  );

export const appBar: Live<{
  scrollBehavior?: AppBarOptions['scrollBehavior'];
  scrollTarget?: string | undefined;
  overflow?: boolean | undefined;
  overflowLabel?: string | undefined;
}> = (main, props) =>
  restarting(
    props,
    ({ scrollBehavior, overflow }) =>
      (scrollBehavior !== undefined || overflow) && enhanceAppBar(main, { ...(scrollBehavior ? { scrollBehavior } : {}), overflow }),
    (p) => `${p.scrollBehavior} ${p.scrollTarget} ${p.overflow} ${p.overflowLabel}`,
  );

export const pullToRefresh: Live<{
  refreshing?: boolean | undefined;
  threshold?: number | undefined;
  disabled?: boolean | undefined;
  scrollTarget?: string | undefined;
}> = (main, props) => {
  let handle!: PullToRefreshHandle;
  const acts = restarting(
    props,
    ({ threshold, disabled, scrollTarget, refreshing }) =>
      (handle = enhancePullToRefresh(main, { threshold, disabled, scrollTarget, refreshing })),
    (p) => `${p.threshold} ${p.disabled} ${p.scrollTarget}`,
  );
  return {
    update(next) {
      acts.update(next);
      if (next.refreshing !== undefined && next.refreshing !== handle.isRefreshing()) handle.setRefreshing(next.refreshing);
    },
    stop: acts.stop,
  };
};

export const scrollbar: Live<Pick<ScrollbarOptions, 'orientation' | 'fade' | 'fadeDelay' | 'thumbMinLength'>> = (main, props) =>
  restarting(
    props,
    ({ orientation, fade, fadeDelay, thumbMinLength }) =>
      enhanceScrollbar(main, { orientation, fade, fadeDelay, thumbMinLength }),
    (p) => `${p.orientation} ${p.fade} ${p.fadeDelay} ${p.thumbMinLength}`,
  );

export const navBar: Live<{ scrollBehavior?: 'hide' | undefined; scrollTarget?: string | undefined }> = (main, props) =>
  restarting(
    props,
    ({ scrollBehavior }) => scrollBehavior && enhanceNavBar(main),
    (p) => `${p.scrollBehavior} ${p.scrollTarget}`,
  );

/** The arrows go from tab to tab, and open each one unless the page wants otherwise. */
export const tabList: Live<{ activation?: string | undefined }> = (main, props) => {
  let latest = props;
  const onClick = (event: Event) => {
    const tab = (event.target as Element).closest(sel('tab'));
    tab?.scrollIntoView?.({ inline: 'nearest', block: 'nearest' });
  };
  main.addEventListener('click', onClick);
  const stopKeys = createRovingTabindex(main, sel('tab'), {
    onActivate: (tab) => latest.activation !== 'manual' && tab.click(),
  });
  return {
    update(next) {
      latest = next;
    },
    stop() {
      main.removeEventListener('click', onClick);
      stopKeys();
    },
  };
};

export const checkbox: Live<{ indeterminate?: boolean | undefined }> = (main, props) => {
  const update = (p: typeof props) => {
    (main as HTMLInputElement).indeterminate = Boolean(p.indeterminate);
  };
  update(props);
  return { update, stop: nothing };
};

export const menu: Live<{ trigger?: unknown }> = (main, props) => {
  // The button may be a component of the page that does not pass on what it is given
  const trigger = props.trigger ? main.previousElementSibling : null;
  const button = trigger?.matches('button') ? trigger : trigger?.querySelector('button');
  if (button && !button.hasAttribute('popovertarget')) {
    button.setAttribute('popovertarget', main.id);
    button.setAttribute('aria-haspopup', 'menu');
  }
  return { stop: enhanceMenu(main) };
};

/** The table is drawn by the framework. This adds what neither of them writes: a box half checked, and a wait. */
export const dataTable: Live<TableSource & { columnMenu?: boolean | undefined }> = (main, props, memory) => {
  let latest = { props, memory: memory as Memory<KeptTable> };
  let timer: ReturnType<typeof setTimeout> | undefined;
  let waiting: string | undefined;
  const columns = restarting(
    props,
    (p) => p.columnMenu && enhanceMenu(main.querySelector<HTMLElement>(`[${dataAttr('columns')}]`)!),
    (p) => String(p.columnMenu),
  );
  const sync = () => {
    const all = main.querySelector<HTMLInputElement>(`[${dataAttr('chosen')}]`);
    if (all) {
      const chosen = all.getAttribute(dataAttr('chosen'));
      all.checked = chosen === 'all';
      all.indeterminate = chosen === 'some';
    }
    // The page may have left them as they were
    for (const check of main.querySelectorAll<HTMLInputElement>(`tbody > tr > ${sel('data-table-check-cell')} input`)) {
      check.checked = check.closest('tr')!.getAttribute('aria-selected') === 'true';
    }
    const { now } = latest.memory;
    const typed = now.isTyping ? now.typed : undefined;
    if (typed === waiting) return;
    waiting = typed;
    clearTimeout(timer);
    if (typed !== undefined) timer = setTimeout(() => tableOf(latest.props, latest.memory).search(main, typed), 250);
  };
  sync();
  return {
    update(props, memory) {
      latest = { props, memory };
      columns.update(props);
      sync();
    },
    stop() {
      clearTimeout(timer);
      columns.stop();
    },
  };
};

interface ChoosingProps {
  selectable?: boolean | undefined;
  arrows?: boolean | undefined;
  reorderable?: boolean | undefined;
  value?: string | undefined;
  values?: readonly string[] | undefined;
  defaultValue?: string | undefined;
  defaultValues?: readonly string[] | undefined;
}
/** What is chosen in a list that keeps it by itself. */
export interface KeptChoice {
  values?: readonly string[] | undefined;
}
const chosenIn = (value: string | undefined, values: readonly string[] | undefined) => values ?? (value === undefined ? undefined : [value]);
export const startChoice = ({ defaultValue, defaultValues }: ChoosingProps): KeptChoice => ({ values: chosenIn(defaultValue, defaultValues) });

/** Rows to choose from. What the page says in `value` or in `values` wins over what the user has pressed. */
export const list: Live<ChoosingProps> = (main, props, memory) => {
  let latest = { props, memory: memory as Memory<KeptChoice> };
  let handle: ListHandle | undefined;
  const acts = restarting(
    props,
    ({ selectable, arrows, reorderable }) => (handle = selectable || arrows || reorderable ? enhanceList(main) : undefined),
    (p) => `${p.selectable} ${p.arrows} ${p.reorderable}`,
  );
  const write = () => {
    const wanted = chosenIn(latest.props.value, latest.props.values) ?? latest.memory.now.values;
    const now = handle?.getValue();
    if (wanted && now && !(now.length === wanted.length && wanted.every((value) => now.includes(value)))) handle!.setValue(wanted);
  };
  write();
  // Both draw it again, and a page that keeps the value it had gets it back
  const onChange = (event: Event) => {
    if (event.target === main) latest.memory.set({ values: (event as CustomEvent<ListDetail>).detail.values });
  };
  const onReset = (event: Event) => {
    if (event.target !== main.closest('form')) return;
    setTimeout(() => event.defaultPrevented || latest.memory.set(startChoice(latest.props)));
  };
  main.addEventListener('change', onChange);
  document.addEventListener('reset', onReset);
  return {
    update(props, memory) {
      latest = { props, memory };
      // Also before: what the page has left does not stay marked in a list that is no longer to choose from
      write();
      acts.update(props);
      write();
    },
    stop() {
      main.removeEventListener('change', onChange);
      document.removeEventListener('reset', onReset);
      acts.stop();
    },
  };
};

interface ValueProps<Value> {
  value?: Value | undefined;
  defaultValue?: Value | undefined;
}
/** The value of a component that keeps it by itself. */
export interface KeptValue<Value = unknown> {
  value?: Value | undefined;
}
export const startValue = <Value>({ defaultValue }: ValueProps<Value>): KeptValue<Value> => ({ value: defaultValue });

/** Keeps a component at the value that the page says or, without one, at the last one that the user has left. */
function following<Value>(
  main: HTMLElement,
  props: ValueProps<Value>,
  memory: Memory<never>,
  handle: () => ValueHandle<Value>,
  type = 'change',
): Required<Living<ValueProps<Value>>> {
  let latest = { props, memory: memory as Memory<KeptValue<Value>> };
  const write = () => {
    const wanted = latest.props.value ?? latest.memory.now.value;
    if (wanted !== undefined && wanted !== handle().getValue()) handle().setValue(wanted);
  };
  write();
  // It is drawn again, and a page that keeps the value it had gets it back
  const onChange = (event: Event) => {
    if (event.target === main) latest.memory.set({ value: handle().getValue() });
  };
  main.addEventListener(type, onChange);
  return {
    update(props, memory) {
      latest = { props, memory };
      write();
    },
    stop: () => main.removeEventListener(type, onChange),
  };
}

export const tree: Live<ValueProps<string>> = (main, props, memory) => {
  const handle = enhanceTree(main);
  const value = following(main, props, memory, () => handle);
  return {
    update: value.update,
    stop() {
      value.stop();
      handle();
    },
  };
};

type SplitPaneProps = ValueProps<number> & Pick<SplitPaneOptions, 'min' | 'max' | 'detents' | 'orientation' | 'breakpoint'>;
export interface KeptPane extends KeptValue<number> {
  /** The user has not let go of the divider yet. */
  moving?: boolean;
}
export const splitPane: Live<SplitPaneProps> = (main, props, memory) => {
  let latest = { props, memory: memory as Memory<KeptPane> };
  let handle!: SplitPaneHandle;
  const wanted = () => latest.props.value ?? latest.memory.now.value;
  const acts = restarting(
    props,
    ({ min, max, detents, orientation = 'auto', breakpoint }) =>
      (handle = enhanceSplitPane(main, { min, max, detents, orientation, breakpoint, value: wanted() })),
    (p) => [p.min, p.max, p.detents?.join(), p.orientation, p.breakpoint].join(' '),
  );
  const onSizeChange = (event: Event) => {
    if (event.target === main) latest.memory.set((event as CustomEvent<SplitPaneDetail>).detail);
  };
  main.addEventListener('sizechange', onSizeChange);
  return {
    update(props, memory) {
      latest = { props, memory };
      acts.update(props);
      const value = wanted();
      // A page that is late does not take the divider from whoever is dragging it
      if (value !== undefined && value !== handle.getValue() && !latest.memory.now.moving) handle.setValue(value);
    },
    stop() {
      main.removeEventListener('sizechange', onSizeChange);
      acts.stop();
    },
  };
};

type SwipeProps = Pick<SwipeRevealOptions, 'dismissible' | 'overshoot' | 'threshold'> & { leading?: unknown; trailing?: unknown };
export const swipeReveal: Live<SwipeProps> = (main, props) =>
  restarting(
    props,
    ({ dismissible = 'none', overshoot, threshold }) => enhanceSwipeReveal(main, { dismissible, overshoot, threshold }),
    // It looks for its two sides when it starts
    (p) => [p.dismissible, p.overshoot, p.threshold, Boolean(p.leading), Boolean(p.trailing)].join(' '),
  );

export const contextMenu: Live<{ padding?: number | undefined }> = (main, props) =>
  restarting(
    props,
    ({ padding }) => enhanceContextMenu(main, { padding, menu: main.nextElementSibling as HTMLElement }),
    (p) => String(p.padding),
  );

export const slideGroup: Live<{ stepRatio?: number | undefined }> = (main, props) =>
  restarting(
    props,
    ({ stepRatio }) => enhanceSlideGroup(main, { stepRatio }),
    (p) => String(p.stepRatio),
  );

interface DrawerContainerProps {
  mode?: 'side' | 'push' | 'over' | 'auto' | undefined;
  breakpoint?: number | undefined;
  open?: boolean | undefined;
}
export const drawerContainer: Live<DrawerContainerProps> = (main, props) => {
  let handle!: DrawerContainerHandle;
  const isOpen = () => main.hasAttribute(dataAttr('open'));
  const acts = restarting(
    props,
    ({ mode = 'auto', breakpoint, open }) => (handle = enhanceDrawerContainer(main, { mode, breakpoint, open })),
    (p) => `${p.mode} ${p.breakpoint}`,
  );
  return {
    update(next) {
      acts.update(next);
      if (next.open === undefined || next.open === isOpen()) return;
      if (next.open) handle.open();
      else handle.close();
    },
    stop: acts.stop,
  };
};

interface ModalProps {
  /** `id` of the button that it grows from. */
  morphFrom?: string | undefined;
  open?: boolean | undefined;
  variant?: string | undefined;
  detents?: readonly SheetDetent[] | undefined;
  detent?: SheetDetent | undefined;
  hideable?: boolean | undefined;
  resizable?: boolean | undefined;
  minWidth?: number | undefined;
  maxWidth?: number | undefined;
}
/** Dialogs, sheets and drawers: they show when `open` says so. */
export const modal: Live<ModalProps> = (main, props) => {
  if (!(main instanceof HTMLDialogElement)) return { stop: nothing };
  let forget = nothing;
  const show = ({ open = false, variant, morphFrom }: ModalProps) => {
    if (open === main.open) return;
    const from = open && morphFrom ? document.getElementById(morphFrom) : null;
    if (!open) main.close();
    else if (from) forget = openMorph(from, main);
    else if (variant === 'standard') main.show();
    else main.showModal();
  };
  const gestures = restarting(
    props,
    ({ detents, detent, hideable, resizable, minWidth, maxWidth }) =>
      detents ? enhanceBottomSheet(main, { detents, detent, hideable }) : resizable && enhanceSideSheet(main, { resizable, minWidth, maxWidth }),
    (p) => [p.detents?.join(), p.detent, p.hideable, p.resizable, p.minWidth, p.maxWidth].join(' '),
  );
  show(props);
  return {
    update(next) {
      gestures.update(next);
      show(next);
    },
    stop() {
      forget();
      gestures.stop();
    },
  };
};

export const searchView: Live<ModalProps & ValueProps<string> & { filterMode?: SearchViewOptions['filterMode'] | undefined }> = (main, props, memory) => {
  let handle!: SearchViewHandle;
  const acts = restarting(
    props,
    ({ filterMode = 'contains' }) => (handle = enhanceSearchView(main, { filterMode })),
    (p) => String(p.filterMode),
  );
  const text = following(main, props, memory, () => handle, 'input');
  // After the box knows that it is the one to start in
  const view = modal(main, props, memory);
  return {
    update(next, memory) {
      acts.update(next);
      text.update(next, memory);
      view.update?.(next, memory);
    },
    stop() {
      view.stop();
      text.stop();
      acts.stop();
    },
  };
};

/** `<mn-combobox>`, `<mn-date-field>`, `<mn-number-field>` and `<mn-select>` answer to the same as the native ones. */
type Control = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
interface FieldProps {
  error?: unknown;
}
/**
 * Fields: they count the letters, and say what the browser finds wrong in its own language, once the form is
 * sent or the user leaves them. An `error` of the page goes first.
 */
export const field: Live<FieldProps> = (main, props) => {
  const control = main as Control;
  const wraps = control.localName.includes('-');
  const box = (wraps ? control.querySelector<HTMLElement>(sel('field')) : control.closest<HTMLElement>(sel('field')))!;
  const spoken = wraps ? box.querySelector<HTMLElement>(sel('field-input'))! : control;
  const place = box.querySelector(`[${dataAttr('error-msg')}]`)!;
  // In a node of its own, which the framework takes away or leaves alone
  const message = document.createElement('span');
  const errorAttr = dataAttr('error');
  let given = Boolean(props.error);
  let shown = false;

  const say = () => {
    if (given) return message.remove();
    const text = shown && !control.validity.valid ? errorText(control) : '';
    if (message.textContent !== text) message.textContent = text;
    if (!message.isConnected) place.append(message);
    box.toggleAttribute(errorAttr, text !== '');
    if (text) spoken.setAttribute('aria-invalid', 'true');
    else spoken.removeAttribute('aria-invalid');
  };
  const count = () => {
    const counter = box.querySelector(`[${dataAttr('counter')}]`);
    if (counter && 'maxLength' in control) {
      counter.textContent = control.value.length + (control.maxLength > 0 ? ` / ${control.maxLength}` : '');
    }
    // The elements look after theirs: there can be a text that is not a value yet
    const clear = wraps ? null : box.querySelector<HTMLElement>(`[${dataAttr('clear')}]`);
    if (clear) clear.hidden = control.value === '';
  };

  const onInvalid = (event: Event) => {
    // A page that only asks, with `checkValidity()`, shows nothing: the browser marks the controls when the form is sent
    const marks = globalThis.CSS?.supports('selector(:user-invalid)');
    if (marks && !(wraps ? control.hasAttribute(errorAttr) : control.matches(':user-invalid'))) return;
    // Instead of the bubble of the browser
    event.preventDefault();
    shown = true;
    say();
    const { form } = control;
    if ([...(form?.elements ?? [control])].find((el) => el.matches(':invalid:not(fieldset)')) !== control) return;
    spoken.focus();
    // The bubble of a control further down would take the focus away
    const hush = (e: Event) => e.preventDefault();
    form?.addEventListener('invalid', hush, true);
    setTimeout(() => form?.removeEventListener('invalid', hush, true));
  };
  const onInput = () => {
    count();
    say();
  };
  const onChange = () =>
    whenReleased(() => {
      shown ||= !control.validity.valid;
      say();
    }, control);
  const onReset = (event: Event) => {
    if (event.target !== control.form) return;
    shown = false;
    // The controls get their first value back after the event
    setTimeout(onInput);
  };
  control.addEventListener('invalid', onInvalid);
  control.addEventListener('input', onInput);
  control.addEventListener('change', onChange);
  document.addEventListener('reset', onReset);
  const stopExtras = wraps ? nothing : enhanceField(box);
  onInput();

  return {
    update(next) {
      given = Boolean(next.error);
      onInput();
    },
    stop() {
      control.removeEventListener('invalid', onInvalid);
      control.removeEventListener('input', onInput);
      control.removeEventListener('change', onChange);
      document.removeEventListener('reset', onReset);
      stopExtras();
      message.remove();
    },
  };
};

/** A field that puts the marks of its mask, also in the text that the page gives it. */
export const maskedField: Live<FieldProps & { mask: string }> = (main, props, memory) => {
  const input = main as HTMLInputElement;
  let refresh = nothing;
  // First, for the field to count the letters that are left
  const mask = restarting(
    props,
    (p) => {
      const handle = enhanceMaskedField(input, { mask: p.mask });
      ({ refresh } = handle);
      return handle;
    },
    (p) => p.mask,
  );
  const around = field(main, props, memory);
  return {
    update(next, memory) {
      mask.update(next);
      refresh();
      around.update?.(next, memory);
    },
    stop() {
      mask.stop();
      around.stop();
    },
  };
};

/** Starts a component, and what it shares with the rest of the page. `hear` gets its events. */
export function bring<Props extends object>(
  { live, events = [] }: Part<Props>,
  main: HTMLElement,
  props: Props,
  hear: (type: string, event: Event) => void,
  memory: Memory,
): Required<Living<Props>> {
  const undo = [installPress(), installPolyfills()];
  for (const type of events) {
    const listener = (event: Event) => {
      // One that comes from inside belongs to their content
      if (event.target === main) hear(type, event);
    };
    main.addEventListener(type, listener);
    undo.push(() => main.removeEventListener(type, listener));
  }
  const living = live?.(main, props, memory as Memory<never>);
  return {
    update: (next, memory) => living?.update?.(next, memory),
    stop() {
      living?.stop();
      for (const stop of undo) stop();
    },
  };
}
