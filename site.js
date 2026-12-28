const $ = selector => document.querySelector(selector)
const $$ = selector => Array.from(document.querySelectorAll(selector))
const ru = document.documentElement.lang === 'ru'
const t = (en, russian) => ru ? russian : en
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const menu = $('.menu')
const switcher = $('[data-switch]')
const header = $('.header')
document.addEventListener('scroll', () => header.classList.toggle('scrolled', scrollY > 0), {passive: true})

if (location.protocol === 'file:') {
  for (const a of $$('a[href]')) {
    if (a.protocol === 'file:' && a.pathname.endsWith('/')) a.pathname += 'index.html'
  }
}
// A deferred script can run before the browser applies :target on a direct visit.
function hashTarget() {
  if (!location.hash) return null
  try {
    return document.getElementById(decodeURIComponent(location.hash.slice(1)))
  } catch {
    return null
  }
}

// The web fonts and the collapsed mobile contents change the height above deep links.
const initialTarget = hashTarget()
window.addEventListener('load', async () => {
  await document.fonts.ready
  if (initialTarget && initialTarget === hashTarget() && performance.getEntriesByType('navigation')[0]?.type === 'navigate') {
    initialTarget.scrollIntoView({behavior: 'instant'})
  }
  document.documentElement.classList.add('ready')

  // Remote status images should never delay the guide or its initial deep link.
  for (const link of $$('a[data-badge]')) {
    const badge = new Image()
    badge.alt = link.textContent
    badge.referrerPolicy = 'no-referrer'
    badge.onload = () => {
      if (badge.naturalWidth > 1) link.replaceChildren(badge)
    }
    badge.src = link.dataset.badge
  }
})

function syncLanguageLink() {
  switcher.hash = location.hash
  const section = hashTarget()?.closest('details')
  if (section) section.open = true
}
syncLanguageLink()
window.addEventListener('hashchange', syncLanguageLink)

function showMenu(open) {
  menu.setAttribute('aria-expanded', open)
  $('#navigation').classList.toggle('open', open)
}
menu.addEventListener('click', () => showMenu(menu.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) showMenu(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    showMenu(false)
    menu.focus()
  }
})

