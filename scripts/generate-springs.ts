/**
 * Writes `packages/core/src/styles/generated/springs.css`: the springs of `packages/core/src/springs.ts` as `linear()`
 * curves, and the durations and curves of Material.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import {
  compileSpring,
  M3E_SPRINGS,
  type MotionScheme,
  type SpringCategory,
  type SpringSpeed,
} from '../packages/core/src/springs.ts';

const outPath = resolve(import.meta.dir, '../packages/core/src/styles/generated/springs.css');

const categories: SpringCategory[] = ['spatial', 'effects'];
const speeds: SpringSpeed[] = ['fast', 'default', 'slow'];

function compileSchemeBlock(scheme: MotionScheme, includeEffects = true): string[] {
  const lines: string[] = [];
  // The shape of a curve only depends on its damping: the ones that share it are written once
  const seenCurveToken = new Map<string, string>();
  const cats = includeEffects ? categories : (['spatial'] as SpringCategory[]);

  for (const cat of cats) {
    for (const speed of speeds) {
      const spec = M3E_SPRINGS[scheme][cat][speed];
      const compiled = compileSpring(spec, 22);
      const token = `--mn-motion-${cat}-${speed}`;
      const curveKey = `${spec.damping}:${Boolean(spec.clamp)}`;
      const existingEasing = seenCurveToken.get(curveKey);

      lines.push(`    ${token}-duration: ${compiled.durationMs}ms;`);
      if (existingEasing) {
        lines.push(`    ${token}-easing: var(${existingEasing});`);
      } else {
        seenCurveToken.set(curveKey, `${token}-easing`);
        lines.push(`    ${token}-easing: ${compiled.easing};`);
      }
      lines.push(`    ${token}: var(${token}-duration) var(${token}-easing);`);

      // The same one without going past, for what cannot be bigger than its place
      if (cat === 'spatial' && speed === 'fast') {
        const clamped = compileSpring({ ...spec, clamp: true }, 20);
        lines.push(`    --mn-motion-spatial-fast-clamped-easing: ${clamped.easing};`);
        lines.push(
          `    --mn-motion-spatial-fast-clamped: var(--mn-motion-spatial-fast-duration) var(--mn-motion-spatial-fast-clamped-easing);`,
        );
      }
    }
  }

  return lines;
}

const expressive = compileSchemeBlock('expressive', true);
const standard = compileSchemeBlock('standard', false);

const css = `/* Written by scripts/generate-springs.ts */
@layer mn.reset, mn.tokens, mn.base, mn.surfaces, mn.components, mn.variants, mn.utilities;

@layer mn.tokens {
  :root,
  [data-mn-motion='expressive'] {
    /* Springs: spatial for what moves or changes its size, effects for colors and opacity */
${expressive.join('\n')}

    /* The durations and the curves of Material, for what has no spring */
    --mn-duration-short1: 50ms;
    --mn-duration-short2: 100ms;
    --mn-duration-short3: 150ms;
    --mn-duration-short4: 200ms;
    --mn-duration-medium1: 250ms;
    --mn-duration-medium2: 300ms;
    --mn-duration-medium3: 350ms;
    --mn-duration-medium4: 400ms;
    --mn-duration-long1: 450ms;
    --mn-duration-long2: 500ms;
    --mn-duration-long3: 550ms;
    --mn-duration-long4: 600ms;
    --mn-duration-extra-long1: 700ms;
    --mn-duration-extra-long2: 800ms;
    --mn-duration-extra-long3: 900ms;
    --mn-duration-extra-long4: 1000ms;
    --mn-easing-standard: cubic-bezier(0.2, 0, 0, 1);
    --mn-easing-standard-decelerate: cubic-bezier(0, 0, 0, 1);
    --mn-easing-standard-accelerate: cubic-bezier(0.3, 0, 1, 1);
    --mn-easing-emphasized: linear(0, 0.002, 0.01 3.6%, 0.034, 0.074 9.1%, 0.128 11.4%, 0.194 13.4%, 0.271 15%, 0.344 16.1%, 0.544, 0.66 20.6%, 0.717 22.4%, 0.765 24.6%, 0.808 27.3%, 0.845 30.4%, 0.883 35.1%, 0.916 40.6%, 0.942 47.2%, 0.963 55%, 0.979 64%, 0.991 74.4%, 0.998 86.4%, 1);
    --mn-easing-emphasized-decelerate: cubic-bezier(0.05, 0.7, 0.1, 1);
    --mn-easing-emphasized-accelerate: cubic-bezier(0.3, 0, 0.8, 0.15);
    --mn-easing-linear: linear;
  }

  /* Without a bounce */
  [data-mn-motion='standard'] {
${standard.join('\n')}
  }

  /* Whoever asks for less motion: nothing moves, and what appears still fades in */
  @media (prefers-reduced-motion: reduce) {
    :root,
    [data-mn-motion] {
      --mn-motion-spatial-fast-duration: 1ms;
      --mn-motion-spatial-fast-easing: linear;
      --mn-motion-spatial-fast: 1ms linear;
      --mn-motion-spatial-fast-clamped-easing: linear;
      --mn-motion-spatial-fast-clamped: 1ms linear;
      --mn-motion-spatial-default-duration: 1ms;
      --mn-motion-spatial-default-easing: linear;
      --mn-motion-spatial-default: 1ms linear;
      --mn-motion-spatial-slow-duration: 1ms;
      --mn-motion-spatial-slow-easing: linear;
      --mn-motion-spatial-slow: 1ms linear;
      --mn-motion-effects-fast-duration: 80ms;
      --mn-motion-effects-fast-easing: linear;
      --mn-motion-effects-fast: 80ms linear;
      --mn-motion-effects-default-duration: 120ms;
      --mn-motion-effects-default-easing: linear;
      --mn-motion-effects-default: 120ms linear;
      --mn-motion-effects-slow-duration: 150ms;
      --mn-motion-effects-slow-easing: linear;
      --mn-motion-effects-slow: 150ms linear;
    }
  }
}
`;

await mkdir(dirname(outPath), { recursive: true });
await writeFile(outPath, css, 'utf8');
console.log(`Generated springs CSS -> ${outPath} (${css.length} bytes)`);
