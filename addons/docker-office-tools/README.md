# 📑 Office tools for Docker

[![status](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7215)

A Docker build extra that puts headless LibreOffice and a set of fonts inside your nanobot image, so documents can be converted, read and rendered without leaving the container.

**Upstream proposal:** [HKUDS/nanobot#7215](https://github.com/HKUDS/nanobot/issues/7215)

## What it does

- Adds **headless LibreOffice** — convert docx/xlsx/pptx to PDF, text and other formats from the command line.
- Adds a **font pack** so converted PDFs look right instead of falling back to tofu boxes.
- Pairs with the [document preview](../document-preview/) add-on, which needs conversion support in the image.
- Pure build-time extra: no nanobot code is patched.

## Screenshots

<!-- Screenshots will be added. -->

![Document conversion in the container](screenshots/1.png)

## Install

This is a **Docker build extra**, not a patch. Add the following to your nanobot `Dockerfile` and rebuild:

```dockerfile
RUN apt-get update && apt-get install -y --no-install-recommends \
        libreoffice \
        libreoffice-core \
        fonts-liberation \
        fonts-noto-cjk \
        fonts-dejavu \
    && rm -rf /var/lib/apt/lists/*
```

Then build and run as usual:

```bash
docker build -t nanobot:office .
```

Trim the font list to the scripts you actually need — the CJK fonts are the largest part of the package.

## Compatibility

| nanobot image base | Status |
|---|---|
| `<image:tag>` | Tested |

## Uninstall

Remove the lines from your `Dockerfile` and rebuild. The extra does not touch config or data.
