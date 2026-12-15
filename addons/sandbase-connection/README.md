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

## Install (recommended: config recipe)

This is a **config recipe** — no patching, no rebuild:

1. Copy the `providers.sandbase` block from [config.example.json](config.example.json) into your nanobot `config.json` (merge it into your existing `providers` object if you already have one).
2. Copy the preset block as well, adjusting the model name to the SandBase model you use.
3. Set the environment variable before starting nanobot:

   ```bash
   export SANDBASE_API_KEY="your-key-here"
   ```

4. Restart nanobot and pick the SandBase preset for the agent you want.

The exact key names for custom connections follow the [upstream configuration docs — custom connection APIs](https://github.com/HKUDS/nanobot/blob/main/docs/configuration.md#custom-connection-apis). If your nanobot version expects different keys, check the linked docs and adjust the snippet — the structure is what matters.

## Alternative: built-in provider patch

If you prefer SandBase as a first-class provider, [`patches/0001-feat-providers-add-SandBase-gateway.patch`](patches/0001-feat-providers-add-SandBase-gateway.patch) (1 commit, pinned nanobot commit [`09f47c568`](https://github.com/HKUDS/nanobot/commit/09f47c5688a094e66cb598c70fbbc820c0cc4c92), 15 Dec 2026) registers it as a built-in gateway instead:

- Adds a `sandbase` entry to the provider registry and `config.json` schema: OpenAI-compatible (Chat Completions and Responses), default base URL `https://api.sandbase.ai/v1`, API key from `SANDBASE_API_KEY` or `providers.sandbase.apiKey`.
- Model IDs are passed through unchanged, including the `provider/model` path and `:free` variants such as `deepseek/deepseek-v4.1-flash:free`.
- SandBase appears in **Settings → Models** next to the other API-key providers; after the key is saved, its model catalog can be loaded there (deferred until you search). The TUI catalog and the docs (provider table, "SandBase Gateway" section) are updated as well.

Install it like any patch add-on — clone nanobot, check out the pinned commit, `git am` the patch, build and run — see [../../docs/install-patches.md](../../docs/install-patches.md). Then set `providers.sandbase.apiKey` (or `SANDBASE_API_KEY`) and pick a model.

## Configuration

For the recommended recipe, the blocks from [config.example.json](config.example.json) are the whole configuration: the `providers.sandbase` connection, a preset referencing it, and the `SANDBASE_API_KEY` environment variable.

## Limits and security notes

- The API key is a secret; keep it in the environment variable, not in `config.json`.
- SandBase catalog model IDs carry no context lengths, so set `contextWindowTokens` yourself when you need a specific limit.

## Compatibility

| nanobot commit / version | Status |
|---|---|
| v0.5.0 | Tested (Chat Completions, config recipe) |
| `09f47c568` (15 Dec 2026) | Patch series tested — pytest, ruff, typecheck, WebUI build and vitest pass |

## Uninstall

For the config recipe, remove the `sandbase` entry from `providers` and the preset from your `config.json`, then restart nanobot. For the patch, rebuild your image from the pristine upstream commit without it, as described in [../../docs/install-patches.md](../../docs/install-patches.md).
