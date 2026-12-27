import { hash } from 'node:crypto'
import { readFileSync } from 'node:fs'

export const siteUrl = 'https://avslyv.github.io/getartemio/'

export function pagePath(ru, guide = false) {
  return (ru ? 'ru/' : '') + (guide ? 'guide/' : '')
}

function versioned(file) {
  const contents = readFileSync(new URL('../' + file, import.meta.url))
  return file + '?v=' + hash('sha256', contents).slice(0, 12)
}

const paths = {
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  up: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  external: '<path d="M6 18 18 6M6 6h12v12"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  menu: '<path d="M3 7h18M3 17h18"/>',
  book: '<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
  audio: '<path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/>',
  'open-source': '<path fill="currentColor" d="M7.5 20.5a9.6 9.6 0 1 1 9 0l-2.1-4a5.1 5.1 0 1 0-4.8 0Z"/>',
  folder: '<path d="M2 7V5a1 1 0 0 1 1-1h6l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7Zm0 3h20"/>',
  nodes: '<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="16" width="7" height="6" rx="1"/><rect x="15" y="16" width="7" height="6" rx="1"/><path d="M12 7v4m-7 5v-5h14v5"/>',
  infinity: '<path d="M6.5 7C10.5 7 13.5 17 17.5 17a5 5 0 0 0 0-10C13.5 7 10.5 17 6.5 17a5 5 0 0 1 0-10Z"/>',
  laptop: '<path d="M4 16V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10M4 16h16l2 3a1 1 0 0 1-.85 1.5H2.85A1 1 0 0 1 2 19Z"/>',
  api: '<path d="M4 5V4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v1M4 19v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1M2 15.5l2.5-7h1l2.5 7M3 13h4m4 2.5v-7h2.5a2 2 0 0 1 0 4H11m7.5-4H22m-1.75 0v7m-1.75 0H22"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  play: '<path d="M7 4v16l13-8Z" fill="currentColor"/>',
}

export function icon(name, size = 20) {
  return `<svg class="icon icon-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`
}

export function interviewVideo(media, ru) {
  const file = media + (ru ? 'interview' : 'interview-en')
  const label = ru ? 'Собеседование с Artёmio. Python и проектирование Uber' : 'Interview with Artёmio. Python and Uber system design'
  return `<div class="interview-player">
          <video id="interview-video" controls muted playsinline preload="none" width="1200" height="1500" aria-label="${label}" poster="${file}.webp" src="${file}.mp4">${label}</video>
          <button type="button" class="interview-play" hidden aria-controls="interview-video" aria-label="${ru ? 'Смотреть собеседование' : 'Play interview'}">${icon('play', 28)}</button>
        </div>`
}

export function layout({ ru, guide, canonical, content, description: summary }) {
  const t = (en, russian) => ru ? russian : en
  const lang = t('en', 'ru')
  const root = (guide ? '../' : '') + (ru ? '../' : '') || './'
  const home = guide ? '../' : ''
  const docs = guide ? '#top' : './guide/'
  const other = root + pagePath(!ru, guide)
  const title = guide ? t('Artёmio guide', 'Руководство Artёmio')
    : t('Artёmio — AI for meetings, interviews and project work', 'Artёmio — ИИ-помощник для встреч, собеседований и работы')
  const description = summary ? summary.replaceAll('&', '&amp;').replaceAll('"', '&quot;') : t(
    'Free desktop assistant for macOS, Windows and Linux. Transcribe calls and get answers from your code and documents with Codex, Claude Code or local models.',
    'Бесплатный помощник для macOS, Windows и Linux. Расшифровывает встречи и ищет ответы в коде и документах с помощью Codex, Claude Code или локальных моделей.'
  )
  const brand = `<a class="brand" href="${home || '#top'}"><img width="46" height="46" src="${root}assets/artemio.png" alt="">Artёmio</a>`
  const nav = [
    ['features', t('Features', 'Возможности')], ['demos', t('Demos', 'Демо')],
    ['interviews', t('Interview', 'Интервью')],
    ['models', t('Models', 'Модели')], ['start', t('Quick start', 'Быстрый старт')]
  ].map(([id, name]) => `<a href="${home}#${id}">${name}</a>`).join('\n        ')
  const docLink = guide ? `<a class="button small" href="${home}">${t('Home', 'Главная')} ${icon('external',16)}</a>`
    : `<a class="button small" href="${docs}">${icon('book',17)} ${t('Docs', 'Справка')}</a>`
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#fafaff">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${siteUrl}assets/media/banner-${lang}.png">
  <link rel="canonical" href="${canonical}">
  <link rel="alternate" hreflang="en" href="${siteUrl}${pagePath(false, guide)}">
  <link rel="alternate" hreflang="ru" href="${siteUrl}${pagePath(true, guide)}">
  <link rel="icon" type="image/png" href="${root}assets/artemio.png">
  <link rel="preload" href="${root}assets/fonts/geist-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${root}${versioned('styles.css')}">
  ${guide ? `<link rel="stylesheet" href="${root}${versioned('guide.css')}">` : ''}
  <script defer src="${root}${versioned('site.js')}"></script>
</head>
<body id="top" class="${guide ? 'guide' : 'landing'}">
  <a class="skip" href="#main">${t('Skip to content', 'К содержанию')}</a>
  <header class="header">
    <div class="wrap header-inner">
      ${brand}
      <nav id="navigation" aria-label="${t('Main', 'Основное меню')}">
        ${nav}
        ${docLink}
      </nav>
      <div class="tools">
        <div class="locale" role="group" aria-label="${t('Language', 'Язык')}">
          ${['en','ru'].map(code => `<a lang="${code}" hreflang="${code}" aria-label="${code === 'en' ? 'English' : 'Русский'}" ${code === lang ? 'aria-current="page" href="#top"' : `href="${other}" data-switch`}>${code.toUpperCase()}</a>`).join('')}
        </div>
        ${docLink}
        <button type="button" class="menu" aria-label="${t('Menu', 'Меню')}" aria-controls="navigation" aria-expanded="false">${icon('menu',23)}${icon('close',23)}</button>
      </div>
    </div>
  </header>
  <main id="main">
    ${content}
  </main>
  <footer>
    <div class="wrap foot">
      ${brand}
      <div><a href="${guide ? '' : docs}#licensing">Artёmio · AGPL-3.0-only</a>
      <small>© 2026 Artem Vasilyev</small></div>
      <a href="${docs}">${t('Documentation', 'Документация')}</a>
      <a href="${guide ? '' : docs}#data-and-account-usage">${t('Data &amp; privacy', 'Данные и приватность')}</a>
      <a href="#top" class="to-top" aria-label="${t('Back to top', 'Наверх')}">${icon('up')}</a>
    </div>
  </footer>
</body>
</html>
`
}
