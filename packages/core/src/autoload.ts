/**
 * @moni-labs/ui/autoload — Makes the page work with one line. The code of each component is downloaded the
 * first time one appears, also if it arrives later, and what it did is undone when it leaves.
 */
import { enhanceOnItsOwn } from './enhancers/claim.ts';
import { installPress } from './enhancers/press.ts';
import { isManual, TARGETS, type Behavior, type Enhance } from './enhancers/targets.ts';
import { installCommands } from './polyfills/commands.ts';
import { type EnhanceOptions, getPrefix } from './prefix.ts';

const LOADERS: Record<Behavior, () => Promise<Enhance>> = {
  tabs: () => import('./enhancers/tabs.ts').then((m) => m.enhanceTabs),
  slider: () => import('./enhancers/slider.ts').then((m) => m.enhanceSlider),
  loadingIndicator: () => import('./enhancers/loading-indicator.ts').then((m) => m.enhanceLoadingIndicator),
  progress: () => import('./enhancers/progress-flat.ts').then((m) => m.flatProgress),
  progressWavy: () => import('./enhancers/progress-line.ts').then((m) => m.wavyLine),
  progressCircularWavy: () => import('./enhancers/progress-ring.ts').then((m) => m.wavyRing),
  buttonGroup: () => import('./enhancers/button-group.ts').then((m) => m.enhanceButtonGroup),
  chipSet: () => import('./enhancers/chip-set.ts').then((m) => m.enhanceChipSet),
  list: () => import('./enhancers/list.ts').then((m) => m.enhanceList),
  menu: () => import('./enhancers/menu.ts').then((m) => m.enhanceMenu),
  contextMenu: () => import('./overlays/context-menu.ts').then((m) => m.enhanceContextMenu),
  splitButton: () => import('./enhancers/split-button.ts').then((m) => m.enhanceSplitButton),
  tooltip: () => import('./enhancers/tooltip.ts').then((m) => m.enhanceTooltip),
  fabMenu: () => import('./enhancers/fab-menu.ts').then((m) => m.enhanceFabMenu),
  navBar: () => import('./enhancers/nav-bar.ts').then((m) => m.enhanceNavBar),
  navRail: () => import('./enhancers/nav-rail.ts').then((m) => m.enhanceNavRail),
  appBar: () => import('./enhancers/app-bar.ts').then((m) => m.enhanceAppBar),
  morph: () => import('./overlays/morph.ts').then((m) => m.enhanceMorph),
  sideSheet: () => import('./overlays/side-sheet.ts').then((m) => m.enhanceSideSheet),
  seekbar: () => import('./advanced/seekbar.ts').then((m) => m.enhanceSeekbar),
  carousel: () => import('./advanced/carousel.ts').then((m) => m.enhanceCarousel),
  swipeReveal: () => import('./advanced/swipe-reveal.ts').then((m) => m.enhanceSwipeReveal),
  combobox: () => import('./advanced/combobox.ts').then((m) => m.enhanceCombobox),
  searchView: () => import('./advanced/search-view.ts').then((m) => m.enhanceSearchView),
  dataTable: () => import('./advanced/data-table.ts').then((m) => m.enhanceDataTable),
  paginator: () => import('./advanced/paginator.ts').then((m) => m.enhancePaginator),
  select: () => import('./advanced/select.ts').then((m) => m.enhanceSelect),
  commandPalette: () => import('./advanced/command-palette.ts').then((m) => m.enhanceCommandPalette),
  otpInput: () => import('./advanced/otp-input.ts').then((m) => m.enhanceOtpInput),
  tree: () => import('./advanced/tree.ts').then((m) => m.enhanceTree),
  stepper: () => import('./advanced/stepper.ts').then((m) => m.enhanceStepper),
  numberField: () => import('./advanced/number-field.ts').then((m) => m.enhanceNumberField),
  maskedField: () => import('./forms/mask.ts').then((m) => m.enhanceMaskedField),
  dateField: () => import('./advanced/date-field.ts').then((m) => m.enhanceDateField),
  datePicker: () => import('./advanced/date-picker.ts').then((m) => m.enhanceDatePicker),
  timePicker: () => import('./advanced/time-picker.ts').then((m) => m.enhanceTimePicker),
  scrollField: () => import('./advanced/scroll-field.ts').then((m) => m.enhanceScrollField),
  splitPane: () => import('./advanced/split-pane.ts').then((m) => m.enhanceSplitPane),
  slideGroup: () => import('./advanced/slide-group.ts').then((m) => m.enhanceSlideGroup),
  drawerContainer: () => import('./advanced/drawer-container.ts').then((m) => m.enhanceDrawerContainer),
  bottomSheet: () => import('./advanced/bottom-sheet.ts').then((m) => m.enhanceBottomSheet),
  toolbar: () => import('./advanced/toolbar.ts').then((m) => m.enhanceToolbar),
  pullToRefresh: () => import('./advanced/pull-to-refresh.ts').then((m) => m.enhancePullToRefresh),
  scrollbar: () => import('./advanced/scrollbar.ts').then((m) => m.enhanceScrollbar),
  form: () => import('./forms/index.ts').then((m) => m.enhanceForm),
  field: () => import('./forms/index.ts').then((m) => m.enhanceField),
};

