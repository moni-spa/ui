/** The wavy ring: nine waves of 1.6 px in 48, or in 52 with the thick line. At any other size it keeps its proportions. */
import { prefersReducedMotion } from '../a11y/index.ts';
import { circularWavyMotion, circularWavyPath, createCircularWavyGeometry } from '../advanced/circular-wavy.ts';
import { clamp } from '../advanced/math.ts';
import { svgEl, WavyAmplitude } from '../advanced/wave.ts';
import { cssVar, dataAttr, type EnhanceOptions, getPrefix, sel } from '../prefix.ts';
import { claim, release } from './claim.ts';
import { animate, createGlide, followProgress, type ProgressState, ringOf } from './progress-value.ts';

const AMPLITUDE = 1.6;
const WAVES = 9;

export function wavyRing(el: HTMLElement, { prefix = getPrefix() }: EnhanceOptions = {}): () => void {
  if (!claim(el, 'progress')) return () => {};
  const runningAttr = dataAttr('running', prefix);
  const track = svgEl('circle', { fill: 'none', stroke: `var(${cssVar('color-secondary-container', prefix)})`, 'stroke-linecap': 'round', pathLength: 100 });
  const wave = svgEl('path', {
    [dataAttr('active', prefix)]: '',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    pathLength: 100,
  });
  el.querySelector(sel('progress-ring', prefix))?.remove();
  const svg = ringOf(el, prefix, track, wave) as SVGSVGElement;
  const { maxDeformation, minRadius } = createCircularWavyGeometry(WAVES);

  let state: ProgressState = { ratio: 0, buffered: 0, endless: false, thick: false };
  let before = performance.now();
  const amplitude = new WavyAmplitude();
  const glide = createGlide();

  const arc = (part: SVGElement, from: number, length: number) => {
    part.setAttribute('opacity', length > 0.1 ? '1' : '0');
    part.setAttribute('stroke-dasharray', `${length.toFixed(2)} ${(100 - length).toFixed(2)}`);
    part.setAttribute('stroke-dashoffset', (-from).toFixed(2));
  };

  const frame = (now: number) => {
    const time = now / 1000;
    const seconds = Math.max(0, (now - before) / 1000);
    before = now;
    const reduced = prefersReducedMotion();
    const { endless, thick } = state;
    const ratio = glide(state.ratio, seconds, reduced || endless);

    const stroke = thick ? 8 : 4;
    const size = 44 + stroke;
    const middle = String(size / 2);
    svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
    track.setAttribute('cx', middle);
    track.setAttribute('cy', middle);
    track.setAttribute('transform', `rotate(-90 ${middle} ${middle})`);
    for (const part of [track, wave]) part.setAttribute('stroke-width', String(stroke));

    if (reduced) amplitude.reset();
    amplitude.setTarget(endless || (ratio > 0.1 && ratio < 0.95) ? AMPLITUDE : 0, time);
    amplitude.sample(time);
    const high = amplitude.value;
    wave.setAttribute('d', circularWavyPath(size, stroke, high, WAVES));

    let length = ratio * 100;
    const turning = endless && !reduced;
    const motion = turning ? circularWavyMotion(time, WAVES) : null;
    svg.style.transform = motion ? `rotate(${motion.rotation.toFixed(1)}deg)` : '';
    wave.style.transform = motion ? `rotate(${motion.waveRotation.toFixed(1)}deg)` : '';
    if (motion) {
      length = motion.sweep / 3.6;
      arc(wave, -motion.dashOffset, length);
    } else {
      if (endless) length = 28;
      arc(wave, 0, length);
    }
    el.toggleAttribute(runningAttr, !endless && high > 0 && !reduced);

    // The track goes through the middle of the wave, and keeps 4 px to its round ends
    const radius = 22 * (1 - (1 - minRadius) * 0.5 * clamp(high / AMPLITUDE, 0, maxDeformation));
    const space = length > 0.1 ? ((4 + stroke) / (2 * Math.PI * radius)) * 100 : 0;
    track.setAttribute('r', radius.toFixed(2));
    arc(track, length > 0.1 ? length + space : 0, length > 0.1 ? Math.max(0, 100 - length - space * 2) : 100);

    return turning || amplitude.animating || ratio !== state.ratio;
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
    el.removeAttribute(runningAttr);
    release(el, 'progress');
  };
}
