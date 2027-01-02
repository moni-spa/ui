# Text fields

Where people write: a name, an email, a number, a note, or a whole form.

A text field takes in what someone writes. It says what is needed and warns if something is off.

- The label moves up while typing and never goes away.
- There are two styles: filled, which stands out more, and outlined, which is lighter.
- If a value is not valid, the message shows right below and says how to fix it.
- Lists, numbers, colors, and files share the same look.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/field.min.css`.

## Use

A field is plain HTML: it works and is sent without JavaScript. `enhanceAll()` adds the counter, the buttons, the numbers, the masks and the messages of the form.

**Field**

```html
<div class="mn-field">
  <div class="mn-field-box">
    <input id="name" name="name" class="mn-field-input" maxlength="24" required placeholder=" " />
    <label class="mn-field-label" for="name">Name</label>
  </div>
  <div class="mn-field-supporting">
    <span data-mn-helper-msg>As it shows in your ID</span>
    <span data-mn-counter>0 / 24</span>
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**Form**

```html
<form data-mn-validate>
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="email" name="email" type="email" class="mn-field-input" required placeholder=" " />
      <label class="mn-field-label" for="email">Email</label>
    </div>
    <div class="mn-field-supporting">
      <span data-mn-helper-msg>To tell you when it ships</span>
      <!-- Without this text, the browser says its own -->
      <span data-mn-error-msg>Enter an email, like nora@mail.com</span>
    </div>
  </div>
  <button type="submit" class="mn-button" data-mn-variant="filled">Send</button>
</form>
```

**Numbers and masks**

```html
<div class="mn-number-field" data-mn-unit="kilogram">
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="weight" name="weight" type="number" class="mn-field-input" min="0" step="0.1" placeholder=" " />
      <label class="mn-field-label" for="weight">Weight</label>
    </div>
  </div>
</div>

<div class="mn-field">
  <div class="mn-field-box">
    <!-- With a prefix or without it: the mask that fits best counts -->
    <input id="phone" name="phone" type="tel" class="mn-field-input"
      data-mn-mask="000 000 000||+00 000 000 000" placeholder=" " />
    <label class="mn-field-label" for="phone">Phone</label>
  </div>
</div>
```

**JavaScript**

```ts
import { enhanceField, enhanceForm, enhanceMaskedField, enhanceNumberField } from '@moni-labs/ui';

const undoForm = enhanceForm(form);
const undoField = enhanceField(field);

const price = enhanceNumberField(priceField, {
  currency: 'EUR',
  increment: 50,
  onChange: ({ value }) => {},
});
price.setValue(1200);

const phone = enhanceMaskedField(phoneInput, {
  mask: '000 000 000',
  onInput: ({ unmasked, complete }) => {},
});
```

## Examples

### Types

Both do the same: choose one and use it across the whole form.

```html
<div class="mn-field" data-mn-variant="filled">
  <div class="mn-field-box">
    <input id="name" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="name">Name</label>
  </div>
</div>

<div class="mn-field">
  <div class="mn-field-box">
    <input id="city" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="city">City</label>
  </div>
</div>
```

### Icons and units

What never changes stays outside the text, so nobody has to type it.

```html
<div class="mn-field">
  <div class="mn-field-box">
    <span class="mn-field-prefix">@</span>
    <input id="user" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="user">Username</label>
  </div>
</div>

<div class="mn-field">
  <div class="mn-field-box">
    <input id="weight" class="mn-field-input" inputmode="decimal" placeholder=" " />
    <label class="mn-field-label" for="weight">Weight</label>
    <span class="mn-field-suffix">kg</span>
  </div>
</div>
```

### States

Tap any of the first three to see it with the cursor inside as well.

```html
<div class="mn-field" data-mn-variant="filled" data-mn-error>
  <div class="mn-field-box">
    <input id="email" class="mn-field-input" type="email" value="nora@" aria-invalid="true" placeholder=" " />
    <label class="mn-field-label" for="email">Email</label>
  </div>
  <div class="mn-field-supporting">
    <span data-mn-error-msg role="alert">The part after the @ is missing</span>
  </div>
</div>
```

### Help text

The line below explains the value, counts the letters, and warns if something is off.

