/** A field to write a date in, or to choose it in the calendar that its button opens. */
import { focusPressed } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitState, type OpenDetail } from '../events.ts';
import { typedField } from '../forms/typed.ts';
import { muteInnerEvents } from '../forms/value.ts';
import { ICON_CALENDAR, svgIcon } from '../icons/svg.ts';
import { localeOf } from '../locale.ts';
import { type AnchorHandle, positionAnchored } from '../observers/index.ts';
import { readOptions } from '../options.ts';
import { followPopover } from '../overlays/shown.ts';
import { cls, dataAttr, getLabel, getPrefix, nextId } from '../prefix.ts';
import { type DatePickerDetail, type DatePickerHandle, type DatePickerOptions, enhanceDatePicker } from './date-picker.ts';
import { type DateLimits, dateProblem, dateTextOf } from './date-text.ts';
import { type DateInput, dayOf, toIsoDate } from './dates.ts';
import { iconBtn, inertHandle } from './picker-parts.ts';

export interface DateFieldOptions extends Omit<DatePickerOptions, 'variant' | 'onInput'> {
  /** The calendar has opened or closed. */
  onOpenChange?: (detail: OpenDetail) => void;
}

/** `detail` of the `change` event. Without a date, or with a text that is not one, `iso` is empty. */
export interface DateFieldDetail extends DatePickerDetail {}

export type DateFieldHandle = DatePickerHandle & {
  /** Opens the calendar. */
  open: () => void;
  close: () => void;
};

/**
 * Enhances `.mn-date-field`, which has a text field inside: what is written is read as a date when the user
 * leaves it or presses Enter, and shown again as the language writes it. It adds a button with a calendar and,
 * if the field has no help, the format under it.
 *
 * The input can be `type="date"`: with its `name`, `value`, `min` and `max`, it works without JavaScript too.
 */
