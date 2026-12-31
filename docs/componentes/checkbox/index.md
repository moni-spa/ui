# Checkbox & radio

Checkboxes to pick several things, and radio buttons to settle on just one.

Checkboxes pick several things from a list. Radio buttons, just one.

- Checkboxes pick several things or accept a condition.
- Radio buttons pick just one from a few options.
- A group checkbox ticks the rest and shows when one is missing.
- Tapping the text works too, not only the box.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/controls.min.css`.

## Use

They are the browser’s own controls: they look right, work with the keyboard and get sent without JavaScript. It is only needed for the dash of a group checkbox and to show errors in the page.

**HTML**

```html
<label class="mn-checkbox">
  <input type="checkbox" name="alerts" value="email" checked />
  Get alerts by email
</label>

<fieldset class="mn-fieldset">
  <legend>Delivery</legend>
  <label class="mn-radio"><input type="radio" name="delivery" value="courier" checked /> 24h courier</label>
  <label class="mn-radio"><input type="radio" name="delivery" value="pickup" /> Pickup point</label>
</fieldset>
```

**With errors**

```html
<form data-mn-validate>
  <fieldset class="mn-fieldset">
    <legend>Delivery</legend>
    <label class="mn-radio"><input type="radio" name="delivery" value="courier" required /> 24h courier</label>
    <label class="mn-radio"><input type="radio" name="delivery" value="pickup" /> Pickup point</label>
    <p data-mn-error-msg></p>
  </fieldset>

  <label class="mn-checkbox"><input type="checkbox" name="terms" required /> I accept the terms</label>
  <p data-mn-error-msg></p>
</form>
```

## Examples

### Types

Bring all the gear you want, but pick a single length.

```html
<label class="mn-checkbox">
  <input type="checkbox" name="gear" value="mics" checked />
  Two microphones
</label>

<div role="radiogroup" aria-label="Length">
  <label class="mn-radio"><input type="radio" name="length" value="1" /> 1 hour</label>
  <label class="mn-radio"><input type="radio" name="length" value="2" checked /> 2 hours</label>
</div>
```

### States

The dash means only part of the group is ticked.

```html
<!-- With an error -->
<label class="mn-checkbox" data-mn-error>
  <input type="checkbox" required aria-invalid="true" /> I accept the rules
</label>

<!-- Disabled -->
<label class="mn-checkbox"><input type="checkbox" checked disabled /> Checked</label>

<!-- The dash can only be set from JavaScript -->
<label class="mn-checkbox"><input type="checkbox" id="all" /> All</label>
<script>
  document.querySelector('#all').indeterminate = true;
</script>
```

### Group

The box on top ticks or clears everything, and shows a dash if something is missing.

```ts
const all = document.querySelector<HTMLInputElement>('#all')!;
const items = Array.from(document.querySelectorAll<HTMLInputElement>('[data-item]'));

const sync = () => {
  const picked = items.filter((item) => item.checked).length;
  all.checked = picked === items.length;
  all.indeterminate = picked > 0 && picked < items.length;
};

all.addEventListener('change', () => {
  items.forEach((item) => (item.checked = all.checked));
  sync();
});
items.forEach((item) => item.addEventListener('change', sync));
sync();
```

### Orientation

A column leaves room for explanations; a row suits options of one or two words.

```html
<!-- In a column -->
<div role="radiogroup" aria-label="When are you coming?" class="mn-stack">
  <label class="mn-radio"><input type="radio" name="when" value="am" checked /> In the morning</label>
  <label class="mn-radio"><input type="radio" name="when" value="pm" /> In the afternoon</label>
</div>

<!-- In a row -->
<div role="radiogroup" aria-label="Which format?" class="mn-row">
  <label class="mn-radio"><input type="radio" name="format" value="wav" checked /> WAV</label>
  <label class="mn-radio"><input type="radio" name="format" value="mp3" /> MP3</label>
</div>
```

### Label

In a form the box goes first; in a list with photos, last.

```html
<!-- Checkbox first -->
<label class="mn-checkbox"><input type="checkbox" checked /> Send me the audio</label>

<!-- Checkbox last -->
<label class="mn-checkbox" style="flex-direction: row-reverse; justify-content: space-between">
  <input type="checkbox" checked /> Slow cooking
</label>
```

### Errors

Press “Book” without choosing anything and see how the missing parts are marked.

```html
<form data-mn-validate>
  <fieldset class="mn-fieldset">
    <legend>Length</legend>
    <label class="mn-radio"><input type="radio" name="hours" value="1" required /> 1 hour</label>
    <label class="mn-radio"><input type="radio" name="hours" value="2" /> 2 hours</label>
    <p data-mn-error-msg>Choose how long you need</p>
  </fieldset>

  <label class="mn-checkbox"><input type="checkbox" name="rules" required /> I accept the rules</label>
  <p data-mn-error-msg>Accept the rules to book</p>

  <button class="mn-button">Book</button>
