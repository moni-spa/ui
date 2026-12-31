/** `@moni-labs/ui/autoload`: the page works with one import, now and with what arrives later. */
import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni } from '../packages/core/src/index.ts';
import { DEFAULT_PREFIX } from '../packages/core/src/prefix.ts';
import { TARGETS } from '../packages/core/src/enhancers/targets.ts';

// Importing it starts it on its own: here each test starts its own
Reflect.deleteProperty(globalThis, 'document');
const { autoload } = await import('../packages/core/src/autoload.ts');

let win: Window;
let stop: () => void = () => {};

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    navigator: win.navigator,
    HTMLElement: win.HTMLElement,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLDialogElement: win.HTMLDialogElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    MutationObserver: win.MutationObserver,
    matchMedia: win.matchMedia.bind(win),
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: win.requestAnimationFrame.bind(win),
    cancelAnimationFrame: win.cancelAnimationFrame.bind(win),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, defaults: {} });
});

afterEach(async () => {
  stop();
  await win.happyDOM.close();
});

/** The code of a component takes a moment to arrive. */
const arrived = () => new Promise((resolve) => setTimeout(resolve, 20));

const GROUP = `
  <div class="mn-button-group" data-mn-variant="connected">
    <button type="button" class="mn-button" aria-pressed="true">Day</button>
    <button type="button" class="mn-button" aria-pressed="false">Week</button>
  </div>`;

const pressed = (group: Element) => [...group.querySelectorAll('button')].map((b) => b.matches('[aria-pressed="true"], [aria-checked="true"]'));

function put(html: string): HTMLElement {
  const box = document.createElement('div');
  box.innerHTML = html;
  document.body.append(box);
  return box.firstElementChild as HTMLElement;
}

describe('autoload', () => {
  test('what is in the page works, and also what arrives later', async () => {
    const first = put(GROUP);
    stop = autoload();
    await arrived();
    first.querySelectorAll('button')[1]!.click();
    expect(pressed(first)).toEqual([false, true]);

    const later = put(GROUP);
    await arrived();
    later.querySelectorAll('button')[1]!.click();
    expect(pressed(later)).toEqual([false, true]);
  });

  test('what leaves is cleaned up; what only changes place keeps working', async () => {
    const group = put(GROUP);
    const [day, week] = group.querySelectorAll('button');
    stop = autoload();
    await arrived();

    const other = document.createElement('section');
    document.body.append(other);
    other.append(group);
    await arrived();
    week!.click();
    expect(pressed(group)).toEqual([false, true]);

    group.remove();
    await arrived();
    day!.click();
    expect(pressed(group)).toEqual([false, true]);

    other.append(group);
    await arrived();
    day!.click();
    expect(pressed(group)).toEqual([true, false]);
  });

  test('leaves alone the ones marked as manual, and stopping undoes everything', async () => {
    const manual = put(GROUP.replace('class=', 'data-mn-manual class='));
    const group = put(GROUP);
    stop = autoload();
    await arrived();
    manual.querySelectorAll('button')[1]!.click();
    expect(pressed(manual)).toEqual([true, false]);

    stop();
    group.querySelectorAll('button')[1]!.click();
    expect(pressed(group)).toEqual([true, false]);
    const later = put(GROUP);
    await arrived();
    later.querySelectorAll('button')[1]!.click();
    expect(pressed(later)).toEqual([true, false]);
  });

  test('a web component looks after itself', async () => {
    const group = put('<mn-button-group class="mn-button-group"></mn-button-group>');
    const plain = put(GROUP);
    stop = autoload();
    await arrived();
    expect([group.outerHTML, plain.querySelector('button')!.tabIndex]).toEqual(['<mn-button-group class="mn-button-group"></mn-button-group>', 0]);
  });

  test('with another prefix', async () => {
    configureMoni({ prefix: 'acme' });
    const group = put(GROUP.replaceAll('mn-', 'acme-'));
    stop = autoload();
    await arrived();
    group.querySelectorAll('button')[1]!.click();
    expect(pressed(group)).toEqual([false, true]);
  });

  test('every behavior looks for something of its prefix', () => {
    for (const [name, selector] of Object.entries(TARGETS)) {
      expect([name, selector('acme').includes('acme-')]).toEqual([name, true]);
      expect(() => document.querySelector(selector('acme'))).not.toThrow();
    }
  });
});
