import { assertValidPrefix, getPrefix, tagName } from '@moni-labs/ui';

export interface DefineOptions {
  /** Prefix of the tag. By default the configured one: `mn` gives `<mn-switch>`. */
  prefix?: string;
}

/**
 * Registers an element and returns its tag. It can be called again without harm, and does nothing on a
 * server.
 */
export function define(
  key: string,
  create: (prefix: string) => CustomElementConstructor,
  options: DefineOptions = {},
): string {
  const prefix = assertValidPrefix(options.prefix ?? getPrefix());
  const tag = tagName(key, prefix);
  if (typeof customElements !== 'undefined' && typeof HTMLElement !== 'undefined' && !customElements.get(tag)) {
    customElements.define(tag, create(prefix));
  }
  return tag;
}
