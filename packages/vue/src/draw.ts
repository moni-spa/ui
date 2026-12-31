/**
 * Draws the shared parts with Vue. Nothing here needs the browser, so every static component renders cleanly
 * on a server and hydrates without extra runtime overhead.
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
  cloneVNode,
  Comment,
  type Component,
  type ComponentObjectPropsOptions,
  defineComponent,
  Fragment,
  h as createVNode,
  isVNode,
  ref,
  type Ref,
  type Slots,
  Text,
  type VNode,
  type VNodeArrayChildren,
} from 'vue';
import { Busy } from './busy.ts';

export type Props = Readonly<Record<string, unknown>>;
/** Gives the Vue component that draws a web component. */
export type HostOf = (binding: ElementBinding) => Component;

const join = (...texts: unknown[]): string | undefined => texts.filter(Boolean).join(' ') || undefined;
const prefixed = (names: string | undefined): string | undefined => names?.split(' ').map((name) => cls(name)).join(' ');

export function callHandler(handler: unknown, ...args: unknown[]): void {
  if (typeof handler === 'function') handler(...args);
  else if (Array.isArray(handler)) for (const fn of handler) if (typeof fn === 'function') fn(...args);
}

function mergeHandler(first: unknown, second: unknown): unknown {
  if (!first) return second;
  if (!second) return first;
  return (...args: unknown[]) => {
    callHandler(first, ...args);
    callHandler(second, ...args);
  };
}

function attributesFor({ class: names, data, main: _main, box: _box, ...html }: NodeAttributes): Record<string, unknown> {
  const attributes: Record<string, unknown> = {};
  for (const [name, value] of Object.entries(data ?? {})) {
    if (value !== undefined && value !== null && value !== false) attributes[dataAttr(name)] = value === true ? '' : value;
  }
  for (const [name, value] of Object.entries(html)) {
    if (value === undefined || value === null) continue;
    // Vue SSR omits boolean `false` on attributes unless stringified; ARIA booleans must stay `"true"` / `"false"`
    attributes[name] = typeof value === 'boolean' && name.startsWith('aria-') ? String(value) : value;
  }
  if (names) attributes.class = prefixed(names);
  return attributes;
}

/** A `v-if` that is off, or a `v-for` without anything to go through. */
const isNothing = (node: unknown): boolean =>
  isVNode(node)
    ? node.type === Comment || (node.type === Fragment && Array.isArray(node.children) && node.children.every(isNothing))
    : node === undefined || node === null || typeof node === 'boolean';

/** Reads a Vue slot, or nothing when it has nothing to show. */
export function slotContent(slot: (() => VNode[]) | undefined): Content {
  if (!slot) return undefined;
  const nodes = slot().filter((node) => !isNothing(node));
  if (nodes.length === 0) return undefined;
  return nodes.length === 1 ? nodes[0] : nodes;
}

/** What the plain `v-model` ties to: the first of the models or, when the page works with a list, `values`. */
export function primaryModel(models: readonly string[], props: Props): string | undefined {
  return models.includes('values') && (props.multiple || Array.isArray(props.modelValue)) ? 'values' : models[0];
}

function extendNode(node: Content, extra: Record<string, unknown>): Content {
  if (isVNode(node)) return cloneVNode(node, extra);
  if (Array.isArray(node)) {
    const index = node.findIndex((item) => isVNode(item) && item.type !== Comment && item.type !== Text);
    if (index === -1) return node;
    const copy = [...node];
    copy[index] = cloneVNode(copy[index] as VNode, extra);
    return copy;
  }
  return node;
}

/** Builds Vue runtime prop definitions for a shared part so boolean flags default to `undefined`. */
export function partProps(part: Part<object>): ComponentObjectPropsOptions {
  const defs: ComponentObjectPropsOptions = {
    as: { type: [String, Object, Function], default: undefined },
  };
  for (const name of part.text ?? []) {
    defs[name] = { type: name === 'inset' ? [Boolean, String] : undefined, default: undefined };
  }
  for (const name of part.flags ?? []) {
    defs[name] = { type: Boolean, default: undefined };
  }
  for (const name of part.objects ?? []) {
    defs[name] = { default: undefined };
  }
  for (const type of part.events ?? []) {
    defs[handlerOf(type)] = { type: [Function, Array], default: undefined };
  }
  for (const name of part.slots ?? []) {
    defs[name] = { default: undefined };
  }
  if (part.model) {
    defs.modelValue = { default: undefined };
    defs.modelModifiers = { default: undefined };
    defs['onUpdate:modelValue'] = { type: [Function, Array], default: undefined };
    if (part.model === 'open') defs['onUpdate:open'] = { type: [Function, Array], default: undefined };
  }
  const models = Object.keys(part.models ?? {});
  for (const name of models.length > 0 ? ['modelValue', ...models] : []) {
    defs[name] ??= { default: undefined };
    defs[`onUpdate:${name}`] = { type: [Function, Array], default: undefined };
  }
  return defs;
}

