import { onBeforeUnmount, ref, type Ref, watch, type WatchSource } from 'vue';

/**
 * Runs any behavior of `@moni-labs/ui` on a template ref, and undoes it when the element leaves:
 * `const tree = useEnhancer<HTMLUListElement>(enhanceTree)` → `<ul ref="tree" class="mn-tree">`.
 * Pass `deps` to restart when reactive values change.
 */
export function useEnhancer<Element extends HTMLElement>(
  enhance: (el: Element) => (() => void) | void,
  deps?: WatchSource | readonly WatchSource[],
): Ref<Element | null> {
  const target = ref<Element | null>(null) as Ref<Element | null>;
  let undo: (() => void) | void;

  const stop = () => {
    undo?.();
    undo = undefined;
  };

  const sources: WatchSource[] = [() => target.value];
  if (deps !== undefined) {
    if (Array.isArray(deps)) sources.push(...deps);
    else sources.push(deps as WatchSource);
  }

  watch(
    sources,
    ([el]) => {
      stop();
      if (el instanceof HTMLElement) undo = enhance(el as Element);
    },
    { flush: 'post' },
  );

  onBeforeUnmount(stop);
  return target;
}
