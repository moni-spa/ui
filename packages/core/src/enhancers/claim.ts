import { inPage } from '../shared.ts';

type Owners = Map<string, 'page' | (() => void)>;
/** Who looks after each behavior of an element: the page, or how to undo it when it was set up on its own. */
const everyone = () => inPage('owners', () => new WeakMap<HTMLElement, Owners>());
let onItsOwn = false;

/**
 * Asks to look after a behavior of an element, and says whether it can. Nobody else can until it is released, except
 * the page: a call of its own, with its options, takes the place of what `enhanceAll()` or the autoloader set up.
 */
export function claim(el: HTMLElement, key: string): boolean {
  const all = everyone();
  const owners: Owners = all.get(el) ?? new Map();
  all.set(el, owners);
  const owner = owners.get(key);
  if (owner && (onItsOwn || owner === 'page')) return false;
  if (typeof owner === 'function') owner();
  owners.set(key, 'page');
  return true;
}

export function release(el: HTMLElement, key: string): void {
  everyone().get(el)?.delete(key);
}

/** Sets up an element that the page can still set up later with its options. Returns how to undo it. */
export function enhanceOnItsOwn(el: HTMLElement, enhance: () => () => void): () => void {
  const before = new Set(everyone().get(el)?.keys());
  onItsOwn = true;
  let dispose: (() => void) | undefined;
  try {
    dispose = enhance();
  } finally {
    onItsOwn = false;
  }
  const undo = () => {
    dispose?.();
    dispose = undefined;
  };
  const owners = everyone().get(el);
  for (const key of owners?.keys() ?? []) if (!before.has(key)) owners!.set(key, undo);
  return undo;
}
