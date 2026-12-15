# 🎬 Media tools for Docker

[![status](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7214)

A standalone `Dockerfile` overlay that adds media tools — **ffmpeg**, **Node.js 24** and **yt-dlp** — on top of any Debian-based nanobot Docker image, without patching nanobot itself.

**Upstream discussion:** [HKUDS/nanobot#7214](https://github.com/HKUDS/nanobot/issues/7214) (closed as out of core scope; maintainers recommend layering a custom `Dockerfile` on top of the nanobot image).

## What it does

Layers three tools into `/usr/local` and `/usr/bin` on top of `BASE_IMAGE`:

- **ffmpeg** — convert, cut, transcode and inspect audio and video (also used by the [spoken replies](../spoken-replies/) add-on when present on `PATH`).
- **Node.js 24** (`node`, `npm`, `npx`) — downloaded from `nodejs.org`, verified against `SHASUMS256.txt`, and unpacked with `--no-same-owner` so `/usr/local` stays owned by `root`.
- **yt-dlp** — pinned, SHA-256 verified standalone binary (`YT_DLP_VERSION=2026.12.06`) for downloading media from supported sites.

Preserves upstream `USER root` + `entrypoint.sh` privilege drop to `nanobot` (UID 1000).

## Screenshots

<!-- Screenshots will be added. -->

## Install

No patches to nanobot's source tree are required. First make sure you have a built base image tagged `nanobot:latest` (for example, inside a nanobot checkout run `docker build -t nanobot:latest .`, or pass your existing base image tag via `BASE_IMAGE`).

### Option A: `docker build`

```bash
docker build \
  --build-arg BASE_IMAGE=nanobot:latest \
  -t nanobot:media \
  -f /path/to/nanobot-addons/addons/docker-media-tools/Dockerfile \
  /path/to/nanobot-addons/addons/docker-media-tools
```

Then either run `nanobot:media` directly or set `image: nanobot:media` (removing/overriding `build:`) on `nanobot-gateway` in your compose file and run `docker compose up -d`.

### Option B: `docker-compose.override.yml`

Copy [`docker-compose.override.example.yml`](docker-compose.override.example.yml) next to nanobot's `docker-compose.yml`, adjust `context:` and `NANOBOT_BASE_IMAGE`, then build and start:

```bash
docker compose -f docker-compose.yml -f docker-compose.override.yml build
docker compose -f docker-compose.yml -f docker-compose.override.yml up -d
```

### Combining with Office tools

Chain the images using `BASE_IMAGE`:

```bash
docker build --build-arg BASE_IMAGE=nanobot:latest -t nanobot:office -f addons/docker-office-tools/Dockerfile addons/docker-office-tools
docker build --build-arg BASE_IMAGE=nanobot:office -t nanobot:media-office -f addons/docker-media-tools/Dockerfile addons/docker-media-tools
```

## Configuration

None. The tools are available on `PATH` inside the container at runtime.

## Limits and security notes

- `yt-dlp` is pinned (`YT_DLP_VERSION` build arg): bump the version and rebuild the image to update it, because `yt-dlp -U` cannot overwrite `/usr/local/bin/yt-dlp` as UID 1000.
- For Node.js packages use `npx <pkg>` or install into a user/workspace directory; `npm -g` cannot write to `/usr/local` as UID 1000.
- `BASE_IMAGE` must be a Debian-based nanobot image with `apt-get` and upstream's `entrypoint.sh`.

## Compatibility

| Base image | Status |
|---|---|
| Upstream Debian-based `nanobot` images | Compatible (no pinned commit needed) |

## Uninstall

Switch your compose file back to the original base `nanobot` image (or remove `docker-compose.override.yml`) and run `docker compose up -d`. Config, data and workspaces live outside the image and are untouched.
