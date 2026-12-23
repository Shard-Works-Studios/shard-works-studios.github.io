# Shard Works Studios — Official Downloads

Live site: https://shard-works-studios.github.io

A single, static page for everything Shard Works Studios ships:

- **Off-Brand Studio** — lightweight Rust live broadcaster for Linux (Windows and macOS coming soon).
- **Shardfall** — painterly fantasy MMO-lite; Windows and Linux launcher.
- **Shardscape: Living World** — sci-fi high-fantasy action RPG, played in the browser on Spawn (static "Play on Spawn" link, no release lookup).

## How it works

- Plain HTML, CSS and JavaScript. No build step, no framework, no server.
- On page load, `app.js` asks the public GitHub Releases API for each product's releases and picks the newest published release that has a matching download (pre-releases such as `broadcaster-alpha-*` are included). It fills in the direct download buttons, version, date, file size and SHA-256 checksum.
- The HTML already contains direct links to the release that was current when the page was published, so downloads still work if JavaScript is off or GitHub rate-limits the visitor. The "All releases" links always lead to the full release list.
- Windows (`.exe`/`.msi`) and macOS (`.dmg`/`.pkg`) buttons for Off-Brand Studio appear automatically once those files are attached to a release.

## Adding or changing a product

Edit the `PRODUCTS` list at the top of `app.js` and add a card with the same `data-product` id in `index.html`. Only list **public** release repositories.

## Hosting

GitHub Pages, deployed from the `main` branch, root folder (`/`). `.nojekyll` turns off Jekyll processing.
