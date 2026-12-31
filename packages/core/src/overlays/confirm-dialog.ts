/** Question with two answers. */
import { cls, dataAttr, type EnhanceOptions, getLabels, getPrefix, nextId } from '../prefix.ts';
import { whenGone } from './gone.ts';

export interface ConfirmDialogOptions extends EnhanceOptions {
  /** The question. */
  title: string;
  /** What comes of saying yes, when the question does not say it all. */
  body?: string;
  /** Text of the button that says yes. By default, the word of the language in use. */
  confirmLabel?: string;
  /** Text of the one that says no. By default, the word of the language in use. */
  cancelLabel?: string;
  /** Something is lost: the button that says yes is red. */
  destructive?: boolean;
}

/**
 * Asks something in a modal dialog. The answer is `true` with the button that says yes, and `false` with the other
 * one, Escape or a press outside.
 */
export function confirmDialog(options: ConfirmDialogOptions): Promise<boolean> {
  if (typeof document === 'undefined') return Promise.resolve(false);
  const prefix = options.prefix ?? getPrefix();
  const labels = getLabels();

  return new Promise<boolean>((resolve) => {
    let answer = false;
    const dialog = document.createElement('dialog');
    dialog.className = cls('dialog', prefix);
    dialog.setAttribute('closedby', 'any');

    const text = (tag: 'h2' | 'p', part: 'title' | 'body', content: string, says: string) => {
      const el = document.createElement(tag);
      el.id = nextId(`dialog-${part}`, prefix);
      el.className = cls(`dialog-${part}`, prefix);
      el.textContent = content;
      dialog.setAttribute(says, el.id);
      dialog.append(el);
    };
    text('h2', 'title', options.title, 'aria-labelledby');
    if (options.body) text('p', 'body', options.body, 'aria-describedby');

    const actions = document.createElement('div');
    actions.className = cls('dialog-actions', prefix);
    const button = (label: string, variant: string, means: boolean) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = cls('button', prefix);
      el.setAttribute(dataAttr('variant', prefix), variant);
      el.textContent = label;
      el.addEventListener('click', () => {
        answer = means;
        dialog.close();
      });
      actions.append(el);
    };
    // What does nothing goes first: it is what has the focus when it opens
    button(options.cancelLabel ?? labels.cancel, 'text', false);
    button(options.confirmLabel ?? labels.confirm, options.destructive ? 'error' : 'filled', true);

    dialog.addEventListener('close', () => {
      resolve(answer);
      whenGone(dialog, () => dialog.remove());
    });
    dialog.append(actions);
    document.body.append(dialog);
    dialog.showModal();
  });
}
