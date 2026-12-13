# How this repo builds and deploys

`index.html` **on the deployed branch is the built page**, not the source. It is about 97 KB
because `build.py` inlines most of the JavaScript into it. The source page on disk is 10 KB and
loads `core.js`, `os.js`, `auto.js` and the batch files as separate tags; that is the input to the
build, not what is served.

Verified 13 Dec: the live page, the live `index.html` and the repo `index.html` are byte-identical
(97,588 bytes, sha256 bf3991ec...). Trust that comparison over any GitHub API size reading, which
can lag by minutes and once told me the tagged page was deployed when it was not.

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
    # commit next.js if the loader list or BUILD stamp changed
    # commit any changed source .js files

GitHub Pages publishes about 30-90 s later and caches for 10 minutes. Verify by fetching the live
page and comparing its bytes with your `index_deploy.html`, then load it at phone width and check
the tool count and the tool you changed. Never publish a page variant you have not loaded once
yourself.

The GitHub web editor will not reliably save a file above roughly 100 KB: it times out, and twice it
committed the file without the pasted content. Always verify the committed blob hash after
publishing `index.html`.

## Rules that must not regress

- Never publish a book count unless it matches the Husaini Library itself. The library's own data
  file (`/data/books.154b325a07.json`) and its homepage are the source of truth (1,320 approved on
  13 Dec 2026). Any number shown in Zama OS carries the date it was read. No generated caption or
  post may print a count.
- Every displayed figure is either true or clearly a placeholder. Tool counts come from
  `toolTotal()` only, never a hardcoded number.
- Every `.js` request is network-first in the service worker with `cache: 'reload'`, so a committed
  script can never be shadowed by an old cached copy. Cache entries are keyed by path, without the
  `?v=` query, so the same file is stored once.
