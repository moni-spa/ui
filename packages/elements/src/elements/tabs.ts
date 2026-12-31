import { cls, enhanceTabs, type TabsDetail, type TabsHandle } from '@moni-labs/ui';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';
import type { Emits } from '../types.ts';

/** `<mn-tabs>`: a row of tabs, each with its panel. It fires `change` with a `TabsDetail`. */
export type MoniTabsElement = Emits<{
  /** Another tab is active. */
  change: CustomEvent<TabsDetail>;
}> &
  HTMLElement & {
    /** Position of the active tab. */
    index: number;
    /** Look of the row. */
    variant: 'primary' | 'secondary' | 'segmented' | null;
    /** Slides sideways when the tabs do not fit. */
    scrollable: boolean;
    /** The arrows open the tabs on the way, or they only open with Enter or Space. */
    activation: 'automatic' | 'manual';
  };

export function createTabs(prefix: string): new () => MoniTabsElement {
  return class extends baseElement(prefix) {
    static override props = { index: 0, variant: String, scrollable: false, activation: 'automatic' };

    declare variant: 'primary' | 'secondary' | 'segmented' | null;
    declare scrollable: boolean;
    declare activation: 'automatic' | 'manual';

    private _handle: TabsHandle | null = null;
    private _index: number | null = null;

    get index(): number {
      return this._handle?.getIndex() ?? this._index ?? this.numberIn('index') ?? 0;
    }
    set index(index: number) {
      this._index = Number(index);
      this._handle?.select(this._index);
    }

    protected setup(): void {
      this.classList.add(cls('tabs', prefix));
      this.reflect('variant', 'scrollable', 'activation');
      const handle = enhanceTabs(this, { prefix });
      const index = this._index ?? this.numberIn('index');
      if (index !== undefined) handle.select(index);
      this._handle = handle;
      this._disposers.push(() => {
        handle();
        this._handle = null;
      });
    }

    protected override update(name: string): void {
      if (name === 'index') this.index = this.numberIn('index') ?? 0;
      else this.reflect(name);
    }
  };
}

/** Registers `<mn-tabs>`. */
export const defineTabs = (options?: DefineOptions): string => define('tabs', createTabs, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-tabs': MoniTabsElement;
  }
}
