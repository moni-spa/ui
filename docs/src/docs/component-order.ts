/**
 * Order of the component lists, copied from the menu of m3.material.io: one alphabetical list
 * (by English name) where related components fold into a family. The components that the
 * official docs do not have go in a last group of their own.
 */

import type { ComponentDocDef } from './types.ts';

export type ComponentGroupId = 'buttons' | 'navigation' | 'other' | 'extras';

export interface ComponentGroup {
  readonly id: ComponentGroupId;
  readonly components: readonly ComponentDocDef[];
}

export type ComponentMenuEntry = ComponentDocDef | ComponentGroup;

const MENU: ReadonlyArray<string | { readonly id: ComponentGroupId; readonly slugs: readonly string[] }> = [
  'app-bars',
  'badges',
  { id: 'buttons', slugs: ['button-groups', 'buttons', 'extended-fabs', 'fab-menu', 'fabs', 'icon-buttons', 'split-buttons'] },
  'cards',
  'carousel',
  'checkbox',
  'chips',
  'date-time-pickers',
  'dialogs',
  'accordion-divider',
  'lists',
  'progress-indicators',
  'menus',
  { id: 'navigation', slugs: ['navigation-bar', 'navigation-drawer'] },
  'search',
  'sheets',
  'sliders',
  'snackbar',
  'switch',
  'tabs',
  'text-fields',
  'toolbars',
  'tooltips',
  { id: 'extras', slugs: ['avatar-callout', 'navigation-extras', 'combobox', 'command-palette', 'data-table', 'layout-containers', 'select', 'otp-input'] },
];

export const isComponentGroup = (entry: ComponentMenuEntry): entry is ComponentGroup => 'components' in entry;

/** Side menu: single components and folded families, in the official order. Empty families are left out. */
export function componentMenu(components: readonly ComponentDocDef[]): readonly ComponentMenuEntry[] {
  const bySlug = new Map(components.map((c) => [c.slug, c]));
  const pick = (slugs: readonly string[]) => slugs.flatMap((slug) => bySlug.get(slug) ?? []);
  return MENU.flatMap((slot): readonly ComponentMenuEntry[] => {
    if (typeof slot === 'string') return pick([slot]);
    const group = pick(slot.slugs);
    return group.length > 0 ? [{ id: slot.id, components: group }] : [];
  });
}

/** Catalog page: the families first and then all the other components, like the official overview. */
export function componentCatalog(components: readonly ComponentDocDef[]): readonly ComponentGroup[] {
  const menu = componentMenu(components);
  const groups = menu.filter(isComponentGroup);
  const other: ComponentGroup = { id: 'other', components: menu.filter((entry): entry is ComponentDocDef => !isComponentGroup(entry)) };
  return [...groups.filter((g) => g.id !== 'extras'), other, ...groups.filter((g) => g.id === 'extras')].filter(
    (g) => g.components.length > 0,
  );
}

export function sortComponents(components: readonly ComponentDocDef[]): readonly ComponentDocDef[] {
  return componentMenu(components).flatMap((entry) => (isComponentGroup(entry) ? entry.components : [entry]));
}
