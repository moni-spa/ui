/** Runs `then` once something that has just closed is no longer seen. */
export function whenGone(el: Element, then: () => void): void {
  void Promise.allSettled((el.getAnimations?.() ?? []).map(({ finished }) => finished)).then(then);
}
