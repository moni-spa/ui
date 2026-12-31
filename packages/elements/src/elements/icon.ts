import { createIconElement } from '@moni-labs/ui';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';

/** `<mn-icon>`: one of the registered icons, drawn as SVG. */
export type MoniIconElement = HTMLElement & {
  /** Name of the icon in the registry. */
  name: string;
  /** Pixels on each side. */
  size: number;
  /** Text for screen readers. Without it the icon is only decoration. */
  label: string | null;
  /** Looks the other way in languages that are written from right to left. */
  flipRtl: boolean;
};

export function createIcon(prefix: string): new () => MoniIconElement {
  return class extends baseElement(prefix) {
    static override props = { name: '', size: 24, label: String, flipRtl: false };

    declare name: string;
    declare size: number;
    declare label: string | null;
    declare flipRtl: boolean;

    protected setup(): void {
      this.style.display = 'inline-flex';
      this.style.alignItems = 'center';
      this.style.justifyContent = 'center';
      const svg = createIconElement(this.name, { size: this.size || 24, label: this.label ?? undefined, flipRtl: this.flipRtl });
      if (svg) this.replaceChildren(svg);
    }
  };
}

/** Registers `<mn-icon>`. */
export const defineIcon = (options?: DefineOptions): string => define('icon', createIcon, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-icon': MoniIconElement;
  }
}
