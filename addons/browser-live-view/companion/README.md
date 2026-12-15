# 🖥️ Browser live view — companion container

Run a real Chromium for nanobot in a standalone container — no patching of nanobot's source code. The browser is driven through [Playwright MCP](https://www.npmjs.com/package/@playwright/mcp) over Streamable HTTP, and you can watch or take it over live through noVNC.

This is the companion-container version of the [browser live view add-on](../README.md); the patch version is in [`../patches/`](../patches/).

## What it does

- Runs Chromium inside the container on a virtual display (`Xvfb`).
- Serves Playwright MCP (`@playwright/mcp@0.0.87`) over Streamable HTTP on `:8931/mcp`, so nanobot registers it as a plain MCP server — no custom image, no patches.
- Streams the display through `x11vnc` + `websockify`/noVNC on `:6080`, so you can watch the browser live and take over the mouse and keyboard for logins, CAPTCHAs and 2FA codes, then hand control back.
- Keeps the browser profile in `./browser-data`, so logins survive restarts.

## Architecture

```
nanobot-gateway ──(MCP, Streamable HTTP)──▶ nanobot-browser:8931/mcp ──▶ Playwright MCP ──▶ Chromium
                                              │
your browser ◀──(HTTP, localhost:6080)──── noVNC ◀── websockify ◀── x11vnc ◀── Xvfb :99
```

Inside the container: `Xvfb` provides display `:99`, `x11vnc` mirrors it on `localhost:5900`, `websockify` (noVNC) serves it on `0.0.0.0:${NOVNC_PORT}`, and `playwright-mcp` runs in the foreground driving Chromium on that same display. The MCP port is never published; only the noVNC port is, bound to `127.0.0.1`.

## Quick start

1. Create the shared Docker network (once):

   ```bash
   docker network create nanobot
   ```

   Attach `nanobot-gateway` to it too (e.g. with a `docker-compose.override.yml` in your nanobot repository that adds `networks: [nanobot]` to the gateway service and declares `networks: { nanobot: { external: true } }`).

2. Configure and start the companion:

   ```bash
   cd addons/browser-live-view/companion
   cp docker-compose.example.yml docker-compose.yml
   mkdir -p ./browser-data
   sudo chown 1000:1000 ./browser-data   # matches the container's `browser` user
   export NANOBOT_BROWSER_VNC_PASSWORD='a-long-vnc-password'   # >= 8 chars
   docker compose up -d --build
   ```

3. Open the live view at `http://127.0.0.1:6080/vnc.html` and check `docker compose logs nanobot-browser`.

4. Register the MCP server in your nanobot `config.json` (full example in [`config.example.json`](config.example.json)):

   ```json
   {
     "tools": {
       "mcpServers": {
         "browser": {
           "type": "streamableHttp",
           "url": "http://nanobot-browser:8931/mcp",
           "toolTimeout": 120
         }
       },
       "ssrfWhitelist": ["172.18.0.0/16"]
     }
   }
   ```

   Restart nanobot after editing `config.json`.

### The `ssrfWhitelist` entry

nanobot's SSRF protection blocks requests to private ranges, and `nanobot-browser` resolves to a private Docker IP. Find your Docker bridge subnet:

```bash
docker network inspect nanobot --format '{{(index .IPAM.Config 0).Subnet}}'
```

and replace `"172.18.0.0/16"` in `tools.ssrfWhitelist` with that exact subnet. Without it, the gateway cannot reach the MCP endpoint. Keep the entry as narrow as your setup allows.

### Handover prompt for `AGENTS.md`

Add this snippet to your `AGENTS.md` (or a skill) so the agent asks for a human at the right moments:

> When a page needs a CAPTCHA, login, 2FA code or payment confirmation, call `browser_request_human` with a short description of what you need, then end your turn and wait for my reply before continuing. I will finish the step in the live view and tell you when the browser is free again.

(Adapt the tool name to whatever wrapper you use; with the companion container the agent simply pauses and you drive the same browser through noVNC.)

## Pairing with the External apps add-on

The [External apps](../../external-apps/) add-on embeds web apps as WebUI panels. Point one panel at the live view:

| Field | Value |
|---|---|
| Name | `Browser` |
| URL | `http://127.0.0.1:6080/vnc.html` (or your reverse-proxy `https://.../vnc.html`) |

Because the WebUI runs in the browser on your machine, `127.0.0.1:6080` works there as long as the noVNC port is published to localhost. If the WebUI is served to other machines, use a reverse-proxied HTTPS URL instead (see below). Pair it with the handover prompt above and the panel becomes the takeover surface.

## Tailscale and reverse proxies

The compose file publishes noVNC only on `127.0.0.1:6080`. To reach it from elsewhere, keep an authenticating layer in front:

- **Tailscale:** run the container on a Tailscale node and open `http://<tailscale-host>:6080/vnc.html` — but publish the port on the Tailscale interface (`tailscale0`), not `0.0.0.0`, and keep the VNC password on. Alternatively use Tailscale Serve for HTTPS.
- **Reverse proxy:** proxy `https://browser.example.com/` to `127.0.0.1:6080/` with nginx/Caddy/Traefik and require authentication there (basic auth, SSO, mTLS). WebSocket forwarding must be enabled for the VNC stream to work.
- Do **not** publish `6080` as `"6080:6080"` on a public interface without authentication — anyone who reaches it can watch and drive a browser that holds your logins.

## Security notes

- **VNC auth is fail-closed.** Without `NANOBOT_BROWSER_VNC_NOPW=1`, the container refuses to start unless `NANOBOT_BROWSER_VNC_PASSWORD` is set and at least 8 characters. The password is stored with `x11vnc -storepasswd` (mode 0600) and enforced via `-rfbauth`.
- **`NANOBOT_BROWSER_VNC_NOPW=1` disables the password.** It logs a loud warning and is intended only when the port is bound to localhost behind an authenticating proxy or Tailscale ACLs.
- **`/data/profile` holds real cookies and logins.** It is a volume on the host (`./browser-data`). Treat it as a secret; deleting it signs the browser out everywhere.
- **Chromium runs with `--no-sandbox`** (required in this container setup). Do not drive it into untrusted sites while it is signed in to accounts that matter, and keep the container on a Docker network that only exposes the MCP port.
- The MCP port (`8931`) is reachable by any container on the shared Docker network; only attach containers you trust to that network.
- Screenshots and downloads land in `/data/output` (`./browser-data/output` on the host).

## Environment variables

| Variable | Default | Meaning |
|---|---|---|
| `NANOBOT_BROWSER_VNC_PASSWORD` | — | VNC password (>= 8 chars); required unless `NOPW=1` |
| `NANOBOT_BROWSER_VNC_NOPW` | — | Set to `1` to allow `-nopw` (see warning above) |
| `MCP_PORT` | `8931` | Playwright MCP Streamable HTTP port (inside the container) |
| `NOVNC_PORT` | `6080` | noVNC web port (inside the container) |
| `MCP_ALLOWED_HOSTS` | `nanobot-browser:<port>,nanobot-browser,localhost,127.0.0.1` | Host headers the MCP server accepts |

## Uninstall

```bash
docker compose down
rm docker-compose.yml
rm -rf ./browser-data
```

and remove the `browser` entry from `tools.mcpServers` (and `ssrfWhitelist`) in `config.json`.
