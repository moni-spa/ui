/** The controls of the Workbench: one option among several, something on or off, a number and a text. */
import type { KnobDef, KnobValues } from './types.ts';
import { optionLabel } from './words.ts';

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}

/**
 * One among several. Connected buttons when they fit side by side in a panel of 300px, and chips when they do not.
 * `key` goes to `data-choice`, and the `change` event of the library says what was chosen.
 */
export function choice(key: string, label: string, options: readonly (readonly [value: string, text: string])[], value: string): string {
  const room = options.reduce((sum, [, text]) => sum + Math.max(48, text.length * 7.6 + 18), 0);
  const attrs = `data-choice="${escapeHtml(key)}" role="radiogroup" aria-label="${escapeHtml(label)}" data-mn-selection-required`;
  const item = (own: string) =>
    options.map(([id, text]) => `<button type="button" ${own} role="radio" value="${escapeHtml(id)}" aria-checked="${id === value}">${escapeHtml(text)}</button>`).join('');
  return `<div class="wb-option"><span class="wb-option-name" aria-hidden="true">${escapeHtml(label)}</span>${
    room <= 272
      ? `<div class="mn-button-group wb-choice" data-mn-variant="connected" data-mn-resizing="flexible" data-mn-size="s" ${attrs}>${item('class="mn-button" data-mn-variant="tonal" data-mn-size="s"')}</div>`
      : `<div class="mn-chip-set wb-chips" ${attrs}>${item('class="mn-chip"')}</div>`
  }</div>`;
}

/** What a piece lets you change, with what it has now. */
export function knobsHtml(defs: readonly KnobDef[], values: KnobValues): string {
  const one = (knob: KnobDef): string => {
    const value = values[knob.key] ?? knob.defaultValue;
    const key = escapeHtml(knob.key);
    const text = optionLabel(knob.label);
    const label = escapeHtml(text);
    if (knob.type === 'select') return choice(knob.key, text, knob.options.map((option) => [option, option || '—'] as const), String(value));
    if (knob.type === 'boolean') {
      return `<mn-switch class="wb-option wb-switch" data-knob="${key}" aria-label="${label}"${value ? ' checked' : ''}><span>${label}</span></mn-switch>`;
    }
    if (knob.type === 'range') {
      return `<div class="wb-option wb-range"><span class="wb-option-name" aria-hidden="true">${label}</span><output class="wb-range-value">${escapeHtml(String(value))}</output><mn-slider data-knob="${key}" min="${knob.min}" max="${knob.max}" step="${knob.step ?? 1}" value="${escapeHtml(String(value))}" aria-label="${label}"></mn-slider></div>`;
    }
    return `<div class="wb-option"><div class="mn-field" data-mn-variant="filled" data-mn-density="-2"><div class="mn-field-box"><input id="wb-knob-${key}" type="text" class="mn-field-input" value="${escapeHtml(String(value))}" placeholder=" " data-knob="${key}" autocomplete="off" /><label class="mn-field-label" for="wb-knob-${key}">${label}</label></div></div></div>`;
  };
  // What is chosen or written first, and what is turned on and off together at the end
  const switches = defs.filter((knob) => knob.type === 'boolean');
  const rest = defs.filter((knob) => knob.type !== 'boolean');
  return rest.map(one).join('') + (switches.length ? `<div class="wb-switches">${switches.map(one).join('')}</div>` : '');
}

/** Tells `onChange` what moves inside `host`, from now on. The `change` of a group carries what was chosen. */
export function listenKnobs(host: HTMLElement, onChange: (key: string, value: string | number | boolean) => void): void {
  const read = (event: Event) => {
    const target = event.target as HTMLElement;
    if (target.dataset.choice) {
      const [value] = (event as CustomEvent<{ values?: string[] }>).detail?.values ?? [];
      if (value !== undefined) onChange(target.dataset.choice, value);
      return;
    }
    const control = target.closest<HTMLElement>('[data-knob]');
    if (!control) return;
    const key = control.dataset.knob!;
    if (control.localName === 'mn-switch') onChange(key, Boolean((control as HTMLElement & { checked: boolean }).checked));
    else if (control.localName === 'mn-slider') {
      const value = Number((control as HTMLElement & { value: string }).value);
      control.parentElement!.querySelector('output')!.textContent = String(value);
      onChange(key, value);
    } else if (control instanceof HTMLInputElement) onChange(key, control.value);
  };
  host.addEventListener('input', read);
  host.addEventListener('change', read);
}
