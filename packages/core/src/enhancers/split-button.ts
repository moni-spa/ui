import { type EnhanceOptions, getPrefix, sel } from '../prefix.ts';
import { claim, release } from './claim.ts';
import { enhanceMenu } from './menu.ts';

/** The second button of an `.mn-split-button` says whether its menu is open, and its arrow turns. */
export function enhanceSplitButton(container: HTMLElement, { prefix = getPrefix() }: EnhanceOptions = {}): () => void {
  if (!claim(container, 'split-button')) return () => {};
  const buttons = Array.from(container.querySelectorAll<HTMLButtonElement>(sel('button', prefix)));
  const trigger = buttons[buttons.length - 1];
  if (!trigger) {
    release(container, 'split-button');
    return () => {};
  }
  const targetId = trigger.getAttribute('popovertarget') ?? trigger.getAttribute('commandfor');
  const menu = targetId ? document.getElementById(targetId) : null;
  if (!menu) {
    release(container, 'split-button');
    return () => {};
  }

  trigger.setAttribute('aria-haspopup', 'menu');
  if (!trigger.hasAttribute('aria-expanded')) trigger.setAttribute('aria-expanded', 'false');

  const disposeMenu = enhanceMenu(menu, { prefix });
  const onToggle = (e: Event) => {
    const state = (e as ToggleEvent).newState;
    trigger.setAttribute('aria-expanded', String(state === 'open'));
  };

  menu.addEventListener('toggle', onToggle);
  return () => {
    menu.removeEventListener('toggle', onToggle);
    disposeMenu();
    release(container, 'split-button');
  };
}
