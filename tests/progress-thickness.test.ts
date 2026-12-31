import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { Window } from 'happy-dom';
import { configureMoni, DEFAULT_LABELS, enhanceAll, enhanceProgress } from '../packages/core/src/index.ts';
import {
  circularWavyPath,
  createCircularWavyGeometry,
} from '../packages/core/src/advanced/circular-wavy.ts';
import { DEFAULT_PREFIX, resetIdCounter } from '../packages/core/src/prefix.ts';
import { defineElements } from '../packages/elements/src/index.ts';

let win: Window;
let rafClock = 0;

const flush = async (ms = 20) => {
  await new Promise((resolve) => setTimeout(resolve, ms));
};

/** Points on the drawn centerline: `M`/`L` vertices plus samples along every quadratic (control points are off-curve). */
const samplePath = (d: string) => {
  const points: [number, number][] = [];
  let [x0, y0] = [0, 0];
  for (const [, cmd, args] of d.matchAll(/([MLHQ])([^MLHQ]*)/g)) {
    const n = args!.trim().split(/[\s,]+/).map(Number);
    const steps = cmd === 'Q' ? 16 : 1;
    const [cx, cy, x, y] = cmd === 'Q' ? (n as [number, number, number, number]) : [x0, y0, n[0]!, cmd === 'H' ? y0 : n[1]!];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      points.push([(1 - t) ** 2 * x0 + 2 * t * (1 - t) * cx + t * t * x, (1 - t) ** 2 * y0 + 2 * t * (1 - t) * cy + t * t * y]);
    }
    [x0, y0] = [x, y];
  }
  return points;
};

const parseYRange = (d: string) => {
  const ys = samplePath(d).map(([, y]) => y);
  return [Math.min(...ys), Math.max(...ys)] as const;
};

beforeEach(() => {
  win = new Window({ url: 'http://localhost/' });
  rafClock = performance.now();
  Object.assign(globalThis, {
    window: win,
    document: win.document,
    HTMLElement: win.HTMLElement,
    Element: win.Element,
    SVGElement: win.SVGElement,
    HTMLButtonElement: win.HTMLButtonElement,
    HTMLInputElement: win.HTMLInputElement,
    HTMLDialogElement: win.HTMLDialogElement,
    HTMLSlotElement: win.HTMLSlotElement,
    Event: win.Event,
    CustomEvent: win.CustomEvent,
    KeyboardEvent: win.KeyboardEvent,
    MouseEvent: win.MouseEvent,
    PointerEvent: win.PointerEvent,
    MutationObserver: win.MutationObserver,
    customElements: win.customElements,
    getComputedStyle: win.getComputedStyle.bind(win),
    requestAnimationFrame: (cb: FrameRequestCallback) => setTimeout(() => cb((rafClock += 16)), 0),
    cancelAnimationFrame: (id: number) => clearTimeout(id),
  });
  configureMoni({ prefix: DEFAULT_PREFIX, labels: { ...DEFAULT_LABELS } });
  resetIdCounter();
});

afterEach(async () => {
  await win.happyDOM.close();
  configureMoni({ prefix: DEFAULT_PREFIX, labels: { ...DEFAULT_LABELS } });
});

