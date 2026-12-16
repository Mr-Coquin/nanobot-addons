# Дополнения для nanobot от Mr Coquin

<div align="center">

**Патчи, контейнеры-компаньоны и конфигурационные рецепты для [nanobot](https://github.com/HKUDS/nanobot) — функции, которые не входят в ядро намеренно.**

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![nanobot add-ons](https://img.shields.io/badge/nanobot-add--ons-blue.svg)](https://github.com/HKUDS/nanobot)
[![unofficial](https://img.shields.io/badge/unofficial-orange.svg)](#дисклеймер)

</div>

**English version:** [README.md](README.md)

## Что это такое

[nanobot](https://github.com/HKUDS/nanobot) — лёгкий персональный ИИ-ассистент, и его разработчики намеренно сохраняют ядро компактным. Из-за этого полезные функции иногда отклоняют или долго не принимают, потому что им не место в маленьком ядре. Этот репозиторий — общественный дом для таких функций: любой может их установить, а ядро остаётся небольшим.

Здесь три вида дополнений:

- **Патчи** — накладываются поверх конкретного апстрим-коммита nanobot и устанавливаются сборкой Docker-образа.
- **Контейнеры-компаньоны** — отдельные контейнеры, подключаемые к nanobot по MCP.
- **Конфигурационные рецепты** — фрагменты для `config.json`, вообще не требующие изменений кода.

Плюс **Dockerfile-надстройки**: готовые слои поверх уже собранного Docker-образа nanobot (медиа-инструменты, офисные инструменты) без патчей в исходный код.

## Дисклеймер

Этот проект **неофициальный** и **не связан с HKUDS или разработчиками nanobot**.

- nanobot распространяется по лицензии MIT (Copyright (c) 2025-present Xubin Ren and the nanobot contributors). См. [апстрим-репозиторий](https://github.com/HKUDS/nanobot) и его лицензию.
- Патчи изменяют nanobot. Исходная лицензия и авторские права действуют для изменённого кода; этот проект распространяет только сами файлы патчей. См. [NOTICE.md](NOTICE.md).
- Дополнения могут ломаться при обновлениях nanobot. Каждое дополнение указывает апстрим-коммит, с которым оно тестировалось, — проверяйте это перед установкой.
- Если функция из каталога попала в апстрим — **используйте апстрим-версию**. Каталог укажет на неё и прекратит поддержку дополнения.

## Каталог

| | Дополнение | Вид | Установка | Статус в апстриме | Описание |
|---|---|---|---|---|---|
| 📁 | [Файловый менеджер](addons/file-manager/) | Патч | ✅ | [![обсуждается](https://img.shields.io/badge/status-under_discussion-yellow.svg)](https://github.com/HKUDS/nanobot/issues/6822) | Просмотр, скачивание и загрузка файлов рабочей папки чата из WebUI. Создание/переименование/перемещение/редактирование/удаление в корзину — опциональные переключатели в настройках, по умолчанию выключены. |
| 🔊 | [Голосовые ответы (TTS)](addons/spoken-replies/) | Патч | ✅ | [![предложено](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7217) | Голосовые ответы в Telegram и в WebUI. |
| 📄 | [Просмотр документов](addons/document-preview/) | Патч | ✅ | [![в плане (P2)](https://img.shields.io/badge/status-planned_(P2)-yellow.svg)](https://github.com/HKUDS/nanobot/issues/7218) | Полноформатный просмотр PDF и документов Office в WebUI. |
| 🖥️ | [Живой просмотр браузера](addons/browser-live-view/) | Контейнер-компаньон + патч | ✅ | [![отклонено в апстриме](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7216) | Наблюдать за браузером агента и перехватывать управление для входов и 2FA. |
| 🎬 | [Медиа-инструменты для Docker](addons/docker-media-tools/) | Dockerfile-надстройка | ✅ | [![отклонено в апстриме](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7214) | ffmpeg, Node.js и yt-dlp поверх вашего образа nanobot. |
| 📑 | [Офисные инструменты для Docker](addons/docker-office-tools/) | Dockerfile-надстройка | ✅ | [![отклонено в апстриме](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7215) | Headless LibreOffice и шрифты поверх вашего образа nanobot. |
| 🔌 | [Подключение SandBase](addons/sandbase-connection/) | Конфигурационный рецепт | ✅ | [![отклонено в апстриме](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7219) | SandBase через кастомное OpenAI-совместимое подключение, без изменений кода. |
| 🤫 | [Молчаливые cron-ответы](addons/silent-cron-replies/) | Патч | ✅ | [![ещё не предложено](https://img.shields.io/badge/status-not_proposed_yet-lightgrey.svg)](#) | Планируемые проверки, которые молчат, когда докладывать нечего (`NO_REPLY`). |
| 🧩 | [Внешние приложения в WebUI](addons/external-apps/) | Патч | ✅ | [![предложено](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7362) | Показ любого веб-приложения (просмотр браузера, n8n, дашборды) внутри WebUI, настраивается в настройках. |
| 📨 | [Режим очереди сессии (`queueMode`)](addons/session-queue-mode/) | Патч | ✅ | [![предложено](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7388) | Выбор `steer` (по умолчанию) или `followup`, чтобы входящие сообщения во время работы агента ставились в очередь, а не обрывали текущий ход. |
| 📋 | [Канбан-доска на SQLite WAL](addons/sqlite-kanban/) | Патч | ✅ | [![предложено](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7389) | Постоянная доска задач с зависимостями, блокировкой ресурсов, асинхронными MCP-воркерами, согласованием и вкладкой `#/kanban` в WebUI. |

## Как работает установка

У каждого дополнения свой README с точными шагами. Коротко:

- **Патч** — вы собираете Docker-образ из зафиксированного апстрим-коммита nanobot с выбранными патчами. Файлы на месте не перезаписываются; откат — пересборка без патчей. См. [docs/install-patches.md](docs/install-patches.md).
- **Контейнер-компаньон** — вы добавляете контейнер через `docker compose` и одну MCP-запись в конфигурации nanobot. Сам nanobot не меняется.
- **Конфигурационный рецепт** — вы копируете фрагмент в `config.json` nanobot. Без пересборки и патчей; для удаления уберите фрагмент.
- **Dockerfile-надстройка** — вы собираете тонкий слой `FROM` ваш базовый образ nanobot (`docker build --build-arg BASE_IMAGE=...` или `docker-compose.override.yml`) без патчей в исходный код nanobot.

## Совместимость

Патчи делаются против **конкретного апстрим-коммита** nanobot и гарантированно накладываются только на него. В README каждого дополнения указан коммит (или версия), с которым оно собрано и протестировано:

| Коммит nanobot | Статус |
|---|---|
| `<коммит>` | Протестировано |

Перед установкой проверьте, что ваша база совпадает, и будьте готовы подождать обновлённые патчи, когда nanobot обновится.

## Участие / обратная связь

- Одна папка на дополнение в `addons/`, с README по существующей структуре.
- Патчи должны быть протестированы против зафиксированного апстрим-коммита, и этот коммит должен быть указан в README дополнения.
- Ошибки и пожелания приветствуются — см. [CONTRIBUTING.md](CONTRIBUTING.md) и шаблоны issue.
