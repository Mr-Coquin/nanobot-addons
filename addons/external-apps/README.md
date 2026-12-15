# 🧩 External apps in the WebUI

[![proposed](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7362)

Embed any external web app inside the nanobot WebUI — a live browser view (`nanobot-browser` noVNC), an n8n editor, or a monitoring dashboard — configured directly under **Settings → External apps**.

**Upstream status:** proposed in [HKUDS/nanobot#7362](https://github.com/HKUDS/nanobot/issues/7362).

## What it does

- Adds a **Settings → External apps** page where you can add, edit and remove up to 20 pinned web apps (each with a name and an `http://` or `https://` URL), saved immediately to `config.json` without restarting the gateway.
- Shows an **External apps** button in the chat header whenever at least one app is configured.
- Opens a resizable side panel next to the chat with app-switcher tabs (keyboard accessible with `ArrowLeft` / `ArrowRight` / `Home` / `End`), an embedded `<iframe>`, **Reload**, **Open in new tab**, and **Close** controls.
- Pairs cleanly with the [`nanobot-browser` companion container](../browser-live-view/companion/) (`http://127.0.0.1:6080/vnc.html` or your reverse-proxy `https://.../vnc.html`) so you can drive the agent's browser without leaving the WebUI.

## Screenshots

<!-- Screenshots will be added. -->

## Install

This add-on is a **patch series** (3 commits).

| | |
|---|---|
| Pinned nanobot commit | [`09f47c568`](https://github.com/HKUDS/nanobot/commit/09f47c5688a094e66cb598c70fbbc820c0cc4c92) (15 Dec 2026) |
| Patches | [`patches/`](patches/) — backend `webui.externalApps` config/API, Settings UI and embedded viewer panel |
| Branch | [`Mr-Coquin/nanobot:feat/webui-external-apps`](https://github.com/Mr-Coquin/nanobot/tree/feat/webui-external-apps) |

1. Get nanobot at the pinned commit and apply the patches:

   ```bash
   git clone https://github.com/HKUDS/nanobot.git
   cd nanobot
   git checkout 09f47c5688a094e66cb598c70fbbc820c0cc4c92
   git am /path/to/nanobot-addons/addons/external-apps/patches/*.patch
   ```

2. Build and start with the repository's `docker-compose.yml`:

   ```bash
   docker compose build && docker compose up -d
   ```

3. Open **Settings → External apps** in the WebUI and add your first app. Once saved, the **External apps** button appears in the chat header right away.

See [docs/install-patches.md](../../docs/install-patches.md) for updating and rollback.

## Configuration

Apps are stored under `webui.externalApps` in `config.json` (both `externalApps` and `external_apps` are accepted):

```json
"webui": {
  "externalApps": [
    {
      "id": "browser",
      "name": "Browser",
      "url": "https://your-host.example/vnc.html"
    }
  ]
}
```

| Field | Rules |
|---|---|
| `id` | Unique, 1–64 characters (`A–Z`, `a–z`, `0–9`, `-`, `_`) |
| `name` | Non-empty display label shown on the panel tab (max 80 characters) |
| `url` | Absolute `http://` or `https://` URL with a host and no whitespace |

## Limits and security notes

- Only `http://` and `https://` URLs with a non-empty host are accepted by both the backend schema and the UI (`javascript:`, `data:`, `file:`, and malformed URLs are rejected).
- Only add URLs of services you trust: embedded frames run interactive web apps such as noVNC or admin UIs with `referrerPolicy="no-referrer"`, and are not sandboxed away from their own origin cookies/WebSockets so tools like noVNC and n8n work normally.
- If a target site blocks framing via `X-Frame-Options` or `Content-Security-Policy` (`frame-ancestors`), the browser will refuse to render inside the iframe; use the panel's **Open in new tab** button for those sites.
- When serving nanobot WebUI over HTTPS (for example via Tailscale Serve or a reverse proxy), target `http://` URLs on non-loopback hosts may be blocked as mixed content by the browser — expose embedded services over HTTPS on the same origin or another HTTPS endpoint.

## Compatibility

| nanobot commit | Status |
|---|---|
| `09f47c568` (15 Dec 2026) | Tested — pytest, ruff, typecheck, WebUI build and vitest pass |

## Uninstall

Rebuild your image from the pristine upstream commit without these patches, as described in [../../docs/install-patches.md](../../docs/install-patches.md). If `config.json` still contains a `webui.externalApps` block, unpatched nanobot ignores unknown keys or you can remove the block manually.
