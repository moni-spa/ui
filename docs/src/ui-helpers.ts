/**
 * Compatibility facade re-exporting helpers from `docs/src/docs/templates.ts`
 * so legacy tooling/tests remain 100% compatible with the new multi-section docs architecture.
 */

import {
  bindTemplateInteractions,
  docHero,
  escapeHtml,
  formatCodeForPrefix,
  showcaseCard,
  syncAllCodeBlocks,
} from './docs/templates.ts';
import type { DocsContext } from './docs/types.ts';

export type { DocsContext };
export { escapeHtml, formatCodeForPrefix, syncAllCodeBlocks };

export interface DocPageDef {
  readonly id: string;
  readonly title: string;
  readonly group: 'Inicio' | 'Fundamentos' | 'Componentes' | 'Herramientas';
  readonly icon: string;
  readonly summary: string;
  readonly keywords: readonly string[];
  readonly render: (ctx: DocsContext) => string;
  readonly mount?: (container: HTMLElement, ctx: DocsContext) => void | (() => void);
}

export interface DemoCardOptions {
  id?: string;
  title: string;
  description?: string;
  preview: string;
  code: string;
  controls?: string;
  prefix?: string;
  centered?: boolean;
}

export function pageHeader(eyebrow: string, title: string, description = ''): string {
  return docHero(eyebrow, title, description);
}

export function demoCard(opts: DemoCardOptions): string {
  return showcaseCard(opts);
}

export function bindCopyButtons(container: HTMLElement, getPrefix: () => string): () => void {
  return bindTemplateInteractions(container, getPrefix, () => 'light');
}