```html
<form data-mn-validate>
  <div class="mn-field" data-mn-variant="filled">
    <div class="mn-field-box">
      <input id="engraving" class="mn-field-input" minlength="3" maxlength="20" required placeholder=" " />
      <label class="mn-field-label" for="engraving">Engraved text</label>
    </div>
    <div class="mn-field-supporting">
      <span data-mn-helper-msg>It goes on the base of the mug</span>
      <span data-mn-error-msg role="alert">Write at least 3 letters</span>
      <span data-mn-counter>0 / 20</span>
    </div>
  </div>
</form>
```

### Several lines

The field grows while typing and also stretches from its corner.

```html
<div class="mn-field" data-mn-variant="filled">
  <div class="mn-field-box">
    <textarea id="note" class="mn-field-input" maxlength="120" placeholder=" "></textarea>
    <label class="mn-field-label" for="note">Note for the courier</label>
  </div>
  <div class="mn-field-supporting">
    <span data-mn-helper-msg>Optional</span>
    <span data-mn-counter>0 / 120</span>
  </div>
</div>
```

### List

To choose among a few answers, with the list of the device itself.

```html
<form data-mn-validate>
  <div class="mn-field" data-mn-variant="filled">
    <div class="mn-field-box">
      <select id="delivery" class="mn-field-input" required>
        <option value="">Choose one</option>
        <option value="am">In the morning</option>
        <option value="pm">In the afternoon</option>
      </select>
      <label class="mn-field-label" for="delivery">Delivery</label>
    </div>
    <div class="mn-field-supporting">
      <span data-mn-helper-msg>Needed to go on</span>
      <span data-mn-error-msg role="alert">Choose when we bring it</span>
    </div>
  </div>
</form>
```

### Numbers

Add and subtract with the buttons, or type the number: it tidies up when you leave.

```html
<div class="mn-number-field" data-mn-currency="EUR" data-mn-increment="50">
  <div class="mn-field" data-mn-variant="filled">
    <div class="mn-field-box">
      <input id="price" name="price" type="number" class="mn-field-input"
        value="1499.5" min="0" max="10000" step="0.01" placeholder=" " />
      <label class="mn-field-label" for="price">Pottery kiln</label>
    </div>
  </div>
</div>

<div class="mn-number-field" data-mn-unit="percent">
  <div class="mn-field" data-mn-variant="filled">
    <div class="mn-field-box">
      <input id="discount" name="discount" type="number" class="mn-field-input"
        value="25" min="0" max="100" step="5" placeholder=" " />
      <label class="mn-field-label" for="discount">Discount</label>
    </div>
  </div>
</div>
```

### Color

Choose a tone or type its code: the whole shop changes with it.

```html
<div class="mn-field" id="brand">
  <div class="mn-field-box">
    <span class="mn-field-swatch"><input type="color" value="#006874" aria-label="Choose the color" /></span>
    <input id="brand-hex" type="text" class="mn-field-input" value="#006874" maxlength="7" />
    <label class="mn-field-label" for="brand-hex">Shop color</label>
  </div>
</div>

<section class="mn-card" data-mn-seed-tint style="--mn-seed: #006874">
  <button class="mn-button" data-mn-variant="filled">Buy</button>
</section>
```

### Files

Drop the photos on it or choose them: a list shows below with the size of each one.

```html
<div class="mn-field mn-field-file" data-mn-variant="filled">
  <div class="mn-field-box">
    <input id="sketch" type="file" class="mn-field-input" accept="image/*">
    <label class="mn-field-label" for="sketch">Sketch of the piece</label>
  </div>
</div>
```

### Actions

A button at the end acts on the text without taking the cursor out of the field.

```html
<div class="mn-field" data-mn-variant="filled">
  <div class="mn-field-box">
    <input id="password" type="password" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="password">Password</label>
    <button type="button" class="mn-button mn-icon-button" data-mn-variant="standard"
      data-mn-password-toggle aria-pressed="false" aria-label="Show password">…</button>
  </div>
</div>
```

### Groups and formats

Values that belong together stick together; the phone and the code tidy up while typing.

