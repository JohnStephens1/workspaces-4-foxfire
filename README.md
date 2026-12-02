# workspaces-4-foxfire

Features workspaces for Firefox similar to Opera's, accessed via keyboard shortcuts, persistent across restarts.

Available on the [**official Firefox Add-ons Store**](https://addons.mozilla.org/firefox/addon/workspaces-4-foxfire/)! Install it directly in your browser with one click - no manual downloads, building from source, or setup required.

https://github.com/user-attachments/assets/e24379cb-e1b0-45fe-9c26-10c2f0827894


## Why?

Instead of shoving 50 tabs in one window.<br>
Or constantly having 5 different browser windows open.

This extension allows you to keep one primary window, switching between workspaces as needed.

Each workspace displays and keeps track of its own tabs.<br>
Like a different window, but managed and accessed from the same one.

This allows semantic grouping of tabs in one window, with fast navigation and without visual clutter.


## Operation

- `alt + 1-9` - change current workspace
- `alt + g` - merge and reset all workspaces


## Recommendation

Change that closing the last tab automatically closes the window
1. In the search bar, enter `about:config`
2. There, search for `browser.tabs.closeWindowWithLastTab`
3. Set it to `false`, by double-clicking `true`


## Development

This project is written in TypeScript. The JavaScript files required by Firefox are generated during the build process and are not committed to the repository.

To build the extension:

```bash
npm install
npm run build
```

After building, load the generated extension directory in Firefox via `about:debugging` → This Firefox → Load Temporary Add-on.


## Development Commands

The following commands are available for development and maintenance of the extension. Run them using `npm run <command>`:

| Command | Description |
| --- | --- |
| `npm run build` | Compiles the TypeScript files into JavaScript. |
| `npm run watch` | Watches for file changes and automatically recompiles the project. |
| `npm run typecheck` | Checks TypeScript types without generating any output files. |
| `npm run firefox` | Launches the extension in Firefox using `web-ext` for local testing. |
| `npm run check` | Runs Biome to check the code for formatting and linting issues. |
| `npm run check:fix` | Runs Biome and automatically fixes formatting and linting issues where possible. |

### Examples

```bash
# Build the extension
npm run build

# Start development mode
npm run watch

# Run the extension in Firefox
npm run firefox

# Check code quality
npm run check

# Automatically fix issues
npm run check:fix
```


## Other Notes

Absolutely no data is collected, hence neither shared nor sold.

The plugin is open-source, so feel free to validate its behaviour.
