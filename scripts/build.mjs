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

// Include the linked guides locally so search and language switching cover them too.
function guideSource(ru) {
  let source = read(ru ? 'README.ru.md' : 'README.md')
  for (const topic of ['releases', 'prompts']) {
    const path = `docs/${topic}${ru ? '-ru' : ''}.md`
    const chapter = read(path)
    const title = chapter.match(/^# (.+)$/m)[1]
    source = source.replaceAll(`](${path})`, `](#${slug(title)})`)
    // Nest the chapter under an h2 and resolve its links from the app root.
    source += '\n\n' + chapter.replace(/^(#+) /gm, '#$1 ').replaceAll('](../', '](')
  }
  return source
}

const sources = [guideSource(false), guideSource(true)]
// The landing page also uses individual OS icons, now absent from the READMEs.
const media = new Set(sources.flatMap(source =>
  Array.from(source.matchAll(/docs\/((?:media|icons|badges)\/[\w-]+\.(?:png|webp|gif|mp4|svg))/g), m => m[1])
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

const headings = sources.map(source => Array.from(source.matchAll(/^(#{2,3})\s+(.+)$/gm), m => ({
  level: m[1].length, id: slug(m[2]), title: m[2]
})))
if (headings[0].length !== headings[1].length || headings[0].some((h, i) => h.level !== headings[1][i].level)) {
  throw new Error('The English and Russian heading structures must match for language switching.')
}

function readme(source, ru) {
  const base = ru ? '../../' : '../'
  const home = siteUrl + pagePath(ru)
  const { document } = parseHTML(`<!doctype html><html><body>${marked.parse(source)}</body></html>`)
  const body = document.body
  const titles = headings[Number(ru)]
  const ids = new Map(titles.map(({id}, i) => [id, headings[0][i].id]))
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
  // Keep the link readable even when the external badge service is unavailable.
  for (const img of badges.querySelectorAll('img[src^="https://"]')) {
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
console.log(`Generated ${urls.length} pages, sitemap.xml and ${media.size} assets.`)
