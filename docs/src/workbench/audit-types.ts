import type { WindowSizeClass } from '@moni-labs/ui';
import type { ThemeContrast, ThemeVariant } from '@moni-labs/ui-theme';
import type { KnobDef, KnobValues } from './types.ts';

export type PreviewMode = 'all' | 'interactive' | 'matrix';
export type WorkbenchMotionMode = 'expressive' | 'standard' | 'reduced';
export type QaOverlayMode = 'none' | 'boxes' | 'touch';
export type TextScale = '1' | '1.25' | '1.5' | '2';
export type MotionSpeed = '1' | '0.5' | '0.25' | '0.1';
export type SafeAreaPreset = 'none' | 'iphone-portrait' | 'android' | 'landscape-notch';

export const SAFE_AREA_INSETS = {
  none: { label: 'Sin Safe-Area', top: 0, bottom: 0, left: 0, right: 0 },
  'iphone-portrait': { label: 'iPhone Portrait (59/34)', top: 59, bottom: 34, left: 0, right: 0 },
  android: { label: 'Android Gesture (24/24)', top: 24, bottom: 24, left: 0, right: 0 },
  'landscape-notch': { label: 'Landscape Notch (48/21)', top: 0, bottom: 21, left: 48, right: 48 },
} as const;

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

export interface WorkbenchStorySummary {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly description: string;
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
  motion?: WorkbenchMotionMode;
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
  syncState: (payload: WorkbenchSyncPayload) => void;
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
