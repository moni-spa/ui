/**
 * Compatibility adapter exporting legacy Advanced Component page IDs backed by the new
 * `docs/src/docs/` 4-tab component catalog.
 * Keeps `docs/lab.html` and `tests/lab.test.ts` 100% compatible.
 */

import { resolveRoute } from './docs/registry.ts';
import { renderComponentPage } from './docs/templates.ts';
import type { DocPageDef } from './ui-helpers.ts';

function wrapComponentAlias(id: string, group: DocPageDef['group']): DocPageDef {
  const resolved = resolveRoute(`#${id}`);
  if (resolved.kind === 'component') {
    const c = resolved.component;
    return {
      id,
      title: c.title,
      group,
      icon: c.icon,
      summary: c.summary,
      keywords: c.keywords,
      render: (ctx) => renderComponentPage(c, resolved.tab, ctx),
      mount: c.mount ? (el, ctx) => c.mount!(el, resolved.tab, ctx) : undefined,
    };
  }
  throw new Error(`Expected component route for legacy alias "${id}".`);
}

export const ADVANCED_PAGES: DocPageDef[] = [
  wrapComponentAlias('sliders-v2', 'Componentes'),
  wrapComponentAlias('pickers', 'Componentes'),
  wrapComponentAlias('carousel-swipe', 'Componentes'),
  wrapComponentAlias('combobox-search', 'Componentes'),
  wrapComponentAlias('media-wavy', 'Componentes'),
  wrapComponentAlias('extras', 'Herramientas'),
];
