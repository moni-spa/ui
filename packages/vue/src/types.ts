/** Types of the Vue components: their own props, `v-model` updates, and the HTML attributes of what they draw. */
import type {
  AllowedComponentProps,
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  Component,
  ComponentCustomProps,
  DefineSetupFnComponent,
  HTMLAttributes,
  ImgHTMLAttributes,
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
  VNodeChild,
  VNodeProps,
} from 'vue';

export type VueNode = VNodeChild;
type BaseProps = VNodeProps & AllowedComponentProps & ComponentCustomProps;

type TagAttrs<Tag extends string> = Tag extends 'input'
  ? InputHTMLAttributes
  : Tag extends 'select'
    ? SelectHTMLAttributes
    : Tag extends 'textarea'
      ? TextareaHTMLAttributes
      : Tag extends 'img'
        ? ImgHTMLAttributes
        : HTMLAttributes;

/** What a link, a button or a `RouterLink` in `as` can take on top of the attributes of any tag. */
type OfOtherTags = Omit<AnchorHTMLAttributes & ButtonHTMLAttributes, keyof HTMLAttributes> & {
  to?: unknown;
  replace?: boolean | undefined;
};

/** The props of the component win over the attributes of the same name. */
type With<Own, Attributes> = Own & Omit<Attributes, keyof Own> & BaseProps & { [data: `data-${string}`]: unknown };

/** Marks prop keys that can also be provided as Vue named slots optional on `$props`. */
export type SlotOptional<Own, Keys extends keyof Own> = Omit<Own, Keys> & Partial<Pick<Own, Keys>>;

/** `v-model` prop and event for a single value. */
export type Model<Value> = {
  modelValue?: Value | undefined;
  'onUpdate:modelValue'?: ((value: Value) => void) | undefined;
};

/**
 * `v-model` of a value that comes back as it was given: a number or a text, or one of the few names that a page gives
 * it. Only the page knows which, so its `ref` can be as strict as it wants.
 */
export type GivenModel<Value> = {
  modelValue?: Value | undefined;
  'onUpdate:modelValue'?: ((value: any) => void) | undefined;
  'onUpdate:value'?: ((value: any) => void) | undefined;
};

/** `v-model` of what is chosen: one value, or the list of them with `multiple`. */
export type ChoiceModel = GivenModel<string | readonly string[]> & {
  'onUpdate:values'?: ((value: any) => void) | undefined;
};

/** `v-model` of what is on or off: a boolean, or the list that several of them share. */
export type CheckedModel = Omit<GivenModel<boolean | readonly unknown[]>, 'onUpdate:value'>;

/** Named `v-model:open` plus default `v-model` for dialogs, sheets and drawers. */
export type OpenModel = Model<boolean> & {
  'onUpdate:open'?: ((value: boolean) => void) | undefined;
};

/** One that always draws the same tag. */
export type Fixed<Own, Tag extends string, Extra = object> = DefineSetupFnComponent<
  With<Own & Extra, TagAttrs<Tag>>
>;

/** One that draws its tag, or the component/tag in `as`. */
export type Flexible<Own, Tag extends string, Extra = object> = DefineSetupFnComponent<
  With<Own & Extra & { as?: string | Component | undefined }, TagAttrs<Tag> & OfOtherTags>
>;

/** One that draws a button, a link with `href`, or the component/tag in `as` (such as `RouterLink`). */
export type Press<Own> = DefineSetupFnComponent<
  With<Own & { as?: string | Component | undefined; href?: string | undefined }, HTMLAttributes & OfOtherTags>
>;

/** One that holds a web component. */
export type Web<Own, Extra = object> = DefineSetupFnComponent<With<Own & Extra, HTMLAttributes>>;