export function enhanceDateField(container: HTMLElement, options: DateFieldOptions = {}): DateFieldHandle {
  const prefix = options.prefix ?? getPrefix();
  const inert = Object.assign(inertHandle(''), { refresh: () => {}, open: () => {}, close: () => {} });
  const input = container.querySelector<HTMLInputElement>('input:not([type="hidden"])');
  if (!input || !claim(container, 'date-field')) return inert;

  const given = readOptions(
    container,
    options,
    {
      locale: String,
      mode: 'single',
      value: String,
      valueStart: String,
      valueEnd: String,
      min: String,
      max: String,
      firstDay: Number,
      name: String,
      nameStart: String,
      nameEnd: String,
      confirm: false,
    },
    prefix,
  );
  const range = given.mode === 'range';
  const count = range ? 2 : 1;
  const locale = localeOf(container, given.locale);
  const text = dateTextOf(locale);
  const limits: DateLimits = {
    min: dayOf(given.min) ?? dayOf(input.min),
    max: dayOf(given.max) ?? dayOf(input.max),
    isDateDisabled: options.isDateDisabled,
  };

  /** One day or the two ends of a range, in order. Without all of them there is nothing. */
  const whole = (dates: ReadonlyArray<Date | null>): readonly Date[] => {
    const found = dates.filter((date) => date !== null);
    return found.length < count ? [] : found.sort((a, b) => a.getTime() - b.getTime());
  };
  const datesOf = (value: DateInput | readonly [DateInput, DateInput]) => {
    const parts: readonly DateInput[] = typeof value === 'string' ? value.split('/') : value instanceof Date || !value ? [value] : value;
    return whole(parts.slice(0, count).map(dayOf));
  };
  const isoOf = (dates: readonly Date[]) => dates.map(toIsoDate).join('/');

  const written = input.value.trim();
  let first = datesOf(range && (given.valueStart || given.valueEnd) ? [given.valueStart ?? null, given.valueEnd ?? null] : (given.value ?? written));
  if (!first.length && written && !given.value) first = text.read(written, count, limits) ?? [];

  const typed = typedField<readonly Date[], DateFieldDetail>(container, input, {
    prefix,
    first,
    empty: [],
    hint: Array.from({ length: count }, () => text.hint).join(' – '),
    helps: true,
    inputMode: 'numeric',
    read: (now) => text.read(now, count, limits) ?? undefined,
    write: (dates) => dates.map(text.write).join(' – '),
    keyOf: isoOf,
    problem: (dates) => dateProblem(dates, limits)?.[1] ?? '',
    fields: (dates, ownName) => {
      const { name = ownName, nameStart = name, nameEnd = name } = given;
      const [from = '', to = ''] = isoOf(dates).split('/');
      return range ? [[nameStart, from], [nameEnd, to]] : [[name, from]];
    },
    detail: (dates) => {
      const [start = null, end = null] = dates;
      return { value: range ? null : start, start: range ? start : null, end, iso: isoOf(dates) };
    },
    onChange: options.onChange,
  });
  const { set, add } = typed;

  const button =
    container.querySelector<HTMLButtonElement>(`[${dataAttr('calendar-toggle', prefix)}]`) ??
    add(iconBtn(prefix, 's', getLabel('chooseDate', 'Choose date')), (el) => {
      el.append(svgIcon(ICON_CALENDAR));
      if (typed.box === input) input.after(el);
      else typed.box.append(el);
    });
  const popup = add(document.createElement('div'), (el) => container.append(el));
  popup.className = cls('date-picker', prefix);
  popup.id = nextId('date-picker', prefix);
  popup.setAttribute('popover', 'auto');
  popup.setAttribute('role', 'dialog');
  // It is looked after from here
  popup.setAttribute(dataAttr('manual', prefix), '');
  if (typed.labelId) popup.setAttribute('aria-labelledby', typed.labelId);
  else popup.setAttribute('aria-label', input.getAttribute('aria-label') ?? getLabel('chooseDate', 'Choose date'));
  set(button, 'popovertarget', popup.id);
  set(button, 'aria-haspopup', 'dialog');
  set(button, 'aria-controls', popup.id);
  set(button, 'aria-expanded', 'false');
  typed.watch((_, off) => {
    button.disabled = off;
  });

  let calendar: DatePickerHandle | null = null;
  let anchor: AnchorHandle | null = null;
  const hide = () => {
    try {
      popup.hidePopover();
    } catch {
      // it was closed
    }
  };
  const open = () => {
    if (button.disabled) return;
    try {
      (popup.showPopover as (options?: { source?: HTMLElement }) => void).call(popup, { source: button });
    } catch {
      // it was open
    }
  };
  const drawCalendar = () => {
    calendar = enhanceDatePicker(popup, {
      locale,
      mode: given.mode,
      variant: 'docked',
      min: limits.min,
      max: limits.max,
      firstDay: given.firstDay,
      isDateDisabled: options.isDateDisabled,
      confirm: given.confirm,
      onChange: ({ iso }) => {
        hide();
        typed.choose(datesOf(iso));
      },
      prefix,
    });
    typed.undo(calendar);
  };

  const onBeforeToggle = (e: Event) => {
    const opens = (e as ToggleEvent).newState === 'open';
    button.setAttribute('aria-expanded', String(opens));
    if (!opens) return;
    // Its place from the last time
    popup.removeAttribute('style');
    if (!calendar) drawCalendar();
    calendar!.setValue(isoOf(typed.value));
    calendar!.refresh();
  };
  const tell = (open: boolean) => emitState<OpenDetail>(container, 'openchange', { open }, options.onOpenChange);
  const onOpen = () => {
    anchor?.();
    // On a phone it is a dialog in the middle of the screen
    anchor =
      window.innerWidth < 600
        ? null
        : positionAnchored(typed.field ?? typed.box, popup, { offset: 8, repositionStrategy: 'resize', prefix });
    popup.querySelector<HTMLElement>('[role="gridcell"][tabindex="0"]')?.focus({ preventScroll: true });
    tell(true);
  };
  const onClosed = () => {
    anchor?.();
    anchor = null;
    tell(false);
  };
  const onFocusOut = (e: FocusEvent) => {
    const next = e.relatedTarget as Node | null;
    if (next && next !== button && !popup.contains(next)) hide();
  };
  const onPress = () => focusPressed(button);

  container.addEventListener('focusout', onFocusOut);
  button.addEventListener('click', onPress);
  popup.addEventListener('beforetoggle', onBeforeToggle);
  const unfollow = followPopover(popup, onOpen, onClosed);
  const unmute = muteInnerEvents(popup);

  return Object.assign(
    () => {
      hide();
      anchor?.();
      unmute();
      container.removeEventListener('focusout', onFocusOut);
      button.removeEventListener('click', onPress);
      popup.removeEventListener('beforetoggle', onBeforeToggle);
      unfollow();
      typed.dispose();
      release(container, 'date-field');
    },
    {
      getValue: () => isoOf(typed.value),
      setValue: (value: DateInput | readonly [DateInput, DateInput]) => typed.setValue(datesOf(value)),
      refresh: () => {
        calendar?.refresh();
        typed.refresh();
      },
      open,
      close: hide,
    },
  );
}
