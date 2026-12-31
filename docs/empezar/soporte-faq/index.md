# Browsers and questions

Where it works, and what to look at when something does not.

## Browsers

These versions or newer, on the phone too. All of them are from 2024.

### Chrome / Edge

**125**

### Firefox

**128**

### Safari

**17.5**

## What changes between them

Everything can be used in all three. What some of them lack are details.

- The accordion opens at once where its height cannot be animated yet, as in Firefox.
- The `squircle` corners look round where they do not exist yet, as in Firefox.
- If you use only the styles, without `enhanceAll()` or `autoload`, what closes in Firefox and Safari goes away without movement.
- Buttons with `commandfor` and dialogs with `closedby` are recent: `enhanceAll()` and `autoload` make them work in the versions that lack them too.

> With “reduce motion” on in the system, nothing slides or bounces: things appear and go in an instant.

## If something does not work

**It has no styles**

The stylesheet is missing: `import "@moni-labs/ui/styles"`, or the `<link>` of the CDN. If you import the CSS by component, do not forget `@moni-labs/ui/styles/base`.

**A menu or some tabs do not respond**

The behavior is missing: `enhanceAll()` once the HTML is on the page, or `@moni-labs/ui/autoload`.

**What I add later does not work**

`enhanceAll()` sets up what is there when you call it. Call it again with the new part, `enhanceAll(panel)`, or use `@moni-labs/ui/autoload`, which keeps watching.

**An `<mn-…>` tag stays empty**

Nobody has registered it: import `@moni-labs/ui-elements/autoload`, or call `defineElements()`.

**A button sends the form by mistake**

It is what any `<button>` inside a form does. Give it `type="button"`; in React and Vue it already has it.

**The page flashes light before it turns dark**

Apply the mode in `<head>`, before the styles. It is in [Remembering the mode](../temas/index.md).

## Frequent questions

**Is it free?**

Yes, also for commercial projects. It has the MIT license.

**Is it by Google?**

No. It follows the public Material Design guidelines, but Google neither makes it nor endorses it.

**Can I use just a couple of components?**

Yes. The JavaScript you do not use is not downloaded, and the CSS can be [imported in parts](../../desarrollar/estilos-css/index.md) too.

**Does it work with Tailwind?**

Yes, and its classes can use the colors, shapes and motion of Moni UI. See [Tailwind](../../desarrollar/tailwind/index.md).

**And with Next, Nuxt or Astro?**

Yes. The HTML leaves the server with its looks on. See [On the server](../../desarrollar/ssr-seguridad/index.md).

**Does it work right to left?**

Yes. With `dir="rtl"`, the layout, the arrow keys and the icons that point somewhere turn around.

**Can I change how the classes start, `mn-`?**

Yes, by building a version with your own. See [Prefix](../../desarrollar/prefijo/index.md).
