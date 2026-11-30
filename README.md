# workspaces-4-foxfire

Features workspaces for Firefox similar to Opera's, accessed via keyboard shortcuts, persistent across restarts.


## Operation

- `alt + 1-9` - change current workspace
- `alt + g` - merge and reset all workspaces


## Recommendation

Change that closing the last tab automatically closes the window
- in the search bar, enter `about:config`
- there, search for `browser.tabs.closeWindowWithLastTab`
- set it to `false`, by double clicking `true`


## Development

This project is written in TypeScript. The JavaScript files required by Firefox are generated during the build process and are not committed to the repository.

To build the extension:

```bash
npm install
npm run build
```

After building, load the generated extension directory in Firefox via `about:debugging` → This Firefox → Load Temporary Add-on.


## Other Notes

Absolutely no data is collected, hence neither shared nor sold.

The plugin is open-source, so feel free to validate its behaviour.
