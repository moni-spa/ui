/** Draws what needs the browser in Vue: the web components, and the parts with behavior. */
import { tagName } from '@moni-labs/ui';
import {
  attributesOf,
  bindElement,
  type Bound,
  bring,
  classOf,
  defaultOf,
  type ElementBinding,
  handlerOf,
  type Living,
  type Part,
} from '@moni-labs/ui-elements/frameworks';
import {
  type Component,
  type ComponentObjectPropsOptions,
  createCommentVNode,
  defineComponent,
  h,
  inject,
  nextTick,
  normalizeClass,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  shallowRef,
  ssrContextKey,
  useId,
  watch,
} from 'vue';
import { callHandler, component, draw, partProps, primaryModel, type Props, resolvePartProps, unwrapElement } from './draw.ts';

function elementProps(binding: ElementBinding): ComponentObjectPropsOptions {
  const defs: ComponentObjectPropsOptions = {};
  for (const name of binding.props) defs[name] = { default: undefined };
  for (const name of binding.flags) defs[name] = { type: Boolean, default: undefined };
  for (const name of binding.objects) defs[name] = { default: undefined };
  for (const name of binding.model) {
    defs[defaultOf(name)] = { default: undefined };
    defs[`onUpdate:${name}`] = { type: [Function, Array], default: undefined };
  }
  if (binding.model.length > 0) {
    defs.modelValue = { default: undefined };
    defs.modelModifiers = { default: undefined };
    defs['onUpdate:modelValue'] = { type: [Function, Array], default: undefined };
  }
  for (const name of binding.events) defs[handlerOf(name)] = { type: [Function, Array], default: undefined };
  return defs;
}

/** A list as it is now, to notice later what has changed in it. */
function snapshot(value: unknown): unknown {
  if (!Array.isArray(value)) return value;
  return value.map((item) => (item && typeof item === 'object' && !Array.isArray(item) ? { ...item } : item));
}

function coerceLike(raw: unknown, sample: unknown): unknown {
  if (typeof sample === 'number' && typeof raw === 'string' && raw !== '' && !raw.includes('/')) {
    const num = Number(raw);
    if (!Number.isNaN(num)) return num;
  }
  return raw;
}

/** Converts `attributesOf` boolean `true` flags into empty-string HTML boolean attributes for SSR. */
function ssrAttributesOf(binding: ElementBinding, props: Props): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [name, value] of Object.entries(attributesOf(binding, props))) {
    out[name] = value === true ? '' : value;
  }
  return out;
}

