# Breadcrumb & stepper

Paths, steps, trees, pages, and indexes that keep people from getting lost in large sites.

Five pieces to find your way around large sites: the path, the steps, the tree, the pages, and the index.

- The path leads back to any earlier level with a tap.
- Steps say what is done, what comes now, and where there is an error.
- The tree keeps groups inside groups and works with the arrow keys.
- Pages split long lists and the index follows the reading.

Stylesheet, when the styles are imported by component: `@moni-labs/ui/styles/components/extras.min.css`.

## Use

The path and the index are only CSS. The steps, the tree, and the pages work with `enhanceAll()`.

**Path**

```html
<nav aria-label="Path">
  <ol class="mn-breadcrumb">
    <li><a href="/">Recipes</a></li>
    <li><a href="/breads">Breads</a></li>
    <li><span aria-current="page">Country loaf</span></li>
  </ol>
</nav>
```

**Steps**

```html
<ol class="mn-stepper" aria-label="Steps to publish">
  <li class="mn-step">
    <button type="button" class="mn-step-button" aria-current="step">
      <span class="mn-step-dot">1</span>Details
    </button>
  </li>
  <li class="mn-step">
    <button type="button" class="mn-step-button">
      <span class="mn-step-dot">2</span>Photo
    </button>
  </li>
</ol>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**Tree**

```html
<ul class="mn-tree" aria-label="Recipes by group">
  <li class="mn-tree-item" aria-expanded="true">
    <div class="mn-tree-row">
      <span class="mn-tree-chevron"><svg viewBox="0 0 24 24" aria-hidden="true">...</svg></span>
      Breads
    </div>
    <ul>
      <li class="mn-tree-item" data-mn-value="bread" aria-selected="true">
        <div class="mn-tree-row">Country loaf</div>
      </li>
    </ul>
  </li>
</ul>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**Pages**

```html
<nav class="mn-paginator" aria-label="Recipe pages"
     data-mn-count="24" data-mn-page-size="6" data-mn-numbers></nav>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';
  enhanceAll();
</script>
```

**JavaScript**

```ts
import { enhancePaginator, enhanceStepper, enhanceTree } from '@moni-labs/ui';

const [stepper, tree, pages] = ['.mn-stepper', '.mn-tree', '.mn-paginator'].map(
  (selector) => document.querySelector<HTMLElement>(selector)!,
);

const steps = enhanceStepper(stepper!, {
  onChange: ({ index }) => console.log(index),
});
steps.select(1);
steps.getIndex(); // 1

const recipes = enhanceTree(tree!, {
  onChange: ({ value }) => console.log(value),
});
recipes.setValue('bread');
recipes.getValue(); // 'bread'

const paging = enhancePaginator(pages!, {
  count: 24,
  pageSize: 6,
  onChange: ({ page }) => console.log(page),
});
paging.setState({ page: 2 });
paging.getState(); // { page: 2, pageSize: 6, count: 24 }
```

## Examples

### Path

Go back to any level from the path, and open another recipe from the photos.

```html
<nav aria-label="Path">
  <ol class="mn-breadcrumb">
    <li><a href="/">Recipes</a></li>
    <li><a href="/bebidas">Drinks</a></li>
    <li><a href="/bebidas/calientes">Hot drinks</a></li>
    <li><span aria-current="page">Filter coffee</span></li>
  </ol>
</nav>
```

### Steps

Publish a recipe. If you leave the name empty, the first step flags the error.

```html
<!-- In a column: data-mn-orientation="vertical" -->
<ol class="mn-stepper" aria-label="Steps to publish">
  <!-- Done -->
  <li class="mn-step" data-mn-completed>
    <button type="button" class="mn-step-button">
      <span class="mn-step-dot">1</span>Details
    </button>
  </li>
  <!-- The current one -->
  <li class="mn-step">
    <button type="button" class="mn-step-button" aria-current="step">
      <span class="mn-step-dot">2</span>Photo
    </button>
  </li>
  <!-- With an error -->
  <li class="mn-step" data-mn-error>
    <button type="button" class="mn-step-button">
      <span class="mn-step-dot">!</span>Review
    </button>
  </li>
</ol>
```

