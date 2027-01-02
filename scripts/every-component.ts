/** One of each component, for the checks that look at all of them. */
import type { Behavior } from '../packages/core/src/enhancers/targets.ts';
import type { ElementKey } from '../packages/elements/src/index.ts';

const BUTTONS = `<button type="button" class="mn-button" aria-pressed="true">Day</button><button type="button" class="mn-button" aria-pressed="false">Week</button>`;
const TABS = `<button type="button" class="mn-tab" role="tab" aria-selected="true">One</button><button type="button" class="mn-tab" role="tab" aria-selected="false">Two</button>`;
const SLIDES = `<div class="mn-carousel-track">${'<div class="mn-carousel-item">Photo</div>'.repeat(4)}</div>`;
const MENU = `<div class="mn-menu" id="menu-$" popover><button type="button" class="mn-menu-item" role="menuitem">Copy</button><button type="button" class="mn-menu-item" role="menuitem">Paste</button></div>`;
const FIELD = `<div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" id="field-$" placeholder=" " required><label class="mn-field-label" for="field-$">Country</label></div></div>`;
const LIST = `<div class="mn-listbox" role="listbox"><div class="mn-option" role="option" data-mn-value="pe">Perú</div><div class="mn-option" role="option" data-mn-value="cl">Chile</div></div>`;

const CHIPS = `<button type="button" class="mn-chip" aria-pressed="true">Songs</button><button type="button" class="mn-chip" aria-pressed="false">Albums</button><div class="mn-chip"><span>Jazz</span><button type="button" class="mn-chip-remove" aria-label="Remove Jazz">x</button></div>`;

