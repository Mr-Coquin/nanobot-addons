# 📄 Document preview

[![status](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7218)

Full-size PDF and Office document preview in the WebUI. Instead of downloading a file to check one paragraph, you open it right where the agent produced it.

**Upstream proposal:** [HKUDS/nanobot#7218](https://github.com/HKUDS/nanobot/issues/7218)

## What it does

- Opens PDF files in a full-size in-browser preview, with scrolling and text search.
- Previews Office documents (docx, xlsx, pptx) without downloading them first.
- Preview is read-only — editing files stays with the [file manager](../file-manager/) add-on.
- Adds a "Preview" action next to documents in the chat's workspace.

## Screenshots

<!-- Screenshots will be added. -->

![Full-size PDF preview](screenshots/1.png)
![Office document preview](screenshots/2.png)

## Install

This add-on is a **patch** for nanobot. Follow [../../docs/install-patches.md](../../docs/install-patches.md): clone nanobot at the pinned commit, `git am` the patches from `patches/` in this folder, build the Docker image and run it.

Office preview also needs conversion support in the image — see [Office tools for Docker](../docker-office-tools/) for the matching build extra.

## Compatibility

| nanobot commit | Status |
|---|---|
| `<pinned commit>` | Tested |

## Uninstall

Rebuild your image from the pristine upstream commit without this patch, as described in [../../docs/install-patches.md](../../docs/install-patches.md).
