import { cls, enhanceCarousel, type CarouselDetail, type CarouselHandle, type CarouselVariant } from '@moni-labs/ui';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';
import type { Emits } from '../types.ts';

/** `<mn-carousel>`: pictures or cards that slide past. It fires `change` with a `CarouselDetail`. */
export type MoniCarouselElement = Emits<{
  /** Another item is in front. */
  change: CustomEvent<CarouselDetail>;
}> &
  HTMLElement & {
    /** Position of the item in front. Setting it slides there, and fires no event. */
    index: number;
    /** Slides to an item, or jumps to it with `instant`. It fires `change` unless `silent`. */
    goTo(index: number, how?: { instant?: boolean; silent?: boolean }): void;
    /** How many items show at once and how large each one is. */
    variant: CarouselVariant;
    /** Slides to the sides or up and down. `vertical` is only for `fullscreen`. */
    orientation: 'horizontal' | 'vertical';
    /** After the last one comes the first. */
    loop: boolean;
    /** Scrolls endlessly in both directions, repeating items seamlessly. */
    infinite: boolean;
    /** Milliseconds between slides. Without it, it only moves when asked to. */
    autoplayMs: number | null;
    /** Width to aim for in the large items, in pixels. */
    itemWidth: number;
    /** Pixels between items. By default, 8, and 16 with `fullscreen`. */
    gap: number | null;
    /** How soon a flick stops: more is sooner. */
    friction: number;
    /** It moves with the trackpad, and with the wheel and Shift. By default, it does. */
    wheel: boolean;
  };

export function createCarousel(prefix: string): new () => MoniCarouselElement {
  return class extends baseElement(prefix) {
    static override props = {
      index: 0,
      variant: 'multi-browse',
      orientation: 'horizontal',
      loop: false,
      infinite: false,
      autoplayMs: Number,
      itemWidth: 280,
      gap: Number,
      friction: 2.6,
      wheel: true,
    };

    declare variant: CarouselVariant;
    declare orientation: 'horizontal' | 'vertical';
    declare loop: boolean;
    declare infinite: boolean;
    declare autoplayMs: number | null;
    declare itemWidth: number;
    declare gap: number | null;
    declare friction: number;
    declare wheel: boolean;

    private _handle: CarouselHandle | null = null;

    private _index: number | null = null;

    get index(): number {
      return this._handle?.getIndex() ?? this._index ?? this.numberIn('index') ?? 0;
    }
    set index(index: number) {
      this._index = Number(index);
      this._handle?.goTo(this._index, { silent: true });
    }
    goTo(index: number, how?: { instant?: boolean; silent?: boolean }): void {
      this._handle?.goTo(index, how);
    }

    protected setup(): void {
      this.classList.add(cls('carousel', prefix));
      this.reflect('variant', 'orientation');
      const { variant, orientation, loop, infinite, itemWidth, friction, wheel } = this;
      const [autoplayMs, gap] = [this.autoplayMs ?? undefined, this.gap ?? undefined];
      const index = this._index ?? this.numberIn('index') ?? 0;
      const handle = enhanceCarousel(this, { variant, orientation, index, loop, infinite, autoplayMs, itemWidth, gap, friction, wheel, prefix });
      this._handle = handle;
      this._disposers.push(() => {
        // Set up again, it stays where it was
        this._index = handle.getIndex();
        handle();
        this._handle = null;
      });
    }

    protected override update(name: string): void {
      if (name === 'index') this.index = this.numberIn('index') ?? 0;
      else this.rebuild();
    }
  };
}

/** Registers `<mn-carousel>`. */
export const defineCarousel = (options?: DefineOptions): string => define('carousel', createCarousel, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-carousel': MoniCarouselElement;
  }
}