/** One of each behavior. `$` is a different number in every copy. */
export const BEHAVIORS: Record<Behavior, string> = {
  tabs: `<div class="mn-tabs" role="tablist">${TABS}</div>`,
  slider: `<div class="mn-slider" data-mn-size="m"><input type="range" aria-label="Volume" value="5" max="10"></div>`,
  loadingIndicator: `<div class="mn-loading-indicator"></div>`,
  progress: `<div class="mn-progress" data-mn-value="40" data-mn-buffered="60" data-mn-show-value></div>`,
  progressWavy: `<div class="mn-progress-wavy" data-mn-value="40"></div>`,
  progressCircularWavy: `<div class="mn-progress-circular-wavy" data-mn-value="40"></div>`,
  buttonGroup: `<div class="mn-button-group" data-mn-variant="connected">${BUTTONS}</div>`,
  chipSet: `<div class="mn-chip-set" data-mn-multiple data-mn-name="kind" aria-label="Kinds">${CHIPS}</div>`,
  list: `<div class="mn-list" data-mn-selectable data-mn-name="mail" aria-label="Folders"><div class="mn-list-item">Inbox</div><div class="mn-list-item">Sent</div></div>`,
  menu: `<button type="button" class="mn-button" popovertarget="menu-$">More</button>${MENU}`,
  contextMenu: `<div tabindex="0" data-mn-context-menu="menu-$">Photo</div>${MENU}`,
  splitButton: `<div class="mn-split-button"><button type="button" class="mn-button">Send</button><button type="button" class="mn-button" popovertarget="menu-$" aria-label="More">v</button></div>${MENU}`,
  tooltip: `<button type="button" class="mn-button" data-mn-tooltip="tip-$">Save</button><div class="mn-tooltip" id="tip-$" popover="manual" role="tooltip">Save the changes</div>`,
  fabMenu: `<button type="button" class="mn-fab" data-mn-fab-menu="fab-$" popovertarget="fab-$" aria-label="Add">+</button><div class="mn-fab-menu" id="fab-$" popover><button type="button" class="mn-fab-menu-item">Photo</button></div>`,
  navBar: `<nav class="mn-nav-bar" data-mn-scroll-behavior="hide" aria-label="Main"><a class="mn-nav-item" href="#a"><span class="mn-nav-item-pill">*</span><span>Home</span></a></nav>`,
  navRail: `<nav class="mn-nav-rail" id="rail-$" aria-label="Main"><button type="button" class="mn-button mn-icon-button" commandfor="rail-$" command="--toggle" aria-label="Menu">*</button><a class="mn-nav-item" href="#a"><span class="mn-nav-item-pill">*</span><span>Home</span></a></nav>`,
  appBar: `<header class="mn-app-bar" data-mn-scroll-behavior="elevate"><h2 class="mn-app-bar-title">Inbox</h2></header>`,
  morph: `<button type="button" class="mn-button" data-mn-morph-for="morph-$">Open</button><dialog class="mn-dialog" id="morph-$">Hello</dialog>`,
  sideSheet: `<dialog class="mn-sheet" data-mn-edge="end" data-mn-resizable aria-label="Details"><div class="mn-sheet-content">Details</div></dialog>`,
  seekbar: `<div class="mn-seekbar" data-mn-max="180" data-mn-value="40" aria-label="Song"></div>`,
  carousel: `<div class="mn-carousel" style="inline-size: 300px">${SLIDES}</div>`,
  swipeReveal: `<div class="mn-swipe-reveal"><div class="mn-swipe-actions" data-mn-side="trailing"><button type="button" class="mn-swipe-action">Delete</button></div><div class="mn-swipe-content">Message</div></div>`,
  combobox: `<div class="mn-combobox">${FIELD}${LIST}</div>`,
  dataTable: `<div class="mn-data-table" data-mn-searchable data-mn-selectable data-mn-column-menu data-mn-page-size="5"><table class="mn-table"><thead><tr><th>Name</th></tr></thead><tbody><tr><td>Core</td></tr></tbody></table></div>`,
  paginator: `<nav class="mn-paginator" data-mn-count="95" data-mn-numbers data-mn-page-sizes="10 20" aria-label="Pages"></nav>`,
  select: `<div class="mn-select"><button type="button" role="combobox" aria-label="Country">Chile</button>${LIST}</div>`,
  searchView: `<dialog class="mn-search-view" id="sv-$"><div class="mn-search-view-header"><input type="search" placeholder="Look in the mail"><button type="button" class="mn-icon-button" data-mn-clear aria-label="Clear">x</button></div><div class="mn-search-view-results"><button type="button" class="mn-list-item">Trip to Lisbon</button><button type="button" class="mn-list-item">Bills</button></div></dialog>`,
  commandPalette: `<div class="mn-command-palette" data-mn-shortcut="false"><div role="option" data-mn-value="a">Action</div></div>`,
  otpInput: `<div class="mn-otp-input" data-mn-length="4" aria-label="Code"></div>`,
  tree: `<ul class="mn-tree" role="tree"><li class="mn-tree-item" role="treeitem" aria-expanded="false"><div class="mn-tree-row">Photos</div><ul role="group"><li class="mn-tree-item" role="treeitem"><div class="mn-tree-row">Summer</div></li></ul></li></ul>`,
  stepper: `<ol class="mn-stepper"><li class="mn-step" aria-current="step"><button type="button" class="mn-step-button">Address</button></li><li class="mn-step"><button type="button" class="mn-step-button">Payment</button></li></ol>`,
  datePicker: `<div class="mn-date-picker" data-mn-value="2026-03-15"></div>`,
  dateField: `<div class="mn-date-field"><div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" type="date" id="hd" value="2026-12-21"><label class="mn-field-label" for="hd">Date</label></div></div></div>`,
  numberField: `<div class="mn-number-field"><div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" type="number" id="hn" value="4" min="0" max="9"><label class="mn-field-label" for="hn">Units</label></div></div></div>`,
  maskedField: `<input type="tel" data-mn-mask="00/00/0000" value="21122026" aria-label="Date">`,
  timePicker: `<div class="mn-time-picker" data-mn-value="18:45"></div>`,
  scrollField: `<div class="mn-scroll-field" data-mn-items="00,15,30,45" aria-label="Minutes"></div>`,
  splitPane: `<div class="mn-split-pane" data-mn-detents="30 50 70"><div>List</div><div class="mn-drag-handle"></div><div>Mail</div></div>`,
  slideGroup: `<div class="mn-slide-group"><div class="mn-slide-group-track"><button type="button" class="mn-chip">Photos</button></div></div>`,
  drawerContainer: `<div class="mn-drawer-container" id="drawer-$"><nav class="mn-nav-drawer"><a class="mn-nav-drawer-item" href="#a">Inbox</a></nav><main><button type="button" class="mn-button" commandfor="drawer-$" command="--toggle">Menu</button></main></div>`,
  bottomSheet: `<dialog class="mn-sheet" data-mn-edge="bottom" data-mn-detents="half full" aria-label="Filters"><button type="button" class="mn-sheet-handle-button" aria-label="Resize"></button><div class="mn-sheet-content">Filters</div></dialog>`,
  toolbar: `<div class="mn-toolbar" data-mn-scroll-exit role="toolbar" aria-label="Edit"><button type="button" class="mn-icon-button" aria-label="Bold">B</button></div>`,
  pullToRefresh: `<div class="mn-pull-to-refresh"><div>Feed</div></div>`,
  scrollbar: `<div class="mn-scrollbar" style="block-size: 100px"><div>Item</div></div>`,
  form: `<form data-mn-validate>${FIELD}</form>`,
  field: `<div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" type="password" id="field-$" placeholder=" "><label class="mn-field-label" for="field-$">Password</label><button type="button" class="mn-icon-button" data-mn-toggle-password aria-label="Show">*</button></div></div>`,
};

