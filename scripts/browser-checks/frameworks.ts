/** The components of React and Vue, in pages made with them. */
import type { Page } from 'playwright';
import { focused, focusedName, focusOn, isOpen, same, type Check } from './check.ts';

/** The same page and the same check for both. */
const inBoth = (name: string, react: string, vue: string, run: (page: Page) => Promise<void>): Check[] => [
  {
    name: `react · ${name}`,
    body: '',
    app: `
      import { useRef, useState } from 'react';
      import { flushSync } from 'react-dom';
      import { createRoot } from 'react-dom/client';
      import * as moni from '@moni-labs/ui-react';
      ${react}
      flushSync(() => createRoot(document.getElementById('app')!).render(<App />));`,
    run,
  },
  {
    name: `vue · ${name}`,
    body: '',
    app: `
      import { createApp, defineComponent, h, ref } from 'vue';
      import * as moni from '@moni-labs/ui-vue';
      ${vue}
      createApp(App).mount('#app');`,
    run,
  },
];

const said = (page: Page, name: string) =>
  page.evaluate((name) => document.querySelector(`[name="${name}"]`)!.closest('.mn-field')!.querySelector<HTMLElement>('[data-mn-error-msg]')!.innerText, name);
const native = (page: Page, name: string) => page.evaluate((name) => (document.querySelector(`[name="${name}"]`) as HTMLInputElement).validationMessage, name);