```html
<div class="mn-field-group">
  <div class="mn-field" data-mn-variant="filled">…</div>
  <div class="mn-field" data-mn-variant="filled">…</div>
</div>

<div class="mn-field" data-mn-variant="filled">
  <div class="mn-field-box">
    <input id="phone" type="tel" class="mn-field-input" data-mn-mask="000 000 000" placeholder=" " />
    <label class="mn-field-label" for="phone">Phone</label>
  </div>
</div>

<div class="mn-field" data-mn-variant="filled">
  <div class="mn-field-box">
    <input id="gift" class="mn-field-input" data-mn-mask=">LL-0000" placeholder=" " />
    <label class="mn-field-label" for="gift">Gift code</label>
  </div>
</div>
```

### Autofill

If the browser fills in the details, the labels move up and the colors match the theme.

```html
<div class="mn-field">
  <div class="mn-field-box">
    <input id="login" type="email" autocomplete="username" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="login">Email</label>
  </div>
</div>

<div class="mn-field">
  <div class="mn-field-box">
    <input id="password" type="password" autocomplete="current-password" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="password">Password</label>
  </div>
</div>
```

### In context

Place the order with nothing filled in: each field warns and the cursor goes to the first.

```ts
import { enhanceForm } from '@moni-labs/ui';

enhanceForm(form);

// It only gets here when all is right
form.addEventListener('submit', (event) => {
  event.preventDefault();
  placeOrder(new FormData(form));
});
```

### Classic style

With `data-mn-style="classic"`, the field uses 4px corners with a notched border or a filled bottom indicator.

```html
<div class="mn-field" data-mn-style="classic" style="--mn-field-notch-bg: var(--mn-color-surface)">
  <div class="mn-field-box">
    <input id="full-name" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="full-name">Full name</label>
  </div>
</div>

<div class="mn-field" data-mn-variant="filled" data-mn-style="classic">
  <div class="mn-field-box">
    <input id="work-email" type="email" class="mn-field-input" placeholder=" " />
    <label class="mn-field-label" for="work-email">Work email</label>
  </div>
</div>
```

### An error that comes from the server

Say it with `setCustomValidity()` and check the field: the message shows in its line and goes away on correcting it.

```ts
import { validateField } from '@moni-labs/ui';

const email = form.elements.namedItem('email') as HTMLInputElement;

if (response.status === 409) {
  email.setCustomValidity('There is already an account with this email');
  validateField(email.closest<HTMLElement>('.mn-field')!);
  email.addEventListener('input', () => email.setCustomValidity(''), { once: true });
}
```

### A form in steps

`validateForm()` checks a single step, takes the cursor to the first thing that is wrong and says whether it can go on.

```ts
import { validateForm } from '@moni-labs/ui';

nextButton.addEventListener('click', () => {
  const step = form.querySelector<HTMLFieldSetElement>('fieldset:not([hidden])')!;
  if (validateForm(step)) showNextStep();
});
```

### A number with its own buttons

If the page already has them, the field uses those and draws no others.

```html
<div class="mn-number-field">
  <div class="mn-field">
    <div class="mn-field-box">
      <button type="button" class="mn-button mn-icon-button" data-mn-size="s" data-mn-step-down aria-label="One less">−</button>
      <input id="units" name="units" type="number" class="mn-field-input" value="1" min="1" max="12" placeholder=" " />
      <label class="mn-field-label" for="units">Units</label>
      <button type="button" class="mn-button mn-icon-button" data-mn-size="s" data-mn-step-up aria-label="One more">+</button>
    </div>
  </div>
</div>
```

### The same mask, without a field

`createMask()` gives shape to a text you already have, or says whether it is complete.

```ts
import { createMask } from '@moni-labs/ui';

const card = createMask('0000 0000 0000 0000');
card.format('4111111111111111');         // '4111 1111 1111 1111'
card.unmask('4111 1111 1111 1111');      // '4111111111111111'
card.isComplete('4111 1111');            // false
```

## Custom elements

### `<mn-number-field>`

A field for a number, which it shows as the language writes it, with two buttons to go up and down. It fires `input` with every key and every step, and `change` when the user is done, both with a `NumberFieldDetail`.

- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `label` (`string`): Name of the field, which moves up once there is something in it.
- `helper` (`string`): Help under the field.
- `variant` (`"outlined" | "filled"`, default `"outlined"`): With an outline, or filled.
- `value` (`number`): The number, or `null` while there is none.
- `min` (`number`): The smallest number that is right.
- `max` (`number`): The largest number that is right.
- `step` (`number | "any"`): Which numbers are right, counting from `min`: with `0.5`, only wholes and halves; with `any`, all of them. By default, `1`; with a `currency`, its smallest coin.
- `increment` (`number`): How much each press adds or takes away. By default, `step`; without one, `1`.
- `currency` (`string`): The number is money, in this currency: `EUR`.
- `unit` (`string`): The number is a quantity of this unit, by its name in `Intl`: `kilogram`, `percent`.
- `locale` (`string`): Language of the number. By default, the one of the page.
- `buttons` (`boolean`, default `true`): With two buttons, to go down and up.
- `formatOptions` (property, `Intl.NumberFormatOptions`): Any other look, with the options of `Intl.NumberFormat`.
- `input` (event, `CustomEvent<NumberFieldDetail>`): Each number that the user goes through, also while writing it.
- `change` (event, `CustomEvent<NumberFieldDetail>`): The number that the user stays with.

## React and Vue

### `<TextField>`

A box to write in. With `multiline`, of several lines.

- `prefix` (`string`): Short text that is always before what is written, like `$`.
- `variant` (`"outlined" | "filled"`, default `"outlined"`): With a border or with color.
- `label` (`content`): Its name, which moves up to leave room for the text.
- `error` (`content`): What is wrong with it. Without it, the browser says it when the form is sent.
- `leading` (`content`): An icon or a button before the text.
- `trailing` (`content`): An icon or a button after the text.
- `helper` (`content`): Help under the field.
- `classic` (`boolean`): Classic Compose styling: `4px` corners with notched outline or filled bottom indicator.
- `suffix` (`string`): Short text that is always after what is written, like `kg`.
- `counter` (`boolean`): Counts the letters, up to `maxLength` if there is one.
- `multiline` (`boolean`): For a long text, in several lines.

In Vue, also: `v-model`.

### `<NumberField>`

A field for a number, which it shows as the language writes it.

- `prefix` (`string`): Short text that is always before the number.
- `suffix` (`string`): Short text that is always after the number.
- `buttons` (`boolean`, default `"true"`): With a button to go down and another one to go up.
- `label` (`content`): Its name, which moves up to leave room for the text.
- `helper` (`content`): Help under the field.
- `error` (`content`): What is wrong with it. Without it, the browser says it when the form is sent.
- `variant` (`"outlined" | "filled"`, default `"outlined"`): With a border or with color.
- `classic` (`boolean`): Classic Compose styling: `4px` corners with notched outline or filled bottom indicator.
- `leading` (`content`): An icon or a button before the text.
- `trailing` (`content`): An icon or a button after the text.
- `onChange` (event, `CustomEvent<NumberFieldDetail>`): The number that the user stays with.
- `onInput` (event, `CustomEvent<NumberFieldDetail>`): Each number that the user goes through, also while writing it.
- `value`, `defaultValue` (`number`): The number, or `null` while there is none.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `min` (`number`): The smallest number that is right.
- `max` (`number`): The largest number that is right.
- `locale` (`string`): Language of the number. By default, the one of the page.
- `step` (`number | "any"`): Which numbers are right, counting from `min`: with `0.5`, only wholes and halves; with `any`, all of them. By default, `1`; with a `currency`, its smallest coin.
- `increment` (`number`): How much each press adds or takes away. By default, `step`; without one, `1`.
- `currency` (`string`): The number is money, in this currency: `EUR`.
- `unit` (`string`): The number is a quantity of this unit, by its name in `Intl`: `kilogram`, `percent`.
- `formatOptions` (`Intl.NumberFormatOptions`): Any other look, with the options of `Intl.NumberFormat`.

In Vue, also: `v-model`, `v-model:value`.

### `<MaskedField>`

A box for a text with a shape: a phone, a card, the plate of a car.

- `mask` (required, `string`): The shape of the text, as in `createMask`: `00/00/0000`.
- `prefix` (`string`): Short text that is always before what is written, like `$`.
- `variant` (`"outlined" | "filled"`, default `"outlined"`): With a border or with color.
- `label` (`content`): Its name, which moves up to leave room for the text.
- `error` (`content`): What is wrong with it. Without it, the browser says it when the form is sent.
- `leading` (`content`): An icon or a button before the text.
- `trailing` (`content`): An icon or a button after the text.
- `helper` (`content`): Help under the field.
- `classic` (`boolean`): Classic Compose styling: `4px` corners with notched outline or filled bottom indicator.
- `suffix` (`string`): Short text that is always after what is written, like `kg`.
- `counter` (`boolean`): Counts the letters, up to `maxLength` if there is one.

