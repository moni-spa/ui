/** Calendar to choose a day or a range of days. */
import { announce, isRtl, prefersReducedMotion } from '../a11y/index.ts';
import { createTypeahead } from '../a11y/typeahead.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitValue } from '../events.ts';
import { bindFormValue, type ValueHandle } from '../forms/value.ts';
import { ICON_CHECK, ICON_DROP, ICON_NEXT, ICON_PREV, svgIcon } from '../icons/svg.ts';
import { localeOf } from '../locale.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix } from '../prefix.ts';
import { addMonths, civilDate, type DateInput, dayOf, firstWeekday, sameDay, toIsoDate } from './dates.ts';
import { clamp } from './math.ts';
import { confirmWith, hostOf, iconBtn, inertHandle } from './picker-parts.ts';

export interface DatePickerOptions extends EnhanceOptions {
  /** By default, the language of the nearest `lang` or the browser's. */
  locale?: string;
  /** One day, or a range of days. By default, `single`. */
  mode?: 'single' | 'range';
  /** For a dialog (by default), or to hang from a field, with menus for the month and the year. */
  variant?: 'modal' | 'docked';
  /** The chosen day. */
  value?: DateInput;
  /** First day of a range. */
  valueStart?: DateInput;
  /** Last day of a range. */
  valueEnd?: DateInput;
  /** First day that can be chosen. */
  min?: DateInput;
  /** Last day that can be chosen. */
  max?: DateInput;
  /** Returns `true` for the days that cannot be chosen. */
  isDateDisabled?: (date: Date) => boolean;
  /** First day of the week, from 0 (Sunday) to 6. By default, the one of the language. */
  firstDay?: number;
  /** Name in the form. A range sends it twice, once per date, unless each date has its own name. */
  name?: string;
  nameStart?: string;
  nameEnd?: string;
  /**
   * With buttons to cancel and to accept: until then, what is picked does not count. They close the dialog or the
   * popover that it is in.
   */
  confirm?: boolean;
  /** A day has been picked, also the first one of a range. */
  onInput?: (detail: DatePickerDetail) => void;
  /** The day or the whole range has been chosen. */
  onChange?: (detail: DatePickerDetail) => void;
}

export interface DatePickerDetail {
  value: Date | null;
  start: Date | null;
  end: Date | null;
  /** Same text as `getValue()`. */
  iso: string;
}

/**
 * Reads and sets the selection as text: `2026-03-15`, `2026-03-15/2026-03-20` in a range, or an empty
 * string while there is no date, or only one of the two.
 */
export type DatePickerHandle = ValueHandle<string, DateInput | readonly [start: DateInput, end: DateInput]> & {
  /** Asks `isDateDisabled` again about the days in view, when its answer has changed. */
  refresh: () => void;
};

/**
 * Optional author markup is kept in place: `.mn-date-picker-headline` (its `<output>` shows the
 * selected date) above the calendar and `.mn-date-picker-actions` below it. In a `<dialog>`, `confirm` puts there
 * the buttons that close it.
 *
 * Keys, on the days: the arrows; Home and End for the ends of the month; Page Up and Page Down for the month, and
 * for the year with Shift; Shift + M and Shift + Y for the lists. The days that are off can be read, not chosen.
 */
