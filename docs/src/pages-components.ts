/**
 * Compatibility adapter exporting legacy Component & Prefix Lab page IDs backed by the new
 * `docs/src/docs/` 4-tab component pages and Desarrollar section.
 * Keeps `docs/lab.html` and `tests/lab.test.ts` 100% compatible.
 */

import { resolveRoute } from './docs/registry.ts';
import { renderComponentPage } from './docs/templates.ts';
import type { DocPageDef } from './ui-helpers.ts';

function wrapAlias(id: string, group: DocPageDef['group']): DocPageDef {
  const resolved = resolveRoute(`#${id}`);
  if (resolved.kind === 'doc') {
    const p = resolved.page;
    return {
      id,
      title: p.title,
      group,
      icon: p.icon,
      summary: p.summary,
      keywords: p.keywords,
      render: p.render,
      mount: p.mount,
    };
  }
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
  throw new Error(`Unable to resolve legacy alias "${id}".`);
}

export const COMPONENT_PAGES: DocPageDef[] = [
  wrapAlias('buttons', 'Componentes'),
  wrapAlias('fabs-toolbars', 'Componentes'),
  wrapAlias('fields', 'Componentes'),
  wrapAlias('selection', 'Componentes'),
  wrapAlias('navigation', 'Componentes'),
  wrapAlias('containment', 'Componentes'),
  wrapAlias('overlays', 'Componentes'),
  wrapAlias('progress', 'Componentes'),
  wrapAlias('prefix-lab', 'Herramientas'),
];
