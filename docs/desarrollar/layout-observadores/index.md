# To build your own

The pieces that the library uses inside, loose and ready for your own components.

## A control of your own

Five icon buttons that are chosen with the arrows, and that travel with the form.

```js
import { bindFormValue, createRovingTabindex } from '@moni-labs/ui';

const stars = [...rating.querySelectorAll('[role="radio"]')];
let value = 4;

// Puts the value in the form, and goes back to the first one on clearing it
const field = bindFormValue(rating, () => [['stars', String(value)]], () => choose(4));

function choose(next) {
  value = next;
  stars.forEach((star, i) => star.setAttribute('aria-checked', String(i + 1 === value)));
  field.sync();
}

// Arrows, Home and End; the Tab key enters only once
createRovingTabindex(rating, '[role="radio"]', {
  onActivate: (star, index) => choose(index + 1),
});
stars.forEach((star, i) => star.addEventListener('click', () => choose(i + 1)));
```

## The pieces

They are all imported from `@moni-labs/ui`. The ones that stay listening return how to stop them.

- `createRovingTabindex()` (Keyboard): A group to go through with the arrows, Home, End and the letters. Options: `orientation`, `loop`, `textOf` and `onActivate`.
- `createTypeahead()` (Keyboard): Finds an option by its first letters, whatever its accents.
- `createFocusTrap()` (Keyboard): Keeps the focus inside an element, and gives it back at the end. A modal `<dialog>` already does it on its own.
- `announce()` (Screen reader): Says out loud something that is only seen: `announce('3 seats left')`.
- `positionAnchored()` (Place): Puts something next to its button, and keeps it in the window. Options: `placement`, `offset`, `padding`, `matchAnchorWidth`, `clipToAncestors` and `repositionStrategy`.
- `createGestureRecognizer()` (Finger and mouse): Dragging, swiping, tapping and holding, with their speed. Options: `axis`, `threshold`, `swipeVelocity`, `longPressMs`, `shouldStart` and `suppressClickAfterDrag`.
- `bindTapSelect()` (Finger and mouse): Choosing from a list without taking for a tap the finger that moves it. Options: `slop` and `preserveFocus`.
- `bindFormValue()` (Form): The value of a control of your own, sent with the form.
- `createMask()` (Form): Gives a text its format, or checks it, with [the same masks](../formularios/index.md) as the fields.
- `compileSpring()` (Motion): A spring turned into a CSS curve. The ones of the library are in [Motion](../../estilos/movimiento/index.md).

## Swipe to move on

```js
import { createGestureRecognizer } from '@moni-labs/ui';

const stop = createGestureRecognizer(photo, {
  axis: 'x', // up and down, the page keeps moving
  onMove: ({ dx }) => (photo.style.translate = `${dx}px`),
  onEnd: () => (photo.style.translate = ''),
  onSwipe: (direction) => (direction === 'left' ? showNext() : showPrevious()),
});
```

## The size of the window

Material splits windows into five sizes, with the same name in CSS, in Tailwind and here.

| Name | Width | Only there | All but there |
| --- | --- | --- | --- |
| `compact` | under 600 px | `.mn-only-compact` | `.mn-hide-compact` |
| `medium` | 600 – 839 px | `.mn-only-medium` | `.mn-hide-medium` |
| `expanded` | 840 – 1199 px | `.mn-only-expanded` | `.mn-hide-expanded` |
| `large` | 1200 – 1599 px | `.mn-only-large` | `.mn-hide-large` |
| `extra-large` | 1600 px or more | `.mn-only-extra-large` | `.mn-hide-extra-large` |

```js
import { observeColorScheme, observeReducedMotion, observeWindowSizeClass } from '@moni-labs/ui';

// They tell you at the start, and on every change
observeWindowSizeClass((size, width) => showPanel(size !== 'compact'));
observeColorScheme((scheme) => drawChart(scheme));
observeReducedMotion((reduced) => (video.autoplay = !reduced));
```
