# 📋 SQLite WAL Kanban Board

[![proposed](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7389)

Persistent SQLite WAL Kanban board, async full-MCP worker dispatcher, `/kanban` slash commands (with Telegram inline approval buttons), and a dedicated **Kanban** tab in the WebUI (`#/kanban`).

**Upstream status:** proposed in [HKUDS/nanobot#7389](https://github.com/HKUDS/nanobot/issues/7389).

## What it does

- **Durable SQLite WAL storage (`<workspace>/state/kanban.sqlite3`):**
  - Cards support priorities, `parent_id` subtasks, `depends_on` DAG auto-promotion, exclusive `resources` locks, board pause/resume, and automatic recovery of interrupted `in_progress` cards on gateway restart.
- **Async full-MCP worker dispatcher:**
  - Executes ready cards concurrently (bounded by `maxConcurrentWorkers` and disjoint `resources`) in isolated `kanban:<id>` sessions with full access to all configured MCP servers.
  - Supports human approval gates (`waiting_approval` -> `approve` / `reject` / `cancel`), Telegram inline buttons, `/kanban` commands, and Dream `history.jsonl` recording (`recordToDream`).
- **Interactive WebUI tab (`#/kanban`) & HTTP API:**
  - 5 columns (**Backlog**, **Ready**, **In Progress**, **Waiting Approval**, **Done / Failed**), drag-and-drop transitions, modal create/subtask forms, one-click task breakdown (**Decompose**), inline editing, and a **Worker log** transcript tab across all 12 locale files.

## Install

This add-on is a **patch** (1 commit).

| | |
|---|---|
| Pinned nanobot commit | [`52792e2ff`](https://github.com/HKUDS/nanobot/commit/52792e2ff11abc9f8e65ce41d83ff79a68d0b1a8) (16 Dec 2026) |
| Patches | [`patches/`](patches/) — SQLite WAL store, dispatcher, `kanban` tool & slash command, WebUI API & `#/kanban` view |
| Branch | [`Mr-Coquin/nanobot:feat/sqlite-kanban`](https://github.com/Mr-Coquin/nanobot/tree/feat/sqlite-kanban) |

1. Get nanobot at the pinned commit and apply the patch:

   ```bash
   git clone https://github.com/HKUDS/nanobot.git
   cd nanobot
   git checkout 52792e2ff11abc9f8e65ce41d83ff79a68d0b1a8
   git am /path/to/nanobot-addons/addons/sqlite-kanban/patches/*.patch
   ```

2. Build and start with the repository's `docker-compose.yml` (Stage 1 builds the updated WebUI):

   ```bash
   docker compose build && docker compose up -d
   ```

3. Enable `agents.defaults.kanban.enabled` in `config.json` and open `#/kanban` in the WebUI.

See [docs/install-patches.md](../../docs/install-patches.md) for updating and rollback.

## Configuration

Add `"kanban"` under `agents.defaults` in `config.json` (disabled by default):

```json
"agents": {
  "defaults": {
    "kanban": {
      "enabled": true,
      "maxConcurrentWorkers": 2,
      "pollIntervalSeconds": 2.0,
      "recordToDream": true
    }
  }
}
```

| Field | Rules | Default |
|---|---|---|
| `enabled` | Enable SQLite Kanban store, dispatcher, tool, command, and WebUI tab | `false` |
| `maxConcurrentWorkers` | Maximum concurrent background card workers (`>= 1`) | `2` |
| `pollIntervalSeconds` | Fallback dispatcher poll interval in seconds | `2.0` |
| `recordToDream` | Append completed card summaries to `memory/history.jsonl` | `true` |

## Compatibility

| nanobot commit | Status |
|---|---|
| `52792e2ff` (16 Dec 2026) | Tested — pytest, ruff, locale check, typecheck, WebUI build, and vitest pass |

## Uninstall

Rebuild your image from the pristine upstream commit without this patch, as described in [../../docs/install-patches.md](../../docs/install-patches.md). Your existing `<workspace>/state/kanban.sqlite3` file can be left in place or deleted manually.
