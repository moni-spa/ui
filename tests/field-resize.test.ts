import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni, DEFAULT_LABELS, enhanceAll, enhanceField } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX, resetIdCounter } from '../packages/core/src/prefix.ts';

let win: Window;

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    Element: win.Element,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLInputElement: win.HTMLInputElement,
    HTMLSelectElement: win.HTMLSelectElement,
    HTMLTextAreaElement: win.HTMLTextAreaElement,
    HTMLDialogElement: win.HTMLDialogElement,
    HTMLFormElement: win.HTMLFormElement,
    HTMLSlotElement: win.HTMLSlotElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    MutationObserver: win.MutationObserver,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
    cancelAnimationFrame: (id: number) => clearTimeout(id),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, labels: { ...DEFAULT_LABELS } });
  resetIdCounter();
});

afterEach(async () => {
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX, labels: { ...DEFAULT_LABELS } });
});

function mountTextarea(attrs = ''): { field: HTMLElement; textarea: HTMLTextAreaElement; box: HTMLElement } {
  document.body.innerHTML = `
    <div class="mn-field">
      <div class="mn-field-box">
        <textarea id="desc" class="mn-field-input" maxlength="200" ${attrs}></textarea>
        <label class="mn-field-label" for="desc">Descripción</label>
      </div>
      <div class="mn-field-supporting"><span data-mn-counter>0 / 200</span></div>
    </div>
  `;
  const field = document.querySelector<HTMLElement>('.mn-field')!;
  const textarea = document.querySelector<HTMLTextAreaElement>('textarea')!;
  const box = document.querySelector<HTMLElement>('.mn-field-box')!;
  return { field, textarea, box };
}

