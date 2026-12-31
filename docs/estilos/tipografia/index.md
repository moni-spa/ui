# Typography

A scale of fifteen sizes so every text weighs what it should.

## Hierarchy

Label, headline, lead and text: four sizes are enough for an article.

## The scale

Type your text and see it in all fifteen sizes.

- Display Large 3.5625rem (57px) / 64px w400 · -0.015625rem · brand `.mn-display-large`
- Display Medium 2.8125rem (45px) / 52px w400 · 0rem · brand `.mn-display-medium`
- Display Small 2.25rem (36px) / 44px w400 · 0rem · brand `.mn-display-small`
- Headline Large 2rem (32px) / 40px w400 · 0rem · brand `.mn-headline-large`
- Headline Medium 1.75rem (28px) / 36px w400 · 0rem · brand `.mn-headline-medium`
- Headline Small 1.5rem (24px) / 32px w400 · 0rem · brand `.mn-headline-small`
- Title Large 1.375rem (22px) / 28px w400 · 0rem · brand `.mn-title-large`
- Title Medium 1rem (16px) / 24px w500 · 0.009375rem · plain `.mn-title-medium`
- Title Small 0.875rem (14px) / 20px w500 · 0.00625rem · plain `.mn-title-small`
- Body Large 1rem (16px) / 24px w400 · 0.03125rem · plain `.mn-body-large`
- Body Medium 0.875rem (14px) / 20px w400 · 0.015625rem · plain `.mn-body-medium`
- Body Small 0.75rem (12px) / 16px w400 · 0.025rem · plain `.mn-body-small`
- Label Large 0.875rem (14px) / 20px w500 · 0.00625rem · plain `.mn-label-large`
- Label Medium 0.75rem (12px) / 16px w500 · 0.03125rem · plain `.mn-label-medium`
- Label Small 0.6875rem (11px) / 16px w500 · 0.03125rem · plain `.mn-label-small`

## Changing the typeface

Load the font you want in your page and say its name here. Otherwise it uses Google Sans Flex, Roboto Flex or Roboto, the first one the device has.

```css
:root {
  --mn-font-brand: 'Fraunces', serif;
  --mn-font-plain: 'Inter', sans-serif;
}
```

- `--mn-font-brand` (`font`): The one of headlines, from `title-large` to `display-large`.
- `--mn-font-plain` (`font`): The one of text and labels.
- `--mn-font-mono` (`font`): The one of code.
- `--mn-type-body-large-size` (`length`): Each style can be changed on its own. They end in `-size`, `-line-height`, `-tracking`, `-weight` and `-emphasized-weight`.
- `.mn-emphasized` (`class`): Next to a style. The same size, with more weight.
- `.mn-type-round` (`class`): Rounded letters, when the font is Google Sans Flex.
- `.mn-type-expressive` (`class`): With a variable font, sets its width, its grade, its roundness and its slant with `--mn-font-wdth`, `--mn-font-grad`, `--mn-font-rond` and `--mn-font-slnt`.
- `.mn-prose` (`class`): A text in plain HTML: its headings, paragraphs, lists, tables and quotes take their style.
- `data-mn-script-height` (`"small" | "medium" | "large" | "extra-large"`): The line height that each script needs. It is set from the `lang` of the page, or of a part of it: Arabic, Chinese or Hindi are taller, and Urdu even more.

## Text helpers

Figures that line up and text that stops in time. Press one to copy its class.

```html
<!-- Figures of the same width -->
<span class="mn-tabular-nums">€48.00</span>

<!-- One line, with an ellipsis -->
<p class="mn-truncate">Return tickets to Lisbon</p>

<!-- Three lines at most -->
<p class="mn-line-clamp" style="--mn-line-clamp: 3">The studio opens Tuesday to Saturday...</p>

<!-- Without the gap above and below the letters -->
<h2 class="mn-headline-medium mn-text-trim">Lisbon</h2>

<!-- A headline that grows with the window -->
<h1 class="mn-display-fluid">Safe travels</h1>
```

## A whole article

With `.mn-prose`, plain HTML takes the type, the colors and the spacing. What has a class of its own does not change.

```html
<article class="mn-prose">
  <h1>A studio open to the street</h1>
  <p>Bruma began in a garage, with a borrowed wheel.</p>
  <figure>
    <img src="/vases.webp" alt="White vases on a table">
    <figcaption>Vases fresh out of the kiln.</figcaption>
  </figure>

  <h2>How a piece is fired</h2>
  <ol>
    <li>It dries for a week.</li>
    <li>It spends eight hours in the kiln.</li>
  </ol>
  <blockquote>Clay teaches you to wait.</blockquote>
</article>
```
