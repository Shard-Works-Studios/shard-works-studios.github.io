# Shard Works Studios — Official Downloads

Live site: https://shard-works-studios.github.io

A single, static page for everything Shard Works Studios ships:

- **Shardscape: Living World** — browser RPG, played in the browser on Spawn with zero download.
- **Shard City Stories: Neon Lights** — solo story game, played in the browser on Spawn.
- **Shardzone** — battle royale in development; playtesters wanted.
- **Shardfall (Alpha-In Development)** — painterly fantasy MMO-lite; Windows and Linux launcher.
- **Off-Brand Studio** — lightweight Rust live broadcaster for Linux (Windows and macOS coming soon). Website: [offbrandstreamertools.stream](https://offbrandstreamertools.stream) — multistreaming tools with combined chat, TTS, overlays, and chargeback-protected tips across Kick, Rumble, Twitch, YouTube & X.
- **OBSTcut** — browser-based video editor; source at [MattDank3eyes/openreel-video](https://github.com/MattDank3eyes/openreel-video).

## How it works

- Plain HTML, CSS and JavaScript. No build step, no framework, no server.
- On page load, `app.js` asks the public GitHub Releases API for each product's releases and picks the newest published release that has a matching download (pre-releases such as `broadcaster-alpha-*` are included). It fills in the direct download buttons, version, date, file size and SHA-256 checksum.
- The HTML already contains direct links to the release that was current when the page was published, so downloads still work if JavaScript is off or GitHub rate-limits the visitor. The "All releases" links always lead to the full release list.
- Windows (`.exe`/`.msi`) and macOS (`.dmg`/`.pkg`) buttons for Off-Brand Studio appear automatically once those files are attached to a release.

## Adding or changing a product

Edit the `PRODUCTS` list at the top of `app.js` and add a card with the same `data-product` id in `index.html`. Only list **public** release repositories.

## Hosting

GitHub Pages, deployed from the `main` branch, root folder (`/`). `.nojekyll` turns off Jekyll processing.
