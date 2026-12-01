# ehon-site

This Japanese site for the app えいごで むかしばなし えほん is served
at <https://ehon.kengblog.com/>. The app is on the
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
  zh-hant/{index,privacy,support}.html  日本故事繪本's pages, in Traditional Chinese
  img/{shelf,book-page,unlock-screen}.webp  app screenshots in the phone frames
  img/zh-hant/{shelf,book-page,unlock-screen}.webp  日本故事繪本's screenshots
  img/app-icon.webp  decorative header icon
  img/og-image.jpg   shared 1200×630 link preview image
  favicon-32.png     browser favicon
  apple-touch-icon.png  iOS Home Screen bookmark icon
  _headers        response headers for Cloudflare static assets
wrangler.jsonc    Cloudflare Worker config (static assets + custom domain)
```

## Editing the wording

When editing `public/index.html`, `public/support.html`,
`public/privacy.html`, or a page in `public/zh-hant/`, keep the page's
`<title>` and meta description in sync with its `og:title` and
`og:description`, respectively, in `<head>`. The share image shows the
Japanese app, so the `public/zh-hant/` pages have no `og:image`.

If a change affects text shown in a screenshot, replace the matching
image in `public/img/` (or `public/img/zh-hant/` for 日本故事繪本) and revise its `alt` text and dimensions in the
HTML as needed. For example, when the price changes, update the pricing
paragraph and unlock screenshot's `alt` text in `public/index.html`,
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

Both landing pages link to their app's live App Store listing:

```html
<a class="store" href="APP_STORE_URL"><img src="/img/app-store-badge-ja.svg" alt="App Storeからダウンロード" width="131" height="48"></a>
```

The button is Apple's unmodified "Download on the App Store" badge
(black, 48px tall with 12px clear space), stored locally as
`public/img/app-store-badge-ja.svg` and
`public/img/zh-hant/app-store-badge-zh-tw.svg` (the Traditional Chinese page
uses the second one with the alt text 在 App Store 下載). Download replacements
from <https://toolbox.marketingtools.apple.com/app-store/> and do not edit the artwork.

Add a Google Play link, and update the availability note below the
button, only once the Android app is listed.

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