describe('Progressive custom textarea resize handle', () => {
  test('enhanceField appends an accessible separator handle and keeps native fallback without JS', () => {
    const { field, textarea, box } = mountTextarea();
    expect(box.querySelector('.mn-field-resize-handle')).toBeNull();

    const dispose = enhanceField(field);
    const handle = box.querySelector<HTMLButtonElement>('.mn-field-resize-handle')!;
    expect(handle).not.toBeNull();
    expect(handle.tagName).toBe('BUTTON');
    expect(handle.type).toBe('button');
    expect(handle.getAttribute('role')).toBe('separator');
    expect(handle.getAttribute('aria-orientation')).toBe('horizontal');
    expect(handle.getAttribute('aria-label')).toBe('Resize text area');
    expect(handle.getAttribute('aria-controls')).toBe('desc');
    expect(handle.getAttribute('aria-valuemin')).toBe('84');
    expect(handle.getAttribute('aria-valuenow')).toBe('84');
    expect(Number(handle.getAttribute('aria-valuemax'))).toBeGreaterThan(84);
    // Re-enhancing the same field is idempotent (no duplicate handles)
    enhanceField(field);
    expect(box.querySelectorAll('.mn-field-resize-handle').length).toBe(1);

    dispose();
    expect(box.querySelector('.mn-field-resize-handle')).toBeNull();
    expect(textarea.style.height).toBe('');
  });

  test('custom labels and prefixes are honored', () => {
    configureMoni({ prefix: 'acme', labels: { resizeTextarea: 'Redimensionar área de texto' } });
    document.body.innerHTML = `
      <div class="acme-field">
        <div class="acme-field-box">
          <textarea class="acme-field-input"></textarea>
        </div>
      </div>
    `;
    const field = document.querySelector<HTMLElement>('.acme-field')!;
    const box = document.querySelector<HTMLElement>('.acme-field-box')!;
    const dispose = enhanceField(field, { prefix: 'acme' });
    const handle = box.querySelector<HTMLButtonElement>('.acme-field-resize-handle')!;
    expect(handle).not.toBeNull();
    expect(handle.getAttribute('aria-label')).toBe('Redimensionar área de texto');
    dispose();
  });

  test('keyboard arrows resize vertically, Shift uses a larger step, and Home resets auto-size', () => {
    const { field, textarea, box } = mountTextarea();
    const dispose = enhanceField(field);
    const handle = box.querySelector<HTMLButtonElement>('.mn-field-resize-handle')!;

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(textarea.style.height).toBe('108px');
    expect(handle.getAttribute('aria-valuenow')).toBe('108');

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', shiftKey: true, bubbles: true, cancelable: true }));
    expect(textarea.style.height).toBe('156px');
    expect(handle.getAttribute('aria-valuenow')).toBe('156');

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    expect(textarea.style.height).toBe('132px');

    // Clamped to the 84px minimum
    for (let i = 0; i < 6; i++) {
      handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    }
    expect(textarea.style.height).toBe('84px');

    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
    expect(textarea.style.height).toBe('108px');
    handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(textarea.style.height).toBe('');
    expect(handle.getAttribute('aria-valuenow')).toBe('84');

    dispose();
  });

  test('pointer drag resizes vertically and cleans up resizing state on release', () => {
    const { field, textarea, box } = mountTextarea();
    const dispose = enhanceField(field);
    const handle = box.querySelector<HTMLButtonElement>('.mn-field-resize-handle')!;

    const pointer = (type: string, clientY: number) =>
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'mouse', clientY, clientX: 10, button: 0 });
    handle.dispatchEvent(pointer('pointerdown', 100));
    window.dispatchEvent(pointer('pointermove', 140));
    expect(handle.hasAttribute('data-mn-resizing')).toBe(true);
    expect(textarea.style.height).toBe('124px');
    expect(handle.getAttribute('aria-valuenow')).toBe('124');

    window.dispatchEvent(pointer('pointermove', 220));
    expect(textarea.style.height).toBe('204px');

    window.dispatchEvent(pointer('pointerup', 220));
    expect(handle.hasAttribute('data-mn-resizing')).toBe(false);
    expect(textarea.style.height).toBe('204px');

    // Double-click resets back to content auto-sizing
    handle.dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(textarea.style.height).toBe('');
    dispose();
  });

  test('disabled textarea ignores drag and keyboard resizing while keeping the handle rendered for CSS hiding', () => {
    const { field, textarea, box } = mountTextarea('disabled');
    const dispose = enhanceField(field);
    const handle = box.querySelector<HTMLButtonElement>('.mn-field-resize-handle')!;
    const pointer = (type: string, clientY: number) =>
      new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'mouse', clientY, clientX: 10, button: 0 });
    handle.dispatchEvent(pointer('pointerdown', 100));
    window.dispatchEvent(pointer('pointermove', 160));
    window.dispatchEvent(pointer('pointerup', 160));
    expect(textarea.style.height).toBe('');
    expect(handle.hasAttribute('data-mn-resizing')).toBe(false);
    dispose();
  });

  test('enhanceAll wires the resize handle automatically and skips non-textarea fields', () => {
    document.body.innerHTML = `
      <div class="mn-field" id="plain">
        <div class="mn-field-box"><input class="mn-field-input" value="x" /></div>
      </div>
      <div class="mn-field" id="ta">
        <div class="mn-field-box">
          <textarea class="mn-field-input"></textarea>
          <label class="mn-field-label">Notas</label>
        </div>
      </div>
    `;
    const dispose = enhanceAll(document.body);
    expect(document.querySelector('#plain .mn-field-resize-handle')).toBeNull();
    const handle = document.querySelector<HTMLButtonElement>('#ta .mn-field-resize-handle')!;
    expect(handle).not.toBeNull();
    // No id on textarea -> aria-controls omitted
    expect(handle.hasAttribute('aria-controls')).toBe(false);
    dispose();
    expect(document.querySelector('#ta .mn-field-resize-handle')).toBeNull();
  });

  test('explicit resize: none opts out of the custom handle', () => {
    const { field, box, textarea } = mountTextarea('style="resize: none"');
    const dispose = enhanceField(field);
    expect(box.querySelector('.mn-field-resize-handle')).toBeNull();
    expect(textarea.style.resize).toBe('none');
    dispose();
  });

  test('styles hide the native UA resizer only when the custom handle exists', async () => {
    const css = await Bun.file(new URL('../packages/core/src/styles/components/field.css', import.meta.url)).text();
    expect(css).toContain('.mn-field-box:has(> .mn-field-resize-handle) textarea.mn-field-input');
    expect(css).toContain('resize: none;');
    expect(css).toContain('resize: vertical;');
    expect(css).toContain('.mn-field-resize-handle');
    expect(css).toContain('forced-colors: active');
  });
});
