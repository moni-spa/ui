'use client';

import { type DependencyList, type RefObject, useEffect, useRef } from 'react';

/**
 * Runs any behavior of `@moni-labs/ui` on an element, and undoes it when the element leaves:
 * `<ul ref={useEnhancer(enhanceTree)} className="mn-tree">`. With `deps`, it starts over when they change.
 */
export function useEnhancer<Element extends HTMLElement>(
  enhance: (el: Element) => (() => void) | void,
  deps: DependencyList = [],
): RefObject<Element | null> {
  const ref = useRef<Element | null>(null);
  useEffect(() => {
    const undo = ref.current ? enhance(ref.current) : undefined;
    return () => undo?.();
  }, deps);
  return ref;
}
