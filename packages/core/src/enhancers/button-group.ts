import { createRovingTabindex, prefersReducedMotion } from '../a11y/index.ts';
import { emitValue } from '../events.ts';
import { readOptions } from '../options.ts';
import { dataAttr, type EnhanceOptions, getPrefix, sel } from '../prefix.ts';
import { canBeChosen, type ChoiceHandle, createChoice, syncRoles } from './choice.ts';
import { claim, release } from './claim.ts';
import { attachOverflow, type OverflowHandle } from './overflow.ts';

export interface ButtonGroupOptions extends EnhanceOptions {
  /** A button stays pressed until another one is. By default, in the connected ones and in the ones with a `name` or a value. */
  selectable?: boolean;
  /** Several can be pressed at once. */
  multiple?: boolean;
  /** One always stays pressed. */
  selectionRequired?: boolean;
  /** Collapses buttons that do not fit into an automatic overflow menu (as in Compose `ButtonGroup`). */
  overflow?: boolean;
  /** Accessible label for the overflow trigger button. By default, `"More"`. */
  overflowLabel?: string;
  /** Name in the form, which receives the `value` of each pressed button, or its text. */
  name?: string;
  /** A button has been pressed or released. */
  onChange?: (detail: ButtonGroupDetail) => void;
}

/** Detail of the `change` event of a button group. */
export interface ButtonGroupDetail {
  /** Button that was just pressed or released. */
  button: HTMLElement;
  pressed: boolean;
  /** Values of every pressed button. */
  values: string[];
}

export type ButtonGroupHandle = ChoiceHandle;

/** What a button grows when it is pressed. */
const GROWTH = 0.15;
/** No button gets narrower than this for another one. */
const LEAST = 28;

/**
 * Enhances an `.mn-button-group`: which buttons stay pressed, one stop of the Tab key with arrows inside, and the width
 * that the pressed one takes from the ones beside it. When only one can be chosen they are radio buttons.
 *
 * With `data-mn-name` it takes part in forms: it sends the `value` of each pressed button, or its text.
 */
