# 0001. One landing page per language shows both series

Date: 2026-12-06. Status: accepted.

## Context

The site was the how-to-use page for one app per country: えいごで むかしばなし えほん (Japan) and 日本故事繪本 (Taiwan), each with the same eight Japanese tales. A second series of eight European tales is getting the same two apps (a Japan version and a Taiwan version). It is not in the App Store yet, and its names are tentative. *(Update 2026-12-16: both Europe apps are live with their official names, so the cards show the App Store badge instead of the 近日公開 / 即將推出 note.)*

## Decision

- `/` (Japanese) and `/zh-hant/` (Traditional Chinese) each show both series in one `#apps` section: one card per app, with its eight book covers and either the App Store badge or a 近日公開 / 即將推出 note.
- The how-to steps, the pricing section and the FAQ stay on the same page and say which app a detail belongs to. The anchors `#howto` and `#price` stay, because the support page links to `/#howto` and the how-to steps link to `#price`.
- Covers are the real cover art from the app project, exported at 384×256 WebP into `public/img/books/{japan,europe}/` and shared by both languages.
- The header brand is a series-neutral label with the existing app icon (むかしばなし えほん, 故事繪本), because the page no longer belongs to one app.

## Why not a page per series

The Japan and Taiwan apps share how-to-use content, and a parent comparing them wants both on one screen. Separate pages would duplicate the how-to and need their own privacy and support links, for an app that is not released.

## Consequences

- Privacy and support pages are unchanged except that the Traditional Chinese footer link says 首頁 rather than naming one app. They describe only the two apps that are live. The Europe apps need their own policy and support wording, or a reviewed change to these pages, before they are listed; that is a legal-wording decision and was not made here.
- The `<title>`, meta description and share image still describe the live app. Update them when the Europe app is released.