// The preview drives the idle motion. Pointer input also works if autoplay is blocked.
function drawWaves(canvas) {
  const ctx = canvas.getContext('2d')
  const hero = canvas.closest('.hero')
  let width, height, raf, running = false, phase = 0, last = 0
  let cursorX = 0, cursorY = 0, targetX = 0, targetY = 0
  let strength = 0, hovering = false

  function requestTick() {
    raf ??= requestAnimationFrame(tick)
  }
  hero.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || reduced.matches) return
    const rect = canvas.getBoundingClientRect()
    targetX = (event.clientX - rect.left) * 1440 / rect.width
    targetY = (event.clientY - rect.top) * 700 / rect.height
    if (!strength) {
      cursorX = targetX
      cursorY = targetY
    }
    hovering = true
    requestTick()
  })
  function release() {
    hovering = false
    if (strength) requestTick()
  }
  hero.addEventListener('pointerleave', release)
  hero.addEventListener('pointercancel', release)
  window.addEventListener('blur', release)

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = width * ratio
    canvas.height = height * ratio
    ctx.setTransform(ratio * width / 1440, 0, 0, ratio * height / 700, 0, 0)
    paint()
  }
  function bend(x, y) {
    if (!strength) return y
    const dx = (x - cursorX) / 160
    const dy = (y - cursorY) / 350
    return y - strength * (38 + 110 * dy) * Math.exp(-dx * dx - dy * dy)
  }
  function curve(x0, y0, x1, y1, x2, y2, x3, y3) {
    // Split long Béziers at their midpoint so the bend stays local to the cursor.
    if (strength && x3 - x0 > 120) {
      const mx = (x0 + 3 * x1 + 3 * x2 + x3) / 8
      const my = (y0 + 3 * y1 + 3 * y2 + y3) / 8
      curve(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2,
        (x0 + 2 * x1 + x2) / 4, (y0 + 2 * y1 + y2) / 4, mx, my)
      curve(mx, my, (x1 + 2 * x2 + x3) / 4, (y1 + 2 * y2 + y3) / 4,
        (x2 + x3) / 2, (y2 + y3) / 2, x3, y3)
      return
    }
    ctx.bezierCurveTo(x1, bend(x1, y1), x2, bend(x2, y2), x3, bend(x3, y3))
  }
  function stroke(x0, y0, ...segments) {
    ctx.beginPath()
    ctx.moveTo(x0, bend(x0, y0))
    for (const [x1, y1, x2, y2, x3, y3] of segments) {
      curve(x0, y0, x1, y1, x2, y2, x3, y3)
      x0 = x3
      y0 = y3
    }
    ctx.stroke()
  }
  function paint() {
    ctx.clearRect(0, 0, 1440, 700)
    const slim = width < 820
    const grad = ctx.createLinearGradient(0, 0, 1440, 0)
    grad.addColorStop(0, '#9482ff')
    grad.addColorStop(.24, '#bc99ff')
    grad.addColorStop(.5, '#8174fa')
    grad.addColorStop(.75, '#578dff')
    grad.addColorStop(1, '#8964fc')
    ctx.strokeStyle = grad
    ctx.lineWidth = slim ? 1.6 : 1
    for (let i = 0; i < 80; i++) {
      const k = i / 79
      const drift = Math.sin(phase + k * 3.2)
      const crest = Math.cos(phase * .73 + k * 2.3)
      ctx.globalAlpha = .12 + .45 * Math.pow(Math.sin(Math.PI * (.95 * k + .05)), 2)
      stroke(-20, 516 + 220 * k + 40 * drift,
        [282, 810 - 90 * k, 470, 704 - 230 * k + 80 * crest, 683, 440 + 145 * k + 42 * drift],
        [895, 190 + 530 * k, 1060, 830 - k * 70, 1270, 335 + 144 * k - 60 * drift],
        [1380, 78 + 260 * k, 1460, 230 + 140 * k + 70 * crest, 1530, 82 + 290 * k])
    }
    ctx.lineWidth = slim ? 1.4 : .85
    for (let i = 0; i < 48; i++) {
      const k = i / 47
      const wave = Math.sin(phase + k * 2.8) * 55
      ctx.globalAlpha = .26 - .17 * k
      stroke(-40, 596 + 135 * k,
        [210, 480 + 250 * k + wave, 400, 940 - k * 360, 788, 570 - 275 * k + wave],
        [1090, 285 - 285 * k, 1200, 430 + 260 * k - wave, 1490, 330 + 130 * k + wave])
    }
    ctx.globalAlpha = 1
  }
  function tick(now) {
    raf = null
    const targetStrength = hovering ? 1 : 0
    const moving = strength !== targetStrength || (hovering && Math.hypot(targetX - cursorX, targetY - cursorY) > .5)
    if (!running && !moving) return
    requestTick()
    // Keep the idle frame limit, but follow the pointer at the display's refresh rate.
    const dt = Math.min(80, now - last)
    if (!moving && dt < 50) return
    if (moving) {
      const step = Math.min(dt, 32)
      const follow = 1 - Math.exp(-step / 85)
      cursorX += (targetX - cursorX) * follow
      cursorY += (targetY - cursorY) * follow
      strength += (targetStrength - strength) * (1 - Math.exp(-step / (hovering ? 110 : 200)))
      if (Math.abs(targetStrength - strength) < .005) strength = targetStrength
    }
    if (running) phase += dt * .00048
    last = now
    paint()
  }
  new ResizeObserver(resize).observe(canvas)
  return active => {
    running = active
    if (active) requestTick()
    else {
      cancelAnimationFrame(raf)
      raf = null
      hovering = false
      if (strength) {
        strength = 0
        paint()
      }
    }
  }
}

function setupHero(video) {
  const animate = drawWaves($('#wave'))
  const word = $('.rotator')
  const words = word.dataset.words.split('|')
  let index = 0
  let timer
  function rotate() {
    const effect = word.animate([{opacity: 1}, {opacity: 0, transform: 'translateY(-8px)'}], 200)
    effect.onfinish = () => {
      word.textContent = words[++index % words.length]
      word.animate([{opacity: 0, transform: 'translateY(8px)'}, {opacity: 1}], 300)
    }
  }
  function syncMotion() {
    const motion = !video.paused && !reduced.matches
    animate(motion)
    clearInterval(timer)
    if (motion) timer = setInterval(rotate, 4800)
  }
  video.addEventListener('playing', syncMotion)
  video.addEventListener('pause', syncMotion)
  reduced.addEventListener('change', syncMotion)
}
if ($('.preview')) setupHero($('.preview'))

