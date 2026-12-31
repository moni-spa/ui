/** Listeners with the type of each event, for example `addEventListener('change', (e) => e.detail.value)`. */
export interface Emits<Events extends object> {
  addEventListener<K extends keyof Events & string>(
    type: K,
    listener: (event: Events[K]) => unknown,
    options?: boolean | AddEventListenerOptions,
  ): void;
}
