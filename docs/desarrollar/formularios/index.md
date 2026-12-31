# Forms

A normal form. The browser checks each field, and Moni UI shows the error in its place.

## It checks itself

Send it empty: each field says what is missing, and the cursor goes to the first one.

```html
<form data-mn-validate>
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="email" name="email" type="email" required
        class="mn-field-input" placeholder=" ">
      <label class="mn-field-label" for="email">Email</label>
    </div>
    <div class="mn-field-supporting">We will send your bookings here</div>
  </div>

  <button type="submit" class="mn-button">Create account</button>
</form>
```

## The text of the errors

The rules are the ones of HTML: `required`, `type`, `pattern`, `min`… If you say nothing, the browser writes the message, in the language of each person.

```html
<div class="mn-field">
  <div class="mn-field-box">
    <input id="email" name="email" type="email" required
      class="mn-field-input" placeholder=" ">
    <label class="mn-field-label" for="email">Email</label>
  </div>
  <div class="mn-field-supporting">
    <span data-mn-error-msg>Write an email, like nora@mail.com</span>
  </div>
</div>
```

```ts
import { validateField } from '@moni-labs/ui';

const email = form.elements.namedItem('email') as HTMLInputElement;

if (response.status === 409) {
  email.setCustomValidity('There is already an account with this email');
  validateField(email.closest<HTMLElement>('.mn-field')!);
  email.addEventListener('input', () => email.setCustomValidity(''), { once: true });
}
```

```ts
import { validateForm } from '@moni-labs/ui';

nextButton.addEventListener('click', () => {
  const step = form.querySelector<HTMLFieldSetElement>('fieldset:not([hidden])')!;
  if (validateForm(step)) showNextStep();
});
```

- For a checkbox or a group of options, the message goes in an element with `data-mn-error-msg` right after it.
- `configureMoni({ labels: { required: 'This one is missing' } })` changes the one of every empty field at once.
- `submit` only reaches your code when everything is right. A button with `formnovalidate` sends without checking.
- In React and Vue, start the form with [`useEnhancer(enhanceForm)`](../frameworks/index.md).

## Each control sends its value

Change something: below is what your server would receive.

```html
<form action="/rooms">
  <mn-button-group name="beds" selection-required aria-label="Beds">
    <button class="mn-button" value="1" aria-pressed="true">One bed</button>
    <button class="mn-button" value="2">Two beds</button>
  </mn-button-group>

  <mn-slider mode="range" name="price" max="400" value-start="80" value-end="240"
    aria-label="Price per night"></mn-slider>

  <label>With breakfast <mn-switch name="breakfast" checked></mn-switch></label>
</form>
```

## What each one sends

They all need a `name`. The ones that take several values send them with the same name, one after another.

| Control | For example | What it is |
| --- | --- | --- |
| `<mn-switch>` | `wifi=on` | Its value, while it is on |
| `<mn-slider>` | `price=80&price=240` | The number, or both ends |
| `<mn-number-field>` | `guests=1250` | The number, without commas or currency |
| `<mn-date-field>` | `day=2026-03-15` | The day, or the first and the last |
| `<mn-time-picker>` | `time=18:45` | The time, always in 24 hours |
| `<mn-select>` | `language=es` | The value of the option |
| `<mn-combobox>` | `city=mad&city=lpz` | One for each chosen option |
| `<mn-chip-set>` | `type=photo&type=video` | One for each chosen chip |
| `<mn-button-group>` | `beds=2` | The value of the chosen button |
| `<mn-otp-input>` | `code=482915` | The whole code |
| `<mn-scroll-field>` | `minutes=30` | The text in the center |

- With classes it is the same: the name goes in `data-mn-name`, and in a field, in its `<input>`.
- Clearing the form, `<fieldset disabled>` and going back in the browser work like in any other control.

## With its format

Type only the digits: the dashes, the commas and the currency appear on their own.

```html
<div class="mn-field">
  <div class="mn-field-box">
    <input id="phone" name="phone" type="tel" data-mn-mask="000-000-0000"
      class="mn-field-input" placeholder=" ">
    <label class="mn-field-label" for="phone">Phone</label>
  </div>
</div>

<div class="mn-number-field" data-mn-currency="USD">
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="budget" name="budget" type="number" step="50"
        class="mn-field-input" placeholder=" ">
      <label class="mn-field-label" for="budget">Budget</label>
    </div>
  </div>
</div>
```

## Writing a mask

It goes in `data-mn-mask`. What is not in this list is written as it is, and the field puts it.

- `0`, `9`: A digit. With `9` it can be missing.
- `L`, `?`: A letter. With `?` it can be missing.
- `A`, `a`: A letter or a digit. With `a` it can be missing.
- `>`, `<`: What follows, in capitals or in small letters: `>LL-0000`.
- `||`: Between two masks: the one that fits best is used.
- `\`: Before one of these letters, it leaves it as it is.
