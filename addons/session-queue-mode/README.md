# 📨 Session Queue Mode (`steer` / `followup`)

[![proposed](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7388)

Choose whether an incoming message arriving while a session is busy cancels the running turn (`steer`) or waits politely in a per-session queue for the next turn (`followup`).

**Upstream status:** proposed in [HKUDS/nanobot#7388](https://github.com/HKUDS/nanobot/issues/7388).

## What it does

- Adds `agents.defaults.queueMode` (also accepted as `queue_mode` in JSON) with two values:
  - `"steer"` (default) — existing interrupt/steering behavior.
  - `"followup"` — keeps inbound messages queued on the session inbox until the active turn finishes, then runs the next turn sequentially.
- Works uniformly across channels (Telegram, WebUI, etc.) and applies on live config reload without restarting the gateway.

## Install

This add-on is a **patch** (1 commit).

| | |
|---|---|
| Pinned nanobot commit | [`52792e2ff`](https://github.com/HKUDS/nanobot/commit/52792e2ff11abc9f8e65ce41d83ff79a68d0b1a8) (16 Dec 2026) |
| Patches | [`patches/`](patches/) — schema, live settings, agent loop, and unit tests |
| Branch | [`Mr-Coquin/nanobot:feat/session-queue-mode`](https://github.com/Mr-Coquin/nanobot/tree/feat/session-queue-mode) |

1. Get nanobot at the pinned commit and apply the patch:

   ```bash
   git clone https://github.com/HKUDS/nanobot.git
   cd nanobot
   git checkout 52792e2ff11abc9f8e65ce41d83ff79a68d0b1a8
   git am /path/to/nanobot-addons/addons/session-queue-mode/patches/*.patch
   ```

2. Build and start with the repository's `docker-compose.yml`:

   ```bash
   docker compose build && docker compose up -d
   ```

3. Enable `"followup"` mode in `config.json` (or switch back to `"steer"` at any time).

See [docs/install-patches.md](../../docs/install-patches.md) for updating and rollback.

## Configuration

Add `"queueMode"` under `agents.defaults` in `config.json`:

```json
"agents": {
  "defaults": {
    "queueMode": "followup"
  }
}
```

| Field | Values | Default |
|---|---|---|
| `queueMode` | `"steer"` \| `"followup"` | `"steer"` |

## Compatibility

| nanobot commit | Status |
|---|---|
| `52792e2ff` (16 Dec 2026) | Tested — pytest and ruff pass |

## Uninstall

Rebuild your image from the pristine upstream commit without this patch, as described in [../../docs/install-patches.md](../../docs/install-patches.md), and remove `agents.defaults.queueMode` from `config.json`.