### Tree

Unfold the groups and pick a recipe, with the mouse or the arrow keys.

```html
<ul class="mn-tree" aria-label="Recipes by group">
  <li class="mn-tree-item" aria-expanded="true">
    <div class="mn-tree-row"><span class="mn-tree-chevron">...</span>Drinks</div>
    <ul>
      <li class="mn-tree-item" aria-selected="true">
        <div class="mn-tree-row">Matcha tea</div>
      </li>
    </ul>
  </li>
</ul>
```

### Pages

Turn the page, jump to a number, or change how many recipes show at once.

```html
<nav class="mn-paginator" aria-label="Recipe pages" data-mn-count="12"
     data-mn-page-size="6" data-mn-page-sizes="4 6 12" data-mn-numbers></nav>
```

### Index

Scroll the recipe and the index marks the part you are reading; tap it to jump to another.

```html
<nav aria-label="In this recipe">
  <div class="mn-list">
    <a class="mn-list-item" href="#ingredientes" aria-current="location" data-mn-selected>Ingredients</a>
    <a class="mn-list-item" href="#masa">The dough</a>
  </div>
</nav>

<script type="module">
  const links = document.querySelectorAll('.mn-list-item');

  const reading = new IntersectionObserver((entries) => {
    const part = entries.find((entry) => entry.isIntersecting);
    if (!part) return;
    for (const link of links) {
      const isHere = link.hash === '#' + part.target.id;
      link.toggleAttribute('data-mn-selected', isHere);
      if (isHere) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  });
  document.querySelectorAll('h2[id]').forEach((title) => reading.observe(title));
</script>
```

### Nobody goes on with an error

The step is marked with `data-mn-error`, and `select()` goes back to it.

```ts
import { enhanceStepper } from '@moni-labs/ui';

const stepper = document.querySelector<HTMLElement>('.mn-stepper')!;
const nameInput = document.querySelector<HTMLInputElement>('#recipe-name')!;

const steps = enhanceStepper(stepper, {
  onChange: ({ index }) => {
    const isMissing = index > 0 && !nameInput.value;
    stepper.children[0]!.toggleAttribute('data-mn-error', isMissing);
    if (isMissing) steps.select(0);
  },
});
```

### A tree of links

The whole row leads to the page. A number or a button can go at the end of a row.

```html
<ul class="mn-tree" aria-label="Documentation">
  <li class="mn-tree-item" aria-expanded="true">
    <div class="mn-tree-row">
      <span class="mn-tree-chevron"><svg viewBox="0 0 24 24" aria-hidden="true">...</svg></span>
      Guides
      <span class="mn-tree-trailing">2</span>
    </div>
    <ul>
      <li class="mn-tree-item" aria-selected="true">
        <div class="mn-tree-row"><a href="/start">First steps</a></div>
      </li>
      <li class="mn-tree-item">
        <div class="mn-tree-row"><a href="/themes">Themes</a></div>
      </li>
    </ul>
  </li>
</ul>
```

### A branch that loads when it opens

`aria-expanded="false"` on its item is enough. What arrives later joins the tree too.

```ts
import { enhanceTree } from '@moni-labs/ui';

const tree = document.querySelector<HTMLElement>('.mn-tree')!;

enhanceTree(tree, {
  onOpenChange: async ({ item, value, open }) => {
    if (!open || item.querySelector('ul')) return;
    const branch = document.createElement('ul');
    item.append(branch);
    branch.append(...(await loadItems(value)));
  },
});
```

### Pages that come from a server

`setState()` changes the total, or anything else, without firing `change`.

