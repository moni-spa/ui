# @moni-labs/ui-icons

Material icons as SVG, in seven packs, and a loader for the rest of Material Symbols, for Material Design 3 Expressive.

Part of [Moni UI](https://github.com/moni-spa/ui).

```bash
npm install @moni-labs/ui @moni-labs/ui-icons
```

```js
import { FILE_ICONS, loadMaterialSymbols, registerIconPack } from '@moni-labs/ui-icons';

registerIconPack(FILE_ICONS);
await loadMaterialSymbols(['rocket-launch']); // any other of Material Symbols, downloaded once
```

Chrome and Edge 125, Firefox 128 and Safari 17.5, or newer.

## The other packages

| Package | What it is |
| --- | --- |
| [`@moni-labs/ui`](https://www.npmjs.com/package/@moni-labs/ui) | The styles, the shapes, the springs and the behaviors |
| [`@moni-labs/ui-elements`](https://www.npmjs.com/package/@moni-labs/ui-elements) | The same as tags: `<mn-slider>`, `<mn-switch>`… |
| [`@moni-labs/ui-react`](https://www.npmjs.com/package/@moni-labs/ui-react) | Components for React |
| [`@moni-labs/ui-vue`](https://www.npmjs.com/package/@moni-labs/ui-vue) | Components for Vue 3.5 |
| [`@moni-labs/ui-theme`](https://www.npmjs.com/package/@moni-labs/ui-theme) | Themes from one color or a photo |
| [`@moni-labs/ui-cli`](https://www.npmjs.com/package/@moni-labs/ui-cli) | `moni-ui init`, `add`, `theme`, `styles` and `doctor` |

## License

MIT. The shapes, the icons and the way the colors are worked out come from work by Google under Apache 2.0: see `NOTICE`. Not a Google product, nor endorsed by Google.
