/** Buttons anywhere in the page that open and close something: `<button commandfor="its-id" command="--toggle">`. */

interface Command {
  command: string;
  /** Safari does not give it the focus when it is pressed. */
  source?: HTMLElement;
}

/** Does what they ask for: `--toggle`, `--open` or `--close`. It returns how to stop. */
export function followOpeners(el: HTMLElement, isOpen: () => boolean, setOpen: (open: boolean, by?: HTMLElement) => void): () => void {
  const onCommand = (e: Event) => {
    // The polyfill tells the same in `detail`
    const { command, source } = 'command' in e ? (e as unknown as Command) : (e as CustomEvent<Command>).detail;
    if (command === '--toggle') setOpen(!isOpen(), source);
    else if (command === '--open') setOpen(true, source);
    else if (command === '--close') setOpen(false, source);
  };
  el.addEventListener('command', onCommand);
  return () => el.removeEventListener('command', onCommand);
}

/** Has them say whether it is open. */
export function tellOpeners(el: HTMLElement, open: boolean): void {
  if (!el.id) return;
  const openers = `[commandfor="${el.id}"]:is([command="--toggle"], [command="--open"])`;
  for (const button of document.querySelectorAll(openers)) button.setAttribute('aria-expanded', String(open));
}