/** One of each tag. */
export const ELEMENTS: Record<ElementKey, string> = {
  'button-group': `<mn-button-group variant="connected">${BUTTONS}</mn-button-group>`,
  'chip-set': `<mn-chip-set multiple name="kind" aria-label="Kinds">${CHIPS}</mn-chip-set>`,
  carousel: `<mn-carousel style="inline-size: 300px">${SLIDES}</mn-carousel>`,
  combobox: `<mn-combobox>${FIELD}${LIST}</mn-combobox>`,
  select: `<mn-select label="Country"><div class="mn-option" role="option" data-mn-value="cl">Chile</div></mn-select>`,
  'otp-input': `<mn-otp-input length="4" label="Code"></mn-otp-input>`,
  'data-table': `<mn-data-table aria-label="Items" searchable><table class="mn-table"><thead><tr><th>Name</th></tr></thead><tbody><tr><td>Core</td></tr></tbody></table></mn-data-table>`,
  'command-palette': `<mn-command-palette shortcut="false"><div role="option" data-mn-value="a">Action</div></mn-command-palette>`,
  'date-picker': `<mn-date-picker value="2026-03-15"></mn-date-picker>`,
  'fab-menu': `<mn-fab-menu><button type="button" class="mn-fab" aria-label="Add">+</button><div class="mn-fab-menu"><button type="button" class="mn-fab-menu-item">Photo</button></div></mn-fab-menu>`,
  icon: `<mn-icon name="check"></mn-icon>`,
  'loading-indicator': `<mn-loading-indicator label="Loading"></mn-loading-indicator>`,
  progress: `<mn-progress value="40" wavy></mn-progress>`,
  'scroll-field': `<mn-scroll-field items="00,15,30,45" label="Minutes"></mn-scroll-field>`,
  seekbar: `<mn-seekbar duration="180" current="40"></mn-seekbar>`,
  shape: `<mn-shape shape="sunny"></mn-shape>`,
  slider: `<mn-slider value="40" size="m" label="Volume"></mn-slider>`,
  switch: `<mn-switch checked aria-label="Wi-Fi"></mn-switch>`,
  tabs: `<mn-tabs>${TABS}</mn-tabs>`,
  'number-field': `<mn-number-field label="Units" value="4" min="0" max="9"></mn-number-field>`,
  'date-field': `<mn-date-field label="Date" value="2026-12-21"></mn-date-field>`,
  'time-picker': `<mn-time-picker value="18:45"></mn-time-picker>`,
  tooltip: `<button type="button" class="mn-button">Save</button><mn-tooltip>Save the changes</mn-tooltip>`,
};
