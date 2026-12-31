/** @moni-labs/ui/forms — Checks of a form, with their messages in the page, and what a field can do besides. */
import { claim, release } from '../enhancers/claim.ts';
import { createGestureRecognizer } from '../gestures/index.ts';
import { createIconElement } from '../icons/index.ts';
import { cls, dataAttr, type EnhanceOptions, getLabel, getPrefix, sel, tagName } from '../prefix.ts';
import { describe, syncCounter } from './validate.ts';
import { writeInto } from './value.ts';

export { enhanceForm, errorText, validateField, validateForm, type FieldValidationResult } from './validate.ts';

/** Writes in a control as if the user had typed it. */
function typeInto(control: HTMLInputElement | HTMLTextAreaElement, text: string): void {
  writeInto(control, text);
  control.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * What a `.mn-field` can do besides being written in: the counter of the line under it, the button that shows the
 * password and the one that empties it, a color next to its code, the files that are dropped on it, and the handle that
 * makes a `<textarea>` taller. Also the button that empties a `.mn-search-bar`.
 */
export function enhanceField(fieldEl: HTMLElement, { prefix = getPrefix() }: EnhanceOptions = {}): () => void {
  if (!claim(fieldEl, 'field')) return () => {};
  const cleanups: Array<() => void> = [];
  const on = (el: EventTarget, ev: string, fn: EventListener) => {
    el.addEventListener(ev, fn);
    cleanups.push(() => el.removeEventListener(ev, fn));
  };
  const input = fieldEl.querySelector<HTMLInputElement | HTMLTextAreaElement>('input:not([type="color"]):not([type="file"]), textarea');
  const toggleBtn = fieldEl.querySelector<HTMLButtonElement>(`[${dataAttr('password-toggle', prefix)}]`);
  // These do it on their own: they also have to forget what was chosen
  const owner = fieldEl.closest(['combobox', 'date-field', 'number-field'].map((name) => `${sel(name, prefix)}, ${tagName(name, prefix)}`).join());
  const clearBtn = owner ? null : fieldEl.querySelector<HTMLButtonElement>(`[${dataAttr('clear', prefix)}]`);
  const colorInput = fieldEl.querySelector<HTMLInputElement>('input[type="color"]');
  const fileInput = fieldEl.querySelector<HTMLInputElement>('input[type="file"]');

  const control = fieldEl.querySelector('input, textarea, select');
  const below = fieldEl.querySelector<HTMLElement>(sel('field-supporting', prefix));
  if (control && below && !control.hasAttribute('aria-describedby')) describe(control, below, prefix);
  const count = () => syncCounter(fieldEl, prefix);
  count();
  on(fieldEl, 'input', count);
  // The control gets its first value back after the event
  if (input?.form) on(input.form, 'reset', () => setTimeout(count));

  if (toggleBtn && input instanceof HTMLInputElement) {
    on(toggleBtn, 'click', () => {
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      toggleBtn.setAttribute('aria-pressed', String(!showing));
    });
  }

  if (clearBtn && input) {
    const syncClear = () => {
      clearBtn.hidden = input.value.length === 0;
    };
    syncClear();
    on(input, 'input', syncClear);
    if (input.form) on(input.form, 'reset', () => setTimeout(syncClear));
    on(clearBtn, 'click', () => {
      typeInto(input, '');
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.focus();
    });
  }

  if (colorInput && input instanceof HTMLInputElement) {
    on(colorInput, 'input', () => {
      typeInto(input, colorInput.value.toUpperCase());
    });
    on(input, 'input', () => {
      if (/^#[0-9a-f]{6}$/i.test(input.value.trim())) colorInput.value = input.value.trim();
    });
  }

  if (fileInput) {
    const dragAttr = dataAttr('dragging', prefix);
    on(fieldEl, 'dragover', (e) => {
      e.preventDefault();
      fieldEl.setAttribute(dragAttr, '');
    });
    on(fieldEl, 'dragleave', () => fieldEl.removeAttribute(dragAttr));
    on(fieldEl, 'drop', (e) => {
      e.preventDefault();
      fieldEl.removeAttribute(dragAttr);
      const files = (e as DragEvent).dataTransfer?.files;
      if (files?.length) {
        try {
          fileInput.files = files;
          fileInput.dispatchEvent(new Event('change', { bubbles: true }));
        } catch {}
      }
    });

    // Filled, it writes the name of the file under the label, with a button to add. The control of the browser is still
    // the one with the files, that the CSS hides. With a border, it keeps its own button
    if (
      fieldEl.classList.contains(cls('field-file', prefix)) &&
      fieldEl.getAttribute(dataAttr('variant', prefix)) === 'filled'
    ) {
      const box =
        fileInput.closest<HTMLElement>(sel('field-box', prefix)) ??
        fieldEl.querySelector<HTMLElement>(sel('field-box', prefix));
      if (box) {
        const enhancedAttr = dataAttr('file-enhanced', prefix);
        const emptyAttr = dataAttr('file-empty', prefix);
        const valueClass = cls('field-file-value', prefix);
        const addClass = cls('field-file-add', prefix);
        const created: HTMLElement[] = [];

        let valueEl = box.querySelector<HTMLElement>(`.${valueClass}`);
        if (!valueEl) {
          valueEl = document.createElement('span');
          valueEl.className = valueClass;
          const labelEl = box.querySelector<HTMLElement>(sel('field-label', prefix));
          if (labelEl) box.insertBefore(valueEl, labelEl);
          else box.appendChild(valueEl);
          created.push(valueEl);
        }
        const valueNode = valueEl;
        const emptyText = valueNode.textContent?.trim() || getLabel('noFileSelected', 'No file chosen');

        let addBtn = box.querySelector<HTMLButtonElement>(`.${addClass}`);
        if (!addBtn) {
          addBtn = document.createElement('button');
          addBtn.type = 'button';
          addBtn.className = addClass;
          const icon = createIconElement('add', { size: 24 });
          if (icon) addBtn.appendChild(icon);
          box.appendChild(addBtn);
          created.push(addBtn);
        }
        const addButton = addBtn;
        if (!addButton.hasAttribute('type')) addButton.type = 'button';
        if (!addButton.hasAttribute('aria-label') && !addButton.hasAttribute('aria-labelledby')) {
          addButton.setAttribute('aria-label', getLabel('addFile', 'Add file'));
        }

        const syncValue = () => {
          const files = Array.from(fileInput.files ?? []);
          if (files.length === 0) {
            valueNode.textContent = emptyText;
            valueNode.setAttribute(emptyAttr, '');
            valueNode.removeAttribute('title');
          } else {
            const names = files.map((f) => f.name).join(', ');
            valueNode.textContent = names;
            valueNode.removeAttribute(emptyAttr);
            valueNode.setAttribute('title', names);
          }
        };
        const syncDisabled = () => {
          addButton.disabled = fileInput.disabled;
        };

        on(fileInput, 'change', syncValue);
        on(fileInput, 'input', syncValue);
        on(addButton, 'click', () => {
          if (!fileInput.disabled) fileInput.click();
        });
        const form = fileInput.form;
        if (form) on(form, 'reset', () => setTimeout(syncValue));

        syncValue();
        syncDisabled();
        fieldEl.setAttribute(enhancedAttr, '');

        let disabledObserver: MutationObserver | null = null;
        if (typeof MutationObserver !== 'undefined') {
          disabledObserver = new MutationObserver(syncDisabled);
          disabledObserver.observe(fileInput, { attributes: true, attributeFilter: ['disabled'] });
        }
        cleanups.push(() => {
          disabledObserver?.disconnect();
          fieldEl.removeAttribute(enhancedAttr);
          for (const el of created) el.remove();
        });
      }
    }
  }

  if (input) {
    const autofillAttr = dataAttr('autofilled', prefix);
    on(input, 'animationstart', (e) => {
      if ((e as AnimationEvent).animationName?.endsWith('autofill-start')) fieldEl.setAttribute(autofillAttr, '');
    });
    on(input, 'input', () => {
      if (!input.value) fieldEl.removeAttribute(autofillAttr);
    });
  }

  // Custom vertical resize handle for enhanced textareas.
  // Native `resize: vertical` stays the no-JS fallback and CSS hides the native grip
  // as soon as the progressive handle button is mounted next to the textarea.
  fieldEl.querySelectorAll<HTMLTextAreaElement>('textarea').forEach((textarea) => {
    const box = textarea.closest<HTMLElement>(sel('field-box', prefix));
    if (!box) return;
    const handleClass = cls('field-resize-handle', prefix);
    if (box.querySelector(`:scope > .${handleClass}`)) return;
    // Respect an explicit opt-out (`resize: none` inline or via app CSS).
    if (getComputedStyle(textarea).resize === 'none') return;

    const resizingAttr = dataAttr('resizing', prefix);
    const handle = document.createElement('button');
    handle.type = 'button';
    handle.className = handleClass;
    handle.setAttribute('role', 'separator');
    handle.setAttribute('aria-orientation', 'horizontal');
    handle.setAttribute('aria-label', getLabel('resizeTextarea', 'Resize text area'));
    if (textarea.id) handle.setAttribute('aria-controls', textarea.id);
    box.appendChild(handle);

    const readPx = (raw: string | undefined): number => parseFloat(raw ?? '');
    const minHeight = (): number => {
      const cs = getComputedStyle(textarea);
      const n = readPx(cs.minBlockSize || cs.minHeight);
      return Number.isFinite(n) && n > 0 ? n : 84;
    };
    const maxHeight = (): number => {
      const cs = getComputedStyle(textarea);
      const cap = readPx(cs.maxBlockSize || cs.maxHeight);
      const viewportCap = Math.max(240, Math.round((window.innerHeight || 800) * 0.78));
      return Math.max(minHeight(), Number.isFinite(cap) && cap > 0 ? Math.min(cap, viewportCap) : viewportCap);
    };
    const currentHeight = (): number => {
      const parsed = readPx(getComputedStyle(textarea).height);
      if (Number.isFinite(parsed) && parsed > 0) return parsed;
      const rectH = textarea.getBoundingClientRect().height;
      return rectH > 0 ? rectH : minHeight();
    };
    const syncAria = (height: number, min = minHeight(), max = maxHeight()) => {
      handle.setAttribute('aria-valuemin', String(Math.round(min)));
      handle.setAttribute('aria-valuemax', String(Math.round(Math.max(max, height))));
      handle.setAttribute('aria-valuenow', String(Math.round(height)));
    };
    const applyHeight = (height: number, writeStyle = true, bounds?: { min: number; max: number }): number => {
      const min = bounds?.min ?? minHeight();
      const max = bounds?.max ?? maxHeight();
      const next = Math.round(Math.max(min, Math.min(max, height)));
      if (writeStyle) textarea.style.height = `${next}px`;
      syncAria(next, min, max);
      return next;
    };
    const resetHeight = () => {
      textarea.style.removeProperty('height');
      applyHeight(currentHeight(), false);
    };

    syncAria(currentHeight());

    let startHeight = 0;
    let dragBounds = { min: 84, max: 600 };
    const disposeDrag = createGestureRecognizer(handle, {
      axis: 'y',
      threshold: 1,
      shouldStart: () => !textarea.disabled,
      onStart: () => {
        startHeight = currentHeight();
        dragBounds = { min: minHeight(), max: Math.max(maxHeight(), startHeight) };
        handle.setAttribute(resizingAttr, '');
      },
      onMove: (d) => {
        applyHeight(startHeight + d.dy, true, dragBounds);
      },
      onEnd: () => {
        handle.removeAttribute(resizingAttr);
      },
      onCancel: () => {
        handle.removeAttribute(resizingAttr);
        applyHeight(startHeight, true, dragBounds);
      },
    });

    const onKeyDown = (e: KeyboardEvent) => {
      const step = e.shiftKey ? 48 : 24;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const base = currentHeight();
        const bounds = { min: minHeight(), max: Math.max(maxHeight(), base) };
        applyHeight(base + (e.key === 'ArrowDown' ? step : -step), true, bounds);
      } else if (e.key === 'Home') {
        e.preventDefault();
        resetHeight();
      }
    };
    const onDblClick = () => resetHeight();
    handle.addEventListener('keydown', onKeyDown);
    handle.addEventListener('dblclick', onDblClick);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        if (!textarea.style.height) syncAria(currentHeight());
      });
      ro.observe(textarea);
    }

    cleanups.push(() => {
      ro?.disconnect();
      disposeDrag();
      handle.removeEventListener('keydown', onKeyDown);
      handle.removeEventListener('dblclick', onDblClick);
      handle.remove();
    });
  });

  return () => {
    for (const fn of cleanups) fn();
    release(fieldEl, 'field');
  };
}
