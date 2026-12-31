/**
 * Follows a popover: `open` runs as it opens, before it is seen, and `closed` once it has closed. The browser says
 * that it has opened in `toggle`, which on a slow device comes after the first frame: what hangs from a button would
 * be seen for a moment in another place. Returns how to stop.
 */
export function followPopover(popover: HTMLElement, open: () => void, closed: () => void): () => void {
  let ready = false;
  const run = () => {
    if (ready || !popover.matches(':popover-open')) return;
    ready = true;
    open();
  };
  const onBeforeToggle = (e: Event) => {
    ready = false;
    if ((e as ToggleEvent).newState === 'open') requestAnimationFrame(run);
  };
  const onToggle = (e: Event) => ((e as ToggleEvent).newState === 'open' ? run() : closed());
  popover.addEventListener('beforetoggle', onBeforeToggle);
  popover.addEventListener('toggle', onToggle);
  return () => {
    ready = true;
    popover.removeEventListener('beforetoggle', onBeforeToggle);
    popover.removeEventListener('toggle', onToggle);
  };
}
