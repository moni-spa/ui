/**
 * Fails when a component leaves something behind. It puts many of each in a page, takes them out, and once
 * the browser collects its garbage there must be the same nodes and listeners as before, and the same memory.
 *
 *   bun run build && bun run check:heap
 *   bun run check:heap -- --only=slider,tabs     only those
 *   bun run check:heap -- --part=1/2             one half, to run the two at the same time
 */
import { launch, servePages } from './browser-page.ts';
import { BEHAVIORS, ELEMENTS } from './every-component.ts';

const option = (name: string) => process.argv.find((arg) => arg.startsWith(`--${name}=`))?.split('=')[1];
const only = option('only')?.split(',');
const [part, parts] = (option('part') ?? '1/1').split('/').map(Number) as [number, number];

/** How many of each are put in and taken out. */
const COUNT = 60;
/** What one of them may leave: the memory is never exactly the same, the rest is. */
const LIMIT = { nodes: 0.2, listeners: 0.2, kb: 0.5 };

const cases = [
  ...Object.entries(BEHAVIORS).map(([name, html]) => ({ name, html, core: true })),
  ...Object.entries(ELEMENTS).map(([name, html]) => ({ name: `<mn-${name}>`, html, core: false })),
]
  .filter(({ name }) => !only || only.some((part) => name.includes(part)))
  .filter((_, i) => i % parts === part - 1);

const server = servePages();
const browser = await launch('chromium');
let failures = 0;
try {
  const page = await browser.newPage();
  page.on('pageerror', (error) => {
    failures++;
    console.error(`  ERROR ${error.message}`);
  });
  const cdp = await page.context().newCDPSession(page);
  await page.goto(
    server.page('<div id="host"></div>', {
      script: `
import { enhanceAll } from '@moni-labs/ui';
import { defineElements } from '@moni-labs/ui-elements';
defineElements();
const host = document.querySelector('#host');
const frame = () => new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
let undo = () => {};
Object.assign(window, {
  async mount(html, count, core) {
    host.innerHTML = Array.from({ length: count }, (_, i) => html.replaceAll('$', i)).join('');
    if (core) undo = enhanceAll(host);
    await frame();
  },
  async unmount() {
    undo();
    undo = () => {};
    host.replaceChildren();
    await frame();
    await frame();
  },
});`,
    }),
  );
  await page.waitForSelector('html[data-ready]', { state: 'attached' });

  const measure = async () => {
    await cdp.send('HeapProfiler.collectGarbage');
    const { nodes, jsEventListeners: listeners } = await cdp.send('Memory.getDOMCounters');
    const { usedSize } = await cdp.send('Runtime.getHeapUsage');
    return { nodes, listeners, kb: usedSize / 1024 };
  };
  const mount = (html: string, count: number, core: boolean) =>
    page.evaluate(([html, count, core]) => (window as any).mount(html, count, core), [html, count, core] as const);
  const unmount = () => page.evaluate(() => (window as any).unmount());

  console.log(`${'Each one'.padEnd(32)} uses KB   leaves: KB  nodes  listeners`);
  for (const { name, html, core } of cases) {
    // The first time also counts what they all share
    await mount(html, COUNT, core);
    await unmount();
    let before = await measure();
    let leaves = true;
    let row: number[] = [];
    // The browser may keep something of its own once, to run them faster; a leak comes back every time
    for (let round = 0; leaves && round < 3; round++) {
      await mount(html, COUNT, core);
      const used = await measure();
      await unmount();
      const after = await measure();
      const each = (key: keyof typeof before, now = after) => (now[key] - before[key]) / COUNT;
      row = [each('kb', used), each('kb'), each('nodes'), each('listeners')];
      leaves = each('nodes') > LIMIT.nodes || each('listeners') > LIMIT.listeners || each('kb') > LIMIT.kb;
      before = after;
    }
    if (leaves) failures++;
    const cells = row.map((value) => value.toFixed(2).padStart(9));
    console.log(`${leaves ? 'LEAVES' : 'ok    '} ${name.padEnd(24)} ${cells[0]}    ${cells.slice(1).join(' ')}`);
  }
} finally {
  await browser.close();
  server.stop();
}
console.log(failures ? `\n${failures} FAILED: they leave something behind.` : `\nNone of the ${cases.length} leaves anything behind.`);
process.exit(failures ? 1 : 0);