describe('Progress indicators — thin (4px) / thick (8px) variants', () => {
  test('linear wavy enhancer switches stroke 4→8 and height 10→14 with the same 3px amplitude', async () => {
    document.body.innerHTML = `
      <div id="w" class="mn-progress-wavy" data-mn-value="60" role="progressbar" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100" style="inline-size:320px"></div>
    `;
    const el = document.querySelector<HTMLElement>('#w')!;
    const dispose = enhanceProgress(el);
    await flush();

    const svg = el.querySelector('svg')!;
    const active = el.querySelector<SVGPathElement>('path[data-mn-active]')!;
    const inactive = el.querySelector<SVGPathElement>('path[data-mn-inactive]')!;
    const stop = el.querySelector<HTMLElement>('[data-mn-stop]')!;

    expect(active.getAttribute('stroke-width')).toBe('4');
    expect(inactive.getAttribute('stroke-width')).toBe('4');
    expect(svg.getAttribute('viewBox')).toBe('0 0 320 10');
    // Active cap ends at 192px + 2px, then a 4px gap and the 2px track cap → track centerline starts at 200px
    expect(inactive.getAttribute('d')).toBe('M200.00 5H318.00');
    expect(stop.getAttribute('data-mn-stop')).toBe('');
    expect(el.querySelector('.mn-progress-value')).toBeNull();

    // Thin active wave amplitude is 3px → y stays inside [2, 8] centerline (±3 around 5)
    await flush(700);
    const [thinMin, thinMax] = parseYRange(active.getAttribute('d')!);
    expect(thinMin).toBeCloseTo(2, 1);
    expect(thinMax).toBeCloseTo(8, 1);

    el.setAttribute('data-mn-thick', '');
    await flush();
    expect(active.getAttribute('stroke-width')).toBe('8');
    expect(inactive.getAttribute('stroke-width')).toBe('8');
    expect(svg.getAttribute('viewBox')).toBe('0 0 320 14');
    expect(inactive.getAttribute('d')).toBe('M204.00 7H316.00');
    // Same 3px amplitude → centerline y inside [4, 10], outer stroke [0, 14] fills the 14px container
    const [thickMin, thickMax] = parseYRange(active.getAttribute('d')!);
    expect(thickMin).toBeCloseTo(4, 1);
    expect(thickMax).toBeCloseTo(10, 1);

    el.removeAttribute('data-mn-thick');
    await flush();
    expect(active.getAttribute('stroke-width')).toBe('4');
    expect(svg.getAttribute('viewBox')).toBe('0 0 320 10');

    dispose();
  });

  test('linear wavy thick indeterminate animates, and CSS scales stop dot and height through --_track-h', async () => {
    const css = await Bun.file(new URL('../packages/core/src/styles/components/progress.css', import.meta.url)).text();
    expect(css).toContain('.mn-progress-wavy[data-mn-thick]');
    expect(css).toContain('--_track-h: 8px');
    expect(css).toContain('block-size: calc(var(--_track-h) + 6px)');
    expect(css).toContain('inline-size: var(--_track-h)');
    expect(css).toContain('forced-colors: active');
    expect(css).toContain('font-variant-numeric: tabular-nums');

    document.body.innerHTML = `
      <div id="wi" class="mn-progress-wavy" data-mn-thick data-mn-indeterminate role="progressbar" aria-label="Loading" style="inline-size:300px"></div>
    `;
    const el = document.querySelector<HTMLElement>('#wi')!;
    // Freeze the clock where the first line is on screen (500ms into the 1750ms cycle)
    rafClock = 1750 * 1000 + 500;
    const dispose = enhanceProgress(el);
    await flush();
    const active = el.querySelector<SVGPathElement>('path[data-mn-active]')!;
    expect(active.getAttribute('stroke-width')).toBe('8');
    expect(active.getAttribute('d')).toContain('M');
    expect(el.querySelector('svg')!.getAttribute('viewBox')).toBe('0 0 320 14');
    // The path rounds its coordinates to 0.01, so the crests can land that far off the 4–10 envelope
    const [min, max] = parseYRange(active.getAttribute('d')!);
    expect(min).toBeGreaterThanOrEqual(4 - 0.01);
    expect(max).toBeLessThanOrEqual(10 + 0.01);
    dispose();
  });

  test('the wavy ring has nine waves of 1.6px, thin in 48px or thick in 52', async () => {
    expect(createCircularWavyGeometry(9).maxDeformation).toBeGreaterThan(1);
    const thickPath = circularWavyPath(52, 8, 1.6, 9);
    expect(thickPath.startsWith('M')).toBe(true);
    expect(thickPath.endsWith('Z')).toBe(true);
    expect(thickPath).not.toContain('NaN');

    document.body.innerHTML = `<div id="cw" class="mn-progress-circular-wavy" data-mn-value="60" role="progressbar" aria-valuemax="100" aria-valuenow="60"></div>`;
    const el = document.querySelector<HTMLElement>('#cw')!;
    const dispose = enhanceProgress(el);
    await flush();

    const circle = el.querySelector('circle')!;
    const path = el.querySelector<SVGPathElement>('path[data-mn-active]')!;
    const svg = el.querySelector('svg')!;
    expect(svg.getAttribute('viewBox')).toBe('0 0 48 48');
    expect(circle.getAttribute('stroke-width')).toBe('4');
    expect(path.getAttribute('stroke-width')).toBe('4');
    expect(path.getAttribute('d')).toBe(circularWavyPath(48, 4, 1.6, 9));

    el.setAttribute('data-mn-thick', '');
    await flush(70);
    expect(circle.getAttribute('stroke-width')).toBe('8');
    expect(path.getAttribute('stroke-width')).toBe('8');
    expect(svg.getAttribute('viewBox')).toBe('0 0 52 52');
    expect(path.getAttribute('d')).toBe(circularWavyPath(52, 8, 1.6, 9));
    // Inactive track follows the wave's centerline radius, identical on both thicknesses
    expect(Number(circle.getAttribute('r'))).toBeCloseTo(20.74, 1);

    el.removeAttribute('data-mn-thick');
    await flush(70);
    expect(path.getAttribute('stroke-width')).toBe('4');
    expect(Number(circle.getAttribute('r'))).toBeCloseTo(20.74, 1);

    dispose();
  });
});

