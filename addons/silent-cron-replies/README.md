# 🤫 Silent cron replies

[![status](https://img.shields.io/badge/status-not_proposed_yet-lightgrey.svg)](#)

Scheduled checks that know when to keep quiet: a cron-triggered agent can end its turn with `NO_REPLY`, and nothing is sent when there is nothing to report.

**Upstream status:** not proposed yet.

## What it does

- Scheduled (cron) jobs that are bound to a chat have no way to stay silent: every run delivers its final answer to that chat, even when there is nothing new.
- With the patch, a cron turn whose final answer is exactly `NO_REPLY` is **not delivered** — the turn still counts as successful, the chat just stays quiet.
- Anything else is sent as usual; regular replies and manually started turns are untouched.
- Meant for cron-style jobs: price watchers, feed checkers, "tell me only if something changed".
- No more "everything is fine, nothing to report" messages at 7:00 in the morning.

Write the rule into the job's instruction, for example:

> Check the feed once a day. If there is nothing new, answer exactly `NO_REPLY`; update the state file anyway. Otherwise, summarize what changed.

## Screenshots

<!-- Screenshots will be added. -->

## Install

This add-on is a **plain diff**, not a commit series: apply it with `git apply`, not `git am`.

| | |
|---|---|
| Patch | [`patches/cron-silent-reply.v0.5.0.patch`](patches/cron-silent-reply.v0.5.0.patch) — one file, `nanobot/agent/turn_delivery.py` |
| Built against | release `v0.5.0` (also applies to newer commits, see Compatibility) |

1. Get the nanobot source and apply the diff:

   ```bash
   git clone https://github.com/HKUDS/nanobot.git
   cd nanobot
   git checkout v0.5.0   # or a newer base from the compatibility table
   git apply /path/to/nanobot-addons/addons/silent-cron-replies/patches/cron-silent-reply.v0.5.0.patch
   ```

2. Build and start with the repository's `docker-compose.yml`:

   ```bash
   docker compose build && docker compose up -d
   ```

3. Add the `NO_REPLY` rule to the instruction of each scheduled job that should stay silent (see above).

See [docs/install-patches.md](../../docs/install-patches.md) for the general patch workflow, updating and rollback.

## Configuration

None. The patch has no settings: silence is decided per turn, by the agent's final answer. A reply is suppressed only when the turn was started by a scheduled job (it carries the cron trigger metadata), the turn did not fail, and the final answer is exactly `NO_REPLY` — anything else is delivered normally.

## Limits and security notes

- The final answer must be exactly `NO_REPLY` (whitespace is trimmed): "NO_REPLY." or an answer that merely contains the word is still delivered.
- A suppressed turn leaves no message in the chat; the run is still visible in the logs and workspace.

## Compatibility

| Base | Status |
|---|---|
| release `v0.5.0` | Tested |
| `a7c06ad33` (12 Dec 2026) | Applies cleanly |
| `09f47c568` (15 Dec 2026) | Tested — applies cleanly, `test_turn_delivery.py` and `ruff` pass |

## Uninstall

Rebuild your image from the pristine upstream commit without the patch, as described in [../../docs/install-patches.md](../../docs/install-patches.md).
