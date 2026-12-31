/** Trees and tables. */
import { box, focused, focusedName, focusOn, same, settled, type Check } from './check.ts';

export const DATA_CHECKS: Check[] = [
  {
    name: 'tree · keyboard, names and items that come later',
    body: `
      <button type="button" id="before">Before</button>
      <ul class="mn-tree" id="tree" aria-label="Trips">
        <li class="mn-tree-item" id="trips" aria-expanded="true">
          <div class="mn-tree-row"><span class="mn-tree-chevron" aria-hidden="true">›</span>Trips</div>
          <ul>
            <li class="mn-tree-item" id="lake" data-mn-value="7"><div class="mn-tree-row">Lake</div></li>
            <li class="mn-tree-item" id="coast" aria-disabled="true"><div class="mn-tree-row">Coast</div></li>
          </ul>
        </li>
        <li class="mn-tree-item" id="work" aria-expanded="false"><div class="mn-tree-row"><span class="mn-tree-chevron" aria-hidden="true">›</span>Work</div></li>
        <li class="mn-tree-item" id="home"><div class="mn-tree-row"><a href="#home-page">Home</a></div></li>
      </ul>
      <button type="button" id="after">After</button>`,
    async run(page) {
      await page.evaluate(() => {
        const log: string[] = ((window as any).log = []);
        const tree = document.getElementById('tree')!;
        tree.addEventListener('change', (e) => log.push(`change ${(e as CustomEvent).detail.value}`));
        tree.addEventListener('openchange', (e) => {
          const { item, open } = (e as unknown as CustomEvent).detail;
          log.push(`${open ? 'open' : 'close'} ${item.id}`);
          if (item.id === 'work' && !item.querySelector('ul')) {
            item.insertAdjacentHTML('beforeend', '<ul><li class="mn-tree-item" id="invoices"><div class="mn-tree-row">Invoices</div></li></ul>');
          }
        });
      });
      const log = () => page.evaluate(() => (window as any).log.splice(0) as string[]);
      const press = async (...keys: string[]) => {
        for (const key of keys) await page.keyboard.press(key);
        return focused(page);
      };

      await page.focus('#before');
      same(await press('Tab'), 'trips', 'the item takes the focus, not its row');
      same(await page.evaluate(() => document.activeElement!.getAttribute('role')), 'treeitem', 'role of what has the focus');
      same(await page.getByRole('treeitem', { name: 'Trips', exact: true, expanded: true }).count(), 1, 'a branch is not named after everything inside');
      same(
        await page.evaluate(() => getComputedStyle(document.querySelector('#trips > .mn-tree-row')!).outlineStyle),
        'solid',
        'the ring goes around the row',
      );
      same([await press('ArrowDown'), await press('ArrowDown'), await press('ArrowDown')], ['lake', 'coast', 'work'], 'down');
      same([await press('t'), await press('End'), await press('Home')], ['trips', 'home', 'trips'], 'letters, End and Home');
      same([await press('ArrowLeft'), await press('ArrowDown'), await log()], ['trips', 'work', ['close trips']], 'a closed branch hides its items');
      same([await press('ArrowRight'), await press('ArrowRight'), await log()], ['work', 'invoices', ['open work']], 'items that come when it opens');
      same(await page.getByRole('treeitem', { name: 'Invoices' }).getAttribute('tabindex'), '0', 'they work as the others');
      same([await press('ArrowLeft'), await press('ArrowLeft'), await log()], ['work', 'work', ['close work']], 'out of a branch, and it closes');
      same([await press('*'), await log()], ['work', ['open trips', 'open work']], 'an asterisk opens all of the same level');
      await press('Home', 'ArrowDown', 'Enter', 'ArrowDown', 'Enter');
      same([await log(), await page.locator('[aria-selected=true]').getAttribute('id')], [['change 7'], 'lake'], 'choosing one, and one that is off');
      await press('End', 'Enter');
      same(new URL(page.url()).hash, '#home-page', 'Enter follows a link');
      await log();
      same([await press('Tab'), await press('Shift+Tab')], ['after', 'home'], 'a single stop of the Tab key');
    },
  },
  {
    name: 'tree · pointer and right to left',
    body: `
      <div dir="rtl">
        <ul class="mn-tree" id="tree" aria-label="Trips">
          <li class="mn-tree-item" id="trips" aria-expanded="false">
            <div class="mn-tree-row" id="row"><span class="mn-tree-chevron" id="chevron" aria-hidden="true">›</span>Trips</div>
            <ul><li class="mn-tree-item" id="lake"><div class="mn-tree-row">Lake <button type="button" id="more">More</button></div></li></ul>
          </li>
        </ul>
      </div>`,
    async run(page) {
      await page.evaluate(() => {
        (window as any).log = [];
        for (const type of ['change', 'openchange']) document.getElementById('tree')!.addEventListener(type, () => (window as any).log.push(type));
      });
      const log = () => page.evaluate(() => (window as any).log.splice(0) as string[]);
      await page.click('#chevron');
      same([await log(), await page.locator('[aria-selected=true]').count()], [['openchange'], 0], 'the arrow of a branch only opens it');
      await page.click('#more');
      same(await log(), [], 'a button in a row is of the page');
      await page.click('#lake .mn-tree-row', { position: { x: 40, y: 10 } });
      same([await log(), await focused(page)], [['change'], 'lake'], 'the row chooses the item');
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      same([await focused(page), await log()], ['trips', ['openchange']], 'from right to left, out is to the right');
      await page.click('#row');
      same(await log(), ['openchange', 'change'], 'the row of a branch opens it and chooses it');
    },
  },
  {
    name: 'table · keyboard, columns and pages',
    body: `
      <div class="mn-data-table" id="table" data-mn-searchable data-mn-selectable data-mn-column-menu data-mn-page-sizes="2 5" style="inline-size: 640px">
        <div class="mn-table-container" role="region" tabindex="0" aria-label="Clients">
          <table class="mn-table">
            <thead><tr><th>Name</th><th>City</th><th class="mn-table-num">Spent</th></tr></thead>
            <tbody>
              <tr data-mn-value="ana"><td>Ana <button type="button" id="call-ana">Call</button></td><td>Lima</td><td class="mn-table-num">312</td></tr>
              <tr data-mn-value="eva"><td>Eva <button type="button" id="call-eva">Call</button></td><td>Cusco</td><td class="mn-table-num">86</td></tr>
              <tr data-mn-value="leo"><td>Leo</td><td>Lima</td><td class="mn-table-num">1240</td></tr>
            </tbody>
          </table>
        </div>
      </div>`,
    async run(page) {
      await page.evaluate(() => {
        const log: string[] = ((window as any).log = []);
        document.addEventListener('change', (e) => log.push(`${(e.target as HTMLElement).id} ${(e as CustomEvent).detail?.reason}`));
      });
      const log = () => page.evaluate(() => (window as any).log.splice(0) as string[]);
      const names = () => page.locator('tbody tr:visible td:nth-child(2)').allInnerTexts().then((texts) => texts.map((text) => text.trim().split(/\s/)[0]));
      const press = async (...keys: string[]) => {
        for (const key of keys) await page.keyboard.press(key);
        return focused(page);
      };

      await page.focus('#table input[type=search]');
      same(await press('Tab'), 'Columns', 'after the search bar, the list of columns');
      await press('Enter');
      await focusOn(page, 'Name', 'the list takes the focus');
      same([await press('ArrowDown'), await press('Enter'), await press('ArrowDown'), await press('Space')], ['City', 'City', 'Spent', 'Spent'], 'the list stays open');
      same([await log(), await page.locator('th:visible').count()], [['table columns', 'table columns'], 2], 'two columns away');
      await press('Home', 'Enter', 'Escape');
      same(await focusedName(page), 'Columns', 'the button gets the focus back');
      same([await log(), await names()], [[], ['Ana', 'Eva']], 'the last column stays');
      await press('Enter');
      await focusOn(page, 'Name', 'again');
      await press('ArrowDown', 'Enter', 'ArrowDown', 'Enter', 'Escape');
      await log();

      same([await press('Tab'), await press('Tab'), await press('Tab')], ['Clients', 'Select all rows', 'Name'], 'what scrolls, the box for all and the headers');
      await press('Enter', 'Enter');
      same([await focused(page), await names(), await log()], ['Name', ['Leo', 'Eva'], ['table sort', 'table sort']], 'the header sorts and keeps the focus');
      same(await page.getByRole('columnheader', { name: 'Name' }).getAttribute('aria-sort'), 'descending', 'and says how');

      await page.focus('#call-eva');
      await page.evaluate(() => {
        const button = [...document.querySelectorAll<HTMLElement>('.mn-table-sort')].find((el) => el.textContent === 'Spent')!;
        const active = document.activeElement;
        button.click();
        if (document.activeElement !== active) throw new Error('the row has moved, and what had the focus in it has lost it');
      });
      same([await names(), await focused(page)], [['Eva', 'Ana'], 'call-eva'], 'a row that moves keeps the focus');

      await page.getByRole('checkbox', { name: 'Select Eva' }).focus();
      await press('Space');
      same(
        await page.getByRole('checkbox', { name: 'Select all rows' }).evaluate((el: HTMLInputElement) => [el.checked, el.indeterminate]),
        [false, true],
        'some of them',
      );
      await log();
      await page.getByRole('button', { name: 'Next page' }).focus();
      same([await press('Enter'), await names()], ['Next page', ['Leo']], 'the other page');
      same([await press('Enter'), await log()], ['Next page', ['table page']], 'at the end, the button stays and does nothing');
      await page.selectOption('#table select', '5');
      same([await names(), await log()], [['Eva', 'Ana', 'Leo'], ['table page']], 'all of them');

      await page.focus('#table input[type=search]');
      await page.keyboard.type('lim an');
      same([await names(), await page.locator('#table [role=status]').innerText()], [['Ana'], '1 row'], 'every word, in any column');
      const [bar, columns, table] = [await box(page, '#table .mn-search-bar'), await box(page, '[aria-label="Columns"]'), await box(page, '.mn-table-container')];
      same([bar.left, columns.right, table.top - bar.bottom], [table.left, table.right, 12], 'the bar and the button line up with the table');
    },
  },
  {
    name: 'table · a server, and a narrow place',
    body: `<div class="mn-data-table" id="table" aria-label="Clients" style="inline-size: 300px; white-space: nowrap"></div><nav class="mn-paginator" id="pages" aria-label="Pages" data-mn-count="240" data-mn-numbers></nav>`,
    options: {
      script: `
import { enhanceAll, enhanceDataTable } from '@moni-labs/ui';
const all = Array.from({ length: 95 }, (_, i) => ({ id: i + 1, name: 'Client ' + (i + 1), city: 'A city with a long name', spent: i * 10 }));
window.asked = [];
window.table = enhanceDataTable(document.getElementById('table'), {
  columns: [{ key: 'name', label: 'Name' }, { key: 'city', label: 'City' }, { key: 'spent', label: 'Spent', numeric: true }],
  searchable: true, columnMenu: true, pageSize: 5, total: 0, loading: true,
  onChange: ({ reason, query, page, pageSize }) => {
    window.asked.push(reason + ' ' + page + ' ' + query);
    const found = all.filter((row) => row.name.includes(query));
    window.answer = () => table.setRows(found.slice((page - 1) * pageSize, page * pageSize), found.length);
  },
});
window.answer = () => table.setRows(all.slice(0, 5), all.length);
enhanceAll();`,
    },
    async run(page) {
      const answer = () => page.evaluate(() => (window as any).answer());
      const asked = () => page.evaluate(() => (window as any).asked.splice(0) as string[]);
      const rows = () => page.locator('tbody tr:visible td:first-child').allInnerTexts();
      const busy = () => page.getByRole('region', { name: 'Clients' }).getAttribute('aria-busy');
      const height = () => box(page, '#table .mn-table-container').then(({ top, bottom }) => bottom - top);
      same([await busy(), await page.locator('[data-mn-waiting-row]').count()], ['true', 5], 'the first rows are on their way');
      const before = await height();
      await answer();
      same([await rows(), await busy(), await height()], [['Client 1', 'Client 2', 'Client 3', 'Client 4', 'Client 5'], null, before], 'they take the room that was waiting for them');
      await page.getByRole('region', { name: 'Clients' }).evaluate((el) => el.scrollTo({ left: 200 }));
      await page.click('#table [aria-label="Next page"]');
      same([await asked(), await busy(), (await rows())[0]], [['page 2 '], 'true', 'Client 1'], 'the ones before stay');
      const [line, region] = await page.evaluate(() => {
        const region = document.querySelector('.mn-table-container')!;
        return [getComputedStyle(region, '::before').inlineSize, `${region.clientWidth}px`];
      });
      same(line, region, 'the line covers what is in view');
      await answer();
      await page.click('#table input');
      await page.keyboard.type('9', { delay: 10 });
      await page.keyboard.type('1', { delay: 10 });
      same(await asked(), [], 'not at each letter');
      await page.waitForFunction(() => (window as any).asked.length > 0);
      same(await asked(), ['search 1 91'], 'once, from the first page');
      await answer();
      same([await rows(), await focused(page), await page.locator('#table [aria-live]').innerText()], [['Client 91'], 'Filter rows', '1–1 of 1'], 'the answer');
      const [bar, columns] = [await box(page, '#table .mn-search-bar'), await box(page, '[aria-label="Columns"]')];
      same([bar.right < columns.left, columns.right], [true, (await box(page, '#table')).right], 'side by side, also when it is narrow');

      const numbers = page.locator('#pages .mn-paginator-pages');
      await numbers.getByRole('button', { name: 'Page 5', exact: true }).press('Enter');
      same([await focused(page), await numbers.innerText().then((text) => text.replace(/\s+/g, ' '))], ['Page 5', '1 … 4 5 6 … 24'], 'the one that was pressed keeps the focus');
      await page.setViewportSize({ width: 360, height: 700 });
      await settled(page);
      same([await numbers.isVisible(), await page.evaluate(() => document.documentElement.scrollWidth)], [false, 360], 'a phone only has the arrows');
    },
  },
];