describe('Progress indicators — opt-in percentage label', () => {
  test('linear wavy HTML + enhancer shows rounded %, updates dynamically and hides indeterminate', async () => {
    document.body.innerHTML = `
      <div id="w" class="mn-progress-wavy" data-mn-value="60" data-mn-show-value role="progressbar" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100"></div>
    `;
    const el = document.querySelector<HTMLElement>('#w')!;
    const dispose = enhanceProgress(el);
    const label = el.querySelector<HTMLElement>('.mn-progress-value')!;
    expect(label).not.toBeNull();
    expect(label.textContent).toBe('60%');
    expect(label.getAttribute('aria-hidden')).toBe('true');
    expect(label.hidden).toBe(false);

    el.setAttribute('data-mn-value', '74.4');
    await flush(5);
    expect(label.textContent).toBe('74%');

    el.removeAttribute('data-mn-value');
    el.setAttribute('aria-valuenow', '25');
    await flush(5);
    expect(label.textContent).toBe('25%');

    el.setAttribute('data-mn-indeterminate', '');
    await flush(5);
    expect(label.hidden).toBe(true);

    el.removeAttribute('data-mn-indeterminate');
    await flush(5);
    expect(label.hidden).toBe(false);
    expect(label.textContent).toBe('25%');

    dispose();
  });

  test('linear wavy thick via enhanceAll gets label and 8px stroke; thin variants show no label without opt-in', async () => {
    document.body.innerHTML = `
      <div id="thin" class="mn-progress-wavy" data-mn-value="60" role="progressbar" aria-valuenow="60" aria-valuemax="100"></div>
      <div id="thick" class="mn-progress-wavy" data-mn-thick data-mn-value="60" data-mn-show-value role="progressbar" aria-valuenow="60" aria-valuemax="100" style="inline-size:320px"></div>
    `;
    const dispose = enhanceAll(document.body);
    await flush();
    expect(document.querySelector('#thin .mn-progress-value')).toBeNull();
    const thick = document.querySelector<HTMLElement>('#thick')!;
    expect(thick.querySelector('.mn-progress-value')?.textContent).toBe('60%');
    expect(thick.querySelector('path[data-mn-active]')?.getAttribute('stroke-width')).toBe('8');
    dispose();
  });

  test('flat linear and circular flat HTML labels update from --mn-progress-value / aria-valuenow and hide indeterminate', async () => {
    document.body.innerHTML = `
      <div id="flat" class="mn-progress" data-mn-thick data-mn-show-value style="--mn-progress-value: 0.4" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40">
        <div class="mn-progress-active"></div><div class="mn-progress-track"></div>
      </div>
      <div id="circ" class="mn-progress-circular" data-mn-thick data-mn-show-value role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="40">
        <svg class="mn-progress-ring" aria-hidden="true"><circle /><circle /></svg>
      </div>
    `;
    const dispose = enhanceAll(document.body);
    const flat = document.querySelector<HTMLElement>('#flat')!;
    const circ = document.querySelector<HTMLElement>('#circ')!;
    expect(flat.querySelector('.mn-progress-value')?.textContent).toBe('40%');
    expect(circ.querySelector('.mn-progress-value')?.textContent).toBe('40%');

    flat.style.setProperty('--mn-progress-value', '0.8');
    flat.setAttribute('aria-valuenow', '80');
    circ.setAttribute('aria-valuenow', '75');
    await flush(5);
    expect(flat.querySelector('.mn-progress-value')?.textContent).toBe('80%');
    expect(circ.querySelector('.mn-progress-value')?.textContent).toBe('75%');

    circ.setAttribute('data-mn-indeterminate', '');
    await flush(5);
    expect(circ.querySelector<HTMLElement>('.mn-progress-value')?.hidden).toBe(true);
    dispose();
  });

  test('<mn-progress>, line and ring: reflects thick/show-value and update %', async () => {
    defineElements({ prefix: 'mn' });
    document.body.innerHTML = `
      <mn-progress id="pflat" value="62" max="100" thick show-value></mn-progress>
      <mn-progress id="pwavy" value="62" max="100" wavy thick show-value style="inline-size:320px"></mn-progress>
      <mn-progress variant="circular" wavy id="cw" value="60" max="100" thick show-value></mn-progress>
    `;
    await flush(80);

    const pflat = document.querySelector<HTMLElement>('#pflat')!;
    expect(pflat.hasAttribute('data-mn-show-value')).toBe(true);
    expect(pflat.hasAttribute('data-mn-thick')).toBe(true);
    expect(pflat.querySelector('.mn-progress-value')?.textContent).toBe('62%');
    expect(pflat.querySelector('.mn-progress-value')?.getAttribute('aria-hidden')).toBe('true');

    pflat.setAttribute('value', '75');
    await flush(5);
    expect(pflat.querySelector('.mn-progress-value')?.textContent).toBe('75%');
    expect(pflat.getAttribute('aria-valuenow')).toBe('75');
    pflat.setAttribute('max', '150');
    await flush(5);
    expect(pflat.querySelector('.mn-progress-value')?.textContent).toBe('50%');
    pflat.setAttribute('indeterminate', '');
    await flush(5);
    expect(pflat.querySelector<HTMLElement>('.mn-progress-value')?.hidden).toBe(true);
    expect(pflat.hasAttribute('aria-valuenow')).toBe(false);

    const pwavy = document.querySelector<HTMLElement>('#pwavy')!;
    expect(pwavy.classList.contains('mn-progress-wavy')).toBe(true);
    expect(pwavy.querySelector('.mn-progress-value')?.textContent).toBe('62%');
    expect(pwavy.querySelector('path[data-mn-active]')?.getAttribute('stroke-width')).toBe('8');
    expect(pwavy.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 320 14');

    const cw = document.querySelector<HTMLElement>('#cw')!;
    expect(cw.querySelector('.mn-progress-value')?.textContent).toBe('60%');
    expect(cw.querySelector('path[data-mn-active]')?.getAttribute('stroke-width')).toBe('8');
    cw.setAttribute('value', '25');
    await flush(40);
    expect(cw.querySelector('.mn-progress-value')?.textContent).toBe('25%');
    expect(cw.querySelector<SVGPathElement>('path[data-mn-active]')?.getAttribute('stroke-dasharray')).toBe('25.00 75.00');
    cw.setAttribute('indeterminate', '');
    await flush(5);
    expect(cw.querySelector<HTMLElement>('.mn-progress-value')?.hidden).toBe(true);
    expect(cw.hasAttribute('data-mn-thick')).toBe(true);
    cw.removeAttribute('thick');
    await flush(40);
    expect(cw.querySelector('path[data-mn-active]')?.getAttribute('stroke-width')).toBe('4');
  });

  test('an empty flat line or ring is drawn, and changing one attribute moves it', async () => {
    document.body.innerHTML = `
      <div id="line" class="mn-progress" data-mn-value="30"></div>
      <div id="ring" class="mn-progress-circular" data-mn-value="25"></div>
      <div id="own" class="mn-progress-circular" data-mn-value="25"><svg class="mn-progress-ring" aria-hidden="true"><circle /><circle /></svg></div>
    `;
    const [line, ring, own] = ['line', 'ring', 'own'].map((id) => document.getElementById(id)!) as [HTMLElement, HTMLElement, HTMLElement];
    const dispose = enhanceAll(document.body);
    expect(line.style.getPropertyValue('--_value')).toBe('0.3000');
    expect(line.children.length).toBe(2);
    expect([line.getAttribute('role'), line.getAttribute('aria-valuenow')]).toEqual(['progressbar', '30']);

    for (const el of [ring, own]) {
      expect(el.style.getPropertyValue('--_value')).toBe('0.2500');
      expect(el.querySelectorAll('.mn-progress-ring > circle').length).toBe(2);
    }

    line.setAttribute('data-mn-value', '80');
    ring.setAttribute('data-mn-value', '0');
    await flush(5);
    expect(line.style.getPropertyValue('--_value')).toBe('0.8000');
    expect(ring.style.getPropertyValue('--_value')).toBe('0.0000');

    dispose();
    expect([line.children.length, ring.children.length, own.children.length]).toEqual([0, 0, 1]);
    expect(line.style.getPropertyValue('--_value')).toBe('');
  });

  test('without a value the wait has no known end, and it has one again as soon as a value arrives', async () => {
    const looks = ['', '-wavy', '-circular', '-circular-wavy'];
    document.body.innerHTML = looks.map((look) => `<div class="mn-progress${look}" data-mn-show-value></div>`).join('');
    const all = [...document.querySelectorAll<HTMLElement>('[data-mn-show-value]')];
    const dispose = enhanceAll(document.body);
    const states = () => all.map((el) => [el.hasAttribute('data-mn-indeterminate'), el.getAttribute('aria-valuenow'), el.querySelector<HTMLElement>('.mn-progress-value')!.hidden] satisfies [boolean, string | null, boolean]);
    const each = (...state: [boolean, string | null, boolean]) => looks.map(() => state);
    expect(states()).toEqual(each(true, null, true));

    for (const el of all) el.setAttribute('data-mn-value', '0');
    await flush(5);
    expect(states()).toEqual(each(false, '0', false));
    for (const el of all) el.removeAttribute('data-mn-value');
    await flush(5);
    expect(states()).toEqual(each(true, null, true));

    // What the page says to screen readers is a value too
    for (const el of all) el.setAttribute('aria-valuenow', '30');
    await flush(5);
    expect(states()).toEqual(each(false, '30', false));
    // Said by the page, it wins over the value and comes back to it
    for (const el of all) el.setAttribute('data-mn-indeterminate', '');
    await flush(5);
    expect(states()).toEqual(each(true, null, true));
    for (const el of all) el.removeAttribute('data-mn-indeterminate');
    await flush(5);
    expect(states()).toEqual(each(false, '30', false));

    for (const el of all) el.removeAttribute('aria-valuenow');
    await flush(5);
    dispose();
    expect(all.map((el) => el.hasAttribute('data-mn-indeterminate'))).toEqual(looks.map(() => false));
  });

  test('its maximum is an attribute like the others, and a page that paints the value also tells it', async () => {
    document.body.innerHTML = `
      <div id="steps" class="mn-progress-circular" data-mn-value="3" data-mn-max="4" data-mn-show-value></div>
      <div id="painted" class="mn-progress" data-mn-max="50" style="--mn-progress-value: 0.4"></div>
    `;
    const [steps, painted] = ['steps', 'painted'].map((id) => document.getElementById(id)!) as [HTMLElement, HTMLElement];
    const dispose = enhanceAll(document.body);
    expect([steps.getAttribute('aria-valuemax'), steps.querySelector('.mn-progress-value')!.textContent]).toEqual(['4', '75%']);
    steps.setAttribute('data-mn-max', '6');
    await flush(5);
    expect([steps.getAttribute('aria-valuemax'), steps.querySelector('.mn-progress-value')!.textContent]).toEqual(['6', '50%']);

    expect([painted.getAttribute('aria-valuenow'), painted.getAttribute('aria-valuemax')]).toEqual(['20', '50']);
    expect([painted.hasAttribute('data-mn-indeterminate'), painted.style.getPropertyValue('--_value')]).toEqual([false, '']);
    painted.style.setProperty('--mn-progress-value', '0.8');
    await flush(5);
    expect(painted.getAttribute('aria-valuenow')).toBe('40');
    dispose();
  });

  test('a ring keeps what the page has inside, like an icon', async () => {
    const icon = '<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"></path></svg>';
    document.body.innerHTML = ['circular', 'circular-wavy'].map((look) => `<div class="mn-progress-${look}" data-mn-value="60">${icon}</div>`).join('');
    const rings = [...document.body.children] as HTMLElement[];
    const dispose = enhanceAll(document.body);
    await flush();
    for (const ring of rings) expect([...ring.children].map((child) => child.classList.contains('mn-progress-ring'))).toEqual([true, false]);
    dispose();
    for (const ring of rings) expect(ring.children.length).toBe(1);
  });

  test('the loading indicator only gets its shape and its name', () => {
    document.body.innerHTML = `
      <div class="mn-loading-indicator"></div>
      <div class="mn-loading-indicator" aria-label="Loading your photos"><span class="mn-loading-indicator-shape"></span></div>
    `;
    const [bare, whole] = [...document.body.children] as [HTMLElement, HTMLElement];
    const dispose = enhanceAll(document.body);
    expect([bare.getAttribute('role'), bare.getAttribute('aria-label'), bare.innerHTML]).toEqual([
      'progressbar',
      DEFAULT_LABELS.loading,
      '<span class="mn-loading-indicator-shape"></span>',
    ]);
    expect([whole.getAttribute('aria-label'), whole.children.length]).toEqual(['Loading your photos', 1]);
    dispose();
    expect([bare.children.length, whole.children.length]).toEqual([0, 1]);
  });

  test('in a button they are a picture, unless the page gives them a name', () => {
    document.body.innerHTML = `
      <button><span class="mn-loading-indicator"></span>Saving</button>
      <button><span class="mn-progress-circular" data-mn-value="40"></span>Downloading</button>
      <button><span class="mn-progress-circular" data-mn-value="40" aria-label="40 of 100 photos"></span></button>
    `;
    const dispose = enhanceAll(document.body);
    const [loading, ring, named] = [...document.body.querySelectorAll('button > span')] as [HTMLElement, HTMLElement, HTMLElement];
    for (const el of [loading, ring]) expect(['aria-hidden', 'role', 'aria-label'].map((name) => el.getAttribute(name))).toEqual(['true', null, null]);
    expect(['aria-hidden', 'role', 'aria-valuenow'].map((name) => named.getAttribute(name))).toEqual([null, 'progressbar', '40']);
    dispose();
  });

  test('the value goes from 0 to its maximum, and the percentage is written as in the language of the page', async () => {
    document.body.innerHTML = `
      <div lang="es"><div id="half" class="mn-progress" data-mn-value="0.5" data-mn-show-value></div></div>
      <div id="files" class="mn-progress-wavy" data-mn-value="3" aria-valuemax="12" data-mn-show-value></div>
      <div id="video" class="mn-progress" data-mn-value="60" aria-valuemax="240"></div>
    `;
    const dispose = enhanceAll(document.body);
    await flush();
    // Half of one percent, not half of the line
    expect(document.querySelector<HTMLElement>('#half')!.style.getPropertyValue('--_value')).toBe('0.0050');
    expect(document.querySelector('#half .mn-progress-value')!.textContent).toMatch(/^[01]\s%$/);
    expect(document.querySelector('#files .mn-progress-value')!.textContent).toBe('25%');

    const video = document.querySelector<HTMLElement>('#video')!;
    expect(video.querySelector('.mn-progress-buffer')).toBeNull();
    video.setAttribute('data-mn-buffered', '180');
    await flush(5);
    expect(video.querySelectorAll('.mn-progress-track > .mn-progress-buffer').length).toBe(1);
    expect([video.style.getPropertyValue('--_value'), video.style.getPropertyValue('--_buffer')]).toEqual(['0.2500', '0.7500']);
    dispose();
  });

  test('prefix acme works for HTML + enhancers and Web Components', async () => {
    configureMoni({ prefix: 'acme' });
    document.body.innerHTML = `
      <div id="aw" class="acme-progress-wavy" data-acme-thick data-acme-value="40" data-acme-show-value role="progressbar" aria-valuenow="40" aria-valuemax="100" style="inline-size:260px"></div>
      <div id="ac" class="acme-progress-circular" data-acme-thick data-acme-show-value role="progressbar" aria-valuenow="30" aria-valuemax="100">
        <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" stroke-width="4" /></svg>
      </div>
    `;
    const dispose = enhanceAll(document.body, { prefix: 'acme' });
    await flush();
    const aw = document.querySelector<HTMLElement>('#aw')!;
    expect(aw.querySelector('.acme-progress-value')?.textContent).toBe('40%');
    expect(aw.querySelector('path[data-acme-active]')?.getAttribute('stroke-width')).toBe('8');
    expect(document.querySelector('#ac .acme-progress-value')?.textContent).toBe('30%');
    dispose();

    document.body.innerHTML = '';
    defineElements({ prefix: 'acme' });
    document.body.innerHTML = `
      <acme-progress id="ap" value="70" max="100" wavy thick show-value style="inline-size:280px"></acme-progress>
      <acme-progress variant="circular" wavy id="acw" value="50" max="100" thick show-value></acme-progress>
    `;
    await flush(60);
    const ap = document.querySelector<HTMLElement>('#ap')!;
    expect(ap.classList.contains('acme-progress-wavy')).toBe(true);
    expect(ap.hasAttribute('data-acme-thick')).toBe(true);
    expect(ap.querySelector('.acme-progress-value')?.textContent).toBe('70%');
    expect(ap.querySelector('path[data-acme-active]')?.getAttribute('stroke-width')).toBe('8');
    const acw = document.querySelector<HTMLElement>('#acw')!;
    expect(acw.classList.contains('acme-progress-circular-wavy')).toBe(true);
    expect(acw.hasAttribute('data-acme-thick')).toBe(true);
    expect(acw.querySelector('.acme-progress-value')?.textContent).toBe('50%');
    expect(acw.querySelector('path[data-acme-active]')?.getAttribute('stroke-width')).toBe('8');
  });
});
