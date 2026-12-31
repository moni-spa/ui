# React, Vue and others

React and Vue have their own components. Everywhere else, HTML and one line.

## React and Vue

Each component starts when it appears, and cleans up when it leaves. The page of each one has its code in React and in Vue, and all its props.

```tsx
// npm install @moni-labs/ui @moni-labs/ui-react
import '@moni-labs/ui/styles';
import { useState } from 'react';
import { Button, Dialog, Slider } from '@moni-labs/ui-react';

export function Settings() {
  const [volume, setVolume] = useState(40);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Slider
        aria-label="Volume"
        value={volume}
        onChange={(event) => setVolume(Number(event.currentTarget.value))}
      />
      <Button onClick={() => setOpen(true)}>Delete the account</Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Delete the account?"
        actions={<Button onClick={() => setOpen(false)}>Delete</Button>}
      >
        It cannot be undone.
      </Dialog>
    </>
  );
}
```

```vue
<!-- npm install @moni-labs/ui @moni-labs/ui-vue -->
<script setup lang="ts">
import '@moni-labs/ui/styles';
import { ref } from 'vue';
import { Button, Dialog, Slider } from '@moni-labs/ui-vue';

const volume = ref(40);
const open = ref(false);
</script>

<template>
  <Slider v-model="volume" aria-label="Volume" />
  <Button @click="open = true">Delete the account</Button>
  <Dialog v-model="open" title="Delete the account?">
    It cannot be undone.
    <template #actions>
      <Button @click="open = false">Delete</Button>
    </template>
  </Dialog>
</template>
```

## What they have in common

- `id`, `class`, `style`, `aria-*`, `data-*` and `ref` reach the element of the page.
- Your functions receive the event: the value is in `event.currentTarget.value`, and the rest in `event.detail`, with their types.
- In React, with `value` your code is in charge, and with `defaultValue` the component is. In Vue, `v-model`.
- With a router, give its link in `as`: `<Button as={Link} href="/settings">` or `<Button :as="RouterLink" to="/settings">`.
- `showSnackbar()`, `confirmDialog()` and `configureMoni()` are imported from the same package.
- If you write the function apart, the type of the event is `ElementEvent<Element, Event>`: its `currentTarget` is already your element.

## Next

Use the components in any page: the ones that are only seen are drawn on the server and send no code. What has state or functions goes in a file with `'use client'`, as always.

```tsx
import '@moni-labs/ui/styles';
import type { ReactNode } from 'react';

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

```tsx
import Link from 'next/link';
import { AppBar, Button, Card, CardBody, Select } from '@moni-labs/ui-react';
import { Volume } from './volume';

const languages = [
  { value: 'es', label: 'Spanish' },
  { value: 'en', label: 'English' },
];

export default function Page() {
  return (
    <>
      <AppBar title="Settings" />
      <Card>
        <CardBody>
          <Select label="Language" name="language" options={languages} />
          <Volume />
        </CardBody>
      </Card>
      <Button as={Link} href="/account">My account</Button>
    </>
  );
}
```

```tsx
'use client';

import { useState } from 'react';
import { Slider } from '@moni-labs/ui-react';

export function Volume() {
  const [volume, setVolume] = useState(40);

  return (
    <Slider
      aria-label="Volume"
      value={volume}
      onChange={(event) => setVolume(Number(event.currentTarget.value))}
    />
  );
}
```

> The texts in your language are given once on the server and once in the browser: [here is how](../ssr-seguridad/index.md).

## Your own HTML

`useEnhancer()` starts any function of `@moni-labs/ui` on an element of yours, and removes it when it leaves. Here, a form that shows each error in its field.

```tsx
import { enhanceForm } from '@moni-labs/ui';
import { Button, TextField, useEnhancer } from '@moni-labs/ui-react';

export function SignUp() {
  const form = useEnhancer<HTMLFormElement>(enhanceForm);

  return (
    <form ref={form} action="/signup">
      <TextField label="Email" name="email" type="email" required />
      <Button type="submit">Create account</Button>
    </form>
  );
}
```

```vue
<script setup lang="ts">
import { enhanceForm } from '@moni-labs/ui';
import { Button, TextField, useEnhancer } from '@moni-labs/ui-vue';

