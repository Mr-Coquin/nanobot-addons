# Installing patch add-ons

Patch add-ons modify nanobot itself, so they are not drop-in files. You apply them to a copy of the nanobot source at a specific commit, build a Docker image, and run that image. Nothing in a running nanobot installation is overwritten, and rolling back is just a rebuild.

Every add-on README lists the **pinned upstream commit** its patches were made and tested against. Use that commit; patches may not apply on newer or older code.

## 1. Get the nanobot source at the pinned commit

```bash
git clone https://github.com/HKUDS/nanobot.git
cd nanobot
git checkout <pinned-commit>   # see the add-on's README
```

## 2. Apply the patches

Each patch add-on keeps its patch series in `patches/` inside its folder:

```bash
git am /path/to/nanobot-addons/addons/<add-on>/patches/*.patch
```

`git am` applies the commits in order and keeps authorship and commit messages. To apply several add-ons, repeat the command for each folder. Each add-on is tested on its own: add-ons that touch the same files (for example the Docker tool groups, or the WebUI thread header) can conflict when combined, and some share a first patch (the `NANOBOT_SYSTEM_TOOLS` hook) that must be applied only once. If `git am` stops on a conflict, resolve it, `git add` the files and run `git am --continue`.

If `git am` fails partway, run `git am --abort` and check that your base commit matches the pinned one.

## 3. Build and run

Build and start the image with the repository's own `docker-compose.yml`, exactly as for upstream nanobot. Some add-ons need a build argument (for example `NANOBOT_SYSTEM_TOOLS=browser`); their README says so.

```bash
docker compose build
docker compose up -d
```

Your existing data volume and `config.json` keep working: patching changes only the image.

## Updating when upstream moves

Patches are tied to the pinned commit. When a new nanobot version comes out:

- wait for an updated patch series here (the add-on's compatibility table will name the new commit), or
- fork and rebase the patch series yourself: `git rebase <new-commit> <patch-branch>`, resolve conflicts, and update the add-on's compatibility table if you contribute the result back.

Never apply an old patch series to a new upstream commit blindly — check the result before running it.

## Rollback

Rebuild the image from the pristine upstream commit without applying any patches, and switch your compose file back to that image. Your config, data and workspaces are not touched by patching — they live outside the image.