```ts
import { enhancePaginator } from '@moni-labs/ui';

const nav = document.querySelector<HTMLElement>('.mn-paginator')!;

const paging = enhancePaginator(nav, {
  pageSize: 6,
  onChange: ({ page }) => showPage(page),
});

async function showPage(page: number) {
  const { recipes, total } = await loadRecipes(page);
  drawRecipes(recipes);
  paging.setState({ count: total });
}

showPage(1);
```

### In React

```tsx
import { Breadcrumb, BreadcrumbItem, Paginator, Stepper, Tree, TreeItem } from '@moni-labs/ui-react';
import { useState } from 'react';

export function Recipes() {
  const [step, setStep] = useState(0);
  const [recipe, setRecipe] = useState('bread');
  const [page, setPage] = useState(1);

  return (
    <>
      <Breadcrumb label="Path">
        <BreadcrumbItem href="/">Recipes</BreadcrumbItem>
        <BreadcrumbItem>Breads</BreadcrumbItem>
      </Breadcrumb>

      <Stepper
        label="Steps to publish"
        steps={['Details', 'Photo', 'Review']}
        current={step}
        onChange={(event) => setStep(event.detail.index)}
      />

      <Tree
        label="Recipes by group"
        value={recipe}
        onChange={(event) => setRecipe(event.detail.value)}
      >
        <TreeItem label="Breads" open>
          <TreeItem label="Country loaf" value="bread" />
        </TreeItem>
      </Tree>

      <Paginator
        label="Recipe pages"
        count={24}
        page={page}
        pageSize={6}
        onChange={(event) => setPage(event.detail.page)}
      />
    </>
  );
}
```

### In Vue

```vue
<script setup lang="ts">
import { Breadcrumb, BreadcrumbItem, Paginator, Stepper, Tree, TreeItem } from '@moni-labs/ui-vue';
import { ref } from 'vue';

const step = ref(0);
const recipe = ref('bread');
const page = ref(1);
</script>

<template>
  <Breadcrumb label="Path">
    <BreadcrumbItem href="/">Recipes</BreadcrumbItem>
    <BreadcrumbItem>Breads</BreadcrumbItem>
  </Breadcrumb>

  <Stepper
    label="Steps to publish"
    :steps="['Details', 'Photo', 'Review']"
    :current="step"
    @change="step = $event.detail.index"
  />

  <Tree v-model="recipe" label="Recipes by group">
    <TreeItem label="Breads" open>
      <TreeItem label="Country loaf" value="bread" />
    </TreeItem>
  </Tree>

  <Paginator v-model="page" label="Recipe pages" :count="24" :page-size="6" />
</template>
```

## React and Vue

### `<Breadcrumb>`

The way to where the user is.

- `label` (`string`): What it is, for screen readers. By default, the word of the language in use.

### `<BreadcrumbItem>`

One of the steps of the way.

- `href` (`string`): Where it goes. The last one, where the user is, has none.
- `as` (`component`): Another tag, or a component of the page, to draw it with: the link of a router, for example.

### `<Paginator>`

Goes through a long list, page by page.

- `count` (required, `number`): How many things there are in all.
- `page`, `defaultPage` (`number`): The page in view, from 1.
- `pageSize`, `defaultPageSize` (`number`): Things on each page.
- `pageSizes` (`readonly number[]`): Sizes of page to choose from: `[10, 25, 50]`.
- `numbers` (`boolean`): Shows the numbers of the pages too, to jump to one. A phone has no room for them.
- `label` (`string`): What it goes through, for screen readers. With it, it is one of the places to go to in the page.
- `onChange` (event, `CustomEvent<PaginatorDetail>`): Another page, or another size: `detail` has `page`, `pageSize`, `count` and `pageCount`.

In Vue, also: `v-model`, `v-model:page`, `v-model:pageSize`.

### `<Stepper>`

The steps of something long, and which ones are done.

- `label` (`string`): What its steps are for, for screen readers.
- `steps` (required, `readonly (string | { label: string; error?: boolean; })[]`): Name of each step. One with `error` shows that something is wrong with it.
- `current` (required, `number`): Position of the one the user is in, from 0. The ones before are done.
- `orientation` (`"horizontal" | "vertical"`): In a row or in a column.
- `onChange` (event, `CustomEvent<StepperDetail>`): With it, each step is a button, and this says which one has been pressed.

