# Date & time

Calendars, clocks, and wheels to choose a day, a stretch of days, or a time.

Type the date in its field or tap it on the calendar. The time, on a clock or on a wheel.

- The field understands a date however you write it: 1/5, 1-5-27, or 01052027.
- It works for one day or for several in a row, like the nights of a trip.
- The calendar and the clock also open in a dialog, with Cancel and Confirm.
- Wheels are for short values: the minutes of an alarm, or degrees.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/pickers.min.css`.

## Use

A date field, a calendar, a clock, and a wheel. All four go in a form with their name: dates are sent as 2026-03-15 and times as 18:45, as in the fields of the browser.

**Web Component**

```html
<mn-date-field name="arrival" label="Arrival day" min="2026-03-01"></mn-date-field>

<mn-date-picker name="day" value="2026-03-15"></mn-date-picker>

<mn-time-picker name="time" value="18:45" minute-step="5" is-24h></mn-time-picker>

<mn-scroll-field name="minutes" items="00,15,30,45" value="30" label="Minutes"></mn-scroll-field>
```

**HTML**

```html
<div class="mn-date-field">
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="arrival" name="arrival" type="date" class="mn-field-input" min="2026-03-01" />
      <label class="mn-field-label" for="arrival">Arrival day</label>
    </div>
  </div>
</div>

<div class="mn-date-picker" data-mn-name="day" data-mn-value="2026-03-15"></div>

<div class="mn-time-picker" data-mn-name="time" data-mn-value="18:45" data-mn-minute-step="5" data-mn-is-24h></div>

<div class="mn-scroll-field" data-mn-name="minutes" data-mn-items="00,15,30,45" data-mn-value="30" aria-label="Minutes"></div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhanceDateField, enhanceDatePicker, enhanceScrollField, enhanceTimePicker } from '@moni-labs/ui';

const arrival = enhanceDateField(arrivalField, {
  min: new Date(),
  onChange: ({ iso }) => {},
});
arrival.setValue('2026-03-20');

enhanceDatePicker(calendar, { mode: 'range', onInput: ({ start, end }) => {} });
enhanceTimePicker(clock, { minuteStep: 5, onChange: ({ value }) => {} });
enhanceScrollField(wheel, { items: ['00', '15', '30', '45'], loop: false });
```

## Examples

### Date field

Type “1/5” and leave the field: the date completes itself. Or tap it on the calendar.

```html
<div class="mn-date-field">
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="flight" name="flight" type="date" class="mn-field-input" min="2026-12-29" />
      <label class="mn-field-label" for="flight">Outbound flight</label>
    </div>
  </div>
</div>

<div class="mn-date-field" data-mn-mode="range" data-mn-confirm>
  <div class="mn-field">
    <div class="mn-field-box">
      <input id="nights" name="nights" type="date" class="mn-field-input" />
      <label class="mn-field-label" for="nights">Hotel nights</label>
    </div>
  </div>
</div>
```

### Calendar

The docked one hangs from a field. The one for a dialog shows the date in large type and suits a phone.

```html
<div class="mn-date-picker" data-mn-variant="docked" data-mn-confirm></div>

<div class="mn-date-picker" data-mn-confirm>
  <div class="mn-date-picker-headline">
    <span>Arrival</span>
    <output>Which day?</output>
  </div>
</div>
```

### Selection

Tap one day, or two to mark several in a row. Today always has a ring.

```html
<div class="mn-date-picker" data-mn-min="2026-12-29" data-mn-max="2027-01-12"></div>

<div class="mn-date-picker" data-mn-mode="range" data-mn-first-day="1"></div>
```

### Clock

First the hour, then the minutes; the keyboard button lets you type them.

```html
<mn-time-picker value="09:30" minute-step="5" confirm></mn-time-picker>

<mn-time-picker value="18:45" minute-step="5" is-24h confirm></mn-time-picker>
```

### In a dialog

Tap the day or the time: its picker opens, and nothing changes until you confirm.

```html
<button type="button" class="mn-button" commandfor="time" command="show-modal">20:30</button>

<dialog class="mn-dialog" id="time" closedby="any" aria-label="Dinner time">
  <mn-time-picker value="20:30" confirm></mn-time-picker>
</dialog>
```

### Wheels

Drag or spin the wheel; tap the value in the center to type it instead.

```html
<mn-scroll-field items="18,19,20,21,22,23,24" value="21" loop="false" label="Temperature"></mn-scroll-field>

