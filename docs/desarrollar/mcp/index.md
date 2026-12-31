# Editors and assistants

Let your editor complete the names, and your AI assistant know how to use them.

## VS Code

With this setting in your project it completes the tags, the attributes and their values, and explains each one when you point at it.

**.vscode/settings.json**

```json
{
  "html.customData": [
    "./node_modules/@moni-labs/ui/dist/html-custom-data.json",
    "./node_modules/@moni-labs/ui-elements/dist/html-custom-data.json"
  ],
  "css.customData": ["./node_modules/@moni-labs/ui/dist/css-custom-data.json"]
}
```

> React and Vue do not need it: the types of the components already complete everything.

## The variables, in VS Code

Inside `var()` it takes an extension, [CSS Variable Autocomplete](https://marketplace.visualstudio.com/items?itemName=vunguyentuan.vscode-css-variables), and telling it where they are:

**.vscode/settings.json**

```json
{
  "cssVariables.lookupFiles": [
    "**/*.css",
    "node_modules/@moni-labs/ui/dist/styles/tokens.min.css"
  ]
}
```

## Other editors

### WebStorm, PhpStorm…

There is nothing to do: with the packages installed they complete the tags, the attributes, the classes and the variables.

### The rest

The ones that understand `custom-elements.json`, the common format for tags, find it in the `package.json` of `@moni-labs/ui-elements`.

## Your AI assistant

All these docs also come as text inside `@moni-labs/ui`, always of the version that you have installed. Tell your assistant so in the file that it reads: `AGENTS.md`, `CLAUDE.md`…

**AGENTS.md**

```md
## Interface

This project uses the Moni UI components.
Before you write or change an interface:

1. Read `node_modules/@moni-labs/ui/dist/docs/llms.txt`.
   It lists every component and guide, one file each.
2. Open the file of each component that you are going to use,
   and start from its markup.
3. Use only the classes, attributes and props that are written there.
```

- `llms.txt`: The index: what Moni UI is, how to install it, and one line for each page. Open it
- `llms-full.txt`: Every page in one single file, to upload it to a project of your assistant. Open it
- `index.md`: Each page has its text beside it: the one of the buttons.
