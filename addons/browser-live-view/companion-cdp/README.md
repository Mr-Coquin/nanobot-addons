# 🖥️ Browser live view — CDP companion container

Lightweight companion container for nanobot's browser without `Xvfb`, `x11vnc`, or noVNC. Headless Chromium runs with CDP enabled, Playwright MCP drives it via `--cdp-endpoint`, and a small Node.js server streams JPEG screencast frames and input events over WebSocket to a clean `<canvas>` browser UI.

## What it does

- **Shared live session:** both the agent (Playwright MCP) and you see and drive the exact same Chromium tabs and persistent `/data/profile`.
- **Zero VNC/X11 overhead:** no virtual X server, VNC daemon, or noVNC proxy.
- **Multi-client sync & focus-aware sizing:** opening the viewer in the WebUI side panel and simultaneously in a standalone tab (`Open in new tab`) stays synchronized on the active tab and latest frame without resize ping-pong.
- **Custom start page (`/welcome`):** Chromium opens a clean welcome page with a URL/search bar and quick shortcuts instead of `about:blank`, and closing the last tab returns cleanly to `/welcome`.
- **Auto/1280 toggle:** switch between adaptive `1:1` panel width (`Auto`) and `1280px` desktop viewport (`1280`) directly from the toolbar.

## Architecture

```
nanobot-gateway ──(MCP, Streamable HTTP)──▶ nanobot-browser:8931/mcp ──▶ Playwright MCP
                                                                              │
your browser ◀──(HTTP/WS, 127.0.0.1:6080)── CDP viewer ◀──(CDP :9222)── Chromium (--headless=new)
```

## Quick start

1. Create the shared Docker network (once) and attach `nanobot-gateway` to it:

   ```bash
   docker network create nanobot
   ```

2. Configure and start the CDP companion:

   ```bash
   cd addons/browser-live-view/companion-cdp
   cp docker-compose.example.yml docker-compose.yml
   mkdir -p ./browser-data
   sudo chown 1000:1000 ./browser-data   # matches the container's `browser` user
   docker compose up -d --build
   ```

3. Open the live view at `http://127.0.0.1:6080/` (or register it under `webui.externalApps` with the [External apps](../../external-apps/) add-on).

4. Register the `browser` MCP server in `config.json` (see [`config.example.json`](config.example.json)), replacing `172.18.0.0/16` in `tools.ssrfWhitelist` with the subnet of your shared Docker network (`docker network inspect nanobot --format '{{(index .IPAM.Config 0).Subnet}}'`).

5. **Optional shared screenshots (`OUTPUT_DIR`):** to let the agent attach browser screenshots directly in WebUI/Telegram replies, mount the gateway's `workspace/browser` directory into `/home/nanobot/.nanobot/workspace/browser` and set `OUTPUT_DIR=/home/nanobot/.nanobot/workspace/browser`.

## Security notes

- **Bind `6080` to `127.0.0.1` only** (or expose it solely behind Tailscale Serve / an authenticating reverse proxy). The CDP viewer has no built-in login screen; anyone who reaches `:6080` can control the browser and its cookies.
- **`/data/profile` holds persistent logins.** Back it up and protect it like a secret.
- **`MCP_ALLOWED_HOSTS`** must list every hostname/port used to reach `:8931` (`nanobot-browser:8931,nanobot-browser,localhost:8931,127.0.0.1:8931,localhost,127.0.0.1`).
