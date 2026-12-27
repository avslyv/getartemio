<h1 align="center"><a href="https://github.com/avslyv/artemio">Artёmio</a> Website</h1>
<p align="center">
  <strong><a href="https://avslyv.github.io/getartemio/">Website</a></strong> ·
  <strong><a href="https://avslyv.github.io/getartemio/guide/">Guide</a></strong> ·
  <strong><a href="https://github.com/avslyv/artemio">App repository</a></strong><br>
  <strong><img src="assets/icons/flag-gb.svg" width="21" height="14" align="absmiddle" alt="">&nbsp;English</strong> ·
  <a href="README.ru.md" lang="ru"><img src="assets/icons/flag-ru.svg" width="21" height="14" align="absmiddle" alt="">&nbsp;Русский</a>
</p>

This repository contains the static landing page and user guide for Artёmio. The English pages are at `/` and `/guide/`, and the Russian pages are at `/ru/` and `/ru/guide/`. The EN/RU switch preserves the section link in the URL. Both guides include a table of contents and local search.

## Explore Artёmio

The guide covers Artёmio 0.2.0. The badge shows the highest version in [GitHub tags](https://github.com/avslyv/artemio/tags), which can appear before the build is available. See [Releases](https://github.com/avslyv/artemio/releases) for downloads.

| I want to… | Start here |
| --- | --- |
| Watch Artёmio in action | [Technical interview with chapters](https://avslyv.github.io/getartemio/#interviews) · [Meeting notes and system design demos](https://avslyv.github.io/getartemio/#demos) |
| Install the app or run it from a terminal | [First launch on macOS](https://avslyv.github.io/getartemio/guide/#first-launch-on-macos) · [Windows](https://avslyv.github.io/getartemio/guide/#windows) · [Linux and Wayland](https://avslyv.github.io/getartemio/guide/#linux) · [CLI](https://avslyv.github.io/getartemio/guide/#terminal-controls) |
| Prepare a talk or keep notes during a call | [Teleprompter scripts](https://avslyv.github.io/getartemio/guide/#teleprompter-scripts) · [Notes and canvases](https://avslyv.github.io/getartemio/guide/#personal-notes-and-canvases) · [Meeting tracker](https://avslyv.github.io/getartemio/guide/#track-a-meeting) |
| Organize windows and find previous conversations | [Workspaces](https://avslyv.github.io/getartemio/guide/#windows-and-workspaces) · [History search and response times](https://avslyv.github.io/getartemio/guide/#project-meetings) |
| Back up or restore my data | [SQLite storage and profile transfer](https://avslyv.github.io/getartemio/guide/#local-storage-and-migration) · [Crash recovery](https://avslyv.github.io/getartemio/guide/#crash-recovery) |
| Connect project tools | [Obsidian](https://avslyv.github.io/getartemio/guide/#obsidian) · [Screen capture](https://avslyv.github.io/getartemio/guide/#recording-screenshots-and-chat) · [Background tasks and MCP](https://avslyv.github.io/getartemio/guide/#background-tasks-and-mcp) · [20 n8n workflows](https://avslyv.github.io/getartemio/guide/#20-workflows) |
| Continue on another computer | [Encrypted history sync](https://avslyv.github.io/getartemio/guide/#encrypted-history-sync) · [Run your own server](https://avslyv.github.io/getartemio/guide/#run-your-own-sync-server) · [Connect devices](https://avslyv.github.io/getartemio/guide/#connect-your-devices) · [Sync images and document text](https://avslyv.github.io/getartemio/guide/#optional-data) · [What happens to your data](https://avslyv.github.io/getartemio/guide/#how-sync-handles-your-data) |
| Check for updates | [How updates work](https://avslyv.github.io/getartemio/guide/#how-updates-work) · [How the badge picks a version](https://avslyv.github.io/getartemio/guide/#version-in-the-readme) |
| Explore the app source | [Tech stack](https://avslyv.github.io/getartemio/guide/#tech-stack) · [Repository layout](https://avslyv.github.io/getartemio/guide/#repository-layout) · [Development and tests](https://avslyv.github.io/getartemio/guide/#development-and-tests) |

## Local preview

Run the following command from the website repository root. You can preview the generated pages without Node.js.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the [English](http://127.0.0.1:8000/) or [Russian](http://127.0.0.1:8000/ru/) version. You can also open `index.html` directly in your browser.

## Rebuild from the app repository

Use Node.js 22.16+ and npm to work on the site and app together. By default, the build reads the current files in the adjacent `../artemio` directory, including uncommitted documentation changes.

```sh
npm ci
npm run build
npm test
```

If the app is elsewhere, run `npm run build -- /path/to/artemio`. The build reads both app READMEs, copies media and license notices, and generates four HTML files and [sitemap.xml](sitemap.xml). It leaves the app source unchanged.

- `scripts/landing.mjs` contains the landing page copy in both languages, platform instructions, and demo markup. When app features change, update the copy alongside the app READMEs.
- `scripts/shared.mjs` defines the shared page layout, links, and metadata.
- `scripts/build.mjs` combines the app READMEs with the meeting tools, n8n, sync, release and prompt guides in `docs/`. Both languages use the same section IDs. Keep the order and depth of headings in sync.
- Edit the sync chapters in the app repository’s `docs/sync.md` and `docs/sync.ru.md`. The build turns each README link into a link to the chapter in the same language.
- [content/](content/) contains the macOS first-launch instructions and the Russian translation of `docs/meeting-tools.md`. Review the translation when the English chapter changes.
- Both guides link to the same downloadable JSON templates. The build copies them from the app’s `src/main/n8n/workflows/` to [assets/workflows/](assets/workflows/). Edit the originals in the app.
- The app’s README splash workflow publishes `en.svg` and `ru.svg` on its `readme-splash` branch. The site builds offline. The browser replaces the text link to GitHub tags only after the image loads.
- `site.js` handles animations, navigation, search, and platform selection. Short demos loop when visible and motion is enabled. The interview plays on request. Its chapter times live in `scripts/landing.mjs`. When replacing the videos, update the matching `interview.webp` and `interview-en.webp` posters in `assets/media/`. Styles live in `styles.css` and `guide.css`.
- `npm test` checks local links, section IDs, language switching, workflow downloads, version links, demos, page metadata and the sitemap.

For GitHub Pages, publish from the root of `main` and commit the generated pages, `sitemap.xml`, assets, and `.nojekyll`. The build uses `siteUrl` in `scripts/shared.mjs` for the canonical URLs, language alternates, Open Graph metadata, and sitemap. Navigation and asset paths stay relative for local previews.

## Assets and licenses

See the [copyright notice](assets/notices/copyright.txt), [AGPL-3.0-only license](assets/notices/AGPL-3.0.txt), and [third-party notices](assets/notices/third-party.txt) for details about Artёmio assets and their use. The Geist font is distributed under the [OFL](assets/fonts/OFL.txt). Service icons come from [Lobe Icons](https://github.com/lobehub/lobe-icons) version 1.107.0 under the [MIT license](assets/providers/LICENSE.txt).
