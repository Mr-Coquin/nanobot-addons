# 🖥️ Browser live view

[![status](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7216)

Watch the agent's browser live and take over when it needs you — logins, captchas, 2FA — then hand control back.

**Upstream discussion:** [HKUDS/nanobot#7216](https://github.com/HKUDS/nanobot/issues/7216) (declined for the core; lives here).

This add-on is a **patch** today; a **companion container** version is planned (see Roadmap).

## What it does

- Installs a real browser for the agent inside the nanobot Docker image: Chromium driven through Playwright MCP, registered automatically as the `browser` MCP server.
- Runs the browser on a virtual display and shows it **live in a Browser panel of the WebUI**. The panel opens by itself when the agent starts using the browser, or from the **Browser** button in the thread header.
- Lets you **take over** mouse and keyboard to solve a CAPTCHA, log in or type a 2FA code; the agent continues in the same browser afterwards.
- Gives the agent a `browser_request_human` tool to ask for that handover in the chat.
- Keeps the browser profile in the workspace, so logins survive restarts.

## Screenshots

<!-- Screenshots will be added. -->

## Install

This add-on is a **patch series** (7 commits) plus one Docker build argument.

| | |
|---|---|
| Pinned nanobot commit | [`a7c06ad33`](https://github.com/HKUDS/nanobot/commit/a7c06ad336fbadc7100c45dab7ebe361ecfaa51f) (12 Dec 2026) |
| Patches | [`patches/`](patches/) — Docker browser group, takeover mode, WebUI panel |
| Image size | about +2.1 GB (Chromium and its dependencies) |
| Memory | give the gateway at least 2 GB |

1. Get nanobot at the pinned commit and apply the patches:

   ```bash
   git clone https://github.com/HKUDS/nanobot.git
   cd nanobot
   git checkout a7c06ad336fbadc7100c45dab7ebe361ecfaa51f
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
| `a7c06ad33` (12 Dec 2026) | Tested — in daily use on a private instance |
| v0.5.0 release | Not tested |

## Roadmap

The maintainers prefer the browser and its live view outside the core ([#7216](https://github.com/HKUDS/nanobot/issues/7216)). The next version will move the browser into a **companion container** connected over MCP, with the live view shown through the planned [External apps](../external-apps/) add-on, so the patch becomes much smaller.

## Uninstall

For the patch version, rebuild from the pristine upstream commit as described in [../../docs/install-patches.md](../../docs/install-patches.md). For the companion container, stop the container and remove the MCP entry.
