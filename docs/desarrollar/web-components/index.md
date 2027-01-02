# Web components

Components that are written as one more tag, in any page.

## Import the ones you use

One line for each tag. `<mn-switch>` weighs 2.6 KB; all of them together, 81 KB.

```js
import '@moni-labs/ui/styles';

import '@moni-labs/ui-elements/register/slider';
import '@moni-labs/ui-elements/register/switch';
```

```js
import '@moni-labs/ui/styles';

// Downloads each tag the first time it is in the page
import '@moni-labs/ui-elements/autoload';
```

```js
import '@moni-labs/ui/styles';
import '@moni-labs/ui-elements/register';
```

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@moni-labs/ui@1/dist/styles/moni-ui.min.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/@moni-labs/ui-elements@1/dist/cdn/autoload.js"></script>

<mn-switch checked aria-label="Wi-Fi"></mn-switch>
```

> The stylesheet keeps their place while they arrive, so that nothing moves. If you import the CSS by components, it is `elements.min.css`.

## Like the controls of the browser

The `value` attribute is the first one, and the property is the one now. `input` tells each step, and `change` the end. Changing the value from your code tells nothing.

```html
<form id="room">
  <mn-slider name="light" aria-label="Light" value="40"></mn-slider>
  <mn-switch name="heating" aria-label="Heating"></mn-switch>
</form>

<script type="module">
  const light = document.querySelector('mn-slider');

  light.value = '60';
  light.addEventListener('change', (event) => {
    console.log(event.detail.value);
  });
</script>
```

- They go in a `<form>` like any control: they are sent with their `name`, and `required` and the reset button work.
- They write plain HTML, without shadow DOM: your CSS reaches everything, and a `<label>` around gives them a name.
- An attribute of two words has a hyphen, and its property does not: `show-value` and `showValue`.
- With TypeScript, `document.querySelector('mn-slider')` already knows its type, and that of its events.

## Every tag

The page of each one has its attributes, its events and its examples.

- [`<mn-shape>`](../../estilos/formas/index.md): One of the 35 expressive shapes.
- [`<mn-icon>`](../../estilos/iconos/index.md): One of the registered icons, drawn as SVG.
- [`<mn-loading-indicator>`](../../componentes/progress-indicators/index.md): A shape that keeps changing during short waits, or morphs with `value`.
- [`<mn-progress>`](../../componentes/progress-indicators/index.md): A line or a ring that fills up, flat or wavy.
- [`<mn-seekbar>`](../../componentes/sliders/index.md): How far a song or a video has played. It fires `input` while seeking and `change` on letting go, both with a `SeekbarDetail`.
- [`<mn-switch>`](../../componentes/switch/index.md): Turns one thing on or off. It fires `change` when it does.
- [`<mn-slider>`](../../componentes/sliders/index.md): A value in a range, or the two ends of one. It fires `input` while it moves and `change` when it is released, both with a `SliderDetail`.
- [`<mn-scroll-field>`](../../componentes/date-time-pickers/index.md): A short list that turns like a wheel. It fires `change` with a `ScrollFieldDetail`.
- [`<mn-number-field>`](../../componentes/text-fields/index.md): A field for a number, which it shows as the language writes it, with two buttons to go up and down. It fires `input` with every key and every step, and `change` when the user is done, both with a `NumberFieldDetail`.
- [`<mn-date-field>`](../../componentes/date-time-pickers/index.md): A field to write a date, with a button that opens a calendar to choose it. It fires `change` with a `DateFieldDetail` when the user leaves the field, presses Enter or chooses a day.
- [`<mn-date-picker>`](../../componentes/date-time-pickers/index.md): A calendar to choose a day or a range of days. It fires `input` with every pick and `change` when the value is complete, both with a `DatePickerDetail`.
- [`<mn-time-picker>`](../../componentes/date-time-pickers/index.md): A clock to choose an hour and its minutes. It fires `input` while the hand moves and `change` when it is released, both with a `TimePickerDetail`.
- [`<mn-carousel>`](../../componentes/carousel/index.md): Pictures or cards that slide past. It fires `change` with a `CarouselDetail`.
- [`<mn-tabs>`](../../componentes/tabs/index.md): A row of tabs, each with its panel. It fires `change` with a `TabsDetail`.
- [`<mn-combobox>`](../../componentes/combobox/index.md): A text field with a list to choose from. It fires `change` with a `ComboboxDetail`.
- [`<mn-select>`](../../componentes/select/index.md): A field that opens a list to choose one option. It fires `change` with a `SelectDetail`.
- [`<mn-otp-input>`](../../componentes/otp-input/index.md): One box for each character of a code that arrives by message, or of a PIN. It fires `input` with each character, `change` when the user is done and `complete` when every box is full, with an `OtpInputDetail`.
- [`<mn-data-table>`](../../componentes/data-table/index.md): A table that sorts, searches, goes page by page, and lets the user choose rows and columns. The table goes inside, or it is made from `columns` and `rows`. When the user does something, it fires `change` with a `DataTableDetail`.
- [`<mn-command-palette>`](../../componentes/command-palette/index.md): A box that finds the commands of a page, and opens with Ctrl + K or ⌘ K. It fires `select` with a `CommandPaletteDetail`.
- [`<mn-fab-menu>`](../../componentes/fab-menu/index.md): A floating button that opens a few actions. It wraps the button and the menu.
- [`<mn-button-group>`](../../componentes/button-groups/index.md): Buttons that go together. When they can be chosen it fires `change` with a `ButtonGroupDetail`, and a form receives the `value` of the pressed ones.
- [`<mn-chip-set>`](../../componentes/chips/index.md): Chips that go together, to choose from them or to take them away. It fires `change` with a `ChipSetDetail`, and a form receives the `value` of the chosen ones and of the ones that can be removed.
- [`<mn-tooltip>`](../../componentes/tooltips/index.md): What a control does, on hover, focus or press and hold.

## Styles for each state

The ones that go in a form say when they are wrong or off, and `<mn-switch>`, when it is on.

```css
mn-select:state(invalid) {
  outline: 2px solid var(--mn-color-error);
}

label:has(mn-switch:state(checked)) {
  background: var(--mn-color-primary-container);
}
```

## With another name

If `mn-` is already taken in your page, register them with yours. The styles have to carry [the same prefix](../prefijo/index.md).

```js
import { defineElements, defineSwitch } from '@moni-labs/ui-elements';

defineSwitch({ prefix: 'acme' }); // <acme-switch>
defineElements({ prefix: 'acme' }); // all of them
```

> There is one function for each tag, from `defineButtonGroup()` to `defineTooltip()`. `defineElements({ include: ['slider', 'tabs'] })` registers several; all the names are in `ELEMENT_KEYS`.
