import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni, DEFAULT_LABELS, enhanceField } from '../packages/core/src/index.ts';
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
    Event: win.Event,
    MutationObserver: win.MutationObserver,
    getComputedStyle: win.getComputedStyle.bind(win),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, labels: { ...DEFAULT_LABELS } });
  resetIdCounter();
});

afterEach(async () => {
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX, labels: { ...DEFAULT_LABELS } });
});

function mountField(variant: 'filled' | 'outlined' | null, extra = ''): { field: HTMLElement; box: HTMLElement; input: HTMLInputElement } {
  const variantAttr = variant ? `data-mn-variant="${variant}"` : '';
  document.body.innerHTML = `
    <div class="mn-field mn-field-file" ${variantAttr}>
      <div class="mn-field-box">
        <input id="cover" type="file" class="mn-field-input" ${extra} />
        <label class="mn-field-label" for="cover">Portada</label>
      </div>
    </div>
  `;
  const field = document.querySelector<HTMLElement>('.mn-field')!;
  const box = field.querySelector<HTMLElement>('.mn-field-box')!;
  const input = field.querySelector<HTMLInputElement>('input[type="file"]')!;
  return { field, box, input };
}

function setFiles(input: HTMLInputElement, names: string[]): void {
  Object.defineProperty(input, 'files', {
    value: names.map((name) => ({ name, size: 1, type: 'image/png' })),
    configurable: true,
  });
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('Filled file field: M3 label + value line + add button', () => {
  test('enhanceField upgrades a filled file field with a value line and an add icon button', () => {
    const { field, box, input } = mountField('filled');
    const dispose = enhanceField(field);

    expect(field.hasAttribute('data-mn-file-enhanced')).toBe(true);
    const value = box.querySelector<HTMLElement>('.mn-field-file-value')!;
    const add = box.querySelector<HTMLButtonElement>('.mn-field-file-add')!;
    expect(value).not.toBeNull();
    expect(value.textContent).toBe('No file chosen');
    expect(value.hasAttribute('data-mn-file-empty')).toBe(true);
    expect(add).not.toBeNull();
    expect(add.type).toBe('button');
    expect(add.getAttribute('aria-label')).toBe('Add file');
    expect(add.querySelector('svg')).not.toBeNull();
    expect(add.disabled).toBe(false);

    let clicks = 0;
    input.click = () => {
      clicks += 1;
    };
    add.click();
    expect(clicks).toBe(1);

    setFiles(input, ['portada.png']);
    expect(value.textContent).toBe('portada.png');
    expect(value.hasAttribute('data-mn-file-empty')).toBe(false);
    expect(value.getAttribute('title')).toBe('portada.png');

    setFiles(input, ['uno.png', 'dos.pdf']);
    expect(value.textContent).toBe('uno.png, dos.pdf');

    setFiles(input, []);
    expect(value.textContent).toBe('No file chosen');
    expect(value.hasAttribute('data-mn-file-empty')).toBe(true);

    dispose();
    expect(field.hasAttribute('data-mn-file-enhanced')).toBe(false);
    expect(box.querySelector('.mn-field-file-value')).toBeNull();
    expect(box.querySelector('.mn-field-file-add')).toBeNull();
  });

  test('disabled input disables the add button and keeps it in sync', async () => {
    const { field, box, input } = mountField('filled', 'disabled');
    const dispose = enhanceField(field);
    const add = box.querySelector<HTMLButtonElement>('.mn-field-file-add')!;
    expect(add.disabled).toBe(true);

    let clicks = 0;
    input.click = () => {
      clicks += 1;
    };
    add.click();
    expect(clicks).toBe(0);

    input.disabled = false;
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(add.disabled).toBe(false);
    add.click();
    expect(clicks).toBe(1);

    dispose();
  });

  test('reuses author-provided value and add button, and respects localized labels', () => {
    configureMoni({ labels: { addFile: 'Añadir archivo', noFileSelected: 'Ningún archivo' } });
    document.body.innerHTML = `
      <div class="mn-field mn-field-file" data-mn-variant="filled">
        <div class="mn-field-box">
          <input id="cover" type="file" class="mn-field-input" />
          <span class="mn-field-file-value">Ningún archivo seleccionado</span>
          <label class="mn-field-label" for="cover">Portada</label>
          <button type="button" class="mn-field-file-add" aria-label="Añadir archivo"></button>
        </div>
      </div>
    `;
    const field = document.querySelector<HTMLElement>('.mn-field')!;
    const box = field.querySelector<HTMLElement>('.mn-field-box')!;
    const input = field.querySelector<HTMLInputElement>('input[type="file"]')!;
    const dispose = enhanceField(field);

    expect(box.querySelectorAll('.mn-field-file-value').length).toBe(1);
    expect(box.querySelectorAll('.mn-field-file-add').length).toBe(1);
    const value = box.querySelector<HTMLElement>('.mn-field-file-value')!;
    const add = box.querySelector<HTMLButtonElement>('.mn-field-file-add')!;
    expect(value.textContent).toBe('Ningún archivo seleccionado');
    expect(add.getAttribute('aria-label')).toBe('Añadir archivo');

    setFiles(input, ['foto.jpg']);
    expect(value.textContent).toBe('foto.jpg');
    setFiles(input, []);
    expect(value.textContent).toBe('Ningún archivo seleccionado');

    dispose();
    expect(field.hasAttribute('data-mn-file-enhanced')).toBe(false);
    // Author-provided elements are kept in the DOM (CSS hides them until enhanced).
    expect(box.querySelector('.mn-field-file-value')).not.toBeNull();
    expect(box.querySelector('.mn-field-file-add')).not.toBeNull();
  });

  test('injects localized fallback labels for plain markup', () => {
    configureMoni({ labels: { addFile: 'Añadir archivo', noFileSelected: 'Ningún archivo' } });
    const { field, box } = mountField('filled');
    const dispose = enhanceField(field);
    expect(box.querySelector<HTMLElement>('.mn-field-file-value')!.textContent).toBe('Ningún archivo');
    expect(box.querySelector<HTMLButtonElement>('.mn-field-file-add')!.getAttribute('aria-label')).toBe('Añadir archivo');
    dispose();
  });

  test('leaves outlined file fields on the native selector pill', () => {
    for (const variant of ['outlined', null] as const) {
      const { field, box } = mountField(variant);
      const dispose = enhanceField(field);
      expect(field.hasAttribute('data-mn-file-enhanced')).toBe(false);
      expect(box.querySelector('.mn-field-file-value')).toBeNull();
      expect(box.querySelector('.mn-field-file-add')).toBeNull();
      dispose();
    }
  });

  test('respects a custom runtime prefix', () => {
    document.body.innerHTML = `
      <div class="acme-field acme-field-file" data-acme-variant="filled">
        <div class="acme-field-box">
          <input id="cover" type="file" class="acme-field-input" />
          <label class="acme-field-label" for="cover">Portada</label>
        </div>
      </div>
    `;
    const field = document.querySelector<HTMLElement>('.acme-field')!;
    const dispose = enhanceField(field, { prefix: 'acme' });
    expect(field.hasAttribute('data-acme-file-enhanced')).toBe(true);
    expect(field.querySelector('.acme-field-file-value')).not.toBeNull();
    expect(field.querySelector('.acme-field-file-add')).not.toBeNull();
    dispose();
    expect(field.hasAttribute('data-acme-file-enhanced')).toBe(false);
  });
});
