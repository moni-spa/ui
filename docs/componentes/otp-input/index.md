# Verification code

One box per digit to type the code that comes by email or message.

Each digit goes in its own box and the cursor moves on by itself. A pasted code spreads over all of them.

- The whole code can be pasted in any box.
- On phones, the keyboard offers the code that has just arrived.
- Deleting goes back to the previous box.
- The digits can be hidden, as in a PIN.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/field.min.css`.

## Use

A group of boxes that works as a single field. The form receives the whole code, without spaces.

**Web Component**

```html
<form>
  <mn-otp-input name="code" label="Code" length="6" required></mn-otp-input>
  <button class="mn-button">Sign in</button>
</form>
```

**HTML**

```html
<form>
  <div class="mn-otp-input" data-mn-name="code" data-mn-length="6" data-mn-required
       aria-label="Code"></div>
  <button class="mn-button">Sign in</button>
</form>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceOtpInput } from '@moni-labs/ui';

const code = enhanceOtpInput(element, {
  length: 6,
  onComplete: ({ value }) => checkCode(value),
});

code.setValue('');
code.focus(); // the first empty box
```

## Examples

### In use

Type or paste 123456. Any other code shows the warning.

```js
const code = document.querySelector('mn-otp-input');

code.addEventListener('complete', async (event) => {
  const isRight = await checkCode(event.detail.value);
  code.toggleAttribute('data-mn-error', !isRight);
});
```

### Types

From 2 to 12 boxes, with digits, letters, or both.

```html
<mn-otp-input label="Code"></mn-otp-input>

<mn-otp-input label="Booking" length="5" type="alphanumeric"></mn-otp-input>

<mn-otp-input label="PIN" length="4" mask></mn-otp-input>
```

### States

The border says which ones are full and whether the code failed.

```html
<mn-otp-input label="Code" length="4" value="28"></mn-otp-input>

<mn-otp-input label="Code" length="4" data-mn-error aria-describedby="wrong"></mn-otp-input>
<p id="wrong">The code is not right</p>

<mn-otp-input label="Code" length="4" value="2846" disabled></mn-otp-input>
```

### Send it when complete

Without a button: the form is sent with the last digit.

```js
const code = document.querySelector('mn-otp-input');

code.addEventListener('complete', () => code.form.requestSubmit());
```

### Say that it is not right

The message shows on the line below, and goes away on typing again.

```html
<form data-mn-validate>
  <mn-otp-input name="code" label="Code"></mn-otp-input>
  <p data-mn-error-msg></p>
</form>

<script type="module">
  import { validateField } from '@moni-labs/ui';

  const code = document.querySelector('mn-otp-input');

  code.addEventListener('input', () => code.setCustomValidity(''));

  code.addEventListener('complete', async () => {
    if (await checkCode(code.value)) return code.form.requestSubmit();
    code.setCustomValidity('The code is not right');
    validateField(code);
  });
</script>
```

### In React

```tsx
import { OtpInput } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Code() {
  const [isWrong, setIsWrong] = useState(false);

  return (
    <>
      <OtpInput
        label="Code"
        error={isWrong}
        aria-describedby="wrong"
        onInput={() => setIsWrong(false)}
        onComplete={async (event) => setIsWrong(!(await checkCode(event.detail.value)))}
      />
      <p id="wrong" role="alert">{isWrong && 'The code is not right'}</p>
    </>
  );
}
```

### In Vue

```vue
<script setup lang="ts">
import { OtpInput } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const code = ref('');
const isWrong = ref(false);

async function onComplete() {
  isWrong.value = !(await checkCode(code.value));
}
</script>

<template>
  <OtpInput v-model="code" label="Code" :error="isWrong" @complete="onComplete" />
