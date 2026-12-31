export type KnobDef =
  | {
      type: 'select';
      key: string;
      label: string;
      options: readonly string[];
      defaultValue: string;
    }
  | {
      type: 'boolean';
      key: string;
      label: string;
      defaultValue: boolean;
    }
  | {
      type: 'range';
      key: string;
      label: string;
      min: number;
      max: number;
      step?: number;
      defaultValue: number;
    }
  | {
      type: 'text';
      key: string;
      label: string;
      defaultValue: string;
    };

export type KnobValues = Record<string, string | boolean | number>;

export interface WorkbenchContext {
  readonly knobs: KnobValues;
  readonly mode: 'all' | 'interactive' | 'matrix';
  readonly log: (event: string) => void;
  readonly onCleanup: (fn: () => void) => void;
}

export interface ComponentStory {
  readonly id: string;
  readonly title: string;
  readonly category:
    | 'Escenas Responsive'
    | 'Acciones'
    | 'Contención'
    | 'Overlays'
    | 'Navegación'
    | 'Selección & Entradas'
    | 'Progreso & Media'
    | 'Pickers & Gestos'
    | 'Layout, Formas & Tema';
  readonly description: string;
  /** When true, renders edge-to-edge without outer stage padding in isolated/lab mode */
  readonly fullBleed?: boolean;
  readonly knobs?: readonly KnobDef[];
  /** Renders the customizable Interactive section */
  renderInteractive?: (host: HTMLElement, ctx: WorkbenchContext) => void;
  /** Renders the exhaustive All-Options Matrix section */
  renderMatrix: (host: HTMLElement, ctx: WorkbenchContext) => void;
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function section(title: string, note = '', zoomId?: string): HTMLElement {
  const el = document.createElement('section');
  el.className = 'wb-section';
  if (zoomId) el.setAttribute('data-qa-zoom', zoomId);
  el.innerHTML = `<div class="wb-section-head"><h2 class="wb-section-title">${escapeHtml(title)}</h2>${note ? `<span class="wb-section-note">${escapeHtml(note)}</span>` : ''}</div>`;
  return el;
}

export function cell(label: string, html: string, zoomId?: string): HTMLElement {
  const el = document.createElement('div');
  el.className = 'wb-cell';
  if (zoomId) el.setAttribute('data-qa-zoom', zoomId);
  el.innerHTML = `<span class="wb-cell-label">${label}</span><div class="wb-row">${html}</div>`;
  return el;
}

export function createPlaceholderImageDataUri(
  title: string,
  c1: string,
  c2: string,
  w = 640,
  h = 440,
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w * 0.78}" cy="${h * 0.25}" r="${h * 0.24}" fill="rgba(255,255,255,0.18)"/><circle cx="${w * 0.22}" cy="${h * 0.72}" r="${h * 0.3}" fill="rgba(0,0,0,0.14)"/><text x="${w / 2}" y="${h / 2}" text-anchor="middle" dominant-baseline="middle" fill="rgba(255,255,255,0.85)" font-family="system-ui,sans-serif" font-size="36" font-weight="600">${title}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
