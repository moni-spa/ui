# How it works

CSS does almost everything. JavaScript comes in only when it is needed.

## Three pieces

Each one rests on the one before. Use as many as you need.

### Styles

Classes such as `.mn-button` on plain HTML. With them almost everything already looks right and works, without JavaScript.

### Behavior

`enhanceAll()` gives those same classes their keys, focus, menus and dragging.

### Components

Tags such as `<mn-select>`, or those of React and Vue. They write that HTML for you and start on their own.

## Which one to use

- A site of pages, with any server: the classes and `@moni-labs/ui/autoload`, which only downloads the code of what each page has.
- A React or Vue app: [their components](../../desarrollar/frameworks/index.md).
- Another framework: [the tags](../../desarrollar/web-components/index.md), and the classes for the rest.

## Your CSS always wins

The styles of Moni UI are in a layer (`@layer`), and in CSS what is outside the layers wins. There is no need for `!important` or longer selectors.

```html
<button class="mn-button buy">Buy</button>

<style>
  .buy {
    border-radius: 8px;
  }
</style>
```

> If your CSS uses layers too, as Tailwind does, [say in which order they go](../../desarrollar/tailwind/index.md).

## Inside an existing site

With `@moni-labs/ui/styles/scoped` instead of `@moni-labs/ui/styles`, the styles stay in `.mn-scope` and leave the rest of the page alone. The mode and the contrast are set on that same element.

```html
<button>Buy</button>

<section class="mn-scope">
  <button class="mn-button">Buy</button>
  <button class="mn-button" data-mn-variant="tonal">Save</button>
</section>
```

## Real HTML

The tags write plain HTML in your page, without shadow DOM. That is why your CSS reaches everything, `<label>` knows them and forms send them.

```html
<form>
  <label>Notify <mn-switch name="notify"></mn-switch></label>
  <button class="mn-button">Save</button>
</form>
```
