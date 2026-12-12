# 🔌 SandBase connection

[![status](https://img.shields.io/badge/status-declined_upstream-red.svg)](https://github.com/HKUDS/nanobot/issues/7219)

SandBase as a provider in nanobot — through a **custom OpenAI-compatible connection**. This is the configuration recipe the upstream maintainers recommend, so it needs no code changes and no patches.

**Upstream discussion:** [HKUDS/nanobot#7219](https://github.com/HKUDS/nanobot/issues/7219) (declined as a built-in provider; custom connection recommended).

## What it does

- Adds SandBase to nanobot as a custom connection under `providers`.
- Uses the OpenAI-compatible API at `https://api.sandbase.ai/v1`, with **Chat Completions** and **Responses** declared (Chat Completions as the default).
- The API key is read from the `SANDBASE_API_KEY` environment variable — no secrets in `config.json`.
- Includes a preset that references the provider, so agents can be configured with `"provider": "sandbase"`.

## Screenshots

<!-- Screenshots will be added. -->

![SandBase provider in settings](screenshots/1.png)

## Install

This is a **config recipe** — no patching, no rebuild:

1. Copy the `providers.sandbase` block from [config.example.json](config.example.json) into your nanobot `config.json` (merge it into your existing `providers` object if you already have one).
2. Copy the preset block as well, adjusting the model name to the SandBase model you use.
3. Set the environment variable before starting nanobot:

   ```bash
   export SANDBASE_API_KEY="your-key-here"
   ```

4. Restart nanobot and pick the SandBase preset for the agent you want.

The exact key names for custom connections follow the [upstream configuration docs — custom connection APIs](https://github.com/HKUDS/nanobot/blob/main/docs/configuration.md#custom-connection-apis). If your nanobot version expects different keys, check the linked docs and adjust the snippet — the structure is what matters.

## Compatibility

| nanobot commit / version | Status |
|---|---|
| v0.5.0 | Tested (Chat Completions) |

## Uninstall

Remove the `sandbase` entry from `providers` and the preset from your `config.json`, then restart nanobot.
