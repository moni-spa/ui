# Changelog

The format is that of [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [SemVer](https://semver.org).

## 1.0.2 - 2027-01-02

### Fixed

- Chips with a hidden or state-bound leading icon (`[hidden]`, `[data-mn-when="on"]`) now keep their expected leading padding and show the selected checkmark.

### Changed

- Updated the documentation (and the text docs bundled in `@moni-labs/ui`): redesigned Home, Get Started and Styles pages, persistent component hero across tabs with synchronized autoplay, removed the Lab tool, and focused the Workbench on component stories and viewport audits.

## 1.0.1 - 2026-12-31

### Changed

- The code is now at [moni-spa/ui](https://github.com/moni-spa/ui), and the packages link to it.
- The license is in the name of Moni SPA. It is still MIT.

The components do not change.

## 1.0.0 - 2026-12-31

The first version on npm:

- Material Design 3 Expressive in CSS that works without JavaScript, with behaviors that are added when they are needed.
- 23 `<mn-*>` tags with no shadow DOM, which take part in forms.
- Components for React 18 and 19 and for Vue 3.5, with server rendering.
- Themes from one color or a photo: 61 roles, light and dark, 3 levels of contrast and 9 variants.
- The official springs, and 35 shapes that turn into one another.
- Form validation, masks, a date field, data tables and a command palette.
- Icons as SVG, and a loader for the rest of Material Symbols.
- `moni-ui`, a command to start a project, add components, make themes and check the setup.
- Data for editors: tags, attributes, classes and variables are completed as you type.
- Docs in English and Spanish, also as text for AI assistants.
