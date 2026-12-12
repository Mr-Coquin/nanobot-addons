# Contributing

Thanks for wanting to help. Keep it simple:

- **One folder per add-on** under `addons/<slug>/`, with a `README.md` following the structure of the existing add-ons (What it does, Screenshots, Install, Configuration, Limits and security notes, Compatibility, Uninstall).
- **Patches must be tested against a pinned upstream commit**, and that commit must be listed in the add-on's Compatibility table. Never publish a patch series that was only tested on a moving `main`.
- **No secrets in examples.** Use `${ENV_VAR}` placeholders, like in [addons/sandbase-connection/config.example.json](addons/sandbase-connection/config.example.json).
- Keep add-ons independent of each other — note any exception in the add-on's README.
- If a feature gets merged upstream, mark the add-on's badge `merged upstream` and link to the release instead of maintaining the patch.

For bug reports and add-on requests, use the issue templates. Feedback on the upstream proposals belongs in the linked upstream issues.
