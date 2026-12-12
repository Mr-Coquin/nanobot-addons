# 📁 File manager

[![status](https://img.shields.io/badge/status-under_discussion-yellow.svg)](https://github.com/HKUDS/nanobot/issues/6822)

Browse, download and upload the files of a chat's workspace directly from the WebUI — without asking the agent to `cat` things for you. Anything that modifies files is an optional switch in settings, and every switch is off by default.

**Upstream discussion:** [HKUDS/nanobot#6822](https://github.com/HKUDS/nanobot/issues/6822)

## What it does

- Browse the chat's workspace folder as a tree, with file sizes and modification times.
- Download any file from the workspace through the WebUI.
- Upload files into the workspace from your computer.
- Optional, all off by default and enabled per instance in settings:
  - create files and folders
  - rename files and folders
  - move files and folders
  - edit files and overwrite uploads
  - delete files and folders (moved to `.trash` in the workspace, not erased)
- Works in the existing WebUI — no separate app to run.

## Screenshots

<!-- Screenshots will be added. -->

![File manager — folder view](screenshots/1.png)
![File manager — upload dialog](screenshots/2.png)

## Install

This add-on is a **patch** for nanobot. Follow [../../docs/install-patches.md](../../docs/install-patches.md): clone nanobot at the pinned commit, `git am` the patches from `patches/` in this folder, build the Docker image and run it.

## Configuration

The file manager works out of the box for browse, download and upload. The write operations are controlled by five switches under **Settings → Capabilities**, all off by default:

| Setting | Default | What it enables |
|---|---|---|
| Allow creating files and folders | off | Create new files and folders in the workspace |
| Allow renaming | off | Rename files and folders |
| Allow moving | off | Move files and folders within the workspace |
| Allow editing and overwriting | off | Edit files in the WebUI; overwrite on upload |
| Allow deleting to trash | off | Delete files and folders into `.trash` |

Deleted items are moved to the `.trash` folder inside the workspace, so a mistaken delete can be undone manually.

## Limits and security notes

- The file manager is **confined to the chat's workspace**. Nothing outside it is visible or reachable.
- Symbolic links are **not followed** and cannot be used to escape the workspace.
- Upload size limit: **6 MiB** per file.
- Download size limit: **64 MiB** per file.
- Hidden folders (starting with `.`) are **read-only** — they can be browsed and downloaded, not modified.
- HTML files are previewed only inside a sandboxed iframe, so uploaded markup cannot touch the WebUI session.

## Compatibility

| nanobot commit | Status |
|---|---|
| `<pinned commit>` | Tested |

## Uninstall

Rebuild your image from the pristine upstream commit without this patch, as described in [../../docs/install-patches.md](../../docs/install-patches.md). The workspace, `.trash` and settings are plain files — nothing is left behind by the patch itself.
