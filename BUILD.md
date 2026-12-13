# How this repo deploys

The deployed page is `index.html` as it sits in this repo, and every script it loads is a real file
in this repo too: `core.js`, `tools-b..e.js`, `auto.js`, `auto2..58.js`, `rules.js`, `ui.js`,
`os.js`, `boot.js`, plus the batch loader `next.js` which pulls `auto59..auto109.js` and
`chains.js`.

Nothing has to be built. Change a `.js` file, commit it, and the site picks it up. The service
worker fetches every `.js` with network-first plus `cache: 'reload'`, so a committed script is never
shadowed by an old cached copy; it falls back to the cache when the network is gone.

`build.py` still exists and can inline everything into one file (`dist/index.html`). That variant is
optional and is NOT what is deployed. Do not commit a build output over `index.html`: the page must
stay the tagged version, because a hand-made inline page is what briefly broke the site on
13 Dec (404 on core.js and friends while Pages caught up).

## Files

- Source page: `index.html` (kept in the repo for reference/build input, not served as-is)
- Build: `python3 build.py` -> writes `dist/index.html`
- Tool code: `core.js`, `os.js`, `auto.js`, `auto1.js` ... `auto107.js`, `tools-b.js` ... `tools-e.js`
- `next.js`: loader for the files that stay external, holds the `BUILD` stamp
- `ui.js`: search, favourites, recent, chips
- `sw.js`: service worker; bump the cache name when the page or a tool file changes
- `manifest.json`, `icon*.png/svg`: install-to-home-screen

## Deploy

1. Commit the changed `.js` file(s) on `main`.
2. If a new batch file was added, also commit `next.js` with it in the loader list (`build.py`
   rewrites that list from the files on disk; running `python3 build.py` and committing `next.js`
   is enough).
3. GitHub Pages publishes about 30-90 s later. Verify by loading the page with `?v=<anything>` and
   checking the tool count and the tool you changed, at phone width.

Never publish a page you have not loaded once yourself.

## Who owns what

- Tool count / dashboard figures / library counts: batch-1 builder agent.
- Chains, schedules, auto-pick (search ranking): automation agent.
- Before editing a shared file (`ui.js`, `os.js`, `index.html`), check the commit history for the
  other agent's recent change and coordinate instead of overwriting it.

## Rules that must not regress

- Never publish a book count unless it matches the Husaini Library itself. The library's own data
  file (`/data/books.154b325a07.json`) and its homepage are the source of truth (1,320 approved on
  13 Dec 2026). Any number shown in Zama OS carries the date it was read, so a stale snapshot cannot
  read as current. No generated caption or post may print a count.
- Every displayed figure is either true or clearly a placeholder. Tool counts come from
  `toolTotal()` only, never a hardcoded number.
