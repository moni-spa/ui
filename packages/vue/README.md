# @moni-labs/ui-vue

Material Design 3 Expressive for Vue 3: every component with its types, v-model, slots, and server rendering.

Part of [Moni UI](https://github.com/moni-spa/ui).

```bash
npm install @moni-labs/ui @moni-labs/ui-vue
```

```vue
<script setup>
import '@moni-labs/ui/styles';
import { ref } from 'vue';
import { Button, Slider } from '@moni-labs/ui-vue';

const volume = ref(40);
</script>

<template>
  <Slider v-model="volume" label="Volume" />
  <Button @click="volume = 0">Mute</Button>
</template>
```

Chrome and Edge 125, Firefox 128 and Safari 17.5, or newer.

## The other packages

| Package | What it is |
| --- | --- |
| [`@moni-labs/ui`](https://www.npmjs.com/package/@moni-labs/ui) | The styles, the shapes, the springs and the behaviors |
| [`@moni-labs/ui-elements`](https://www.npmjs.com/package/@moni-labs/ui-elements) | The same as tags: `<mn-slider>`, `<mn-switch>`… |
| [`@moni-labs/ui-react`](https://www.npmjs.com/package/@moni-labs/ui-react) | Components for React |
| [`@moni-labs/ui-theme`](https://www.npmjs.com/package/@moni-labs/ui-theme) | Themes from one color or a photo |
| [`@moni-labs/ui-icons`](https://www.npmjs.com/package/@moni-labs/ui-icons) | Material icons as SVG |
| [`@moni-labs/ui-cli`](https://www.npmjs.com/package/@moni-labs/ui-cli) | `moni-ui init`, `add`, `theme`, `styles` and `doctor` |

## License

MIT. Not a Google product, nor endorsed by Google.
