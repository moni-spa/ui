# JavaScript

Gives your HTML its keys, its focus, its menus and its dragging.

## Three ways to start

React, Vue and the tags already do it on their own. This is for HTML with classes.

```js
import '@moni-labs/ui/autoload';
```

```js
import { enhanceTabs } from '@moni-labs/ui';

const tabs = enhanceTabs(document.querySelector('.mn-tabs'), {
  onChange: ({ index }) => console.log(index),
});

tabs.select(1); // moves them from your code
tabs(); // removes the behavior
```

```js
import { enhanceAll } from '@moni-labs/ui';

const undo = enhanceAll(document.querySelector('main'));

undo(); // when that part of the page goes away
```

- `@moni-labs/ui/autoload`: Downloads the code of each component when it appears, also when it arrives later, and cleans up when it leaves. It starts with 9.1 KB.
- `enhanceTabs()…`: One function for each component. Your app only carries the ones you import: the tabs are 2.3 KB.
- `enhanceAll()`: Every component that is there at that time, inside what you give it. It carries the code of all of them: 71 KB.

## The options, in the HTML or in the code

Every option that is not a function can be written as an attribute: `autoplayMs` is `data-mn-autoplay-ms`. What is in the code wins.

```html
<div class="mn-carousel" data-mn-loop data-mn-autoplay-ms="5000">
  ...
</div>
```

```js
import { enhanceCarousel } from '@moni-labs/ui';

enhanceCarousel(carousel, { loop: true, autoplayMs: 5000 });
```

## The events

They are listened to like those of the browser, and what happened is in `event.detail`. It is the same that the `onChange`, `onInput` or `onOpenChange` functions of the options receive.

```js
carousel.addEventListener('change', (event) => {
  console.log(event.detail.index);
});
```

- `change`: There is a new value, and it is the final one.
- `input`: At each step: while dragging or typing.
- `openchange`: Something has opened or closed. It does not go up the page: listen to it on the element itself.

## Good to know

- Yours is in charge: if you set up an element with your options, it takes the place of what the autoload or `enhanceAll()` had set up.
- `data-mn-manual` leaves an element out of the autoload and of `enhanceAll()`.
- There is no need to write `role`, `aria-expanded` or `tabindex`: the behavior adds them.
- If you only import single functions, call `installPress()` once, so that the ripple starts where it is pressed and what is disabled does not answer, and `installPolyfills()`, which gives some browsers what they still lack. The autoload and `enhanceAll()` already do it.
- The functions are in the Develop tab of each component, and all of them together in the [API](../api/index.md).
