# Coming from another library

Screen by screen, without stopping the project.

## Both at once

Load the version that stays in its area, and move to Moni UI what you touch. The rest stays the same.

```html
<!-- The old one -->
<md-filled-button>Pay</md-filled-button>

<!-- The new one -->
<section class="mn-scope">
  <button class="mn-button">Pay</button>
</section>

<script type="module">
  import '@moni-labs/ui/styles/scoped';
</script>
```

## With the same colors

While both are there, let the old one take the colors of the new one. Going from one screen to another will not show.

```css
:root {
  --md-sys-color-primary: var(--mn-color-primary);
  --md-sys-color-on-primary: var(--mn-color-on-primary);
  --md-sys-color-surface: var(--mn-color-surface);
  --md-sys-color-on-surface: var(--mn-color-on-surface);
}
```

```css
body {
  --primary: var(--mn-color-primary);
  --on-primary: var(--mn-color-on-primary);
  --surface: var(--mn-color-surface);
  --on-surface: var(--mn-color-on-surface);
}
```

> The roles have the same name in all three: only the start changes. The scoped version defines its own in `.mn-scope`: load `@moni-labs/ui/styles/tokens` too to have them in `:root`.

## What is what

The most used, before and after. The rest is in Components.

```html
<!-- Before -->
<md-filled-button>Save</md-filled-button>
<md-outlined-text-field label="Name"></md-outlined-text-field>
<md-switch selected></md-switch>
<md-slider value="50"></md-slider>

<!-- After -->
<button class="mn-button">Save</button>
<div class="mn-field">
  <div class="mn-field-box">
    <input id="name" class="mn-field-input" placeholder=" ">
    <label class="mn-field-label" for="name">Name</label>
  </div>
</div>
<mn-switch checked></mn-switch>
<mn-slider value="50"></mn-slider>
```

```html
<!-- Before -->
<button>Save</button>
<div class="field label border">
  <input type="text">
  <label>Name</label>
</div>
<label class="switch"><input type="checkbox" checked><span></span></label>

<!-- After -->
<button class="mn-button">Save</button>
<div class="mn-field">
  <div class="mn-field-box">
    <input id="name" class="mn-field-input" placeholder=" ">
    <label class="mn-field-label" for="name">Name</label>
  </div>
</div>
<label class="mn-switch"><input type="checkbox" checked></label>
```
