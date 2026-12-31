import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni, DEFAULT_LABELS, enhanceBottomSheet, enhanceSideSheet, type SheetDetent } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';

let win: Window;

function createDialog(attrs: Record<string, string> = {}): HTMLDialogElement {
  const dialog = document.createElement('dialog') as HTMLDialogElement;
  dialog.className = 'mn-sheet';
  for (const [name, value] of Object.entries(attrs)) dialog.setAttribute(name, value);
  document.body.appendChild(dialog);
  return dialog;
}

function pointerEvt(type: string, clientX: number, clientY = 20, pointerId = 7): PointerEvent {
  return new PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX,
    clientY,
    pointerId,
    isPrimary: true,
    pointerType: 'mouse',
    button: 0,
  });
}

const flushMicrotasks = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    Element: win.Element,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLDialogElement: win.HTMLDialogElement,
    MutationObserver: win.MutationObserver,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    customElements: win.customElements,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
    cancelAnimationFrame: (id: number) => clearTimeout(id),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, labels: { ...DEFAULT_LABELS } });
});

afterEach(async () => {
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX, labels: { ...DEFAULT_LABELS } });
});

describe('Bottom & Side Sheet exit motion', () => {
  test('enhanceBottomSheet marks detents, exposes the handle and supports native dialog.close() + reopen', async () => {
    const sheet = createDialog();
    sheet.innerHTML = `<button type="button" data-x aria-label="Close">X</button><p>Body</p>`;
    sheet.querySelector<HTMLButtonElement>('[data-x]')!.addEventListener('click', () => sheet.close());
    const detentCalls: Array<[number, string]> = [];
    const dispose = enhanceBottomSheet(sheet, {
      detents: ['collapsed', 'half', 'full'],
      detent: 'half',
      onDetentChange: ({ index, detent }) => detentCalls.push([index, detent]),
    });

    expect(sheet.getAttribute('data-mn-detents')).toBe('collapsed half full');
    const handle = sheet.querySelector<HTMLButtonElement>('.mn-sheet-handle-button');
    expect(handle).not.toBeNull();
    expect(handle!.getAttribute('aria-label')).toBe(DEFAULT_LABELS.changeSheetHeight);

    sheet.showModal();
    await flushMicrotasks();
    const maxH = Math.max(240, window.innerHeight - 72);
    const halfOffset = `${(maxH * 0.5).toFixed(1)}px`;
    expect(sheet.open).toBe(true);
    expect(sheet.getAttribute('data-mn-detent')).toBe('half');
    expect(sheet.style.getPropertyValue('--_sheet-y')).toBe(halfOffset);
    expect(detentCalls.at(-1)).toEqual([1, 'half']);

    // Native close (X button / programmatic dialog.close()) must leave a coherent state:
    // CSS drives the exit slide; JS keeps the detent offset instead of parking --_sheet-y at maxH().
    sheet.querySelector<HTMLButtonElement>('[data-x]')!.click();
    expect(sheet.open).toBe(false);
    expect(sheet.hasAttribute('open')).toBe(false);
    expect(sheet.style.getPropertyValue('--_sheet-y')).toBe(halfOffset);

    // Reopen resets to the initial detent and clears any stale offset.
    sheet.showModal();
    await flushMicrotasks();
    expect(sheet.open).toBe(true);
    expect(sheet.getAttribute('data-mn-detent')).toBe('half');
    expect(sheet.style.getPropertyValue('--_sheet-y')).toBe(halfOffset);

    // Move to full, close natively, reopen mid-state: initial detent + offset are restored.
    handle!.click();
    expect(sheet.getAttribute('data-mn-detent')).toBe('full');
    expect(sheet.style.getPropertyValue('--_sheet-y')).toBe('0.0px');
    sheet.close();
    expect(sheet.open).toBe(false);
    expect(sheet.style.getPropertyValue('--_sheet-y')).toBe('0.0px');
    sheet.showModal();
    await flushMicrotasks();
    expect(sheet.getAttribute('data-mn-detent')).toBe('half');
    expect(sheet.style.getPropertyValue('--_sheet-y')).toBe(halfOffset);

    dispose();
  });

  test('the handle goes through the heights, and with only one it closes the sheet', async () => {
    const sheet = createDialog({ 'data-mn-detents': 'collapsed half full', 'data-mn-detent': 'half' });
    const dispose = enhanceBottomSheet(sheet);
    const handle = sheet.querySelector<HTMLButtonElement>('.mn-sheet-handle-button')!;
    const stops: Array<{ index: number; detent: string }> = [];
    sheet.addEventListener('detentchange', (e) => stops.push((e as CustomEvent).detail));
    const press = (key: string) => handle.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    sheet.showModal();
    await flushMicrotasks();
    handle.click();
    handle.click();
    press('ArrowUp');
    press('End');
    press('ArrowUp');
    press('Home');
    press('ArrowDown');
    expect(stops.map(({ detent }) => detent)).toEqual(['half', 'full', 'collapsed', 'half', 'full', 'collapsed']);
    expect(sheet.open).toBe(true);
    dispose();
    // As the page wrote it
    expect(sheet.getAttribute('data-mn-detent')).toBe('half');

    const single = createDialog({ 'data-mn-detents': 'half' });
    const disposeSingle = enhanceBottomSheet(single);
    let block = true;
    single.addEventListener('cancel', (e) => block && e.preventDefault());
    const only = single.querySelector<HTMLButtonElement>('.mn-sheet-handle-button')!;
    single.showModal();
    await flushMicrotasks();
    only.click();
    expect(single.open).toBe(true);
    block = false;
    only.click();
    expect(single.open).toBe(false);
    disposeSingle();

    const fixed = createDialog({ 'data-mn-detents': 'half', 'data-mn-hideable': 'false' });
    const disposeFixed = enhanceBottomSheet(fixed);
    fixed.showModal();
    await flushMicrotasks();
    fixed.querySelector<HTMLButtonElement>('.mn-sheet-handle-button')!.click();
    expect(fixed.open).toBe(true);
    disposeFixed();
  });

  test('dragging a bottom sheet away asks with `cancel`, and it opens again at its first height', async () => {
    const sheet = createDialog();
    const dispose = enhanceBottomSheet(sheet, {
      detents: ['collapsed', 'half', 'full'],
      detent: 'half',
    });
    const handle = sheet.querySelector<HTMLButtonElement>('.mn-sheet-handle-button')!;
    sheet.showModal();
    await flushMicrotasks();
    const baseY = sheet.style.getPropertyValue('--_sheet-y');
    const maxH = Math.max(240, window.innerHeight - 72);

    let requests = 0;
    let block = true;
    sheet.addEventListener('cancel', (e) => {
      requests += 1;
      if (block) e.preventDefault();
    });

    handle.dispatchEvent(pointerEvt('pointerdown', 100, 100));
    window.dispatchEvent(pointerEvt('pointermove', 100, 700));
    window.dispatchEvent(pointerEvt('pointerup', 100, 700));
    expect(requests).toBe(1);
    expect(sheet.open).toBe(true);
    expect(sheet.style.getPropertyValue('--_sheet-y')).toBe(baseY);

    block = false;
    handle.dispatchEvent(pointerEvt('pointerdown', 100, 100));
    window.dispatchEvent(pointerEvt('pointermove', 100, 700));
    window.dispatchEvent(pointerEvt('pointerup', 100, 700));
    expect(requests).toBe(2);
    expect(sheet.open).toBe(false);
    // No maxH() parking: the next open restores the initial detent offset cleanly.
    expect(sheet.style.getPropertyValue('--_sheet-y')).not.toBe(`${maxH.toFixed(1)}px`);

    sheet.showModal();
    await flushMicrotasks();
    expect(sheet.open).toBe(true);
    expect(sheet.getAttribute('data-mn-detent')).toBe('half');
    expect(sheet.style.getPropertyValue('--_sheet-y')).toBe(baseY);

    dispose();
  });

  test('dragging a side sheet away asks with `cancel`, as Escape does', () => {
    const sheet = createDialog({ 'data-mn-edge': 'end', 'data-mn-resizable': '' });
    const dispose = enhanceSideSheet(sheet, { minWidth: 260, maxWidth: 600 });
    const handle = sheet.querySelector<HTMLButtonElement>('.mn-sheet-side-handle')!;
    let requests = 0;
    let block = true;
    sheet.addEventListener('cancel', (e) => {
      requests += 1;
      if (block) e.preventDefault();
    });
    // Past the threshold, towards its edge
    const dragAway = () => {
      handle.dispatchEvent(pointerEvt('pointerdown', 600, 100));
      window.dispatchEvent(pointerEvt('pointermove', 800, 100));
      window.dispatchEvent(pointerEvt('pointerup', 800, 100));
    };
    sheet.showModal();
    dragAway();
    expect([requests, sheet.open]).toEqual([1, true]);
    block = false;
    dragAway();
    expect([requests, sheet.open]).toEqual([2, false]);
    expect(sheet.style.translate ?? '').toBe('');
    dispose();
  });

  test('with another prefix, its attributes and its handles take it', async () => {
    const sheet = createDialog();
    configureMoni({ prefix: 'acme' });
    const dispose = enhanceBottomSheet(sheet, { detents: ['half', 'full'] });
    expect(sheet.getAttribute('data-acme-detents')).toBe('half full');
    const handle = sheet.querySelector<HTMLButtonElement>('.acme-sheet-handle-button')!;
    expect(handle.className).toBe('acme-sheet-handle-button');
    sheet.showModal();
    await flushMicrotasks();
    expect(sheet.getAttribute('data-acme-detent')).toBe('half');
    handle.click();
    expect(sheet.getAttribute('data-acme-detent')).toBe('full');
    dispose();

    configureMoni({ prefix: 'mn' });
    const side = createDialog({ 'data-acme-edge': 'start', 'data-acme-resizable': '' });
    const disposeSide = enhanceSideSheet(side, { prefix: 'acme' });
    expect(side.querySelector('.acme-sheet-side-handle') === null).toBe(false);
    disposeSide();
  });

  test('full detent keeps the 72px top gap (offset 0) on opening, with the handle, the keyboard and dragging', async () => {
    const make = (detent: SheetDetent) => {
      const changes: Array<[number, string]> = [];
      const sheet = createDialog();
      const dispose = enhanceBottomSheet(sheet, {
        detents: ['collapsed', 'half', 'full'],
        detent,
        onDetentChange: (change) => changes.push([change.index, change.detent]),
      });
      return { sheet, dispose, changes, handle: sheet.querySelector<HTMLButtonElement>('.mn-sheet-handle-button')! };
    };

    // 1. It opens directly at full with zero offset.
    const a = make('full');
    a.sheet.showModal();
    await flushMicrotasks();
    expect(a.sheet.getAttribute('data-mn-detent')).toBe('full');
    expect(a.sheet.style.getPropertyValue('--_sheet-y')).toBe('0.0px');
    expect(a.changes.at(-1)).toEqual([2, 'full']);
    a.dispose();

    // 2. Handle click cycles half -> full; ArrowUp does the same.
    const b = make('half');
    b.sheet.showModal();
    await flushMicrotasks();
    const maxH = Math.max(240, window.innerHeight - 72);
    expect(b.sheet.style.getPropertyValue('--_sheet-y')).toBe(`${(maxH * 0.5).toFixed(1)}px`);
    b.handle.click();
    expect(b.sheet.getAttribute('data-mn-detent')).toBe('full');
    expect(b.sheet.style.getPropertyValue('--_sheet-y')).toBe('0.0px');
    b.dispose();

    const c = make('half');
    c.sheet.showModal();
    await flushMicrotasks();
    c.handle.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true, cancelable: true }));
    expect(c.sheet.getAttribute('data-mn-detent')).toBe('full');
    expect(c.sheet.style.getPropertyValue('--_sheet-y')).toBe('0.0px');
    c.dispose();

    // 3. Dragging upward from half snaps/flings to full and sets the full detent attribute.
    const d = make('half');
    d.sheet.showModal();
    await flushMicrotasks();
    const halfY = parseFloat(d.sheet.style.getPropertyValue('--_sheet-y'));
    d.handle.dispatchEvent(pointerEvt('pointerdown', 100, 600));
    window.dispatchEvent(pointerEvt('pointermove', 100, 600 - halfY - 24));
    window.dispatchEvent(pointerEvt('pointerup', 100, 600 - halfY - 24));
    expect(d.sheet.getAttribute('data-mn-detent')).toBe('full');
    expect(d.sheet.style.getPropertyValue('--_sheet-y')).toBe('0.0px');
    d.dispose();
  });

  test('when the window changes, an open sheet keeps its height', async () => {
    const full = createDialog();
    const disposeFull = enhanceBottomSheet(full, { detents: ['collapsed', 'half', 'full'], detent: 'full' });
    full.showModal();
    await flushMicrotasks();
    window.innerHeight = 1000;
    window.dispatchEvent(new Event('resize'));
    expect(full.getAttribute('data-mn-detent')).toBe('full');
    expect(full.style.getPropertyValue('--_sheet-y')).toBe('0.0px');
    disposeFull();

    const half = createDialog({ 'data-mn-detents': 'half full' });
    const disposeHalf = enhanceBottomSheet(half);
    half.showModal();
    await flushMicrotasks();
    window.innerHeight = 600;
    window.dispatchEvent(new Event('resize'));
    expect(half.style.getPropertyValue('--_sheet-y')).toBe('264.0px');
    disposeHalf();
  });

  test('detent sheets keep the 72px top gap, explicit open/closed states and rounded full corners', async () => {
    const css = await Bun.file(new URL('../packages/core/src/styles/components/overlays.css', import.meta.url)).text();
    // Closed state parks the sheet outside the viewport; open state consumes --_sheet-y.
    const closedRule = /\.mn-sheet\[data-mn-detents\]\s*\{([^}]*)\}/.exec(css);
    expect(closedRule).not.toBeNull();
    expect(closedRule![1]).toContain('block-size: calc(100dvh - 72px)');
    expect(closedRule![1]).toContain('max-block-size: calc(100dvh - 72px)');
    expect(closedRule![1]).toContain('translate: 0 100%');
    expect(closedRule![1]).toContain('display var(--mn-motion-spatial-default) allow-discrete');
    expect(closedRule![1]).toContain('overlay var(--mn-motion-spatial-default) allow-discrete');
    expect(closedRule![1]).toContain('translate var(--mn-motion-spatial-default)');

    const openRule = /\.mn-sheet\[data-mn-detents\]:is\(\[open\], :popover-open\)\s*\{([^}]*)\}/.exec(css);
    expect(openRule).not.toBeNull();
    expect(openRule![1]).toContain('translate: 0 var(--_sheet-y, 0px)');

    const startingBlock = /@starting-style\s*\{\s*\.mn-sheet\[data-mn-detents\]:is\(\[open\], :popover-open\)\s*\{([^}]*)\}/.exec(css);
    expect(startingBlock).not.toBeNull();
    expect(startingBlock![1]).toContain('translate: 0 100%');

    // It weighs more than `.mn-sheet:is([open], :popover-open)`, the rule of any other open sheet
    expect(`${closedRule![1]}${openRule![1]}${startingBlock![1]}`).not.toContain('!important');
    expect(css).not.toContain('var(--_sheet-y, 100%)');

    // Full/expanded detents must NOT flatten the top corners to 0; the sheet keeps its 28px radius.
    expect(css).not.toMatch(/\.mn-sheet:is\(\[data-mn-detent='expanded'\], \[data-mn-detent='full'\]\)/);
    expect(css).toMatch(
      /\.mn-sheet\[data-mn-edge='bottom'\],\s*\.mn-sheet:not\(\[data-mn-edge\]\)\s*\{[^}]*border-radius:\s*var\(--mn-shape-xl\) var\(--mn-shape-xl\) 0 0;/,
    );
  });
});
