# @moni-labs/ui-react

Material Design 3 Expressive for React: every component with its types, ready for server rendering and server components.

Part of [Moni UI](https://github.com/moni-spa/ui).

```bash
npm install @moni-labs/ui @moni-labs/ui-react
```

```tsx
import '@moni-labs/ui/styles';
import { Button, TextField } from '@moni-labs/ui-react';

export function Profile() {
  return (
    <form>
      <TextField name="name" label="Name" required />
      <Button type="submit">Save</Button>
    </form>
  );
}
```

Chrome and Edge 125, Firefox 128 and Safari 17.5, or newer.

## The other packages

| Package | What it is |
| --- | --- |
| [`@moni-labs/ui`](https://www.npmjs.com/package/@moni-labs/ui) | The styles, the shapes, the springs and the behaviors |
| [`@moni-labs/ui-elements`](https://www.npmjs.com/package/@moni-labs/ui-elements) | The same as tags: `<mn-slider>`, `<mn-switch>`… |
| [`@moni-labs/ui-vue`](https://www.npmjs.com/package/@moni-labs/ui-vue) | Components for Vue 3.5 |
| [`@moni-labs/ui-theme`](https://www.npmjs.com/package/@moni-labs/ui-theme) | Themes from one color or a photo |
| [`@moni-labs/ui-icons`](https://www.npmjs.com/package/@moni-labs/ui-icons) | Material icons as SVG |
| [`@moni-labs/ui-cli`](https://www.npmjs.com/package/@moni-labs/ui-cli) | `moni-ui init`, `add`, `theme`, `styles` and `doctor` |

## License

MIT. Not a Google product, nor endorsed by Google.
