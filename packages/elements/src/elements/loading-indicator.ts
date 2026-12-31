import { cls, enhanceLoadingIndicator } from '@moni-labs/ui';
import { getLabels } from '@moni-labs/ui/internal';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';

/** `<mn-loading-indicator>`: a shape that keeps changing during short waits. */
export type MoniLoadingIndicatorElement = HTMLElement & {
  /** Inside a tinted circle. */
  contained: boolean;
  /** How wide it is, from 24 to 240 px: any CSS length. */
  size: string | null;
  /** Text for screen readers. By default, the one of the language in use. */
  label: string | null;
};

export function createLoadingIndicator(prefix: string): new () => MoniLoadingIndicatorElement {
  return class extends baseElement(prefix) {
    static override props = { contained: false, size: String, label: String };

    declare contained: boolean;
    declare size: string | null;
    declare label: string | null;

    protected setup(): void {
      this.classList.add(cls('loading-indicator', prefix));
      if (this.label !== null) this.setAttribute('aria-label', this.label);
      this.syncLook();
      this._disposers.push(enhanceLoadingIndicator(this, { prefix }));
    }

    protected override update(name: string): void {
      if (name === 'label') this.setAttribute('aria-label', this.label ?? getLabels().loading);
      else this.syncLook();
    }

    private syncLook(): void {
      this.reflect('contained');
      this.style.setProperty('--_size', this.size ?? '');
    }
  };
}

/** Registers `<mn-loading-indicator>`. */
export const defineLoadingIndicator = (options?: DefineOptions): string =>
  define('loading-indicator', createLoadingIndicator, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-loading-indicator': MoniLoadingIndicatorElement;
  }
}
