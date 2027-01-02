/**
 * Automatic overflow-to-menu controller (matching Jetpack Compose `ButtonGroup` & `AppBarRow`):
 * measures items against available width and folds trailing items that do not fit into a `.mn-menu`.
 */
import { isRtl, readableText } from '../a11y/index.ts';
import { ICON_MORE, svgIcon } from '../icons/svg.ts';
import { cls, dataAttr, nextId } from '../prefix.ts';

export interface OverflowConfig {
  /** Eligible action items in display order (never including the generated trigger or menu). */
  items: () => HTMLElement[];
  /** Non-overflow space (px) to reserve inside `container` (e.g. title & leading nav in an AppBar). */
  reserve?: () => number;
  /** Accessible label for the overflow trigger button. */
  label?: string;
  /** Prefix (`mn` by default). */
  prefix: string;
  /** Where to insert the generated trigger button. By default, appended to `container`. */
  host?: HTMLElement;
}

export interface OverflowHandle {
  update: () => void;
  dispose: () => void;
  trigger: HTMLButtonElement;
  menu: HTMLElement;
}

/**
 * Attaches automatic overflow collapsing to a horizontal action container (`ButtonGroup`, `Toolbar`, `AppBar`).
 * Lightweight self-contained popover positioning and keyboard navigation so enhancers stay small when bundled alone.
 */
