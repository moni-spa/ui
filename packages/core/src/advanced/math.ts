export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export function rubberBandOffset(distance: number, maxWidth: number, overshoot = 8): number {
  if (distance <= maxWidth || overshoot <= 0) return Math.min(distance, maxWidth);
  return maxWidth + overshoot * (1 - Math.exp((-(distance - maxWidth) * 0.4) / overshoot));
}
