/** A page with a strict security policy: the library cannot ask for anything that the policy does not give. */
import type { Page } from 'playwright';
import { BEHAVIORS, ELEMENTS } from '../every-component.ts';
import { same, type Check } from './check.ts';

/** The one that the docs recommend, and what the scripts and the icon of these pages need. */
const POLICY = "default-src 'self'; script-src 'self' 'nonce-page'; img-src 'self' data:; require-trusted-types-for 'script'";

/** What the policy has stopped, as `what: with what`. */
const WATCH = `
  const stopped = [];
  document.addEventListener('securitypolicyviolation', (event) => stopped.push(event.violatedDirective + ': ' + (event.sample || event.blockedURI)));
  Object.assign(window, { stopped });`;

const everything = [...Object.values(BEHAVIORS), ...Object.values(ELEMENTS)]
  // The styles written in the HTML are the ones that the policy stops, whoever writes them
  .map((html, i) => `<div>${html.replaceAll('$', String(i)).replace(/ style="[^"]*"/g, '')}</div>`)
  .join('');

/** Shows and closes each thing that is hidden until somebody asks for it. */
const openAll = (page: Page) =>
  page.evaluate(async () => {
    const frame = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
    for (const dialog of document.querySelectorAll('dialog')) {
      if (dialog.open || !dialog.isConnected) continue;
      dialog.showModal();
      await frame();
      dialog.close();
    }
    for (const popover of document.querySelectorAll<HTMLElement>('[popover]')) {
      if (!popover.isConnected || popover.matches(':popover-open')) continue;
      popover.showPopover();
      await frame();
      if (popover.matches(':popover-open')) popover.hidePopover();
    }
  });
const stopped = (page: Page) => page.evaluate(() => (window as any).stopped as string[]);

export const POLICY_CHECKS: Check[] = [
  {
    name: 'policy · every component works under a strict security policy',
    body: everything,
    options: {
      policy: POLICY,
      script: `${WATCH}
        import * as moni from '@moni-labs/ui';
        import { defineElements } from '@moni-labs/ui-elements';
        import { applyTheme } from '@moni-labs/ui-theme';
        defineElements();
        moni.enhanceAll();
        applyTheme({ seed: '#006874' });
        moni.registerIcons({ dot: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z' });
        Object.assign(window, { moni });`,
    },
    async run(page) {
      await page.evaluate(() => {
        const { moni } = window as any;
        moni.showSnackbar('<b>Ana</b> has written', { actionLabel: 'Read', closeButton: true });
        void moni.confirmDialog({ title: '<b>Ana</b>', body: 'Delete it?' });
      });
      same(await page.locator('.mn-snackbar').innerText().then((text) => text.split('\n')[0]), '<b>Ana</b> has written', 'a text is shown as it is written');
      await page.getByRole('button', { name: 'Cancel' }).click();
      await openAll(page);
      // The theme and what the behaviors write in each element have arrived
      same(
        await page.evaluate(() => [getComputedStyle(document.documentElement).getPropertyValue('--mn-color-primary') !== '', document.querySelector<HTMLElement>('.mn-slider')!.style.length > 0]),
        [true, true],
        'the theme and the values',
      );
      same(await stopped(page), [], 'what the policy has stopped');
      await page.evaluate(() => document.body.setAttribute('style', 'color: red'));
      await page.waitForFunction(() => (window as any).stopped.length > 0);
    },
  },
  {
    name: 'policy · React draws its components under a strict security policy',
    app: `${WATCH}
      import { createRoot } from 'react-dom/client';
      import { Button, Carousel, CarouselItem, LoadingIndicator, Progress, Select, Slider, Switch } from '@moni-labs/ui-react';
      createRoot(document.getElementById('app')).render(<>
        <LoadingIndicator size={40} label="Loading" /><Progress variant="circular" value={40} size={64} />
        <Select label="City" options={[{ value: 'lima', label: 'Lima' }]} /><Slider aria-label="Volume" value={40} onChange={() => {}} />
        <Switch>Wi-Fi</Switch><Button style={{ minInlineSize: 200 }}>Save</Button><Carousel aria-label="Photos"><CarouselItem>1</CarouselItem></Carousel>
      </>);`,
    body: '',
    options: { policy: POLICY },
    async run(page) {
      const button = page.getByRole('button', { name: 'Save' });
      same(await button.evaluate((el) => el.getBoundingClientRect().width), 200, 'the style of the button');
      same(await stopped(page), [], 'what the policy has stopped');
    },
  },
  {
    name: 'policy · Vue draws its components under a strict security policy',
    app: `${WATCH}
      import { createApp, h } from 'vue';
      import { Button, LoadingIndicator, Progress, Select, Slider, Switch } from '@moni-labs/ui-vue';
      createApp({ render: () => [
        h(LoadingIndicator, { size: 40, label: 'Loading' }), h(Progress, { variant: 'circular', value: 40, size: 64 }),
        h(Select, { label: 'City', options: [{ value: 'lima', label: 'Lima' }] }), h(Slider, { 'aria-label': 'Volume', modelValue: 40 }),
        h(Switch, () => 'Wi-Fi'), h(Button, { style: { minInlineSize: '200px' } }, () => 'Save'),
      ] }).mount('#app');`,
    body: '',
    options: { policy: POLICY },
    async run(page) {
      const button = page.getByRole('button', { name: 'Save' });
      same(await button.evaluate((el) => el.getBoundingClientRect().width), 200, 'the style of the button');
      same(await stopped(page), [], 'what the policy has stopped');
    },
  },
];
