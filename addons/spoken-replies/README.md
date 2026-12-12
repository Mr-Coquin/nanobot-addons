# 🔊 Spoken replies (TTS)

[![status](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7217)

Voice replies on Telegram and in the WebUI: the agent's answers are also spoken aloud, not only shown as text.

**Upstream proposal:** [HKUDS/nanobot#7217](https://github.com/HKUDS/nanobot/issues/7217)

## What it does

- Speaks the agent's replies aloud using a TTS engine.
- Works on **Telegram** (sent as a voice message) and in the **WebUI** (inline audio player).
- Reply text is unchanged — the spoken version is an addition, not a replacement.
- Can be toggled per chat, so a voice reply is only produced when you want it.

## Screenshots

<!-- Screenshots will be added. -->

![Spoken reply in the WebUI](screenshots/1.png)
![Voice message on Telegram](screenshots/2.png)

## Install

This add-on is a **patch** for nanobot. Follow [../../docs/install-patches.md](../../docs/install-patches.md): clone nanobot at the pinned commit, `git am` the patches from `patches/` in this folder, build the Docker image and run it.

## Configuration

No configuration is required for the defaults. The add-on adds a settings entry where you can:

- enable or disable spoken replies per chat;
- choose the TTS voice.

## Compatibility

| nanobot commit | Status |
|---|---|
| `<pinned commit>` | Tested |

## Uninstall

Rebuild your image from the pristine upstream commit without this patch, as described in [../../docs/install-patches.md](../../docs/install-patches.md). Sent voice messages are ordinary Telegram/WebUI artifacts and are not affected.
