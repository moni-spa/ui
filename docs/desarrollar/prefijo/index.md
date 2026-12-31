# Your prefix

The classes, the tags and the variables can start with the name of your brand.

## Try it

Type one. The samples here change, and so do all the ones on this site.

```html
<button class="mn-button" data-mn-variant="tonal">Save</button>

<mn-switch checked aria-label="Wi-Fi"></mn-switch>
```

```css
.mn-button {
  background: var(--mn-color-primary);
  border-radius: var(--mn-shape-md);
}
```

> In React and Vue the components keep their names: `<Button>` writes your classes.

## In your project

Two steps: the stylesheet with your prefix, and telling the code.

```sh
npx @moni-labs/ui-cli init --prefix=acme

# Every time you update the library
npx @moni-labs/ui-cli styles
```

```js
// moni-ui.js
import { configureMoni } from '@moni-labs/ui';

configureMoni({ prefix: 'acme' });

// main.js
import './moni-ui.js'; // Before anything else of the library
import './moni-ui.css';
import '@moni-labs/ui/autoload';
```

- `init` writes `moni-ui.css` with every rule and your prefix. There is no need to import `@moni-labs/ui/styles`.
- `npx @moni-labs/ui-cli add button` brings the components with your prefix on.
- With a server, the prefix is given on both sides: [Server and security](../ssr-seguridad/index.md).

## In your own pieces

So that your code always writes the names with the prefix of the page, whatever it is.

- `cls('button')` (`"acme-button"`): A class.
- `sel('button')` (`".acme-button"`): The same, to look for it on the page.
- `tagName('switch')` (`"acme-switch"`): A tag.
- `dataAttr('variant')` (`"data-acme-variant"`): An attribute.
- `cssVar('color-primary')` (`"--acme-color-primary"`): A CSS variable.
- `getPrefix()` (`"acme"`): The one of the page.
- `assertValidPrefix(prefix)` (`string`): Returns it, or says why it will not do.
- `transformCssPrefix(css, prefix)` (`string`): A whole stylesheet, with that prefix.
- `transformHtmlPrefix(html, prefix)` (`string`): A piece of HTML or JSX, with that prefix.

## Or your own version

If many projects are going to use it, build the repository with your prefix: the same packages come out, and there is nothing to set in each project.

```sh
bun run build --prefix=acme --out=dist-acme
```
