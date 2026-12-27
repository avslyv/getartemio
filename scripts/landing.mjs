import { icon, interviewVideo } from './shared.mjs'

export const platforms = ['macOS', 'Windows', 'Linux']
const providers = [
  ['codex', 'Codex'], ['claude', 'Claude Code'], ['gemini', 'Gemini'],
  ['ollama', 'Ollama'], ['lmstudio', 'LM Studio'], ['openrouter', 'OpenRouter']
]

export function landing(readme, ru) {
  const t = (en, russian) => ru ? russian : en
  const root = ru ? '../assets/' : './assets/'
  const media = root + 'media/'
  const os = name => `<img src="${root}icons/${name.toLowerCase()}.svg" alt="" width="20" height="20">${name}`
  const link = (id, label) => `<a class="text-link" href="./guide/${id ? `#${id}` : ''}">${label} ${icon('arrow',18)}</a>`
  const demos = [
    { file: 'meeting', poster: 'notes', title: t('From a call to a plan', 'От разговора к плану'),
      text: t('Can we invite all 500 teams on Friday? Check the rollout plan, agree on a 50-team pilot and turn the discussion into tasks with owners and deadlines.',
        'Приглашать ли все 500 команд в пятницу? Сверьтесь с планом запуска, договоритесь о пилоте на 50 команд и сохраните задачи с исполнителями и сроками.') },
    { file: 'system-design', poster: 'design', title: t('From a diagram to SQL', 'От схемы до запроса SQL'),
      text: t('Two shoppers want the last item. Trace a cache miss in a Codex diagram, then ask Claude Code how to reserve stock in the same chat.',
        'Два покупателя хотят купить последний товар. Проследите путь запроса на схеме Codex при промахе в кэше и в том же чате попросите Claude Code написать запрос для резерва.') }
  ]
  const continueChat = t('Continue a chat', 'Продолжите диалог')
  const features = [
    ['notes', 'audio', t('Live transcripts and notes', 'Расшифровка и заметки'),
      t('Transcribe both sides of a call locally. Track agenda items, link decisions to the transcript and save notes and tasks to Obsidian.',
        'Расшифруйте разговор на устройстве. Отмечайте пункты плана, привязывайте решения к репликам и сохраняйте конспект и задачи в Obsidian.')],
    ['context', 'folder', t('Answers from your project', 'Ответы по вашему проекту'),
      t('Connect a code folder to Codex, search project documents or name an Obsidian note with [[double brackets]]. Check which passages went to the model.',
        'Подключите папку с кодом к Codex, найдите документ проекта или укажите [[заметку]] из Obsidian. В ответе можно проверить, какие фрагменты получила модель.')],
    ['design', 'nodes', t('Interactive diagrams', 'Интерактивные схемы'),
      t('Ask how a module works. Select a path to see where a request goes when the data is in the cache and what happens when it isn’t.',
        'Попросите объяснить работу модуля. Переключайте сценарии на схеме и следите за тем, куда уходит запрос, если данных нет в кэше.')],
    ['code', 'infinity', continueChat,
      t('Find a past discussion by meaning, even if you forget the exact words. Resume the chat or branch from a reply to try another approach.',
        'Найдите обсуждение по смыслу, даже если забыли точную фразу. Продолжите чат или создайте ветку от нужного ответа, чтобы проверить другой подход.')]
  ]
  const macInstall = `
          <p>${t('Open the DMG and run Artёmio.pkg to install the app and add <code>artemio-cli</code> to your path. Alternatively, extract the ZIP and move Artёmio to Applications.',
            'Откройте DMG и запустите Artёmio.pkg, чтобы установить приложение и команду <code>artemio-cli</code>. Можно также распаковать ZIP и перенести Artёmio в папку «Программы».')}</p>
          <details>
            <summary>${t('Mac blocked the app?', 'Mac блокирует запуск?')}${icon('plus',18)}</summary>
            <p>${t('If macOS can’t verify Artёmio, continue only if you trust the source. Go to <strong>System Settings → Privacy &amp; Security</strong>. Click <strong>Open Anyway</strong> next to Artёmio and confirm with your password or Touch ID if prompted.',
              'Если macOS не может проверить Artёmio, сначала убедитесь, что доверяете источнику. Откройте <strong>Системные настройки → Конфиденциальность и безопасность</strong>. Рядом с Artёmio нажмите <strong>Всё равно открыть</strong>. По запросу подтвердите запуск паролем или через Touch ID.')}</p>
            ${link('first-launch-on-macos', t('First launch on macOS', 'Первый запуск на Mac'))}
          </details>`
  const steps = [
    ['macos-requirements', 'macOS 15+ · Apple silicon',
      t('To build from source, install Node.js 22.16+, npm, standalone Python 3.12 and Xcode Command Line Tools. Use full Xcode for Shortcuts and Spotlight actions.',
        'Для сборки нужны Node.js 22.16+, npm, отдельный Python 3.12 и Xcode Command Line Tools. Для действий в «Командах» и Spotlight выберите полную версию Xcode.'),
      'make setup\nmake install\nmake run', macInstall],
    ['windows', 'Windows 10 / 11 · x64, ARM64',
      t('Use the x64 installer or extract the portable ZIP and open artemio.exe. To build the ZIP, install Node.js 22.16+, npm and .NET 9 SDK. For ARM, replace x64 with arm64.',
        'Запустите установщик x64 или распакуйте ZIP и откройте artemio.exe. Для сборки архива нужны Node.js 22.16+, npm и .NET 9 SDK. На ARM замените x64 на arm64.'),
      'npm ci\nnpm run build:windows -- x64'],
    ['linux', 'Linux · x64, ARM64',
      t('Install the .deb on Debian, Ubuntu or Mint. On other glibc systems, unpack the tar.gz and run <code>./artemio</code> or <code>./artemio-wayland</code> for native Wayland. To build, use Node.js 22.16+ and npm. On ARM, replace x64 with arm64.',
        'Установите .deb в Debian, Ubuntu или Mint. На других системах с glibc распакуйте tar.gz и запустите <code>./artemio</code> или <code>./artemio-wayland</code> для работы напрямую с Wayland. Для сборки нужны Node.js 22.16+ и npm. На ARM замените x64 на arm64.'),
      'npm ci\nnpm run build:linux -- x64']
  ]
  const questions = [
    [t('Is Artёmio free?', 'Сколько стоит Artёmio?'),
      t('Artёmio is free. You can connect an existing Codex or Claude Code account at no extra charge. Your provider’s plan limits and API rates still apply.',
        'Artёmio можно использовать бесплатно. За подключение своих аккаунтов Codex и Claude Code доплачивать не нужно. Лимиты тарифов и стоимость запросов по API определяет провайдер.'),
      'how-it-compares', t('Compare alternatives', 'Сравнить с аналогами')],
    [t('Can I work offline?', 'Можно ли работать без сети?'),
      t('Yes. Download a speech model and a chat model first, then use local transcription with Ollama or LM Studio on your computer. A local CLI can still send requests to the cloud.',
        'Да. Заранее скачайте речевую модель и модель для чата. Используйте локальное распознавание вместе с Ollama или LM Studio на своём компьютере. Локальный CLI может обращаться к облаку.'),
      'data-and-account-usage', t('Data and account usage', 'Данные и аккаунты')],
    [t('Which languages can it transcribe?', 'Какие языки распознаёт приложение?'),
      t('GigaAM v4 recognizes English and Russian by default. Whisper large-v3-turbo detects 99 languages and Parakeet TDT v3 supports 25 European languages. Choose from seven interface languages and set the reply language separately.',
        'По умолчанию GigaAM v4 распознаёт русский и английский. Whisper large-v3-turbo определяет 99 языков, а Parakeet TDT v3 поддерживает 25 европейских языков. Для интерфейса доступны семь языков. Язык ответов можно выбрать отдельно.'),
      'speech-model-downloads', t('Compare downloads', 'Размеры моделей')],
    [t('Can I customize the assistant?', 'Как настроить помощника под себя?'),
      t('Choose from 19 modes for meetings, interviews, study and more. Duplicate a mode to change your role, tone, instructions and notes template. Add project terms to the dictionary.',
        'Выберите один из 19 режимов для работы, собеседований или учёбы. Скопируйте режим, задайте роль, тон, инструкции и шаблон заметок. Термины проекта добавьте в словарь.'),
      'built-in-modes', t('Explore modes', 'Все режимы')],
    [t('Can I prepare a talk from slides?', 'Как подготовить выступление по слайдам?'),
      t('Open the teleprompter and choose <strong>Write with AI</strong>. Add a presentation and notes, choose whether to include visuals, then edit the draft before replacing your script.',
        'Откройте суфлёр и нажмите <strong>Создать с ИИ</strong>. Добавьте презентацию и заметки, выберите, передавать ли модели изображения слайдов, и отредактируйте черновик перед заменой текста.'),
      'teleprompter-scripts', t('Prepare a script', 'Подготовить текст')],
    [t('Where can I write or draw during a call?', 'Где можно писать и рисовать во время звонка?'),
      t('Open Notes in a separate window. Type in a text tab or paste a screenshot onto a canvas and mark it up. Save a workspace to reuse the layout on your next call.',
        'Откройте заметки в отдельном окне. Пишите во вкладке с текстом или вставьте скриншот на холст и сделайте пометки. Сохраните расположение окон в рабочем пространстве для следующего звонка.'),
      'personal-notes-and-canvases', t('Use notes and canvases', 'Заметки и холсты')],
    [t('Can I use tools while the chat stays open?', 'Как поручить задачу помощнику, не прерывая чат?'),
      t('Choose Background tasks in the command palette. Attach the files you want to share. If you enable MCP, select the operations for this task and review each proposed call.',
        'Выберите «Фоновые задачи» в палитре команд и приложите нужные файлы. Если вы включили MCP, выберите доступные операции для задачи и проверьте каждый вызов перед подтверждением.'),
      'background-tasks-and-mcp', t('Set up tasks and MCP', 'Настроить задачи и MCP')],
    [t('Can I send action items to my team?', 'Как передать задачи команде?'),
      t('Choose one of 20 n8n workflows. For example, send tasks to Jira, save meeting notes in Notion or draft an email in Gmail. Review the destination and data before sending.',
        'Выберите один из 20 сценариев n8n. Например, отправьте задачи в Jira, сохраните конспект в Notion или создайте черновик письма в Gmail. Перед отправкой проверьте адрес и данные.'),
      '20-workflows', t('Browse n8n templates', 'Выбрать сценарий n8n')],
    [t('Can I continue on another computer?', 'Как продолжить работу на другом компьютере?'),
      t('History stays on your device by default. To sync chats, transcripts and notes, connect both computers to your own server with the same token and encryption key. Select <a href="./guide/#optional-data">Sent images, document text and canvas images</a> on both devices to include previously saved images. Artёmio syncs text only from documents you send after enabling this option. The original files stay on your device.',
        'По умолчанию история хранится на устройстве. Для синхронизации чатов, расшифровок и заметок подключите оба компьютера к своему серверу с одним токеном и ключом шифрования. Чтобы перенести и ранее сохранённые изображения, на обоих устройствах выберите <a href="./guide/#optional-data">«Отправленные изображения, текст документов и изображения на холсте»</a>. Artёmio передаёт текст только тех документов, которые вы отправите после включения этой опции. Исходные файлы остаются на устройстве.'),
      'encrypted-history-sync', t('Set up encrypted sync', 'Настроить зашифрованную синхронизацию')],
    [t('Why does the guide show a newer version than the app offers?', 'Почему в руководстве указана более новая версия, чем предлагает приложение?'),
      t('The badge shows the latest version tag on GitHub. A tag can appear while the release is still a draft. Standard builds offer updates only after a stable release is published. Check <strong>Settings → General settings → Version history</strong> for recent changes.',
        'Значок показывает самый большой номер версии среди тегов на GitHub. Тег может появиться, пока выпуск ещё в черновиках. Обычные сборки предлагают обновление после публикации стабильного выпуска. Посмотрите, что изменилось, в разделе <strong>Настройки → Основные → История изменений</strong>.'),
      'how-updates-work', t('How updates work', 'Как работают обновления')],
    [t('What can others see when I share my screen?', 'Будет ли видно окно при демонстрации экрана?'),
      t('Privacy mode asks macOS and Windows to exclude the panel from capture. Some tools can still show it. Linux has no capture exclusion. Test your screen sharing app before a call.',
        'В режиме конфиденциальности Artёmio просит macOS и Windows исключить окно из захвата. Некоторые программы всё равно могут его показать. В Linux такой защиты нет. Проверьте демонстрацию до встречи.'),
      'limits', t('Limits and supported files', 'Ограничения и форматы файлов')]
  ]
  const interview = readme.querySelector('.interview-table')
  const interviewHeading = readme.querySelector('#how-artёmio-helps-during-a-technical-interview')
  const interviewIntro = interviewHeading.nextElementSibling.cloneNode(true)
  interviewIntro.querySelector('a[href="#controls"]').setAttribute('href', './guide/#controls')
  const chapters = [
    [0, t('Retrying a ride request after a timeout', 'Повторный заказ после таймаута')],
    [8.25, t('Finding the fastest route in Python', 'Поиск быстрого маршрута на Python')],
    [27.25, t('System design for Uber', 'Проектирование Uber')]
  ]
  const examples = interview.querySelectorAll('td')
  const demoNote = readme.querySelector('.demo-note').textContent
  const words = t(['meetings.', 'interviews.', 'daily work.'], ['встреч.', 'интервью.', 'работы.'])

  return `<section class="hero" aria-labelledby="headline">
      <canvas id="wave" aria-hidden="true"></canvas>
      <div class="wrap hero-grid">
        <div class="hero-text">
          <a class="badge" href="./guide/#licensing">${icon('open-source',18)} ${t('Free &amp; open source', 'Бесплатно · Открытый код')}</a>
          <h1 id="headline">${t('Your AI copilot', 'ИИ-помощник')}<br>${t('for', 'для')} <span class="rotator" data-words="${words.join('|')}">${words[0]}</span></h1>
          <p>${t('Artёmio transcribes calls in real time and finds answers in your code, documents, and screenshots.',
            'Artёmio расшифровывает разговор в реальном времени и находит ответы в коде, документах и на скриншотах.')}</p>
          <div class="actions">
            <a class="button primary" href="#start">${t('Get started', 'Начать')} ${icon('arrow')}</a>
            <a class="button github" href="https://github.com/avslyv/artemio" target="_blank" rel="noopener noreferrer" aria-label="${t('GitHub — Artёmio repository (opens in a new tab)', 'GitHub — репозиторий Artёmio (откроется в новой вкладке)')}">
              <img src="${root}providers/github.svg" width="21" height="21" alt="">GitHub
            </a>
          </div>
          <div class="platforms">${platforms.map((name,i) => `<a href="#start" data-os="${i}">${os(name)}</a>`).join('')}</div>
        </div>
        <div class="stage">
          <video class="preview" poster="${media}design.png" muted playsinline loop preload="none" width="1200" height="1190" src="${media}system-design.mp4" aria-hidden="true"></video>
        </div>
      </div>
    </section>
    <div class="integrations">
      <div class="wrap logo-row">
        <span>${t('Works with', 'Работает с')}</span>
        ${providers.map(([id, name]) => `<a href="#models" class="${id}"><img width="30" height="30" src="${root}providers/${id}.svg" alt="">${name}</a>`).join('\n        ')}
      </div>
    </div>

    <section class="wrap block features" id="features">
      <div class="feature-text">
        <span class="eyebrow">${t('Features', 'Возможности')}</span>
        <h2>${t('Ask about what’s on your screen', 'Задавайте вопросы по ходу встречи')}</h2>
        <p>${t('Send a screenshot and the latest exchange with one shortcut. The answer appears over your meeting or editor.',
          'Одно сочетание клавиш отправит снимок экрана и последние реплики. Ответ появится поверх редактора или окна встречи.')}</p>
        <div class="feature-options">
        ${features.map(([file, symbol, title, text], i) => `<div class="feature-item">
          <h3><button type="button" aria-expanded="${i === 0}" aria-controls="description-${file}" data-feature="${file}">
            ${icon(symbol,22)} ${title} ${icon('plus',18)}</button></h3>
          <p id="description-${file}">${text}</p>
        </div>`).join('\n')}
        </div>
        ${link('controls',t('Keyboard shortcuts', 'Сочетания клавиш'))}
      </div>
      <div class="feature-pictures">
        ${features.map(([file,,title],i) => `<img class="picture" id="image-${file}" loading="lazy" src="${media}${file}.png" alt="${title}"${i ? ' hidden' : ''}>`).join('\n        ')}
      </div>
    </section>

    <section class="demo-block" id="demos">
      <div class="wrap block">
        <span class="eyebrow">${t('Demos','Демо')}</span>
        <h2>${t('See Artёmio in action', 'Как работает Artёmio')}</h2>
        <div class="demo-grid">
          ${demos.map(d => `<article>
            <img class="clip" data-gif="${media}${d.file}.gif" src="${media}${d.poster}.png" width="820" height="814" loading="lazy" alt="${d.title}">
            <h3>${d.title}</h3>
            <p>${d.text}</p>
          </article>`).join('\n')}
        </div>
        <p class="demo-note">${demoNote}</p>
      </div>
    </section>

    <section id="interviews" class="wrap block">
      <div class="interview-feature">
        <div class="interview-copy">
          <span class="eyebrow">${t('Interview demo', 'Видео собеседования')} · 1:25</span>
          <h2>${interviewHeading.textContent}</h2>
          ${interviewIntro.outerHTML}
        </div>
        ${interviewVideo(media, ru)}
        <div class="chapters" role="group" aria-label="${t('Video chapters', 'Главы видео')}" hidden>
          ${chapters.map(([start, title]) => `<button type="button" aria-controls="interview-video" data-chapter="${start}">
            ${icon('play', 15)} ${title}<span>0:${String(Math.floor(start)).padStart(2, '0')}</span>
          </button>`).join('\n          ')}
        </div>
      </div>
      <div class="examples">
        ${Array.from(examples, td => {
          const img = td.querySelector('img')
          const [, question, answer] = td.querySelectorAll('p')
          const url = media + img.getAttribute('src').split('/').pop()
          return `<article>
            <img width="632" height="376" alt="${img.alt}" src="${url}">
            <h3>${question.textContent}</h3><p>${answer.textContent}</p>
          </article>`
        }).join('\n')}
      </div>
    </section>

    <section class="models" id="models">
      <div class="wrap block split">
        <div>
          <span class="eyebrow">${t('10 connections', '10 подключений')}</span>
          <h2>${t('Use the AI you already have', 'Работайте с привычными моделями')}</h2>
          <p>${t('Already paying for Codex or Claude Code? Keep using your account with no extra fee from Artёmio. Your plan’s limits still apply.',
            'Уже платите за Codex или Claude Code? Пользуйтесь своим аккаунтом без доплаты за Artёmio. Лимиты тарифа сохраняются.')}</p>
          ${link('connect-models',t('Connect a model', 'Подключить модель'))}
        </div>
        <div class="connections">
          <article>${icon('infinity',24)}<h3>${continueChat}</h3>
            <p>Codex · Claude Code · Antigravity CLI</p></article>
          <article>${icon('laptop',24)}<h3>${t('Run a local model', 'Запустите модель локально')}</h3>
            <p>Ollama · LM Studio</p></article>
          <article>${icon('api',24)}<h3>${t('Connect an API', 'Подключитесь по API')}</h3>
            <p>OpenAI · Google Gemini · Anthropic · OpenRouter · ${t('OpenAI-compatible server', 'Свой сервер, совместимый с OpenAI')}</p></article>
        </div>
      </div>
    </section>

    <section class="block wrap split start" id="start">
      <div>
        <span class="eyebrow">${t('Quick start', 'Быстрый старт')}</span>
        <h2>${t('Get started', 'Как начать')}</h2>
        <p>${t('On first launch, choose whether to allow microphone and screen access. After setup, Artёmio downloads the default speech model, GigaAM v4 (about 242 MB).',
          'При первом запуске выберите, разрешить ли доступ к микрофону и экрану. После настройки Artёmio по умолчанию скачает модель распознавания речи GigaAM v4 (около 242 МБ).')}</p>
        <ol>
          <li>${t('Select <strong>Next</strong> to choose a provider or <strong>Skip</strong> to go straight to <strong>Home</strong>.',
            'Нажмите <strong>Далее</strong>, чтобы выбрать сервис, или <strong>Пропустить</strong>, чтобы сразу перейти на главную.')}</li>
          <li>${t('Connect a model in <strong>Settings → Account</strong>.', 'Подключите модель в разделе <strong>Настройки → Аккаунт</strong>.')}</li>
          <li>${t('On <strong>Home</strong>, start a meeting or resume a chat and select your project materials.', 'В разделе <strong>Главная</strong> начните встречу или откройте чат и выберите материалы проекта.')}</li>
          <li>${t('Check your audio. Get everyone’s permission before recording.', 'Проверьте звук и получите согласие участников перед записью.')}</li>
        </ol>
        <div class="start-actions">
          <a class="button primary" href="https://github.com/avslyv/artemio/releases" target="_blank" rel="noopener noreferrer" aria-label="${t('Download Artёmio from GitHub (opens in a new tab)', 'Скачать Artёmio с GitHub (откроется в новой вкладке)')}">
            ${icon('download')} ${t('Download', 'Скачать')}
          </a>
          ${link('quick-start',t('First session walkthrough', 'Пошаговая инструкция'))}
        </div>
      </div>
      <div class="os-picker">
        <div class="os-options">
          ${platforms.map((name,i) => `<button type="button" data-os="${i}" aria-pressed="${i===0}" aria-controls="setup-${i}">${os(name)}</button>`).join('')}
        </div>
        ${steps.map(([id,name,desc,code,install = ''],i) => `<article id="setup-${i}">
          <h3>${name}</h3>${install}
          <p>${desc}</p>
          <h4>${t('From the project directory', 'Из папки с исходниками')}</h4>
          <pre><code>${code}</code></pre>
          ${link(id,t('Full setup instructions', 'Подробная инструкция'))}
        </article>`).join('\n')}
      </div>
    </section>

    <section class="wrap block split faq" id="faq">
      <div>
        <span class="eyebrow">${t('FAQ','Вопросы')}</span>
        <h2>${t('Before your first call', 'Перед первым звонком')}</h2>
        ${link('',t('Read the full guide', 'Открыть руководство'))}
      </div>
      <div>${questions.map(([question, answer, id, label]) => `<details>
        <summary>${question}${icon('plus')}</summary>
        <p>${answer}</p>${link(id,label)}
      </details>`).join('\n')}</div>
    </section>`
}