const ownNames = new WeakMap<Part<object>, ReadonlySet<string>>();
/** Whether a prop is one of the part's own. The rest are attributes and listeners for its main node. */
function isOwn(part: Part<object>, name: string): boolean {
  let names = ownNames.get(part);
  if (!names) ownNames.set(part, (names = new Set(Object.keys(partProps(part)))));
  return names.has(name);
}

/** Resolves the effective own props of a part (merging slots, `v-model`, and `configureMoni` defaults). */
export function resolvePartProps<Own extends object>(
  part: Part<Own>,
  props: Props,
  slots: Slots,
): Own & { children?: Content } {
  const own: Record<string, unknown> = {};
  for (const list of [part.text, part.flags, part.objects]) {
    for (const name of list ?? []) {
      if (props[name] !== undefined) own[name] = props[name];
    }
  }
  for (const name of (part.events ?? []).map(handlerOf)) {
    if (props[name]) own[name] = (event: Event) => callHandler(props[name], event);
  }
  for (const name of part.slots ?? []) {
    const fromSlot = slotContent(slots[name]);
    if (fromSlot !== undefined) own[name] = fromSlot;
    else if (props[name] !== undefined) own[name] = props[name];
  }
  if (part.model === 'open' && own.open === undefined && props.modelValue !== undefined) {
    own.open = Boolean(props.modelValue);
  }
  const primary = part.model ? undefined : primaryModel(Object.keys(part.models ?? {}), props);
  if (primary && own[primary] === undefined && props.modelValue !== undefined) own[primary] = props.modelValue;
  if (part.cells) own.cell = (key: string, row: unknown) => slotContent(slots[`cell-${key}`] && (() => slots[`cell-${key}`]!({ row })));
  const merged = withDefaults(part as Part<Record<string, unknown>>, own);
  const as = props.as;
  if (as && as !== 'button' && (part.text?.includes('href' as never) ?? false)) {
    merged.href ??= null;
  }
  return { ...merged, children: slotContent(slots.default) } as Own & { children?: Content };
}

