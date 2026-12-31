# Tailwind CSS

The Moni UI components and the classes of Tailwind 4, together.

## Set it up

The first line is the important one: in that order, your classes win over the components, and the components over the starting settings of Tailwind.

```css
@layer theme, base, mn, components, utilities;

@import 'tailwindcss';
@import '@moni-labs/ui/styles';
@import '@moni-labs/ui/styles/tailwind';
```

```css
/* Your components, with the colors, type and shapes of Moni UI */
@import 'tailwindcss';
@import '@moni-labs/ui/styles/tokens';
@import '@moni-labs/ui/styles/tailwind';
```

> It changes nothing that Tailwind already has: `rounded-lg`, `md:` or `font-mono` stay the same.

## Together

Moni UI brings the components, and Tailwind places them. A Tailwind class on a component changes it too.

```html
<article class="mn-card gap-4 p-6">
  <div class="flex items-center justify-between">
    <h3 class="text-title-large">Summary of June</h3>
    <span class="rounded-mn-full bg-tertiary-container px-3 py-1 text-label-medium">+12%</span>
  </div>
  <p class="text-body-medium text-on-surface-variant">More sales than in May.</p>
  <button class="mn-button self-end px-10">See more</button>
</article>
```

## The new classes

- `bg-primary`, `text-on-surface-variant`, `border-outline-variant`: The 61 colors, with the name of [their role](../../estilos/color/index.md). Also with transparency: `bg-primary/50`.
- `text-display-large`, `text-title-medium`, `text-label-small`: The 15 [type styles](../../estilos/tipografia/index.md), with their line height and weight. And `font-brand` and `font-plain`.
- `rounded-mn-xs`, `rounded-mn-lg`, `rounded-mn-full`: The [corners](../../estilos/formas/index.md): `none`, `xs`, `sm`, `md`, `lg`, `lg-inc`, `xl`, `xl-inc`, `xxl` and `full`.
- `shadow-mn-1`, `shadow-mn-5`: The five levels of [shadow](../../estilos/elevacion/index.md).
- `medium:`, `expanded:`, `large:`, `extra-large:`: The window sizes of Material: from 600, 840, 1200 and 1600 px. The other way round, `max-medium:`.
- `ease-mn-spatial`, `duration-mn-spatial`: The [springs](../../estilos/movimiento/index.md), always in pairs. Also `-spatial-fast`, `-spatial-slow` and the same ones with `effects`.

## Dark mode

The colors change on their own, so you hardly ever need `dark:`. If you use it for something else and set the mode with `data-mn-scheme`, tell Tailwind.

```css
@custom-variant dark (&:where([data-mn-scheme='dark'], [data-mn-scheme='dark'] *));
```
