import { cls, dataAttr } from '../prefix.ts';

/**
 * Keeps the icon of a slider where it fits: on the full part, and if not at the start of the empty one, or nowhere.
 * Its styles do the rest, and leave it out of the thin sizes.
 */
export function sliderIcon(container: HTMLElement, track: HTMLElement | undefined, ratio: () => number, prefix: string) {
  const attr = dataAttr('icon', prefix);
  const icon = Array.from(container.children).find((el) => el.classList.contains(cls('slider-icon', prefix)));

  const place = () => {
    const styles = icon && track ? getComputedStyle(container) : null;
    const px = (name: string) => parseFloat(styles?.getPropertyValue(name) || container.style.getPropertyValue(name)) || 0;
    const size = styles ? px('--_icon-size') : 0;
    if (!size) {
      container.removeAttribute(attr);
      return;
    }
    const upright = container.getAttribute(dataAttr('orientation', prefix)) === 'vertical';
    const length = track![upright ? 'offsetHeight' : 'offsetWidth'];
    if (!length) return;
    const need = size + px('--_icon-pad') * 2;
    // The handle and the gaps around it take 8 px on each side
    const full = length * ratio() - 8;
    container.setAttribute(attr, full >= need ? 'active' : length - full - 16 >= need ? 'inactive' : 'hidden');
  };

  const observer = icon && track && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(place) : null;
  observer?.observe(track!);
  return {
    place,
    dispose: () => {
      observer?.disconnect();
      container.removeAttribute(attr);
    },
  };
}
