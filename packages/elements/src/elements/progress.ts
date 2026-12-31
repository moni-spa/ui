import { cls, dataAttr, enhanceProgress } from '@moni-labs/ui';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';

/** `<mn-progress>`: a line or a ring that fills up, flat or wavy. */
export type MoniProgressElement = HTMLElement & {
  /** How much is done. Without it, the wait has no known end. */
  value: number | null;
  /** Value at which it is full. */
  max: number;
  /** What is ready beyond the value, like the part of a video already downloaded. Only in the flat line. */
  buffered: number | null;
  /** A line, or a ring. */
  variant: 'linear' | 'circular';
  /** Draws the full part as a wave. */
  wavy: boolean;
  /** Keeps moving, for waits with no known end. */
  indeterminate: boolean;
  /** A thicker line: 8 px instead of 4. */
  thick: boolean;
  /** How wide the ring is, from 24 to 240 px: any CSS length. What it draws grows with it. The line takes all the width it is given. */
  size: string | null;
  /** Writes the percentage. */
  showValue: boolean;
};

const LOOKS = ['progress', 'progress-wavy', 'progress-circular', 'progress-circular-wavy'];

export function createProgress(prefix: string): new () => MoniProgressElement {
  return class extends baseElement(prefix) {
    static override props = {
      value: Number,
      max: 100,
      buffered: Number,
      variant: 'linear',
      wavy: false,
      indeterminate: false,
      thick: false,
      size: String,
      showValue: false,
    };

    declare value: number | null;
    declare max: number;
    declare buffered: number | null;
    declare variant: 'linear' | 'circular';
    declare wavy: boolean;
    declare indeterminate: boolean;
    declare thick: boolean;
    declare size: string | null;
    declare showValue: boolean;

    protected setup(): void {
      const look = LOOKS[(this.variant === 'circular' ? 2 : 0) + (this.wavy ? 1 : 0)];
      for (const name of LOOKS) this.classList.toggle(cls(name, prefix), name === look);
      this.style.setProperty('--_size', this.size ?? '');
      this.sync();
      this._disposers.push(enhanceProgress(this, { prefix }));
    }

    protected override update(name: string): void {
      if (['variant', 'wavy', 'size'].includes(name)) this.rebuild();
      else this.sync();
    }

    private sync(): void {
      this.reflect('value', 'max', 'buffered');
      this.toggleAttribute(dataAttr('thick', prefix), this.thick);
      this.toggleAttribute(dataAttr('show-value', prefix), this.showValue);
      this.toggleAttribute(dataAttr('indeterminate', prefix), this.indeterminate || this.value === null);
    }
  };
}

/** Registers `<mn-progress>`. */
export const defineProgress = (options?: DefineOptions): string => define('progress', createProgress, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-progress': MoniProgressElement;
  }
}
