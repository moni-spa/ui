import type { CameraState } from './types.ts';

export const MIN_ZOOM = 0.15;
export const MAX_ZOOM = 8.0;
export const ZOOM_PRESETS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8] as const;

export function clampZoom(zoom: number): number {
  if (!Number.isFinite(zoom)) return 1;
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom * 1000) / 1000));
}

export function screenToWorld(camera: CameraState, screenX: number, screenY: number): { x: number; y: number } {
  return {
    x: (screenX - camera.x) / camera.zoom,
    y: (screenY - camera.y) / camera.zoom,
  };
}

export function worldToScreen(camera: CameraState, worldX: number, worldY: number): { x: number; y: number } {
  return {
    x: worldX * camera.zoom + camera.x,
    y: worldY * camera.zoom + camera.y,
  };
}

/**
 * Figma-accurate cursor-anchored zoom: the world point currently under (anchorScreenX, anchorScreenY)
 * remains at the exact same screen pixel after zooming.
 */
export function zoomAtPoint(
  camera: CameraState,
  targetZoom: number,
  anchorScreenX: number,
  anchorScreenY: number,
): CameraState {
  const nextZoom = clampZoom(targetZoom);
  const world = screenToWorld(camera, anchorScreenX, anchorScreenY);
  return {
    zoom: nextZoom,
    x: Math.round((anchorScreenX - world.x * nextZoom) * 100) / 100,
    y: Math.round((anchorScreenY - world.y * nextZoom) * 100) / 100,
  };
}

export function stepZoom(currentZoom: number, direction: 1 | -1): number {
  if (direction > 0) {
    const next = ZOOM_PRESETS.find((z) => z > currentZoom + 0.01);
    return clampZoom(next ?? currentZoom * 1.25);
  }
  for (let i = ZOOM_PRESETS.length - 1; i >= 0; i--) {
    if (ZOOM_PRESETS[i]! < currentZoom - 0.01) return ZOOM_PRESETS[i]!;
  }
  return clampZoom(currentZoom * 0.8);
}

export interface WorldBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/**
 * Fits a world bounding box nicely inside a viewport rectangle with comfortable margin (Shift+1 in Figma).
 */
export function fitBoundsToViewport(
  bounds: WorldBounds,
  viewportWidth: number,
  viewportHeight: number,
  padding = 48,
): CameraState {
  const bw = Math.max(1, bounds.maxX - bounds.minX);
  const bh = Math.max(1, bounds.maxY - bounds.minY);
  const availW = Math.max(80, viewportWidth - padding * 2);
  const availH = Math.max(80, viewportHeight - padding * 2);

  const rawZoom = Math.min(availW / bw, availH / bh, 1.0);
  const zoom = clampZoom(rawZoom);
  const centerX = bounds.minX + bw / 2;
  const centerY = bounds.minY + bh / 2;

  return {
    zoom,
    x: Math.round((viewportWidth / 2 - centerX * zoom) * 100) / 100,
    y: Math.round((viewportHeight / 2 - centerY * zoom) * 100) / 100,
  };
}

export interface RulerTick {
  worldPos: number;
  screenPos: number;
  major: boolean;
  label?: string;
}

const NICE_STEPS = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000] as const;

/**
 * Computes crisp Figma-style ruler ticks calibrated to an origin screen offset and current zoom.
 */
export function computeRulerTicks(
  zoom: number,
  originScreenPos: number,
  rulerLengthPx: number,
  minMajorSpacingPx = 64,
): { majorStep: number; minorStep: number; ticks: RulerTick[] } {
  const safeZoom = clampZoom(zoom);
  const targetWorldStep = minMajorSpacingPx / safeZoom;
  const majorStep = NICE_STEPS.find((s) => s >= targetWorldStep) ?? 2000;
  const subdivisions = majorStep % 4 === 0 ? 4 : majorStep >= 10 ? 5 : 2;
  const minorStep = majorStep / subdivisions;

  const worldStart = -originScreenPos / safeZoom;
  const worldEnd = (rulerLengthPx - originScreenPos) / safeZoom;
  const firstMinor = Math.floor(worldStart / minorStep) * minorStep;

  const ticks: RulerTick[] = [];
  const maxTicks = 600;
  let count = 0;

  for (let w = firstMinor; w <= worldEnd + minorStep && count < maxTicks; w += minorStep, count++) {
    const rounded = Math.round(w * 1000) / 1000;
    const screenPos = originScreenPos + rounded * safeZoom;
    if (screenPos < -2 || screenPos > rulerLengthPx + 2) continue;
    const rem = Math.abs(rounded % majorStep);
    const major = rem < 0.001 || Math.abs(rem - majorStep) < 0.001;
    ticks.push({
      worldPos: Math.round(rounded),
      screenPos,
      major,
      label: major ? String(Math.round(rounded)) : undefined,
    });
  }

  return { majorStep, minorStep, ticks };
}

export function snapValue(value: number, step: number, enabled: boolean): number {
  if (!enabled || step <= 1) return Math.round(value);
  return Math.round(value / step) * step;
}

export function snapToBreakpoints(
  value: number,
  breakpoints: readonly number[],
  thresholdPx = 10,
): { value: number; snappedTo: number | null } {
  for (const bp of breakpoints) {
    if (Math.abs(value - bp) <= thresholdPx) {
      return { value: bp, snappedTo: bp };
    }
  }
  return { value: Math.round(value), snappedTo: null };
}
