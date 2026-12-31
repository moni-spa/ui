/**
 * Capture-stage contracts shared by the isolated specimen page (`docs/capture.html`)
 * and the headless Playwright recorder (`scripts/capture-components.ts`).
 */

export type ZoomLevel = 'normal' | 'cerca' | 'muy-cerca';

export interface ZoomLevelDef {
  readonly id: ZoomLevel;
  readonly label: string;
  readonly factor: number;
  readonly hint: string;
}

/** Three magnification steps relative to the fitted `normal` framing. */
export const ZOOM_LEVELS: readonly ZoomLevelDef[] = [
  { id: 'normal', label: 'Normal', factor: 1, hint: 'Elemento completo centrado (~80% del cuadro)' },
  { id: 'cerca', label: 'Cerca', factor: 2, hint: '2× el encuadre normal sobre el punto focal' },
  { id: 'muy-cerca', label: 'Muy cerca', factor: 4, hint: '4× el encuadre normal sobre el punto focal (detalle fino)' },
];

/** Visual variants generated for every element × zoom. */
export type VariantId = 'clean' | 'xray' | 'reglas';

export interface VariantDef {
  readonly id: VariantId;
  readonly label: string;
  readonly hint: string;
}

export const CAPTURE_VARIANTS: readonly VariantDef[] = [
  { id: 'clean', label: 'Clean', hint: 'Elemento a secas, sin overlays (con interacciones)' },
  { id: 'xray', label: 'X-ray', hint: 'X-ray minimalista sin texto: contornos de cajas, ejes centrales y bbox de contenido' },
  { id: 'reglas', label: 'Reglas', hint: 'Reglas en px relativas al elemento, guías y HUD de medidas' },
];

/** What a box is, for its color and its place in the overlays. */
export type BoxKind = 'root' | 'icon' | 'control' | 'text' | 'box';

/** A measured part, in CSS px from the top left corner of the piece. */
export interface LayoutBoxModel {
  /** Order of the box: 0 is the piece itself. */
  index: number;
  depth: number;
  kind: BoxKind;
  name: string;
  tag: string;
  cls: string;
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  /** How far its center is from the center of the piece. */
  dx: number;
  dy: number;
  centered: boolean;
  /** From its edges to those of the piece: negative when it sticks out. */
  insets: { l: number; t: number; r: number; b: number };
  leaf: boolean;
  icon: boolean;
  /** Whether it is in the flow: only these count as content. */
  flow: boolean;
  /** Whether it is a piece of text, measured with a Range, and not an element. */
  virtual: boolean;
  annotated: boolean;
  /** Its number in the overlays; null when only its outline is drawn. */
  number: number | null;
}

export interface LayoutContentModel {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  dx: number;
  dy: number;
  centered: boolean;
  /** How many boxes make up the content. */
  count: number;
}

export interface LayoutModel {
  /** Top left corner of the piece in the 1920×1080 scene. */
  origin: { x: number; y: number };
  root: LayoutBoxModel;
  boxes: LayoutBoxModel[];
  annotated: LayoutBoxModel[];
  content: LayoutContentModel;
  tolerancePx: number;
}

/** What `manifest.json` keeps of each piece. */
export interface LayoutManifest {
  origin: { x: number; y: number };
  size: { width: number; height: number };
  tolerancePx: number;
  content: LayoutContentModel;
  /** `boxes[0]` is always the root (`index: 0`, `number: 0`). */
  boxes: LayoutBoxModel[];
}

/** A component family groups its individual elements (one specimen each). */
export interface FamilyDef {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly description: string;
}

/** Real-input interaction performed by Playwright while the 3 s take is being recorded. */
export type CaptureStep =
  /** `point` = optional [x, y] in 0..1 inside the target's bounding box (default center). */
  | { at: number; type: 'click'; target: string; hold?: number; point?: [number, number] }
  | { at: number; type: 'hover'; target: string; point?: [number, number] }
  | { at: number; type: 'move'; to: [number, number] }
  | { at: number; type: 'drag'; target: string; from: [number, number]; to: [number, number]; duration?: number }
  | { at: number; type: 'type'; text: string; delay?: number }
  | { at: number; type: 'key'; key: string }
  | { at: number; type: 'wheel'; target: string; deltaY?: number; deltaX?: number };

/**
 * ONE atomic element, mounted alone on the clean capture stage.
 * Every element of a family gets its own specimen → its own `normal`, `cerca` and `muy-cerca` clips.
 */
export interface Specimen {
  /** Unique slug: `family` for single-element families, `family-element` when the family has several. */
  readonly id: string;
  /** Family id (`FamilyDef.id`) this element belongs to. */
  readonly family: string;
  /** Short element/variant label inside the family (e.g. "Filled", "Small", "Off"). */
  readonly title: string;
  readonly category: string;
  readonly description: string;
  /** Bare markup of the SINGLE element mounted inside `#cap-content` (no docs/workbench chrome). */
  readonly html: string;
  /** Progressive enhancement + local listeners executed in the browser after mounting. */
  readonly setup?: (root: HTMLElement) => void;
  /** Selector(s) whose union defines the specimen bounds. Defaults to `#cap-content`. */
  readonly measure?: string;
  /** Focal point [x, y] in 0..1 within the measured bounds, used by `cerca` / `muy-cerca`. */
  readonly focus?: [number, number];
  /** CSS selector whose center anchors the zoomed levels (takes precedence over `focus`). */
  readonly focusSelector?: string;
  /** Optional [x, y] focal point used only by `muy-cerca` (defaults to the `cerca` anchor). */
  readonly deepFocus?: [number, number];
  /** Optional selector whose center anchors `muy-cerca` (defaults to the `cerca` anchor). */
  readonly deepFocusSelector?: string;
  /** Upper bound for the fitted `normal` scale (keeps tiny components from becoming abstract blobs). */
  readonly maxFit?: number;
  /** Timed real-input interactions (ms from take start) during every 3 s recording. */
  readonly steps?: readonly CaptureStep[];
}

/** Geometry snapshot exposed by the capture page. */
export interface CaptureGeometry {
  readonly rect: { x: number; y: number; width: number; height: number };
  readonly fitScale: number;
  readonly maxFit: number;
  readonly focus: [number, number];
  readonly zoom: ZoomLevel;
  readonly scale: number;
  readonly tx: number;
  readonly ty: number;
}

export interface CaptureBridge {
  readonly ready: boolean;
  readonly comp: string;
  readonly variant: VariantId;
  readonly world: { width: number; height: number };
  readonly specimens: ReadonlyArray<Pick<Specimen, 'id' | 'family' | 'title' | 'category' | 'description'>>;
  info: () => CaptureGeometry;
  layout: () => LayoutModel | null;
  setZoom: (level: ZoomLevel) => CaptureGeometry;
  resetCamera: () => void;
  state: () => Record<string, unknown>;
}