</form>
```

### One checkbox for all

The one on top ticks or clears the rest. When only some are ticked, it shows a dash.

```ts
const all = document.querySelector<HTMLInputElement>('#all')!;
const items = [...document.querySelectorAll<HTMLInputElement>('[data-item]')];

const sync = () => {
  const count = items.filter((item) => item.checked).length;
  all.checked = count === items.length;
  all.indeterminate = count > 0 && count < items.length;
};

all.addEventListener('change', () => items.forEach((item) => (item.checked = all.checked)));
items.forEach((item) => item.addEventListener('change', sync));
sync();
```

### Your message or the browser’s

What you write in `data-mn-error-msg` is what gets shown. Empty, it says what the browser would, in each person’s language.

```html
<label class="mn-checkbox"><input type="checkbox" name="terms" required /> I accept the terms</label>
<p data-mn-error-msg>We cannot book without them</p>
```

### Check before sending

Handy in a form with steps: it marks what is missing, takes the focus to the first thing and says whether all is right.

```ts
import { validateForm } from '@moni-labs/ui';

next.addEventListener('click', () => {
  if (validateForm(step)) showNextStep(); // “step” is the <form> or a <fieldset>
});
```

## React and Vue

### `<Checkbox>`

Something that can be on or off, on its own. Its text goes inside.

- `indeterminate` (`boolean`): Neither on nor off: only some of what it covers is.
- `error` (`boolean`): Something is wrong with it.

In Vue, also: `v-model`.

### `<Radio>`

One option of several. The ones that go together have the same `name`. Its text goes inside.

- `error` (`boolean`): Something is wrong with it.

In Vue, also: `v-model`.

### `<Fieldset>`

Controls that answer the same question.

- `legend` (required, `content`): What the group asks for.

## Classes and attributes

- `.mn-checkbox` (`class`): A checkbox. It goes on the `<label>`, with the `<input type="checkbox">` first and its text after it.
- `.mn-radio` (`class`): One option of several, with an `<input type="radio">`. The ones that go together share the same `name`.
- `.mn-fieldset` (`class`): Group with a border and a title, for options that answer the same question. The title goes in a `<legend>`.
- `data-mn-error` (`boolean`): On the checkbox or the option. It paints it with the error color; in a form with `data-mn-validate` it comes and goes on its own.
- `data-mn-error-msg` (`attribute`): Where the message shows: right after the checkbox, inside the group of options, or linked with `aria-describedby`.
- `aria-disabled` (`"true"`): Only the look of being off. To stop it from changing, use `disabled` on the `<input>`.

## JavaScript

- `validateField(field, options?)` (`{ valid, message, validity }`): Checks a checkbox or a group of options and shows its message.
- `validateForm(form, options?)` (`boolean`): Checks a form or a `<fieldset>`, shows what is wrong and takes the focus to the first thing.

## Events

- `change` (`Event`): It has been ticked or cleared. The `<input>` says how it is with `checked`.

## Notes

- The dash is set from JavaScript, with `input.indeterminate = true`. It does not change what the form sends.
- To put the text before the checkbox, add `flex-direction: row-reverse` to the `<label>` and keep the `<input>` first.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes from one checkbox to the next. A group of options is a single stop. |
| `Space` | Ticks or clears the checkbox, and chooses the option that has the focus. |
| `Arrows` | In a group, choose the next option or the previous one. At the end they start over. |
| `Enter` | Changes nothing: in a form, it sends it. |

- With the keyboard, a 3px ring goes around the checkbox or the option.
- The focus goes to the browser’s own `<input>`, never to a drawing.
- They are tapped in 48 × 48 pixels, and by pressing their text too.
- With forced colors they use the ones of the system, also when disabled.
- With prefers-reduced-motion, the check and the dot show up without growing.
- When only one thing can be chosen, use options and not checkboxes, always with the title of the group.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Room to press | `--mn-touch-target` | 48px | At least, tall and wide |
| Checkbox | `.mn-checkbox > input` | 18px | With 2px corners |
| Radio button | `.mn-radio > input` | 20px | Its dot, 10px |
| Border | `border` | 2px | - |
| Up to the text | `gap` | 18px | So that the focus ring fits |
| Halo | `:hover` | 40px | - |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Unchecked | `--mn-color-on-surface-variant` | border | - |
| Checked | `--mn-color-primary / --mn-color-on-primary` | background / mark | - |
| With an error | `--mn-color-error / --mn-color-on-error` | background / mark | - |
| Text | `--mn-color-on-surface` | color | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and press | `:hover / :active` | 8% / 10% | A halo around the control |
| With the focus | `:focus-visible` | 3px | 2px away from the control |
| Half way | `indeterminate` | 12px | A line instead of the mark |
| Disabled | `:disabled` | 38% | Its text too |
| High contrast | `forced-colors` | color | Checked, it takes the selection color of the system. With an error, its border is dashed |
