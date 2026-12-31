/**
 * @moni-labs/ui-elements/autoload — Registers each element the first time its tag appears in the page, and only
 * then downloads its code. Made for pages without a bundler: one line is enough.
 */
import { getPrefix, tagName } from '@moni-labs/ui';
import type { ElementKey } from './index.ts';

const LOADERS: Record<ElementKey, () => Promise<unknown>> = {
  shape: () => import('./elements/shape.ts').then((m) => m.defineShape()),
  icon: () => import('./elements/icon.ts').then((m) => m.defineIcon()),
  'loading-indicator': () => import('./elements/loading-indicator.ts').then((m) => m.defineLoadingIndicator()),
  progress: () => import('./elements/progress.ts').then((m) => m.defineProgress()),
  seekbar: () => import('./elements/seekbar.ts').then((m) => m.defineSeekbar()),
  switch: () => import('./elements/switch.ts').then((m) => m.defineSwitch()),
  slider: () => import('./elements/slider.ts').then((m) => m.defineSlider()),
  'scroll-field': () => import('./elements/scroll-field.ts').then((m) => m.defineScrollField()),
  'number-field': () => import('./elements/number-field.ts').then((m) => m.defineNumberField()),
  'date-field': () => import('./elements/date-field.ts').then((m) => m.defineDateField()),
  'date-picker': () => import('./elements/date-picker.ts').then((m) => m.defineDatePicker()),
  'time-picker': () => import('./elements/time-picker.ts').then((m) => m.defineTimePicker()),
  carousel: () => import('./elements/carousel.ts').then((m) => m.defineCarousel()),
  tabs: () => import('./elements/tabs.ts').then((m) => m.defineTabs()),
  combobox: () => import('./elements/combobox.ts').then((m) => m.defineCombobox()),
  select: () => import('./elements/select.ts').then((m) => m.defineSelect()),
  'otp-input': () => import('./elements/otp-input.ts').then((m) => m.defineOtpInput()),
  'data-table': () => import('./elements/data-table.ts').then((m) => m.defineDataTable()),
  'command-palette': () => import('./elements/command-palette.ts').then((m) => m.defineCommandPalette()),
  'fab-menu': () => import('./elements/fab-menu.ts').then((m) => m.defineFabMenu()),
  'button-group': () => import('./elements/button-group.ts').then((m) => m.defineButtonGroup()),
  'chip-set': () => import('./elements/chip-set.ts').then((m) => m.defineChipSet()),
  tooltip: () => import('./elements/tooltip.ts').then((m) => m.defineTooltip()),
};

/** Registers the elements inside `root` and the ones that arrive later. Returns how to stop. */
export function autoload(root: ParentNode & Node = document): () => void {
  const pending = new Map(Object.entries(LOADERS).map(([key, load]) => [tagName(key, getPrefix()), load]));
  for (const tag of pending.keys()) if (customElements.get(tag)) pending.delete(tag);

  const find = (scope: ParentNode) => {
    if (pending.size === 0) return;
    for (const el of scope.querySelectorAll([...pending.keys()].join())) meet(el.localName);
  };
  const meet = (tag: string) => {
    const load = pending.get(tag);
    if (!load) return;
    pending.delete(tag);
    // A download that fails is tried again with the next one that appears
    load().catch(() => pending.set(tag, load));
  };

  find(root);
  const observer = new MutationObserver((changes) => {
    for (const { addedNodes } of changes) {
      for (const node of addedNodes) {
        if (!(node instanceof Element)) continue;
        meet(node.localName);
        find(node);
      }
    }
  });
  observer.observe(root, { childList: true, subtree: true });
  return () => observer.disconnect();
}

if (typeof document !== 'undefined') autoload();
