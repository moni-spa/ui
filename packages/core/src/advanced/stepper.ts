/** Steps of a process. */
import { createRovingTabindex } from '../a11y/index.ts';
import { claim, release } from '../enhancers/claim.ts';
import { emitValue } from '../events.ts';
import { dataAttr, type EnhanceOptions, getLabels, getPrefix, sel } from '../prefix.ts';

export interface StepperOptions extends EnhanceOptions {
  /** Another step has been chosen. */
  onChange?: (detail: StepperDetail) => void;
}

/** Detail of the `change` event of a stepper. */
export interface StepperDetail {
  index: number;
}

export type StepperHandle = (() => void) & {
  /** Position of the current step; -1 without one. */
  getIndex: () => number;
  /** Goes to a step. Fires no event. */
  select: (index: number) => void;
};

/**
 * Makes an `.mn-stepper` work: the pressed step is the current one, and the ones before it are done. It fires
 * `change` with a `StepperDetail`. The arrows, Home and End go from step to step. The page says which steps have
 * something wrong, with `data-mn-error`.
 */
export function enhanceStepper(stepper: HTMLElement, options: StepperOptions = {}): StepperHandle {
  const prefix = options.prefix ?? getPrefix();
  if (!claim(stepper, 'stepper')) return Object.assign(() => {}, { getIndex: () => -1, select: () => {} });
  const btnSel = sel('step-button', prefix);
  const completed = dataAttr('completed', prefix);
  const error = dataAttr('error', prefix);
  const stepsOf = () => Array.from(stepper.querySelectorAll<HTMLElement>(sel('step', prefix)));
  const buttonOf = (step: HTMLElement) => step.querySelector<HTMLElement>(btnSel);

  /** Tells screen readers what the colors tell the rest. */
  const describe = () => {
    const labels = getLabels();
    for (const step of stepsOf()) {
      const says = buttonOf(step) ?? step;
      const text = step.hasAttribute(error) ? labels.hasError : step.hasAttribute(completed) ? labels.completed : '';
      if (text) says.setAttribute('aria-description', text);
      else says.removeAttribute('aria-description');
    }
  };

  const getIndex = () =>
    stepsOf().findIndex((step) => step.getAttribute('aria-current') === 'step' || buttonOf(step)?.getAttribute('aria-current') === 'step');

  const select = (index: number) => {
    stepsOf().forEach((step, i) => {
      step.toggleAttribute(completed, i < index);
      // The button is what has the focus, so it is the one that says it
      const button = buttonOf(step);
      if (button) step.removeAttribute('aria-current');
      const says = button ?? step;
      if (i === index) says.setAttribute('aria-current', 'step');
      else says.removeAttribute('aria-current');
    });
    describe();
  };
  const start = getIndex();
  if (start === -1) describe();
  else select(start);
  const observer = new MutationObserver(describe);
  observer.observe(stepper, { subtree: true, attributes: true, attributeFilter: [error] });

  const onClick = (e: MouseEvent) => {
    const button = (e.target as Element | null)?.closest?.<HTMLElement>(btnSel);
    if (!button || button.hasAttribute('disabled') || button.getAttribute('aria-disabled') === 'true') return;
    const index = stepsOf().findIndex((step) => step.contains(button));
    if (index === -1 || index === getIndex()) return;
    select(index);
    emitValue<StepperDetail>(stepper, 'change', { index }, options.onChange);
  };

  stepper.addEventListener('click', onClick);
  const orientation = stepper.getAttribute(dataAttr('orientation', prefix)) === 'vertical' ? 'vertical' : 'horizontal';
  const disposeRoving = createRovingTabindex(stepper, btnSel, { orientation });
  const dispose = () => {
    observer.disconnect();
    stepper.removeEventListener('click', onClick);
    disposeRoving();
    release(stepper, 'stepper');
  };
  return Object.assign(dispose, { getIndex, select });
}
