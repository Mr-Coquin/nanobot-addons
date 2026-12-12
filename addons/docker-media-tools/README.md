# 🎬 Media tools for Docker

[![status](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7214)

A Docker build extra that puts media tools — ffmpeg, Node.js and yt-dlp — inside your nanobot image, so the agent can actually work with audio and video instead of only reading about it.

**Upstream proposal:** [HKUDS/nanobot#7214](https://github.com/HKUDS/nanobot/issues/7214)

## What it does

- Adds **ffmpeg** — convert, cut, transcode and inspect audio and video.
- Adds **Node.js** — run media-related npm tools inside the container.
- Adds **yt-dlp** — download media from supported sites for further processing.
- Pure build-time extra: no nanobot code is patched.

## Screenshots

<!-- Screenshots will be added. -->

![Tools available in the container](screenshots/1.png)

## Install

This is a **Docker build extra**, not a patch. Add the following to your nanobot `Dockerfile` and rebuild:

```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends \
        ffmpeg \
        nodejs \
        npm \
    && rm -rf /var/lib/apt/lists/* \
    && pip install --no-cache-dir yt-dlp
```

Then build and run as usual:

```bash
docker build -t nanobot:media .
```

If your image already pins versions, keep your pins — the snippet is the minimal working set.

## Compatibility

| nanobot image base | Status |
|---|---|
| `<image:tag>` | Tested |

## Uninstall

Remove the lines from your `Dockerfile` and rebuild. Nothing else changes — the extra does not touch config or data.
