/**
 * What axe does not look at: with the forced colors of the system every background, shadow and gradient goes away.
 * What is chosen, wrong or focused has to show in another way, and the handles and bars that are only a color
 * cannot vanish. Each one is looked at without forced colors first, to know what there is to see. What is off has
 * the gray of the system, or lets what is behind it through. The icons that have a color of their own keep it, so
 * they are looked at with a system in black and a page in light.
 */
import type { Page } from 'playwright';

type Shape = readonly [el: Element, part: string];
type Host = Window & { shown?: { states: (readonly [Element, string])[]; shapes: Shape[] } };

function look(isForced: boolean): string[] {
  const PARTS = ['', '::before', '::after'];
  const STATES = ['aria-current', 'aria-selected', 'aria-pressed', 'aria-checked', 'data-mn-completed', 'data-mn-error', 'data-mn-active'];
  const PAINT = ['color', 'background-color', 'border-top-color', 'border-top-width', 'border-top-style', 'outline-color', 'outline-width', 'outline-style', 'opacity', 'visibility', 'display', 'scale', 'fill', 'stroke', 'text-decoration-line'];
  const SOLID = ['background-color', 'border-top-width', 'border-top-style', 'outline-width', 'outline-style', 'opacity', 'visibility', 'display', 'width', 'height'];
  const main = document.querySelector('main')!;
  const isDrawn = (style: CSSStyleDeclaration, part: string) => !part || (style.content !== 'none' && style.content !== 'normal');
  const painted = (els: Iterable<Element>, props: string[]) =>
    Array.from(els, (el) =>
      PARTS.map((part) => {
        const style = getComputedStyle(el, part || null);
        if (!isDrawn(style, part)) return '';
        // A background that is the same as what is behind it says nothing
        const isBare = !isApart(style.backgroundColor, behind(part ? el : el.parentElement));
        return props.map((prop) => (isBare && prop === 'background-color' ? '' : style.getPropertyValue(prop))).join();
      }).join('|'),
    ).join('\n');
  const inside = (el: Element) => [el, ...el.querySelectorAll('*')].slice(0, 40);
  const isSeen = (el: Element) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const nameOf = (el: Element) => {
    const named = el.closest('[class*="mn-"]')!;
    const states = Array.from(el.attributes, ({ name, value }) => (/^aria-(?!label|describedby|controls)|^data-mn-/.test(name) ? `[${name}="${value}"]` : '')).join('');
    return `${[...named.classList].find((name) => name.startsWith('mn-'))}${named === el ? '' : ` ${el.localName}`}${states}`;
  };

  /** Whether an element looks another way without its state. */
  const shows = (el: Element, state: string): boolean => {
    const value = el.getAttribute(state)!;
    // A step paints the line and the dot that are outside of its button
    const host = el.closest('.mn-step') ?? el;
    const before = painted(inside(host), PAINT);
    if (state === 'aria-selected' || state === 'aria-pressed' || state === 'aria-checked') el.setAttribute(state, 'false');
    else el.removeAttribute(state);
    const after = painted(inside(host), PAINT);
    el.setAttribute(state, value);
    return before !== after;
  };

  const rgba = (color: string): number[] => {
    const [a = 0, b = 0, c = 0, alpha = 1] = (color.match(/[\d.]+/g) ?? []).map(Number);
    return color.startsWith('color(') ? [a * 255, b * 255, c * 255, alpha] : [a, b, c, alpha];
  };
  const behind = (el: Element | null): number[] => {
    for (let at = el; at; at = at.parentElement) {
      const color = rgba(getComputedStyle(at).backgroundColor);
      if (color[3]! > 0.5) return color;
    }
    return [255, 255, 255, 1];
  };
  const isApart = (color: string, back: number[]) => {
    const front = rgba(color);
    return [0, 1, 2].some((i) => Math.abs(front[i]! - back[i]!) * front[3]! > 12);
  };
  /** Whether something without text can be told from what is behind it. */
  const isPainted = ([el, part]: Shape): boolean => {
    const style = getComputedStyle(el, part || null);
    if (!isDrawn(style, part) || style.visibility !== 'visible' || Number(style.opacity) < 0.1) return false;
    if (style.scale === '0') return false;
    // The ones that also have a circle are ripples
    if (style.backgroundImage.includes('linear-gradient') && !style.backgroundImage.includes('radial')) return true;
    const { width, height } = part ? { width: parseFloat(style.width), height: parseFloat(style.height) } : el.getBoundingClientRect();
    // The icon of a switch is drawn on its handle
    const on = part === '::after' && el.matches('.mn-switch > input') ? rgba(getComputedStyle(el, '::before').backgroundColor) : null;
    const back = on ?? behind(part ? el : el.parentElement);
    const hasLine = ['top', 'right', 'bottom', 'left'].some(
      (side) => parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 && isApart(style.getPropertyValue(`border-${side}-color`), back),
    );
    const hasOutline = style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0 && isApart(style.outlineColor, back);
    return hasLine || hasOutline || (width >= 1.5 && height >= 1.5 && isApart(style.backgroundColor, back));
  };

  /** What is fine as it is. */
  const isFine = (el: Element, part = '') =>
    // The clock draws its colon as two dots; with forced colors, the character that is under them shows
    (part && el.matches('.mn-time-picker-sep')) ||
    // The only field of what has opened has the focus from the start, and its caret says so
    el.matches('.mn-command-input, .mn-search-view-header > input') ||
    // What has its list or its calendar open looks focused all that time
    el.matches('[aria-expanded="true"], .mn-field:has([aria-expanded="true"]) input') ||
    // The focus goes to the item of the tree, not to the link inside
    el.matches('.mn-tree-row > a');

  const host = window as Host;
  if (!isForced) {
    host.shown = { states: [], shapes: [] };
    for (const state of STATES) {
      let on = state.startsWith('aria-') ? `[${state}='true']` : `[${state}]`;
      if (state === 'aria-current') on = `[aria-current]:not([aria-current='false'])`;
      // The option where the arrows are, while the focus stays in the box
      if (state === 'data-mn-active') on = `[role='option'][${state}]`;
      for (const el of main.querySelectorAll(on)) if (isSeen(el) && shows(el, state)) host.shown.states.push([el, state]);
    }
    for (const el of main.querySelectorAll('[class*="mn-"], [class*="mn-"] *')) {
      if (el.closest('svg') || !isSeen(el)) continue;
      for (const part of PARTS) {
        if (!part && ((el.textContent ?? '').trim() || el.querySelector('svg, img'))) continue;
        if (isPainted([el, part])) host.shown.shapes.push([el, part]);
      }
    }
    return [];
  }

  const { states, shapes } = host.shown!;
  const lost = new Set<string>();
  for (const [el, state] of states) if (el.isConnected && !shows(el, state)) lost.add(`${nameOf(el)}: its ${state} does not show`);
  for (const [el, part] of shapes) if (el.isConnected && !isFine(el, part) && !isPainted([el, part])) lost.add(`${nameOf(el)}${part}: cannot be seen`);

  const gray = document.createElement('i');
  gray.style.color = 'GrayText';
  main.append(gray);
  const { color: GRAY } = getComputedStyle(gray);
  gray.style.color = 'Canvas';
  const { color: CANVAS } = getComputedStyle(gray);
  gray.remove();
  /** The parts of something that is off and still have the color of what is on. */
  const leftOn = (root: Element): string[] => {
    const parts = new Set<string>();
    for (const el of [root, ...root.querySelectorAll('*')]) {
      if (!isSeen(el) || el.closest('option')) continue;
      let opacity = 1;
      for (let at: Element | null = el; at && at !== main; at = at.parentElement) opacity *= Number(getComputedStyle(at).opacity);
      if (opacity < 0.7) continue;
      for (const part of PARTS) {
        const style = getComputedStyle(el, part || null);
        if (!isDrawn(style, part) || style.scale === '0') continue;
        const back = behind(part ? el : el.parentElement);
        // What is cut out of something gray, as the handle of a switch, has the color of the page
        const isOn = (color: string) => color !== GRAY && color !== CANVAS && isApart(color, back);
        const hasText = part
          ? style.content.length > 2
          : el.matches('input:not([type="checkbox"], [type="radio"], [type="range"], [type="file"]), select, textarea, svg') ||
            [...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim());
        if (hasText && isOn(style.color)) parts.add(`${part || el.localName} text`);
        if (el.closest('svg')) continue;
        for (const side of ['top', 'right', 'bottom', 'left']) {
          if (parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 && isOn(style.getPropertyValue(`border-${side}-color`))) parts.add(`${part || el.localName} edge`);
        }
        if (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0 && isOn(style.outlineColor)) parts.add(`${part || el.localName} outline`);
        if (isOn(style.backgroundColor)) parts.add(`${part || el.localName} background`);
      }
    }
    return [...parts];
  };
  const WHOLE = ['field', 'search-bar', 'slider', 'checkbox', 'radio', 'switch', 'seekbar', 'scroll-field'].map((name) => `.mn-${name}`).join();
  for (const el of main.querySelectorAll(`:disabled, [aria-disabled='true']`)) {
    // A button of a field can be off on its own, as the one that takes one away when there is nothing left
    const root = (el.matches('.mn-button') ? null : el.closest(WHOLE)) ?? el;
    if (!isSeen(root) || !root.closest('[class*="mn-"]')) continue;
    const on = leftOn(root);
    if (on.length > 0) lost.add(`${nameOf(root)}: it is off and does not look so (${on.join(', ')})`);
  }

  const had = document.activeElement as HTMLElement | null;
  const around = (el: Element) => {
    const up: Element[] = [];
    for (let at: Element | null = el; at && at !== main && up.length < 5; at = at.parentElement) up.push(at);
    return [...up, ...el.querySelectorAll('*'), ...el.parentElement!.children].slice(0, 40);
  };
  for (const el of main.querySelectorAll<HTMLElement>('a[href], button, input, select, textarea, summary, [tabindex]')) {
    if (!isSeen(el) || isFine(el) || !el.closest('[class*="mn-"]')) continue;
    (document.activeElement as HTMLElement | null)?.blur();
    const near = around(el);
    const before = painted(near, SOLID);
    el.focus({ preventScroll: true, focusVisible: true } as FocusOptions);
    if (document.activeElement === el && painted(near, SOLID) === before) lost.add(`${nameOf(el)}: its focus does not show`);
  }
  had?.focus({ preventScroll: true });
  return [...lost];
}

