# 🖥️ Browser live view

[![status](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7216)

Watch the agent's browser live and take over when it needs you — logins, captchas, 2FA — then hand control back.

**Upstream discussion:** [HKUDS/nanobot#7216](https://github.com/HKUDS/nanobot/issues/7216) (declined for the core; lives here).

This add-on starts as a **patch** and will later become a **companion container** connected over MCP, so the core stays untouched.

## What it does

- Shows the browser the agent is using, live, inside the WebUI.
- Lets you take over the mouse and keyboard to finish logins, captchas and 2FA yourself.
- Hands control back to the agent when you are done.
- Shows the current page URL, so it is always clear what the agent is looking at.

## Screenshots

<!-- Screenshots will be added. -->

![Browser live view panel](screenshots/1.png)
![Taking over for a login](screenshots/2.png)

## Install

**Coming soon.**

The patch version will follow [../../docs/install-patches.md](../../docs/install-patches.md). The later companion-container version will install with `docker compose` plus one MCP entry in nanobot's config — no patching at all.

## Compatibility

| nanobot commit | Status |
|---|---|
| `<pinned commit>` | Not yet released |

## Uninstall

For the patch version, rebuild from the pristine upstream commit as described in [../../docs/install-patches.md](../../docs/install-patches.md). For the companion container, stop the container and remove the MCP entry.
