/**
 * Computes exact M3 Expressive Compose FAB Menu per-item stagger delays in milliseconds.
 * Reference vector for count=6:
 *   open=true  -> [114, 114, 81, 60, 43, 26]
 *   open=false -> [0, 26, 43, 60, 81, 114]
 */
export function computeFabMenuStagger(count: number, open: boolean): number[] {
  if (count <= 0) return [];
  if (count === 1) return [0];

  const w = Math.sqrt(800);
  const crossing = (remaining: number): number => {
    if (remaining >= count) return 0;
    let low = 0;
    let high = 1;
    for (let i = 0; i < 40; i++) {
      const mid = (low + high) / 2;
      if (count * (1 + w * mid) * Math.exp(-w * mid) > remaining) low = mid;
      else high = mid;
    }
    return high * 1000;
  };

  const end = Math.floor(crossing(1));
  const delays: number[] = [];
  for (let i = 0; i < count; i++) {
    const rem = open ? Math.max(i, 1) : count - i;
    delays.push(Math.min(Math.ceil(crossing(rem)), end));
  }
  return delays;
}