/** Icons that cannot be seen on the background that the system gives them. */
function lookAtIcons(): string[] {
  const light = (color: string) => {
    const [r = 0, g = 0, b = 0] = (color.match(/[\d.]+/g) ?? []).map(Number).map((value) => {
      const part = color.startsWith('color(') ? value : value / 255;
      return part <= 0.03928 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const behind = (el: Element) => {
    const size = el.getBoundingClientRect().width;
    for (let at = el.parentElement; at; at = at.parentElement) {
      // The mark of the current place is drawn by the ::before of what holds its icon
      for (const part of ['::before', null]) {
        const { content, backgroundColor, width } = getComputedStyle(at, part);
        // One that is narrower than the icon is beside it, as the bar of a notice
        if (part && parseFloat(width) < size) continue;
        if ((!part || content !== 'none') && !/, 0\)$|\/ 0\)$|transparent/.test(backgroundColor)) return backgroundColor;
      }
    }
    return getComputedStyle(document.documentElement).backgroundColor;
  };
  const lost = new Set<string>();
  for (const svg of document.querySelectorAll<SVGElement>('main svg')) {
    if (!svg.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    if (svg.closest(':disabled, [aria-disabled="true"], .mn-field:has(:disabled)')) continue;
    const { color, fill, stroke } = getComputedStyle(svg);
    if (fill !== color && stroke !== color) continue;
    const [front, back] = [light(color), light(behind(svg))];
    const contrast = (Math.max(front, back) + 0.05) / (Math.min(front, back) + 0.05);
    if (contrast >= 3) continue;
    const named = svg.closest('[class*="mn-"]')!;
    const name = [...named.classList].find((part) => part.startsWith('mn-'));
    lost.add(`${name}${named === svg ? '' : ' svg'}: with the system in black, its ${color} cannot be seen (${contrast.toFixed(1)})`);
  }
  return [...lost];
}

/** What cannot be told apart with forced colors in a page, which stays with them. */
export async function lostSignals(page: Page): Promise<string[]> {
  // Halfway through a transition a color still is the one it had
  await page.addStyleTag({ content: '*, ::before, ::after { transition: none !important; animation: none !important }' });
  await page.emulateMedia({ forcedColors: 'none' });
  await page.evaluate(look, false);
  await page.emulateMedia({ forcedColors: 'active' });
  await page.waitForTimeout(100);
  const lost = await page.evaluate(look, true);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.evaluate(() => document.documentElement.setAttribute('data-mn-scheme', 'light'));
  return [...lost, ...(await page.evaluate(lookAtIcons))];
}