const form = useEnhancer<HTMLFormElement>(enhanceForm);
</script>

<template>
  <form ref="form" action="/signup">
    <TextField label="Email" name="email" type="email" required />
    <Button type="submit">Create account</Button>
  </form>
</template>
```

## Svelte, Solid, Angular, Astro, HTMX…

Write the HTML of each component. With `@moni-labs/ui/autoload`, whatever appears works, also when it arrives later, and it is cleaned up when it goes away.

```svelte
<!-- main.js -->
<!-- import '@moni-labs/ui/styles'; -->
<!-- import '@moni-labs/ui/autoload'; -->

<script>
  let part = $state(0);
</script>

<div class="mn-tabs" onchange={(event) => (part = event.detail.index)}>
  <button class="mn-tab">Flights</button>
  <button class="mn-tab">Hotels</button>
</div>

{#if part === 0}<Flights />{:else}<Hotels />{/if}
```

```jsx
import '@moni-labs/ui/styles';
import '@moni-labs/ui/autoload';
import { createSignal, Show } from 'solid-js';

export function Trip() {
  const [part, setPart] = createSignal(0);

  return (
    <>
      <div class="mn-tabs" onChange={(event) => setPart(event.detail.index)}>
        <button class="mn-tab">Flights</button>
        <button class="mn-tab">Hotels</button>
      </div>
      <Show when={part() === 0} fallback={<Hotels />}>
        <Flights />
      </Show>
    </>
  );
}
```

```ts
// styles.css: @import '@moni-labs/ui/styles';
// main.ts: import '@moni-labs/ui/autoload';
import { Component, signal } from '@angular/core';
import type { TabsDetail } from '@moni-labs/ui';

@Component({
  selector: 'app-trip',
  template: `
    <div class="mn-tabs" (change)="choose($event)">
      <button class="mn-tab">Flights</button>
      <button class="mn-tab">Hotels</button>
    </div>
  `,
})
export class Trip {
  part = signal(0);

  choose(event: Event) {
    this.part.set((event as CustomEvent<TabsDetail>).detail.index);
  }
}
```

```
---
import '@moni-labs/ui/styles';
---

<div class="mn-tabs">
  <button class="mn-tab">Flights</button>
  <button class="mn-tab">Hotels</button>
</div>

<script>
  import '@moni-labs/ui/autoload';
</script>
```

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@moni-labs/ui@1/dist/styles/moni-ui.min.css">
<script type="module" src="https://cdn.jsdelivr.net/npm/@moni-labs/ui-elements@1/dist/cdn/autoload.js"></script>

<button class="mn-button" hx-get="/rooms" hx-target="#rooms">
  See the rooms
</button>
<div id="rooms"></div>
```

> If you would rather do it yourself, `enhanceAll(root)` when a view is mounted and, when it is removed, the function that it returns.

## The tags in a template

Those of [`@moni-labs/ui-elements`](../web-components/index.md) work in all of them. Two of them have to be told that they are not a mistake.

- `Vue`: In `vite.config.ts`: `vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('mn-') } } })`. The components of `@moni-labs/ui-vue` do not need it.
- `Angular`: In the component: `schemas: [CUSTOM_ELEMENTS_SCHEMA]`. With a reference you get its type: `<mn-slider #light (change)="set(light.value)">`.
- `Svelte`, `Astro`: Nothing: just write the tag.

> When the options of an `<mn-select>` or an `<mn-combobox>` change, pass them in its `options` property instead of writing them with a loop. In Angular, `[options]="cities"`.

## If something does not work

**In Next, a button does nothing**

A function such as `onClick` only reaches the browser from a file with `'use client'`. Move that piece to a file of its own.

**The value goes back**

With `value` or `checked`, your code is in charge: keep the new one in `onChange`. If you only want something to start with, use `defaultValue` or `defaultChecked`.

**I want the texts in another language**

They start in English. With `configureMoni({ labels: LABELS_ES })` they change to Spanish, and each one can be changed: [Themes and texts](../../empezar/temas/index.md).

**Something moves when the page loads**

If you import the CSS by components, add `elements.min.css`: it keeps the place of what is drawn in the browser, such as a slider.

**What appears later does not work**

`enhanceAll()` only looks at what is there at that time. Use `@moni-labs/ui/autoload`, which keeps watching.
