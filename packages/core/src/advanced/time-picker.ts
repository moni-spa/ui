/** Clock to choose an hour and its minutes, also by typing. */
import { claim, release } from '../enhancers/claim.ts';
import { emitValue } from '../events.ts';
import { bindFormValue, muteInnerEvents, type ValueHandle } from '../forms/value.ts';
import { svgIcon } from '../icons/svg.ts';
import { readOptions } from '../options.ts';
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix } from '../prefix.ts';
import { clamp } from './math.ts';
import { bindEvents, confirmWith, ICON_CLOCK, ICON_KB, iconBtn, inertHandle } from './picker-parts.ts';

/** Shortest-arc angular delta in [-180, +180] degrees so the hand never whips backward. */
export function shortestArcAngle(currentAngle: number, targetDeg: number): number {
  const delta = (((targetDeg - (currentAngle % 360)) % 360) + 540) % 360 - 180;
  return currentAngle + delta;
}

export interface TimePickerOptions extends EnhanceOptions {
  /** The chosen time, always in 24 hours: `18:45`. By default, the one it is now. */
  value?: string;
  /** Name in the form, which receives the time as `18:45`. */
  name?: string;
  /** Minutes between two choices. By default, 1. */
  minuteStep?: number;
  /** Clock of 24 hours, without AM and PM. */
  is24h?: boolean;
  /** Starts with the clock (by default), or with two boxes to type in. */
  mode?: 'dial' | 'input';
  /** Time above the clock or beside it. `auto` depends on the room there is. */
  orientation?: 'vertical' | 'horizontal' | 'auto';
  /**
   * With buttons to cancel and to accept: until then, the time does not count. They close the dialog or the popover
   * that it is in.
   */
  confirm?: boolean;
  /** The hand of the clock moves. */
  onInput?: (detail: TimePickerDetail) => void;
  /** The time has been chosen. */
  onChange?: (detail: TimePickerDetail) => void;
}

export interface TimePickerDetail {
  hour: number;
  minute: number;
  /** As it reads on screen, e.g. `06:45 PM`. */
  formatted: string;
  /** `HH:MM` in 24 hours, e.g. `18:45`. */
  value: string;
}

/** Reads and sets the time as `HH:MM` in 24 hours. */
export type TimePickerHandle = ValueHandle<string>;

/** `18:45` → `[18, 45]`, or `null` if the text is not a time. */
export function parseIsoTime(text: string | null | undefined): [hour: number, minute: number] | null {
  const m = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(text?.trim() ?? '');
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  return hour < 24 && minute < 60 ? [hour, minute] : null;
}

/**
 * Builds the dial and input modes inside `container`. In a `<dialog>`, `confirm` adds the buttons that close it, in
 * the row of the dial/keyboard switch. An element with the `time-picker-actions` class placed in the container is
 * kept: that row is the place for other buttons.
 *
 * Keys, on the clock: the arrows, Home and End, Page Up and Page Down for larger steps, and Enter or Space to go
 * from the hour to the minutes and, with `confirm`, to accept them. On AM and PM, the arrows go from one to the other.
 */
