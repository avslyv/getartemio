import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { DOMParser, parseHTML } from 'linkedom'

const root = new URL('../', import.meta.url)
const publicRoot = 'https://avslyv.github.io/getartemio/'
const paths = ['', 'ru/', 'guide/', 'ru/guide/']
const pages = new Map()
for (const path of paths) {
  const page = new URL(path + 'index.html', root)
  const {document} = parseHTML(readFileSync(page, 'utf8'))
  pages.set(page.href, document)
}

test('sitemap lists each published page exactly once', () => {
  const xml = readFileSync(new URL('sitemap.xml', root), 'utf8')
  const sitemap = new DOMParser().parseFromString(xml, 'text/xml')
  assert.equal(sitemap.documentElement.localName, 'urlset')
  assert.equal(sitemap.documentElement.getAttribute('xmlns'), 'http://www.sitemaps.org/schemas/sitemap/0.9')
  const urls = Array.from(sitemap.querySelectorAll('urlset > url > loc'), loc => loc.textContent)
  assert.deepEqual(urls.sort(), paths.map(path => publicRoot + path).sort())
})

for (const [url, document] of pages) {
  const path = url.slice(root.href.length)
  const lang = path.startsWith('ru/') ? 'ru' : 'en'
  const all = selector => Array.from(document.querySelectorAll(selector))
  const ids = all('[id]').map(element => element.id)

  test(`${path} uses its own GitHub Pages URL and localized preview`, () => {
    const canonical = publicRoot + path.replace(/index\.html$/, '')
    const section = path.includes('guide/') ? 'guide/' : ''
    assert.deepEqual(all('link[rel="canonical"]').map(link => link.href), [canonical])
    assert.deepEqual(all('meta[property="og:url"]').map(meta => meta.content), [canonical])
    assert.deepEqual(all('meta[property="og:image"]').map(meta => meta.content),
      [publicRoot + `assets/media/banner-${lang}.png`])
    for (const code of ['en', 'ru']) {
      const links = all(`link[rel="alternate"][hreflang="${code}"]`)
      assert.deepEqual(links.map(link => link.href), [publicRoot + (code === 'ru' ? 'ru/' : '') + section])
    }
  })

  if (path.includes('guide/')) {
    test(`${path} keeps the README project links and localized documentation`, () => {
      const repo = 'https://github.com/avslyv/artemio'
      assert.ok(document.querySelector(`.guide-banner a[href="../"] img[src$="/banner-${lang}.png"]`))
      const links = all('.guide-links a')
      assert.deepEqual(links.map(a => a.getAttribute('href')), [
        '../', repo + '/releases/latest', '#top', '../#start', repo + '/releases', repo + '/issues/new'
      ])
      assert.equal(links[2].getAttribute('aria-current'), 'page')
      assert.equal(links[5].textContent, lang === 'ru' ? 'Сообщить об ошибке' : 'Report a bug')
      const chapters = [
        ['signed-builds-and-updates-for-artёmio', lang === 'ru' ? 'Подписанные сборки и обновления Artёmio' : 'Signed builds and updates for Artёmio'],
        ['artёmio-prompts', lang === 'ru' ? 'Промпты Artёmio' : 'Artёmio prompts']
      ]
      for (const [id, title] of chapters) {
        assert.equal(document.getElementById(id)?.textContent, title)
        assert.ok(document.querySelector(`.prose a[href="#${id}"]`))
        assert.ok(document.querySelector(`.contents a[href="#${id}"]`))
      }
    })

    test(`${path} keeps the localized README intro and badges without a second contents menu`, () => {
      const intro = document.querySelector('.prose .guide-intro')
      const headline = lang === 'ru' ? 'ИИ-ассистент с открытым кодом' : 'Open-source AI assistant'
      assert.ok(intro?.textContent.trim().startsWith(headline))
      for (const meta of ['meta[name="description"]', 'meta[property="og:description"]']) {
        assert.ok(document.querySelector(meta).getAttribute('content').startsWith(headline))
      }
      assert.equal(all('.prose a[href="#quick-start"]').length, 1)
      assert.ok(document.querySelector('.guide-badges a[href="#quick-start"] img[src$="/platforms.svg"]'))
      assert.ok(document.querySelector('.guide-badges a[href="#licensing"] img[src$="/agpl.svg"]'))
      assert.ok(document.querySelector('.guide-badges img[src$="/built-with-electron.svg"]'))
      const links = all('.guide-badges a[data-badge]')
      assert.deepEqual(links.map(a => new URL(a.href).pathname), [
        '/avslyv/artemio/releases/latest', '/avslyv/artemio/releases', '/avslyv/artemio/actions',
        '/avslyv/artemio', '/avslyv/artemio/issues'
      ])
      for (const link of links) {
        assert.ok(link.textContent.trim(), 'Badge needs a label when offline')
        assert.match(link.dataset.badge, /^https:\/\/((?:flat\.)?badgen\.net|img\.shields\.io)\//)
      }
    })
  }

  test(`${path} has one heading, unique IDs and an equivalent translation`, () => {
    assert.equal(document.documentElement.lang, lang)
    assert.equal(all('h1').length, 1)
    assert.equal(ids.length, new Set(ids).size)
    const toggle = document.querySelector('[data-switch]')
    const other = pages.get(new URL(toggle.getAttribute('href') + 'index.html', url).href)
    assert.equal(other.documentElement.lang, lang === 'en' ? 'ru' : 'en')
    assert.deepEqual(ids, Array.from(other.querySelectorAll('[id]'), node => node.id))
    for (const button of all('[aria-controls]')) {
      assert.ok(document.getElementById(button.getAttribute('aria-controls')))
    }
  })

  test(`${path} has working local links, media and anchors`, () => {
    for (const key of ['href', 'src', 'poster', 'data-gif', 'content']) {
      const selector = key === 'content' ? 'meta[property="og:image"]' : `[${key}]`
      for (const node of all(selector)) {
        const value = node.getAttribute(key)
        if (key === 'href' && /^https?:/.test(value) && !value.startsWith(publicRoot)) continue
        const target = value.startsWith(publicRoot)
          ? new URL(value.slice(publicRoot.length), root)
          : new URL(value, url)
        const id = decodeURIComponent(target.hash.slice(1))
        target.hash = ''
        if (target.pathname.endsWith('/')) target.pathname += 'index.html'
        assert.ok(target.href.startsWith(root.href) && existsSync(target), value)
        if (id) assert.ok(pages.get(target.href)?.getElementById(id), value)
      }
    }
  })

  test(`${path} offers the localized interview on demand`, () => {
    const file = lang === 'ru' ? 'interview' : 'interview-en'
    assert.equal(all('video[controls]').length, 1)
    const video = document.querySelector('#interview-video[controls][muted][playsinline][aria-label][preload="none"]')
    assert.ok(video.getAttribute('src').endsWith(`/media/${file}.mp4`))
    assert.ok(video.getAttribute('poster').endsWith(`/media/${file}.webp`))
    assert.ok(!video.hasAttribute('autoplay') && !video.hasAttribute('loop'))
    assert.ok(document.querySelector('.interview-play[aria-controls="interview-video"][aria-label]'))
    assert.ok(document.querySelector('#navigation a[href$="#interviews"]'))
    if (!path.includes('guide/')) {
      const chapters = all('#interviews [data-chapter][aria-controls="interview-video"]')
      assert.deepEqual(chapters.map(button => Number(button.dataset.chapter)), [0, 8.25, 27.25])
    }
  })

  test(`${path} includes the README demonstrations and current setup`, () => {
    for (const demo of ['meeting', 'system-design']) {
      const media = path.includes('guide/')
        ? `video[muted][playsinline][loop][src$="/${demo}.mp4"]`
        : `img[data-gif$="/${demo}.gif"]`
      assert.ok(document.querySelector(media), media)
    }
    assert.equal(all('dialog, [data-view], .gif-toggle, .icon-expand, a[href*="/media/"]').length, 0)
    assert.equal(all('img[src*="/interview-"]').length, 3)
    assert.ok(document.body.textContent.includes('GigaAM v4'))
    const setup = path.includes('guide/') ? '#quick-start + ol' : '#start ol'
    const labels = all(setup + ' strong').map(node => node.textContent)
    const actions = lang === 'ru' ? ['Далее', 'Пропустить', 'Главная'] : ['Next', 'Skip', 'Home']
    for (const action of actions) assert.ok(labels.includes(action), action)
    assert.doesNotMatch(document.body.textContent, /Попробовать на примере|Попробуйте пример чата|Try an example|Try the sample chat/i)
    if (path.includes('guide/')) {
      assert.deepEqual(all('.contents a').map(a => a.getAttribute('href')),
        all('.prose h2, .prose h3').map(h => '#' + h.id))
      assert.ok(!ids.includes('input-diagnostics'))
      for (const id of ['quick-start', 'controls', 'how-it-compares', 'connect-models', 'licensing']) {
        assert.ok(document.getElementById(id), id)
      }
    } else {
      assert.equal(all('.actions a').length, 2)
      assert.ok(document.querySelector('.actions a[href="#start"]'))
      assert.ok(document.querySelector('.actions a[href="https://github.com/avslyv/artemio"]'))
      const download = document.querySelector('#start a.button[href="https://github.com/avslyv/artemio/releases"]')
      assert.equal(download?.textContent.trim(), lang === 'ru' ? 'Скачать' : 'Download')
      assert.equal(all('.stage a, .stage button, .demo-grid button, .demo-grid a, .feature-pictures a').length, 0)
      assert.ok(document.querySelector('#interviews p a[href="./guide/#controls"]'))
      assert.equal(all('button[data-os]').length, 3)
      assert.equal(all('.feature-pictures img').length, 4)
      assert.equal(all('video[muted][playsinline][loop]').length, 1)
    }
  })
}
