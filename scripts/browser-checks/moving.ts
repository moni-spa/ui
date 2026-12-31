/** What slides, opens or changes size: carousel. */
import type { Page } from 'playwright';
import { box, focused, focusOn, same, settled, soon, type Check } from './check.ts';

const slides = (count: number, one: (i: number) => string) =>
  `<div class="mn-carousel-track">${Array.from({ length: count }, (_, i) => one(i + 1)).join('')}</div>`;
const steps = '<button type="button" class="mn-button mn-icon-button mn-carousel-prev" aria-label="Back"></button><button type="button" class="mn-button mn-icon-button mn-carousel-next" aria-label="Forward"></button>';

/** Waits until it has stopped, and says which items are in full view. */
const inView = async (page: Page, id: string) => {
  const read = () =>
    page.evaluate((id) => {
      const el = document.getElementById(id)!;
      const { left, right, top, bottom } = el.getBoundingClientRect();
      const items = Array.from(el.querySelectorAll<HTMLElement>('.mn-carousel-item'));
      const widest = Math.max(...items.map((item) => item.offsetWidth));
      const seen = items.filter((item) => {
        const box = item.getBoundingClientRect();
        const uneven = !el.dataset.mnVariant?.includes('aspect') && item.offsetWidth < widest - 1;
        return !uneven && box.left > left - 2 && box.right < right + 2 && box.top > top - 10 && box.bottom < bottom + 10;
      });
      return { seen: seen.map((item) => item.id).join(' '), places: items.map((item) => Math.round(item.getBoundingClientRect()[el.dataset.mnOrientation ? 'top' : 'left'])).join() };
    }, id);
  let before = { seen: '', places: '' };
  let now = await read();
  for (let same = 0; same < 4; same = now.places === before.places ? same + 1 : 0) {
    await settled(page);
    before = now;
    now = await read();
  }
  return now.seen;
};

