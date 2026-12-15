# ehon-site

This site is the how-to-use page for two picture-book series, each with a
Japan app and a Taiwan app: eight Japanese tales (live) and eight European
tales (now on the App Store as えいごで せかいの むかしばなし in Japan and 歐洲故事繪本 in Taiwan). Each landing page shows
both series. The Japanese pages are served at <https://ehon.kengblog.com/> and
describe the live app えいごで むかしばなし えほん, which is on the
[Japan App Store](https://apps.apple.com/jp/app/id6837913472). Use its
[privacy policy](https://ehon.kengblog.com/privacy) and
[support page](https://ehon.kengblog.com/support) URLs for the App Store listing.

The Taiwan app 日本故事繪本 has its own Traditional Chinese pages: a
landing page at <https://ehon.kengblog.com/zh-hant/>, linking to its
[Taiwan App Store](https://apps.apple.com/tw/app/id6839874512) listing,
and <https://ehon.kengblog.com/zh-hant/privacy> and
<https://ehon.kengblog.com/zh-hant/support> for that listing.
A 繁體中文 link at the top of the Japanese landing, privacy and support
pages leads to them, and a 日本語 link on the Traditional Chinese landing
page leads back.

It is a plain static site: no framework, no build step, no trackers,
no web fonts.

```
public/
  index.html      landing page
  privacy.html    privacy policy
  support.html    support page
  zh-hant/{index,privacy,support}.html  the Traditional Chinese pages
  img/{shelf,book-page,unlock-screen}.webp  app screenshots in the phone frames
  img/zh-hant/{shelf,book-page,unlock-screen}.webp  日本故事繪本's screenshots
  img/books/{japan,europe}/*.webp  the 16 book covers, 384×256, both languages
  img/app-icon.webp  decorative header icon
  img/og-image.jpg   shared 1200×630 link preview image
  favicon-32.png     browser favicon
  apple-touch-icon.png  iOS Home Screen bookmark icon
  _headers        response headers for Cloudflare static assets
wrangler.jsonc    Cloudflare Worker config (static assets + custom domain)
data/apps.json    app names, App Store links and release status
scripts/apply-apps.mjs  writes data/apps.json into the landing pages
scripts/apply-apps.test.mjs  tests for that script
docs/decisions/   why the site is the way it is (see its README)
```

## App names and store links

Each app's name, App Store link and release status are in `data/apps.json`;
the landing pages carry them between marker comments, `<!--app-name:ID-->`,
`<!--app-status:ID-->` and `<!--app-store:ID-->`, each closed by
`<!--/app-name-->`, `<!--/app-status-->` or `<!--/app-store-->`. After editing
the data, run `node scripts/apply-apps.mjs` (`--check` only reports whether the
pages are up to date). Both stop, reporting the page and line and writing
neither page, when a landing page carries a comment the script cannot write that
names `name`/`status`/`store` after `app` (any case, optionally spaced or
slashed, so `<!--appname:ID-->`, `<!-- app_name:ID-->` and `<!--APP-NAME:ID-->`
all count): an opener with no close comment of its own, or one whose body runs
into the next app comment. A misspelling that loses those letters
(`<!--ap-name:ID-->`) is not detected. Any other comment is left alone, so
prose comments must avoid naming one of the three right after `app`.

To release the Europe apps, set `status` to `live`, fill in `url`, and run it:
the 近日公開 note becomes the badge. Then also update by hand what the script
does not write: the `<title>`, description and share image (they describe the
live app); the pricing paragraph and the FAQ answer that say when the Europe
apps will be available (the まだ公開していません / 還沒有上架 answer and the
price note, in `public/index.html` and `public/zh-hant/index.html`); and the
privacy and support pages (see [the decisions](docs/decisions/README.md)).

Covers come from the app project's `series/japan-ehon` and `series/europe-ehon`
images, exported at 384×256 WebP. `node --test scripts/apply-apps.test.mjs`
checks the generator against a throwaway copy of the pages.

## Editing the wording

When editing `public/index.html`, `public/support.html`,
`public/privacy.html`, or a page in `public/zh-hant/`, keep the page's
`<title>` and meta description in sync with its `og:title` and
`og:description`, respectively, in `<head>`. The share image shows the
Japanese app, so the `public/zh-hant/` pages have no `og:image`.

If a change affects text shown in a screenshot, replace the matching
image in `public/img/` (or `public/img/zh-hant/` for 日本故事繪本) and revise its
`alt` text and dimensions in the HTML as needed. For example, when the price
changes, update the pricing paragraph and unlock screenshot's `alt` text in
`public/index.html`,
replace `public/img/unlock-screen.webp` and `public/img/og-image.jpg`,
and update `og:image:alt` on all three pages: `public/index.html`,
`public/support.html`, and `public/privacy.html`.

Keep the public policy in `public/privacy.html` and the in-app policy
consistent with the app's actual behavior. Do the same for
`public/zh-hant/privacy.html` and 日本故事繪本's app, and keep its button
labels and price in `public/zh-hant/index.html` and
`public/zh-hant/support.html` matching that app. Use
the email address from `public/support.html` as the public contact
instead of the App Store listing, on the Traditional Chinese pages too.
Each landing page footer links to its app's privacy policy and support
page; each of those pages links to the other in its footer, and the
Traditional Chinese ones also link back to their landing page.

Each landing page links to its app's listing through Apple's localized
“Download on the App Store” badge, or shows the 近日公開 / 即將推出 note while
the app is unreleased. The badge file and its `alt` text come from
`data/apps.json` (`badge`, and `badgeAlt` under `labels`), so change them there
and re-run the script rather than editing the HTML. To replace the artwork,
download the black badge for the page's language from
<https://toolbox.marketingtools.apple.com/app-store/> and do not edit the SVG.
Keep each page's localized Apple trademark credit in its footer.

Add a Google Play link, and update the Android line under the badges, only
once the Android app is listed. The status line above it is generated from
`status` in `data/apps.json`.

The header icon, browser favicon, iOS Home Screen icon, and share card
use the Japanese app's icon (`AppIcon-1024.png` in the app project); the
Traditional Chinese pages share the first three (日本故事繪本 uses the
same icon art). When that app icon
changes, refresh all four assets.

## Preview locally

```sh
npx wrangler@4 dev
```

Then open <http://localhost:8787/>. A basic static file server pointed at
`public/` can preview both landing pages, but the privacy and support
pages require Wrangler or another server that serves `.html` files at
extensionless URLs.

## Publish

Publishing uses a Cloudflare Worker with static assets. `wrangler.jsonc`
points the Worker at `./public` and attaches it to `ehon.kengblog.com` as a
custom domain, so Cloudflare creates the DNS record and certificate on the
first deploy. The `kengblog.com` zone must be in the same Cloudflare
account.

```sh
npx wrangler@4 login     # once, opens the browser
npx wrangler@4 deploy
```

After deploying, open both landing pages, both privacy policies, and both
support pages at their public URLs above.
