# Contributing

Bugs and ideas go in the [issues](https://github.com/moni-spa/ui/issues). Before a large change, open one to talk about it.

## Setting up

You need [Bun](https://bun.sh), in the version that `package.json` says.

```bash
bun install
bunx playwright install chromium firefox webkit
bun run build
bun run dev      # the docs, at http://localhost:4321
```

## Where things are

- `packages/core`: the CSS (`src/styles`) and the behaviors (`src/enhancers`, `src/forms`, `src/overlays`).
- `packages/elements`: the tags (`src/elements`) and what React and Vue share (`src/frameworks`).
- `packages/react`, `packages/vue`, `packages/theme`, `packages/icons` and `packages/cli`: the other packages.
- `docs/src`: the docs. The build writes `docs/assets` and the pages next to it.
- `scripts`: the build, the generators and the checks.
- `tests`: the unit tests. The browser ones are in `scripts/browser-checks`.

## Checks

| Command | What it looks at |
| --- | --- |
| `bun run typecheck` | The types |
| `bun run test` | The unit tests |
| `bun run test:browsers` | The behaviors in Chromium, Firefox and WebKit |
| `bun run check:a11y` | The WCAG 2.2 A and AA rules, also with forced colors |
| `bun run size` | That nothing weighs more than its limit |
| `bun run check:heap` | That nothing stays in memory when a component goes away |
| `bun run check:samples` | That the samples in the docs use names that exist |
| `bun run check:node` | That the packages and the CLI load in Node |
| `bun run check:rules` | Rules of the code, such as not using `innerHTML` or `!important` |

Part of the code is generated. If you change the shapes, the springs, the themes, the tags or the comments of a component, run `bun run generate` and include what it writes.

## Rules of the API

1. A piece has one name: `.mn-x`, `<mn-x>`, `enhanceX(element, options?)`, and `X` in React and Vue.
2. Every option that is not a function or an object can be written in HTML as `data-mn-<option>`, with the same default everywhere.
3. Callbacks are called `on<Event>` and get the same as `event.detail`. `input` is each step, and `change`, the final value.
4. Every `enhanceX()` and `installX()` returns how to undo what it did.
5. What can be chosen always uses `selectable`, `multiple`, `selectionRequired`, `name`, `value` and `values`.
6. Sizes are `xs`, `s`, `m`, `l` and `xl`; windows, `compact`, `medium`, `expanded`, `large` and `extra-large`.
7. Public variables are `--mn-*`. The ones that start with `--_` are internal, and are not in the samples.
8. What the packages share goes in `@moni-labs/ui/internal`, which can change in any version.
9. What is disabled keeps the focus, does nothing when pressed, and can be told apart with forced colors.
10. The packages do not use `innerHTML`, `eval`, or inline styles that break a strict security policy.

## Before sending a change

- Compare the component with the official [Material Design 3](https://m3.material.io) guide.
- Add or change its test, and its page in the docs in Spanish and English, with short sentences.
- Run `bun run build`, `bun run typecheck`, `bun run test` and `bun run test:browsers`.
- Write what people who use the library will notice in [CHANGELOG.md](CHANGELOG.md).
- Name commits as in [Conventional Commits](https://www.conventionalcommits.org): `fix(carousel): …`.