In Vue, also: `v-model`.

## Classes and attributes

- `.mn-field`, `.mn-field-box` (`class`): The field and its box, with an `<input>`, a `<textarea>` or a `<select>` inside.
- `data-mn-variant` (`"outlined" | "filled"`, default `"outlined"`): On `.mn-field`. With a border or filled.
- `data-mn-style` (`"classic"`): On `.mn-field`. Classic look: 4px corners with a notched outline or filled bottom indicator.
- `.mn-field-label` (`class (<label>)`): The label. It goes after the control, which needs a placeholder: a space is enough.
- `.mn-field-prefix`, `.mn-field-suffix` (`class`): Fixed text before or after what is written.
- `.mn-field-supporting` (`class`): The line below. A screen reader reads it with the field.
- `data-mn-helper-msg`, `data-mn-error-msg` (`attribute`): In the line below: the help and the message, which takes its place when something is wrong.
- `data-mn-counter` (`attribute`): In the line below: how many letters so far, and how many fit if there is a maxlength.
- `data-mn-error` (`boolean`): On `.mn-field`. Shows it as an error; the form adds it and takes it away.
- `data-mn-validate` (`boolean`): On `<form>`. The messages show in each field instead of in the bubbles of the browser.
- `data-mn-password-toggle` (`attribute`): On a button of the field: shows and hides the password.
- `data-mn-clear` (`attribute`): On a button of the field: empties it. It is hidden while there is nothing to clear.
- `data-mn-mask` (`text`): On `<input>`. 0 is a digit, L a letter and A any of them; 9, ? and a are the same ones, but can be missing. After > they turn into capitals, and || separates several masks.
- `.mn-number-field` (`class`): Wraps a field with a number. It uses min, max, step, value and name of its `<input>`.
- `data-mn-currency` (`currency code`): On `.mn-number-field`. The number is money: EUR, USD.
- `data-mn-unit` (`unit of Intl`): On `.mn-number-field`. What the number measures: kilogram, percent.
- `data-mn-increment` (`number`, default `step, or 1`): On `.mn-number-field`. How much each press adds or takes away.
- `data-mn-min`, `data-mn-max`, `data-mn-step` (`number`, default `the <input>’s`): On `.mn-number-field`. The limits and the steps that are right; `data-mn-step="any"` takes any decimal.
- `data-mn-buttons` (`"false"`): On `.mn-number-field`. Without the buttons that add and take away.
- `data-mn-step-down`, `data-mn-step-up` (`attribute`): On the buttons that the page already has: they take away and add.
- `data-mn-locale` (`language`, default `the one of the page`): On `.mn-number-field`. How the number is written: es-ES, en-US.
- `data-mn-value`, `data-mn-name` (`text`, default `the <input>’s`): On `.mn-number-field`. The number at the start and its name in the form.
- `.mn-field-swatch` (`class`): The round swatch of an `<input type="color">`, next to its code.
- `data-mn-seed-tint` (`boolean`): On any element: its colors come from the one in `--mn-seed`.
- `.mn-field-file` (`class`): A field for files: they are chosen or dropped on it, which `data-mn-dragging` marks.
- `.mn-field-file-value`, `.mn-field-file-add` (`class`): In a filled file field: the text with what was chosen and the button that opens the folder. If they are missing, they are created.
- `.mn-field-group` (`class`): Joins up to three fields. With `data-mn-orientation="vertical"`, one over the other.
- `data-mn-autofilled` (`boolean (set by the field)`): On `.mn-field`, while it has what the browser filled in.

## JavaScript

