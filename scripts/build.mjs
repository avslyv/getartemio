import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { marked } from 'marked'
import { parseHTML } from 'linkedom'
import { icon, interviewVideo, layout, pagePath, siteUrl } from './shared.mjs'
import { landing, platforms } from './landing.mjs'

const site = fileURLToPath(new URL('../', import.meta.url))
const app = resolve(process.argv[2] || resolve(site, '../artemio'))
const read = (file) => readFileSync(resolve(app, file), 'utf8')
const urls = []

function save(page) {
  const path = pagePath(page.ru, page.guide)
  const canonical = siteUrl + path
  const html = layout({ ...page, canonical })
  const file = resolve(site, path, 'index.html')
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, html.replace(/^[ \t]+$/gm, ''))
  urls.push(canonical)
}

const slug = text => text.trim().toLowerCase().replace(/[^\p{L}\d -]/gu, '').replace(/\s+/g, '-')

const content = file => readFileSync(resolve(site, 'content', file), 'utf8')

// Keep one set of section links for both languages. The app ships the meeting
// tools chapter in English and the detailed sync instructions in Russian.
function guideSource(ru) {
  let source = read(ru ? 'README.ru.md' : 'README.md')
  const buildHeading = ru ? '## Сборка и запуск на macOS' : '## Build and run'
  source = source.replace(buildHeading, content(ru ? 'first-launch.ru.md' : 'first-launch.md') + '\n' + buildHeading)
  const sections = ru ? [
    ['**Размер окна.', 'Окна и рабочие пространства'],
    ['**Фоновые задачи.', 'Фоновые задачи и MCP'],
    ['**KDE Plasma.', 'Команды рабочего стола и оформление'],
    ['**Мои заметки.', 'Личные заметки и холсты'],
    ['**Суфлёр.', 'Суфлёр и подготовка выступления'],
    ['<details>\n<summary><strong>Запись,', 'Запись, снимки экрана и чат']
  ] : [
    ['**Window size.', 'Windows and workspaces'],
    ['**Background tasks.', 'Background tasks and MCP'],
    ['**KDE Plasma.', 'Desktop actions and appearance'],
    ['**My notes.', 'Personal notes and canvases'],
    ['**Teleprompter.', 'Teleprompter scripts'],
    ['<details>\n<summary><strong>Recording,', 'Recording, screenshots and chat']
  ]
  for (const [start, title] of sections) {
    source = source.replace('\n' + start, '\n### ' + title + '\n\n' + start)
  }
  if (!ru) {
    source = source.replace('**Encrypted sync.**', '**[Encrypted sync](#encrypted-history-sync).**')
      .replace('Incognito chats, file attachments, drafts, project access and settings stay local.',
        'Incognito chats, drafts and project permissions stay local. Choose [optional data](#optional-data) on each device to sync images, document text or selected settings.')
  }
  const chapters = [
    ['docs/meeting-tools.md', ru ? content('meeting-tools.ru.md') : read('docs/meeting-tools.md')],
    [ru ? 'docs/n8n.ru.md' : 'docs/n8n.md'],
    ['docs/sync.ru.md', ru ? read('docs/sync.ru.md') : content('sync.md')],
    [ru ? 'docs/releases-ru.md' : 'docs/releases.md'],
    [ru ? 'docs/prompts-ru.md' : 'docs/prompts.md']
  ]
  let extra = ''
  for (const [path, chapter = read(path)] of chapters) {
    const title = chapter.match(/^# (.+)$/m)[1]
    source = source.replaceAll(`](${path})`, `](#${slug(title)})`)
    const markdown = chapter
      .replace(/^\[(Русский|English)\]\(n8n(?:\.ru)?\.md\).*$/m, '')
      .replaceAll('](../', '](')
      .replace(/\]\(README(?:\.ru)?\.md#/g, '](#')
      .replace('](release-notes.md)', '](docs/release-notes.md)')
    // Nest actual headings only. Agenda examples use # inside fenced code.
    extra += marked.parse(markdown, { walkTokens(token) {
      if (token.type === 'heading') token.depth++
    } })
  }
  const html = marked.parse(source) + extra
  return parseHTML(`<!doctype html><html><body>${html}</body></html>`).document
}

const sources = [guideSource(false), guideSource(true)]
const workflows = new Map()
for (const doc of sources) {
  for (const link of doc.querySelectorAll('a[href^="src/main/n8n/workflows/"]')) {
    const file = link.getAttribute('href')
    if (!/^src\/main\/n8n\/workflows\/[a-z0-9-]+\.json$/.test(file)) throw new Error(`Invalid n8n path: ${file}`)
    workflows.set(file, 'assets/workflows/' + file.split('/').pop())
  }
}
mkdirSync(resolve(site, 'assets/workflows'), { recursive: true })
for (const [file, dest] of workflows) copyFileSync(resolve(app, file), resolve(site, dest))

const media = new Set(sources.flatMap(document =>
  Array.from(document.body.innerHTML.matchAll(/docs\/((?:media|icons|badges)\/[\w-]+\.(?:png|webp|gif|mp4|svg))/g), m => m[1])
))
for (const name of platforms) media.add(`icons/${name.toLowerCase()}.svg`)
for (const path of media) {
  const file = resolve(site, 'assets', path)
  mkdirSync(dirname(file), { recursive: true })
  copyFileSync(resolve(app, 'docs', path), file)
}
copyFileSync(resolve(app, 'assets/artemio.png'), resolve(site, 'assets/artemio.png'))

const notices = new Map([
  ['LICENSE', 'AGPL-3.0.txt'],
  ['COPYRIGHT.md', 'copyright.txt'],
  ['THIRD_PARTY_NOTICES.md', 'third-party.txt'],
  ['src/renderer/panel/diagram-icons.LICENSE.txt', 'diagram-icons.txt'],
])
mkdirSync(resolve(site, 'assets/notices'), { recursive: true })
for (const [file, name] of notices) {
  copyFileSync(resolve(app, file), resolve(site, 'assets/notices', name))
}

const headings = sources.map(document => Array.from(document.body.querySelectorAll('h2,h3'), h => ({
  level: Number(h.localName[1]), id: slug(h.textContent), title: h.textContent
})))
if (headings[0].length !== headings[1].length || headings[0].some((h, i) => h.level !== headings[1][i].level)) {
  throw new Error('The English and Russian heading structures must match for language switching.')
}

function readme(document, ru) {
  const base = ru ? '../../' : '../'
  const home = siteUrl + pagePath(ru)
  const body = document.body
  for (const label of body.querySelectorAll('li > strong:first-child')) {
    if (label.textContent === 'Obsidian.') label.parentElement.id = 'obsidian'
  }
  const storage = ru ? 'Локальные данные и перенос истории' : 'Local storage and migration'
  for (const summary of body.querySelectorAll('summary')) {
    if (summary.textContent === storage) summary.id = 'local-storage-and-migration'
  }
  const titles = headings[Number(ru)]
  const ids = new Map(titles.map(({id}, i) => {
    const anchor = headings[0][i].id
    return [id, anchor === 'preparing-a-release-for-a-separate-feed' ? 'preparing-a-release' : anchor]
  }))
  for (const h of body.querySelectorAll('h2,h3')) h.id = ids.get(slug(h.textContent))
  for (const el of body.querySelectorAll('[align],[valign],[width]')) {
    el.removeAttribute('align')
    el.removeAttribute('valign')
    if (el.localName !== 'img') el.removeAttribute('width')
  }
  // The site already has a brand, language toggle and a full table of contents.
  body.querySelector('h1').remove()
  body.querySelector('img[src="assets/artemio.png"]').parentElement.remove()
  // Keep the project links that share a paragraph with the README language switch.
  const languages = body.querySelector('a[lang]').parentElement
  const links = document.createElement('nav')
  links.className = 'guide-links'
  links.setAttribute('aria-label', ru ? 'Ссылки проекта' : 'Project links')
  links.append(...languages.querySelectorAll('a:not([lang])'))
  languages.replaceWith(links)
  body.querySelector('p').className = 'guide-banner'
  const badges = body.querySelector('img[src="docs/badges/agpl.svg"]').closest('p')
  badges.className = 'guide-badges'
  badges.replaceChildren(...badges.querySelectorAll('a, br'))
  const intro = badges.nextElementSibling
  intro.className = 'guide-intro'
  const description = intro.textContent.trim().replace(/\s+/g, ' ')
  // Both the tag splash and the badges can be unavailable during a build.
  body.querySelector('img[src="docs/icons/macos.svg"]')?.closest('p')?.classList.add('guide-platforms')
  for (const img of body.querySelectorAll('.guide-badges img[src^="https://"], .guide-platforms img[src^="https://"]')) {
    const link = img.closest('a')
    // The repository page accepts stars even before /stargazers is available.
    if (link.href.endsWith('/stargazers')) link.href = link.href.slice(0, -'/stargazers'.length)
    link.setAttribute('data-badge', img.getAttribute('src'))
    link.textContent = img.alt
  }
  const demoNote = body.querySelector('#quick-start').previousElementSibling
  demoNote.className = 'demo-note'
  // The README lists alternate files below each demo. The site plays the video inline.
  for (const link of body.querySelectorAll('p > a[href^="docs/media/"][href$=".mp4"]')) {
    link.parentElement.remove()
  }
  for (const a of body.querySelectorAll('a[href]')) {
    const href = a.getAttribute('href')
    if (href.startsWith('#')) {
      const id = ids.get(decodeURIComponent(href.slice(1)))
      if (!id) throw new Error(`Unknown README anchor: ${href}`)
      a.setAttribute('href', '#' + id)
    } else if (href === home + 'guide/') {
      a.setAttribute('href', '#top')
      a.setAttribute('aria-current', 'page')
    } else if (href.startsWith(home)) {
      a.setAttribute('href', '../' + href.slice(home.length))
    } else if (workflows.has(href)) {
      a.setAttribute('href', base + workflows.get(href))
      a.setAttribute('download', '')
    } else if (notices.has(href)) {
      a.setAttribute('href', base + 'assets/notices/' + notices.get(href))
    } else if (href.startsWith('docs/media/')) {
      a.replaceWith(...a.childNodes)
    } else if (!href.startsWith('https://') && !href.startsWith('http://')) {
      // Show other source paths as text when they aren't part of the site.
      const ref = document.createElement('code')
      ref.textContent = href
      if (a.textContent === href) a.replaceWith(ref)
      else a.replaceWith(...a.childNodes, ' (', ref, ')')
    }
  }
  // The platform badge also points to Quick start. Only remove the README menu.
  body.querySelector('p > strong > a[href="#quick-start"]').closest('p').remove()
  for (const img of body.querySelectorAll('img')) {
    const src = img.getAttribute('src')
    if (!media.has(src.slice(5))) throw new Error(`Unmapped image: ${src}`)
    const url = base + src.replace('docs/', 'assets/')
    img.setAttribute('loading', 'lazy')
    img.removeAttribute('width')
    img.removeAttribute('height')
    if (src.endsWith('.gif')) {
      const video = document.createElement('video')
      const movie = url.replace(/\.gif$/, '.mp4')
      const poster = src.includes('meeting') ? 'notes' : 'design'
      video.setAttribute('src', movie)
      video.setAttribute('poster', base + 'assets/media/' + poster + '.png')
      video.setAttribute('preload', 'none')
      for (const attr of ['muted', 'playsinline', 'loop']) video.setAttribute(attr, '')
      video.textContent = img.alt
      img.closest('p').className = 'guide-demo'
      img.replaceWith(video)
    } else {
      img.setAttribute('src', url)
    }
  }
  for (const table of body.querySelectorAll('table')) {
    const scroll = document.createElement('div')
    scroll.className = 'table-scroll'
    table.replaceWith(scroll)
    scroll.append(table)
  }
  const interview = body.querySelector('img[src*="interview-coding"]').closest('table')
  interview.className = 'interview-table'
  interview.closest('.table-scroll').insertAdjacentHTML('beforebegin', interviewVideo(base + 'assets/media/', ru))
  if (!interview.querySelector('tbody')) {
    const group = document.createElement('tbody')
    group.append(interview.querySelector('tr'))
    interview.append(group)
  }
  return { body, titles, ids, description }
}

function guide({ body, titles, ids }, ru) {
  const t = (en, russian) => ru ? russian : en
  const toc = titles.map(({id,title,level}) =>
    `<a class="level-${level}" href="#${ids.get(id)}">${title}</a>`).join('\n')
  return `<div class="wrap guide-shell">
    <aside>
      <a class="home-link" href="../">← ${t('Back to Artёmio','На главную')}</a>
      <details class="contents" open>
        <summary>${t('On this page', 'Содержание')}</summary>
        <nav aria-label="${t('Contents','Содержание')}">${toc}</nav>
      </details>
    </aside>
    <div class="guide-column">
      <h1>${t('Artёmio guide', 'Руководство Artёmio')}</h1>
      <search>
        ${icon('search')}
        <input aria-label="${t('Search the guide','Поиск по руководству')}" placeholder="${t('Search the guide…','Поиск по руководству…')}" type="search" autocomplete="off">
        <div class="results" hidden></div>
      </search>
      <article class="prose">${body.innerHTML.trim()}</article>
    </div>
  </div>`
}

for (const [index, source] of sources.entries()) {
  const ru = index === 1
  const data = readme(source, ru)
  save({ ru, content: landing(data.body, ru) })
  save({ ru, guide: true, description: data.description, content: guide(data, ru) })
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`
writeFileSync(resolve(site, 'sitemap.xml'), sitemap)
console.log(`Generated ${urls.length} pages, sitemap.xml, ${media.size} media assets and ${workflows.size} n8n templates.`)
