/**
 * @moni-labs/ui-elements/base — What every element shares.
 *
 * The classes are built when an element is registered, not when these files load: that way the package can
 * be imported on a server, where `HTMLElement` does not exist.
 */
import { dataAttr } from '@moni-labs/ui';
import { kebabCase, paintAtOnce } from '@moni-labs/ui/internal';

/**
 * The default value of an attribute, or only its type when it has none. What is only on or off is on when it is
 * written, and off with `"false"`: that is how one that is on by default is turned off.
 */
export type PropType = string | number | boolean | typeof String | typeof Number;

/**
 * With this attribute an element waits: a framework that drew the page on a server takes it off once it has
 * recognized its own HTML, and only then the element adds what it needs. It is a protocol that other web
 * components follow too.
 */
export const DEFER_HYDRATION = 'defer-hydration';

/** An element that sets itself up on entering the page and cleans up on leaving it. */
export declare abstract class BaseElement extends HTMLElement {
  /** Attributes of the element, each with a property of the same name. */
  static props: Readonly<Record<string, PropType>>;
  static get observedAttributes(): string[];
  /** Undo what `setup` did. */
  protected _disposers: Array<() => void>;
  protected _connected: boolean;
  connectedCallback(): void;
  disconnectedCallback(): void;
  attributeChangedCallback(name: string, before: string | null, now: string | null): void;
  protected abstract setup(): void;
  /** An attribute has changed. By default everything is set up again. */
  protected update(name: string): void;
  protected cleanup(): void;
  protected rebuild(): void;
  /** Copies attributes to the `data-mn-*` ones that the styles read. */
  protected reflect(...names: string[]): void;
  /** Number in an attribute, or `undefined` without it. */
  protected numberIn(name: string): number | undefined;
}

export function baseElement(prefix: string): typeof BaseElement {
  abstract class Base extends HTMLElement {
    static props: Readonly<Record<string, PropType>> = {};

    /** Read once, when the element is registered: a good moment to add the properties. */
    static get observedAttributes(): string[] {
      const attributes = Object.entries(this.props).map(([prop, type]) => {
        const attr = kebabCase(prop);
        if (!(prop in this.prototype)) {
          Object.defineProperty(this.prototype, prop, {
            configurable: true,
            enumerable: true,
            get(this: HTMLElement) {
              const text = this.getAttribute(attr);
              if (typeof type === 'boolean') return text === null ? type : text !== 'false';
              if (text === null) return typeof type === 'function' ? null : type;
              return typeof type === 'number' || type === Number ? Number(text) : text;
            },
            set(this: HTMLElement, value: unknown) {
              const isFlag = typeof type === 'boolean';
              if (isFlag ? Boolean(value ?? type) === type : value === null || value === undefined) this.removeAttribute(attr);
              else this.setAttribute(attr, value === true ? '' : String(isFlag ? Boolean(value) : value));
            },
          });
        }
        return attr;
      });
      return [...attributes, DEFER_HYDRATION];
    }

    _disposers: Array<() => void> = [];
    _connected = false;

    connectedCallback(): void {
      if (this.hasAttribute(DEFER_HYDRATION)) return;
      // Properties given before the element was registered hide the ones of the class
      for (const prop of Object.keys((this.constructor as typeof Base).props)) {
        if (!Object.hasOwn(this, prop)) continue;
        const self = this as unknown as Record<string, unknown>;
        const value = self[prop];
        delete self[prop];
        self[prop] = value;
      }

      paintAtOnce(this, prefix);
      this._connected = true;
      this.setup();
      if (document.readyState === 'loading') {
        // Registered before the page was parsed: the content of the element is still to come
        const onParsed = () => this.rebuild();
        document.addEventListener('DOMContentLoaded', onParsed, { once: true });
        this._disposers.push(() => document.removeEventListener('DOMContentLoaded', onParsed));
      }
    }

    disconnectedCallback(): void {
      this._connected = false;
      this.cleanup();
    }

    attributeChangedCallback(name: string, before: string | null, now: string | null): void {
      if (name === DEFER_HYDRATION) {
        if (now === null && this.isConnected && !this._connected) this.connectedCallback();
      } else if (this._connected && before !== now) this.update(name);
    }

    abstract setup(): void;

    update(_name: string): void {
      this.rebuild();
    }

    cleanup(): void {
      for (const dispose of this._disposers.splice(0)) dispose();
    }

    rebuild(): void {
      if (!this._connected) return;
      this.cleanup();
      this.setup();
    }

    reflect(...names: string[]): void {
      for (const name of names) {
        const value = this.getAttribute(name);
        if (value === null || value === 'false') this.removeAttribute(dataAttr(name, prefix));
        else this.setAttribute(dataAttr(name, prefix), value);
      }
    }

    numberIn(name: string): number | undefined {
      const text = this.getAttribute(name);
      return text === null || text === '' || Number.isNaN(Number(text)) ? undefined : Number(text);
    }
  }

  return Base as unknown as typeof BaseElement;
}
