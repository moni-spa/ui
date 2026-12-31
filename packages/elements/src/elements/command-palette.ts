import {
  cls,
  enhanceCommandPalette,
  installPolyfills,
  type CommandItem,
  type CommandPaletteHandle,
  type CommandPaletteDetail,
  type OpenDetail,
} from '@moni-labs/ui';
import { baseElement } from '../base.ts';
import { define, type DefineOptions } from '../define.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-command-palette>`: a box that finds the commands of a page, and opens with Ctrl + K or ⌘ K. It fires
 * `select` with a `CommandPaletteDetail`.
 */
export type MoniCommandPaletteElement = Emits<{
  /** A command has been chosen. */
  select: CustomEvent<CommandPaletteDetail>;
  /** It has opened or closed, also with the keys. */
  openchange: CustomEvent<OpenDetail>;
}> &
  HTMLElement & {
    /** Whether it is open. */
    open: boolean;
    /** Key that opens it with Ctrl, or with ⌘ on a Mac. With `false`, none. */
    shortcut: string;
    /** Text of the empty box. */
    placeholder: string;
    /** What it says when it finds nothing. */
    emptyText: string;
    /** What it offers. By default, the `[role="option"]` inside it. */
    items: readonly CommandItem[] | null;
    /** Opens it. */
    show(): void;
    /** Closes it. */
    close(): void;
  };

export function createCommandPalette(prefix: string): new () => MoniCommandPaletteElement {
  return class extends baseElement(prefix) {
    static override props = {
      open: false,
      shortcut: 'k',
      placeholder: '',
      emptyText: '',
    };

    declare open: boolean;
    declare shortcut: string;
    declare placeholder: string;
    declare emptyText: string;

    private _items: readonly CommandItem[] | null = null;
    private _handle: CommandPaletteHandle | null = null;

    get items(): readonly CommandItem[] | null {
      return this._items;
    }
    set items(next: readonly CommandItem[] | null) {
      this._items = next ? [...next] : null;
      if (this._handle && this._items) this._handle.setItems(this._items);
      else if (this._connected) this.rebuild();
    }

    show(): void {
      this.open = true;
    }
    close(): void {
      this.open = false;
    }

    protected setup(): void {
      this._disposers.push(installPolyfills());
      this.classList.add(cls('command-palette', prefix));
      const handle = enhanceCommandPalette(this, {
        shortcut: this.shortcut === 'false' ? false : this.shortcut || 'k',
        placeholder: this.placeholder || undefined,
        emptyText: this.emptyText || undefined,
        items: this._items ?? undefined,
        onOpenChange: ({ open }) => (this.open = open),
        prefix,
      });
      this._handle = handle;
      if (this.open) handle.open();
      this._disposers.push(() => {
        handle();
        this._handle = null;
      });
    }

    protected override update(name: string): void {
      if (name === 'open') {
        if (this.open) this._handle?.open();
        else this._handle?.close();
      } else {
        this.rebuild();
      }
    }
  };
}

/** Registers `<mn-command-palette>`. */
export const defineCommandPalette = (options?: DefineOptions): string =>
  define('command-palette', createCommandPalette, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-command-palette': MoniCommandPaletteElement;
  }
}