// Only the short, looping demos play automatically.
for (const media of $$('video[loop], img[data-gif]')) {
  const poster = media.getAttribute('src')
  let visible = false
  function update() {
    const active = visible && !document.hidden && !reduced.matches
    if (media.dataset.gif) {
      media.setAttribute('src', active ? media.dataset.gif : poster)
    } else if (active) {
      media.play().catch(() => { /* Keep the poster if autoplay is blocked. */ })
    } else {
      media.pause()
    }
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    update()
  }).observe(media)
  reduced.addEventListener('change', update)
  document.addEventListener('visibilitychange', update)
}

function setupInterview(player) {
  const play = $('.interview-play')
  // Safari draws its own play button over the poster when controls are enabled.
  player.controls = false
  play.hidden = false
  play.addEventListener('click', start)

  function start() {
    player.controls = true
    if (document.activeElement === play) player.focus({preventScroll: true})
    play.hidden = true
    player.play().catch(() => { /* Keep native controls available if playback is blocked. */ })
    const bounds = player.getBoundingClientRect()
    if (bounds.top < header.offsetHeight || bounds.bottom > innerHeight) {
      player.scrollIntoView({block: 'center', behavior: reduced.matches ? 'instant' : 'smooth'})
    }
  }

  const chapters = $$('[data-chapter]')
  if (!chapters.length) return
  $('.chapters').hidden = false
  for (const button of chapters) {
    button.addEventListener('click', () => {
      player.currentTime = Number(button.dataset.chapter)
      start()
    })
  }
  player.addEventListener('timeupdate', () => {
    const active = chapters.findLast(button => Number(button.dataset.chapter) <= player.currentTime)
    for (const button of chapters) {
      if (button === active && !player.ended) button.setAttribute('aria-current', 'true')
      else button.removeAttribute('aria-current')
    }
  })
}

if ($('#interview-video')) setupInterview($('#interview-video'))

const featureButtons = $$('[data-feature]')
function selectFeature(selected) {
  for (const button of featureButtons) {
    const active = button === selected
    button.setAttribute('aria-expanded', active)
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active
    $('#image-' + button.dataset.feature).hidden = !active
  }
}
if (featureButtons.length) {
  selectFeature(featureButtons[0])
  for (const button of featureButtons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-expanded') === 'true') {
        button.setAttribute('aria-expanded', 'false')
        document.getElementById(button.getAttribute('aria-controls')).hidden = true
      } else selectFeature(button)
    })
  }
}

function selectPlatform(index) {
  for (const button of $$('button[data-os]')) {
    const selected = index === button.dataset.os
    button.setAttribute('aria-pressed', selected)
    document.getElementById(button.getAttribute('aria-controls')).hidden = !selected
  }
}
if ($('.os-picker')) {
  selectPlatform(/Win/.test(navigator.platform) ? '1' : /Linux/.test(navigator.platform) && !/Android/.test(navigator.userAgent) ? '2' : '0')
  for (const control of $$('[data-os]')) {
    control.addEventListener('click', () => selectPlatform(control.dataset.os))
  }
}

for (const pre of $$('pre')) {
  const code = pre.querySelector('code')
  const copy = document.createElement('button')
  copy.type = 'button'
  copy.className = 'copy'
  const label = t('Copy commands', 'Скопировать команды')
  copy.setAttribute('aria-label', label)
  copy.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V4q0-2-2-2H4Q2 2 2 4v10q0 2 2 2h1"/></svg>'
  const symbol = copy.firstElementChild
  let feedback
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent)
      copy.textContent = '✓'
      copy.toggleAttribute('data-copied', true)
      copy.setAttribute('aria-label', t('Copied', 'Скопировано'))
      clearTimeout(feedback)
      feedback = setTimeout(() => {
        copy.replaceChildren(symbol)
        copy.removeAttribute('data-copied')
        copy.setAttribute('aria-label', label)
      }, 1600)
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(code)
      copy.setAttribute('aria-label', t('Text selected. Copy with your keyboard.', 'Текст выделен. Скопируйте с клавиатуры.'))
    }
  })
  pre.append(copy)
}

