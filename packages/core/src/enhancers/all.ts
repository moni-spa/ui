import { enhanceBottomSheet } from '../advanced/bottom-sheet.ts';
import { enhanceCarousel } from '../advanced/carousel.ts';
import { enhanceCommandPalette } from '../advanced/command-palette.ts';
import { enhanceCombobox } from '../advanced/combobox.ts';
import { enhanceDataTable } from '../advanced/data-table.ts';
import { enhanceDateField } from '../advanced/date-field.ts';
import { enhanceDatePicker } from '../advanced/date-picker.ts';
import { enhanceDrawerContainer } from '../advanced/drawer-container.ts';
import { enhanceNumberField } from '../advanced/number-field.ts';
import { enhanceOtpInput } from '../advanced/otp-input.ts';
import { enhancePaginator } from '../advanced/paginator.ts';
import { enhancePullToRefresh } from '../advanced/pull-to-refresh.ts';
import { enhanceScrollbar } from '../advanced/scrollbar.ts';
import { enhanceScrollField } from '../advanced/scroll-field.ts';
import { enhanceSearchView } from '../advanced/search-view.ts';
import { enhanceSeekbar } from '../advanced/seekbar.ts';
import { enhanceSelect } from '../advanced/select.ts';
import { enhanceSlideGroup } from '../advanced/slide-group.ts';
import { enhanceSplitPane } from '../advanced/split-pane.ts';
import { enhanceStepper } from '../advanced/stepper.ts';
import { enhanceSwipeReveal } from '../advanced/swipe-reveal.ts';
import { enhanceTimePicker } from '../advanced/time-picker.ts';
import { enhanceToolbar } from '../advanced/toolbar.ts';
import { enhanceTree } from '../advanced/tree.ts';
import { enhanceField, enhanceForm } from '../forms/index.ts';
import { enhanceMaskedField } from '../forms/mask.ts';
import { enhanceContextMenu } from '../overlays/context-menu.ts';
import { enhanceMorph } from '../overlays/morph.ts';
import { enhanceSideSheet } from '../overlays/side-sheet.ts';
import { installPolyfills } from '../polyfills/index.ts';
import { type EnhanceOptions, getPrefix } from '../prefix.ts';
import { enhanceAppBar } from './app-bar.ts';
import { enhanceButtonGroup } from './button-group.ts';
import { enhanceChipSet } from './chip-set.ts';
import { enhanceOnItsOwn } from './claim.ts';
import { enhanceFabMenu } from './fab-menu.ts';
import { enhanceList } from './list.ts';
import { enhanceLoadingIndicator } from './loading-indicator.ts';
import { enhanceMenu } from './menu.ts';
import { enhanceNavBar } from './nav-bar.ts';
import { enhanceNavRail } from './nav-rail.ts';
import { enhanceProgress } from './progress.ts';
import { installPress } from './press.ts';
import { enhanceSlider } from './slider.ts';
import { enhanceSplitButton } from './split-button.ts';
import { enhanceTabs } from './tabs.ts';
import { isManual, TARGETS, type Behavior, type Enhance } from './targets.ts';
import { enhanceTooltip } from './tooltip.ts';

const BEHAVIORS: Record<Behavior, Enhance> = {
  tabs: enhanceTabs,
  slider: enhanceSlider,
  loadingIndicator: enhanceLoadingIndicator,
  progress: enhanceProgress,
  progressWavy: enhanceProgress,
  progressCircularWavy: enhanceProgress,
  buttonGroup: enhanceButtonGroup,
  chipSet: enhanceChipSet,
  list: enhanceList,
  menu: enhanceMenu,
  contextMenu: enhanceContextMenu,
  splitButton: enhanceSplitButton,
  tooltip: enhanceTooltip,
  fabMenu: enhanceFabMenu,
  navBar: enhanceNavBar,
  navRail: enhanceNavRail,
  appBar: enhanceAppBar,
  morph: enhanceMorph,
  sideSheet: enhanceSideSheet,
  seekbar: enhanceSeekbar,
  carousel: enhanceCarousel,
  swipeReveal: enhanceSwipeReveal,
  combobox: enhanceCombobox,
  searchView: enhanceSearchView,
  dataTable: enhanceDataTable,
  paginator: enhancePaginator,
  select: enhanceSelect,
  commandPalette: enhanceCommandPalette,
  otpInput: enhanceOtpInput,
  tree: enhanceTree,
  stepper: enhanceStepper,
  numberField: enhanceNumberField,
  maskedField: enhanceMaskedField,
  dateField: enhanceDateField,
  datePicker: enhanceDatePicker,
  timePicker: enhanceTimePicker,
  scrollField: enhanceScrollField,
  splitPane: enhanceSplitPane,
  slideGroup: enhanceSlideGroup,
  drawerContainer: enhanceDrawerContainer,
  bottomSheet: enhanceBottomSheet,
  toolbar: enhanceToolbar,
  pullToRefresh: enhancePullToRefresh,
  scrollbar: enhanceScrollbar,
  form: enhanceForm,
  field: enhanceField,
};

/**
 * Makes every component inside `root` work, except the ones with `data-<prefix>-manual` and the web components,
 * which work on their own. The page can still set one up with its options: that call takes the place of this one.
 * Returns how to undo all of it. It brings the code of every component: `@moni-labs/ui/autoload` only downloads the
 * ones that the page has.
 */
export function enhanceAll(root: ParentNode = document, { prefix = getPrefix() }: EnhanceOptions = {}): () => void {
  const cleanups: Array<() => void> = [installPress({ prefix }), installPolyfills()];
  for (const [name, enhance] of Object.entries(BEHAVIORS) as Array<[Behavior, Enhance]>) {
    for (const el of root.querySelectorAll<HTMLElement>(TARGETS[name](prefix))) {
      if (!isManual(el, prefix)) cleanups.push(enhanceOnItsOwn(el, () => enhance(el, { prefix })));
    }
  }
  return () => {
    for (const dispose of cleanups) dispose();
  };
}