</template>
```

## Custom elements

### `<mn-otp-input>`

One box for each character of a code that arrives by message, or of a PIN. It fires `input` with each character, `change` when the user is done and `complete` when every box is full, with an `OtpInputDetail`.

- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `value` (`string`): What is written in the boxes.
- `length` (`number`, default `6`): How many characters, from 2 to 12.
- `type` (`"numeric" | "alphanumeric"`, default `"numeric"`): Only digits, or letters too.
- `mask` (`boolean`): Hides what is written, like a password.
- `label` (`string`): Text for screen readers. By default, the one of the language in use.
- `input` (event, `CustomEvent<OtpInputDetail>`): A character has been written or deleted.
- `change` (event, `CustomEvent<OtpInputDetail>`): The code is complete, or the user has left it with another value.
- `complete` (event, `CustomEvent<OtpInputDetail>`): Every box is full.

## React and Vue

### `<OtpInput>`

One box for each character of a code that arrives by message, or of a PIN.

- `error` (`boolean`): Something is wrong with it.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `value`, `defaultValue` (`string`): What is written in the boxes.
- `length` (`number`, default `6`): How many characters, from 2 to 12.
- `type` (`"numeric" | "alphanumeric"`, default `"numeric"`): Only digits, or letters too.
- `mask` (`boolean`): Hides what is written, like a password.
- `label` (`string`): Text for screen readers. By default, the one of the language in use.
- `onInput` (event, `CustomEvent<OtpInputDetail>`): A character has been written or deleted.
- `onChange` (event, `CustomEvent<OtpInputDetail>`): The code is complete, or the user has left it with another value.
- `onComplete` (event, `CustomEvent<OtpInputDetail>`): Every box is full.

In Vue, also: `v-model`.

## Classes and attributes

- `.mn-otp-input` (`class`): The group. It creates its boxes, or uses the `<input>` elements that it already has inside.
- `data-mn-length` (`number`, default `6`): How many boxes, from 2 to 12.
- `data-mn-type` (`"numeric" | "alphanumeric"`, default `"numeric"`): Only digits, or letters too. Anything else does not go in.
- `data-mn-mask` (`boolean`): Hides what is written, as in a password.
- `data-mn-value` (`text`): What it has written at the start.
- `data-mn-name` (`text`): Its name in the form.
- `data-mn-required` (`boolean`): The form is not sent until all of them are full.
- `data-mn-error` (`boolean`): The code is not right: its color changes and a screen reader says so.
- `aria-label` (`text`, default `the one of the language`): The name of the group. Each box adds its number.
- `aria-disabled` (`"true"`): Turns all the boxes off.

## JavaScript

- `enhanceOtpInput(el, options?)` (`OtpInputHandle`): Options: `length`, `type`, `mask`, `value`, `name`, `required`, `onInput`, `onChange`, and `onComplete`. It returns how to remove it, with `getValue()`, `setValue(value)`, and `focus()`.

## Events

- `input` (`CustomEvent<OtpInputDetail>`): Something has been written or deleted: `{ value, complete }`.
- `change` (`CustomEvent<OtpInputDetail>`): The code is complete, or it was left with another value.
- `complete` (`CustomEvent<OtpInputDetail>`): Every box is full.

## Notes

- Changing the value from code fires no event.
- Phones offer the code that has just arrived because the first box has `autocomplete="one-time-code"`.
- If you import the CSS by component: field.min.css.
- Phones only offer the code if the message has it as the system expects.

## Accessibility

| Key | What it does |
| --- | --- |
| `A digit or a letter` | Writes it and moves on to the next box. If there was another one, it takes its place. |
| `Backspace` | Empties the box. If it is already empty, it empties the previous one. |
| `← / →` | Goes from one box to another. |
| `Home / End` | Goes to the first or the last one. |
| `Ctrl + V` | Spreads the pasted code over the boxes. |

- Focus moves on while typing and, at the end, stays in the last box.
- The box with the focus has a thicker border.
- Each box is 48 pixels wide and 56 tall.
- With forced colors, an error shows by its dashed border.
- With prefers-reduced-motion, the border changes color almost at once. Nothing moves.
- Give plenty of time: reading the code and typing it can take several minutes.
- Always let people paste it, also if it is a PIN.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Box width | `.mn-otp-input-cell` | 48px | If they do not fit, it goes down to 36px before taking another line |
| Box height | `--mn-density` | 56px | 52px with density -1 and 48px with density -2 |
| Between boxes | `.mn-otp-input` | 8px | - |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Text size | `--mn-type-headline-small-size` | 24px | - |
| Corners | `--mn-field-radius` | 16px | - |
| Border of an empty one | `--mn-color-outline-variant` | color | - |
| Border of a full one | `--mn-color-outline` | color | - |
| Digits | `--mn-color-on-surface` | color | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| With the focus | `--mn-color-primary` | 2px | The border |
| With an error | `--mn-color-error` | 1px | The border of all of them |
| Disabled | `aria-disabled="true"` | 38% | Opacity |
| High contrast | `forced-colors` | color | With the focus, the selection one of the system. With an error, the border is dashed |
