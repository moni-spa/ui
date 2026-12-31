import { createRovingTabindex } from '../a11y/index.ts';
import { emitValue } from '../events.ts';
import { readOptions } from '../options.ts';
import { type EnhanceOptions, getPrefix, nextId, sel } from '../prefix.ts';
import { claim, release } from './claim.ts';

export interface TabsOptions extends EnhanceOptions {
  /** The arrows open the tabs on the way (`automatic`, by default), or they only open with Enter or Space. */
  activation?: 'automatic' | 'manual';
  /** Another tab is active. */
  onChange?: (detail: TabsDetail) => void;
}

/** Detail of the `change` event of a tab strip. `panel` is the element its `aria-controls` points to. */
export interface TabsDetail {
  index: number;
  tab: HTMLElement;
  panel: HTMLElement | null;
}

/** Disposer of `enhanceTabs` that also reads and sets the active tab. */
export type TabsHandle = (() => void) & {
  /** Position of the active tab; -1 without tabs. */
  getIndex: () => number;
  /** Activates a tab by its position. Fires no event. */
  select: (index: number) => void;
};

/**
 * Makes an `.mn-tabs` strip work. Each tab shows the panel that its `aria-controls` names and fires `change` with
 * a `TabsDetail`. The arrows, Home, End and the first letters go from tab to tab, and open them on the way; with
 * `data-mn-activation="manual"` they only open with Enter or Space, for panels that take a while to load. Tabs
 * can be added or removed at any time.
 */
export function enhanceTabs(container: HTMLElement, options: TabsOptions = {}): TabsHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(container, 'tabs')) return Object.assign(() => {}, { getIndex: () => -1, select: () => {} });
  const tabSel = sel('tab', prefix);
  const tabsSel = sel('tabs', prefix);
  container.setAttribute('role', 'tablist');

  const ownTabs = () =>
    Array.from(container.querySelectorAll<HTMLElement>(tabSel)).filter(
      (t) => t.closest(tabsSel) === container,
    );

  const selectTab = (tab: HTMLElement, scroll = false) => {
    const tabs = ownTabs();
    for (const t of tabs) {
      const active = t === tab;
      t.setAttribute('role', 'tab');
      t.setAttribute('aria-selected', String(active));
      t.setAttribute('tabindex', active ? '0' : '-1');
      const panelId = t.getAttribute('aria-controls');
      if (panelId) {
        const panel = document.getElementById(panelId);
        if (panel) {
          panel.setAttribute('role', 'tabpanel');
          if (!panel.hasAttribute('aria-labelledby') && !panel.hasAttribute('aria-label')) {
            t.id ||= nextId('tab', prefix);
            panel.setAttribute('aria-labelledby', t.id);
          }
          panel.hidden = !active;
        }
      }
    }
    if (scroll && typeof tab.scrollIntoView === 'function') {
      try {
        tab.scrollIntoView({ inline: 'nearest', block: 'nearest' });
      } catch {
        // happy-dom fallback
      }
    }
  };

  const getIndex = () => ownTabs().findIndex((t) => t.getAttribute('aria-selected') === 'true');
  const pickTab = (tab: HTMLElement) => {
    const before = getIndex();
    selectTab(tab, true);
    const index = ownTabs().indexOf(tab);
    if (index === before) return;
    const panelId = tab.getAttribute('aria-controls');
    const detail: TabsDetail = { index, tab, panel: panelId ? document.getElementById(panelId) : null };
    emitValue(container, 'change', detail, options.onChange);
  };

  let known: HTMLElement[] = [];
  /** Prepares the tabs, also the ones that arrive later. Without the active one, the first takes its place. */
  const syncTabs = () => {
    const tabs = ownTabs();
    if (tabs.length === known.length && tabs.every((t, i) => t === known[i])) return;
    known = tabs;
    const active = tabs[getIndex()] ?? tabs[0];
    if (active) selectTab(active);
  };
  syncTabs();
  const observer = typeof MutationObserver === 'undefined' ? null : new MutationObserver(syncTabs);
  observer?.observe(container, { childList: true, subtree: true });

  const onClick = (e: MouseEvent) => {
    const tab = (e.target as Element | null)?.closest?.<HTMLElement>(tabSel);
    if (
      tab &&
      tab.closest(tabsSel) === container &&
      !tab.hasAttribute('disabled') &&
      tab.getAttribute('aria-disabled') !== 'true'
    ) {
      pickTab(tab);
    }
  };

  container.addEventListener('click', onClick);
  const disposeRoving = createRovingTabindex(container, tabSel, {
    orientation: 'horizontal',
    onActivate: (item) => {
      const { activation } = readOptions(container, options, { activation: 'automatic' }, prefix);
      if (item.closest(tabsSel) === container && activation !== 'manual') pickTab(item);
    },
  });

  const dispose = () => {
    observer?.disconnect();
    container.removeEventListener('click', onClick);
    disposeRoving();
    release(container, 'tabs');
  };
  return Object.assign(dispose, {
    getIndex,
    select: (index: number) => {
      const tab = ownTabs()[index];
      if (tab) selectTab(tab, true);
    },
  });
}
