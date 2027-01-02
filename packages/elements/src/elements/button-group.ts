import { type ButtonGroupDetail, enhanceButtonGroup, sel } from '@moni-labs/ui';
import { choiceElement, type ChoiceMembers } from '../choice.ts';
import { define, type DefineOptions } from '../define.ts';
import type { Emits } from '../types.ts';

/**
 * `<mn-button-group>`: buttons that go together. When they can be chosen it fires `change` with a
 * `ButtonGroupDetail`, and a form receives the `value` of the pressed ones.
 */
export type MoniButtonGroupElement = Emits<{
  /** A button has been pressed or released. */
  change: CustomEvent<ButtonGroupDetail>;
}> &
  HTMLElement &
  ChoiceMembers & {
    /** Separate buttons, or joined in one piece. */
    variant: 'standard' | 'connected' | null;
    /** Height of the buttons. */
    size: 'xs' | 's' | 'm' | 'l' | 'xl' | null;
    /** Corners of the buttons. */
    shape: 'round' | 'square' | null;
    /** In a row or in a column. */
    orientation: 'horizontal' | 'vertical' | null;
    /** Each button as wide as its text, or all sharing the width. */
    resizing: 'standard' | 'flexible' | null;
    /** A button stays pressed until another one is. With a `name` or a value it is so already. */
    selectable: boolean;
    /** Collapses buttons that do not fit into an automatic overflow menu. */
    overflow: boolean;
    /** Accessible label for the overflow trigger button. */
    overflowLabel: string | null;
  };

export const createButtonGroup = (prefix: string): (new () => MoniButtonGroupElement) =>
  choiceElement(prefix, {
    name: 'button-group',
    inner: sel('button', prefix),
    look: { variant: String, size: String, shape: String, orientation: String, resizing: String, overflow: false, overflowLabel: String },
    enhance: (host) => enhanceButtonGroup(host, { prefix }),
  }) as new () => MoniButtonGroupElement;

/** Registers `<mn-button-group>`. */
export const defineButtonGroup = (options?: DefineOptions): string => define('button-group', createButtonGroup, options);

declare global {
  interface HTMLElementTagNameMap {
    'mn-button-group': MoniButtonGroupElement;
  }
}