export function enhanceButtonGroup(container: HTMLElement, options: ButtonGroupOptions = {}): ButtonGroupHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(container, 'button-group')) return Object.assign(() => {}, { getValue: () => [], setValue: () => {} });
  const btnSel = sel('button', prefix);
  const menuSel = sel('menu', prefix);
  const triggerSel = sel('overflow-trigger', prefix);
  const varAttr = dataAttr('variant', prefix);
  const isConnected = () => container.getAttribute(varAttr) === 'connected';

  const buttons = () =>
    Array.from(container.querySelectorAll<HTMLElement>(btnSel)).filter(
      (b) => !b.matches(triggerSel) && !b.closest(menuSel),
    );
  /** The button of an event, unless it is off. */
  const buttonOf = (e: Event) => {
    const button = (e.target as Element | null)?.closest?.<HTMLElement>(btnSel);
    return button && container.contains(button) && !button.matches(triggerSel) && !button.closest(menuSel) && !button.matches(':disabled, [aria-disabled="true"]') ? button : null;
  };

  /** Whoever has said what is chosen has something to choose from. */
  let isTold = false;
  /** Read each time: a page can change them while it is in use. */
  const rules = () => {
    const given = readOptions(
      container,
      options,
      { selectable: Boolean, multiple: false, selectionRequired: false, overflow: false, overflowLabel: String, name: String },
      prefix,
    );
    const { selectable = given.multiple || isConnected() || Boolean(given.name) || isTold } = given;
    return { ...given, selectable };
  };

  /* ------------------------------------------------------------------------------- What is chosen */

  const choices = () => buttons().filter(canBeChosen);
  const sync = () => {
    const { selectable, multiple } = rules();
    syncRoles(container, selectable ? choices() : [], multiple);
  };
  sync();
  const choice = createChoice(container, {
    items: choices,
    state: () => (rules().multiple ? 'aria-pressed' : 'aria-checked'),
    rules,
    prefix,
  });

  const onClick = (e: MouseEvent) => {
    const button = buttonOf(e);
    if (!button || !rules().selectable || !canBeChosen(button) || !choice.toggle(button)) return;
    const detail: ButtonGroupDetail = { button, pressed: choice.isOn(button), values: choice.getValue() };
    emitValue(container, 'change', detail, options.onChange);
  };

  /* --------------------------------------------------------- The pressed one takes room from the others */

  let moved: Array<[HTMLElement, string | null]> = [];
  const settle = () => {
    for (const [button, grow] of moved.splice(0)) {
      for (const side of ['--_gx', '--_gy']) button.style.removeProperty(side);
      if (grow !== null) {
        if (grow) button.style.flexGrow = grow;
        else button.style.removeProperty('flex-grow');
      }
    }
  };
  const press = (button: HTMLElement) => {
    settle();
    // The ones of a connected group only change their corners
    if (isConnected() || prefersReducedMotion()) return;
    const all = buttons().filter((b) => !b.hidden);
    const at = all.indexOf(button);
    const beside = [all[at - 1], all[at + 1]].filter((b) => b !== undefined);
    if (at < 0 || beside.length === 0) return;

    const vertical = container.getAttribute(dataAttr('orientation', prefix)) === 'vertical';
    const sizeOf = (b: HTMLElement) => (vertical ? b.offsetHeight : b.offsetWidth);
    const growOf = (b: HTMLElement) => Number.parseFloat(getComputedStyle(b).flexGrow) || 0;
    const flexible = !vertical && sizeOf(button) > 0 && [button, ...beside].every((b) => growOf(b) > 0 && Number.parseFloat(getComputedStyle(b).flexBasis) === 0);
    // A text gives only the room around it; flexible items share space through flex-grow
    const room = (b: HTMLElement) => {
      const cs = getComputedStyle(b);
      if (flexible) return Math.max(0, sizeOf(b) - Math.max(LEAST, Number.parseFloat(cs.minInlineSize) || 0));
      const around = vertical ? 0 : Number.parseFloat(cs.paddingInlineStart) * 2;
      return Math.max(0, around || sizeOf(b) - LEAST);
    };
    const part = Math.min((sizeOf(button) * GROWTH) / beside.length, ...beside.map(room));
    if (flexible) {
      const delta = part * (growOf(button) / sizeOf(button));
      const put = (b: HTMLElement, change: number): [HTMLElement, string] => {
        const was = b.style.flexGrow;
        b.style.flexGrow = String(growOf(b) + change);
        return [b, was];
      };
      moved = [put(button, delta * beside.length), ...beside.map((b) => put(b, -delta))];
      return;
    }
    const side = vertical ? '--_gy' : '--_gx';
    button.style.setProperty(side, `${part * beside.length}px`);
    for (const b of beside) b.style.setProperty(side, `${-part}px`);
    moved = [button, ...beside].map((b) => [b, null]);
  };

  const onPointerDown = (e: PointerEvent) => {
    const button = e.pointerType === 'mouse' && e.button !== 0 ? null : buttonOf(e);
    if (button) press(button);
  };
  const isPress = (e: KeyboardEvent) => e.key === ' ' || e.key === 'Enter';
  const onKeyDown = (e: KeyboardEvent) => {
    const button = e.repeat || !isPress(e) ? null : buttonOf(e);
    if (button) press(button);
  };
  const onKeyUp = (e: KeyboardEvent) => {
    if (isPress(e)) settle();
  };

  const onFocusOut = (e: FocusEvent) => {
    if (e.target === moved[0]?.[0]) settle();
  };

  const observer = new MutationObserver(() => {
    sync();
    choice.sync();
  });
  observer.observe(container, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['aria-pressed', 'aria-checked', varAttr, dataAttr('multiple', prefix), dataAttr('selectable', prefix)],
  });

  const isVertical = container.getAttribute(dataAttr('orientation', prefix)) === 'vertical';
  let overflowCtrl: OverflowHandle | null = null;
  if (rules().overflow && !isVertical) {
    overflowCtrl = attachOverflow(container, {
      items: buttons,
      label: rules().overflowLabel,
      prefix,
    });
  }

  container.addEventListener('click', onClick);
  container.addEventListener('pointerdown', onPointerDown, { passive: true });
  container.addEventListener('pointerleave', settle, { passive: true });
  container.addEventListener('keydown', onKeyDown);
  container.addEventListener('keyup', onKeyUp);
  container.addEventListener('focusout', onFocusOut);
  window.addEventListener('pointerup', settle, { passive: true });
  window.addEventListener('pointercancel', settle, { passive: true });
  const stopKeys = createRovingTabindex(container, `${btnSel}:not(${menuSel} *)`, { orientation: 'both' });
  const dispose = () => {
    overflowCtrl?.dispose();
    observer.disconnect();
    choice.dispose();
    settle();
    stopKeys();
    container.removeEventListener('click', onClick);
    container.removeEventListener('pointerdown', onPointerDown);
    container.removeEventListener('pointerleave', settle);
    container.removeEventListener('keydown', onKeyDown);
    container.removeEventListener('keyup', onKeyUp);
    container.removeEventListener('focusout', onFocusOut);
    window.removeEventListener('pointerup', settle);
    window.removeEventListener('pointercancel', settle);
    release(container, 'button-group');
  };
  const setValue: ButtonGroupHandle['setValue'] = (value) => {
    isTold = true;
    sync();
    choice.setValue(value);
  };
  return Object.assign(dispose, { getValue: choice.getValue, setValue });
}