export const FRAMEWORK_CHECKS: Check[] = [
  ...inBoth(
    'a form says what is wrong once it is sent',
    `const { Button, Checkbox, TextField } = moni;
     function App() {
       const form = useRef(null);
       const [sent, setSent] = useState('');
       return (
         <form
           ref={form}
           onInput={() => form.current.checkValidity()}
           onSubmit={(e) => { e.preventDefault(); setSent(new URLSearchParams(new FormData(e.currentTarget)).toString()); }}
         >
           <TextField label="Name" name="name" required />
           <TextField label="Mail" name="mail" type="email" required />
           <Checkbox name="terms" required>Terms</Checkbox>
           <Button type="submit" id="send">Send</Button>
           <output>{sent}</output>
         </form>
       );
     }`,
    `const { Button, Checkbox, TextField } = moni;
     const App = defineComponent(() => {
       const form = ref();
       const sent = ref('');
       return () =>
         h('form', {
           ref: form,
           onInput: () => form.value.checkValidity(),
           onSubmit: (e) => { e.preventDefault(); sent.value = new URLSearchParams(new FormData(e.currentTarget)).toString(); },
         }, [
           h(TextField, { label: 'Name', name: 'name', required: true }),
           h(TextField, { label: 'Mail', name: 'mail', type: 'email', required: true }),
           h(Checkbox, { name: 'terms', required: true }, () => 'Terms'),
           h(Button, { type: 'submit', id: 'send' }, () => 'Send'),
           h('output', sent.value),
         ]);
     });`,
    async (page) => {
      const wrong = () => page.locator('.mn-field[data-mn-error]').count();
      await page.locator('[name=name]').pressSequentially('Ada');
      same(await wrong(), 0, 'the page has only asked');
      await page.click('#send');
      same([await page.evaluate(() => (document.activeElement as HTMLInputElement).name), await said(page, 'mail')], ['mail', await native(page, 'mail')], 'the first thing that is wrong');
      same([await wrong(), await page.locator('output').innerText()], [1, ''], 'only that field, and nothing is sent');
      const empty = await said(page, 'mail');
      await page.locator('[name=mail]').pressSequentially('ana');
      same([await said(page, 'mail'), empty === (await native(page, 'mail'))], [await native(page, 'mail'), false], 'another reason');
      await page.locator('[name=mail]').pressSequentially('@example.com');
      await page.click('[name=terms]');
      same([await wrong(), await said(page, 'mail')], [0, ''], 'all right');
      await page.press('#send', 'Enter');
      same(await page.locator('output').innerText(), 'name=Ada&mail=ana%40example.com&terms=on', 'it is sent');
    },
  ),
  ...inBoth(
    'a menu with another inside',
    `const { Button, Menu, MenuItem } = moni;
     function App() {
       const [chosen, setChosen] = useState('');
       return (
         <>
           <Menu trigger={<Button id="view">View</Button>}>
             <MenuItem onClick={() => setChosen('Print')}>Print</MenuItem>
             <MenuItem disabled onClick={() => setChosen('Share')}>Share</MenuItem>
             <Menu trigger={<MenuItem id="zoom">Zoom</MenuItem>}>
               <MenuItem onClick={() => setChosen('In')}>In</MenuItem>
               <MenuItem onClick={() => setChosen('Out')}>Out</MenuItem>
             </Menu>
           </Menu>
           <output>{chosen}</output>
         </>
       );
     }`,
    `const { Button, Menu, MenuItem } = moni;
     const App = defineComponent(() => {
       const chosen = ref('');
       const item = (text, props = {}) => h(MenuItem, { onClick: () => (chosen.value = text), ...props }, () => text);
       return () => [
         h(Menu, {}, {
           trigger: () => h(Button, { id: 'view' }, () => 'View'),
           default: () => [
             item('Print'),
             item('Share', { disabled: true }),
             h(Menu, {}, { trigger: () => h(MenuItem, { id: 'zoom' }, () => 'Zoom'), default: () => [item('In'), item('Out')] }),
           ],
         }),
         h('output', chosen.value),
       ];
     });`,
    async (page) => {
      const chosen = () => page.locator('output').innerText();
      const [menu, zoom] = await page.evaluate(() => ['view', 'zoom'].map((id) => document.getElementById(id)!.getAttribute('popovertarget')!)) as [string, string];
      await page.focus('#view');
      await page.keyboard.press('Enter');
      await focusOn(page, 'Print', 'the first option');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      same([await focused(page), await chosen(), await isOpen(page, menu)], ['Share', '', true], 'one that is off');
      await page.keyboard.press('z');
      await page.keyboard.press('ArrowRight');
      await focusOn(page, 'In', 'the menu inside');
      await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Enter');
      same([await chosen(), await isOpen(page, menu), await isOpen(page, zoom)], ['Out', false, false], 'choosing closes both');
      await focusOn(page, 'view', 'the focus goes back');
      await page.click('#view');
      await page.getByRole('menuitem', { name: 'Print' }).click();
      same([await chosen(), await isOpen(page, menu)], ['Print', false], 'with the pointer');
    },
  ),
  ...inBoth(
    'a table that the page keeps, with controls in its cells',
    `const { Button, DataTable, TextField } = moni;
     const PEOPLE = [{ id: 1, name: 'Ana', age: 31 }, { id: 2, name: 'Eva', age: 9 }, { id: 3, name: 'Leo', age: 120 }];
     function App() {
       const [state, setState] = useState({ sortKey: 'age', pageSize: 2 });
       const columns = [{ key: 'name', label: 'Name', render: (row) => <input aria-label={row.name} defaultValue={row.name} /> }, { key: 'age', label: 'Age', numeric: true }];
       return (
         <>
           <DataTable label="People" columns={columns} rows={PEOPLE} searchable selectable columnMenu state={state} onChange={(e) => setState(e.detail)} />
           <output>{JSON.stringify(state)}</output>
         </>
       );
     }`,
    `const { DataTable } = moni;
     const PEOPLE = [{ id: 1, name: 'Ana', age: 31 }, { id: 2, name: 'Eva', age: 9 }, { id: 3, name: 'Leo', age: 120 }];
     const COLUMNS = [{ key: 'name', label: 'Name' }, { key: 'age', label: 'Age', numeric: true }];
     const App = defineComponent(() => {
       const state = ref({ sortKey: 'age', pageSize: 2 });
       return () => [
         h(DataTable, { label: 'People', columns: COLUMNS, rows: PEOPLE, searchable: true, selectable: true, columnMenu: true, state: state.value, 'onUpdate:state': (next) => (state.value = next) },
           { 'cell-name': ({ row }) => h('input', { 'aria-label': row.name }) }),
         h('output', JSON.stringify(state.value)),
       ];
     });`,
    async (page) => {
      const names = () => page.locator('tbody td:nth-child(2) input').evaluateAll((all) => all.map((el) => el.getAttribute('aria-label')));
      const state = async () => JSON.parse(await page.locator('output').innerText());
      same(await names(), ['Eva', 'Ana'], 'as the page says');
      await page.getByLabel('Ana', { exact: true }).fill('Anita');
      await page.getByRole('button', { name: 'Age', exact: true }).focus();
      await page.keyboard.press('Enter');
      same([await names(), await focused(page)], [['Leo', 'Ana'], 'Age'], 'the other way');
      same(await page.getByLabel('Ana', { exact: true }).inputValue(), 'Anita', 'a row that moves is the same one');
      await page.click('#app input[type=search]');
      await page.keyboard.type('an a', { delay: 5 });
      same([await page.locator('#app input[type=search]').inputValue(), await names(), (await state()).query], ['an a', ['Ana'], 'an a'], 'with the space between two words');
      await page.getByRole('checkbox', { name: 'Select Ana' }).click();
      same([(await state()).selected, await page.locator('tr[aria-selected=true]').count()], [['1'], 1], 'chosen');
      await page.press('[aria-label="Columns"]', 'Enter');
      await page.getByRole('menuitemcheckbox', { name: 'Age' }).click();
      same([(await state()).hiddenColumns, await page.locator('th').count()], [['age'], 2], 'a column away, and its cells');
      same(await page.locator('[role=menu]').evaluate((el) => el.matches(':popover-open')), true, 'the list of columns stays open');
      await page.keyboard.press('Escape');
      same(await focusedName(page), 'Columns', 'and gives the focus back');
      await page.fill('#app input[type=search]', '');
      await page.click('[aria-label="Next page"]');
      same([await names(), (await state()).page], [['Eva'], 2], 'the next page');
    },
  ),
];
