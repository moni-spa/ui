import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni, enhanceAll, enhanceMenu, positionAnchored } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { CORE_STORIES } from '../docs/src/workbench/stories-core.ts';

let win: Window;

function makeRect(left: number, top: number, width: number, height: number): DOMRect {
  return {
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON() {
      return this;
    },
  } as DOMRect;
}

function setViewport(width: number, height: number): void {
  Object.defineProperty(win, 'innerWidth', { configurable: true, value: width });
  Object.defineProperty(win, 'innerHeight', { configurable: true, value: height });
  Object.defineProperty(document.documentElement, 'clientWidth', { configurable: true, get: () => width });
  Object.defineProperty(document.documentElement, 'clientHeight', { configurable: true, get: () => height });
}

function fireToggle(el: HTMLElement, newState: 'open' | 'closed', source?: Element | null): void {
  const ev = new Event('toggle') as Event & { newState: string; source?: Element | null };
  Object.defineProperty(ev, 'newState', { value: newState });
  if (source !== undefined) {
    Object.defineProperty(ev, 'source', { value: source });
  }
  el.dispatchEvent(ev);
}

function makeAnchoredPair(anchorRect: DOMRect, floatingWidth = 220, floatingHeight = 160) {
  const anchor = document.createElement('button');
  const floating = document.createElement('div');
  document.body.append(anchor, floating);
  anchor.getBoundingClientRect = () => anchorRect;
  floating.getBoundingClientRect = () => makeRect(0, 0, floatingWidth, floatingHeight);
  return { anchor, floating };
}

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    Element: win.Element,
    Node: win.Node,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLSlotElement: win.HTMLSlotElement,
    HTMLDialogElement: win.HTMLDialogElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb(performance.now()), 0),
  });
  setViewport(1000, 800);
  configureMoni({ prefix: DEFAULT_PREFIX });
});

afterEach(async () => {
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX });
});

