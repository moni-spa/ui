/**
 * Compatibility adapter exporting legacy Foundation page IDs (`overview`, `colors`,
 * `typography`, `shapes`, `motion`, `helpers`) backed by the new `docs/src/docs/` pages.
 * Keeps `docs/lab.html` and `tests/lab.test.ts` 100% compatible.
 */

import { resolveRoute } from './docs/registry.ts';
import type { DocPageDef } from './ui-helpers.ts';

function wrapDocAlias(id: string, group: DocPageDef['group']): DocPageDef {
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
  throw new Error(`Expected doc route for legacy alias "${id}".`);
}

export const FOUNDATION_PAGES: DocPageDef[] = [
  wrapDocAlias('overview', 'Inicio'),
  wrapDocAlias('colors', 'Fundamentos'),
  wrapDocAlias('typography', 'Fundamentos'),
  wrapDocAlias('shapes', 'Fundamentos'),
  wrapDocAlias('motion', 'Fundamentos'),
  wrapDocAlias('helpers', 'Fundamentos'),
];