### `<Tree>`

Things inside other things, like folders and files.

- `label` (required, `string`): What it goes through, for screen readers.
- `value`, `defaultValue` (`string`): `value` of the chosen item.
- `onChange` (event, `CustomEvent<TreeDetail>`): Another item has been chosen: `detail` has `value`, `label` and `item`.
- `onOpenChange` (event, `CustomEvent<TreeOpenDetail>`): A branch has opened or closed: `detail` also says whether it is `open`.

In Vue, also: `v-model`, `v-model:value`.

### `<TreeItem>`

One of the things of a `Tree`. The ones of its branch go inside.

- `label` (required, `content`): What it says: a text, or a link. The items of its branch go inside.
- `leading` (`content`): An icon before the text.
- `trailing` (`content`): What goes at the end: a number or a button.
- `value` (`string`): What it stands for in the `Tree`. By default, its text.
- `open` (`boolean`): Whether its branch is open. From then on the user opens it and closes it, as with `<details>`. An item without others inside that has it is a branch too: its items can come when it opens.
- `disabled` (`boolean`): It shows, but does not answer.

## Classes and attributes

- `.mn-breadcrumb` (`class`): The path: a list of links inside a `<nav>`. The last level is a `<span>` with `aria-current="page"`.
- `.mn-stepper` (`class`): The list of steps. It needs an `aria-label`.
- `data-mn-orientation` (`"horizontal" | "vertical"`, default `"horizontal"`): On `.mn-stepper`. In a row or in a column.
- `.mn-step` (`class`): Each step. Inside goes its `.mn-step-button`, with the number in a `.mn-step-dot`.
- `aria-current` (`"step"`): On `.mn-step-button`. The step it starts at.
- `data-mn-completed` (`boolean`): On `.mn-step`. A step that is done. The function puts it on the ones before the current one.
- `data-mn-error` (`boolean`): On `.mn-step`. Something is wrong in that step. Your page puts it on and takes it off.
- `.mn-tree` (`class`): The tree. It needs an `aria-label`.
- `.mn-tree-item` (`class`): Each item, with its `.mn-tree-row`. The ones of its branch go in a `<ul>`, after the row.
- `aria-expanded` (`"true" | "false"`, default `"false"`): On `.mn-tree-item`. Its branch is open or closed.
- `aria-selected` (`"true" | "false"`): On `.mn-tree-item`. The chosen one.
- `data-mn-value` (`text`, default `its text`): On `.mn-tree-item`. The value that the events carry.
- `.mn-tree-chevron`, `.mn-tree-trailing` (`class`): On `.mn-tree-row`. The arrow that opens the branch, and what goes at the end of the row.
- `aria-disabled` (`"true"`): On `.mn-step-button` and `.mn-tree-item`. It looks off and does not answer.
- `.mn-paginator` (`class`): The pages. Its buttons draw themselves.
- `data-mn-count` (`number`): On `.mn-paginator`. How many things there are in all. With it, `enhanceAll()` sets it up.
- `data-mn-page`, `data-mn-page-size` (`number`, default `1 / 10`): On `.mn-paginator`. The page in view and how many things fit on it.
- `data-mn-page-sizes` (`list`): On `.mn-paginator`. Page sizes to choose from: `"10 25 50"`.
- `data-mn-numbers` (`boolean`): On `.mn-paginator`. Adds the numbers, to jump to a page. A phone has no room for them, so it leaves them out.

## JavaScript

- `enhanceStepper(el, options?)` (`StepperHandle`): Options: `onChange`. It returns how to remove it, with `getIndex()` and `select(index)`, which fires no event.
- `enhanceTree(el, options?)` (`TreeHandle`): Options: `onChange` and `onOpenChange`. It returns how to remove it, with `getValue()` and `setValue(value)`.
- `enhancePaginator(el, options?)` (`PaginatorHandle`): Options: `page`, `pageSize`, `count`, `pageSizes`, `numbers`, and `onChange`. It returns how to remove it, with `getState()` and `setState(state)`.