if ($('.prose')) {
  const contents = $('.contents')
  const narrow = matchMedia('(max-width: 819px)')
  const links = Array.from(contents.querySelectorAll('a'))
  const headings = $$('.prose h2, .prose h3')
  const updateContents = () => { contents.open = !narrow.matches }
  updateContents()
  narrow.addEventListener('change', updateContents)
  contents.addEventListener('click', event => {
    if (event.target.closest('a') && narrow.matches) contents.open = false
  })

  let current = -1
  function highlight() {
    const cutoff = header.offsetHeight + 60
    const i = headings.findLastIndex(h => {
      const rect = h.getBoundingClientRect()
      return rect.height > 0 && rect.top <= cutoff
    })
    if (i === current) return
    links[current]?.removeAttribute('aria-current')
    current = i
    links[i]?.setAttribute('aria-current', 'location')
    if (!narrow.matches && links[i]) {
      const rect = links[i].getBoundingClientRect()
      if (rect.top < cutoff || rect.bottom > innerHeight - 40) $('aside').scrollTop += rect.top - innerHeight / 3
    }
  }
  document.addEventListener('scroll', highlight, {passive: true})
  highlight()

  const input = $('search input')
  const results = $('.results')
  const normalize = s => s.toLowerCase().replaceAll('ё', 'е').replace(/\s+/g,' ').trim()
  let heading
  const entries = $$('.prose :is(h2,h3,p:not(.guide-badges),li,tr,summary,pre)').map(node => {
    if (node.matches('h2,h3')) heading = node
    const text = node.textContent.trim().replace(/\s+/g,' ')
    return {node, heading, text, key: normalize(text)}
  })
  function find() {
    const query = normalize(input.value)
    results.replaceChildren()
    results.hidden = !query
    if (!query) return
    for (const {node, heading, key, text} of entries) {
      const at = key.indexOf(query)
      if (at < 0) continue
      const result = document.createElement('button')
      result.type = 'button'
      const title = document.createElement('strong')
      title.textContent = heading?.textContent || 'Artёmio'
      const start = Math.max(at - 40, 0)
      const snippet = text.slice(start, start + 125)
      result.append(title, (start > 0 ? '…' : '') + snippet + (start + 125 < text.length ? '…' : ''))
      result.addEventListener('click', () => {
        results.hidden = true
        const details = node.closest('details')
        if (details) details.open = true
        if (heading) {
          history.pushState(null, '', '#' + heading.id)
          syncLanguageLink()
        }
        node.tabIndex = -1
        node.focus({preventScroll: true})
        node.scrollIntoView({block:'center', behavior:'instant'})
        if (!reduced.matches) node.animate([{backgroundColor:'#dbd8ff'}, {backgroundColor:'transparent'}], 2200)
      })
      results.append(result)
      if (results.childElementCount === 25) break
    }
    if (!results.childElementCount) results.textContent = t('No results', 'Ничего не найдено')
  }
  input.addEventListener('input', find)
  input.addEventListener('focus', find)
  $('search').addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      input.focus()
      results.hidden = true
    } else if (!results.hidden && event.key === 'Enter' && event.target === input) {
      results.querySelector('button')?.click()
    } else if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault()
      if (event.target === input) results.querySelector('button')?.focus()
      else if (event.key === 'ArrowUp') (event.target.previousElementSibling || input).focus()
      else event.target.nextElementSibling?.focus()
    }
  })
  document.addEventListener('click', event => {
    if (!event.target.closest('search')) results.hidden = true
    else if (event.target === input && results.hidden) find()
  })
}

// Entrance transitions leave all content visible when scripts or motion are off.
if (!reduced.matches && $('.landing')) {
  const enter = new IntersectionObserver(items => {
    for (const item of items) {
      if (!item.isIntersecting) continue
      enter.unobserve(item.target)
      item.target.animate([{opacity: 0, transform:'translateY(22px)'}, {opacity:1,transform:'none'}],
        {duration:550, easing:'cubic-bezier(.2,.7,.35,1)'})
    }
  })
  for (const item of $$('.block > div, .block h2, .demo-grid article, .examples article')) enter.observe(item)
}
