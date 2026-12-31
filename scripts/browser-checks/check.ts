/** What every check in a browser uses. */
import { deepStrictEqual } from 'node:assert';
import { isDeepStrictEqual } from 'node:util';
import type { Page } from 'playwright';
import type { BrowserName, PageOptions } from '../browser-page.ts';

export interface Check {
  name: string;
  body: string;
  options?: PageOptions;
  /** Code of a page with React or Vue, which draws in `#app`. */
  app?: string;
  /** Browsers that cannot do it. */
  not?: BrowserName[];
  run(page: Page): Promise<void>;
}

export const same = (found: unknown, expected: unknown, what: string) =>
  deepStrictEqual(found, expected, `${what}\n    expected ${JSON.stringify(expected)}\n    found    ${JSON.stringify(found)}`);

/** What the form of the page would send. */
export const sent = (page: Page) =>
  page.evaluate(() => [...new FormData(document.querySelector('form')!)].map(([name, value]) => `${name}=${value}`).join('&'));

/** Writes down the `input` and `change` events of an element. */
export const listen = (page: Page, selector: string) =>
  page.evaluate((selector) => {
    const log: string[] = ((window as any).log = []);
    for (const type of ['input', 'change']) document.querySelector(selector)!.addEventListener(type, () => log.push(type));
  }, selector);
export const events = (page: Page) => page.evaluate(() => (window as any).log as string[]);
export const count = (log: string[], type: string) => log.filter((name) => name === type).length;

/** The name of what has the focus, without its `id`: a menu gives one to its button. */
export const focusedName = (page: Page) => page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
/** The text or the `id` of what has the focus. */
export const focused = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement | null;
    return !active || active === document.body ? '' : active.id || active.getAttribute('aria-label') || (active.textContent ?? '').trim();
  });
/** Waits until it has the focus: what opens takes it a moment later. */
export const focusOn = async (page: Page, expected: string, what: string) => {
  const until = Date.now() + 1500;
  while (Date.now() < until && (await focused(page)) !== expected) await page.waitForTimeout(20);
  same(await focused(page), expected, what);
};
/**
 * Gives the page time to follow a change. A busy machine can take half a second to draw, and what depends on the size
 * of something only knows it then: two frames later it has been told.
 */
export const settled = async (page: Page) => {
  await page.waitForTimeout(80);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
};
/** Waits until something is as expected, for as long as a slow machine may take. */
export const soon = async (page: Page, read: () => Promise<unknown>, expected: unknown, what: string) => {
  const until = Date.now() + 1500;
  let found = await read();
  while (Date.now() < until && !isDeepStrictEqual(found, expected)) {
    await page.waitForTimeout(20);
    found = await read();
  }
  same(found, expected, what);
};
/** Whether a popover or a dialog is open. */
export const isOpen = (page: Page, id: string) =>
  page.evaluate((id) => {
    const el = document.getElementById(id)!;
    return el.matches(':popover-open, [open]');
  }, id);
export const box = (page: Page, selector: string) =>
  page.evaluate((selector) => {
    const { left, right, top, bottom } = document.querySelector(selector)!.getBoundingClientRect();
    return { left: Math.round(left), right: Math.round(right), top: Math.round(top), bottom: Math.round(bottom) };
  }, selector);
/** Without transitions, so that what is measured is already in its place. */
export const still = (page: Page) => page.addStyleTag({ content: '*, ::before, ::after, ::backdrop, ::details-content { transition: none !important; animation: none !important }' });