<!-- The hour and the minutes, together -->
<div class="mn-scroll-time-picker">
  <mn-scroll-field items="01,02,03,04,05,06,07,08,09,10,11,12" value="07" label="Hour"></mn-scroll-field>
  <span class="mn-time-picker-sep" aria-hidden="true">:</span>
  <mn-scroll-field items="00,15,30,45" value="00" label="Minutes"></mn-scroll-field>
</div>
```

### Sizes

The width comes from the number of digits; the next values peek out above and below.

```html
<mn-scroll-field items="2,3,4,5,6" value="4" loop="false" label="Travelers"></mn-scroll-field>
<mn-scroll-field items="430,440,450,460,470" value="450" loop="false" label="Miles" data-mn-digits="3"></mn-scroll-field>
<mn-scroll-field items="1300,1400,1500,1600,1700" value="1500" loop="false" label="Budget" data-mn-digits="4"></mn-scroll-field>
```

### In context

Three wheels share out the light of a photo: spin one and watch it brighten or darken.

```html
<mn-scroll-field items="200,250,320,400,500,640,800" value="400" loop="false" label="Sensitivity"></mn-scroll-field>
<mn-scroll-field items="1/60,1/125,1/250,1/500,1/1000" value="1/250" loop="false" label="Speed"></mn-scroll-field>
<mn-scroll-field items="f/2.8,f/3.5,f/4,f/5.6,f/8" value="f/4" loop="false" label="Aperture"></mn-scroll-field>
```

### From the system

The date and time fields of the device itself, with the look of the rest.

```html
<div class="mn-field">
  <div class="mn-field-box">
    <input id="arrival" type="date" class="mn-field-input" />
    <label class="mn-field-label" for="arrival">Arrival day</label>
  </div>
</div>
```

### Several nights in a form

Each date is sent with its own name.

```html
<form action="/book">
  <mn-date-field mode="range" name-start="arrival" name-end="departure" label="Nights" required></mn-date-field>
</form>

<!-- /book?arrival=2026-12-30&departure=2027-01-05 -->
```

### Days that cannot be chosen

min and max set the limits; a function decides on the rest. If its answer changes, ask again with `refresh()`.

```ts
import { enhanceDateField } from '@moni-labs/ui';

let full = new Set<string>();
const visit = enhanceDateField(visitField, {
  // Closed on Sundays and on full days
  isDateDisabled: (day) => day.getDay() === 0 || full.has(day.toLocaleDateString('sv')),
});

full = new Set(await loadFullDays());
visit.refresh();
```

### A clock in its dialog

With confirm, the buttons close the dialog. change arrives when the time is confirmed; if it is canceled, the one before comes back.

```html
<button type="button" class="mn-button" id="open" commandfor="time" command="show-modal">18:45</button>

<dialog class="mn-dialog" id="time" closedby="any" aria-label="Departure time">
  <div class="mn-time-picker" data-mn-confirm data-mn-value="18:45"></div>
</dialog>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
  document.querySelector('#time').addEventListener('change', (event) => {
    document.querySelector('#open').textContent = event.detail.formatted;
  });