- `enhanceForm(form, options?)` (`() => void`): Checks each field when it changes and everything on sending. submit only reaches the page if all is right. Automatic with `data-mn-validate`.
- `validateForm(form, options?)` (`boolean`): Checks a form or a `<fieldset>`, shows what is wrong and takes the cursor to the first thing.
- `validateField(field, options?)` (`{ valid, message, validity }`): Checks a field, a checkbox or a group of options, and shows its message.
- `enhanceField(field, options?)` (`() => void`): The counter, the buttons that show and clear, the color with its code, the files and the handle of a `<textarea>`.
- `enhanceNumberField(el, options?)` (`NumberFieldHandle`): Options: value, min, max, step, increment, currency, unit, formatOptions, locale, name, buttons, onInput and onChange. Returns how to undo it, with `getValue()`, setValue(value) and `refresh()`.
- `enhanceMaskedField(input, options?)` (`MaskedFieldHandle`): Options: mask, onInput and onChange, which get { value, unmasked, complete }. Returns how to undo it, with `refresh()` for when the page changes the text.
- `createMask(mask)` (`Mask`): A mask without a field, with format(text), unmask(text), isComplete(text) and pattern.

## Events

- `input` (`Event | CustomEvent<NumberFieldDetail>`): With each letter. In `.mn-number-field`, with each number it goes through: { value }.
- `change` (`Event | CustomEvent<NumberFieldDetail>`): On leaving the field or choosing something. In `.mn-number-field`, { value } with the number, or null if it is empty.
- `invalid` (`Event (native, cancelable)`): On a control that is not right, when it is checked. With `preventDefault()`, the page shows the message in its own way.

## Notes

- The text of the message comes from `data-mn-error-msg`. Without it, the browser says it in the language of its user, or the page with `setCustomValidity()`.
- In a field with a pattern, the title explains what is asked for and is added to the message.
- The number is sent plain: it shows €12,499.50 and 12499.5 arrives.
- A `<textarea>` grows on its own where the browser knows field-sizing. In the others, the handle stretches it.
- Without JavaScript, the label only moves up if the control has a placeholder, even if it is a space.
- Each system draws the list that a `<select>` opens. If you need the same one everywhere, use the select component.
- `data-mn-seed-tint` approximates the tones with CSS. For an exact palette, use `@moni-labs/ui-theme`.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | Goes through the field, its buttons and the color swatch. It skips the ones that add and take away: the arrows do that. |
| `↑ / ↓` | In a number, adds or takes away. On the handle of a long text, changes its height. |
| `Shift + ↑ / ↓` | In a number, ten steps at once. On the handle, a double step. |
| `Page Up / Page Down` | In a number, ten steps at once. |
| `Home` | On the handle, goes back to the height of the text. |
| `Enter` | Takes the number as it is and sends the form. |
| `Backspace` | With a mask, skips the marks and deletes the last thing that was written. |

- With the keyboard, a 3px ring inside the field, in the error color if something is wrong. With mouse or touch the cursor is enough.
- The color swatch has a 3px ring of its own.
- On sending with errors, the cursor goes to the first field that is wrong.
- Minimum 48dp height even at density -3 and >= 48dp hit target on `<input type="color">` and `.mn-field-file-add`.
- Under forced-colors: active, uses CanvasText, Highlight on focus, and a 2px dashed border on error.
- The label jumps to its place instead of moving up, and the colors change in 80ms.
- The button with the eye says with `aria-pressed` whether it is pressed: change its icon, but always leave the same name.
- Do not put what is asked for only in the placeholder: it goes away while typing.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Height | `.mn-field-box` | 56px | 4px less at each level of density, down to 48px |
| At the sides | `padding-inline` | 16px | The same between the icon and the text |
| Icon | `.mn-field-box > svg` | 24px | - |
| Help | `.mn-field-supporting` | 2px | From the field. At the sides, 16px |
| Several lines | `textarea` | 84px | Tall, at least. It grows with the text |
| Joined fields | `.mn-field-group` | 2px | Between them, with 4px corners |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Outlined | `--mn-color-outline-variant` | border | - |
| Filled | `--mn-color-surface-container` | background | - |
| Value and label | `--mn-color-on-surface / --mn-color-on-surface-variant` | value / label | - |
| With an error | `--mn-color-error / --mn-color-error-container` | border / background | The background, only when filled |
| Corners | `--mn-field-radius` | 16px | - |
| Type | `--mn-type-body-large-size` | 16px | The label, once up, 11px. The help, the same |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover | `:hover` | 8% | - |
| With the focus | `:focus-visible` | 3px | With the keyboard. When pressed, the text cursor is enough |
| Read-only | `readonly` | color | The value, in `--mn-color-on-surface-variant` |
| Disabled | `:disabled` | 10% / 38% | The container, and what is inside |
| High contrast | `forced-colors` | border | With an error, the border is dashed |
