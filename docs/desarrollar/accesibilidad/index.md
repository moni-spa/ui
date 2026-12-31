# Accessibility

What comes done, and what is up to you.

## It comes done

The Accessibility tab of each component has its keys, and what it says to a screen reader.

### Keyboard

Everything works without a mouse: arrows, Home and End, letters and Escape.

### Focus

The ring shows with the keyboard, and on closing something the focus goes back to its button.

### Screen reader

Each control says what it is and how it is. What is only seen is announced.

### Contrast

Texts reach 4.5:1 with any starting color, and 7:1 with high contrast.

### Less motion

If someone asks for it in their system, nothing slides or bounces.

### Windows high contrast

With the colors of the system, the edges, the focus and what is chosen can still be seen.

## It is up to you

- Giving a name to what only has an icon: `aria-label="Close"`, and `label` in React and Vue.
- Saying the language of the page, `<html lang="en">`, and giving the texts of the library in it if it is not English.
- Describing the pictures with `alt`, or leaving it empty if they are only decoration.
- Ordering the headings: one `<h1>` for each page and the rest without jumps. You write the one of a card or a dialog.
- Not saying something only with color: put a text or an icon next to it.
- Writing errors that say how to fix them.

## With the keyboard

Press Tab to go from one to another, and Enter or Space to use them. The one that is off can be reached too, and says that it is.

```html
<button class="mn-button">Save</button>
<button class="mn-button" aria-pressed="false">Follow</button>

<!-- The keyboard reaches it, and pressing it does nothing -->
<button class="mn-button" aria-disabled="true">Sold out</button>
```

## In both directions

With `dir="rtl"`, for Arabic or Hebrew, everything turns around: the order, the arrow keys and the icons that point.

```html
<html dir="rtl" lang="ar">
```

## With a finger

Small buttons answer in 48 × 48 px, even if they look smaller.

```html
<button class="mn-button" data-mn-size="xs">Go</button>
```

## A focus that shows more

In the whole page, or changing only its color and its width.

```html
<html data-mn-strong-focus>
```

```css
:root {
  --mn-focus-color: var(--mn-color-tertiary);
  --mn-focus-width: 4px;
}
```

## How it is checked

Each component passes axe, with the AA rules of WCAG 2.2, in light, in dark and with the colors of the system. The keys are tested in Chromium, Firefox and WebKit.

> A program does not find everything: try your page with the keyboard and with a screen reader before you call it done.
