import { cls, dataAttr, M3E_SHAPES, type M3EShapeName } from '@moni-labs/ui';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';

/** `<mn-shape>`: one of the 35 expressive shapes. */
export type MoniShapeElement = HTMLElement & {
  /** Name of the shape. */
  shape: M3EShapeName;
  /** Any CSS length. */
  size: string | null;
  /** Turns slowly. */
  spin: boolean;
};

export function createShape(prefix: string): new () => MoniShapeElement {
  return class extends baseElement(prefix) {
    static override props = { shape: 'soft-burst', size: String, spin: false };

    declare shape: M3EShapeName;
    declare size: string | null;
    declare spin: boolean;

    protected setup(): void {
      this.classList.add(cls('shape', prefix));
      this.classList.toggle(cls('shape-spin', prefix), this.spin);
      if (this.shape in M3E_SHAPES) this.setAttribute(dataAttr('shape', prefix), this.shape);
      this.style.setProperty('--_size', this.size ?? '');
    }
  };
}

/** Registers `<mn-shape>`. */
export const defineShape = (options?: DefineOptions): string => define('shape', createShape, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-shape': MoniShapeElement;
  }
}
