# nanobot Add-ons by Mr Coquin

<div align="center">

**Patches, companion containers and config recipes for [nanobot](https://github.com/HKUDS/nanobot) — the features the core keeps out on purpose.**

[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![nanobot add-ons](https://img.shields.io/badge/nanobot-add--ons-blue.svg)](https://github.com/HKUDS/nanobot)
[![unofficial](https://img.shields.io/badge/unofficial-orange.svg)](#disclaimer)

</div>

## What is this

[nanobot](https://github.com/HKUDS/nanobot) is a lightweight personal AI assistant, and its maintainers intend to keep the core that way. That means good features sometimes get declined, or sit unmerged for a while, because they do not belong in a small core. This repository is a community home for those features: anyone can install them, and the core stays small.

Three kinds of add-ons live here:

- **Patches** — applied on top of a specific upstream nanobot commit and installed by building a Docker image.
- **Companion containers** — separate containers connected to nanobot over MCP.
- **Config recipes** — snippets for `config.json` that need no code changes at all.

Plus **Dockerfile overlays**: standalone `Dockerfile` layers you build on top of an existing nanobot Docker image (media tools, office tools), with no patches to nanobot itself.

## Disclaimer

This project is **unofficial** and is **not affiliated with HKUDS or the nanobot maintainers**.

- nanobot is MIT-licensed by its authors (Copyright (c) 2025-present Xubin Ren and the nanobot contributors). See the [upstream repository](https://github.com/HKUDS/nanobot) and its license.
- Patches modify nanobot. The original license and copyright apply to the patched code; this project only distributes the patch files. See [NOTICE.md](NOTICE.md).
- Add-ons may break whenever nanobot updates. Each add-on states the upstream commit it was tested with — check that before installing.
- If a feature from this catalog gets merged upstream, **use the upstream version**. This catalog will point to it and stop maintaining the add-on.

## Catalog

| | Add-on | Kind | Install | Upstream status | Description |
|---|---|---|---|---|---|
| 📁 | [File manager](addons/file-manager/) | Patch | ✅ | [![under discussion](https://img.shields.io/badge/status-under_discussion-yellow.svg)](https://github.com/HKUDS/nanobot/issues/6822) | Browse, download and upload the files of a chat's workspace from the WebUI. Create/rename/move/edit/overwrite/delete-to-trash are optional switches in settings, all off by default. |
| 🔊 | [Spoken replies (TTS)](addons/spoken-replies/) | Patch | ✅ | [![proposed](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7217) | Voice replies on Telegram and in the WebUI. |
| 📄 | [Document preview](addons/document-preview/) | Patch | ✅ | [![planned (P2)](https://img.shields.io/badge/status-planned_(P2)-yellow.svg)](https://github.com/HKUDS/nanobot/issues/7218) | Full-size PDF and Office document preview in the WebUI. |
| 🖥️ | [Browser live view](addons/browser-live-view/) | Companion container + patch | ✅ | [![declined upstream](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7216) | Watch the agent's browser and take over for logins and 2FA. |
| 🎬 | [Media tools for Docker](addons/docker-media-tools/) | Dockerfile overlay | ✅ | [![declined upstream](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7214) | ffmpeg, Node.js and yt-dlp layered onto your nanobot image. |
| 📑 | [Office tools for Docker](addons/docker-office-tools/) | Dockerfile overlay | ✅ | [![declined upstream](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7215) | Headless LibreOffice and fonts layered onto your nanobot image. |
| 🔌 | [SandBase connection](addons/sandbase-connection/) | Config recipe | ✅ | [![declined upstream](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7219) | SandBase via a custom OpenAI-compatible connection, no code changes needed. |
| 🤫 | [Silent cron replies](addons/silent-cron-replies/) | Patch | ✅ | [![not proposed yet](https://img.shields.io/badge/status-not_proposed_yet-lightgrey.svg)](#) | Scheduled checks that stay silent when there is nothing to report (`NO_REPLY`). |
| 🧩 | [External apps in the WebUI](addons/external-apps/) | Patch | ✅ | [![proposed](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7362) | Show any web app (browser view, n8n, dashboards) inside the WebUI, configured in settings. |
| 📨 | [Session queue mode](addons/session-queue-mode/) | Patch | ✅ | [![proposed](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7388) | Choose `steer` (default) or `followup` queueing so messages arriving while a session is busy run sequentially instead of interrupting. |
| 📋 | [SQLite WAL Kanban board](addons/sqlite-kanban/) | Patch | ✅ | [![proposed](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7389) | Persistent SQLite WAL task board with dependencies, resource locks, async full-MCP workers, approval gates, and a WebUI `#/kanban` tab. |

## How installation works

Each add-on folder has its own README with exact steps. In short:

- **Patch** — you build a Docker image from a pinned upstream nanobot commit with your selected patches applied. No files are overwritten in place, and rolling back means rebuilding without the patches. See [docs/install-patches.md](docs/install-patches.md).
- **Companion container** — you add the container with `docker compose` and one MCP entry in nanobot's config. Nothing in nanobot itself changes.
- **Config recipe** — you copy a snippet into nanobot's `config.json`. No rebuild, no patching; remove the snippet to uninstall.
- **Dockerfile overlay** — you build a small overlay image `FROM` your base nanobot image (`docker build --build-arg BASE_IMAGE=...` or `docker-compose.override.yml`) without patching nanobot's source.

## Compatibility

Patches are made against a **specific upstream commit** of nanobot and are only guaranteed to apply there. Every add-on README lists the commit (or version) it was built and tested with, in a table like this:

| nanobot commit | Status |
|---|---|
| `<commit>` | Tested |

Before installing, check that your base matches, and expect to wait for updated patches when nanobot moves.

## Contributing / feedback

- One folder per add-on under `addons/`, with a README following the existing structure.
- Patches must be tested against a pinned upstream commit, and that commit must be listed in the add-on's README.
- Bug reports and add-on requests are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and the issue templates.

## License

Code and patches in this repository are released under the [MIT License](LICENSE). Patched parts of nanobot remain under nanobot's own MIT license — see [NOTICE.md](NOTICE.md).

---

**Русская версия:** [README.ru.md](README.ru.md)