export function enhanceDatePicker(container: HTMLElement, options: DatePickerOptions = {}): DatePickerHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(container, 'date-picker')) return Object.assign(inertHandle(''), { refresh: () => {} });
  const c = (n: string) => cls(n, prefix);
  const attr = (n: string) => dataAttr(n, prefix);
  const make = (name: string, role = '', tag = 'div') => {
    const el = document.createElement(tag);
    el.className = c(name);
    if (role) el.setAttribute('role', role);
    return el;
  };
  const makeItem = (name: string, role: string, text: string) => {
    const btn = make(name, role, 'button') as HTMLButtonElement;
    btn.type = 'button';
    btn.classList.add(c('interactive'));
    btn.textContent = text;
    return btn;
  };

  const given = readOptions(
    container,
    options,
    {
      locale: String,
      mode: 'single',
      variant: 'modal',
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
  const locale = localeOf(container, given.locale);
  const range = given.mode === 'range';
  const docked = given.variant === 'docked';
  container.setAttribute(attr('mode'), given.mode);
  container.setAttribute(attr('variant'), given.variant);
  const firstDow = given.firstDay === undefined ? firstWeekday(locale) : given.firstDay % 7;

  const today = dayOf(new Date())!;
  const minDate = dayOf(given.min);
  const maxDate = dayOf(given.max);
  const isDisabledDay = (d: Date): boolean =>
    Boolean((minDate && d < minDate) || (maxDate && d > maxDate) || options.isDateDisabled?.(d));
  const withinLimits = (d: Date) => (minDate && d < minDate ? minDate : maxDate && d > maxDate ? maxDate : d);
  /** Off, but it can still have the focus, so that it is read and the keys go on from there. */
  const setOff = (el: HTMLElement, off: boolean) => {
    if (off) el.setAttribute('aria-disabled', 'true');
    else el.removeAttribute('aria-disabled');
  };
  const isOff = (el: HTMLElement) => el.getAttribute('aria-disabled') === 'true';

  let selected = range ? null : dayOf(given.value);
  let rangeStart = range ? dayOf(given.valueStart) : null;
  let rangeEnd = range ? dayOf(given.valueEnd) : null;
  const first = [selected, rangeStart, rangeEnd] as const;
  let focused = withinLimits((range ? rangeStart : selected) ?? today);
  let view: 'days' | 'months' | 'years' = 'days';

  // Its weeks are the ones of this calendar, also where people count the years or the months in another way
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { calendar: 'gregory', ...o }).format;
  const figures = new Intl.NumberFormat(locale, { useGrouping: false }).format;
  const monthYear = fmt({ month: 'long', year: 'numeric' });
  const monthShort = fmt({ month: 'short' });
  const monthLong = fmt({ month: 'long' });
  const fullDay = fmt({ weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const headlineDay = fmt({ weekday: range ? undefined : 'short', month: 'short', day: 'numeric' });

  // Author slots
  const slot = (name: string) => Array.from(container.children).find((el) => el.classList.contains(c(name)));
  const headline = slot('date-picker-headline');
  const actions = slot('date-picker-actions') ?? (given.confirm ? make('date-picker-actions') : undefined);
  const output = headline?.querySelector('output');

  // Header: persistent buttons, so ripples and focus survive every update
  const navs: Array<{ btn: HTMLButtonElement; months: number }> = [];
  const navBtn = (months: number, label: string) => {
    const b = iconBtn(prefix, 's', label);
    b.setAttribute(attr('nav'), months < 0 ? 'prev' : 'next');
    b.setAttribute('aria-keyshortcuts', `${Math.abs(months) > 1 ? 'Shift+' : ''}${months < 0 ? 'PageUp' : 'PageDown'}`);
    b.appendChild(svgIcon(months < 0 ? ICON_PREV : ICON_NEXT, true));
    b.addEventListener('click', () => {
      if (isOff(b)) return;
      goTo(withinLimits(addMonths(focused, months)));
      announce(monthYear(focused));
    });
    navs.push({ btn: b, months });
    return b;
  };
  const periodBtn = (target: 'months' | 'years') => {
    const b = iconBtn(prefix, 's', undefined, 'text');
    b.append(document.createElement('span'), svgIcon(ICON_DROP));
    b.setAttribute('aria-keyshortcuts', target === 'months' ? 'Shift+M' : 'Shift+Y');
    b.addEventListener('click', () => (view === target ? showDays() : showList(target, b)));
    return b;
  };
  const row = (...nodes: HTMLElement[]) => {
    const r = make('row');
    r.append(...nodes);
    return r;
  };
  const monthBtn = periodBtn('months');
  const yearBtn = periodBtn('years');
  const monthNav = [
    navBtn(-1, getLabels().prevMonth),
    navBtn(1, getLabels().nextMonth),
  ] as const;
  const header = make('date-picker-header');
  if (docked) {
    header.append(
      row(monthNav[0], monthBtn, monthNav[1]),
      row(navBtn(-12, getLabels().prevYear), yearBtn, navBtn(12, getLabels().nextYear)),
    );
  } else {
    header.append(yearBtn, row(...monthNav));
  }

  // Each day says its weekday in its own name, so these letters are only for the eye
  const weekRow = make('date-picker-weekdays');
  weekRow.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 7; i++) {
    // 2026-01-04 is a Sunday
    const d = civilDate(2026, 0, 4 + ((firstDow + i) % 7));
    const day = document.createElement('span');
    day.textContent = fmt({ weekday: 'narrow' })(d);
    weekRow.appendChild(day);
  }

  let grid: HTMLElement;
  let days: Array<{ btn: HTMLButtonElement; date: Date }> = [];
  let ghost: HTMLElement | null = null;
  let body: HTMLElement[] = [];
  const setBody = (...nodes: HTMLElement[]) => {
    ghost?.remove();
    for (const n of body) n.remove();
    header.after(...nodes);
    body = nodes;
  };

  const syncDisabled = () => {
    for (const { btn, date } of days) setOff(btn, isDisabledDay(date));
  };

  const buildGrid = () => {
    const year = focused.getFullYear();
    const month = focused.getMonth();
    const lead = (civilDate(year, month, 1).getDay() - firstDow + 7) % 7;
    grid = make('date-picker-grid', 'grid');
    grid.setAttribute('aria-label', monthYear(focused));
    if (range) grid.setAttribute('aria-multiselectable', 'true');
    days = Array.from({ length: 42 }, (_, i) => {
      const date = civilDate(year, month, 1 - lead + i);
      const btn = makeItem('date-picker-cell', 'gridcell', figures(date.getDate()));
      btn.setAttribute('aria-label', fullDay(date));
      btn.toggleAttribute(attr('outside'), date.getMonth() !== month);
      if (sameDay(date, today)) btn.setAttribute('aria-current', 'date');
      btn.addEventListener('click', () => selectDate(date));
      return { btn, date };
    });
    syncDisabled();
    for (let i = 0; i < days.length; i += 7) {
      const week = make('date-picker-week', 'row');
      const cells = days.slice(i, i + 7);
      // The modal calendar hides the days of other months, and here all of them are
      if (!docked && cells.every((d) => d.date.getMonth() !== month)) week.setAttribute('aria-hidden', 'true');
      week.append(...cells.map((d) => d.btn));
      grid.append(week);
    }
    grid.addEventListener('keydown', onGridKeyDown);
  };

  /** Slides the outgoing month away while the new one enters, like the official month pager. */
  const slide = (old: HTMLElement, dir: number) => {
    ghost?.remove();
    const dx = (isRtl(container) ? -dir : dir) * grid.offsetWidth;
    if (!dx || prefersReducedMotion() || typeof grid.animate !== 'function') return;
    ghost = old;
    old.inert = true;
    old.style.cssText = `position:absolute;inset-inline:0;inset-block-start:${grid.offsetTop}px`;
    grid.after(old);
    const timing = { duration: 300, easing: 'cubic-bezier(.2, 0, 0, 1)' };
    grid.animate({ translate: [`${dx}px`, '0px'] }, timing);
    old.animate({ translate: ['0px', `${-dx}px`] }, timing).onfinish = () => old.remove();
  };

  const focusDay = () => days.find((d) => d.btn.tabIndex === 0)?.btn.focus();
  /** What it opens in starts on the chosen day, and not on the first button. */
  const opens = hostOf(container) !== null;

  const sync = () => {
    const band = range && rangeStart && rangeEnd && !sameDay(rangeStart, rangeEnd);
    for (const { btn, date } of days) {
      const isStart = range && sameDay(date, rangeStart);
      const isEnd = range && sameDay(date, rangeEnd);
      btn.tabIndex = sameDay(date, focused) ? 0 : -1;
      btn.autofocus = opens && !btn.tabIndex;
      btn.setAttribute('aria-selected', String(range ? isStart || isEnd : sameDay(date, selected)));
      const place = !band ? '' : isStart ? 'start' : isEnd ? 'end' : date > rangeStart! && date < rangeEnd! ? 'in' : '';
      if (place) btn.setAttribute(attr('range'), place);
      else btn.removeAttribute(attr('range'));
    }
    const from = civilDate(focused.getFullYear(), focused.getMonth(), 1);
    const to = civilDate(focused.getFullYear(), focused.getMonth() + 1, 0);
    for (const { btn, months } of navs) setOff(btn, Boolean(months < 0 ? minDate && from <= minDate : maxDate && to >= maxDate));
    monthBtn.firstChild!.textContent = monthShort(focused);
    yearBtn.firstChild!.textContent = docked ? figures(focused.getFullYear()) : monthYear(focused);
    for (const [b, v] of [[monthBtn, 'months'], [yearBtn, 'years']] as const) {
      b.setAttribute('aria-expanded', String(view === v));
      b.disabled = docked && view !== 'days' && view !== v;
    }
    if (output) {
      if (range) output.value = rangeStart ? `${headlineDay(rangeStart)} – ${rangeEnd ? headlineDay(rangeEnd) : '…'}` : output.defaultValue;
      else output.value = selected ? headlineDay(selected) : output.defaultValue;
    }
  };

  const goTo = (d: Date) => {
    const months = (d.getFullYear() - focused.getFullYear()) * 12 + d.getMonth() - focused.getMonth();
    focused = d;
    if (months) {
      const old = grid;
      buildGrid();
      old.replaceWith(grid);
      body = [weekRow, grid];
      slide(old, Math.sign(months));
    }
    sync();
  };

  function showDays(date = focused) {
    view = 'days';
    container.removeAttribute(attr('view'));
    focused = withinLimits(date);
    buildGrid();
    setBody(weekRow, grid);
    sync();
  }

  /** Year grid (modal) or month / year menu (docked) in place of the days. */
  function showList(target: 'months' | 'years', opener: HTMLButtonElement) {
    const year = focused.getFullYear();
    const month = focused.getMonth();
    const months = target === 'months';
    const first = months ? 0 : Math.min(year, minDate?.getFullYear() ?? 1900);
    const last = months ? 11 : Math.max(year, maxDate?.getFullYear() ?? 2100);
    const current = (months ? month : year) - first;
    const cols = docked ? 1 : 3;

    const list = make(docked ? 'date-picker-list' : 'date-picker-years', 'listbox');
    list.setAttribute('aria-label', months ? figures(year) : monthYear(focused));
    const items = Array.from({ length: last - first + 1 }, (_, i) => {
      const n = first + i;
      const btn = makeItem(docked ? 'date-picker-option' : 'date-picker-year', 'option', months ? monthLong(civilDate(year, n, 1)) : figures(n));
      btn.setAttribute('aria-selected', String(i === current));
      btn.tabIndex = i === current ? 0 : -1;
      if (docked && i === current) btn.prepend(svgIcon(ICON_CHECK));
      if (n === (months ? -1 : today.getFullYear())) btn.setAttribute('aria-current', 'date');
      if (months) setOff(btn, Boolean((minDate && civilDate(year, n + 1, 0) < minDate) || (maxDate && civilDate(year, n, 1) > maxDate)));
      btn.addEventListener('click', () => {
        if (isOff(btn)) return;
        showDays(addMonths(focused, (i - current) * (months ? 1 : 12)));
        focusDay();
      });
      return btn;
    });
    list.append(...items);
    const typeahead = createTypeahead();
    list.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        showDays();
        opener.focus();
        return;
      }
      const side = docked ? 0 : isRtl(container) ? -1 : 1;
      const steps: Record<string, number> = {
        ArrowRight: side,
        ArrowLeft: -side,
        ArrowDown: cols,
        ArrowUp: -cols,
        PageDown: cols * 5,
        PageUp: -cols * 5,
        Home: -items.length,
        End: items.length,
      };
      const cur = items.indexOf(document.activeElement as HTMLButtonElement);
      const next = e.key in steps ? clamp(cur + steps[e.key]!, 0, items.length - 1) : (typeahead.find(e, items, cur) ?? -1);
      if (cur < 0 || next < 0) return;
      e.preventDefault();
      items.forEach((b, i) => (b.tabIndex = i === next ? 0 : -1));
      items[next]!.focus();
    });

    view = target;
    container.setAttribute(attr('view'), target);
    setBody(list);
    sync();
    // Docked menus centre the current item; the year grid leaves one row above it
    const active = items[current]!;
    const above = docked
      ? (list.clientHeight - active.offsetHeight) / 2
      : (items[cols] ?? active).offsetTop - list.offsetTop;
    list.scrollTop = active.offsetTop - list.offsetTop - above;
    active.focus({ preventScroll: true });
  }

  function onGridKeyDown(e: KeyboardEvent) {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const letter = e.shiftKey ? e.key.toUpperCase() : '';
    const opener = letter === 'Y' ? yearBtn : letter === 'M' && docked ? monthBtn : null;
    if (opener) {
      e.preventDefault();
      opener.click();
      return;
    }
    const dir = isRtl(container) ? -1 : 1;
    const year = focused.getFullYear();
    const month = focused.getMonth();
    const dayDelta: Record<string, number> = { ArrowRight: dir, ArrowLeft: -dir, ArrowDown: 7, ArrowUp: -7 };
    let next: Date;
    if (e.key in dayDelta) next = civilDate(year, month, focused.getDate() + dayDelta[e.key]!);
    else if (e.key === 'PageDown') next = addMonths(focused, e.shiftKey ? 12 : 1);
    else if (e.key === 'PageUp') next = addMonths(focused, e.shiftKey ? -12 : -1);
    else if (e.key === 'Home') next = civilDate(year, month, 1);
    else if (e.key === 'End') next = civilDate(year, month + 1, 0);
    else return;
    e.preventDefault();
    goTo(withinLimits(next));
    focusDay();
  }

  function selectDate(d: Date) {
    if (isDisabledDay(d)) return;
    const before = isoOf();
    if (!range) {
      selected = d;
    } else if (!rangeStart || rangeEnd) {
      rangeStart = d;
      rangeEnd = null;
    } else if (d < rangeStart) {
      rangeEnd = rangeStart;
      rangeStart = d;
    } else {
      rangeEnd = d;
    }
    goTo(d);
    focusDay();
    form.sync();
    const iso = isoOf();
    emitValue(container, 'input', detailOf(iso), options.onInput);
    // Half a range is not a value yet
    if (!confirm) {
      if (iso) settle();
      return;
    }
    confirm.allow(iso !== '');
    // Pressing again the day that is already chosen accepts it too
    if (iso && iso === before) confirm.accept();
  }

  const detailOf = (iso: string): DatePickerDetail => ({ value: selected, start: rangeStart, end: rangeEnd, iso });

  function isoOf(): string {
    if (!range) return selected ? toIsoDate(selected) : '';
    return rangeStart && rangeEnd ? `${toIsoDate(rangeStart)}/${toIsoDate(rangeEnd)}` : '';
  }

  /** What counts: with `confirm`, the last thing that was accepted. */
  let accepted = isoOf();
  const getValue = () => (given.confirm ? accepted : isoOf());
  const settle = () => {
    accepted = isoOf();
    form.sync();
    emitValue(container, 'change', detailOf(accepted), options.onChange);
  };

  const setDates = ([one, start, end]: readonly [Date | null, Date | null, Date | null]) => {
    [selected, rangeStart, rangeEnd] = start && end && end < start ? [one, end, start] : [one, start, end];
    const target = range ? start : one;
    if (view === 'days') goTo(withinLimits(target ?? focused));
    else showDays(target ?? focused);
    accepted = isoOf();
    confirm?.allow(accepted !== '');
    form.sync();
  };
  const setValue = (value: DateInput | readonly [DateInput, DateInput]) => {
    const [start, end] = Array.isArray(value) ? value : typeof value === 'string' ? value.split('/') : [value, null];
    setDates(range ? [null, dayOf(start), dayOf(end)] : [dayOf(start), null, null]);
  };

  container.replaceChildren(...[headline, header, actions].filter((n) => n !== undefined));
  showDays();
  const confirm = given.confirm ? confirmWith(container, actions!, prefix, settle, () => setValue(accepted)) : null;
  confirm?.allow(accepted !== '');

  const { name, nameStart = name, nameEnd = name } = given;
  const form = bindFormValue(
    container,
    () => {
      const [start = '', end = ''] = getValue().split('/');
      return range ? [[nameStart, start], [nameEnd, end]] : [[name, start]];
    },
    () => setDates(first),
  );

  return Object.assign(
    () => {
      ghost?.remove();
      confirm?.dispose();
      form.dispose();
      release(container, 'date-picker');
    },
    { getValue, setValue, refresh: syncDisabled },
  );
}
