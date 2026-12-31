# Switch

Turns a setting on or off right away, with nothing to save.

A switch turns a setting on or off. The change shows right away, with nothing to save.

- The setting changes as soon as it is tapped, with no save button.
- The handle grows when it turns on, and a little more while pressed.
- A check or a cross helps read the state without relying on color.
- It works for one single thing that is either on or off.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/controls.min.css`.

## Use

The `<mn-switch>` tag is all it takes. In HTML it is a checkbox of the browser with `role="switch"`, and it works without JavaScript.

**Web Component**

```html
<mn-switch name="wifi" icons="selected" checked>Wi-Fi</mn-switch>
```

**HTML**

```html
<label class="mn-switch" data-mn-icons="selected">
  <input type="checkbox" role="switch" name="wifi" checked />
  Wi-Fi
</label>
```

**JavaScript**

```ts
import { defineElements } from '@moni-labs/ui-elements';

defineElements();

const wifi = document.querySelector('mn-switch')!;
wifi.addEventListener('change', () => saveSetting('wifi', wifi.checked));
```

## Examples

### Try it

Turn off the light, change its tone, or lower the blinds: the room responds right away.

```html
<label class="mn-switch">
  <input type="checkbox" role="switch" checked />
  Light
</label>

<!-- As a web component -->
<mn-switch checked aria-label="Light"></mn-switch>
```

### States

The handle grows when it turns on, and even more while pressed.

```html
<label class="mn-switch"><input type="checkbox" role="switch" checked /> On</label>
<label class="mn-switch"><input type="checkbox" role="switch" /> Off</label>
<label class="mn-switch"><input type="checkbox" role="switch" checked disabled /> Disabled</label>
```

### Icons

An icon inside the handle confirms the state without relying on color.

```html
<label class="mn-switch" data-mn-icons="selected">
  <input type="checkbox" role="switch" checked /> Light
</label>

<label class="mn-switch" data-mn-icons="both">
  <input type="checkbox" role="switch" /> Music
</label>
```

### Label

In a list the switch goes last; on its own, right next to its text.

```html
<!-- Switch at the end, with a supporting line -->
<label class="mn-switch" data-mn-label="end">
  <input type="checkbox" role="switch" checked />
  <span class="mn-stack">
    <span class="mn-body-large">Counter light</span>
    <span class="mn-body-small mn-text-muted">Turns itself off at 23:00</span>
  </span>
</label>

<!-- Switch first -->
<label class="mn-switch"><input type="checkbox" role="switch" checked /> Party lights</label>
```

### Main switch

Turn off the alerts and the ones below stay as they were, but do not respond.

```ts
const main = document.querySelector<HTMLInputElement>('#alerts')!;
const parts = document.querySelectorAll<HTMLInputElement>('[data-alert]');

main.addEventListener('change', () => {
  parts.forEach((part) => (part.disabled = !main.checked));
});
```

### Errors

Press “I’m leaving” with the alarm off and see how it is pointed out.

```html
<label class="mn-switch" data-mn-label="end" data-mn-error>
  <input type="checkbox" role="switch" aria-invalid="true" aria-describedby="alarm-note" />
  <span class="mn-stack">
    <span class="mn-body-large">Alarm</span>
    <span class="mn-body-small" id="alarm-note">Turn it on before leaving</span>
  </span>
</label>
```

### Settings row

The text starts the row and the switch ends it, in line with the others. The same attributes work on `<mn-switch>`.

```html
<label class="mn-switch" data-mn-label="end" style="inline-size: 100%; justify-content: space-between">
  <input type="checkbox" role="switch" checked />
  <span>Night rest</span>
</label>
```

### Required

The form is not sent until it is on, and the message shows below.

```html
<form data-mn-validate>
  <mn-switch name="alarm" required>Alarm</mn-switch>
  <p data-mn-error-msg>Turn it on before leaving</p>
  <button class="mn-button" data-mn-variant="filled">I’m leaving</button>
</form>
```

## Custom elements

### `<mn-switch>`

Turns one thing on or off. It fires `change` when it does.

- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `checked` (`boolean`): It is on.
- `value` (`string`, default `"on"`): What the form sends when it is on.
- `icons` (`"selected" | "both"`): Icons in the handle: a check when on, or also a cross when off.
- `change` (event, `Event`): It has been turned on or off.

## React and Vue

### `<Switch>`

Turns one thing on or off, right away. Its text goes inside.

- `icons` (`"selected" | "both"`): Icons in the handle: a check when it is on, or also a cross when it is off.
- `end` (`boolean`): The text goes first, and the switch at the end of the row.
- `error` (`boolean`): Something is wrong with it.

In Vue, also: `v-model`.

## Classes and attributes

- `.mn-switch` (`class`): A switch. It goes on the `<label>`, with an `<input type="checkbox" role="switch">` first and its text after it.
- `data-mn-label` (`"end"`): Puts the text first and the switch at the end.
- `data-mn-icons` (`"selected" | "both"`): Icon in the round handle: a check when on, or also a cross when off.
- `data-mn-error` (`boolean`): Paints it with the error color. In a form with `data-mn-validate` it comes and goes on its own.
- `aria-disabled` (`"true"`): Only the look of being off. To stop it from changing, use `disabled`.

## JavaScript

- `checkValidity(), reportValidity(), setCustomValidity(message)` (`<mn-switch>`): As in a field of the browser.
- `:state(checked), :state(disabled), :state(invalid)` (`CSS`): To change `<mn-switch>` from your CSS depending on how it is.

## Events

- `change` (`Event`): It has been turned on or off. How it is now is in `checked`.

## Notes

- The icons are drawn by the CSS with `clip-path` on `input::after`. To use others, change it in your stylesheet.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes from one switch to the next. |
| `Space` | Turns it on or off. |
| `Enter` | Changes nothing: in a form, it sends it. |

- With the keyboard, a 3px ring goes around the switch.
- It is tapped in 52 × 48 pixels, although it is 32 tall, and by pressing its text too.
- With forced colors it uses the ones of the system, also when disabled.
- With prefers-reduced-motion, the handle changes sides without sliding.
- The change shows right away. If a “Save” button is needed, use checkboxes.
- Always give it a short text that says what it turns on.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Track | `.mn-switch > input` | 52 × 32px | - |
| Handle | `::before` | 16px | On, 24px. While it is pressed, 28px |
| Icon | `data-mn-icons` | 16px | Inside the handle. With `both`, the handle is always 24px |
| Room to press | `--mn-touch-target` | 48px | Tall. The text can be pressed too |
| Up to the text | `gap` | 12px | - |
| Halo | `:hover` | 40px | Around the handle |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Off | `--mn-color-surface-container-highest / --mn-color-outline` | track / handle | - |
| On | `--mn-color-primary / --mn-color-on-primary` | track / handle | - |
| Icon, on | `--mn-color-on-primary-container` | color | - |
| With an error | `--mn-color-error` | border | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and press | `:hover / :active` | 8% / 10% | A halo around the handle |
| With the focus | `:focus-visible` | 3px | 2px away from the track |
| Disabled | `:disabled` | 12% / 38% | The track and the handle |
| High contrast | `forced-colors` | color | On, it takes the selection color of the system |
