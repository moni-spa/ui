import { cls, enhanceLoadingIndicator, type LoadingIndicatorHandle } from '@moni-labs/ui';
import { getLabels } from '@moni-labs/ui/internal';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';

/** `<mn-loading-indicator>`: a shape that keeps changing during short waits, or morphs with `value`. */
export type MoniLoadingIndicatorElement = HTMLElement & {
  /** Inside a tinted circle. */
  contained: boolean;
  /** Determinate progress (`0` to `max`). Omit for indeterminate morphing. */
  value: number | null;
  /** Value at which determinate progress is complete. */
  max: number;
  /** How wide it is, from 24 to 240 px: any CSS length. */
  size: string | null;
  /** Text for screen readers. By default, the one of the language in use. */
  label: string | null;
};

export function createLoadingIndicator(prefix: string): new () => MoniLoadingIndicatorElement {
  return class extends baseElement(prefix) {
    static override props = { contained: false, value: Number, max: 100, size: String, label: String };

    declare contained: boolean;
    declare value: number | null;
    declare max: number;
    declare size: string | null;
    declare label: string | null;

    private _handle: LoadingIndicatorHandle | null = null;

    protected setup(): void {
      this.classList.add(cls('loading-indicator', prefix));
      if (this.label !== null) this.setAttribute('aria-label', this.label);
      this.syncLook();
      const handle = enhanceLoadingIndicator(this, { prefix });
      this._handle = handle;
      this._disposers.push(() => {
        handle();
        if (this._handle === handle) this._handle = null;
      });
    }

    protected override update(name: string): void {
      if (name === 'label') this.setAttribute('aria-label', this.label ?? getLabels().loading);
      else {
        this.syncLook();
        if (name === 'value' || name === 'max') this._handle?.setValue(this.value);
      }
    }

    private syncLook(): void {
      this.reflect('contained', 'value', 'max');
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
