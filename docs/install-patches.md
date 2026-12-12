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

`git am` applies the commits in order and keeps authorship and commit messages. To apply several add-ons, repeat the command for each folder — the add-ons are kept independent, so order does not matter unless noted in the add-on's README.

If `git am` fails partway, run `git am --abort` and check that your base commit matches the pinned one.

## 3. Build the image

```bash
docker build -t nanobot:patched .
```

## 4. Run it

Run the built image the same way you run upstream nanobot — same volumes, same `config.json`. The patched image is a drop-in replacement:

```bash
docker run -d --name nanobot \
  -v /path/to/config:/root/.nanobot \
  nanobot:patched
```

If you use `docker compose`, just point the existing service at the `nanobot:patched` image.

## Updating when upstream moves

Patches are tied to the pinned commit. When a new nanobot version comes out:

- wait for an updated patch series here (the add-on's compatibility table will name the new commit), or
- fork and rebase the patch series yourself: `git rebase <new-commit> <patch-branch>`, resolve conflicts, and update the add-on's compatibility table if you contribute the result back.

Never apply an old patch series to a new upstream commit blindly — check the result before running it.

## Rollback

Rebuild the image from the pristine upstream commit without applying any patches, and switch your compose file back to that image. Your config, data and workspaces are not touched by patching — they live outside the image.