export const MOVING_CHECKS: Check[] = [
  {
    name: 'carousel · keyboard',
    body: `
      <button type="button" id="before">Before</button>
      <div class="mn-carousel" id="trips" aria-label="Trips" style="inline-size: 640px">
        ${steps}
        ${slides(6, (i) => (i % 2 ? `<a class="mn-carousel-item" id="t${i}" href="#t${i}">Trip ${i}</a>` : `<div class="mn-carousel-item" id="t${i}"><div class="mn-carousel-caption">Trip ${i}</div></div>`))}
      </div>
      <button type="button" id="after">After</button>`,
    async run(page) {
      const front = () => page.evaluate(() => (window as any).log.splice(0) as number[]);
      await page.evaluate(() => {
        const log: number[] = ((window as any).log = []);
        document.getElementById('trips')!.addEventListener('change', (e) => log.push((e as CustomEvent).detail.index));
      });
      same(await page.getByRole('region', { name: 'Trips' }).count(), 1, 'the carousel');
      same(await page.getByRole('link', { name: 'Trip 1', exact: true }).count(), 1, 'a link goes on being one, with its text');
      same(await page.getByRole('group', { name: 'Trip 2, 2 of 6' }).count(), 1, 'the rest say what they are and their place');

      await page.focus('#t1');
      const way: string[] = [];
      for (let i = 0; i < 6; i += 1) {
        await page.keyboard.press('ArrowRight');
        way.push(await focused(page));
      }
      same(way, ['t2', 't3', 't4', 't5', 't6', 't6'], 'the arrows get to the last one');
      same((await inView(page, 'trips')).split(' ').at(-1), 't6', 'which is in full view');
      same((await front()).length > 0, true, 'and it says which one is in front');
      same(await page.locator('.mn-carousel-next').getAttribute('aria-disabled'), 'true', 'there is nothing further');
      await page.keyboard.press('Home');
      same([await focused(page), (await inView(page, 'trips')).split(' ')[0]], ['t1', 't1'], 'Home');
      same(await page.locator('.mn-carousel-prev').getAttribute('aria-disabled'), 'true', 'nor before the first one');
      await page.keyboard.press('Alt+ArrowRight');
      same(await focused(page), 't1', 'the shortcuts of the browser are left alone');

      const { right, top, bottom } = await box(page, '#t1');
      await page.mouse.move(right - 20, (top + bottom) / 2);
      await page.mouse.down();
      await page.mouse.move(right - 160, (top + bottom) / 2, { steps: 4 });
      await page.mouse.move(right - 300, (top + bottom) / 2, { steps: 4 });
      await page.waitForTimeout(150);
      await page.mouse.up();
      same([(await inView(page, 'trips')).split(' ')[0], await page.evaluate(() => location.hash)], ['t2', ''], 'dragging a link slides them, and does not follow it');
    },
  },
  {
    name: 'carousel · pressing one',
    body: `
      <div class="mn-carousel" id="trips" style="inline-size: 640px">
        ${slides(6, (i) => `<button class="mn-carousel-item" id="t${i}"><span class="mn-carousel-media"></span><span class="mn-carousel-caption">Trip ${i}</span></button>`)}
      </div>`,
    async run(page) {
      const pressed = () => page.evaluate(() => (window as any).log.splice(0) as string[]);
      await page.evaluate(() => {
        const log: string[] = ((window as any).log = []);
        document.getElementById('trips')!.addEventListener('click', (e) => log.push((e.target as Element).closest('button')!.id));
      });
      const { left, right, top, bottom } = await box(page, '#t2');
      const [x, y] = [(left + right) / 2, (top + bottom) / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await soon(page, () => page.evaluate(() => getComputedStyle(document.getElementById('t2')!, '::after').getPropertyValue('--_ripple-press').trim()), '10%', 'it makes a ripple');
      await page.mouse.up();
      same(await pressed(), ['t2'], 'pressing a button that slides presses it');
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x - 120, y, { steps: 5 });
      await page.mouse.move(x - 220, y, { steps: 5 });
      await page.waitForTimeout(150);
      await page.mouse.up();
      same([await pressed(), (await inView(page, 'trips')).split(' ')[0]], [[], 't2'], 'dragging it only slides them');
      await page.focus('#t3');
      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');
      same(await pressed(), ['t3', 't3'], 'and so do Enter and the space bar');
    },
  },
  {
    name: 'carousel · links inside',
    // On a Mac, Tab only gets to the links when Safari is told to
    not: ['webkit'],
    body: `
      <div class="mn-carousel" id="trips" style="inline-size: 500px">
        ${slides(5, (i) => `<div class="mn-carousel-item" id="t${i}"><a href="#x" id="l${i}" style="display: block; margin: 8px">Trip ${i}</a></div>`)}
      </div>
      <button type="button" id="after">After</button>`,
    async run(page) {
      await page.focus('#l1');
      for (const i of [2, 3, 4, 5]) {
        await page.keyboard.press('Tab');
        same(await focused(page), `l${i}`, 'Tab goes from link to link');
        same((await inView(page, 'trips')).split(' ').includes(`t${i}`), true, `and shows trip ${i}`);
      }
      same(await page.evaluate(() => document.getElementById('trips')!.scrollLeft), 0, 'the box has not moved');
      await page.keyboard.press('Tab');
      await focusOn(page, 'after', 'then it leaves');
    },
  },
  {
    name: 'carousel · sizes of their own',
    body: `
      <div class="mn-carousel" id="mixed" data-mn-variant="uncontained-multi-aspect" style="block-size: 248px; inline-size: 640px">
        ${steps}
        ${slides(7, (i) => `<div class="mn-carousel-item" data-mn-aspect="${['16:9', '1:1', '9:16'][i % 3]}" id="m${i}">${i}</div>`)}
      </div>
      <div class="mn-carousel" id="tall" data-mn-variant="fullscreen" data-mn-orientation="vertical" style="block-size: 288px; inline-size: 640px">
        ${steps}
        ${slides(4, (i) => `<div class="mn-carousel-item" id="v${i}">${i}</div>`)}
      </div>`,
    async run(page) {
      const start = (await inView(page, 'mixed')).split(' ')[0];
      await page.click('#mixed .mn-carousel-next');
      await page.click('#mixed .mn-carousel-next');
      same([start, (await inView(page, 'mixed')).split(' ')[0]], ['m1', 'm3'], 'the buttons slide it');
      const { left, right, top, bottom } = await box(page, '#mixed');
      const [x, y] = [(left + right) / 2, (top + bottom) / 2];
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 200, y, { steps: 5 });
      await page.mouse.move(x + 500, y, { steps: 5 });
      await page.waitForTimeout(150);
      await page.mouse.up();
      same((await inView(page, 'mixed')).split(' ')[0], 'm1', 'and so does the mouse');

      await page.click('#tall .mn-carousel-next');
      same(await inView(page, 'tall'), 'v2', 'the one that goes down');
      await page.focus('#v2');
      await page.keyboard.press('ArrowDown');
      same([await focused(page), await inView(page, 'tall')], ['v3', 'v3'], 'the arrows of a vertical one');
      await page.keyboard.press('End');
      same([await focused(page), await inView(page, 'tall')], ['v4', 'v4'], 'End');
    },
  },
  {
    name: 'carousel · the place of each piece',
    body: `
      ${['multi-browse', 'hero', 'uncontained', 'uncontained-multi-aspect', 'fullscreen']
        .map(
          (variant) => `
      <div class="mn-carousel" id="${variant}" data-mn-variant="${variant}" style="inline-size: 420px">
        ${steps}
        ${slides(6, (i) => `<a class="mn-carousel-item" href="#x" id="${variant}-${i}"><div class="mn-carousel-media"></div></a>`)}
      </div>`,
        )
        .join('')}
      <div class="mn-carousel" id="apart" data-mn-variant="fullscreen" data-mn-gap="24" style="inline-size: 420px">${slides(6, (i) => `<div class="mn-carousel-item" id="apart-${i}">${i}</div>`)}</div>`,
    async run(page) {
      const place = (id: string) =>
        page.evaluate((id) => {
          const el = document.getElementById(id)!;
          const start = el.getBoundingClientRect().left;
          const boxes = Array.from(el.querySelectorAll('.mn-carousel-item'), (item) => item.getBoundingClientRect());
          const buttons = Array.from(el.querySelectorAll(':scope > .mn-button'), (button) => button.getBoundingClientRect());
          const front = Math.min(...boxes.map((box) => Math.abs(box.left - start)));
          return {
            front: Math.round(front),
            gaps: [...new Set(boxes.slice(1).map((box, i) => Math.round(box.left - boxes[i]!.right)))],
            covered: buttons.some((button) => boxes.some((box) => button.top < box.bottom)),
          };
        }, id);
      for (const id of ['multi-browse', 'hero', 'uncontained', 'uncontained-multi-aspect', 'fullscreen', 'apart']) {
        const gap = id === 'apart' ? 24 : id === 'fullscreen' ? 16 : 8;
        await page.evaluate((id) => (window as any).moni.enhanceCarousel(document.getElementById(id)).goTo(3), id);
        // Firefox takes its time over the last pixels
        let now = await place(id);
        for (let before = -1; now.front !== before; now = await place(id)) {
          before = now.front;
          await page.waitForTimeout(200);
        }
        same(now, { front: 0, gaps: [gap], covered: false }, `${id}: one of them is right at the start, and no button covers anything`);
      }
      await page.focus('#hero-3');
      await page.keyboard.press('ArrowRight');
      await inView(page, 'hero');
      const ring = await page.evaluate(() => {
        const { outlineStyle, outlineOffset, outlineWidth } = getComputedStyle(document.activeElement!, '::after');
        return [outlineStyle, parseFloat(outlineOffset) + parseFloat(outlineWidth) <= 0];
      });
      same(ring, ['solid', true], 'the ring of the focus is drawn inside, where the carousel does not cut it off');
    },
  },
  {
    name: 'carousel · without JavaScript',
    options: { script: '' },
    body: ['multi-browse', 'hero', 'uncontained', 'uncontained-multi-aspect', 'fullscreen']
      .map((variant) => `<div class="mn-carousel" id="${variant}" data-mn-variant="${variant}" style="inline-size: 420px">${slides(6, (i) => `<div class="mn-carousel-item">${i}</div>`)}</div>`)
      .join(''),
    async run(page) {
      const read = await page.evaluate(() =>
        Array.from(document.querySelectorAll('.mn-carousel'), (el) => {
          const box = [el, ...el.querySelectorAll('*')].find((one) => one.scrollWidth > one.clientWidth + 1 && /auto|scroll/.test(getComputedStyle(one).overflowX));
          const widths = Array.from(el.querySelectorAll('.mn-carousel-item'), (item) => item.getBoundingClientRect().width);
          return Boolean(box) && widths.every((width) => width > 100);
        }),
      );
      same(read, [true, true, true, true, true], 'the pictures are seen, and slide with the finger');
    },
  },
  {
    name: 'carousel · less motion',
    body: `<div class="mn-carousel" id="trips" style="inline-size: 640px">${slides(6, (i) => `<div class="mn-carousel-item" id="t${i}">${i}</div>`)}</div>`,
    async run(page) {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.waitForTimeout(100);
      const widths = () => page.evaluate(() => [...new Set(Array.from(document.querySelectorAll<HTMLElement>('.mn-carousel-item'), (item) => Math.round(item.offsetWidth)))].length);
      same(await widths(), 1, 'every item has the same size');
      await page.focus('#t1');
      await page.keyboard.press('End');
      same([await focused(page), (await inView(page, 'trips')).split(' ').at(-1)], ['t6', 't6'], 'and the last one can be reached');
      await page.emulateMedia({ reducedMotion: 'no-preference' });
      await page.waitForTimeout(100);
      same((await widths()) > 1, true, 'with motion, each one has its own');
    },
  },
];
