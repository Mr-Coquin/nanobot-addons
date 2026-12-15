# 📑 Office tools for Docker

[![status](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7215)

A standalone `Dockerfile` overlay that adds headless **LibreOffice** (`writer`, `calc`, `impress`) and fonts on top of any Debian-based nanobot Docker image, without patching nanobot itself.

**Upstream discussion:** [HKUDS/nanobot#7215](https://github.com/HKUDS/nanobot/issues/7215) (closed as out of core scope; maintainers recommend layering a custom `Dockerfile` on top of the nanobot image).

## What it does

Layers LibreOffice and fonts on top of `BASE_IMAGE`:

- **Headless LibreOffice** (`libreoffice-writer-nogui`, `libreoffice-calc-nogui`, `libreoffice-impress-nogui`) — no Java, no X11/GTK.
- **Fonts covering Latin, Cyrillic and Greek** — `fonts-dejavu-core`, `fonts-liberation2`, `fonts-crosextra-carlito`, `fonts-crosextra-caladea` (metric-compatible with Calibri/Cambria).
- Lets the agent convert documents in the shell (`soffice --headless --convert-to pdf --outdir out/ file.docx`) and powers Office document rendering in the [document preview](../document-preview/) add-on.

Preserves upstream `USER root` + `entrypoint.sh` privilege drop to `nanobot` (UID 1000).

## Screenshots

<!-- Screenshots will be added. -->

## Install

No patches to nanobot's source tree are required. First make sure you have a built base image tagged `nanobot:latest` (for example, inside a nanobot checkout run `docker build -t nanobot:latest .`, or pass your existing base image tag via `BASE_IMAGE`).

### Option A: `docker build`

```bash
docker build \
  --build-arg BASE_IMAGE=nanobot:latest \
  -t nanobot:office \
  -f /path/to/nanobot-addons/addons/docker-office-tools/Dockerfile \
  /path/to/nanobot-addons/addons/docker-office-tools
```

Then either run `nanobot:office` directly or set `image: nanobot:office` (removing/overriding `build:`) on `nanobot-gateway` in your compose file and run `docker compose up -d`.

### Option B: `docker-compose.override.yml`

Copy [`docker-compose.override.example.yml`](docker-compose.override.example.yml) next to nanobot's `docker-compose.yml`, adjust `context:` and `NANOBOT_BASE_IMAGE`, then build and start:

```bash
docker compose -f docker-compose.yml -f docker-compose.override.yml build
docker compose -f docker-compose.yml -f docker-compose.override.yml up -d
```

### Combining with Media tools

Chain the images using `BASE_IMAGE` (see [media tools](../docker-media-tools/README.md#combining-with-office-tools)).

## Configuration

None. `soffice` / `libreoffice` are available on `PATH` inside the container at runtime.

## Limits and security notes

- LibreOffice stores its user profile under `$HOME`, which must be writable by UID 1000; upstream images set `HOME=/home/nanobot`.
- Run concurrent conversions with separate profiles (`-env:UserInstallation=file:///tmp/lo-$$`), otherwise parallel `soffice` runs can block or fail.
- Included fonts cover Latin, Cyrillic and Greek out of the box. For Chinese, Japanese or Korean documents, add `fonts-noto-cjk` to the `apt-get install` list in `Dockerfile` and rebuild.
- `BASE_IMAGE` must be a Debian-based nanobot image with `apt-get` and upstream's `entrypoint.sh`.

## Compatibility

| Base image | Status |
|---|---|
| Upstream Debian-based `nanobot` images | Compatible (no pinned commit needed) |

## Uninstall

Switch your compose file back to the original base `nanobot` image (or remove `docker-compose.override.yml`) and run `docker compose up -d`. Config, data and workspaces live outside the image and are untouched.
