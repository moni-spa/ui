/**
 * Draws the shared parts with React. Nothing here needs the browser, so what has no behavior can be drawn in
 * server components and sends no code to the page.
 */
import { cls, dataAttr } from '@moni-labs/ui';
import {
  type Content,
  type Draw,
  type ElementBinding,
  handlerOf,
  type Memory,
  type NodeAttributes,
  type Part,
  withDefaults,
} from '@moni-labs/ui-elements/frameworks';
import {
  cloneElement,
  createElement,
  type CSSProperties,
  type ElementType,
  forwardRef,
  Fragment,
  isValidElement,
  type ReactNode,
  type Ref,
  version,
} from 'react';
import { Busy } from './busy.ts';

export type Props = Readonly<Record<string, unknown>>;
/** Gives the component that draws a web component. */
export type HostOf = (binding: ElementBinding) => ElementType;

/** Attributes that React calls by another name. */
const NAMES: Readonly<Record<string, string>> = {
  autocomplete: 'autoComplete',
  colspan: 'colSpan',
  enterkeyhint: 'enterKeyHint',
  for: 'htmlFor',
  // React 18 complains about the new name, and 19 about the old one
  popovertarget: Number.parseInt(version, 10) < 19 ? 'popovertarget' : 'popoverTarget',
  tabindex: 'tabIndex',
};

const join = (...texts: unknown[]): string | undefined => texts.filter(Boolean).join(' ') || undefined;
const prefixed = (names: string | undefined): string | undefined => names?.split(' ').map((name) => cls(name)).join(' ');

function attributesFor({ class: names, data, main: _main, box: _box, ...html }: NodeAttributes): Record<string, unknown> {
  const attributes: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(data ?? {})) {
    if (value !== undefined && value !== null && value !== false) attributes[dataAttr(name)] = value === true ? '' : value;
  }
  for (const [name, value] of Object.entries(html)) {
    if (value !== undefined && value !== null) attributes[NAMES[name] ?? name] = value;
  }
  if (names) attributes.className = prefixed(names);
  return attributes;
}

const OWN = new WeakMap<object, Set<string>>();
function ownNames(part: Part<object>): Set<string> {
  let names = OWN.get(part);
  if (!names) {
    const lists: (readonly string[] | undefined)[] = [part.text, part.flags, part.objects, part.slots, part.events?.map(handlerOf)];
    OWN.set(part, (names = new Set(lists.flatMap((list) => list ?? []))));
  }
  return names;
}

/** Draws a part: its own props say how, and everything else goes to its main node. */
export function draw<Own extends object>(
  part: Part<Own>,
  given: Props,
  ref: Ref<never> | null,
  id: string,
  hostOf?: HostOf,
  memory?: Memory,
): ReactNode {
  const { as, className, style, children, ...others } = withDefaults(part as Part<Props>, given) as Props & {
    as?: ElementType;
    className?: string;
    style?: CSSProperties;
    children?: ReactNode;
  };
  const names = ownNames(part as Part<object>);
  const own: Record<string, unknown> = {};
  const rest: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(others)) (names.has(name) ? own : rest)[name] = value;
  // Whatever comes in `as` is a link, even if it calls its address by another name
  if (as && as !== 'button' && names.has('href')) own.href ??= null;

  const h = (tag: string | ElementBinding, attributes: NodeAttributes, ...inside: Content[]): ReactNode => {
    const props = attributesFor(attributes);
    let type = typeof tag === 'string' ? (tag as ElementType) : hostOf!(tag);
    if (attributes.main) {
      const describedBy = join(props['aria-describedby'], rest['aria-describedby']);
      Object.assign(props, rest, { ref });
      if (describedBy) props['aria-describedby'] = describedBy;
      if (as) type = as;
    }
    if (part.boxed ? attributes.box : attributes.main) {
      if (className) props.className = join(props.className, className);
      if (style) props.style = { ...(props.style as object | undefined), ...style };
    }
    return createElement(type, props, ...(inside as ReactNode[]));
  };
  const more = {
    part: (inner: Part<object>, props: Props, ...inside: ReactNode[]) => {
      const { class: classes, ...given } = props as Props & { class?: string };
      const all = { ...given, className: prefixed(classes), children: inside.length > 1 ? createElement(Fragment, null, ...inside) : inside[0] };
      return draw(inner, all, null, '', hostOf);
    },
    group: (...nodes: ReactNode[]) => createElement(Fragment, null, ...nodes),
    // What a server sends may not be here yet: then `live` finishes the job in the page
    extend: (node: Content, attributes: Props) => (isValidElement(node) ? cloneElement(node, attributesFor(attributes)) : node),
    busy: () => createElement(Busy),
    given: { ...rest, value: rest.value ?? rest.defaultValue },
  };
  return part.draw(Object.assign(h, more) as unknown as Draw, { ...own, children } as unknown as Own, id, memory as Memory<never>) as ReactNode;
}

/** The component of a part without behavior. */
export function component(part: Part<never>, hostOf?: HostOf): unknown {
  const Component = forwardRef<never, Props>((props, ref) => draw(part, props, ref, '', hostOf));
  Component.displayName = part.name;
  return Component;
}
