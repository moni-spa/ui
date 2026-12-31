/** Keeps the scenes whole: what is wider than its stage gets drawn smaller, and open menus stay inside. */

const GAP = 8;
/** Parts that float over the scene, or that nobody sees, do not count for its width. */
const LOOSE = '.mn-menu, .mn-tooltip, .mn-badge, .of-reset, .of-touch, .of-blobs, [popover], [hidden], svg *';

/** How much of `el` leaves `frame` through the start and the end edges. */
function spill(el: Element, frame: DOMRect, out: [number, number], depth = 0) {
  if (el.matches(LOOSE)) return;
  const box = el.getBoundingClientRect();
  if (box.width) {
    out[0] = Math.max(out[0], frame.left - box.left);
    out[1] = Math.max(out[1], box.right - frame.right);
    // What it clips itself is its own business
    if (getComputedStyle(el).overflowX !== 'visible') return;
  }
  if (depth < 7) for (const child of el.children) spill(child, frame, out, depth + 1);
}

/** Zoom that every scene of `container` needs to fit in the width of its stage. */
export function fitScenes(container: HTMLElement) {
  let scenes = [...container.querySelectorAll<HTMLElement>('[data-of] > .of-scene')].filter((scene) => [...scene.children].some((el) => !el.matches('.of-device')));
  const zooms = new Map(scenes.map((scene) => [scene, 1]));
  for (const scene of scenes) scene.style.removeProperty('--of-fit');
  // Drawn smaller, some lines wrap in another place: look again
  for (let pass = 0; pass < 3 && scenes.length; pass += 1) {
    const next = scenes.map((scene) => {
      const frame = scene.parentElement!.getBoundingClientRect();
      const out: [number, number] = [0, 0];
      for (const el of scene.children) if (!el.matches('.of-device')) spill(el, frame, out);
      return frame.width && Math.max(...out) > 1 ? (frame.width - 2 * GAP) / (frame.width + out[0] + out[1]) : 1;
    });
    scenes = scenes.filter((scene, i) => {
      if (next[i] === 1) return false;
      const zoom = zooms.get(scene)! * next[i]!;
      zooms.set(scene, zoom);
      scene.style.setProperty('--of-fit', zoom.toFixed(3));
      return true;
    });
  }
  for (const [scene, zoom] of zooms) {
    // On the figure: the stage gets its own style back every time the scene starts over
    const figure = scene.closest<HTMLElement>('.of-fig');
    if (zoom < 1) figure?.style.setProperty('--of-fit-h', zoom.toFixed(3));
    else figure?.style.removeProperty('--of-fit-h');
  }
  for (const menu of container.querySelectorAll<HTMLElement>('[data-of] .mn-menu:not([hidden])')) keepInside(menu, false);
}

/** Moves an open menu so that the phone, or the stage, does not cut it. */
export function keepInside(menu: HTMLElement, up = true) {
  const stage = menu.closest('[data-of], .of-cover');
  if (!stage || menu.hidden || !menu.offsetWidth || getComputedStyle(menu).position !== 'absolute') return;
  menu.style.translate = '';
  const zoom = menu.currentCSSZoom ?? 1;
  const box = menu.getBoundingClientRect();
  // Its size once open: it may still be growing
  const width = menu.offsetWidth * zoom;
  const height = menu.offsetHeight * zoom;
  const left = box.left + (box.width - width) / 2;
  const top = box.top + (box.height - height) / 2;
  const frames = [stage, menu.closest('.of-main')].filter((el) => el !== null).map((el) => el.getBoundingClientRect());
  const start = Math.max(...frames.map((f) => f.left)) + GAP - left;
  const end = Math.min(...frames.map((f) => f.right)) - GAP - left - width;
  const below = Math.min(...frames.map((f) => f.bottom)) - GAP - top - height;
  const x = start > 0 ? start : Math.min(0, end);
  // Only a little up: further, it would cover what opens it
  const y = up && below < 0 && below > -40 * zoom ? below : 0;
  if (x || y) menu.style.translate = `${Math.round(x / zoom)}px ${Math.round(y / zoom)}px`;
}

/** Fits the scenes now and every time their column changes its width; returns the cleanup. */
export function mountFit(container: HTMLElement): () => void {
  fitScenes(container);
  let width = container.clientWidth;
  const sizes = new ResizeObserver(() => {
    if (container.clientWidth === width) return;
    width = container.clientWidth;
    fitScenes(container);
  });
  sizes.observe(container);
  // The real letters may be wider than the ones shown while they load
  document.fonts?.ready.then(() => container.isConnected && fitScenes(container));
  return () => sizes.disconnect();
}
