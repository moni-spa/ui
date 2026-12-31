/** The wavy line: 4 or 8 px thick, waves of 3 px every 40, and one of them per second. */
import { prefersReducedMotion } from '../a11y/index.ts';
import { cubicEasing, svgEl, WavyAmplitude, wavePath } from '../advanced/wave.ts';
import { cssVar, dataAttr, type EnhanceOptions, getPrefix } from '../prefix.ts';
import { claim, release } from './claim.ts';
import { animate, createGlide, followProgress, type ProgressState } from './progress-value.ts';

/** Where an end of the line is, in a wait with no known end: one turn takes 1750 ms, as in Compose. */
const endlessAt = (ms: number, delay: number, duration: number) =>
  cubicEasing(Math.max(0, Math.min(1, (ms - delay) / duration)), 0.3, 0, 0.8, 0.15);

export function wavyLine(el: HTMLElement, { prefix = getPrefix() }: EnhanceOptions = {}): () => void {
  if (!claim(el, 'progress')) return () => {};
  const layer = (name: string, color: string) =>
    svgEl('path', {
      [dataAttr(name, prefix)]: '',
      fill: 'none',
      stroke: `var(${cssVar(color, prefix)})`,
      'stroke-linecap': 'round',
      'vector-effect': 'non-scaling-stroke',
    });
  // The track goes first: the wave is painted over it
  const track = layer('inactive', 'color-secondary-container');
  const wave = layer('active', 'color-primary');
  const svg = svgEl('svg', { preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  svg.append(track, wave);
  const dot = document.createElement('span');
  dot.setAttribute(dataAttr('stop', prefix), '');
  dot.setAttribute('aria-hidden', 'true');
  el.replaceChildren(svg, dot);

  let state: ProgressState = { ratio: 0, buffered: 0, endless: false, thick: false };
  let before = performance.now();
  let shift = 0;
  const amplitude = new WavyAmplitude();
  const glide = createGlide();

  const frame = (now: number) => {
    const seconds = Math.max(0, (now - before) / 1000);
    before = now;
    const reduced = prefersReducedMotion();
    const { endless, thick } = state;
    const ratio = glide(state.ratio, seconds, reduced || endless);

    const stroke = thick ? 8 : 4;
    const cap = stroke / 2;
    const height = stroke + 6;
    const middle = height / 2;
    const wavelength = endless ? 20 : 40;
    const width = Math.max(stroke * 2, el.clientWidth || 320);
    // With less motion the wave stays, but still
    if (reduced) amplitude.reset();
    else shift = (shift + seconds) % 1;
    amplitude.setTarget(endless || (ratio > 0.1 && ratio < 0.95) ? 3 : 0, now / 1000);
    amplitude.sample(now / 1000);

    const ms = now % 1750;
    const lines = !endless
      ? [[0, ratio]]
      : reduced
        ? [[0.18, 0.72]]
        : [
            [endlessAt(ms, 250, 1000), endlessAt(ms, 0, 1000)],
            [endlessAt(ms, 900, 850), endlessAt(ms, 650, 850)],
          ];

    // The track fills what the wave leaves free, 4 px away from its round ends
    const at = (part: number) => Math.max(cap, Math.min(width - cap, part * width));
    const head = lines[0]![1]! * width;
    const space = head < cap ? 0 : Math.min(head - cap, 4) + stroke;
    let end = width - cap;
    let rails = '';
    let waves = '';
    const rail = (from: number, to: number) => {
      if (to > from) rails += `M${from.toFixed(2)} ${middle}H${to.toFixed(2)}`;
    };
    for (const [tail = 0, front = 0] of lines) {
      if (front <= tail) continue;
      rail(at(front) + space, end);
      end = at(tail) - space;
      waves += wavePath(at(tail), at(front), middle, amplitude.value, wavelength, shift * wavelength);
    }
    rail(cap, end);

    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    for (const path of [track, wave]) path.setAttribute('stroke-width', String(stroke));
    track.setAttribute('d', rails);
    wave.setAttribute('d', waves);

    // The dot at the end shrinks as the wave reaches it
    const over = ratio * width + cap - (width - (thick ? 6 : 4));
    dot.style.scale = String(endless ? 0 : Math.max(0, Math.min(1, 1 - over / 4)));

    return !reduced;
  };

  let loop: ReturnType<typeof animate> | null = null;
  const stopValue = followProgress(el, prefix, (next) => {
    state = next;
    loop?.wake();
  });
  loop = animate(el, frame);

  return () => {
    loop.stop();
    stopValue();
    svg.remove();
    dot.remove();
    release(el, 'progress');
  };
}
