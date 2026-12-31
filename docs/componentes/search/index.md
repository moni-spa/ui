# Search

Finds something by a word: a bar, the recent searches and results while typing.

Search finds something by a word. It starts in a bar and opens into a view with recent searches and results.

- The text of the bar says where it searches.
- Before typing, it shows the last searches.
- Results change with every letter, with or without accents.
- On phones, the view takes the whole screen.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/search.min.css`.

## Use

The bar is CSS. The view is a text box with its rows under it: `enhanceAll()` filters them, marks what matches, says how many are left and lets the arrows go through them.

**In the page**

```html
<div class="mn-search-view">
  <div class="mn-search-view-header">
    <input type="search" placeholder="Search mail" aria-label="Search mail" />
  </div>
  <div class="mn-search-view-results">
    <button type="button" class="mn-list-item" data-mn-value="lisbon">Tickets to Lisbon</button>
    <button type="button" class="mn-list-item" data-mn-value="bike" data-mn-keywords="garage receipt">Bike repair invoice</button>
  </div>
</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**Over the page**

```html
<button type="button" class="mn-search-bar" data-mn-morph-for="mail-search">
  <span>Search mail</span>
</button>

<dialog id="mail-search" class="mn-search-view">
  <div class="mn-search-view-header">
    <button type="button" class="mn-button mn-icon-button" commandfor="mail-search" command="close" aria-label="Back">←</button>
    <input type="search" placeholder="Search mail" aria-label="Search mail" />
    <button type="button" class="mn-button mn-icon-button" data-mn-clear aria-label="Clear search">×</button>
  </div>
  <div class="mn-search-view-results">…</div>
</dialog>
```

**JavaScript**

```ts
import { enhanceSearchView } from '@moni-labs/ui';

const search = enhanceSearchView(view, {
  onSelect: ({ value, label }) => openMail(value),
});

search.setValue('Lisbon');
search.getValue(); // 'Lisbon'
```

## Examples

### Content

An icon goes first; a photo or up to two actions fit at the end.

```html
<label class="mn-search-bar">
  <svg aria-hidden="true">…</svg>
  <input type="search" placeholder="Search mail" aria-label="Search mail" />
  <button type="button" class="mn-button mn-icon-button" data-mn-size="s" data-mn-clear aria-label="Clear search">×</button>
  <span class="mn-search-bar-avatar" aria-hidden="true"><img src="avatar.webp" alt="" /></span>
</label>
```

### Results

Type “lisbon”: the messages that mention it stay, with the word marked.

```html
<div class="mn-search-view">
  <div class="mn-search-view-header">
    <svg aria-hidden="true">…</svg>
    <input type="search" placeholder="Search mail" aria-label="Search mail" />
    <button type="button" class="mn-button mn-icon-button" data-mn-clear aria-label="Clear search">×</button>
  </div>
  <div class="mn-search-view-results">
    <a class="mn-list-item" href="/mail/1">
      <span class="mn-list-item-body">
        <span class="mn-list-item-headline">Marta Gómez</span>
        <span class="mn-list-item-supporting">Tickets to Lisbon</span>
      </span>
    </a>
    <!-- The other rows -->
    <div data-mn-empty>No messages</div>
  </div>
</div>
```

### Search view

Empty, it shows the last searches; while typing, results take their place.

```html
<div class="mn-search-view" data-mn-variant="divided">
  <div class="mn-search-view-header">…</div>
  <div class="mn-search-view-results">
    <!-- While nothing is written. Pressing a row searches for it -->
    <div data-mn-recent>
      <button type="button" class="mn-list-item">Lisbon</button>
      <button type="button" class="mn-list-item">Invoice</button>
    </div>
    <a class="mn-list-item" href="/mail/1">…</a>
  </div>
</div>
```

### Filters

A few chips under the bar narrow the search with no more typing.

```ts
import { enhanceChipSet, enhanceSearchView } from '@moni-labs/ui';

// With none, the page puts the results
const search = enhanceSearchView(view, { filterMode: 'none', onInput: draw });
const filters = enhanceChipSet(chips, { multiple: true, onChange: draw });

function draw() {
  const found = findMails(search.getValue(), filters.getValue());
  results.replaceChildren(...found.map(mailRow));
}
```

### Full screen

Tap the bar: the search grows from it and, on phones, takes the whole screen.