export function enhanceTimePicker(container: HTMLElement, options: TimePickerOptions = {}): TimePickerHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(container, 'time-picker')) return inertHandle('');
  const labels = getLabels();
  const { name, is24h, ...given } = readOptions(
    container,
    options,
    { value: String, name: String, minuteStep: 1, is24h: false, mode: 'dial', orientation: String, confirm: false },
    prefix,
  );
  const minuteStep = clamp(Math.round(given.minuteStep), 1, 30);
  const lastMinute = Math.floor(59 / minuteStep) * minuteStep;
  const roundMinute = (m: number) => clamp(Math.round(m / minuteStep) * minuteStep, 0, lastMinute);
  const now = new Date();
  const start = parseIsoTime(given.value) ?? [now.getHours(), now.getMinutes()];
  let hour24 = start[0];
  let minute = roundMinute(start[1]);
  let mode: 'hour' | 'minute' = 'hour';
  let uiMode = given.mode;
  let angleDeg = 0;

  if (given.orientation) container.setAttribute(dataAttr('orientation', prefix), given.orientation);

  const OUTER = 101;
  const INNER = 69;

  const mkDiv = (c: string) => {
    const d = document.createElement('div');
    d.className = cls(c, prefix);
    return d;
  };
  const mkButton = (c = '', text?: string) => {
    const b = document.createElement('button');
    b.type = 'button';
    if (c) b.className = cls(c, prefix);
    if (text) b.textContent = text;
    return b;
  };
  const header = mkDiv('time-picker-header');
  header.setAttribute('role', 'group');
  header.setAttribute('aria-label', labels.hourAndMinute);
  const hourBtn = mkButton('time-picker-box');
  const sep = document.createElement('span');
  sep.className = cls('time-picker-sep', prefix);
  sep.textContent = ':';
  sep.setAttribute('aria-hidden', 'true');
  const minBtn = mkButton('time-picker-box');
  header.append(hourBtn, sep, minBtn);

  let periodEl: HTMLElement | null = null;
  let amBtn: HTMLButtonElement | null = null;
  let pmBtn: HTMLButtonElement | null = null;
  if (!is24h) {
    periodEl = mkDiv('time-picker-period');
    periodEl.setAttribute('role', 'radiogroup');
    periodEl.setAttribute('aria-label', labels.amPm);
    amBtn = mkButton('', labels.am);
    pmBtn = mkButton('', labels.pm);
    for (const b of [amBtn, pmBtn]) b.setAttribute('role', 'radio');
    periodEl.append(amBtn, pmBtn);
    header.appendChild(periodEl);
  }

  const face = mkDiv('dial-face');
  face.setAttribute('role', 'slider');
  face.tabIndex = 0;
  const baseNums = mkDiv('dial-numbers');
  const overlayNums = mkDiv('dial-numbers');
  overlayNums.setAttribute(dataAttr('selected', prefix), '');
  overlayNums.setAttribute('aria-hidden', 'true');
  baseNums.setAttribute('aria-hidden', 'true');
  face.append(mkDiv('dial-pivot'), mkDiv('dial-hand'), mkDiv('dial-selector'), baseNums, overlayNums);

  const pad2 = (n: number) => (n < 10 ? `0${n}` : String(n));

  const renderNumbers = () => {
    const nodes: HTMLElement[] = [];
    const push = (label: string, deg: number, radius: number) => {
      const span = document.createElement('span');
      span.className = cls('dial-num', prefix);
      const rad = (deg * Math.PI) / 180;
      span.style.setProperty('--_x', `${(Math.sin(rad) * radius).toFixed(2)}px`);
      span.style.setProperty('--_y', `${(-Math.cos(rad) * radius).toFixed(2)}px`);
      span.textContent = label;
      nodes.push(span);
    };
    for (let i = 0; i < 12; i++) {
      if (mode === 'hour') {
        push(i ? String(i) : is24h ? '00' : '12', i * 30, OUTER);
        if (is24h) push(String(i + 12), i * 30, INNER);
      } else {
        push(pad2(i * 5), i * 30, OUTER);
      }
    }
    baseNums.replaceChildren(...nodes);
    overlayNums.replaceChildren(...nodes.map((n) => n.cloneNode(true)));
  };

  const hourName = labels.hour('').trim();
  const minuteName = labels.minute('').trim();

  const dispH = () => (is24h ? hour24 : hour24 % 12 || 12);

  const syncHand = () => {
    const isH = mode === 'hour';
    const targetDeg = isH ? (hour24 % 12) * 30 : minute * 6;
    const radius = isH && is24h && hour24 >= 12 ? INNER : OUTER;

    angleDeg = shortestArcAngle(angleDeg, targetDeg);
    face.style.setProperty('--_tp-angle', `${angleDeg}deg`);
    face.style.setProperty('--_tp-radius', `${radius}px`);

    const value = isH ? dispH() : minute;
    hourBtn.textContent = pad2(dispH());
    minBtn.textContent = pad2(minute);
    // With the figures that are seen, for those who say aloud what they want to press
    hourBtn.setAttribute('aria-label', labels.hour(hourBtn.textContent));
    minBtn.setAttribute('aria-label', labels.minute(minBtn.textContent));
    hourBtn.setAttribute('aria-pressed', String(isH));
    minBtn.setAttribute('aria-pressed', String(!isH));
    for (const [button, on] of [[amBtn, hour24 < 12], [pmBtn, hour24 >= 12]] as const) {
      button?.setAttribute('aria-checked', String(on));
      if (button) button.tabIndex = on ? 0 : -1;
    }
    face.setAttribute('aria-label', isH ? hourName : minuteName);
    face.setAttribute('aria-valuemin', isH && !is24h ? '1' : '0');
    face.setAttribute('aria-valuemax', isH ? (is24h ? '23' : '12') : '59');
    face.setAttribute('aria-valuenow', String(value));
    face.setAttribute('aria-valuetext', isH && is24h ? String(value) : labels.position(value, isH ? 12 : 60));
  };

  const isoTime = () => `${pad2(hour24)}:${pad2(minute)}`;
  const firstTime = isoTime();
  /** Times of the last `input` and the last `change`. */
  let sent = firstTime;
  let settled = firstTime;
  /** With `confirm`, only what has been accepted counts. */
  const getValue = () => (given.confirm ? settled : isoTime());
  const detailOf = (value: string): TimePickerDetail => {
    const formatted = `${pad2(dispH())}:${pad2(minute)}${is24h ? '' : hour24 < 12 ? ' AM' : ' PM'}`;
    return { hour: hour24, minute, formatted, value };
  };
  const settle = () => {
    const value = isoTime();
    if (value === settled) return;
    settled = value;
    form.sync();
    emitValue(container, 'change', detailOf(value), options.onChange);
  };
  /** `input` follows the hand while it moves; `change` waits until it is released or, with `confirm`, accepted. */
  const emit = (moving = false) => {
    syncHand();
    const value = isoTime();
    if (value !== sent) {
      sent = value;
      form.sync();
      emitValue(container, 'input', detailOf(value), options.onInput);
    }
    if (!moving && !confirm) settle();
  };

  let dragging = false;
  const pickFromPoint = (clientX: number, clientY: number) => {
    const rect = face.getBoundingClientRect();
    const scale = 256 / Math.max(1, rect.width);
    const dx = (clientX - (rect.left + rect.width / 2)) * scale;
    const dy = (clientY - (rect.top + rect.height / 2)) * scale;
    const deg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    if (mode === 'hour') {
      const step12 = Math.round(deg / 30) % 12;
      if (is24h) {
        hour24 = Math.hypot(dx, dy) < (OUTER + INNER) / 2 ? step12 + 12 : step12;
      } else {
        const isPm = hour24 >= 12;
        hour24 = step12 + (isPm ? 12 : 0);
      }
    } else {
      minute = (Math.round(deg / (6 * minuteStep)) * minuteStep) % 60;
    }
    emit(true);
  };

  const dragAttr = dataAttr('dragging', prefix);
  let advanceTimer: ReturnType<typeof setTimeout> | undefined;
  const onPointerDown = (e: PointerEvent) => {
    if ((e.isTrusted && !e.isPrimary) || (e.pointerType !== 'touch' && e.button)) return;
    clearTimeout(advanceTimer);
    dragging = true;
    face.setAttribute(dragAttr, '');
    try { face.setPointerCapture?.(e.pointerId); } catch {}
    pickFromPoint(e.clientX, e.clientY);
  };
  const onPointerMove = (e: PointerEvent) => {
    if (dragging) pickFromPoint(e.clientX, e.clientY);
  };
  const stopDrag = () => {
    if (!dragging) return;
    dragging = false;
    face.removeAttribute(dragAttr);
    emit();
  };
  const setMode = (m: 'hour' | 'minute') => {
    mode = m;
    renderNumbers();
    syncHand();
  };

  const onPointerUp = () => {
    if (!dragging) return;
    stopDrag();
    if (mode === 'hour') advanceTimer = setTimeout(() => setMode('minute'), 220);
  };

  const onFaceKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const isH = mode === 'hour';
    if ((e.key === 'Enter' || e.key === ' ') && (isH || confirm)) {
      e.preventDefault();
      if (isH) setMode('minute');
      else confirm!.accept();
      return;
    }
    const unit = isH ? 1 : minuteStep;
    const leap = isH ? 3 : Math.max(1, Math.round(5 / unit));
    const steps: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: leap, PageDown: -leap };
    // As with the hand, going round the clock does not change between AM and PM
    const turn = isH ? (is24h ? 24 : 12) : lastMinute / unit + 1;
    const at = isH ? hour24 % turn : minute / unit;
    const first = isH && !is24h ? 1 : 0;
    const ends: Record<string, number> = { Home: first, End: (first + turn - 1) % turn };
    const to = e.key in steps ? (at + steps[e.key]! + turn) % turn : ends[e.key];
    if (to === undefined) return;
    e.preventDefault();
    if (isH) hour24 += to - at;
    else minute = to * unit;
    emit();
  };
  const onPeriodKeyDown = (e: KeyboardEvent) => {
    if (!e.key.startsWith('Arrow') || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    const other = hour24 < 12 ? pmBtn : amBtn;
    other?.click();
    other?.focus();
  };

  // Dial <-> keyboard switch, in the same row as the dialog actions
  const toggleAttr = dataAttr('mode-toggle', prefix);
  const modeToggle = iconBtn(prefix, 's', labels.toggleDialInputMode);
  modeToggle.setAttribute(toggleAttr, '');
  const actionsCls = cls('time-picker-actions', prefix);
  const actions = [...container.children].find((el) => el.classList.contains(actionsCls)) ?? mkDiv('time-picker-actions');
  actions.querySelector(`[${toggleAttr}]`)?.remove();
  actions.prepend(modeToggle);

  const inputRow = mkDiv('time-picker-input-row');
  const mkInput = (min: string, max: string, labelText: string, step?: string) => {
    const inp = document.createElement('input');
    inp.type = 'number';
    inp.inputMode = 'numeric';
    inp.min = min;
    inp.max = max;
    if (step) inp.step = step;
    inp.className = cls('time-picker-box', prefix);
    inp.setAttribute('aria-label', labelText);
    return inp;
  };
  const hourInput = mkInput(is24h ? '0' : '1', is24h ? '23' : '12', hourName);
  const minInput = mkInput('0', '59', minuteName, String(minuteStep));
  inputRow.append(hourInput, sep.cloneNode(true), minInput);

  const syncInputs = () => {
    hourInput.value = pad2(dispH());
    minInput.value = pad2(minute);
  };

  const syncUiMode = () => {
    container.setAttribute(dataAttr('mode', prefix), uiMode);
    const isInput = uiMode === 'input';
    face.hidden = header.hidden = isInput;
    inputRow.hidden = !isInput;
    if (periodEl) (isInput ? inputRow : header).appendChild(periodEl);
    modeToggle.replaceChildren(svgIcon(isInput ? ICON_CLOCK : ICON_KB));
    syncInputs();
  };
  const focusInput = (inp: HTMLInputElement) => {
    inp.focus();
    inp.select();
  };
  /** What is written in the boxes. One that has no number stays as it was. */
  const takeInputs = () => {
    const h = parseInt(hourInput.value, 10);
    const m = parseInt(minInput.value, 10);
    if (!Number.isNaN(h)) hour24 = is24h ? clamp(h, 0, 23) : (clamp(h, 1, 12) % 12) + (hour24 >= 12 ? 12 : 0);
    if (!Number.isNaN(m)) minute = roundMinute(m);
    emit();
    syncInputs();
  };

  container.replaceChildren(header, face, inputRow, actions);
  syncUiMode();
  // However it closes, the next time it starts with the hour
  const undo = () => {
    setValue(settled);
    setMode('hour');
  };
  const confirm = given.confirm ? confirmWith(container, actions, prefix, settle, undo) : null;

  const unbind = bindEvents([
    [modeToggle, 'click', () => {
      uiMode = uiMode === 'dial' ? 'input' : 'dial';
      syncUiMode();
      if (uiMode === 'input') focusInput(mode === 'hour' ? hourInput : minInput);
    }],
    [hourInput, 'focus', () => setMode('hour')],
    [minInput, 'focus', () => setMode('minute')],
    // A complete hour jumps to the minutes: two digits, or one that can't start another valid hour
    [hourInput, 'input', () => {
      const raw = Number(hourInput.value);
      if (hourInput.value.length > 1 || (!is24h && raw > 1)) focusInput(minInput);
    }],
    [hourInput, 'change', takeInputs],
    [minInput, 'change', takeInputs],
    [inputRow, 'keydown', (e) => {
      if ((e as KeyboardEvent).key !== 'Enter' || !confirm || !(e.target instanceof HTMLInputElement)) return;
      e.preventDefault();
      takeInputs();
      confirm.accept();
    }],
    [hourBtn, 'click', () => setMode('hour')],
    [minBtn, 'click', () => setMode('minute')],
    [amBtn, 'click', () => { if (hour24 >= 12) { hour24 -= 12; emit(); } }],
    [pmBtn, 'click', () => { if (hour24 < 12) { hour24 += 12; emit(); } }],
    [face, 'pointerdown', onPointerDown as EventListener],
    [face, 'pointermove', onPointerMove as EventListener],
    [face, 'pointerup', onPointerUp],
    [face, 'pointercancel', stopDrag],
    [face, 'lostpointercapture', (e) => { if (e.target === face) stopDrag(); }],
    [face, 'keydown', onFaceKeyDown as EventListener],
    [periodEl, 'keydown', onPeriodKeyDown as EventListener],
  ]);
  const unmute = [hourInput, minInput].map(muteInnerEvents);

  renderNumbers();
  syncHand();

  const setValue = (text: string) => {
    const time = parseIsoTime(text);
    if (!time) return;
    hour24 = time[0];
    minute = roundMinute(time[1]);
    sent = settled = isoTime();
    syncHand();
    syncInputs();
    form.sync();
  };
  const form = bindFormValue(container, () => [[name, getValue()]], () => setValue(firstTime));

  return Object.assign(
    () => {
      clearTimeout(advanceTimer);
      dragging = false;
      face.removeAttribute(dragAttr);
      unbind();
      confirm?.dispose();
      for (const off of unmute) off();
      form.dispose();
      release(container, 'time-picker');
    },
    { getValue, setValue },
  );
}
