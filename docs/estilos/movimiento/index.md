# Motion

Every change moves like a spring: with bounce to play, without it to work.

## Twelve springs

Press Run: the large dot uses the expressive scheme; the small one, the standard scheme.

- Spatial Fast `--mn-motion-spatial-fast` Expressive 326 ms · Standard 182 ms
- Spatial Default `--mn-motion-spatial-default` Expressive 373 ms · Standard 258 ms
- Spatial Slow `--mn-motion-spatial-slow` Expressive 514 ms · Standard 394 ms
- Effects Fast `--mn-motion-effects-fast` Expressive 121 ms · Standard 121 ms
- Effects Default `--mn-motion-effects-default` Expressive 186 ms · Standard 186 ms
- Effects Slow `--mn-motion-effects-slow` Expressive 263 ms · Standard 263 ms

## Coming and going

The details rise as they appear and fade as they leave, with CSS alone.

```html
<button class="mn-button" aria-expanded="false" aria-controls="details">Details</button>

<div class="mn-panel" id="details" data-mn-transition="slide-up" hidden>
  Between 10 AM and noon
</div>

<script>
  const button = document.querySelector('[aria-controls="details"]');
  const details = document.querySelector('#details');

  button.addEventListener('click', () => {
    details.hidden = !details.hidden;
    button.ariaExpanded = String(!details.hidden);
  });
</script>
```

## In your CSS

Each variable brings the duration and the curve together. Use the `spatial` ones for what moves or changes size, and the `effects` ones for colors and opacity.

```css
.photo {
  transition:
    scale var(--mn-motion-spatial-default),
    opacity var(--mn-motion-effects-default);
}
```

- `--mn-motion-spatial-default`: Position, size and corners, with a bounce. Also `-fast`, for something small like a button, and `-slow`, for a whole screen.
- `--mn-motion-effects-default`: Colors, shadows and opacity, without a bounce. Also `-fast` and `-slow`.
- `--mn-motion-spatial-default-duration` (`time`): The duration alone. The curve is `--mn-motion-spatial-default-easing`. The rest are named the same way.
- `--mn-duration-medium2` (`time`): The durations of Material, from `short1` (50 ms) to `extra-long4` (1 s).
- `--mn-easing-emphasized` (`curve`): The curves of Material: `standard` and `emphasized`, alone or ending in `-decelerate` (coming in) and `-accelerate` (going out).
- `data-mn-motion` (`"expressive" | "standard"`): On the page or on a part of it. With `standard`, nothing bounces. Default: `"expressive"`
- `.mn-panel` (`class`): Comes and goes smoothly as `hidden` is removed and added.
- `data-mn-transition` (`"slide-up" | "slide-start" | "slide-end"`): On `.mn-panel`. Where it slides as it comes in. Without it, it only fades.
- `data-mn-no-animate` (`boolean`): Nothing moves inside while it is there.

When the person asks their system for less motion, nothing moves or bounces: only very short fades are left. You do not have to do anything.

## With JavaScript

To go on with the same momentum when something that was being dragged is let go.

```ts
import { advanceSpring, M3E_SPRINGS } from '@moni-labs/ui';

const spring = { value: 40, velocity: 900, target: 0 };

function step() {
  const settled = advanceSpring(spring, M3E_SPRINGS.expressive.spatial.default, 1 / 60);
  card.style.translate = `${spring.value}px`;
  if (!settled) requestAnimationFrame(step);
}

step();
```

- `advanceSpring(state, spring, seconds)` (`boolean`): Takes a step and keeps the new position and velocity in `state`. Returns `true` once it has arrived.
- `compileSpring(spring)` (`CompiledSpring`): The same spring as `durationMs` and `easing`, for `element.animate()`.
- `M3E_SPRINGS`: The twelve springs: `expressive` or `standard`, `spatial` or `effects`, and `fast`, `default` or `slow`.
- `prefersReducedMotion()` (`boolean`): Whether the person has asked for less motion.
- `observeReducedMotion(callback)` (`() => void`): Calls `callback` now and every time that preference changes. Returns how to stop.
