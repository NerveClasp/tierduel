# tierduel

Binary Comparison + Tier List helper/builder.

Add items, answer "which one is better?" for pairs of them, and watch a tier list (S–D) build itself.
Lists are stored in your browser's localStorage; nothing leaves your machine.

- Multiple lists, each with its own items and results
- Paste several lines into the item field to add many items at once
- Keyboard: `←` / `→` pick, `↓` skip, `Ctrl+Z` undo
- English and Ukrainian UI (`?lang=uk` works for links)

## Development

```sh
yarn            # install
yarn dev        # start dev server
yarn run check  # type-check (note: plain `yarn check` is a built-in yarn command)
yarn test       # unit tests
yarn build      # static build to build/ (deployed to GitHub Pages on push to `default`)
```