describe('Menu anchor placement, effective origin & Workbench matrix', () => {
  test('positionAnchored places all four corners above/below and aligned start/end with matching origin', () => {
    const anchorRect = makeRect(400, 350, 120, 40);

    const bottomStart = makeAnchoredPair(anchorRect);
    let dispose = positionAnchored(bottomStart.anchor, bottomStart.floating, { placement: 'bottom-start', offset: 6 });
    expect(bottomStart.floating.style.top).toBe('396px');
    expect(bottomStart.floating.style.left).toBe('400px');
    expect(bottomStart.floating.style.transformOrigin).toBe('top left');
    expect(bottomStart.floating.getAttribute('data-mn-placed')).toBe('bottom-start');
    dispose();

    const bottomEnd = makeAnchoredPair(anchorRect);
    dispose = positionAnchored(bottomEnd.anchor, bottomEnd.floating, { placement: 'bottom-end', offset: 6 });
    expect(bottomEnd.floating.style.top).toBe('396px');
    expect(bottomEnd.floating.style.left).toBe('300px');
    expect(bottomEnd.floating.style.transformOrigin).toBe('top right');
    expect(bottomEnd.floating.getAttribute('data-mn-placed')).toBe('bottom-end');
    dispose();

    const topStart = makeAnchoredPair(anchorRect);
    dispose = positionAnchored(topStart.anchor, topStart.floating, { placement: 'top-start', offset: 6 });
    expect(topStart.floating.style.top).toBe('184px');
    expect(topStart.floating.style.left).toBe('400px');
    expect(topStart.floating.style.transformOrigin).toBe('bottom left');
    expect(topStart.floating.getAttribute('data-mn-placed')).toBe('top-start');
    dispose();

    const topEnd = makeAnchoredPair(anchorRect);
    dispose = positionAnchored(topEnd.anchor, topEnd.floating, { placement: 'top-end', offset: 6 });
    expect(topEnd.floating.style.top).toBe('184px');
    expect(topEnd.floating.style.left).toBe('300px');
    expect(topEnd.floating.style.transformOrigin).toBe('bottom right');
    expect(topEnd.floating.getAttribute('data-mn-placed')).toBe('top-end');
    dispose();

    // Centered placements
    const bottom = makeAnchoredPair(anchorRect);
    dispose = positionAnchored(bottom.anchor, bottom.floating, { placement: 'bottom', offset: 6 });
    expect(bottom.floating.style.left).toBe('350px');
    expect(bottom.floating.style.transformOrigin).toBe('top center');
    expect(bottom.floating.getAttribute('data-mn-placed')).toBe('bottom');
    dispose();

    const top = makeAnchoredPair(anchorRect);
    dispose = positionAnchored(top.anchor, top.floating, { placement: 'top', offset: 6 });
    expect(top.floating.style.top).toBe('184px');
    expect(top.floating.style.transformOrigin).toBe('bottom center');
    expect(top.floating.getAttribute('data-mn-placed')).toBe('top');
    dispose();
  });

  test('positionAnchored flips vertically on collision while preserving start/end alignment and origin', () => {
    // Little room above (anchor near top): top-* flips below.
    const nearTop = makeRect(400, 40, 120, 40);

    const topStart = makeAnchoredPair(nearTop);
    let dispose = positionAnchored(topStart.anchor, topStart.floating, { placement: 'top-start', offset: 6 });
    expect(topStart.floating.style.top).toBe('86px');
    expect(topStart.floating.style.left).toBe('400px');
    expect(topStart.floating.style.transformOrigin).toBe('top left');
    expect(topStart.floating.getAttribute('data-mn-placed')).toBe('bottom-start');
    dispose();

    const topEnd = makeAnchoredPair(nearTop);
    dispose = positionAnchored(topEnd.anchor, topEnd.floating, { placement: 'top-end', offset: 6 });
    expect(topEnd.floating.style.top).toBe('86px');
    expect(topEnd.floating.style.left).toBe('300px');
    expect(topEnd.floating.style.transformOrigin).toBe('top right');
    expect(topEnd.floating.getAttribute('data-mn-placed')).toBe('bottom-end');
    dispose();

    // Little room below (anchor near bottom): bottom-* flips above.
    const nearBottom = makeRect(400, 680, 120, 40);
    const bottomStart = makeAnchoredPair(nearBottom);
    dispose = positionAnchored(bottomStart.anchor, bottomStart.floating, { placement: 'bottom-start', offset: 6 });
    expect(bottomStart.floating.style.top).toBe('514px');
    expect(bottomStart.floating.style.left).toBe('400px');
    expect(bottomStart.floating.style.transformOrigin).toBe('bottom left');
    expect(bottomStart.floating.getAttribute('data-mn-placed')).toBe('top-start');
    dispose();

    const bottomEnd = makeAnchoredPair(nearBottom);
    dispose = positionAnchored(bottomEnd.anchor, bottomEnd.floating, { placement: 'bottom-end', offset: 6 });
    expect(bottomEnd.floating.style.top).toBe('514px');
    expect(bottomEnd.floating.style.left).toBe('300px');
    expect(bottomEnd.floating.style.transformOrigin).toBe('bottom right');
    expect(bottomEnd.floating.getAttribute('data-mn-placed')).toBe('top-end');
    dispose();
  });

  test('positionAnchored resolves start/end and transform-origin for RTL and honors custom prefix', () => {
    document.documentElement.setAttribute('dir', 'rtl');
    const anchorRect = makeRect(400, 350, 120, 40);

    const start = makeAnchoredPair(anchorRect);
    let dispose = positionAnchored(start.anchor, start.floating, { placement: 'bottom-start', offset: 6 });
    expect(start.floating.style.left).toBe('300px');
    expect(start.floating.style.transformOrigin).toBe('top right');
    expect(start.floating.getAttribute('data-mn-placed')).toBe('bottom-start');
    dispose();

    const end = makeAnchoredPair(anchorRect);
    dispose = positionAnchored(end.anchor, end.floating, { placement: 'bottom-end', offset: 6 });
    expect(end.floating.style.left).toBe('400px');
    expect(end.floating.style.transformOrigin).toBe('top left');
    expect(end.floating.getAttribute('data-mn-placed')).toBe('bottom-end');
    dispose();

    const topStart = makeAnchoredPair(anchorRect);
    dispose = positionAnchored(topStart.anchor, topStart.floating, {
      placement: 'top-start',
      offset: 6,
      prefix: 'acme',
    });
    expect(topStart.floating.style.top).toBe('184px');
    expect(topStart.floating.style.left).toBe('300px');
    expect(topStart.floating.style.transformOrigin).toBe('bottom right');
    expect(topStart.floating.getAttribute('data-acme-placed')).toBe('top-start');
    expect(topStart.floating.getAttribute('data-mn-placed')).toBeNull();
    dispose();
    document.documentElement.removeAttribute('dir');
  });

  test('enhanceMenu honors data-mn-placement (top-start / top-end) and exposes effective placement', () => {
    document.body.innerHTML = `
      <button id="menu-trigger" popovertarget="placed-menu">Open</button>
      <div id="placed-menu" class="mn-menu" popover data-mn-placement="top-start">
        <button class="mn-menu-item">Edit</button>
        <button class="mn-menu-item">Delete</button>
      </div>
    `;
    const trigger = document.getElementById('menu-trigger')!;
    const menu = document.getElementById('placed-menu')!;
    trigger.getBoundingClientRect = () => makeRect(400, 350, 120, 40);
    menu.getBoundingClientRect = () => makeRect(0, 0, 220, 160);

    const dispose = enhanceMenu(menu);
    fireToggle(menu, 'open', trigger);
    expect(menu.style.top).toBe('186px');
    expect(menu.style.left).toBe('400px');
    expect(menu.style.transformOrigin).toBe('bottom left');
    expect(menu.getAttribute('data-mn-placed')).toBe('top-start');

    fireToggle(menu, 'closed');
    menu.setAttribute('data-mn-placement', 'top-end');
    fireToggle(menu, 'open', trigger);
    expect(menu.style.top).toBe('186px');
    expect(menu.style.left).toBe('300px');
    expect(menu.style.transformOrigin).toBe('bottom right');
    expect(menu.getAttribute('data-mn-placed')).toBe('top-end');

    dispose();
  });

  test('Workbench menu matrix programs bottom-start, bottom-end, top-start, top-end and interactive reserves vertical room', async () => {
    const story = CORE_STORIES.find((s) => s.id === 'menu');
    expect(story).toBeTruthy();

    const logs: string[] = [];
    const cleanups: Array<() => void> = [];
    const ctx = {
      knobs: { variant: 'standard', placement: 'top-start', showIcons: true },
      mode: 'all' as const,
      log: (msg: string) => logs.push(msg),
      onCleanup: (fn: () => void) => cleanups.push(fn),
    };

    // Interactive demo: reserves vertical room and forwards placement through data-mn-placement.
    const interactiveHost = document.createElement('div');
    document.body.appendChild(interactiveHost);
    story!.renderInteractive!(interactiveHost, ctx);
    const stage = interactiveHost.querySelector<HTMLElement>('[data-qa="menu-int-stage"]')!;
    const pop = interactiveHost.querySelector<HTMLElement>('[data-qa="menu-int-pop"]')!;
    expect(stage).toBeTruthy();
    expect(stage.style.minBlockSize).toContain('clamp(300px, 62dvh, 420px)');
    expect(stage.style.alignItems).toBe('center');
    expect(pop.getAttribute('data-mn-placement')).toBe('top-start');
    const status = interactiveHost.querySelector<HTMLElement>('[data-qa="menu-int-status"]')!;
    expect(status.textContent).toContain('Solicitada: top-start');

    // Matrix: the four corner buttons map to the four placements.
    const matrixHost = document.createElement('div');
    document.body.appendChild(matrixHost);
    story!.renderMatrix(matrixHost, ctx);
    expect(matrixHost.querySelector('[data-qa="menu-pop-tl"]')?.getAttribute('data-mn-placement')).toBe('bottom-start');
    expect(matrixHost.querySelector('[data-qa="menu-pop-tr"]')?.getAttribute('data-mn-placement')).toBe('bottom-end');
    expect(matrixHost.querySelector('[data-qa="menu-pop-bl"]')?.getAttribute('data-mn-placement')).toBe('top-start');
    expect(matrixHost.querySelector('[data-qa="menu-pop-br"]')?.getAttribute('data-mn-placement')).toBe('top-end');
    const arena = matrixHost.querySelector<HTMLElement>('[data-qa="menu-arena"]')!;
    expect(arena.style.minBlockSize).toBe('320px');

    // End-to-end: enhanceAll() attaches enhanceMenu(), which positions the interactive popover and logs requested vs effective.
    const trigger = interactiveHost.querySelector<HTMLElement>('[data-qa="menu-int-trigger"]')!;
    trigger.getBoundingClientRect = () => makeRect(400, 350, 120, 40);
    pop.getBoundingClientRect = () => makeRect(0, 0, 220, 160);
    const disposeAll = enhanceAll(interactiveHost);
    fireToggle(pop, 'open', trigger);
    expect(pop.style.top).toBe('186px');
    expect(pop.style.left).toBe('400px');
    expect(pop.style.transformOrigin).toBe('bottom left');
    expect(pop.getAttribute('data-mn-placed')).toBe('top-start');

    await new Promise((r) => setTimeout(r, 0));
    expect(logs.some((line) => line.includes('solicitada=top-start') && line.includes('efectiva=top-start'))).toBe(true);
    expect(status.textContent).toContain('Efectiva: top-start');
    disposeAll();
    cleanups.forEach((fn) => fn());
  });

  test('inside an ancestor with zoom the menu is written in its own px and still lands under its trigger', () => {
    const trigger = document.createElement('button');
    const pop = document.createElement('div');
    document.body.append(trigger, pop);
    trigger.getBoundingClientRect = () => makeRect(400, 100, 120, 40);
    pop.getBoundingClientRect = () => makeRect(0, 0, 200, 160);
    Object.defineProperty(pop, 'currentCSSZoom', { value: 1.25 });
    const stop = positionAnchored(trigger, pop, { placement: 'bottom-start', offset: 5 });
    // 400 and 145 px on screen are 320 and 116 px of a surface drawn at 1.25
    expect(pop.style.left).toBe('320px');
    expect(pop.style.top).toBe('116px');
    stop();
  });

  test('choosing an item closes its menu and the ones it came from', () => {
    document.body.innerHTML = `
      <div class="mn-menu" id="main" popover>
        <button class="mn-menu-item" id="rename">Rename</button>
        <button class="mn-menu-item" id="pin" data-mn-keep-open>Pin</button>
        <button class="mn-menu-item" id="grid" role="menuitemcheckbox" aria-checked="false">Grid</button>
        <button class="mn-menu-item" id="move" popovertarget="sub" aria-haspopup="menu">Move to</button>
        <button class="mn-menu-item" id="off" aria-disabled="true">Off</button>
      </div>
      <div class="mn-menu" id="sub" popover><button class="mn-menu-item" id="trash">Trash</button></div>`;
    const hidden: string[] = [];
    for (const menu of document.querySelectorAll<HTMLElement>('.mn-menu')) {
      menu.hidePopover = () => void hidden.push(menu.id);
      enhanceMenu(menu);
    }
    const click = (id: string) => {
      hidden.length = 0;
      document.getElementById(id)!.click();
      return hidden;
    };
    expect(click('rename')).toEqual(['main']);
    for (const id of ['pin', 'grid', 'move', 'off']) expect(click(id)).toEqual([]);
    fireToggle(document.getElementById('sub')!, 'open', document.getElementById('move'));
    expect(click('trash')).toEqual(['main']);
    // Opened on its own, it only closes itself
    fireToggle(document.getElementById('sub')!, 'closed');
    expect(click('trash')).toEqual(['sub']);
  });

  test('a menu that is always out only takes the arrows pressed in it or in its trigger', () => {
    document.body.innerHTML = `
      <button id="other">Other</button><button id="own" aria-controls="out">Open</button>
      <div id="out" class="mn-menu" data-mn-open><button class="mn-menu-item">One</button><button class="mn-menu-item">Two</button></div>`;
    const dispose = enhanceMenu(document.getElementById('out')!);
    const [one, two] = [...document.querySelectorAll<HTMLElement>('.mn-menu-item')];
    const down = (from: HTMLElement) => {
      const e = new window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true });
      from.dispatchEvent(e);
      return e.defaultPrevented;
    };
    // The page keeps its arrows: they scroll it
    expect(down(document.body)).toBe(false);
    expect(down(document.getElementById('other')!)).toBe(false);
    expect(document.activeElement).not.toBe(one!);
    expect(down(document.getElementById('own')!)).toBe(true);
    expect(document.activeElement).toBe(one!);
    down(one!);
    expect(document.activeElement).toBe(two!);
    dispose();
  });
});