/** Draws a part: its own props and slots say how, and everything else goes to its main node. */
export function draw<Own extends object>(
  part: Part<Own>,
  props: Props,
  attrs: Props,
  slots: Slots,
  mainRef: Ref<unknown> | null,
  id: string,
  hostOf?: HostOf,
  memory?: Memory,
): VNode {
  const resolved = resolvePartProps(part, props, slots);
  const { class: pageClass, style: pageStyle, ...rest } = attrs;
  const as = props.as as string | Component | undefined;
  const updateModel = props['onUpdate:modelValue'];
  const updateOpen = props['onUpdate:open'];

  const h = (tag: string | ElementBinding, attributes: NodeAttributes, ...inside: Content[]): VNode => {
    const isElement = typeof tag !== 'string';
    const nodeProps = attributesFor(attributes);
    let type: string | Component = isElement ? hostOf!(tag) : tag;

    if (attributes.main) {
      const describedBy = join(nodeProps['aria-describedby'], rest['aria-describedby']);
      for (const [key, value] of Object.entries(rest)) {
        nodeProps[key] = key.startsWith('on') ? mergeHandler(nodeProps[key], value) : value;
      }
      if (describedBy) nodeProps['aria-describedby'] = describedBy;
      if (mainRef) nodeProps.ref = mainRef;
      if (as) type = as;

      // Wire Vue `v-model` cleanly on native inputs, selects, checks, radios, switches, and modals
      if (part.model === 'value') {
        if (props.modelValue !== undefined) nodeProps.value = props.modelValue;
        if (updateModel) {
          const modifiers = (props.modelModifiers ?? {}) as Partial<Record<string, boolean>>;
          const eventKey = tag === 'select' || modifiers.lazy ? 'onChange' : 'onInput';
          nodeProps[eventKey] = mergeHandler(nodeProps[eventKey], (event: Event) => {
            const typed = (event.target as HTMLInputElement | HTMLSelectElement).value;
            const text = modifiers.trim ? typed.trim() : typed;
            const amount = modifiers.number ? Number.parseFloat(text) : Number.NaN;
            callHandler(updateModel, Number.isNaN(amount) ? text : amount);
          });
        }
      } else if (part.model === 'checked') {
        const isRadio = part.name === 'Radio' && rest.value !== undefined;
        // Several checkboxes with the same list: each one adds or takes off its `value`
        const list = Array.isArray(props.modelValue) ? props.modelValue : null;
        if (props.modelValue !== undefined) {
          nodeProps.checked = list ? list.includes(rest.value) : isRadio ? props.modelValue === rest.value : Boolean(props.modelValue);
        }
        if (updateModel) {
          nodeProps.onChange = mergeHandler(nodeProps.onChange, (event: Event) => {
            const target = event.target as HTMLInputElement;
            if (isRadio) {
              if (target.checked) callHandler(updateModel, rest.value);
            } else if (list) {
              const others = list.filter((item) => item !== rest.value);
              callHandler(updateModel, target.checked ? [...others, rest.value] : others);
            } else {
              callHandler(updateModel, target.checked);
            }
          });
        }
      } else if (part.model === 'open' && (updateOpen || updateModel)) {
        nodeProps.onClose = mergeHandler(nodeProps.onClose, () => {
          callHandler(updateOpen, false);
          callHandler(updateModel, false);
        });
      }
    }

    if (part.boxed ? attributes.box : attributes.main) {
      if (pageClass !== undefined) nodeProps.class = nodeProps.class ? [nodeProps.class, pageClass] : pageClass;
      if (pageStyle !== undefined) nodeProps.style = nodeProps.style ? [nodeProps.style, pageStyle] : pageStyle;
    }

    let flat = inside.filter((child) => child !== undefined && child !== null && child !== false) as VNodeArrayChildren;
    if (tag === 'select' && nodeProps.value !== undefined) {
      // A server has no `value` to write on a `<select>`: its chosen option is what says it
      const value = String(nodeProps.value);
      flat = flat.map((child) => (isVNode(child) && child.type === 'option' && String(child.props?.value) === value ? cloneVNode(child, { selected: true }) : child));
    }
    // As one text, and not as a list with one, Vue writes over what a behavior may have written there
    if (typeof type === 'string') return createVNode(type, nodeProps, flat.length === 1 && typeof flat[0] === 'string' ? flat[0] : flat);
    // Component children must be passed via a default slot function in Vue 3
    return createVNode(type, nodeProps, flat.length ? { default: () => flat } : undefined);
  };

  const more = {
    part: (inner: Part<object>, innerProps: Props, ...inside: Content[]) => {
      const { class: classes, ...given } = innerProps as Props & { class?: string };
      const innerAttrs: Record<string, unknown> = classes ? { class: prefixed(classes) } : {};
      const own: Record<string, unknown> = {};
      for (const [name, value] of Object.entries(given)) (isOwn(inner, name) ? own : innerAttrs)[name] = value;
      const flat = inside.filter((child) => child !== undefined && child !== null && child !== false);
      const innerSlots: Slots = flat.length ? { default: () => flat as VNode[] } : {};
      return draw(inner, own, innerAttrs, innerSlots, null, '', hostOf);
    },
    group: (...nodes: Content[]) => createVNode(Fragment, null, nodes.filter((n) => n !== undefined && n !== null && n !== false) as VNode[]),
    extend: (node: Content, attributes: NodeAttributes) => extendNode(node, attributesFor(attributes)),
    busy: () => createVNode(Busy),
    given: { ...rest, value: rest.value ?? rest.modelValue ?? rest.defaultValue ?? rest['default-value'] },
  };

  return part.draw(Object.assign(h, more) as unknown as Draw, resolved, id, memory as Memory<never>) as VNode;
}

/** Extracts the real DOM element from a template ref (whether raw element or child component instance). */
export function unwrapElement(value: unknown): HTMLElement | null {
  if (typeof HTMLElement !== 'undefined' && value instanceof HTMLElement) return value;
  if (value && typeof value === 'object') {
    if ('el' in value) {
      const inner = (value as { el: unknown }).el;
      if (typeof HTMLElement !== 'undefined' && inner instanceof HTMLElement) return inner;
    }
    if ('$el' in value) {
      const inner = (value as { $el: unknown }).$el;
      if (typeof HTMLElement !== 'undefined' && inner instanceof HTMLElement) return inner;
    }
  }
  return null;
}

/** The Vue component of a part without behavior. */
export function component(part: Part<never>, hostOf?: HostOf): Component {
  return defineComponent({
    name: part.name,
    inheritAttrs: false,
    props: partProps(part as Part<object>),
    setup(props, { attrs, slots, expose }) {
      const mainRef = ref<unknown>(null);
      expose({
        get el() {
          return unwrapElement(mainRef.value);
        },
      });
      return () => draw(part, props, attrs, slots, mainRef, '', hostOf);
    },
  });
}
