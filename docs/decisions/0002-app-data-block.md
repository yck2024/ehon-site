# 0002. App names, store links and release status live in `data/apps.json`

Date: 2026-12-06. Status: accepted.

## Context

The Europe app names are tentative (せかいの むかしばなし（仮）, 歐洲故事繪本（暫定）) and the store links do not exist yet. They appear many times on each landing page. The site is plain static HTML with no build step and no JavaScript, and that should not change.

## Decision

`data/apps.json` holds, for each of the four apps (`japan-ja`, `europe-ja`, `japan-zh`, `europe-zh`): the name, `status` (`live` or `soon`), the App Store `url`, and the badge file. It also holds the wording of the status labels per language.

`node scripts/apply-apps.mjs` writes those values into the marker comments in the two landing pages and commits the result as ordinary static HTML:

- `<!--app-name:ID-->…<!--/app-name-->` the name
- `<!--app-status:ID-->…<!--/app-status-->` the status line
- `<!--app-store:ID-->…<!--/app-store-->` the badge link, or the 近日公開 pill with a note and no link

`node scripts/apply-apps.mjs --check` exits 1 if a page is out of date. It also rejects a `live` app with no URL and a `soon` app with a URL.

Only those three spellings with a lowercase id are written. Both commands stop with the page and line, writing neither page, when a landing page carries a comment they cannot write that names `name`/`status`/`store` after `app` (any case, optionally spaced or slashed, so `<!--appname:ID-->`, `<!-- app_name:ID-->` and `<!--APP-NAME:ID-->` all count): an opener with no close comment of its own, or one whose body runs into the next app comment. A misspelling that loses those letters (`<!--ap-name:ID-->`) is not detected, and ordinary page comments are left alone.

To release the Europe app: set `status` to `live`, fill in `url`, run the script. To rename it: change `name`, run the script.

## Alternatives rejected

- Filling the values in the browser with JavaScript: the page would be empty without it, and the data would be duplicated in the HTML.
- A template directory built into `public/`: adds the build step the site avoids.

## Limits

Names inside `<title>`, `<meta>` and `alt` attributes cannot hold comments, so they are not generated. They name only the live apps, which are final.
