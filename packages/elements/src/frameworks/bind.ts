/** How a framework drives a web component: what it writes on it, what it hears from it, and when. */
import { cls, installPress } from '@moni-labs/ui';
import { kebabCase } from '@moni-labs/ui/internal';
import { DEFER_HYDRATION } from '../base.ts';
import type { ElementKey } from '../index.ts';

/** What a framework needs to know about an element. */
export interface ElementBinding {
  /** `slider` */
  key: ElementKey;
  /** Registers it and gives its tag. */
  define: () => string;
  /** Class of the element, when it is always the same: the page of a server already looks right with it. */
  class?: string;
  /** Props that are also attributes. */
  props: readonly string[];
  /** The ones that are only on or off. */
  flags: readonly string[];
  /** Of these, the ones that are on until the page says otherwise. */
  on: readonly string[];
  /** The ones without an attribute: lists and functions. */
  objects: readonly string[];
  /** The ones that the user changes. */
  model: readonly string[];
  events: readonly string[];
}

type Props = Readonly<Record<string, unknown>>;

/** The event of an element, with the element in `currentTarget`. */
export type ElementEvent<Element extends HTMLElement, Type extends Event = Event> = Type & { readonly currentTarget: Element };

/** `value` → `defaultValue` */
export const defaultOf = (prop: string): string => `default${prop[0]!.toUpperCase()}${prop.slice(1)}`;
/** `change` → `onChange`, and `openchange` → `onOpenChange` */
export const handlerOf = (event: string): string => {
  const name = event.replace(/change$/, 'Change');
  return `on${name[0]!.toUpperCase()}${name.slice(1)}`;
};

/** Every prop that is not for the HTML element itself. */
export const ownProps = (binding: ElementBinding): string[] => [
  ...binding.props,
  ...binding.flags,
  ...binding.objects,
  ...binding.model.map(defaultOf),
  ...binding.events.map(handlerOf),
];

const isNothing = (value: unknown): value is null | undefined | false => value === undefined || value === null || value === false;

/** What is written for a prop, or `null` for nothing. What is on by default is turned off with `"false"`. */
const written = (binding: ElementBinding, name: string, value: unknown): string | true | null =>
  isNothing(value) && !(value === false && binding.on.includes(name)) ? null : value === true || String(value);

/** Attributes to start with, also on a server. What is only on or off comes as `true`. */
export function attributesOf(binding: ElementBinding, props: Props): Record<string, string | true> {
  const attributes: Record<string, string | true> = {};
  for (const name of [...binding.props, ...binding.flags]) {
    const text = written(binding, name, props[name] ?? props[defaultOf(name)]);
    if (text !== null) attributes[kebabCase(name)] = text;
  }
  return attributes;
}

const isPlain = (value: object): value is Props => {
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
};

/**
 * The same value for whoever looks at it: `30` and `'30'`, or two lists with the same items. A page that writes
 * its rows in the render gives a new list each time, and only one that says something else counts as new.
 */
export function same(a: unknown, b: unknown, depth = 0): boolean {
  if (a === b) return true;
  if (isNothing(a) || isNothing(b) || typeof a === 'function' || typeof b === 'function') return false;
  if (typeof a !== 'object' || typeof b !== 'object') return String(a) === String(b);
  // Whatever goes deeper is not data of these components, and it could go round in circles
  if (depth > 4) return false;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((item, i) => same(item, b[i], depth + 1));
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (!isPlain(a) || !isPlain(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((key) => key in b && same(a[key], b[key], depth + 1));
}

const classesOf = (text: unknown): string[] => (typeof text === 'string' ? text.split(/\s+/).filter(Boolean) : []);

export interface Bound {
  /** Writes what has changed. */
  update(props: Props): void;
  /** Shows again what the page says, when the user has changed it and the page has not followed. */
  settle(): void;
  stop(): void;
}

/**
 * Takes charge of an element that a framework has just put in the page: registers it, gives it its props
 * and lets it start. `className` can change without losing the classes that the element adds to itself.
 */
export function bindElement(
  el: HTMLElement,
  binding: ElementBinding,
  props: Props,
  hear: (type: string, event: Event) => void,
): Bound {
  const element = el as unknown as Record<string, unknown>;
  const attributes = [...binding.props, ...binding.flags];
  const leaf = binding.key === 'slider';
  // One that was hidden for a while, and comes back, keeps what the user did in it
  const isNew = el.hasAttribute(DEFER_HYDRATION);
  let current: Props = isNew ? props : {};

  binding.define();
  if (isNew) {
    for (const [name, value] of Object.entries(attributesOf(binding, props))) {
      el.setAttribute(name, value === true ? '' : value);
    }
    for (const name of binding.objects) {
      const value = props[name] ?? props[defaultOf(name)];
      if (!isNothing(value)) element[name] = value;
    }
    el.removeAttribute(DEFER_HYDRATION);
  }

  const listeners = binding.events.map((type) => {
    const listener = (event: Event) => {
      // What a framework has drawn, it takes away: the page says so with its own state
      if (type === 'remove') event.preventDefault();
      // The slider holds a native control; in the rest, one that comes from inside belongs to their content
      if (leaf || event.target === el) hear(type, event);
    };
    el.addEventListener(type, listener);
    return () => el.removeEventListener(type, listener);
  });
  const stopPress = installPress();

  /** The ones that the page gives win over the ones of the element. Both ends of a range go together. */
  const write = (names: readonly string[]) => {
    const wanted = names.filter((name) => current[name] !== undefined && !same(element[name] ?? '', current[name] ?? ''));
    const range = wanted.some((name) => name === 'valueStart' || name === 'valueEnd');
    if (range) element.value = `${current.valueStart ?? element.valueStart}/${current.valueEnd ?? element.valueEnd}`;
    else for (const name of wanted) element[name] = current[name] ?? '';
  };
  const settle = () => write(binding.model);
  // A form goes back to the first value, which may not be the one of the page any more
  const onReset = () => setTimeout(settle);
  if (binding.model.length > 0) el.ownerDocument.addEventListener('reset', onReset);

  const bound: Bound = {
    update(next) {
      const before = current;
      current = next;
      const changed = [...attributes, ...binding.objects].filter((name) => !same(next[name], before[name]));
      for (const name of changed) {
        const value = next[name];
        if (binding.model.includes(name)) continue;
        if (binding.objects.includes(name)) {
          element[name] = value ?? null;
          continue;
        }
        const text = written(binding, name, value);
        if (text === null) el.removeAttribute(kebabCase(name));
        else el.setAttribute(kebabCase(name), text === true ? '' : text);
      }
      write(binding.model.filter((name) => changed.includes(name)));
      if (next.className !== before.className) {
        const kept = classesOf(next.className);
        for (const name of classesOf(before.className)) if (!kept.includes(name)) el.classList.remove(name);
        el.classList.add(...kept);
      }
    },
    settle,
    stop() {
      for (const stop of listeners) stop();
      el.ownerDocument.removeEventListener('reset', onReset);
      stopPress();
    },
  };
  if (!isNew) bound.update(props);
  return bound;
}

/** Classes to start with. */
export const classOf = (binding: ElementBinding, className: unknown): string | undefined =>
  [binding.class && cls(binding.class), className].filter(Boolean).join(' ') || undefined;
