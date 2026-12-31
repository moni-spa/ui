'use client';

/** Tabs: a row of names, each with its panel. */
import { tab, tabList, tabPanel, type TabListProps } from '@moni-labs/ui-elements/frameworks';
import {
  type ComponentPropsWithRef,
  createContext,
  createElement,
  type ElementType,
  forwardRef,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  useContext,
  useId,
  useMemo,
  useState,
} from 'react';
import { clientComponent } from './client.ts';
import { component } from './draw.ts';
import type { Fixed } from './types.ts';

interface Group {
  group: string;
  value: string;
  pick: (value: string) => void;
}
const TabsContext = /* @__PURE__ */ createContext<Group | null>(null);

function useGroup(name: string): Group {
  const group = useContext(TabsContext);
  if (!group) throw new Error(`<${name}> goes inside <Tabs>`);
  return group;
}

export type TabsProps = {
  /** A `TabList` and the panels. */
  children?: ReactNode;
  /** Another tab is active: it gives the `value` of its panel. */
  onValueChange?: ((value: string) => void) | undefined;
} & (
  | {
      /** The active tab, when the page keeps it. */
      value: string;
      defaultValue?: undefined;
    }
  | {
      /** The tab that starts active, when the component keeps it by itself. */
      defaultValue: string;
      value?: undefined;
    }
);

/** Ties each `Tab` of a `TabList` to the `TabPanel` with the same `value`. It draws nothing on its own. */
export function Tabs({ value, defaultValue, onValueChange, children }: TabsProps): ReactElement {
  const group = useId();
  const [own, setOwn] = useState(defaultValue ?? '');
  const active = value ?? own;
  const context = useMemo<Group>(
    () => ({
      group,
      value: active,
      pick(next) {
        if (next === active) return;
        setOwn(next);
        onValueChange?.(next);
      },
    }),
    [group, active, onValueChange],
  );
  return createElement(TabsContext.Provider, { value: context }, children);
}

/** The row of tabs, inside `Tabs`. */
export const TabList = /* @__PURE__ */ clientComponent(tabList) as Fixed<TabListProps, 'div'>;

interface TabOwnProps {
  /** The same as the one of its panel. */
  value: string;
}
type Rest<Tag extends 'button' | 'div'> = Omit<ComponentPropsWithRef<Tag>, 'value'>;

const DrawnTab = /* @__PURE__ */ component(tab) as ElementType;
const DrawnPanel = /* @__PURE__ */ component(tabPanel) as ElementType;

/** One of the tabs. An icon can go before its text. */
export const Tab = /* @__PURE__ */ forwardRef<HTMLButtonElement, TabOwnProps & Omit<Rest<'button'>, 'ref'>>(({ onClick, ...props }, ref) => {
  const { group, value, pick } = useGroup('Tab');
  const press = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (!event.defaultPrevented) pick(props.value);
  };
  return createElement(DrawnTab, { ...props, ref, group, active: value === props.value, onClick: press });
});
Tab.displayName = 'Tab';

/** What shows with the `Tab` of the same `value`. */
export const TabPanel = /* @__PURE__ */ forwardRef<HTMLDivElement, TabOwnProps & Omit<Rest<'div'>, 'ref'>>((props, ref) => {
  const { group, value } = useGroup('TabPanel');
  return createElement(DrawnPanel, { ...props, ref, group, active: value === props.value });
});
TabPanel.displayName = 'TabPanel';
