# 🖥️ Browser live view

[![status](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7216)

Watch the agent's browser live and take over when it needs you — logins, captchas, 2FA — then hand control back.

**Upstream discussion:** [HKUDS/nanobot#7216](https://github.com/HKUDS/nanobot/issues/7216) (declined for the core; lives here).

This add-on is available in two forms:

- **Companion container — CDP live view (recommended, zero patches):** [`companion-cdp/`](companion-cdp/) runs headless Chromium + Playwright MCP (`@playwright/mcp@0.0.87`) with a lightweight CDP WebSocket + `<canvas>` viewer and `/welcome` start page — no `Xvfb`, `x11vnc`, or noVNC needed. Pair it with [External apps](../external-apps/) to drive it inside the WebUI.
- **Companion container — noVNC (zero patches):** [`companion/`](companion/) runs Chromium on `Xvfb` + `x11vnc` + noVNC (`@playwright/mcp@0.0.87`) over Streamable HTTP in a separate container — nothing in nanobot changes.
- **Built-in patch series (8 commits):** [`patches/`](patches/) builds Chromium into the nanobot image and embeds a dedicated Browser panel directly in the WebUI.

## What it does

- Installs a real browser for the agent inside the nanobot Docker image: Chromium driven through Playwright MCP, registered automatically as the `browser` MCP server.
- Runs the browser on a virtual display and shows it **live in a Browser panel of the WebUI**. The panel opens by itself when the agent starts using the browser, or from the **Browser** button in the thread header.
- Lets you **take over** mouse and keyboard to solve a CAPTCHA, log in or type a 2FA code; the agent continues in the same browser afterwards.
- Gives the agent a `browser_request_human` tool to ask for that handover in the chat.
- Keeps the browser profile in the workspace, so logins survive restarts.

## Screenshots

<!-- Screenshots will be added. -->

## Install (recommended: companion container)

- For the lightweight CDP live view (no `Xvfb`/VNC, adaptive panel sizing, multi-client sync), see [`companion-cdp/README.md`](companion-cdp/README.md).
- For the classic noVNC virtual-display setup, see [`companion/README.md`](companion/README.md).

## Install (alternative: built-in patch series)

This variant is a **patch series** (8 commits) plus one Docker build argument.

| | |
|---|---|
| Pinned nanobot commit | [`09f47c568`](https://github.com/HKUDS/nanobot/commit/09f47c5688a094e66cb598c70fbbc820c0cc4c92) (15 Dec 2026) |
| Patches | [`patches/`](patches/) — `NANOBOT_SYSTEM_TOOLS` hook, Docker browser group, takeover mode, WebUI panel |
| Image size | about +2.1 GB (Chromium and its dependencies) |
| Memory | give the gateway at least 2 GB |

1. Get nanobot at the pinned commit and apply the patches:

   ```bash
   git clone https://github.com/HKUDS/nanobot.git
   cd nanobot
   git checkout 09f47c5688a094e66cb598c70fbbc820c0cc4c92
   git am /path/to/nanobot-addons/addons/browser-live-view/patches/*.patch
   ```

2. Build the image with the browser tools group and start it with the repository's `docker-compose.yml`:

   ```bash
   NANOBOT_SYSTEM_TOOLS=browser docker compose build
   docker compose up -d
   ```

   In `docker-compose.yml`, raise `deploy.resources.limits.memory` of `nanobot-gateway` to at least `2G`.

3. Open the WebUI. No `config.json` entry is needed: the gateway finds the browser wrapper and registers the `browser` MCP server on start.

4. Teach the agent to hand over. Add to your `AGENTS.md` or a skill:

   > When a page needs a CAPTCHA, login, 2FA code or payment confirmation, call `browser_request_human` with what you need, end your turn, and wait for the user's reply before continuing. The user finishes the step in the WebUI Browser panel.

See [docs/install-patches.md](../../docs/install-patches.md) for updating and rollback.

## Configuration

- **Headless instead of live view:** set `NANOBOT_BROWSER_HEADLESS=1` in the `env` block of the `browser` MCP server.
- **Custom arguments or timeout:** a manually configured `browser` entry under `tools.mcpServers` always wins:

  ```json
  "browser": { "command": "nanobot-browser-mcp", "args": [], "toolTimeout": 120 }
  ```

- **Output files:** screenshots and downloads go to `~/.nanobot/workspace/browser`.

## Limits and security notes

- The live view is served over the WebUI's own authenticated connection. No VNC port is published and there is no separate VNC password: anyone who can open the WebUI can watch and drive the browser.
- The browser profile in `~/.nanobot/workspace/browser/profile` holds your logins. Treat it as a secret; delete it to sign out everywhere.
- Chromium runs without its sandbox inside the container. Do not point it at untrusted sites while signed in to important accounts.
- Several viewers can drive the same display at once; agree on one driver at a time.
- The WebUI bundles noVNC (MPL-2.0); the notice is included in the patches.

## Compatibility

| nanobot commit | Status |
|---|---|
| `09f47c568` (15 Dec 2026) | Tested — pytest, ruff, typecheck, WebUI build and vitest pass |
| `a7c06ad33` (12 Dec 2026) | Previously tested |
| v0.5.0 release | Not tested |

## Notes

The maintainers prefer the browser and its live view outside the core ([#7216](https://github.com/HKUDS/nanobot/issues/7216)). Both [`companion-cdp/`](companion-cdp/) and [`companion/`](companion/) provide zero-patch companion setups alongside the [External apps](../external-apps/) add-on.

## Uninstall

For the patch version, rebuild from the pristine upstream commit as described in [../../docs/install-patches.md](../../docs/install-patches.md). For the companion container, stop the container and remove the MCP entry.
