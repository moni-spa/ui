import type { EnhanceOptions } from '../prefix.ts';
import { type AppBarOptions, enhanceAppBar } from './app-bar.ts';

export interface NavBarOptions extends EnhanceOptions {
  /** `hide` takes it away as the page is scrolled down, and brings it back as it is scrolled up. */
  scrollBehavior?: 'hide';
  /** What is scrolled, or its id. By default, the box around the bar that scrolls, or the page. */
  scrollTarget?: AppBarOptions['scrollTarget'];
}

/** Makes an `.mn-nav-bar` leave as the page is scrolled down, and come back as it is scrolled up or the focus gets to it. */
export function enhanceNavBar(bar: HTMLElement, options: NavBarOptions = {}): () => void {
  return enhanceAppBar(bar, { ...options, scrollBehavior: 'hide' });
}
