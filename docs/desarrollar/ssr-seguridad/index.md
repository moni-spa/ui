# Server and security

The page arrives drawn, and it works under a strict security policy.

## What arrives drawn

The classes are only CSS: the HTML of any server looks right before the JavaScript arrives.

- React and Vue draw the buttons, the cards, the fields, the selects and the tabs on the server, with their content.
- A slider or a calendar is drawn once it reaches the browser. The stylesheet keeps their place, and nothing moves.
- Every package can be imported on the server: none of them touches the page when it loads.

## In Next

Your texts and your icons are given on both sides, and the theme that each person chooses travels in a cookie: the server already knows it, and nothing flickers.

```tsx
import '@moni-labs/ui/styles';
import { cookies } from 'next/headers';
import type { ReactNode } from 'react';
import './moni-ui';
import { MoniUI } from './moni-ui-client';

export default async function Layout({ children }: { children: ReactNode }) {
  const scheme = (await cookies()).get('scheme')?.value;

  return (
    <html lang="en" data-mn-scheme={scheme}>
      <body>
        <MoniUI />
        {children}
      </body>
    </html>
  );
}
```

```ts
import { configureMoni, registerIcons } from '@moni-labs/ui-react';

configureMoni({ labels: { close: 'Close this window' } });
registerIcons({ ticket: 'M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z' });
```

```tsx
'use client';

// The same, now in the browser
import './moni-ui';

export function MoniUI() {
  return null;
}
```

```tsx
'use client';

import { Button } from '@moni-labs/ui-react';

function choose(scheme: 'light' | 'dark') {
  document.documentElement.setAttribute('data-mn-scheme', scheme);
  document.cookie = `scheme=${scheme}; path=/; max-age=31536000`;
}

export function ThemeToggle() {
  return (
    <>
      <Button onClick={() => choose('light')}>Light</Button>
      <Button onClick={() => choose('dark')}>Dark</Button>
    </>
  );
}
```

## In Nuxt

A plugin already runs on both sides, and `useCookie()` remembers the theme.

```ts
export default defineNuxtConfig({
  css: ['@moni-labs/ui/styles'],
});
```

```ts
import { configureMoni } from '@moni-labs/ui-vue';

export default defineNuxtPlugin(() => {
  configureMoni({ labels: { close: 'Close this window' } });
});
```

```vue
<script setup lang="ts">
import { Button } from '@moni-labs/ui-vue';

const scheme = useCookie('scheme', { maxAge: 31536000 });
useHead({ htmlAttrs: { 'data-mn-scheme': scheme } });
</script>

<template>
  <Button @click="scheme = 'light'">Light</Button>
  <Button @click="scheme = 'dark'">Dark</Button>
</template>
```

> A site made of files, without a server? [A script of two lines](../../empezar/temas/index.md) remembers the theme just as well.

## A strict security policy

The library does not run text, does not turn it into HTML, and does not add `<style>` tags. With this header everything works:

```
Content-Security-Policy: default-src 'self'; require-trusted-types-for 'script'
```

| If you use… | Add |
| --- | --- |
| The script of the theme in the `<head>` | `script-src 'self' 'nonce-…'` |
| `size` or `style` in what the server draws | `style-src-attr 'unsafe-inline'` |
| The files of jsDelivr | `script-src 'self' https://cdn.jsdelivr.net` `style-src 'self' https://cdn.jsdelivr.net` |
| The type of Google Fonts | `style-src 'self' https://fonts.googleapis.com` `font-src https://fonts.gstatic.com` |
| The icons of `loadMaterialSymbols()` | `connect-src https://api.iconify.design` |

> Every component is tested with that header in Chromium, Firefox and WebKit.

## What people write

Notices, dialogs and options show each text as it is, without interpreting it. Write some HTML and see.

```js
import { showSnackbar } from '@moni-labs/ui';

showSnackbar(`${name} has joined`); // <b>Ana</b> has joined
```
