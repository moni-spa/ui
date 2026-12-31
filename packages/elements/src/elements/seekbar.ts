import { cls, dataAttr, enhanceSeekbar, type SeekbarDetail } from '@moni-labs/ui';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-seekbar>`: how far a song or a video has played. It fires `input` while seeking and `change` on
 * letting go, both with a `SeekbarDetail`.
 */
export type MoniSeekbarElement = Emits<{
  /** The handle moves. */
  input: CustomEvent<SeekbarDetail>;
  /** The handle has been released. */
  change: CustomEvent<SeekbarDetail>;
}> &
  HTMLElement & {
    /** Position, in seconds. */
    value: number;
    /** Length, in seconds. */
    max: number;
    /** Part already downloaded, in seconds. */
    buffered: number | null;
    /** Without `for`, the wave moves while this is on. */
    playing: boolean;
    /** Color of the played part. */
    color: 'primary' | 'secondary' | 'tertiary' | 'error' | null;
    /** `id` of the `<audio>` or `<video>` to follow and control. */
    for: string | null;
  };

export function createSeekbar(prefix: string): new () => MoniSeekbarElement {
  const valueAttr = dataAttr('value', prefix);

  return class extends baseElement(prefix) {
    static override props = { value: 0, max: 180, buffered: Number, playing: false, color: String, for: String };

    declare max: number;
    declare buffered: number | null;
    declare playing: boolean;
    declare color: 'primary' | 'secondary' | 'tertiary' | 'error' | null;
    declare for: string | null;

    get value(): number {
      return Number(this.getAttribute(valueAttr) ?? this.getAttribute('value') ?? 0);
    }
    set value(value: number) {
      this.setAttribute(this._connected ? valueAttr : 'value', String(value));
    }

    protected setup(): void {
      this.classList.add(cls('seekbar', prefix));
      this.reflect('max', 'buffered', 'playing', 'color');
      // Set up again, it stays where it was
      if (!this.hasAttribute(valueAttr)) this.reflect('value');
      const id = this.for;
      const media = id ? (document.getElementById(id) as HTMLMediaElement | null) : null;
      this._disposers.push(enhanceSeekbar(this, { media, prefix }));
    }

    protected override update(name: string): void {
      if (name === 'for') this.rebuild();
      else this.reflect(name);
    }
  };
}

/** Registers `<mn-seekbar>`. */
export const defineSeekbar = (options?: DefineOptions): string => define('seekbar', createSeekbar, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-seekbar': MoniSeekbarElement;
  }
}
