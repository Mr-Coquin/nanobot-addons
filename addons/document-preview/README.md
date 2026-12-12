# 📄 Document preview

[![status](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7218)

Full-size PDF and Office document preview in the WebUI. Instead of downloading a file to check one paragraph, you open it right where the agent produced it.

**Upstream proposal:** [HKUDS/nanobot#7218](https://github.com/HKUDS/nanobot/issues/7218)

## What it does

- Click a document filename or a delivered attachment (`.pdf`, `.doc`, `.docx`, `.odt`, `.rtf`, `.xls`, `.xlsx`, `.ods`, `.ppt`, `.pptx`, `.odp`) to read it inline; CSV stays a text preview.
- PDFs render in the browser's built-in viewer; Office documents are converted to PDF on the gateway with LibreOffice.
- Documents open in a large, near full-screen dialog (full screen on mobile) that fits the page to its width; text, Markdown, code and images keep the existing side panel.
- **Download** and **Open in new tab** stay available beside the viewer.
- Without LibreOffice in the image, the preview shows a short message and keeps the download action.

## Screenshots

<!-- Screenshots will be added. -->

## Install

This add-on is a **patch series** (3 commits).

| | |
|---|---|
| Pinned nanobot commit | [`a7c06ad33`](https://github.com/HKUDS/nanobot/commit/a7c06ad336fbadc7100c45dab7ebe361ecfaa51f) (12 Dec 2026) |
| Patches | [`patches/`](patches/) — inline preview, large preview dialog, docs |

1. Get nanobot at the pinned commit and apply the patches:

   ```bash
   git clone https://github.com/HKUDS/nanobot.git
   cd nanobot
   git checkout a7c06ad336fbadc7100c45dab7ebe361ecfaa51f
   git am /path/to/nanobot-addons/addons/document-preview/patches/*.patch
   ```

2. Build and start with the repository's `docker-compose.yml`:

   ```bash
   docker compose build && docker compose up -d
   ```

3. To preview Office documents (not plain PDFs), the image needs LibreOffice with `soffice` on `PATH`. Build it in with the [office tools](../docker-office-tools/) group: `NANOBOT_SYSTEM_TOOLS=office docker compose build`. That group is itself a patch series; when you apply both add-ons, apply the shared `NANOBOT_SYSTEM_TOOLS` hook patch only once (see the [office tools README](../docker-office-tools/)).

No `config.json` entry is needed; the preview appears in the WebUI right away.

See [docs/install-patches.md](../../docs/install-patches.md) for updating and rollback.

## Configuration

None. The preview is always available in the WebUI for the supported extensions, inside the workspace.

## Limits and security notes

- Previews respect the workspace path policy and are limited to 8 MiB per document.
- Office conversion runs one document at a time with a private LibreOffice profile and a 60-second timeout; converted PDFs are cached in a bounded 200 MiB runtime directory.
- iOS Safari renders only the first PDF page inside the embedded viewer; use **Open in new tab** or **Download** to read the whole file.
- Preview is read-only — editing files stays with the [file manager](../file-manager/) add-on.

## Compatibility

| nanobot commit | Status |
|---|---|
| `a7c06ad33` (12 Dec 2026) | Tested |
| v0.5.0 release | Not tested |

## Uninstall

Rebuild your image from the pristine upstream commit without these patches, as described in [../../docs/install-patches.md](../../docs/install-patches.md).
