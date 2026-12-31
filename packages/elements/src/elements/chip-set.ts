import { type ChipRemoveDetail, type ChipSetDetail, enhanceChipSet, sel } from '@moni-labs/ui';
import { choiceElement, type ChoiceMembers } from '../choice.ts';
import { define, type DefineOptions } from '../define.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-chip-set>`: chips that go together, to choose from them or to take them away. It fires `change` with a
 * `ChipSetDetail`, and a form receives the `value` of the chosen ones and of the ones that can be removed.
 */
export type MoniChipSetElement = Emits<{
  /** A chip has been chosen or left, or it has gone. */
  change: CustomEvent<ChipSetDetail>;
  /** The cross of a chip has been pressed. */
  remove: CustomEvent<ChipRemoveDetail>;
}> &
  HTMLElement &
  ChoiceMembers & {
    /** Its chips can be chosen. With a `name` or a value, or when any of them has `aria-pressed`, it is so already. */
    selectable: boolean;
  };

export const createChipSet = (prefix: string): (new () => MoniChipSetElement) =>
  choiceElement(prefix, {
    name: 'chip-set',
    inner: `${sel('chip', prefix)}, ${sel('chip-remove', prefix)}`,
    look: {},
    enhance: (host) => enhanceChipSet(host, { prefix }),
  }) as new () => MoniChipSetElement;

/** Registers `<mn-chip-set>`. */
export const defineChipSet = (options?: DefineOptions): string => define('chip-set', createChipSet, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-chip-set': MoniChipSetElement;
  }
}
