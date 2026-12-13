# How this repo builds and deploys

`index.html` **on the deployed branch is the built page**, not the source. It is ~260 KB because
`build.py` inlines most of the JavaScript into it. Do not hand-edit it and do not commit the source
`index.html` over it: the source page loads `core.js`, `os.js`, `auto.js` as separate files that do
not exist in the published layout, so committing it as-is breaks the live site.

## Files

- Source page: `index.html` (kept in the repo for reference/build input, not served as-is)
- Build: `python3 build.py` -> writes `dist/index.html`
- Tool code: `core.js`, `os.js`, `auto.js`, `auto1.js` ... `auto107.js`, `tools-b.js` ... `tools-e.js`
- `next.js`: loader for the files that stay external, holds the `BUILD` stamp
- `ui.js`: search, favourites, recent, chips
- `sw.js`: service worker; bump the cache name when the page or a tool file changes
- `manifest.json`, `icon*.png/svg`: install-to-home-screen

## Deploy

    python3 build.py
    cp dist/index.html index_deploy.html
    # commit index_deploy.html's contents as index.html on main
    # commit next.js if the BUILD stamp changed
    # commit any changed source .js files

GitHub Pages publishes about 30-90 s later. The page is cached per device for ~10 minutes, so a
fresh view may need `?v=<something>` or a hard reload. Verify the deployed build by fetching the
page and reading the `ui.js?v=<stamp>` hash, then check the actual text in a phone-width browser.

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
