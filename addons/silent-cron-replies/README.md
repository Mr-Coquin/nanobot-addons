# 🤫 Silent cron replies

[![status](https://img.shields.io/badge/status-not_proposed_yet-lightgrey.svg)](#)

Scheduled checks that know when to keep quiet: a cron-triggered agent can end its turn with `NO_REPLY`, and nothing is sent when there is nothing to report.

**Upstream status:** not proposed yet.

## What it does

- Adds an `NO_REPLY` escape hatch for scheduled runs: when the agent finishes with `NO_REPLY`, the reply is not delivered.
- Keeps regular replies untouched — anything else is sent as usual.
- Meant for cron-style jobs: price watchers, feed checkers, "tell me only if something changed".
- No more "everything is fine, nothing to report" messages at 7:00 in the morning.

## Screenshots

<!-- Screenshots will be added. -->

![A cron run staying silent](screenshots/1.png)
![A cron run that does report](screenshots/2.png)

## Install

**Coming soon.**

This add-on will be a **patch** for nanobot, installed per [../../docs/install-patches.md](../../docs/install-patches.md).

## Compatibility

| nanobot commit | Status |
|---|---|
| `<pinned commit>` | Not yet released |

## Uninstall

Rebuild your image from the pristine upstream commit without this patch, as described in [../../docs/install-patches.md](../../docs/install-patches.md).
