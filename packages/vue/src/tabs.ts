/** Tabs for Vue: a row of names, each tied to its panel, with `v-model` support. */
import { tab, tabList, tabPanel, type TabListProps } from '@moni-labs/ui-elements/frameworks';
import {
  computed,
  defineComponent,
  h,
  inject,
  type InjectionKey,
  provide,
  ref,
  type Ref,
  useId,
} from 'vue';
import { clientComponent } from './client.ts';
import { callHandler, component } from './draw.ts';
import type { Fixed, GivenModel } from './types.ts';

interface TabGroup {
  group: string;
  value: Ref<string>;
  pick: (next: string) => void;
}
const TABS_KEY: InjectionKey<TabGroup> = Symbol('mn-tabs');

function useGroup(name: string): TabGroup {
  const group = inject(TABS_KEY, null);
  if (!group) throw new Error(`<${name}> goes inside <Tabs>`);
  return group;
}

export interface TabsProps extends Omit<GivenModel<string>, 'onUpdate:value'> {
  /** The tab that starts active, when the component keeps it by itself. */
  defaultValue?: string | undefined;
}

/** Ties each `Tab` of a `TabList` to the `TabPanel` with the same `value`. Supports `v-model`. */
export const Tabs = /* @__PURE__ */ defineComponent({
  name: 'Tabs',
  props: {
    modelValue: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    'onUpdate:modelValue': { type: [Function, Array], default: undefined },
  },
  setup(props, { slots }) {
    const group = useId();
    const own = ref(props.defaultValue ?? '');
    const active = computed(() => (props.modelValue !== undefined ? props.modelValue : own.value));
    provide(TABS_KEY, {
      group,
      value: active,
      pick(next) {
        if (next === active.value) return;
        own.value = next;
        callHandler(props['onUpdate:modelValue'], next);
      },
    });
    return () => slots.default?.();
  },
}) as unknown as Fixed<TabsProps, 'div'>;

/** The row of tabs, inside `Tabs`. */
export const TabList = /* @__PURE__ */ clientComponent(tabList) as Fixed<TabListProps, 'div'>;

const DrawnTab = /* @__PURE__ */ component(tab);
const DrawnPanel = /* @__PURE__ */ component(tabPanel);

export interface TabProps {
  /** The same as the one of its panel. */
  value: string;
  /** It shows, but cannot be chosen. */
  disabled?: boolean | undefined;
}

/** One of the tabs. An icon can go before its text. */
export const Tab = /* @__PURE__ */ defineComponent({
  name: 'Tab',
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
    disabled: { type: Boolean, default: undefined },
  },
  setup(props, { attrs, slots }) {
    const { group, value, pick } = useGroup('Tab');
    return () => {
      const { onClick, ...rest } = attrs;
      const press = (event: MouseEvent) => {
        callHandler(onClick, event);
        if (!event.defaultPrevented) pick(props.value);
      };
      return h(
        DrawnTab,
        { ...rest, value: props.value, disabled: props.disabled, group, active: value.value === props.value, onClick: press },
        slots,
      );
    };
  },
}) as unknown as Fixed<TabProps, 'button'>;

export interface TabPanelProps {
  /** The same as the one of its `Tab`. */
  value: string;
}

/** What shows with the `Tab` of the same `value`. */
export const TabPanel = /* @__PURE__ */ defineComponent({
  name: 'TabPanel',
  inheritAttrs: false,
  props: {
    value: { type: String, required: true },
  },
  setup(props, { attrs, slots }) {
    const { group, value } = useGroup('TabPanel');
    return () => h(DrawnPanel, { ...attrs, value: props.value, group, active: value.value === props.value }, slots);
  },
}) as unknown as Fixed<TabPanelProps, 'div'>;