/** The Vue component that holds a web component. */
export function element(binding: ElementBinding, name: string): Component {
  /** `v-model` follows every step, as in a native box. */
  const isLive = ['slider', 'seekbar', 'otp-input', 'number-field'].includes(binding.key);

  return defineComponent({
    name,
    inheritAttrs: false,
    props: elementProps(binding),
    setup(rawProps, { attrs, slots, expose }) {
      const props = rawProps as Props;
      const elRef = ref<HTMLElement | null>(null);
      let bound: Bound | null = null;
      let unsettled = false;
      const isServer = typeof document === 'undefined' || inject(ssrContextKey, null) !== null;

      expose({
        get el() {
          return elRef.value;
        },
      });

      const effective = (): Record<string, unknown> => {
        const out: Record<string, unknown> = {};
        for (const list of [binding.props, binding.flags, binding.model.map(defaultOf)]) {
          for (const key of list) {
            if (props[key] !== undefined) out[key] = props[key];
          }
        }
        for (const key of binding.objects) if (props[key] !== undefined) out[key] = snapshot(props[key]);
        const primary = primaryModel(binding.model, props);
        if (primary && props.modelValue !== undefined && out[primary] === undefined) {
          out[primary] = props.modelValue;
        }
        const clsText = normalizeClass(attrs.class);
        if (clsText) out.className = clsText;
        return out;
      };

      const initial = effective();
      const initialClass = classOf(binding, initial.className);
      // On SSR, render every initial attribute for instant HTML; on client, `bindElement` owns all attributes so
      // Vue never force-patches `value` over an uncontrolled element on subsequent re-renders.
      const baseProps: Record<string, unknown> = {
        ...(isServer ? ssrAttributesOf(binding, initial) : {}),
        class: initialClass,
        'defer-hydration': '',
      };

      const sync = () => {
        const el = elRef.value;
        if (!el) return;
        const current = effective();
        if (bound) {
          bound.update(current);
          if (unsettled) bound.settle();
        } else {
          const hear = (type: string, event: Event) => {
            callHandler(props[handlerOf(type)], event);
            const isSettled = type === (binding.model.includes('open') ? 'openchange' : 'change');
            if ((isSettled || (isLive && type === 'input')) && binding.model.length > 0) {
              const target = el as unknown as Record<string, unknown>;
              for (const key of binding.model) {
                const updater = props[`onUpdate:${key}`];
                if (updater) callHandler(updater, coerceLike(target[key], props[key]));
              }
              const primary = primaryModel(binding.model, props);
              if (primary && props['onUpdate:modelValue']) {
                const asNumber = (props.modelModifiers as { number?: boolean } | undefined)?.number;
                callHandler(props['onUpdate:modelValue'], coerceLike(target[primary], asNumber ? 0 : props.modelValue));
              }
            }
            if (isSettled) {
              unsettled = true;
              nextTick(() => {
                if (bound && unsettled) {
                  bound.update(effective());
                  bound.settle();
                }
                unsettled = false;
              });
            }
          };
          bound = bindElement(el, binding, current, hear);
        }
        unsettled = false;
      };

      // `rows.value.push(row)` changes the list without giving a new one
      if (binding.objects.length > 0) watch(() => binding.objects.map((name) => props[name]), sync, { deep: true, flush: 'post' });
      onMounted(sync);
      onUpdated(sync);
      onBeforeUnmount(() => {
        bound?.stop();
        bound = null;
      });

      return () => {
        const { class: _class, ...rest } = attrs;
        // Second comment child prevents Vue from writing a lone text via `textContent`, preserving inner DOM
        return h(tagName(binding.key), { ...rest, ...baseProps, ref: elRef }, [slots.default?.(), createCommentVNode('')]);
      };
    },
  });
}

const HOSTS = new WeakMap<ElementBinding, Component>();
/** The same Vue wrapper every time for a web component inside a part. */
function hostOf(binding: ElementBinding): Component {
  let host = HOSTS.get(binding);
  if (!host) HOSTS.set(binding, (host = element(binding, tagName(binding.key))));
  return host;
}

/** The Vue component of a part that has behavior, or that holds a web component. */
export function clientComponent(part: Part<never>): Component {
  if (!part.live && !part.remember) return component(part, hostOf);

  return defineComponent({
    name: part.name,
    inheritAttrs: false,
    props: partProps(part as Part<object>),
    setup(rawProps, { attrs, slots, expose }) {
      const props = rawProps as Props;
      const auto = useId();
      const mainRef = ref<unknown>(null);
      let running: { el: HTMLElement; it: Required<Living<never>> } | null = null;
      // Captured during render so `onMounted` / `onUpdated` never invoke slot functions outside render
      let latestProps: unknown = {};
      const kept = shallowRef<unknown>(part.remember?.(props as never));
      const memory = () => ({ now: kept.value, set: (next: unknown) => (kept.value = next) });
      const hear = (type: string, event: Event) => {
        callHandler(props[handlerOf(type)], event);
        if (type !== (part.modelsOn ?? 'change')) return;
        const models = Object.entries(part.models ?? {});
        const primary = part.model ? undefined : primaryModel(Object.keys(part.models ?? {}), props);
        for (const [name, read] of models) {
          const value = (read as (detail: unknown) => unknown)((event as CustomEvent).detail);
          if (name === primary) callHandler(props['onUpdate:modelValue'], value);
          callHandler(props[`onUpdate:${name}`], value);
        }
      };

      expose({
        get el() {
          return unwrapElement(mainRef.value);
        },
      });

      const sync = () => {
        const el = unwrapElement(mainRef.value);
        if (el && running?.el === el) return running.it.update(latestProps as never, memory() as never);
        running?.it.stop();
        running = el && { el, it: bring(part, el, latestProps as never, hear, memory()) };
      };

      onMounted(sync);
      onUpdated(sync);
      onBeforeUnmount(() => {
        running?.it.stop();
        running = null;
      });

      return () => {
        const id = typeof attrs.id === 'string' ? attrs.id : auto;
        latestProps = resolvePartProps(part as Part<object>, props, slots);
        return draw(part, props, attrs, slots, mainRef, id, hostOf, memory());
      };
    },
  });
}