## Events

- `change` (`CustomEvent<StepperDetail>`): On the steps. Another one has been chosen: `{ index }`.
- `change` (`CustomEvent<TreeDetail>`): On the tree. Another item has been chosen: `{ item, value, label }`.
- `openchange` (`CustomEvent<TreeOpenDetail>`): On the tree. A branch has opened or closed: `{ item, value, label, open }`. It does not bubble.
- `change` (`CustomEvent<PaginatorDetail>`): On the pages. Another page or another size has been chosen: `{ page, pageSize, count, pageCount }`.

## Notes

- Pressing a row of the tree chooses it and opens its branch; the arrow only opens it. A button inside a row does its own thing.
- You can add and remove items of the tree at any time.
- The index is a plain list: mark the part being read with `data-mn-selected` and `aria-current="location"`.
- A path that does not fit goes on to the next line: it does not shorten itself with an ellipsis.

## Accessibility

| Key | What it does |
| --- | --- |
| `Tab` | The steps and the tree are a single stop each. The path and the pages go link by link and button by button. |
| `← / →` | In the steps, goes from one to the next. In the tree, → opens the branch or goes into it, and ← closes it or goes back to the item above. |
| `↑ / ↓` | In the tree, goes from row to row. In steps in a column, from one to the next. |
| `Home / End` | Goes to the first or the last one. |
| `Letters` | In the tree, goes to the one that starts with what you type. |
| `*` | In the tree, opens every branch of that level. |
| `Enter / Space` | Chooses the step or the item. If the row has a link, follows it. |

- On the last page, the arrow turns off without losing the focus.
- The links of the path, the steps, the rows of the tree, and the buttons of the pages can be touched in 48px, also at the lowest density.
- With prefers-reduced-motion, the arrow of the tree and the dot of the steps change without animation.
- When the step changes, move the focus to the title of the new panel or to the field that needs fixing.
- Give each `<nav>` its own `aria-label`, so people can tell them apart.

## Measurements and colors

### Measurements

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Link of the path | `.mn-breadcrumb a` | 48×48px | Or more, depending on its text. A “/” goes between them |
| Dot of the step | `.mn-step-dot` | 28×28px | 24px when the steps have less than 480px |
| Button of the step | `.mn-step-button` | 48px | Its height |
| Line between steps | `.mn-step::after` | 2px | It fills the gap; in a column it measures 20px |
| Row of the tree | `.mn-tree-row` | 44px | Down to 40px with `--mn-density`. It can be touched in 48px |
| Level of the tree | `.mn-tree ul` | 24px | - |
| Pages | `.mn-paginator` | 8px 16px | Around it, with 16px between its parts |
| Buttons of the pages | `.mn-paginator-controls` | 40×40px | 4px apart; they can be touched in 48px |

### Colors and shapes

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Current step | `--mn-color-primary` | color | Its number, in `--mn-color-on-primary` |
| Step done | `--mn-color-primary-container` | color | Its number, in `--mn-color-on-primary-container` |
| Step with an error | `--mn-color-error` | color | Its number, in `--mn-color-on-error` |
| Chosen row | `--mn-color-secondary-container` | color | Text in `--mn-color-on-secondary-container` |
| Line of the tree | `--mn-color-outline-variant` | color | - |

### States

| What | Variable or attribute | Value | Note |
| --- | --- | --- | --- |
| Under the pointer | `:hover` | 8% | Of `--mn-color-on-surface` |
| With the focus | `:focus-visible` | 3px | Inside the rows of the tree; outside everything else |
| When a branch opens | `--mn-motion-spatial-fast` | 326ms | What the arrow takes to turn |
| Off | `[aria-disabled="true"]` | 38% | - |
| High contrast | `forced-colors` | color | What is current and what is chosen take the selection one of the system |
