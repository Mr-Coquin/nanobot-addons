#!/bin/sh
# Companion container: Xvfb virtual display + x11vnc + noVNC live view,
# with Playwright MCP (Streamable HTTP) in the foreground.
set -eu

log()  { echo "[nanobot-browser] $*" >&2; }
fail() { echo "[nanobot-browser] ERROR: $*" >&2; exit 1; }

websockify_pid=
x11vnc_pid=
xvfb_pid=
mcp_pid=

cleanup() {
    log "shutting down"
    for pid in "$mcp_pid" "$websockify_pid" "$x11vnc_pid" "$xvfb_pid"; do
        if [ -n "$pid" ]; then
            kill "$pid" 2>/dev/null || true
        fi
    done
    wait 2>/dev/null || true
}
trap cleanup INT TERM

is_numeric() {
    case "${1:-}" in
        '' | *[!0-9]*) return 1 ;;
        *) return 0 ;;
    esac
}

is_numeric "${MCP_PORT:-}" || fail "MCP_PORT must be a numeric port"
is_numeric "${NOVNC_PORT:-}" || fail "NOVNC_PORT must be a numeric port"

auth_arg=""
if [ "${NANOBOT_BROWSER_VNC_NOPW:-}" = "1" ]; then
    log "WARNING: VNC password disabled (NANOBOT_BROWSER_VNC_NOPW=1)."
    log "WARNING: this is only safe when the noVNC port is bound to localhost"
    log "WARNING: behind an authenticating reverse proxy or Tailscale."
    auth_arg="-nopw"
else
    if [ -z "${NANOBOT_BROWSER_VNC_PASSWORD:-}" ]; then
        fail "NANOBOT_BROWSER_VNC_PASSWORD is not set (it must be at least 8 characters). Set it, or set NANOBOT_BROWSER_VNC_NOPW=1 to explicitly accept an unauthenticated live view."
    fi
    if [ "${#NANOBOT_BROWSER_VNC_PASSWORD}" -lt 8 ]; then
        fail "NANOBOT_BROWSER_VNC_PASSWORD must be at least 8 characters."
    fi
    (umask 077; x11vnc -storepasswd "$NANOBOT_BROWSER_VNC_PASSWORD" /tmp/vnc.pass)
    auth_arg="-rfbauth /tmp/vnc.pass"
fi

# Virtual display :99 — clear a stale lock/socket left by a previous run.
rm -f /tmp/.X99-lock /tmp/.X11-unix/X99
Xvfb :99 -screen 0 1366x900x24 -nolisten tcp &
xvfb_pid=$!

i=0
until [ -e /tmp/.X11-unix/X99 ]; do
    i=$((i + 1))
    [ "$i" -le 40 ] || fail "Xvfb did not create /tmp/.X11-unix/X99 within 20 seconds"
    sleep 0.5
done
log "Xvfb ready on :99"

x11vnc -display :99 -localhost -rfbport 5900 $auth_arg -forever -shared &
x11vnc_pid=$!
log "x11vnc listening on localhost:5900"

websockify --web /usr/share/novnc "0.0.0.0:${NOVNC_PORT}" localhost:5900 &
websockify_pid=$!
log "noVNC live view on 0.0.0.0:${NOVNC_PORT}"

mkdir -p /data/profile /data/output
rm -f /data/profile/SingletonLock /data/profile/SingletonSocket /data/profile/SingletonCookie
export DISPLAY=:99

log "starting Playwright MCP on 0.0.0.0:${MCP_PORT}"
playwright-mcp \
    --browser chromium \
    --no-sandbox \
    --host 0.0.0.0 \
    --port "${MCP_PORT}" \
    --allowed-hosts "${MCP_ALLOWED_HOSTS:-nanobot-browser:${MCP_PORT},nanobot-browser,localhost,127.0.0.1}" \
    --shared-browser-context \
    --user-data-dir /data/profile \
    --viewport-size 1280x720 \
    --output-dir /data/output \
    "$@" &
mcp_pid=$!

# Keep the shell alive so the trap can forward SIGTERM/SIGINT to the children.
set +e
wait "$mcp_pid"
mcp_status=$?
set -e

cleanup
trap - INT TERM
exit "$mcp_status"
