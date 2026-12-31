/**
 * happy-dom keeps every MutationObserver callback behind a `WeakRef` to an inline arrow function, so a
 * garbage collection in the middle of a test silently disconnects the observers. Browsers keep them alive
 * while the target exists; holding the reference strongly gives the tests that same behavior.
 */
class StrongRef<T extends object> {
  constructor(private readonly target: T) {}
  deref(): T {
    return this.target;
  }
}

globalThis.WeakRef = StrongRef as unknown as WeakRefConstructor;
