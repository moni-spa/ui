/**
 * What every copy of the library has to agree on in a page, such as the one that an app bundles and the one that
 * another part of the page takes from a CDN.
 */
export function inPage<T>(name: string, make: () => T): T {
  const page = document as unknown as Record<symbol, T | undefined>;
  return (page[Symbol.for(`moni-ui ${name}`)] ??= make());
}

/** Something that the whole page shares: it is installed for the first one that asks for it, and leaves with the last. */
export function shared(name: string, install: () => () => void): () => () => void {
  return () => {
    if (typeof document === 'undefined') return () => {};
    const state = inPage(name, () => ({ users: 0, remove: () => {} }));
    if (state.users === 0) state.remove = install();
    state.users += 1;
    let released = false;
    return () => {
      if (released) return;
      released = true;
      state.users -= 1;
      if (state.users === 0) state.remove();
    };
  };
}