const loaded = new Map<Behavior, Promise<Enhance>>();

function load(name: Behavior): Promise<Enhance> {
  let code = loaded.get(name);
  if (!code) {
    loaded.set(name, (code = LOADERS[name]()));
    // A download that fails is tried again with the next one that appears
    code.catch(() => loaded.delete(name));
  }
  return code;
}

/**
 * Makes the components inside `root` work, and the ones that arrive later, except those with `data-<prefix>-manual`
 * and the web components, which work on their own. The page can still set one up with its options: that call takes
 * the place of this one. Returns how to stop and undo all of it. Importing this module already calls it for the
 * whole page.
 */
export function autoload(root: ParentNode & Node = document, { prefix = getPrefix() }: EnhanceOptions = {}): () => void {
  const targets = (Object.keys(TARGETS) as Behavior[]).map((name) => [name, TARGETS[name](prefix)] as const);
  const anything = targets.map(([, selector]) => selector).join();
  const within = (node: ParentNode) => [
    ...(node instanceof HTMLElement && node.matches(anything) ? [node] : []),
    ...node.querySelectorAll<HTMLElement>(anything),
  ];
  const enhanced = new Map<HTMLElement, Array<() => void>>();
  const cleanups = [installPress({ prefix }), installCommands()];
  let stopped = false;
  // Only for the browsers that lack it
  if (!globalThis.CSS?.supports?.('overlay', 'auto')) {
    import('./polyfills/exits.ts').then(({ installExits }) => stopped || cleanups.push(installExits())).catch(() => {});
  }

  const enhance = async (el: HTMLElement, name: Behavior) => {
    const run = await load(name).catch(() => null);
    // It may have left while its code was on the way
    if (run && el.isConnected) enhanced.get(el)?.push(enhanceOnItsOwn(el, () => run(el, { prefix })));
  };
  const arrive = (node: ParentNode) => {
    for (const el of within(node)) {
      if (enhanced.has(el) || isManual(el, prefix)) continue;
      enhanced.set(el, []);
      for (const [name, selector] of targets) if (el.matches(selector)) void enhance(el, name);
    }
  };
  const leave = (el: HTMLElement) => {
    for (const dispose of enhanced.get(el) ?? []) dispose();
    enhanced.delete(el);
  };

  const observer = new MutationObserver((changes) => {
    for (const { addedNodes, removedNodes } of changes) {
      for (const node of removedNodes) {
        // One that only changes place is still in the page
        if (node instanceof HTMLElement && !node.isConnected) within(node).forEach(leave);
      }
      for (const node of addedNodes) if (node instanceof HTMLElement && node.isConnected) arrive(node);
    }
  });

  const start = () => {
    arrive(root);
    observer.observe(root, { childList: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();

  return () => {
    stopped = true;
    document.removeEventListener('DOMContentLoaded', start);
    observer.disconnect();
    for (const el of [...enhanced.keys()]) leave(el);
    for (const dispose of cleanups) dispose();
  };
}

if (typeof document !== 'undefined') autoload();