```html
<button type="button" class="mn-search-bar" data-mn-morph-for="mail-search">
  <svg aria-hidden="true">…</svg>
  <span>Search mail</span>
</button>

<dialog id="mail-search" class="mn-search-view">
  <div class="mn-search-view-header">
    <button type="button" class="mn-button mn-icon-button" commandfor="mail-search" command="close" aria-label="Back">←</button>
    <input type="search" placeholder="Search mail" aria-label="Search mail" />
  </div>
  <div class="mn-search-view-results">…</div>
</dialog>
```

### Results that come from the server

With filterMode: 'none' the page puts the rows. While they arrive, `aria-busy` says so.

```ts
import { enhanceSearchView } from '@moni-labs/ui';

const results = view.querySelector('.mn-search-view-results')!;

const search = enhanceSearchView(view, {
  filterMode: 'none',
  onInput: async ({ value }) => {
    results.setAttribute('aria-busy', 'true');
    const found = await findMails(value);
    if (search.getValue() !== value) return; // something else has been typed
    results.replaceChildren(...found.map(mailRow));
    results.removeAttribute('aria-busy');
  },
});
```

### A page of results

Inside a form, Enter goes to the page with all of them.

```html
<form action="/search" role="search">
  <div class="mn-search-view">
    <div class="mn-search-view-header">
      <input type="search" name="q" placeholder="Search mail" aria-label="Search mail" />
    </div>
    <div class="mn-search-view-results">…</div>
  </div>
</form>
```

### In groups

A group hides when none of its rows match.

```html
<div class="mn-search-view-results">
  <div role="group" aria-label="People">
    <button type="button" class="mn-list-item">Marta Gómez</button>
  </div>
  <div role="group" aria-label="Messages">
    <button type="button" class="mn-list-item">Tickets to Lisbon</button>
  </div>
</div>
```

## React and Vue

### `<SearchBar>`

A box to look for something.

- `label` (`string`): What it looks for, for screen readers. By default, its `placeholder`.
- `placeholder` (`string`): What shows while nothing is written.
- `leading` (`content`): An icon or a button before the text. It draws a magnifying glass if you say nothing, and nothing with `false`.
- `trailing` (`content`): A button or a photo after the text.
- `interactive` (`boolean`): It is a button with the text of `placeholder`, which opens a `SearchView`.

In Vue, also: `v-model`.

### `<SearchView>`

A box to look for something, over the page, with the results under it. `onClose` says that it has closed.

- `open` (required, `boolean`): Whether it shows.
- `label` (required, `string`): Where it looks. It shows while nothing is written, and screen readers say it.
- `value`, `defaultValue` (`string`): What is written.
- `filterMode` (`"contains" | "starts-with" | "none"`, default `"contains"`): Which results stay while typing: the ones that have every word, or the ones that start with the text. With `none` they all stay, because the page brings the right ones.
- `variant` (`"contained" | "divided"`): `divided` puts the box and the results on the same surface, with a line between them.
- `loading` (`boolean`): The results are on their way.
- `leading` (`content`): What goes before the text. By default, a button that closes it.
- `trailing` (`content`): What goes after the text: a button to speak, for example.
- `recent` (`content`): What was looked for before, which shows while nothing is written. Pressing a row writes it.
- `empty` (`content`): What shows when nothing matches. By default, a short text.
- `closedby` (`"none" | "any" | "closerequest"`, default `"any"`): What closes it: also a press outside, only the Escape key, or nothing.
- `morphFrom` (`string`): `id` of the button that it grows from when it opens, and goes back to.
- `onInput` (event, `CustomEvent<SearchViewInputDetail>`): The text has changed, even by one letter: `detail` has its `value`.
- `onChange` (event, `CustomEvent<SearchViewInputDetail>`): The text is settled: with Enter, on leaving the box, with a recent search or with the button that empties it.
- `onSelect` (event, `CustomEvent<SearchViewDetail>`): A result has been chosen: `detail` has `value`, `label` and `item`. With `preventDefault()` the view stays open.

In Vue, also: `v-model`, `v-model:open`, `v-model:value`.

## Classes and attributes

