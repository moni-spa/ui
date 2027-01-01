/** Waits: what a page looks like while the code of the tags is on its way, the loading indicator and the progress. */
import type { Page } from 'playwright';
import { same, type Check } from './check.ts';

const PHOTO = '<img class="mn-carousel-media" alt="" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" />';
const SLIDES = `<div class="mn-carousel-track">${`<div class="mn-carousel-item">${PHOTO}</div>`.repeat(3)}</div>`;
const OPTIONS = '<div role="option">Viewer</div><div role="option">Editor</div>';

/** Each tag, and what changes its size. */
const TAGS = [
  '<mn-shape></mn-shape>',
  '<mn-icon name="search"></mn-icon>',
  '<mn-loading-indicator></mn-loading-indicator>',
  ...['', 'wavy', 'show-value', 'wavy show-value', 'variant="circular"', 'variant="circular" wavy', 'variant="circular" show-value', 'variant="circular" wavy show-value'].flatMap((look) =>
    ['', ' thick'].map((thick) => `<mn-progress ${look}${thick} value="40"></mn-progress>`),
  ),
  '<mn-seekbar max="60"></mn-seekbar>',
  '<mn-switch>Wi-Fi</mn-switch>',
  ...['', 'size="m"', 'size="l"', 'size="xl"', 'orientation="vertical"', 'orientation="vertical" size="xl"'].map((look) => `<mn-slider ${look} label="Volume"></mn-slider>`),
  '<mn-scroll-field label="Hour"></mn-scroll-field>',
  '<mn-number-field label="Guests"></mn-number-field>',
  '<mn-number-field label="Guests" helper="Two at most"></mn-number-field>',
  '<mn-date-field label="Day"></mn-date-field>',
  ...['', 'confirm', 'variant="docked"', 'variant="docked" confirm'].map((look) => `<mn-date-picker ${look} label="Day"></mn-date-picker>`),
  ...['', 'confirm', 'mode="input"', 'orientation="horizontal"'].map((look) => `<mn-time-picker ${look} label="Hour"></mn-time-picker>`),
  `<mn-carousel aria-label="Photos">${SLIDES}</mn-carousel>`,
  '<mn-tabs aria-label="Trip"><button type="button" class="mn-tab" aria-selected="true">Flights</button><button type="button" class="mn-tab">Places</button></mn-tabs>',
  `<mn-select label="Role">${OPTIONS}</mn-select>`,
  `<mn-select label="Role" helper="You can change it">${OPTIONS}</mn-select>`,
  `<mn-combobox label="Role">${OPTIONS}</mn-combobox>`,
  `<mn-combobox label="Role" helper="You can change it" clearable>${OPTIONS}</mn-combobox>`,
  `<mn-combobox><div class="mn-field"><div class="mn-field-box"><input class="mn-field-input" id="role" placeholder=" " /><label class="mn-field-label" for="role">Role</label></div></div><div class="mn-listbox">${OPTIONS}</div></mn-combobox>`,
  '<mn-otp-input label="Code"></mn-otp-input>',
  '<mn-data-table><table class="mn-table"><thead><tr><th>Name</th></tr></thead><tbody><tr><td>Ada</td></tr></tbody></table></mn-data-table>',
  '<mn-fab-menu><button type="button" class="mn-fab" aria-label="New">+</button><div class="mn-fab-menu" popover="manual" role="menu"><button type="button" class="mn-fab-menu-item" role="menuitem">Photo</button></div></mn-fab-menu>',
  '<mn-button-group aria-label="View"><button type="button" class="mn-button">Day</button><button type="button" class="mn-button">Week</button></mn-button-group>',
  '<mn-chip-set aria-label="Kind"><button type="button" class="mn-chip">Bars</button><button type="button" class="mn-chip">Parks</button></mn-chip-set>',
  '<button type="button" class="mn-button">Save</button><mn-tooltip>Keeps a copy</mn-tooltip>',
  `<mn-command-palette>${OPTIONS}</mn-command-palette>`,
];

/** The room that each one takes in the page, by its tag. */
const heights = (page: Page) =>
  page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-room]')].map((room) => [room.innerHTML.match(/<mn-[^>]*>/)![0], room.getBoundingClientRect().height] as const));

