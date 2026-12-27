<h1 align="center"><a href="https://github.com/avslyv/artemio">Artёmio</a> Website</h1>
<p align="center">
  <strong><a href="https://avslyv.github.io/getartemio/">Website</a></strong> ·
  <strong><a href="https://avslyv.github.io/getartemio/guide/">Guide</a></strong> ·
  <strong><a href="https://github.com/avslyv/artemio">App repository</a></strong><br>
  <strong>English</strong> · <a href="README.ru.md" lang="ru">Русский</a>
</p>

This repository contains the static landing page and user guide for Artёmio. The English pages are at `/` and `/guide/`, and the Russian pages are at `/ru/` and `/ru/guide/`. The EN/RU switch preserves the section link in the URL. Both guides include a table of contents and local search.

If macOS blocks Artёmio, see [First launch on macOS](https://avslyv.github.io/getartemio/guide/#first-launch-on-macos).

## Local preview

Run the following command from the website repository root. You can preview the generated pages without Node.js.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the [English](http://127.0.0.1:8000/) or [Russian](http://127.0.0.1:8000/ru/) version. You can also open `index.html` directly in your browser.

## Rebuild from the app repository

The build requires Node.js 22.12+ and npm. By default, it looks for the app source in the adjacent `../artemio` directory.

```sh
npm ci
npm run build
npm test
```

If the app is elsewhere, run `npm run build -- /path/to/artemio`. The build reads both app READMEs, copies media and license notices, and generates four HTML files and [sitemap.xml](sitemap.xml). It leaves the app source unchanged.

- `scripts/landing.mjs` contains the landing page copy in both languages, platform instructions, and demo markup. When app features change, update the copy alongside the app READMEs.
- `scripts/shared.mjs` defines the shared page layout, links, and metadata.
- `scripts/build.mjs` builds the guide from the app’s `README.md` and `README.ru.md`. It adds the chapters from `docs/releases.md` and `docs/prompts.md` in English and their `-ru.md` counterparts in Russian. It matches headings by order and level. Links to unpublished app files appear as paths in the source tree.
- `site.js` handles animations, navigation, search, and platform selection. Short demos loop when visible and motion is enabled. The interview plays on request. Its chapter times live in `scripts/landing.mjs`. When replacing the videos, update the matching `interview.webp` and `interview-en.webp` posters in `assets/media/`. Styles live in `styles.css` and `guide.css`.
- `npm test` checks local links, anchors, language switching, demos, page metadata, and the sitemap.

For GitHub Pages, publish from the root of `main` and commit the generated pages, `sitemap.xml`, assets, and `.nojekyll`. The build uses `siteUrl` in `scripts/shared.mjs` for the canonical URLs, language alternates, Open Graph metadata, and sitemap. Navigation and asset paths stay relative for local previews.

## Assets and licenses

See the [copyright notice](assets/notices/copyright.txt), [AGPL-3.0-only license](assets/notices/AGPL-3.0.txt), and [third-party notices](assets/notices/third-party.txt) for details about Artёmio assets and their use. The Geist font is distributed under the [OFL](assets/fonts/OFL.txt). Service icons come from [Lobe Icons](https://github.com/lobehub/lobe-icons) version 1.107.0 under the [MIT license](assets/providers/LICENSE.txt).
