/**
 * For pages without a bundler: with this file alone, the classes and the tags work, and the code of each component is
 * downloaded the first time one appears. It also has what a page calls from its own code.
 */
import '@moni-labs/ui/autoload';
import '../autoload.ts';

export { clearSnackbars, configureMoni, confirmDialog, LABELS_ES, registerIcons, showSnackbar } from '@moni-labs/ui';