/** The names of what moves an element, in order. */
const moves = (page: Page, selector: string) =>
  page.evaluate(
    (selector) =>
      document.getAnimations().flatMap((animation) => {
        const { target, pseudoElement } = animation.effect as KeyframeEffect;
        return target?.matches(selector) ? [`${(animation as CSSAnimation).animationName}${pseudoElement ?? ''}`] : [];
      }),
    selector,
  );

/** How much each one is filled, as it is painted at this moment. */
const filled = (page: Page) =>
  page.evaluate(() => [...document.querySelectorAll('[data-mn-value]')].map((el) => Number(getComputedStyle(el).getPropertyValue('--_value'))));

export const LOADING_CHECKS: Check[] = [
  {
    name: 'loading indicator · it moves without JavaScript',
    body: `<div class="mn-loading-indicator"><span class="mn-loading-indicator-shape"></span></div><button type="button" class="mn-button" aria-busy="true">Saving</button>`,
    options: { script: '' },
    async run(page) {
      const shapes = (ms: number) =>
        page.evaluate((ms) => {
          for (const animation of document.getAnimations()) {
            animation.pause();
            animation.currentTime = ms;
          }
          return [getComputedStyle(document.querySelector('.mn-loading-indicator-shape')!), getComputedStyle(document.querySelector('.mn-button')!, '::before')].map(({ clipPath }) => clipPath);
        }, ms);
      same(await moves(page, '.mn-loading-indicator-shape'), ['mn-loading-spin', 'mn-loading-turn', 'mn-loading-morph'], 'it spins and changes its shape');
      same(await moves(page, '.mn-button'), ['mn-loading-spin::before', 'mn-loading-turn::before', 'mn-loading-morph::before'], 'and so does a busy button');
      const [first, second, last] = [await shapes(0), await shapes(650), await shapes(4549)];
      same([first[0] === first[1], first[0]!.startsWith('polygon('), first[0] !== second[0]], [true, true, true], 'a shape every 650 ms, the same in both');
      const far = (a: string, b: string) => {
        const numbers = [a, b].map((shape) => shape.match(/[\d.]+/g)!.map(Number)) as [number[], number[]];
        return Math.max(...numbers[0].map((n, i) => Math.abs(n - numbers[1][i]!)));
      };
      same(far(first[0]!, last[0]!) < 1, true, 'and it ends where it starts');

      await page.emulateMedia({ reducedMotion: 'reduce' });
      same([await moves(page, '.mn-loading-indicator-shape'), await moves(page, '.mn-button')], [['mn-loading-fade'], ['mn-loading-fade::before']], 'with less motion, both only fade');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    },
  },
  {
    name: 'progress · a ring keeps its proportions at any size',
    body: ['circular', 'circular-wavy'].flatMap((look) => ['', 'data-mn-thick'].flatMap((thick) => [24, 48, 120].map((size) => `<div class="mn-progress-${look}" ${thick} data-mn-value="60" style="--mn-progress-size: ${size}px"></div>`))).join(''),
    async run(page) {
      const rings = await page.evaluate(() =>
        [...document.querySelectorAll('[data-mn-value]')].map((el) => {
          const around = el.getBoundingClientRect();
          const track = el.querySelector('circle')!.getBoundingClientRect();
          const off = Math.hypot(track.left + track.right - around.left - around.right, track.top + track.bottom - around.top - around.bottom) / 2;
          return { size: around.width, part: Math.round((track.width / around.width) * 100), off: Math.round(off) };
        }),
      );
      same(rings.map(({ size }) => size), [24, 48, 120, 24, 48, 120, 24, 48, 120, 24, 48, 120], 'the size the page asks for');
      same(rings.map(({ off }) => off), rings.map(() => 0), 'the ring is in the middle');
      for (let i = 0; i < rings.length; i += 3) {
        const parts = rings.slice(i, i + 3).map(({ part }) => part);
        same(Math.max(...parts) - Math.min(...parts) <= 1, true, `it takes the same part of its box: ${parts}`);
      }
    },
  },
  {
    name: 'progress · a new value arrives little by little',
    body: `<div class="mn-progress" data-mn-value="20"></div><div class="mn-progress-circular" data-mn-value="20"></div>`,
    async run(page) {
      const change = (value: number) =>
        page.evaluate((value) => {
          for (const el of document.querySelectorAll('[data-mn-value]')) el.setAttribute('data-mn-value', String(value));
        }, value);
      same(await filled(page), [0.2, 0.2], 'at first, where it is');
      const steps = page.evaluate(
        () =>
          new Promise<number[][]>((done) => {
            const all: number[][] = [];
            const frame = () => {
              all.push([...document.querySelectorAll('[data-mn-value]')].map((el) => Number(getComputedStyle(el).getPropertyValue('--_value'))));
              if (all.length < 45) requestAnimationFrame(frame);
              else done(all);
            };
            requestAnimationFrame(frame);
          }),
      );
      await change(80);
      const seen = await steps;
      // A slow machine draws few of them
      for (const i of [0, 1]) same(seen.some((values) => values[i]! > 0.21 && values[i]! < 0.79), true, 'it goes through the ones in between');
      await page.waitForTimeout(400);
      same(await filled(page), [0.8, 0.8], 'and stops at the new one');

      await page.emulateMedia({ reducedMotion: 'reduce' });
      await change(40);
      await page.waitForTimeout(60);
      same(await filled(page), [0.4, 0.4], 'with less motion, at once');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
    },
  },
  {
    name: 'progress · a wait that gets its value does not move the page',
    body: `<div class="mn-progress" data-mn-show-value></div><div class="mn-progress-wavy" data-mn-show-value></div><div class="mn-progress-circular" data-mn-show-value></div><p>After</p>`,
    async run(page) {
      const top = () => page.evaluate(() => document.querySelector('p')!.getBoundingClientRect().top);
      const before = await top();
      const waiting = () => page.evaluate(() => document.querySelectorAll('[data-mn-indeterminate]').length);
      same(await waiting(), 3, 'without a value they wait');
      await page.evaluate(() => {
        for (const el of document.querySelectorAll('[data-mn-show-value]')) el.setAttribute('data-mn-value', '30');
      });
      await page.waitForTimeout(60);
      same([await waiting(), await top()], [0, before], 'with one, what comes after stays in its place');
      same(await page.evaluate(() => [...document.querySelectorAll('.mn-progress-value')].map((el) => el.textContent)), ['30%', '30%', '30%'], 'and they write it');
    },
  },
  {
    name: 'progress · in a button it stands where the icon would be, in the color of the text and with no track',
    body: `
      <button type="button" class="mn-button" data-mn-size="s"><span class="mn-progress-circular" data-mn-value="40"></span>Downloading</button>
      <button type="button" class="mn-button" data-mn-size="m"><span class="mn-progress-circular" data-mn-value="40" data-mn-thick></span>Downloading</button>
      <button type="button" class="mn-button" data-mn-size="s"><mn-progress variant="circular" value="40"></mn-progress>Downloading</button>
      <button type="button" class="mn-button" data-mn-size="s"><mn-loading-indicator></mn-loading-indicator>Saving</button>`,
    async run(page) {
      same(
        await page.evaluate(() => [...document.querySelectorAll('.mn-button > *, .mn-loading-indicator-shape')].map((el) => (el as HTMLElement).offsetWidth)),
        [20, 24, 20, 20, 20],
        'as large as the icon of each button',
      );
      same(
        await page.evaluate(() => {
          const [button, track, arc] = ['.mn-button', 'circle:first-child', 'circle:last-child'].map((selector) => getComputedStyle(document.querySelector(selector)!)) as [CSSStyleDeclaration, CSSStyleDeclaration, CSSStyleDeclaration];
          return [track.display, arc.stroke === button.color];
        }),
        ['none', true],
        'only what is done, in the color of the text',
      );
    },
  },
  {
    name: 'tags · nothing moves when their code arrives',
    body: TAGS.map((tag) => `<div data-room style="display: flow-root; inline-size: 600px">${tag}</div>`).join(''),
    options: { script: '' },
    async run(page) {
      const before = await heights(page);
      await page.addScriptTag({ type: 'module', content: `import { defineElements } from '@moni-labs/ui-elements'; defineElements(); document.documentElement.dataset.defined = '';` });
      await page.waitForSelector('html[data-defined]', { state: 'attached' });
      await page.waitForTimeout(300);
      const after = await heights(page);
      const moved = before.flatMap(([tag, height], i) => (Math.abs(height - after[i]![1]) > 1.5 ? [`${tag} ${height} → ${after[i]![1]}`] : []));
      same(moved, [], 'each one already had its room');
      same(after.filter(([tag, height]) => height < 4 !== tag.includes('command-palette')).map(([tag]) => tag), [], 'and all of them show, but the palette');
    },
  },
];
