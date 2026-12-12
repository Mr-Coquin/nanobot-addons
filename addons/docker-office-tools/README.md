# 📑 Office tools for Docker

[![status](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7215)

A Docker build extra that puts headless LibreOffice and a set of fonts inside your nanobot image, so documents can be converted, read and rendered without leaving the container.

**Upstream proposal:** [HKUDS/nanobot#7215](https://github.com/HKUDS/nanobot/issues/7215)

## What it does

- Adds a `NANOBOT_SYSTEM_TOOLS` build argument to the nanobot Dockerfile: a comma-separated list of optional tool groups, installed at build time by `scripts/docker_system_tools.sh`. An empty list installs nothing, so the default image is unchanged.
- Adds the `office` group: headless LibreOffice Writer, Calc and Impress (the `-nogui` variants, no Java, no X11/GTK) with fonts covering Latin, Cyrillic and Greek — DejaVu, Liberation 2, and Carlito/Caladea, which are metric-compatible with Calibri/Cambria.
- The agent converts documents from the shell, for example `soffice --headless --convert-to pdf --outdir out/ file.docx`; the [document preview](../document-preview/) add-on uses the same binary in the WebUI.

## Screenshots

<!-- Screenshots will be added. -->

## Install

This add-on is a **patch series** (2 commits) plus one build argument.

| | |
|---|---|
| Pinned nanobot commit | [`a7c06ad33`](https://github.com/HKUDS/nanobot/commit/a7c06ad336fbadc7100c45dab7ebe361ecfaa51f) (12 Dec 2026) |
| Patches | [`patches/`](patches/) — the `NANOBOT_SYSTEM_TOOLS` hook, the `office` group |
| Image size | about +600 MB |

1. Get nanobot at the pinned commit and apply the patches:

   ```bash
   git clone https://github.com/HKUDS/nanobot.git
   cd nanobot
   git checkout a7c06ad336fbadc7100c45dab7ebe361ecfaa51f
   git am /path/to/nanobot-addons/addons/docker-office-tools/patches/*.patch
   ```

2. Build the image with the `office` group and start it:

   ```bash
   NANOBOT_SYSTEM_TOOLS=office docker compose build
   docker compose up -d
   ```

   The `docker-compose.yml` patch passes the variable through, so several groups can be combined: `NANOBOT_SYSTEM_TOOLS=media,office`.

The first patch (`0001-build-docker-add-NANOBOT_SYSTEM_TOOLS-hook-for-optio.patch`, "build(docker): add NANOBOT_SYSTEM_TOOLS hook for optional shell tools") is the **same commit** as in the [browser live view](../browser-live-view/) and [media tools](../docker-media-tools/) add-ons. When you apply several of those add-ons, `git am` the shared hook patch once and skip the duplicate copy in the other folders.

See [docs/install-patches.md](../../docs/install-patches.md) for updating and rollback.

## Configuration

None. The tools are present in the agent's shell at build time; there is no runtime setting.

## Limits and security notes

- LibreOffice keeps its user profile under `$HOME`, which must be writable by UID 1000; the image sets `HOME=/home/nanobot`.
- Run concurrent conversions with separate profiles (`-env:UserInstallation=file:///tmp/lo-$$`), otherwise they can block or fail.
- Fonts cover Latin, Cyrillic and Greek out of the box; for Chinese, Japanese or Korean add `fonts-noto-cjk` to the `office` branch of `scripts/docker_system_tools.sh` and rebuild.
- An unknown group name fails the build instead of being ignored.

## Compatibility

| nanobot commit | Status |
|---|---|
| `a7c06ad33` (12 Dec 2026) | Tested |
| v0.5.0 release | Not tested |

## Uninstall

Rebuild your image from the pristine upstream commit without these patches, as described in [../../docs/install-patches.md](../../docs/install-patches.md). The extra does not touch config or data.
