import { cls, dataAttr, enhanceTooltip, installPolyfills, type TooltipOptions } from '@moni-labs/ui';
import { nextId } from '@moni-labs/ui/internal';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';

/** `<mn-tooltip>`: what a control does, on hover, focus or press and hold. */
export type MoniTooltipElement = HTMLElement & {
  /** `plain` gives a name in a word or two. `rich` explains, with room for a title, a sentence and buttons. */
  variant: 'plain' | 'rich';
  /** `id` of the control. By default, the element right before. */
  for: string | null;
  /** Side of the control where it shows. */
  placement: NonNullable<TooltipOptions['placement']> | null;
  /** Pixels to the control. */
  offset: number;
  /** Milliseconds until it opens on hover. */
  openDelayMs: number;
  /** Milliseconds it stays once the pointer or the focus leave. */
  closeDelayMs: number;
  /** It opens when its button is pressed, and stays until the answer or a press outside. */
  persistent: boolean;
};

export function createTooltip(prefix: string): new () => MoniTooltipElement {
  const tooltipAttr = dataAttr('tooltip', prefix);

  return class extends baseElement(prefix) {
    static override props = {
      variant: 'plain',
      for: String,
      placement: String,
      offset: 4,
      openDelayMs: 350,
      closeDelayMs: 1500,
      persistent: false,
    };

    declare variant: 'plain' | 'rich';
    declare for: string | null;
    declare placement: NonNullable<TooltipOptions['placement']> | null;
    declare offset: number;
    declare openDelayMs: number;
    declare closeDelayMs: number;
    declare persistent: boolean;

    protected setup(): void {
      this.classList.add(cls('tooltip', prefix));
      this.reflect('variant');
      const trigger = this.for ? document.getElementById(this.for) : this.previousElementSibling;
      if (!(trigger instanceof HTMLElement)) return;
      this.id ||= nextId('tip-el', prefix);
      trigger.setAttribute(tooltipAttr, this.id);
      const { offset, openDelayMs, closeDelayMs, persistent } = this;
      const dispose = enhanceTooltip(trigger, {
        tooltip: this,
        placement: this.placement ?? undefined,
        offset,
        openDelayMs,
        closeDelayMs,
        persistent,
        prefix,
      });
      this._disposers.push(installPolyfills(), () => {
        dispose();
        if (trigger.getAttribute(tooltipAttr) === this.id) trigger.removeAttribute(tooltipAttr);
      });
    }
  };
}

/** Registers `<mn-tooltip>`. */
export const defineTooltip = (options?: DefineOptions): string => define('tooltip', createTooltip, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-tooltip': MoniTooltipElement;
  }
}
