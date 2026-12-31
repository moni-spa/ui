# Quickstart

Four steps, each one useful on its own. Stop where you have enough.

## 1. CSS alone

With the stylesheet in place, buttons, fields and switches already work: they are plain HTML with a class.

```html
<label class="mn-switch"><input type="checkbox" checked> Notify</label>

<button class="mn-button">Publish</button>
<button class="mn-button" data-mn-variant="outlined">Draft</button>
```

## 2. The behavior

One call brings tabs, menus, dates and everything that moves to life. It also adds what a screen reader needs.

```html
<div class="mn-tabs" data-mn-variant="secondary">
  <button class="mn-tab" aria-controls="photos">Photos</button>
  <button class="mn-tab" aria-controls="albums">Albums</button>
</div>
<div id="photos">...</div>
<div id="albums">...</div>

<script type="module">
  import { enhanceAll } from '@moni-labs/ui';

  enhanceAll();
</script>
```

## 3. The tags

23 components are a tag too: less HTML to write, and nothing to call.

```html
<mn-switch checked aria-label="Living room light"></mn-switch>
<mn-slider value="70" size="s" aria-label="Brightness"></mn-slider>
<mn-loading-indicator size="32px"></mn-loading-indicator>

<script type="module">
  import '@moni-labs/ui-elements/autoload';
</script>
```

## 4. Light and dark

The page follows the system without doing anything. One attribute sets all of it, or just one area.

```html
<section class="mn-surface" data-mn-scheme="light">...</section>
<section class="mn-surface" data-mn-scheme="dark">...</section>
```

## Where to go next

**Components** Copy the one you need: each comes with its code.  [**Themes** Put your color on the whole page.](../temas/index.md) [**React, Vue and others** The same, the way your framework does it.](../../desarrollar/frameworks/index.md)
