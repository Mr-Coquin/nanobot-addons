# 🔊 Spoken replies (TTS)

[![status](https://img.shields.io/badge/status-proposed-blue.svg)](https://github.com/HKUDS/nanobot/issues/7217)

Voice replies on Telegram and in the WebUI: the agent's answers are also spoken aloud, not only shown as text.

**Upstream proposal:** [HKUDS/nanobot#7217](https://github.com/HKUDS/nanobot/issues/7217)

## What it does

- Speaks the agent's replies aloud using a TTS provider: OpenAI, Groq, SiliconFlow, MiniMax, or any OpenAI-compatible TTS server (`custom`) such as Speaches (Piper, Kokoro) or Kokoro-FastAPI.
- On **Telegram**, the reply arrives as an OGG/Opus voice note, alongside the text or instead of it.
- In the **WebUI**, finished messages get a speaker action next to **Copy**, replies can be read aloud automatically, and a per-browser **Read replies aloud** toggle sits beside the composer microphone.
- Reply text is unchanged — the spoken version is an addition, and synthesis failures never fail the turn.
- Adds a **Voice replies** page in **Settings → Capabilities** with a searchable voice catalog and in-browser preview.

## Screenshots

<!-- Screenshots will be added. -->

## Install

This add-on is a **patch series** (6 commits).

| | |
|---|---|
| Pinned nanobot commit | [`09f47c568`](https://github.com/HKUDS/nanobot/commit/09f47c5688a094e66cb598c70fbbc820c0cc4c92) (15 Dec 2026) |
| Patches | [`patches/`](patches/) — Telegram voice notes, WebUI read-aloud, first-sentence start, toggle polish, preferences fix, rebase helpers |

1. Get nanobot at the pinned commit and apply the patches:

   ```bash
   git clone https://github.com/HKUDS/nanobot.git
   cd nanobot
   git checkout 09f47c5688a094e66cb598c70fbbc820c0cc4c92
   git am /path/to/nanobot-addons/addons/spoken-replies/patches/*.patch
   ```

2. Build and start with the repository's `docker-compose.yml`:

   ```bash
   docker compose build && docker compose up -d
   ```

3. Add the TTS provider's API key under **Settings → Models**, then open **Settings → Capabilities → Voice replies**, enable it, pick a reply mode, provider and voice, and use **Preview** to hear a sample. Settings apply live; no restart is needed.

See [docs/install-patches.md](../../docs/install-patches.md) for updating and rollback.

## Configuration

The add-on adds a top-level `speech` section to `config.json`; the WebUI page writes the same keys:

```json
"speech": {
  "enabled": false,
  "mode": "voice-in",
  "provider": "openai",
  "model": null,
  "voice": null,
  "format": "opus",
  "maxChars": 1500,
  "sendText": true,
  "fallback": "audio",
  "speed": 1.0
}
```

- **`mode`** — `"off"` disables speech; `"voice-in"` (default) speaks only when the incoming message was a voice note; `"always"` speaks every reply.
- **`provider`** — `"openai"` (default), `"groq"`, `"siliconflow"`, `"minimax"`, or `"custom"` (set `providers.custom.apiBase` to your TTS server).
- **`maxChars`** — maximum characters spoken per reply (100–4000, default 1500); text is cleaned of markdown and code, and truncated at a sentence boundary.
- **`sendText`** — when `false`, only the voice note is sent.
- **`fallback`** — `"audio"` sends non-Opus audio as a file (player card); `"text"` skips audio.
- **Credentials are not stored in `speech`** — they come from the matching `providers.<name>.apiKey` entry (including `${ENV_VAR}` references), exactly like transcription.

In the WebUI, the **Read replies aloud** toggle overrides the configured mode per browser; until you touch it, the browser follows `mode`.

## Limits and security notes

- `ffmpeg` is optional and never required: it transcodes non-Opus audio to a Telegram voice note when it is on `PATH`. Add it to your image with the [media tools](../docker-media-tools/) overlay, or accept the `fallback` behavior.
- Spoken text is the agent's reply, sent to your TTS provider — the same text as the reply itself.
- The WebUI requests mp3 instead of Opus on Safari and transcodes with `ffmpeg` when available; one message plays at a time, and playback stops when you switch chats.
- The read-aloud toggle is stored per browser; it is kept in memory when the browser refuses to store it.

## Compatibility

| nanobot commit | Status |
|---|---|
| `09f47c568` (15 Dec 2026) | Tested — pytest, ruff, typecheck, WebUI build and vitest pass |
| v0.5.0 release | Not tested |

## Uninstall

Rebuild your image from the pristine upstream commit without these patches, as described in [../../docs/install-patches.md](../../docs/install-patches.md). Sent voice messages are ordinary Telegram/WebUI artifacts and are not affected.
