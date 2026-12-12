# 🎬 Media tools for Docker

[![status](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7214)

A Docker build extra that puts media tools — ffmpeg, Node.js and yt-dlp — inside your nanobot image, so the agent can actually work with audio and video instead of only reading about it.

**Upstream proposal:** [HKUDS/nanobot#7214](https://github.com/HKUDS/nanobot/issues/7214)

## What it does

- Adds a `NANOBOT_SYSTEM_TOOLS` build argument to the nanobot Dockerfile: a comma-separated list of optional tool groups, installed at build time by `scripts/docker_system_tools.sh`. An empty list installs nothing, so the default image is unchanged.
- Adds the `media` group: **ffmpeg** (convert, cut, transcode and inspect audio and video), **Node.js 24** with npm and npx (downloaded from nodejs.org and verified against the release's SHASUMS256.txt), and a pinned, checksum-verified **yt-dlp** binary for downloading media from supported sites.
- ffmpeg is also used by the [spoken replies](../spoken-replies/) add-on when it is on `PATH`.

## Screenshots

<!-- Screenshots will be added. -->

## Install

This add-on is a **patch series** (2 commits) plus one build argument.

| | |
|---|---|
| Pinned nanobot commit | [`a7c06ad33`](https://github.com/HKUDS/nanobot/commit/a7c06ad336fbadc7100c45dab7ebe361ecfaa51f) (12 Dec 2026) |
| Patches | [`patches/`](patches/) — the `NANOBOT_SYSTEM_TOOLS` hook, the `media` group |
| Image size | about +1 GB |
| Architectures | amd64, arm64 (Node.js and yt-dlp downloads) |

1. Get nanobot at the pinned commit and apply the patches:

   ```bash
   git clone https://github.com/HKUDS/nanobot.git
   cd nanobot
   git checkout a7c06ad336fbadc7100c45dab7ebe361ecfaa51f
   git am /path/to/nanobot-addons/addons/docker-media-tools/patches/*.patch
   ```

2. Build the image with the `media` group and start it:

   ```bash
   NANOBOT_SYSTEM_TOOLS=media docker compose build
   docker compose up -d
   ```

   The `docker-compose.yml` patch passes the variable through, so several groups can be combined: `NANOBOT_SYSTEM_TOOLS=media,office`.

The first patch (`0001-build-docker-add-NANOBOT_SYSTEM_TOOLS-hook-for-optio.patch`, "build(docker): add NANOBOT_SYSTEM_TOOLS hook for optional shell tools") is the **same commit** as in the [browser live view](../browser-live-view/) and [office tools](../docker-office-tools/) add-ons. When you apply several of those add-ons, `git am` the shared hook patch once and skip the duplicate copy in the other folders.

See [docs/install-patches.md](../../docs/install-patches.md) for updating and rollback.

## Configuration

None. The tools are present in the agent's shell at build time; there is no runtime setting.

## Limits and security notes

- yt-dlp is pinned in the image (`YT_DLP_VERSION` in `scripts/docker_system_tools.sh`): rebuild to update it, because `yt-dlp -U` cannot write `/usr/local/bin` as UID 1000.
- For Node.js packages use `npx <pkg>` or a project-local install; `npm -g` cannot write to `/usr/local` as UID 1000.
- An unknown group name fails the build instead of being ignored.

## Compatibility

| nanobot commit | Status |
|---|---|
| `a7c06ad33` (12 Dec 2026) | Tested |
| v0.5.0 release | Not tested |

## Uninstall

Rebuild your image from the pristine upstream commit without these patches, as described in [../../docs/install-patches.md](../../docs/install-patches.md). The extra does not touch config or data.
