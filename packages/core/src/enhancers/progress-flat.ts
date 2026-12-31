/** The flat line and the flat ring. The stylesheet draws them: this puts their parts and their value. */
import { svgEl } from '../advanced/wave.ts';
import { cls, cssVar, dataAttr, type EnhanceOptions, getPrefix, sel } from '../prefix.ts';
import { paintAtOnce } from './at-once.ts';
import { claim, release } from './claim.ts';
import { followProgress, ringOf } from './progress-value.ts';

export function flatProgress(el: HTMLElement, { prefix = getPrefix() }: EnhanceOptions = {}): () => void {
  if (!claim(el, 'progress')) return () => {};
  paintAtOnce(el, prefix);
  /** What the page had not written. */
  const made: Element[] = [];
  const part = (name: string, inside: Element = el) => {
    const found = el.querySelector(sel(name, prefix));
    if (found) return found;
    const div = document.createElement('div');
    div.className = cls(name, prefix);
    inside.append(div);
    made.push(div);
    return div;
  };
  if (!el.classList.contains(cls('progress-circular', prefix))) {
    part('progress-active');
    part('progress-track');
  } else if (!el.querySelector(sel('progress-ring', prefix))) {
    made.push(ringOf(el, prefix, svgEl('circle'), svgEl('circle')));
  }

  // A page can paint its value by itself, with `--mn-progress-value`: then it is only told to screen readers
  const painted = !el.hasAttribute(dataAttr('value', prefix)) && el.style.getPropertyValue(cssVar('progress-value', prefix)) !== '';
  const stop = followProgress(
    el,
    prefix,
    ({ ratio, buffered, endless }) => {
      if (!painted) el.style.setProperty('--_value', endless ? '' : ratio.toFixed(4));
      if (buffered) part('progress-buffer', part('progress-track'));
      if (buffered || el.style.getPropertyValue('--_buffer')) el.style.setProperty('--_buffer', buffered.toFixed(4));
    },
    painted,
  );
  return () => {
    stop();
    for (const piece of made) piece.remove();
    for (const name of ['--_value', '--_buffer']) el.style.removeProperty(name);
    release(el, 'progress');
  };
}
