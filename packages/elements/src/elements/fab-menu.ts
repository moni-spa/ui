import { cls, enhanceFabMenu, installPolyfills, type OpenDetail } from '@moni-labs/ui';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';
import type { Emits } from '../types.ts';

/** `<mn-fab-menu>`: a floating button that opens a few actions. It wraps the button and the menu. */
export type MoniFabMenuElement = Emits<{
  /** It opens, or it starts to close. */
  openchange: CustomEvent<OpenDetail>;
}> &
  HTMLElement & {
    /** Where the actions open. */
    direction: 'up' | 'down' | 'start' | 'end';
    /** Pixels between the button and the actions. */
    offset: number;
  };

export function createFabMenu(prefix: string): new () => MoniFabMenuElement {
  return class extends baseElement(prefix) {
    static override props = { direction: 'up', offset: 8 };

    declare direction: 'up' | 'down' | 'start' | 'end';
    declare offset: number;

    protected setup(): void {
      const trigger = this.querySelector<HTMLElement>(`.${cls('fab', prefix)}`);
      const menu = this.querySelector<HTMLElement>(`.${cls('fab-menu', prefix)}`);
      if (!trigger || !menu) return;
      const { direction, offset } = this;
      const onOpenChange = (detail: OpenDetail) => this.dispatchEvent(new CustomEvent('openchange', { detail }));
      this._disposers.push(installPolyfills(), enhanceFabMenu(trigger, { menu, direction, offset, onOpenChange, prefix }));
    }
  };
}

/** Registers `<mn-fab-menu>`. */
export const defineFabMenu = (options?: DefineOptions): string => define('fab-menu', createFabMenu, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-fab-menu': MoniFabMenuElement;
  }
}
