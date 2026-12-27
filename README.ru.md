<h1 align="center"><a href="https://github.com/avslyv/artemio">Artёmio</a> Website</h1>
<p align="center">
  <strong><a href="https://avslyv.github.io/getartemio/ru/">Сайт</a></strong> ·
  <strong><a href="https://avslyv.github.io/getartemio/ru/guide/">Руководство</a></strong> ·
  <strong><a href="https://github.com/avslyv/artemio">Репозиторий приложения</a></strong><br>
  <a href="README.md" lang="en"><img src="assets/icons/flag-gb.svg" width="21" height="14" align="absmiddle" alt="">&nbsp;English</a> ·
  <strong><img src="assets/icons/flag-ru.svg" width="21" height="14" align="absmiddle" alt="">&nbsp;Русский</strong>
</p>

В этом репозитории хранятся статический лендинг и руководство Artёmio. Английские страницы открываются по адресам `/` и `/guide/`, русские — по адресам `/ru/` и `/ru/guide/`. Переключатель EN/RU сохраняет ссылку на выбранный раздел. В обеих версиях руководства есть оглавление и локальный поиск.

## Возможности Artёmio

Руководство описывает Artёmio 0.2.0. Значок показывает самый большой номер версии среди [тегов GitHub](https://github.com/avslyv/artemio/tags). Тег может появиться до публикации сборки. Скачать приложение можно в разделе [Releases](https://github.com/avslyv/artemio/releases).

| Задача | Куда перейти |
| --- | --- |
| Посмотреть приложение в работе | [Собеседование с таймкодами](https://avslyv.github.io/getartemio/ru/#interviews) · [Конспект встречи и проектирование системы](https://avslyv.github.io/getartemio/ru/#demos) |
| Установить приложение или запустить его из терминала | [Первый запуск на Mac](https://avslyv.github.io/getartemio/ru/guide/#first-launch-on-macos) · [Windows](https://avslyv.github.io/getartemio/ru/guide/#windows) · [Linux и Wayland](https://avslyv.github.io/getartemio/ru/guide/#linux) · [CLI](https://avslyv.github.io/getartemio/ru/guide/#terminal-controls) |
| Подготовить выступление или вести записи на встрече | [Суфлёр](https://avslyv.github.io/getartemio/ru/guide/#teleprompter-scripts) · [Заметки и холсты](https://avslyv.github.io/getartemio/ru/guide/#personal-notes-and-canvases) · [План встречи](https://avslyv.github.io/getartemio/ru/guide/#track-a-meeting) |
| Настроить окна и найти прошлый разговор | [Рабочие пространства](https://avslyv.github.io/getartemio/ru/guide/#windows-and-workspaces) · [Поиск по истории и время ответа](https://avslyv.github.io/getartemio/ru/guide/#project-meetings) |
| Сохранить или восстановить данные | [Хранение в SQLite и перенос профиля](https://avslyv.github.io/getartemio/ru/guide/#local-storage-and-migration) · [Восстановление после сбоя](https://avslyv.github.io/getartemio/ru/guide/#crash-recovery) |
| Подключить инструменты проекта | [Obsidian](https://avslyv.github.io/getartemio/ru/guide/#obsidian) · [Захват экрана](https://avslyv.github.io/getartemio/ru/guide/#recording-screenshots-and-chat) · [Фоновые задачи и MCP](https://avslyv.github.io/getartemio/ru/guide/#background-tasks-and-mcp) · [20 сценариев n8n](https://avslyv.github.io/getartemio/ru/guide/#20-workflows) |
| Продолжить работу на другом компьютере | [Зашифрованная синхронизация](https://avslyv.github.io/getartemio/ru/guide/#encrypted-history-sync) · [Запуск своего сервера](https://avslyv.github.io/getartemio/ru/guide/#run-your-own-sync-server) · [Подключение устройств](https://avslyv.github.io/getartemio/ru/guide/#connect-your-devices) · [Синхронизация изображений и текста документов](https://avslyv.github.io/getartemio/ru/guide/#optional-data) · [Что происходит с данными](https://avslyv.github.io/getartemio/ru/guide/#how-sync-handles-your-data) |
| Проверить обновления | [Как работают обновления](https://avslyv.github.io/getartemio/ru/guide/#how-updates-work) · [Откуда берётся версия в README](https://avslyv.github.io/getartemio/ru/guide/#version-in-the-readme) |
| Разобраться в исходном коде приложения | [Технологии](https://avslyv.github.io/getartemio/ru/guide/#tech-stack) · [Структура репозитория](https://avslyv.github.io/getartemio/ru/guide/#repository-layout) · [Разработка и тесты](https://avslyv.github.io/getartemio/ru/guide/#development-and-tests) |

## Просмотр

Запустите сервер из корня сайта. Для просмотра уже собранных страниц Node.js не нужен.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Откройте [английскую](http://127.0.0.1:8000/) или [русскую](http://127.0.0.1:8000/ru/) версию. Можно также открыть `index.html` в браузере.

## Обновление из проекта

Для совместной работы над сайтом и приложением используйте Node.js 22.16+ и npm. По умолчанию сборка читает файлы из соседнего каталога `../artemio`, включая ещё не закоммиченные правки документации.

```sh
npm ci
npm run build
npm test
```

Чтобы указать другое расположение проекта, выполните `npm run build -- /path/to/artemio`. Сборка читает обе версии README приложения, копирует медиа и лицензионные уведомления, затем записывает четыре HTML-файла и [sitemap.xml](sitemap.xml). Исходники приложения остаются без изменений.

- `scripts/landing.mjs` содержит короткие тексты лендинга на двух языках, инструкции для платформ и разметку демонстраций. При изменении функций приложения обновите эти тексты вместе с обеими версиями README приложения.
- `scripts/shared.mjs` задаёт общий каркас страниц, ссылки и метаданные.
- `scripts/build.mjs` собирает руководство из двух README приложения и глав об инструментах для встреч, n8n, синхронизации, выпусках и промптах из `docs/`. У разделов на двух языках общие адреса. Сохраняйте одинаковый порядок и уровень заголовков.
- Главы о синхронизации редактируйте в `docs/sync.md` и `docs/sync.ru.md` в репозитории приложения. При сборке ссылка из каждого README ведёт к главе на том же языке.
- В [content/](content/) находятся инструкции по первому запуску на Mac и русский перевод `docs/meeting-tools.md`. При изменении английской главы проверьте перевод.
- Из обеих версий руководства можно скачать одни и те же сценарии n8n. Сборка копирует JSON из `src/main/n8n/workflows/` приложения в [assets/workflows/](assets/workflows/). Редактируйте оригиналы в приложении.
- В репозитории приложения GitHub Actions публикует `en.svg` и `ru.svg` в ветке `readme-splash`. Сборка сайта не обращается к GitHub. Браузер заменяет текстовую ссылку на теги значком версии только после загрузки картинки.
- `site.js` управляет анимациями, навигацией, поиском и выбором системы. Короткие демо повторяются, когда они видны и разрешена анимация. Видео собеседования запускается по нажатию. Таймкоды находятся в `scripts/landing.mjs`. При замене роликов обновите обложки `interview.webp` и `interview-en.webp` в `assets/media/`. Стили находятся в `styles.css` и `guide.css`.
- `npm test` проверяет локальные ссылки, якоря, переключение языка, шаблоны n8n, ссылки на версии, демонстрации, метаданные страниц и карту сайта.

Для GitHub Pages выберите публикацию из корня ветки `main`. Включите в коммит готовые страницы, `sitemap.xml`, ресурсы и `.nojekyll`. Сборка берёт адрес сайта из `siteUrl` в `scripts/shared.mjs` для канонических ссылок, языковых версий, метаданных Open Graph и карты сайта. Для локального просмотра ссылки в меню и пути к ресурсам остаются относительными.

## Материалы

Материалы Artёmio и условия их использования описаны в [уведомлении автора](assets/notices/copyright.txt), [AGPL-3.0-only](assets/notices/AGPL-3.0.txt) и [уведомлениях о компонентах](assets/notices/third-party.txt). Шрифт Geist поставляется с [OFL](assets/fonts/OFL.txt). Знаки сервисов взяты из [Lobe Icons](https://github.com/lobehub/lobe-icons) версии 1.107.0 с [лицензией MIT](assets/providers/LICENSE.txt).
