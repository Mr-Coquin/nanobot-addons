# 🧩 External apps in the WebUI

[![status](https://img.shields.io/badge/status-planned-lightgrey.svg)](#)

Show any web app inside the WebUI — the browser live view, an n8n editor, a dashboard — as a panel configured in settings.

**Upstream status:** planned.

## What it does

- Adds configurable panels that embed external web apps in the WebUI.
- Apps are listed in **Settings → External apps** with a name and a URL.
- Typical uses: the agent's browser view, n8n flows, monitoring dashboards, admin UIs.
- Purely presentational: the WebUI embeds the app, it does not manage it.

## Screenshots

<!-- Screenshots will be added. -->

![External apps configured in settings](screenshots/1.png)
![A dashboard embedded in the WebUI](screenshots/2.png)

## Install

**Coming soon.**

This add-on will be a **patch** for nanobot, installed per [../../docs/install-patches.md](../../docs/install-patches.md).

## Configuration

Planned configuration lives under **Settings → External apps**, one entry per app:

| Field | Meaning |
|---|---|
| Name | Shown on the panel tab |
| URL | Address of the app to embed |

## Compatibility

| nanobot commit | Status |
|---|---|
| `<pinned commit>` | Not yet released |

## Uninstall

Rebuild your image from the pristine upstream commit without this patch, as described in [../../docs/install-patches.md](../../docs/install-patches.md).
