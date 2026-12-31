/** The list of `<mn-combobox>` and `<mn-select>`: the page can bring its own and, if not, they make one with the options inside them. */
import { cls, dataAttr, sel } from '@moni-labs/ui';

/** One of the options of a field: its text, or also the value that the form sends. */
export type Choice = string | { value: string; label: string; disabled?: boolean | undefined };

/** Every option as an object. */
export const choices = (options: readonly Choice[] = []) =>
  options.map((option) => (typeof option === 'string' ? { value: option, label: option, disabled: undefined } : option));

export interface InnerList {
  /** Offers these or, with `null`, the ones that the page wrote. */
  fill(options: readonly Choice[] | null): void;
  /** Leaves the ones of the page where they were. */
  dispose(): void;
}

/** `control` is the one that opens the list: everything else inside the element goes in it. */
export function innerList(host: HTMLElement, control: HTMLElement, options: readonly Choice[] | null, prefix: string): InnerList {
  const own = host.querySelector<HTMLElement>(`[role="listbox"], ${sel('listbox', prefix)}`);
  const list = own ?? document.createElement('div');
  const isContent = (node: Node) => node.nodeType === 1 && node !== list && !node.contains(control);
  /** What the page wrote, while other options are in its place. */
  let written: Node[] | null = null;

  const draw = ({ value, label, disabled }: Exclude<Choice, string>) => {
    const el = document.createElement('div');
    el.className = cls('option', prefix);
    el.setAttribute(dataAttr('value', prefix), value);
    if (disabled) el.setAttribute('aria-disabled', 'true');
    el.textContent = label;
    return el;
  };
  const fill: InnerList['fill'] = (options) => {
    if (options) {
      written ??= [...list.childNodes];
      list.replaceChildren(...choices(options).map(draw));
    } else if (written) {
      list.replaceChildren(...written);
      written = null;
    }
  };

  let watch: MutationObserver | null = null;
  if (!own) {
    list.className = cls('listbox', prefix);
    list.append(...[...host.children].filter(isContent));
    host.append(list);
    // The page adds the options of later to the element, and their place is the list
    watch = new MutationObserver((records) => {
      const added = records.flatMap((record) => [...record.addedNodes]).filter((node) => node.parentNode === host && isContent(node));
      list.append(...added);
      if (!written) return;
      written.push(...added);
      for (const node of added) list.removeChild(node);
    });
    watch.observe(host, { childList: true });
  }
  fill(options);

  return {
    fill,
    dispose() {
      watch?.disconnect();
      fill(null);
      if (own) return;
      list.remove();
      host.append(...list.childNodes);
    },
  };
}