- `.mn-search-bar` (`class`): The bar: an icon, the text and, at the end, a photo or up to two actions. On a `<button>`, it opens the view.
- `.mn-search-bar-avatar` (`class`): The photo at the end of the bar.
- `data-mn-expandable` (`boolean`): On `.mn-search-bar`. It gets a little wider while writing in it.
- `.mn-search-view` (`class`): The view. On a `<dialog>` it opens over the page; on any other element, it is always in it.
- `.mn-search-view-header`, `.mn-search-view-results` (`class`): The top part, with the `<input>`, and the rows: `.mn-list-item` or `.mn-menu-item`.
- `data-mn-filter-mode` (`"contains" | "starts-with" | "none"`, default `"contains"`): On `.mn-search-view`. The rows with every word stay, or the ones that start the same. With none, the page puts them.
- `data-mn-variant` (`"divided"`): On `.mn-search-view`. The bar and the results in a single piece.
- `data-mn-recent` (`attribute`): In the results: what shows while nothing is written. Pressing one of its rows searches for it.
- `data-mn-empty` (`attribute`): In the results: what it says when nothing matches. If it is not there, it is created.
- `data-mn-clear` (`attribute`): On a button of the bar or the view: clears what is written.
- `data-mn-value` (`text`, default `its text`): On a row. What the page gets when it is chosen.
- `data-mn-keywords` (`text`): On a row. Other words that find it, besides its text.
- `data-mn-morph-for` (`id`): On the bar that opens the view, which grows from it.

## JavaScript

- `enhanceSearchView(el, options?)` (`SearchViewHandle`): Options: filterMode, onInput, onChange and onSelect. Returns how to undo it, with `getValue()` and setValue(text).

## Events

- `input` (`CustomEvent<SearchViewInputDetail>`): With each letter: { value }.
- `change` (`CustomEvent<SearchViewInputDetail>`): When the text is settled, with Enter, on leaving or on choosing something recent: { value }.
- `select` (`CustomEvent<SearchViewDetail> (cancelable)`): On choosing a result: { item, value, label }. It closes the dialog; with `preventDefault()`, it stays open.

## Notes

- The whole row is pressed or, if it has a link or a button inside, the first one.
- The rows can change at any time: they are filtered and marked again on their own.
- In Firefox, Escape closes the view at once, even with something written.
- Firefox marks the matching letters since version 140. Earlier ones filter just the same, without marking them.

## Accessibility

| Key | What it does |
| --- | --- |
| `↓` | From the text, goes to the first result. |
| `↑ / ↓` | Go from one result to another. From the first one, ↑ goes back to the text. |
| `Home / End` | Go to the first result and to the last one. |
| `Letters / Backspace` | From a result, go on writing in the text. |
| `Enter` | Opens the result. In the text, sends the form if there is one. |
| `Escape` | Clears what is written and, after that, closes the view. |

- When it opens, the cursor is in the text; when it closes, it goes back to the bar that opened it.
- The cross clears without taking the cursor out of the text.
- The focused bar has a 3px ring, 2px away.
- Search Bar keeps min-block-size >= 48dp; the Search View header is 56dp tall.
- Under forced-colors: active, uses a 1px solid CanvasText border and a 2px solid Highlight outline on focus.
- The view shows in its place, without growing.
- Say in the placeholder and in `aria-label` where it searches: “Search mail”.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Bar | `.mn-search-bar` | 56px | Tall. 4px less at each level of density, down to 48px |
| View | `.mn-search-view` | 640px | Wide. On a phone, the whole screen |
| Results | `.mn-search-view-results` | 240px | Tall, at least. 2px away from where you write |
| Icon | `.mn-search-bar > svg` | 24px | 16px away from the edge and from the text |
| Picture | `.mn-search-bar-avatar` | 30px | 48px to press it |
| The one that gets wider | `data-mn-expandable` | 24px | Of margin on each side. With the focus, 12px |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Bar and results | `--mn-color-surface-container-high / --mn-color-on-surface` | background / text | - |
| View on a phone | `--mn-color-surface-container-low` | background | - |
| Icons | `--mn-color-on-surface / --mn-color-on-surface-variant` | the first one / the others | - |
| Corners | `--mn-shape-full / --mn-shape-md` | round / 12px | Of the bar, and of the results |
| Page behind | `--mn-color-scrim` | 52% | While the view is open |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| On hover and press | `:hover / :active` | 8% / 10% | - |
| With the focus | `:focus-visible` | 3px | 2px away from the bar |
| Disabled | `:disabled` | 12% / 38% | The background, and what is inside |
| High contrast | `forced-colors` | border | On the bar and on the results |
