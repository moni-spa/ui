'use client';

/** Draws what needs the browser: the web components, and the parts with behavior. */
import { tagName } from '@moni-labs/ui';
import {
  attributesOf,
  bindElement,
  type Bound,
  bring,
  classOf,
  type ElementBinding,
  handlerOf,
  type Living,
  ownProps,
  type Part,
} from '@moni-labs/ui-elements/frameworks';
import {
  createElement,
  type ElementType,
  forwardRef,
  type ReactNode,
  type Ref,
  type RefCallback,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import { component, draw, type Props } from './draw.ts';

/** Before the browser paints. A server has no such moment, and React 18 complains if it is asked for. */
const useCommit = typeof document === 'undefined' ? useEffect : useLayoutEffect;

/** A ref of ours that also fills the one of the page. */
function useBothRefs<Element>(given: Ref<Element> | undefined): [RefObject<Element | null>, RefCallback<Element>] {
  const own = useRef<Element | null>(null);
  const both = useCallback(
    (el: Element | null) => {
      own.current = el;
      if (typeof given !== 'function') {
        if (given) (given as { current: Element | null }).current = el;
        return;
      }
      // Since React 19 a ref can say how to undo what it did
      const undo = given(el) as (() => void) | undefined;
      if (typeof undo !== 'function') return;
      return () => {
        own.current = null;
        undo();
      };
    },
    [given],
  );
  return [own, both];
}

/** What someone started on an element, for as long as it is the same one. */
interface Running<It> {
  el: HTMLElement;
  it: It;
}

/** The component that holds a web component. */
export function element(binding: ElementBinding, name: string): unknown {
  const own = new Set([...ownProps(binding), 'className', 'children']);
  const Component = forwardRef<HTMLElement, Props>((props, given) => {
    const [ref, both] = useBothRefs(given);
    const running = useRef<Running<Bound> | null>(null);
    const latest = useRef(props);
    const unsettled = useRef(false);
    const [, redraw] = useReducer((count: number) => count + 1, 0);
    // React writes these once: from then on the element takes care of its own attributes
    const [first] = useState(() => ({
      ...attributesOf(binding, props),
      class: classOf(binding, props.className),
      'defer-hydration': '',
    }));

    useCommit(() => {
      latest.current = props;
      const el = ref.current;
      if (!el) return;
      if (running.current?.el === el) {
        running.current.it.update(props);
        if (unsettled.current) running.current.it.settle();
      } else {
        running.current?.it.stop();
        const hear = (type: string, event: Event) => {
          (latest.current[handlerOf(type)] as ((event: Event) => void) | undefined)?.(event);
          if (type !== 'change' && !(type === 'openchange' && binding.model.includes('open'))) return;
          // If the page keeps the value it had, the element goes back to it, as React does with its controls
          unsettled.current = true;
          redraw();
        };
        running.current = { el, it: bindElement(el, binding, props, hear) };
      }
      unsettled.current = false;
    });
    useCommit(
      () => () => {
        running.current?.it.stop();
        running.current = null;
      },
      [],
    );

    const rest = Object.fromEntries(Object.entries(props).filter(([name]) => !own.has(name)));
    // Two children, so a lone text gets a node of its own: written as the content, it would take away what
    // the element adds to itself
    return createElement(tagName(binding.key), { ...rest, ...first, ref: both }, props.children as ReactNode, null);
  });
  Component.displayName = name;
  return Component;
}

const HOSTS = new WeakMap<ElementBinding, ElementType>();
/** The same component every time for a web component inside a part. */
function hostOf(binding: ElementBinding): ElementType {
  let host = HOSTS.get(binding);
  if (!host) HOSTS.set(binding, (host = element(binding, tagName(binding.key)) as ElementType));
  return host;
}

/** The component of a part that has behavior, or that holds a web component. */
export function clientComponent(part: Part<never>): unknown {
  if (!part.live && !part.remember) return component(part, hostOf);
  const Component = forwardRef<HTMLElement, Props>((props, given) => {
    const auto = useId();
    const [ref, both] = useBothRefs(given);
    const running = useRef<Running<Required<Living<never>>> | null>(null);
    const latest = useRef(props);
    const [now, set] = useState<unknown>(() => part.remember?.(props as never));
    const memory = { now, set };

    useCommit(() => {
      latest.current = props;
      const el = ref.current;
      if (el && running.current?.el === el) return running.current.it.update(props as never, memory as never);
      running.current?.it.stop();
      const hear = (type: string, event: Event) => (latest.current[handlerOf(type)] as ((event: Event) => void) | undefined)?.(event);
      running.current = el && { el, it: bring(part, el, props as never, hear, memory) };
    });
    useCommit(
      () => () => {
        running.current?.it.stop();
        running.current = null;
      },
      [],
    );
    return draw(part, props, both as Ref<never>, typeof props.id === 'string' ? props.id : auto, hostOf, memory);
  });
  Component.displayName = part.name;
  return Component;
}