export function attachOverflow(container: HTMLElement, config: OverflowConfig): OverflowHandle {
  const { prefix, items, reserve, host = container } = config;
  const overflowedAttr = dataAttr('overflowed', prefix);
  const triggerClass = cls('overflow-trigger', prefix);
  const menuId = nextId('overflow', prefix);

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = `${cls('button', prefix)} ${cls('icon-button', prefix)} ${triggerClass}`;
  trigger.setAttribute('popovertarget', menuId);
  trigger.setAttribute('aria-haspopup', 'menu');
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-label', config.label ?? 'More');
  trigger.hidden = true;
  trigger.append(svgIcon(ICON_MORE));

  const menu = document.createElement('div');
  menu.id = menuId;
  menu.className = cls('menu', prefix);
  menu.setAttribute('popover', '');
  menu.setAttribute('role', 'menu');
  menu.setAttribute(dataAttr('placement', prefix), 'bottom-end');
  menu.setAttribute(dataAttr('manual', prefix), '');

  let disposed = false;

  const hideMenu = () => {
    try {
      menu.hidePopover();
    } catch {
      // already closed or popover unsupported
    }
  };

  const placeMenu = () => {
    const tr = trigger.getBoundingClientRect();
    const mr = menu.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const left = Math.max(8, Math.min(vw - mr.width - 8, isRtl(container) ? tr.left : tr.right - mr.width));
    const below = tr.bottom + 4;
    const top =
      below + mr.height <= vh - 8 || tr.top < vh - tr.bottom
        ? Math.min(below, Math.max(8, vh - mr.height - 8))
        : Math.max(8, tr.top - mr.height - 4);
    menu.style.inset = `${top}px auto auto ${left}px`;
    menu.style.margin = '0';
  };

  const onMenuToggle = (e: Event) => {
    const open = (e as ToggleEvent).newState === 'open';
    trigger.setAttribute('aria-expanded', String(open));
    if (!open) return;
    placeMenu();
    menu.querySelector<HTMLButtonElement>(':not(:disabled)')?.focus({ preventScroll: true });
  };

  const onMenuKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Tab') {
      hideMenu();
      return;
    }
    const entries = Array.from(menu.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
    if (!entries.length) return;
    const at = entries.indexOf(document.activeElement as HTMLButtonElement);
    const next =
      e.key === 'ArrowDown'
        ? (at + 1) % entries.length
        : e.key === 'ArrowUp'
          ? (at <= 0 ? entries.length : at) - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? entries.length - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    entries[next]?.focus();
  };

  /** Cached natural width per item so hidden items still know their size without layout flicker. */
  const widths = new WeakMap<HTMLElement, number>();
  let syncing = false;

  const measureItem = (el: HTMLElement): number => {
    const wasOverflowed = el.hasAttribute(overflowedAttr);
    if (wasOverflowed) {
      const cached = widths.get(el);
      if (cached && cached > 0) return cached;
      el.hidden = false;
      const w = el.offsetWidth;
      el.hidden = true;
      if (w > 0) widths.set(el, w);
      return w || 40;
    }
    const w = el.offsetWidth;
    if (w > 0) widths.set(el, w);
    return w || widths.get(el) || 40;
  };

  const restore = (list: HTMLElement[]) => {
    for (const el of list) {
      if (el.hasAttribute(overflowedAttr)) {
        el.removeAttribute(overflowedAttr);
        el.hidden = false;
      }
    }
  };

  const buildMenuItem = (src: HTMLElement): HTMLButtonElement => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = cls('menu-item', prefix);
    item.tabIndex = -1;
    const toggle = src.hasAttribute('aria-pressed') || src.hasAttribute('aria-checked');
    item.setAttribute('role', toggle ? 'menuitemcheckbox' : 'menuitem');
    if (toggle) {
      const checked = src.getAttribute('aria-pressed') === 'true' || src.getAttribute('aria-checked') === 'true';
      item.setAttribute('aria-checked', String(checked));
    }
    if (src.hasAttribute('disabled') || src.getAttribute('aria-disabled') === 'true') {
      item.disabled = true;
    }
    const svg = src.querySelector('svg');
    if (svg) item.append(svg.cloneNode(true));
    const text = readableText(src) || src.getAttribute('aria-label') || src.textContent?.trim() || '';
    if (text) {
      const span = document.createElement('span');
      span.textContent = text;
      item.append(span);
    }
    item.addEventListener('click', () => {
      src.click();
      if (toggle) {
        const checked = src.getAttribute('aria-pressed') === 'true' || src.getAttribute('aria-checked') === 'true';
        item.setAttribute('aria-checked', String(checked));
      } else {
        hideMenu();
      }
    });
    return item;
  };

  const update = () => {
    if (disposed || syncing) return;
    syncing = true;
    try {
      const candidates = items().filter((el) => el !== trigger && !menu.contains(el) && (!el.hidden || el.hasAttribute(overflowedAttr)));
      const availableTotal = container.clientWidth;
      if (availableTotal <= 0 || candidates.length === 0) {
        restore(candidates);
        trigger.hidden = true;
        menu.replaceChildren();
        return;
      }

      const cs = getComputedStyle(container);
      const pad = (Number.parseFloat(cs.paddingLeft) || 0) + (Number.parseFloat(cs.paddingRight) || 0);
      const gap = Number.parseFloat(cs.columnGap || cs.gap) || 0;
      const available = Math.max(0, availableTotal - pad - (reserve?.() ?? 0));

      const sizes = candidates.map(measureItem);
      const fullWidth = sizes.reduce((sum, w, i) => sum + w + (i > 0 ? gap : 0), 0);

      if (fullWidth <= available + 0.5) {
        restore(candidates);
        trigger.hidden = true;
        menu.replaceChildren();
        return;
      }

      // Items overflow: reserve room for trigger button
      trigger.hidden = false;
      const triggerW = trigger.offsetWidth || 40;
      const budget = Math.max(0, available - triggerW - gap);
      const hiddenItems: HTMLElement[] = [];
      let used = 0;
      let kept = 0;

      for (let i = 0; i < candidates.length; i++) {
        const el = candidates[i]!;
        const w = sizes[i]!;
        const next = used + (kept > 0 ? gap : 0) + w;
        if (hiddenItems.length === 0 && next <= budget + 0.5) {
          used = next;
          kept++;
          if (el.hasAttribute(overflowedAttr)) {
            el.removeAttribute(overflowedAttr);
            el.hidden = false;
          }
        } else {
          el.setAttribute(overflowedAttr, '');
          el.hidden = true;
          hiddenItems.push(el);
        }
      }

      if (hiddenItems.length === 0) {
        trigger.hidden = true;
        menu.replaceChildren();
        return;
      }

      menu.replaceChildren(...hiddenItems.map(buildMenuItem));
    } finally {
      syncing = false;
    }
  };

  menu.addEventListener('toggle', onMenuToggle);
  menu.addEventListener('keydown', onMenuKeyDown);
  host.append(trigger, menu);
  update();

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => update()) : null;
  ro?.observe(container);
  const mo =
    typeof MutationObserver !== 'undefined'
      ? new MutationObserver((records) => {
          if (syncing) return;
          for (const rec of records) {
            if (rec.target === menu || menu.contains(rec.target)) continue;
            update();
            return;
          }
        })
      : null;
  mo?.observe(container, { childList: true, subtree: false });

  const dispose = () => {
    if (disposed) return;
    disposed = true;
    ro?.disconnect();
    mo?.disconnect();
    menu.removeEventListener('toggle', onMenuToggle);
    menu.removeEventListener('keydown', onMenuKeyDown);
    hideMenu();
    restore(items().filter((el) => el !== trigger && !menu.contains(el)));
    trigger.remove();
    menu.remove();
  };

  return { update, dispose, trigger, menu };
}
