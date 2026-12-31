/**
 * What `moni-ui add` writes: small components to start from, in React, Vue or HTML. Their names have the prefix `mn`, and
 * `moni-ui add` changes it for the one of the project. `bun run check:samples` checks every one of them.
 */

export type TargetFramework = 'next' | 'react' | 'vue' | 'html';

export interface ComponentRecipe {
  id: string;
  description: string;
  react: string;
  vue: string;
  html: string;
}

export const RECIPES: readonly ComponentRecipe[] = [
  {
    id: 'button',
    description: 'The buttons at the end of a form or a card, and an icon button',
    react: `import { Button, Icon, IconButton } from '@moni-labs/ui-react';

export function Actions() {
  return (
    <div className="mn-row mn-gap-2">
      <Button>Save</Button>
      <Button variant="tonal">Preview</Button>
      <Button variant="text">Cancel</Button>
      <IconButton label="More">
        <Icon name="more-vert" />
      </IconButton>
    </div>
  );
}
`,
    vue: `<script setup lang="ts">
import { Button, Icon, IconButton } from '@moni-labs/ui-vue';
</script>

<template>
  <div class="mn-row mn-gap-2">
    <Button>Save</Button>
    <Button variant="tonal">Preview</Button>
    <Button variant="text">Cancel</Button>
    <IconButton label="More">
      <Icon name="more-vert" />
    </IconButton>
  </div>
</template>
`,
    html: `<div class="mn-row mn-gap-2">
  <button type="button" class="mn-button">Save</button>
  <button type="button" class="mn-button" data-mn-variant="tonal">Preview</button>
  <button type="button" class="mn-button" data-mn-variant="text">Cancel</button>
  <button type="button" class="mn-button mn-icon-button" aria-label="More">
    <mn-icon name="more-vert"></mn-icon>
  </button>
</div>
`,
  },
  {
    id: 'dialog',
    description: 'A dialog that asks before doing something',
    react: `'use client';

import { useState } from 'react';
import { Button, Dialog } from '@moni-labs/ui-react';

export function DeleteProject({ onDelete }: { onDelete?: () => void }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <>
      <Button variant="error" onClick={() => setOpen(true)}>Delete project</Button>
      <Dialog
        open={open}
        onClose={close}
        title="Delete the project?"
        actions={
          <>
            <Button variant="text" onClick={close}>Cancel</Button>
            <Button
              variant="error"
              onClick={() => {
                close();
                onDelete?.();
              }}
            >
              Delete
            </Button>
          </>
        }
      >
        Its files will be deleted too. This cannot be undone.
      </Dialog>
    </>
  );
}
`,
    vue: `<script setup lang="ts">
import { ref } from 'vue';
import { Button, Dialog } from '@moni-labs/ui-vue';

const emit = defineEmits<{ delete: [] }>();
const open = ref(false);

function confirm() {
  open.value = false;
  emit('delete');
}
</script>

<template>
  <Button variant="error" @click="open = true">Delete project</Button>
  <Dialog v-model="open" title="Delete the project?">
    Its files will be deleted too. This cannot be undone.
    <template #actions>
      <Button variant="text" @click="open = false">Cancel</Button>
      <Button variant="error" @click="confirm">Delete</Button>
    </template>
  </Dialog>
</template>
`,
    html: `<button type="button" class="mn-button" data-mn-variant="error" commandfor="delete-project" command="show-modal">
  Delete project
</button>

<dialog class="mn-dialog" id="delete-project" closedby="any" aria-labelledby="delete-project-title">
  <h2 class="mn-dialog-title" id="delete-project-title">Delete the project?</h2>
  <div class="mn-dialog-body">Its files will be deleted too. This cannot be undone.</div>
  <form method="dialog" class="mn-dialog-actions">
    <button class="mn-button" data-mn-variant="text" value="cancel">Cancel</button>
    <button class="mn-button" data-mn-variant="error" value="delete">Delete</button>
  </form>
</dialog>

<script type="module">
  const dialog = document.querySelector('#delete-project');

  dialog.addEventListener('close', () => {
    if (dialog.returnValue !== 'delete') return;
    // Delete it here
  });
</script>
`,
  },
  {
    id: 'form-fields',
    description: 'A form that shows what is wrong in each field',
    react: `'use client';

import type { FormEvent } from 'react';
import { enhanceForm } from '@moni-labs/ui';
import { Button, Select, Switch, TextField, useEnhancer } from '@moni-labs/ui-react';

const countries = [
  { value: 'cl', label: 'Chile' },
  { value: 'es', label: 'Spain' },
  { value: 'us', label: 'United States' },
];

export function ProfileForm({ onSave }: { onSave?: (data: FormData) => void }) {
  const form = useEnhancer<HTMLFormElement>(enhanceForm);

  // It only gets here when everything is right
  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSave?.(new FormData(event.currentTarget));
  };

  return (
    <form ref={form} onSubmit={save} className="mn-stack mn-gap-4">
      <TextField label="Name" name="name" autoComplete="name" required />
      <TextField label="Email" name="email" type="email" autoComplete="email" required />
      <Select label="Country" name="country" options={countries} required />
      <TextField label="About you" name="about" maxLength={120} multiline counter />
      <Switch name="news" defaultChecked>Tell me what is new</Switch>
      <Button type="submit">Save</Button>
    </form>
  );
}
`,
    vue: `<script setup lang="ts">
import { reactive } from 'vue';
import { enhanceForm } from '@moni-labs/ui';
import { Button, Select, Switch, TextField, useEnhancer } from '@moni-labs/ui-vue';

const emit = defineEmits<{ save: [profile: typeof profile] }>();
const form = useEnhancer<HTMLFormElement>(enhanceForm);
const profile = reactive({ name: '', email: '', country: '', about: '', news: true });

const countries = [
  { value: 'cl', label: 'Chile' },
  { value: 'es', label: 'Spain' },
  { value: 'us', label: 'United States' },
];
</script>

<template>
  <!-- It only gets to submit when everything is right -->
  <form ref="form" class="mn-stack mn-gap-4" @submit.prevent="emit('save', profile)">
    <TextField v-model="profile.name" label="Name" name="name" autocomplete="name" required />
    <TextField v-model="profile.email" label="Email" name="email" type="email" autocomplete="email" required />
    <Select v-model="profile.country" label="Country" name="country" :options="countries" required />
    <TextField v-model="profile.about" label="About you" name="about" maxlength="120" multiline counter />
    <Switch v-model="profile.news" name="news">Tell me what is new</Switch>
    <Button type="submit">Save</Button>
  </form>
</template>
`,
    html: `<form class="mn-stack mn-gap-4" data-mn-validate>
  <div class="mn-field">
    <div class="mn-field-box">
      <input class="mn-field-input" id="name" name="name" autocomplete="name" placeholder=" " required>
      <label class="mn-field-label" for="name">Name</label>
    </div>
  </div>
  <div class="mn-field">
    <div class="mn-field-box">
      <input class="mn-field-input" id="email" name="email" type="email" autocomplete="email" placeholder=" " required>
      <label class="mn-field-label" for="email">Email</label>
    </div>
  </div>
  <mn-select label="Country" name="country" required>
    <div role="option" data-mn-value="cl">Chile</div>
    <div role="option" data-mn-value="es">Spain</div>
    <div role="option" data-mn-value="us">United States</div>
  </mn-select>
  <div class="mn-field">
    <div class="mn-field-box">
      <textarea class="mn-field-input" id="about" name="about" maxlength="120" placeholder=" "></textarea>
      <label class="mn-field-label" for="about">About you</label>
    </div>
    <div class="mn-field-supporting"><span data-mn-counter>0 / 120</span></div>
  </div>
  <label class="mn-switch"><input type="checkbox" name="news" checked> Tell me what is new</label>
  <button type="submit" class="mn-button">Save</button>
</form>
`,
  },
  {
    id: 'data-table',
    description: 'A table that sorts, searches, goes page by page and selects',
    react: `'use client';

import { DataTable, type DataTableColumn } from '@moni-labs/ui-react';

interface Order {
  id: string;
  customer: string;
  date: string;
  total: number;
  paid: boolean;
}

const orders: Order[] = [
  { id: '1042', customer: 'Nora Silva', date: '2026-03-15', total: 48.5, paid: true },
  { id: '1043', customer: 'Leo Marín', date: '2026-03-16', total: 120, paid: false },
  { id: '1044', customer: 'Ada Ruiz', date: '2026-03-16', total: 32.9, paid: true },
];

const columns: DataTableColumn<Order>[] = [
  { key: 'customer', label: 'Customer' },
  { key: 'date', label: 'Date' },
  { key: 'paid', label: 'Paid', render: (order) => (order.paid ? 'Yes' : 'Not yet') },
  { key: 'total', label: 'Total', numeric: true },
];

export function Orders() {
  return <DataTable label="Orders" columns={columns} rows={orders} searchable selectable columnMenu />;
}
`,
    vue: `<script setup lang="ts">
import { DataTable } from '@moni-labs/ui-vue';

const orders = [
  { id: '1042', customer: 'Nora Silva', date: '2026-03-15', total: 48.5, paid: true },
  { id: '1043', customer: 'Leo Marín', date: '2026-03-16', total: 120, paid: false },
  { id: '1044', customer: 'Ada Ruiz', date: '2026-03-16', total: 32.9, paid: true },
];

const columns = [
  { key: 'customer', label: 'Customer' },
  { key: 'date', label: 'Date' },
  { key: 'paid', label: 'Paid' },
  { key: 'total', label: 'Total', numeric: true },
];
</script>

<template>
  <DataTable label="Orders" :columns="columns" :rows="orders" searchable selectable column-menu>
    <template #cell-paid="{ row }">{{ row.paid ? 'Yes' : 'Not yet' }}</template>
  </DataTable>
</template>
`,
    html: `<mn-data-table searchable selectable column-menu>
  <div class="mn-table-container" role="region" tabindex="0" aria-label="Orders">
    <table class="mn-table">
      <thead>
        <tr><th>Customer</th><th>Date</th><th class="mn-table-num">Total</th></tr>
      </thead>
      <tbody>
        <tr><td>Nora Silva</td><td>2026-03-15</td><td class="mn-table-num">48.50</td></tr>
        <tr><td>Leo Marín</td><td>2026-03-16</td><td class="mn-table-num">120.00</td></tr>
        <tr><td>Ada Ruiz</td><td>2026-03-16</td><td class="mn-table-num">32.90</td></tr>
      </tbody>
    </table>
  </div>
</mn-data-table>
`,
  },
  {
    id: 'command-palette',
    description: 'A box that finds the commands of the app, with Ctrl + K',
    react: `'use client';

import { useState } from 'react';
import { Button, CommandPalette } from '@moni-labs/ui-react';

const commands = [
  { id: 'new', label: 'New project', group: 'Projects', shortcut: 'N' },
  { id: 'invite', label: 'Invite someone', group: 'Team' },
  { id: 'theme', label: 'Change the theme', group: 'Settings', keywords: ['dark', 'light'] },
];

export function Commands({ onRun }: { onRun?: (id: string) => void }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="tonal" onClick={() => setOpen(true)}>Search commands</Button>
      <CommandPalette
        open={open}
        onOpenChange={(event) => setOpen(event.detail.open)}
        items={commands}
        placeholder="What do you want to do?"
        onSelect={(event) => onRun?.(event.detail.id)}
      />
    </>
  );
}
`,
    vue: `<script setup lang="ts">
import { ref } from 'vue';
import { Button, CommandPalette } from '@moni-labs/ui-vue';

const emit = defineEmits<{ run: [id: string] }>();
const open = ref(false);
const commands = [
  { id: 'new', label: 'New project', group: 'Projects', shortcut: 'N' },
  { id: 'invite', label: 'Invite someone', group: 'Team' },
  { id: 'theme', label: 'Change the theme', group: 'Settings', keywords: ['dark', 'light'] },
];
</script>

<template>
  <Button variant="tonal" @click="open = true">Search commands</Button>
  <CommandPalette
    v-model="open"
    :items="commands"
    placeholder="What do you want to do?"
    @select="emit('run', $event.detail.id)"
  />
</template>
`,
    html: `<mn-command-palette placeholder="What do you want to do?">
  <div role="option" data-mn-value="new" data-mn-group="Projects">New project</div>
  <div role="option" data-mn-value="invite" data-mn-group="Team">Invite someone</div>
  <div role="option" data-mn-value="theme" data-mn-group="Settings">Change the theme</div>
</mn-command-palette>

<script type="module">
  document.querySelector('mn-command-palette').addEventListener('select', (event) => {
    // Do here what \`event.detail.id\` asks for
  });
</script>
`,
  },
  {
    id: 'otp-input',
    description: 'The boxes for a code of one use, which can be pasted whole',
    react: `'use client';

import { OtpInput } from '@moni-labs/ui-react';

export function VerifyCode({ onVerify }: { onVerify?: (code: string) => void }) {
  return <OtpInput label="Verification code" name="code" length={6} onComplete={(event) => onVerify?.(event.detail.value)} />;
}
`,
    vue: `<script setup lang="ts">
import { OtpInput } from '@moni-labs/ui-vue';

const emit = defineEmits<{ verify: [code: string] }>();
</script>

<template>
  <OtpInput label="Verification code" name="code" :length="6" @complete="emit('verify', $event.detail.value)" />
</template>
`,
    html: `<mn-otp-input name="code" length="6" label="Verification code"></mn-otp-input>

<script type="module">
  document.querySelector('mn-otp-input').addEventListener('complete', (event) => {
    // Check here the code, which is \`event.detail.value\`
  });
</script>
`,
  },
  {
    id: 'select',
    description: 'A field with a list to choose one option',
    react: `'use client';

import { useState } from 'react';
import { Select } from '@moni-labs/ui-react';

const roles = [
  { value: 'viewer', label: 'Can view' },
  { value: 'editor', label: 'Can edit' },
  { value: 'owner', label: 'Can do anything' },
];

export function RoleSelect() {
  const [role, setRole] = useState('viewer');

  return <Select label="Role" name="role" options={roles} value={role} onChange={(event) => setRole(event.detail.value)} />;
}
`,
    vue: `<script setup lang="ts">
import { ref } from 'vue';
import { Select } from '@moni-labs/ui-vue';

const role = ref('viewer');
const roles = [
  { value: 'viewer', label: 'Can view' },
  { value: 'editor', label: 'Can edit' },
  { value: 'owner', label: 'Can do anything' },
];
</script>

<template>
  <Select v-model="role" label="Role" name="role" :options="roles" />
</template>
`,
    html: `<mn-select label="Role" name="role" value="viewer">
  <div role="option" data-mn-value="viewer">Can view</div>
  <div role="option" data-mn-value="editor">Can edit</div>
  <div role="option" data-mn-value="owner">Can do anything</div>
</mn-select>
`,
  },
  {
    id: 'tabs',
    description: 'Tabs, each one with its panel',
    react: `import { Tab, TabList, TabPanel, Tabs } from '@moni-labs/ui-react';

export function ProjectTabs() {
  return (
    <Tabs defaultValue="files">
      <TabList label="Project">
        <Tab value="files">Files</Tab>
        <Tab value="people">People</Tab>
      </TabList>
      <TabPanel value="files">The files of the project</TabPanel>
      <TabPanel value="people">Who can open it</TabPanel>
    </Tabs>
  );
}
`,
    vue: `<script setup lang="ts">
import { ref } from 'vue';
import { Tab, TabList, TabPanel, Tabs } from '@moni-labs/ui-vue';

const tab = ref('files');
</script>

<template>
  <Tabs v-model="tab">
    <TabList label="Project">
      <Tab value="files">Files</Tab>
      <Tab value="people">People</Tab>
    </TabList>
    <TabPanel value="files">The files of the project</TabPanel>
    <TabPanel value="people">Who can open it</TabPanel>
  </Tabs>
</template>
`,
    html: `<mn-tabs aria-label="Project">
  <button type="button" class="mn-tab" aria-selected="true" aria-controls="files">Files</button>
  <button type="button" class="mn-tab" aria-selected="false" aria-controls="people">People</button>
</mn-tabs>
<div id="files" role="tabpanel">The files of the project</div>
<div id="people" role="tabpanel" hidden>Who can open it</div>
`,
  },
  {
    id: 'theme-toggle',
    description: 'A switch between light, dark and what the system says',
    react: `'use client';

import { useEffect, useState } from 'react';
import { Button, ButtonGroup } from '@moni-labs/ui-react';

/** To start with the last choice, save it in a cookie and have the server write the attribute. */
export function ThemeToggle() {
  const [scheme, setScheme] = useState('auto');

  useEffect(() => {
    const root = document.documentElement;
    if (scheme === 'auto') root.removeAttribute('data-mn-scheme');
    else root.setAttribute('data-mn-scheme', scheme);
  }, [scheme]);

  return (
    <ButtonGroup
      aria-label="Theme"
      variant="connected"
      selectionRequired
      value={scheme}
      onChange={(event) => setScheme(event.detail.values[0]!)}
    >
      <Button value="light">Light</Button>
      <Button value="auto">System</Button>
      <Button value="dark">Dark</Button>
    </ButtonGroup>
  );
}
`,
    vue: `<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { Button, ButtonGroup } from '@moni-labs/ui-vue';

// To start with the last choice, save it in a cookie and have the server write the attribute
const scheme = ref('auto');

watchEffect(() => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (scheme.value === 'auto') root.removeAttribute('data-mn-scheme');
  else root.setAttribute('data-mn-scheme', scheme.value);
});
</script>

<template>
  <ButtonGroup v-model="scheme" aria-label="Theme" variant="connected" selection-required>
    <Button value="light">Light</Button>
    <Button value="auto">System</Button>
    <Button value="dark">Dark</Button>
  </ButtonGroup>
</template>
`,
    html: `<mn-button-group id="theme" aria-label="Theme" variant="connected" selection-required>
  <button type="button" class="mn-button" value="light">Light</button>
  <button type="button" class="mn-button" value="auto" aria-pressed="true">System</button>
  <button type="button" class="mn-button" value="dark">Dark</button>
</mn-button-group>

<script type="module">
  const root = document.documentElement;

  document.querySelector('#theme').addEventListener('change', (event) => {
    const [scheme] = event.detail.values;
    if (scheme === 'auto') root.removeAttribute('data-mn-scheme');
    else root.setAttribute('data-mn-scheme', scheme);
  });
</script>
`,
  },
];

export const RECIPE_MAP = new Map(RECIPES.map((recipe) => [recipe.id, recipe]));
