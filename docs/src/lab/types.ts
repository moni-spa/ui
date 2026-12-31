import type { WindowSizeClass } from '@moni-labs/ui';
import type { ThemeContrast, ThemeVariant } from '@moni-labs/ui-theme';
import type { KnobDef, KnobValues } from '../workbench/types.ts';

export type ToolMode = 'interact' | 'pan' | 'inspect';
export type StudioTheme = 'dark' | 'light';
export type PreviewMode = 'all' | 'interactive' | 'matrix';
export type LabMotionMode = 'expressive' | 'standard' | 'reduced';
export type QaOverlayMode = 'none' | 'boxes' | 'touch';
export type TextScale = '1' | '1.25' | '1.5' | '2';
export type MotionSpeed = '1' | '0.5' | '0.25' | '0.1';
export type VisionSimMode = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';
export type SafeAreaPreset = 'none' | 'iphone-portrait' | 'android' | 'landscape-notch';

export interface CameraState {
  x: number;
  y: number;
  zoom: number;
}

export interface ArtboardOverride {
  scheme?: 'light' | 'dark';
  dir?: 'ltr' | 'rtl';
  contrast?: ThemeContrast;
  density?: '0' | '-1' | '-2' | '-3';
  textScale?: TextScale;
}

export interface ArtboardConfig {
  id: string;
  label: string;
  width: number;
  height: number;
  autoHeight: boolean;
  deviceChrome: boolean;
  override?: ArtboardOverride;
}

export interface DevicePreset {
  readonly id: string;
  readonly label: string;
  readonly width: number;
  readonly height: number;
  readonly category: 'phone' | 'tablet' | 'desktop';
  readonly windowClass: WindowSizeClass;
}

export interface MatrixPreset {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly artboards: readonly Omit<ArtboardConfig, 'id'>[];
}

export interface ColumnGridConfig {
  enabled: boolean;
  autoM3: boolean;
  columns: number;
  margin: number;
  gutter: number;
  color: string;
  opacity: number;
}

export interface SpacingGridConfig {
  enabled: boolean;
  step: number;
  color: string;
  opacity: number;
}

export interface BaselineGridConfig {
  enabled: boolean;
  step: number;
  color: string;
  opacity: number;
}

export interface GridSettings {
  visible: boolean;
  rulers: boolean;
  pixelGrid: boolean;
  keylines: boolean;
  snapToGrid: boolean;
  snapStep: number;
  columns: ColumnGridConfig;
  spacing: SpacingGridConfig;
  baseline: BaselineGridConfig;
}

export interface RulerGuide {
  id: string;
  axis: 'x' | 'y';
  position: number;
}

export interface BoxSpacing {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface RectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ContrastInfo {
  ratio: number;
  fg: string;
  bg: string;
  largeText: boolean;
  passesAA: boolean;
  passesAAA: boolean;
}

export interface FocusStop {
  index: number;
  selector: string;
  rect: RectBox;
  label: string;
}

export interface InspectedElement {
  selector: string;
  tagName: string;
  classes: string[];
  rect: RectBox;
  margin: BoxSpacing;
  border: BoxSpacing;
  padding: BoxSpacing;
  typography: {
    fontFamily: string;
    fontSize: string;
    lineHeight: string;
    fontWeight: string;
    letterSpacing: string;
  };
  colors: {
    color: string;
    backgroundColor: string;
    borderColor: string;
  };
  contrast?: ContrastInfo;
  borderRadius: string;
  boxShadow: string;
  display: string;
  position: string;
  touchTarget: {
    interactive: boolean;
    width: number;
    height: number;
    passes: boolean;
    viaPseudo: boolean;
  };
  aria: Record<string, string>;
  textPreview: string;
}

export type AuditIssueSeverity = 'error' | 'warning' | 'info';
export type AuditIssueCategory =
  | 'overflow'
  | 'touch-target'
  | 'text-clip'
  | 'contrast'
  | 'a11y'
  | 'overlap'
  | 'typography'
  | 'layout'
  | 'motion';

export interface AuditIssue {
  id: string;
  severity: AuditIssueSeverity;
  category: AuditIssueCategory;
  title: string;
  detail: string;
  selector: string;
  rect: RectBox;
}

export interface AuditReport {
  viewportWidth: number;
  viewportHeight: number;
  scrollWidth: number;
  scrollHeight: number;
  overflowX: number;
  windowSizeClass: WindowSizeClass;
  componentCount: number;
  interactiveCount: number;
  score: number;
  summary: Record<AuditIssueCategory, number>;
  focusOrder: FocusStop[];
  issues: AuditIssue[];
  timestamp: number;
}

export interface BatchQaRow {
  storyId: string;
  title: string;
  category: string;
  width: number;
  scheme: 'light' | 'dark';
  score: number;
  errors: number;
  warnings: number;
  overflowX: number;
  issues: AuditIssue[];
}

export interface GlobalThemeState {
  seed: string;
  variant: ThemeVariant;
  scheme: 'light' | 'dark';
  contrast: ThemeContrast;
  motion: LabMotionMode;
  motionSpeed: MotionSpeed;
  dir: 'ltr' | 'rtl';
  density: '0' | '-1' | '-2' | '-3';
  textScale: TextScale;
  vision: VisionSimMode;
  overlay: QaOverlayMode;
  safeArea: SafeAreaPreset;
  forcedColors: boolean;
  stateMatrix: boolean;
  prefixPreview: 'mn' | 'acme';
}

export interface WorkbenchStorySummary {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly description: string;
  readonly fullBleed?: boolean;
  readonly knobs?: readonly KnobDef[];
}

export interface WorkbenchSyncPayload {
  comp?: string;
  mode?: PreviewMode;
  knobs?: KnobValues;
  seed?: string;
  variant?: ThemeVariant;
  scheme?: 'light' | 'dark';
  contrast?: ThemeContrast;
  motion?: LabMotionMode;
  motionSpeed?: MotionSpeed;
  dir?: 'ltr' | 'rtl';
  density?: '0' | '-1' | '-2' | '-3';
  textScale?: TextScale;
  overlay?: QaOverlayMode;
  safeArea?: SafeAreaPreset;
  forcedColors?: boolean;
  stateMatrix?: boolean;
  prefixPreview?: 'mn' | 'acme';
}

export interface LiveAnimationInfo {
  name: string;
  target: string;
  durationMs: number;
  currentTimeMs: number;
  playState: string;
}

export interface FrameProbeResult {
  frameMs: number;
  domNodes: number;
  runningAnimations: number;
}

export interface WorkbenchBridgeHandle {
  stories: readonly WorkbenchStorySummary[];
  select: (id: string, syncUrl?: boolean) => void;
  setGlobals: (opts: Partial<Record<string, string>>) => void;
  syncLabState: (payload: WorkbenchSyncPayload) => void;
  getEventLog: () => string[];
  getContentHeight: () => number;
  runAudit: () => AuditReport;
  inspectAt: (x: number, y: number) => InspectedElement | null;
  scrollRectIntoView: (rect: RectBox) => void;
  setScroll?: (y: number) => void;
  getStageHtml?: () => string;
  getLiveAnimations?: () => LiveAnimationInfo[];
  scrubAnimations?: (ratio: number) => void;
  replayAnimations?: () => void;
  simulateLateUpgrade?: () => void;
  measureFrame?: () => Promise<FrameProbeResult>;
}
