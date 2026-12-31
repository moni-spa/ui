/** Types of the components: their own props, and the attributes of the HTML that they draw. */
import type { ComponentPropsWithRef, ElementType, HTMLAttributes, JSX, ReactElement, RefAttributes } from 'react';

export type Drawn = ReactElement | null;
type HtmlTag = keyof JSX.IntrinsicElements;
/** The props of the component win over the attributes of the same name. */
export type With<Own, Attributes> = Own & Omit<Attributes, keyof Own>;

/** One that always draws the same tag. */
export interface Fixed<Own, Tag extends HtmlTag> {
  (props: With<Own, ComponentPropsWithRef<Tag>>): Drawn;
  displayName?: string;
}

/** One that draws its tag, or the component in `as`. */
export interface Flexible<Own, Tag extends HtmlTag> {
  <As extends ElementType>(props: With<Own & { as: As }, ComponentPropsWithRef<As>>): Drawn;
  (props: With<Own & { as?: undefined }, ComponentPropsWithRef<Tag>>): Drawn;
  displayName?: string;
}

/** One that draws a button, a link with `href`, or the component in `as`: the link of a router, for example. */
export interface Press<Own> {
  <As extends ElementType>(props: With<Own & { as: As }, ComponentPropsWithRef<As>>): Drawn;
  (props: With<Own & { as?: undefined; href: string }, ComponentPropsWithRef<'a'>>): Drawn;
  (props: With<Own & { as?: undefined; href?: undefined }, ComponentPropsWithRef<'button'>>): Drawn;
  displayName?: string;
}

/** One that holds a web component. */
export interface Web<Own, Element extends HTMLElement> {
  (props: With<Own, HTMLAttributes<Element>> & RefAttributes<Element>): Drawn;
  displayName?: string;
}
