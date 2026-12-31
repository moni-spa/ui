'use client';

import { installPress } from '@moni-labs/ui';
import { useEffect } from 'react';

/** Goes inside a busy control, for it not to be pressed. A server can draw it: it only runs in the page. */
export function Busy(): null {
  useEffect(() => installPress(), []);
  return null;
}
