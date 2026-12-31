/** What some browsers cannot do yet. In the ones that can, nothing is installed. */
import { installCommands } from './commands.ts';
import { installExits } from './exits.ts';

/**
 * Buttons with `commandfor`, dialogs with `closedby="any"`, and what closes with its own movement, in the browsers
 * that lack them. `enhanceAll()` and `@moni-labs/ui/autoload` already include it. Returns how to undo it.
 */
export function installPolyfills(): () => void {
  const undo = [installCommands(), installExits()];
  return () => {
    for (const stop of undo) stop();
  };
}