</script>
```

## Custom elements

### `<mn-date-field>`

A field to write a date, with a button that opens a calendar to choose it. It fires `change` with a `DateFieldDetail` when the user leaves the field, presses Enter or chooses a day.

- `value` (`string`): `2026-03-15`, or `2026-03-15/2026-03-20` in a range. Empty while nothing is chosen.
- `value-start` (`string`): First day of a range.
- `value-end` (`string`): Last day of a range.
- `min` (`string`): First day that can be chosen, as `2026-03-15`.
- `max` (`string`): Last day that can be chosen.
- `mode` (`"range" | "single"`, default `"single"`): One day, or a range of days.
- `locale` (`string`): Language of the texts. By default, the one of the page.
- `first-day` (`number`): First day of the week, from 0 (Sunday) to 6. By default, the one of the language.
- `name-start` (`string`): Name in the form of the first day, when it is not `name`.
- `name-end` (`string`): Name in the form of the last day, when it is not `name`.
- `isDateDisabled` (property, `(date: Date) => boolean`): Returns `true` for the days that cannot be chosen.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `label` (`string`): Name of the field, which moves up once there is something in it.
- `helper` (`string`): Help under the field.
- `variant` (`"outlined" | "filled"`, default `"outlined"`): With an outline, or filled.
- `clearable` (`boolean`): With a button that empties the field.
- `confirm` (`boolean`): With buttons to cancel and to accept: until then, the calendar changes nothing.
- `show()` (method): Opens the calendar.
- `close()` (method): Closes it.
- `change` (event, `CustomEvent<DateFieldDetail>`): There is another date, or none any more.
- `openchange` (event, `CustomEvent<OpenDetail>`): The calendar has opened or closed.

### `<mn-date-picker>`

A calendar to choose a day or a range of days. It fires `input` with every pick and `change` when the value is complete, both with a `DatePickerDetail`.

- `value` (`string`): `2026-03-15`, or `2026-03-15/2026-03-20` in a range. Empty while nothing is chosen.
- `value-start` (`string`): First day of a range.
- `value-end` (`string`): Last day of a range.
- `min` (`string`): First day that can be chosen, as `2026-03-15`.
- `max` (`string`): Last day that can be chosen.
- `mode` (`"range" | "single"`, default `"single"`): One day, or a range of days.
- `locale` (`string`): Language of the texts. By default, the one of the page.
- `first-day` (`number`): First day of the week, from 0 (Sunday) to 6. By default, the one of the language.
- `name-start` (`string`): Name in the form of the first day, when it is not `name`.
- `name-end` (`string`): Name in the form of the last day, when it is not `name`.
- `isDateDisabled` (property, `(date: Date) => boolean`): Returns `true` for the days that cannot be chosen.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `variant` (`"modal" | "docked"`, default `"modal"`): For a dialog, or to hang from a field, with menus for the month and the year.
- `confirm` (`boolean`): With buttons to cancel and to accept, which close the dialog that it is in.
- `input` (event, `CustomEvent<DatePickerDetail>`): A day has been picked, also the first one of a range.
- `change` (event, `CustomEvent<DatePickerDetail>`): The day or the whole range has been chosen.

### `<mn-time-picker>`

A clock to choose an hour and its minutes. It fires `input` while the hand moves and `change` when it is released, both with a `TimePickerDetail`.

- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `value` (`string`): Time in 24 hours: `18:45`.
- `minute-step` (`number`, default `1`): Minutes between two choices.
- `is-24h` (`boolean`): Clock of 24 hours, without AM and PM.
- `mode` (`"dial" | "input"`, default `"dial"`): Starts with the clock, or with two boxes to type in.
- `orientation` (`"horizontal" | "vertical" | "auto"`): Time above the clock or beside it. `auto` depends on the room there is.
- `confirm` (`boolean`): With buttons to cancel and to accept, which close the dialog that it is in.
- `input` (event, `CustomEvent<TimePickerDetail>`): The hand of the clock moves.
- `change` (event, `CustomEvent<TimePickerDetail>`): The time has been chosen.

### `<mn-scroll-field>`

A short list that turns like a wheel. It fires `change` with a `ScrollFieldDetail`.

- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `items` (`string`, default `"00,15,30,45"`): Texts to choose from, separated by commas.
- `value` (`string`): Text of the chosen one.
- `index` (`number`, default `0`): Position of the one it starts with, when there is no `value`.
- `loop` (`boolean`, default `true`): After the last one comes the first. By default, it does.
- `label` (`string`): Text for screen readers.
- `change` (event, `CustomEvent<ScrollFieldDetail>`): Another one has been chosen.

## React and Vue

### `<DateField>`

A field to write a date in, or to choose it in the calendar that its button opens.

- `clearable` (`boolean`): With a button that empties the field.
- `label` (`content`): Its name, which moves up to leave room for the text.
- `helper` (`content`): Help under the field.
- `error` (`content`): What is wrong with it. Without it, the browser says it when the form is sent.
- `variant` (`"outlined" | "filled"`, default `"outlined"`): With a border or with color.
- `classic` (`boolean`): Classic Compose styling: `4px` corners with notched outline or filled bottom indicator.
- `leading` (`content`): An icon or a button before the text.
- `trailing` (`content`): An icon or a button after the text.
- `onChange` (event, `CustomEvent<DateFieldDetail>`): There is another date, or none any more.
- `value`, `defaultValue` (`string`): `2026-03-15`, or `2026-03-15/2026-03-20` in a range. Empty while nothing is chosen.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `onOpenChange` (event, `CustomEvent<OpenDetail>`): The calendar has opened or closed.
- `valueStart`, `defaultValueStart` (`string`): First day of a range.
- `valueEnd`, `defaultValueEnd` (`string`): Last day of a range.
- `min` (`string`): First day that can be chosen, as `2026-03-15`.
- `max` (`string`): Last day that can be chosen.
- `mode` (`"range" | "single"`, default `"single"`): One day, or a range of days.
- `locale` (`string`): Language of the texts. By default, the one of the page.
- `firstDay` (`number`): First day of the week, from 0 (Sunday) to 6. By default, the one of the language.
- `nameStart` (`string`): Name in the form of the first day, when it is not `name`.
- `nameEnd` (`string`): Name in the form of the last day, when it is not `name`.
- `isDateDisabled` (`(date: Date) => boolean`): Returns `true` for the days that cannot be chosen.
- `confirm` (`boolean`): With buttons to cancel and to accept: until then, the calendar changes nothing.

In Vue, also: `v-model`, `v-model:value`, `v-model:valueStart`, `v-model:valueEnd`.

### `<DatePicker>`

A calendar to choose a day or a range of days.

- `value`, `defaultValue` (`string`): `2026-03-15`, or `2026-03-15/2026-03-20` in a range. Empty while nothing is chosen.
- `valueStart`, `defaultValueStart` (`string`): First day of a range.
- `valueEnd`, `defaultValueEnd` (`string`): Last day of a range.
- `min` (`string`): First day that can be chosen, as `2026-03-15`.
- `max` (`string`): Last day that can be chosen.
- `mode` (`"range" | "single"`, default `"single"`): One day, or a range of days.
- `locale` (`string`): Language of the texts. By default, the one of the page.
- `firstDay` (`number`): First day of the week, from 0 (Sunday) to 6. By default, the one of the language.
- `nameStart` (`string`): Name in the form of the first day, when it is not `name`.
- `nameEnd` (`string`): Name in the form of the last day, when it is not `name`.
- `isDateDisabled` (`(date: Date) => boolean`): Returns `true` for the days that cannot be chosen.
- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `variant` (`"modal" | "docked"`, default `"modal"`): For a dialog, or to hang from a field, with menus for the month and the year.
- `confirm` (`boolean`): With buttons to cancel and to accept, which close the dialog that it is in.
- `onInput` (event, `CustomEvent<DatePickerDetail>`): A day has been picked, also the first one of a range.
- `onChange` (event, `CustomEvent<DatePickerDetail>`): The day or the whole range has been chosen.

In Vue, also: `v-model`, `v-model:valueStart`, `v-model:valueEnd`.

### `<TimePicker>`

A clock to choose an hour and its minutes.

- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `value`, `defaultValue` (`string`): Time in 24 hours: `18:45`.
- `minuteStep` (`number`, default `1`): Minutes between two choices.
- `is24h` (`boolean`): Clock of 24 hours, without AM and PM.
- `mode` (`"dial" | "input"`, default `"dial"`): Starts with the clock, or with two boxes to type in.
- `orientation` (`"horizontal" | "vertical" | "auto"`): Time above the clock or beside it. `auto` depends on the room there is.
- `confirm` (`boolean`): With buttons to cancel and to accept, which close the dialog that it is in.
- `onInput` (event, `CustomEvent<TimePickerDetail>`): The hand of the clock moves.
- `onChange` (event, `CustomEvent<TimePickerDetail>`): The time has been chosen.

In Vue, also: `v-model`.

### `<ScrollField>`

A short list that turns like a wheel.

- `name` (`string`): Name of the value in the form.
- `disabled` (`boolean`): It cannot be changed, and the form does not send it.
- `required` (`boolean`): The form is not sent without a value.
- `items` (`string`, default `"00,15,30,45"`): Texts to choose from, separated by commas.
- `value`, `defaultValue` (`string`): Text of the chosen one.
- `index` (`number`, default `0`): Position of the one it starts with, when there is no `value`.
- `loop` (`boolean`): After the last one comes the first. By default, it does.
- `label` (`string`): Text for screen readers.
- `onChange` (event, `CustomEvent<ScrollFieldDetail>`): Another one has been chosen.

In Vue, also: `v-model`.

## Classes and attributes

- `.mn-date-field` (`class`): Wraps a text field and adds the button of the calendar. It uses the name, value, min, max, and required of its `<input>`.
- `data-mn-calendar-toggle` (`attribute`): On a button the page already has: it opens the calendar, and the field draws no other.
- `data-mn-clear` (`attribute`): On a button of the field: empties it.
- `.mn-date-picker` (`class`): The calendar.
- `data-mn-variant` (`"modal" | "docked"`, default `"modal"`): On `.mn-date-picker`. For a dialog, or to hang from a field, with menus for the month and the year.
- `.mn-date-picker-headline` (`class`): Inside the calendar, on top: a label and an `<output>` with the chosen date.
- `data-mn-mode` (`"single" | "range"`, default `"single"`): On a date field or a calendar. One day, or several in a row.
- `data-mn-value` (`text`): What is chosen: 2026-03-15, 18:45, or the text of the wheel. For several days, 2026-03-15/2026-03-20.
- `data-mn-value-start`, `data-mn-value-end` (`text`): The first day and the last, one by one.
- `data-mn-min`, `data-mn-max` (`text`): The first day and the last that can be chosen.
- `data-mn-locale` (`language`, default `the one of the page`): On a date field or a calendar. How dates are written: en-US, es-ES.
- `data-mn-first-day` (`0–6`, default `the one of the language`): The day the week starts on. 0 is Sunday.
- `data-mn-confirm` (`boolean`): With Cancel and Confirm: nothing changes until it is confirmed. In a dialog, both close it.
- `data-mn-name` (`text`): The name in the form.
- `data-mn-name-start`, `data-mn-name-end` (`text`, default `data-mn-name`): For several days, a name for each date.
- `.mn-time-picker` (`class`): The clock.
- `data-mn-is-24h` (`boolean`): On `.mn-time-picker`. A 24-hour clock, without AM and PM.
- `data-mn-minute-step` (`number`, default `1`): On `.mn-time-picker`. The step of the minutes.
- `data-mn-mode` (`"dial" | "input"`, default `"dial"`): On `.mn-time-picker`. Starts with the clock or with two boxes to type in.
- `data-mn-orientation` (`"vertical" | "horizontal" | "auto"`, default `"vertical"`): On `.mn-time-picker`. The time above the clock or beside it; auto, whichever fits.
- `.mn-date-picker-actions`, `.mn-time-picker-actions` (`class`): The row at the bottom, to put something else next to the buttons.
- `.mn-scroll-field` (`class`): The wheel. It takes an `aria-label`.
- `data-mn-items` (`list`): On `.mn-scroll-field`. Its values, separated by commas.
- `data-mn-index` (`number`, default `0`): On `.mn-scroll-field`. The one chosen at first, if there is no `data-mn-value`.
- `data-mn-loop` (`"false"`): On `.mn-scroll-field`. Stops at the first and at the last.
- `data-mn-digits` (`"3" | "4"`): On `.mn-scroll-field`. Wider, for three or four digits.
- `.mn-scroll-time-picker` (`class`): Two wheels together, the hour and the minutes, with a `.mn-time-picker-sep` in between.
- `.mn-scroll-time-picker-controls` (`class`): Next to those two wheels: what changes between AM and PM, or a button to type the time.
- `aria-disabled` (`"true"`): Disables a calendar, a clock, or a wheel: it shows, but cannot be changed and is not sent.

## JavaScript

- `enhanceDateField(el, options?)` (`DateFieldHandle`): Options: locale, mode, value, valueStart, valueEnd, min, max, isDateDisabled, firstDay, name, nameStart, nameEnd, confirm, onChange, and onOpenChange. Returns how to remove it, with `getValue()`, setValue(value), `refresh()`, `open()`, and `close()`.
- `enhanceDatePicker(el, options?)` (`DatePickerHandle`): Options: locale, mode, variant, value, valueStart, valueEnd, min, max, isDateDisabled, firstDay, name, nameStart, nameEnd, confirm, onInput, and onChange. Returns how to remove it, with `getValue()`, setValue(value), and `refresh()`.
- `enhanceTimePicker(el, options?)` (`TimePickerHandle`): Options: value, name, minuteStep, is24h, mode, orientation, confirm, onInput, and onChange. Returns how to remove it, with `getValue()` and setValue(value).
- `enhanceScrollField(el, options?)` (`ScrollFieldHandle`): Options: items, index, value, loop, name, and onChange. Returns how to remove it, with `getValue()` and setValue(value).
- `civilDate(year, month, day)` (`Date`): A day without a time, safe from daylight saving changes. Months go from 0 to 11, as in Date.
- `parseIsoDate(text)`, `toIsoDate(date)` (`Date | null / string`): From 2026-03-15 to a date, and back.

## Events

- `input` (`CustomEvent<DatePickerDetail | TimePickerDetail>`): On the calendar, with each day tapped; on the clock, while the hand moves.
- `change` (`CustomEvent<DateFieldDetail | …>`): When the choice is done or, with confirm, when it is confirmed. For dates, { value, start, end, iso }; for the clock, { hour, minute, formatted, value }; for the wheel, { index, value }.
- `openchange` (`CustomEvent<OpenDetail>`): On the date field: the calendar has opened or closed, { open }. It does not bubble.

## Notes

- The function of the dates, isDateDisabled, can only be set from JavaScript.
- Without JavaScript, the `<input type="date">` of the field still works: the browser brings its own calendar.
- If you import the CSS by component: pickers.min.css and, for the field, field.min.css.
- The calendar counts years and months as the Gregorian one does, also in the languages that use another.

## Accessibility

| Key | What it does |
| --- | --- |
| `Enter` | In the field, reads what is typed and turns it into a date. Leaving the field does the same. |
| `Enter / Space` | On its button, opens the calendar on the chosen day. On a day, chooses it. |
| `← / → / ↑ / ↓` | On the calendar, one day or one week. In RTL, ← and → are swapped. |
| `Home / End` | The first day of the month and the last. |
| `Page Up / Page Down` | The month before and the next one; with Shift, the year. |
| `Shift + M / Shift + Y` | The list of months, in the docked one, and the list of years. Typing in them goes to what starts that way. |
| `Escape` | Closes that list without changing anything or, if there is none, the calendar. |
| `↑ / ↓` | On the clock, one hour or one step of minutes. On the wheel, the next value. |
| `Page Up / Page Down` | On the clock, three hours or five minutes. On the wheel, five values. |
| `Enter / Space` | On the clock, goes from the hour to the minutes and, if there are buttons, confirms. On the wheel, lets you type the value. |
| `Letters and digits` | On the wheel, they type the value: Enter accepts it and Escape leaves it as it was. |

- The calendar opens with the focus on the chosen day and, when it closes, gives it back to its button.
- Only one of all the days is in the tab order; the arrow keys reach the others.
- Days, years, AM and PM, and the numbers of the clock have at least 48 pixels to tap.
- With forced colors, what is chosen uses Highlight, and the stretch between two dates, a dashed border.
- With prefers-reduced-motion, the month, the hand, and the wheel change at once.
- For a date people know by heart, like a birthday, use a field: typing it is faster than looking for it.
- The field does not add slashes while you type. That confuses people who use a screen reader; the date is put right on leaving.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Calendar | `.mn-date-picker` | 360px | Wide. On a narrower screen, 12px from each side |
| Day | `.mn-date-picker-cell` | 48px | The circle, 40px |
| Year | `.mn-date-picker-year` | 72 × 36px | In three columns |
| Hour and minute | `.mn-time-picker-box` | 100 × 120px | With 24 hours, 132px wide |
| Clock | `.mn-dial-face` | 256px | - |
| Wheel | `.mn-scroll-field` | 120px | Tall. Next to another one, for the time, 136px |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Container | `--mn-color-surface-container-high / --mn-elevation-3` | background / shadow | - |
| Corners | `--mn-shape-xl` | 28px | The calendar that comes out of its field, 16px |
| Chosen | `--mn-color-primary / --mn-color-on-primary` | background / text | The day, the year, and the number of the clock |
| Range | `--mn-color-secondary-container / --mn-color-on-secondary-container` | background / text | - |
| Time being changed | `--mn-color-surface-container-lowest / --mn-color-primary` | background / border | - |
| Time with an error | `--mn-color-error-container / --mn-color-error` | background / border | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover | `:hover` | 8% | - |
| With the focus | `:focus-visible` | 3px | On a day, around its circle |
| Today | `[aria-current="date"]` | 1px | An empty circle. Chosen, a filled one |
| Out of the limits | `data-mn-min / data-mn-max` | 38% | The arrows read it, but it cannot be chosen |
| High contrast | `forced-colors` | color | What is chosen takes the selection color of the system, and the range is dashed |
