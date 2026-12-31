/** Dates and hours. */
import type { Page } from 'playwright';
import { box, focused, focusOn, isOpen, same, sent, settled, still, type Check } from './check.ts';

const press = async (page: Page, ...keys: string[]) => {
  for (const key of keys) await page.keyboard.press(key);
  return focused(page);
};
const value = (page: Page, selector: string) => page.evaluate((selector) => (document.querySelector(selector) as unknown as { value: string }).value, selector);

const openCalendar = async (page: Page, day: string) => {
  await page.getByRole('button', { name: 'Choose date' }).click();
  await focusOn(page, day, 'the calendar opens on the day');
  // The day has the focus as soon as it opens, and the calendar its place in the frame that is about to be drawn
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
};
/** Whether there is a calendar in sight. */
const calendars = (page: Page) => page.evaluate(() => document.querySelectorAll('.mn-date-picker:popover-open').length);

export const PICKER_CHECKS: Check[] = [
  {
    name: 'dates · keyboard',
    body: '<mn-date-picker id="day" value="2026-03-12" min="2026-02-10" max="2027-01-20" locale="en-US"></mn-date-picker><button type="button" id="after">After</button>',
    async run(page) {
      await still(page);
      await page.evaluate(() => {
        (document.getElementById('day') as unknown as { isDateDisabled: (date: Date) => boolean }).isDateDisabled = (date) => date.getDay() === 0;
      });
      await page.locator('#day [role="gridcell"][tabindex="0"]').focus();
      same(await focused(page), 'Thursday, March 12, 2026', 'every day says its whole date');
      same(await press(page, 'ArrowRight', 'ArrowRight', 'ArrowRight'), 'Sunday, March 15, 2026', 'the arrows go on through the days that are off');
      same(await page.locator(':focus').getAttribute('aria-disabled'), 'true', 'which say so');
      await press(page, 'Enter');
      same(await value(page, '#day'), '2026-03-12', 'and are not chosen');
      same([await press(page, 'Home'), await press(page, 'End')], ['Sunday, March 1, 2026', 'Tuesday, March 31, 2026'], 'the ends of the month');
      same([await press(page, 'PageUp'), await press(page, 'PageUp')], ['Saturday, February 28, 2026', 'Tuesday, February 10, 2026'], 'the month before, up to the first day');
      same(await page.getByRole('button', { name: 'Previous month' }).getAttribute('aria-disabled'), 'true', 'there is nothing before');
      same(await press(page, 'Shift+PageDown'), 'Wednesday, January 20, 2027', 'the year after, up to the last day');
      same(await page.getByRole('button', { name: 'Next month' }).getAttribute('aria-disabled'), 'true', 'there is nothing after');
      same(await press(page, 'Shift+Y'), '2027', 'the list of years');
      same(await press(page, 'Escape'), 'January 2027', 'Escape goes back to the button that opens it');
      await page.locator('#day [role="gridcell"][tabindex="0"]').focus();
      await press(page, 'ArrowUp', 'Space');
      same(await value(page, '#day'), '2027-01-13', 'a day is chosen with the space bar');
      await press(page, 'Tab');
      await focusOn(page, 'after', 'Tab leaves the days');
    },
  },
  {
    name: 'dates · months and years',
    body: '<mn-date-picker id="day" variant="docked" value="2026-03-12" max="2026-10-20" locale="en-US"></mn-date-picker>',
    async run(page) {
      await still(page);
      const day = page.locator('#day [role="gridcell"][tabindex="0"]');
      await day.focus();
      same([await press(page, 'Shift+M'), await press(page, 'a')], ['March', 'April'], 'the months, also by their first letters');
      await page.waitForTimeout(700);
      same(await press(page, 'n'), 'November', 'some time later, it is a new word');
      await press(page, 'Enter');
      same(await focused(page), 'November', 'a month that is off is not chosen');
      await press(page, 'ArrowUp', 'Enter');
      await focusOn(page, 'Monday, October 12, 2026', 'back to the days');
      await press(page, 'Shift+Y');
      same(await press(page, '1', '9', '8', '7'), '1987', 'the years, by writing them');
      await press(page, 'Enter');
      await focusOn(page, 'Monday, October 12, 1987', 'a year');
      same(await value(page, '#day'), '2026-03-12', 'nothing has been chosen yet');
    },
  },
  {
    name: 'date field · written',
    body: `<form data-mn-validate lang="en-US">
      <div class="mn-date-field"><div class="mn-field"><div class="mn-field-box">
        <input class="mn-field-input" id="day" type="date" name="day" value="2026-12-21" min="2026-12-01"><label class="mn-field-label" for="day">Day</label>
      </div></div></div>
      <mn-date-field id="trip" name="trip" mode="range" label="Trip" required></mn-date-field><button id="send">Send</button></form>`,
    async run(page) {
      await page.evaluate(() => {
        const heard: string[] = ((window as any).heard = []);
        const form = document.querySelector('form')!;
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          heard.push([...new FormData(form)].map(([name, value]) => `${name}=${value}`).join('&'));
        });
      });
      const heard = () => page.evaluate(() => (window as any).heard.splice(0) as string[]);
      const day = page.getByRole('textbox', { name: 'Day' });
      const trip = page.getByRole('textbox', { name: 'Trip' });
      same([await day.inputValue(), await sent(page)], ['12/21/2026', 'day=2026-12-21&trip=&trip='], 'it takes the date of the native field');
      same(await page.getByRole('textbox', { name: 'Day', description: 'MM/DD/YYYY' }).count(), 1, 'the format is read with the field');

      await day.fill('1-5-27');
      await day.press('Enter');
      same([await heard(), await day.inputValue()], [[], '01/05/2027'], 'Enter reads it, and tries to send the form');
      same(await trip.evaluate((el) => el === document.activeElement), true, 'which stops where something is missing');
      await page.keyboard.type('1/5/27 to 1/9/27');
      await page.keyboard.press('Enter');
      same(await heard(), ['day=2027-01-05&trip=2027-01-05&trip=2027-01-09'], 'the form finds the dates already read');

      await day.fill('tomorrow');
      await day.press('Tab');
      const error = page.locator('.mn-date-field:has(#day) [data-mn-error]');
      const said = async () => (await page.locator('.mn-date-field:has(#day) .mn-field-supporting').innerText()).trim();
      same([await error.count() > 0, (await said()).split('MM/DD/YYYY').length], [true, 2], 'a text that is not a date is wrong, and the format is said once');
      same(await sent(page), 'day=&trip=2027-01-05&trip=2027-01-09', 'and is not sent');
      await day.fill('11/30/2026');
      same(await error.count() > 0, true, 'neither is one before the first');
      await day.fill('12/30/2026');
      same([await error.count(), await said()], [0, 'MM/DD/YYYY'], 'a good one is right at once');
    },
  },
  {
    name: 'date field · calendar',
    body: '<mn-date-field id="day" label="Day" value="2026-12-21" locale="en-US"></mn-date-field><button type="button" id="after">After</button>',
    async run(page) {
      await still(page);
      await openCalendar(page, 'Monday, December 21, 2026');
      same(await page.getByRole('dialog', { name: 'Day' }).count(), 1, 'it has the name of the field');
      same(await page.getByRole('button', { name: 'Choose date', expanded: true }).count(), 1, 'the button knows that it is open');
      const [field, calendar] = [await box(page, '.mn-field'), await box(page, '.mn-date-picker')];
      same([calendar.left, calendar.top], [field.left, field.bottom + 8], 'it hangs from the field');

      await press(page, 'ArrowRight', 'Enter');
      await focusOn(page, 'Choose date', 'the focus goes back to the button');
      same([await value(page, '#day'), await page.getByRole('textbox', { name: 'Day' }).inputValue(), await calendars(page)], ['2026-12-22', '12/22/2026', 0], 'a day');

      await press(page, 'Enter');
      await focusOn(page, 'Tuesday, December 22, 2026', 'the keyboard opens it too');
      await press(page, 'ArrowRight', 'Escape');
      await focusOn(page, 'Choose date', 'Escape closes it');
      same([await value(page, '#day'), await calendars(page)], ['2026-12-22', 0], 'and changes nothing');

      await press(page, 'Enter');
      await focusOn(page, 'Tuesday, December 22, 2026', 'once more');
      await press(page, 'Tab');
      await focusOn(page, 'after', 'Tab goes on');
      same(await calendars(page), 0, 'and closes it');

      await page.getByRole('button', { name: 'Choose date' }).click();
      await focusOn(page, 'Tuesday, December 22, 2026', 'open again');
      await page.getByRole('button', { name: 'Choose date' }).click();
      await page.waitForTimeout(50);
      same(await calendars(page), 0, 'its button also closes it');
    },
  },
  {
    name: 'date field · on a phone and in a dialog',
    body: `<dialog class="mn-dialog" id="dialog" open><mn-date-field id="day" label="Day" value="2026-12-21" locale="en-US"></mn-date-field></dialog>`,
    async run(page) {
      await page.setViewportSize({ width: 360, height: 740 });
      await still(page);
      await page.evaluate(() => {
        const dialog = document.getElementById('dialog') as HTMLDialogElement;
        dialog.close();
        dialog.showModal();
      });
      await openCalendar(page, 'Monday, December 21, 2026');
      const { left, right, top, bottom } = await box(page, '.mn-date-picker');
      same([left + right, Math.abs(top + bottom - 740) <= 1], [360, true], 'in the middle of the screen');
      const dialog = () => page.evaluate(() => (document.getElementById('dialog') as HTMLDialogElement).open);
      await press(page, 'Escape');
      await focusOn(page, 'Choose date', 'Escape closes the calendar');
      same([await calendars(page), await dialog()], [0, true], 'and leaves the dialog');
      await openCalendar(page, 'Monday, December 21, 2026');
      await page.getByRole('gridcell', { name: 'Thursday, December 24, 2026' }).click();
      await page.waitForTimeout(50);
      same([await value(page, '#day'), await calendars(page), await dialog()], ['2026-12-24', 0, true], 'a day');
      await openCalendar(page, 'Thursday, December 24, 2026');
      await page.mouse.click(5, 5);
      await page.waitForTimeout(50);
      same([await calendars(page), await dialog()], [0, true], 'a press outside closes only the calendar');
    },
  },
  {
    name: 'time · keyboard',
    body: '<mn-time-picker id="hour" value="23:50" minute-step="5"></mn-time-picker>',
    async run(page) {
      const clock = page.getByRole('slider');
      const said = async () => [await clock.getAttribute('aria-label'), await clock.getAttribute('aria-valuetext')].join(' ');
      same(await said(), 'Hour 11 of 12', 'the clock starts with the hours');
      same(await page.getByRole('button', { name: 'Hour 11', pressed: true }).count(), 1, 'the box of the hour');
      same([await page.getByRole('radio', { name: 'PM', checked: true }).count(), await page.getByRole('radio', { name: 'AM', checked: true }).count()], [1, 0], 'and PM');
      await clock.focus();
      await press(page, 'ArrowUp');
      same([await said(), await value(page, '#hour')], ['Hour 12 of 12', '12:50'], 'going round does not change between AM and PM');
      await press(page, 'Home', 'PageUp');
      same(await value(page, '#hour'), '16:50', 'Home and Page Up');
      await press(page, 'Enter', 'ArrowUp');
      same([await said(), await value(page, '#hour')], ['Minute 55 of 60', '16:55'], 'Enter goes on to the minutes');
      await press(page, 'ArrowUp');
      same(await value(page, '#hour'), '16:00', 'which go round too');
      await page.getByRole('radio', { name: 'PM' }).focus();
      same([await press(page, 'ArrowUp'), await value(page, '#hour')], ['AM', '04:00'], 'the arrows go between AM and PM');
      await press(page, 'Tab');
      same(await page.evaluate(() => document.activeElement?.getAttribute('role')), 'slider', 'they are a single stop');
    },
  },
  {
    name: 'pickers · in a dialog, with buttons to cancel and to accept',
    body: `<form>
      <button type="button" class="mn-button" commandfor="day-dialog" command="show-modal">Day</button>
      <button type="button" class="mn-button" commandfor="hour-dialog" command="show-modal">Time</button>
      <dialog class="mn-dialog" id="day-dialog" closedby="any" aria-label="Arrival">
        <div class="mn-date-picker" id="day" lang="en-US" data-mn-confirm data-mn-name="day" data-mn-value="2026-12-21"></div>
      </dialog>
      <dialog class="mn-dialog" id="hour-dialog" closedby="any" aria-label="Leaves at">
        <mn-time-picker id="hour" name="hour" value="18:45" is-24h confirm></mn-time-picker>
      </dialog></form>`,
    async run(page) {
      await still(page);
      await page.evaluate(() => {
        const log: string[] = ((window as any).log = []);
        for (const id of ['day', 'hour']) document.getElementById(id)!.addEventListener('change', (e) => log.push((e as CustomEvent).detail.iso ?? (e as CustomEvent).detail.value));
      });
      const log = () => page.evaluate(() => (window as any).log as string[]);
      // With the keyboard: Safari does not focus a button that is pressed with the mouse
      const opens = (name: string) => page.getByRole('button', { name, exact: true }).press('Enter');

      await opens('Day');
      await focusOn(page, 'Monday, December 21, 2026', 'it starts on the chosen day');
      const { left, right, top, bottom } = await box(page, '#day-dialog');
      same([left + right, Math.abs(top + bottom - (await page.evaluate(() => innerHeight))) <= 1, right - left], [await page.evaluate(() => document.documentElement.clientWidth), true, 360], 'in the middle, as wide as the calendar');
      await page.getByRole('gridcell', { name: 'Thursday, December 24, 2026' }).click();
      same([await isOpen(page, 'day-dialog'), await log(), await sent(page)], [true, [], 'day=2026-12-21&hour=18%3A45'.replace('%3A', ':')], 'a day does not count yet');
      await page.getByRole('button', { name: 'Cancel' }).click();
      await settled(page);
      same([await isOpen(page, 'day-dialog'), await focused(page), await log()], [false, 'Day', []], 'Cancel closes it');
      await opens('Day');
      await focusOn(page, 'Monday, December 21, 2026', 'and brings the day back');
      await press(page, 'ArrowRight', 'Enter');
      same(await isOpen(page, 'day-dialog'), true, 'the first Enter chooses');
      await press(page, 'Enter');
      await settled(page);
      same([await isOpen(page, 'day-dialog'), await log(), await sent(page)], [false, ['2026-12-22'], 'day=2026-12-22&hour=18:45'], 'the second one accepts');

      await opens('Time');
      const clock = page.getByRole('slider');
      await clock.focus();
      await press(page, 'ArrowUp', 'Enter', 'ArrowUp');
      same([await clock.getAttribute('aria-label'), await value(page, '#hour')], ['Minute', '18:45'], 'the hour, the minutes, and nothing has changed yet');
      await press(page, 'Escape');
      await settled(page);
      same([await isOpen(page, 'hour-dialog'), await value(page, '#hour')], [false, '18:45'], 'Escape leaves it as it was');
      await opens('Time');
      same([await clock.getAttribute('aria-label'), await clock.getAttribute('aria-valuetext')], ['Hour', '18'], 'and it starts again with the hour');
      await page.getByRole('button', { name: 'Switch input mode' }).click();
      await page.keyboard.type('09');
      await page.keyboard.type('05');
      await press(page, 'Enter');
      await settled(page);
      same([await isOpen(page, 'hour-dialog'), await log(), await sent(page)], [false, ['2026-12-22', '09:05'], 'day=2026-12-22&hour=09:05'], 'typed, and accepted with Enter');
      await opens('Time');
      await page.mouse.click(4, 4);
      await settled(page);
      same([await isOpen(page, 'hour-dialog'), await value(page, '#hour')], [false, '09:05'], 'a press outside');
    },
  },
  {
    name: 'scroll field · keyboard',
    body: '<div class="mn-scroll-field" id="size" data-mn-items="00,05,10,15,20,25,30,35,40,45,50,55" data-mn-loop="false" aria-label="Minutes"></div>',
    async run(page) {
      const said = () => page.locator('#size').getAttribute('aria-valuetext');
      const reach = async (expected: string, what: string) => {
        for (let i = 0; i < 40 && (await said()) !== expected; i += 1) await page.waitForTimeout(25);
        same(await said(), expected, what);
      };
      await page.focus('#size');
      await press(page, 'ArrowDown');
      await reach('05', 'down is the next one');
      await press(page, 'PageDown');
      await reach('30', 'a page');
      await press(page, 'End');
      await reach('55', 'the last one');
      await page.keyboard.type('20');
      same(await page.getByRole('textbox', { name: 'Minutes' }).inputValue(), '20', 'typing writes the value');
      await press(page, 'Enter');
      await reach('20', 'and Enter takes it');
      same(await page.evaluate(() => document.activeElement?.id), 'size', 'with the focus back on it');
    },
  },
];
