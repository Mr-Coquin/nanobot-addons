#!/bin/sh
# Companion container: headless Chromium + CDP Live View WebSocket/Canvas server
# + Playwright MCP sharing the same browser via --cdp-endpoint.
set -eu

log()  { echo "[nanobot-browser-cdp] $*" >&2; }
fail() { echo "[nanobot-browser-cdp] ERROR: $*" >&2; exit 1; }

chrome_loop_pid=
viewer_pid=
mcp_pid=
stopping=0

cleanup() {
    stopping=1
    log "shutting down"
    for pid in "$mcp_pid" "$viewer_pid" "$chrome_loop_pid"; do
        if [ -n "$pid" ]; then
            kill "$pid" 2>/dev/null || true
        fi
    done
    pkill -TERM -f '/opt/ms-playwright/.*/chrome( |$)' 2>/dev/null || true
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
is_numeric "${VIEWER_PORT:-}" || fail "VIEWER_PORT must be a numeric port"
is_numeric "${CDP_PORT:-}" || fail "CDP_PORT must be a numeric port"

chrome_bin="$(find /opt/ms-playwright -maxdepth 4 -type f -name 'chrome' -print -quit || true)"
[ -n "$chrome_bin" ] || fail "Chromium binary not found under /opt/ms-playwright"

output_dir="${OUTPUT_DIR:-/data/output}"
mkdir -p /data/profile "$output_dir"

# Clear Chromium singleton locks left behind by an unclean container stop.
rm -f /data/profile/SingletonLock /data/profile/SingletonSocket /data/profile/SingletonCookie

log "starting CDP Live View server on 0.0.0.0:${VIEWER_PORT}"
node /opt/cdp-viewer/server.mjs &
viewer_pid=$!

i=0
until curl -fsS "http://127.0.0.1:${VIEWER_PORT}/health" >/dev/null 2>&1; do
    i=$((i + 1))
    [ "$i" -le 20 ] || fail "CDP Live View server did not respond within 5 seconds"
    sleep 0.25
done

welcome_url="http://127.0.0.1:${VIEWER_PORT}/welcome"
log "starting headless Chromium on CDP 127.0.0.1:${CDP_PORT}"
(
    while [ "$stopping" -eq 0 ]; do
        "$chrome_bin" \
            --headless=new \
            --no-sandbox \
            --disable-dev-shm-usage \
            --remote-debugging-address=127.0.0.1 \
            --remote-debugging-port="${CDP_PORT}" \
            --user-data-dir=/data/profile \
            --window-size=1280,800 \
            --no-first-run \
            --no-default-browser-check \
            --disable-blink-features=AutomationControlled \
            "$welcome_url" >/tmp/chromium.log 2>&1 || true
        if [ "$stopping" -eq 1 ]; then
            break
        fi
        log "WARNING: Chromium exited unexpectedly, restarting in 1s"
        sleep 1
    done
) &
chrome_loop_pid=$!

i=0
until curl -fsS "http://127.0.0.1:${CDP_PORT}/json/version" >/dev/null 2>&1; do
    i=$((i + 1))
    [ "$i" -le 40 ] || fail "Chromium CDP did not respond within 20 seconds"
    sleep 0.5
done
log "Chromium CDP ready on 127.0.0.1:${CDP_PORT}"

log "starting Playwright MCP on 0.0.0.0:${MCP_PORT} -> http://127.0.0.1:${CDP_PORT}"
if [ -d /home/nanobot/.nanobot/workspace ]; then
    cd /home/nanobot/.nanobot/workspace
fi
playwright-mcp \
    --cdp-endpoint "http://127.0.0.1:${CDP_PORT}" \
    --host 0.0.0.0 \
    --port "${MCP_PORT}" \
    --allowed-hosts "${MCP_ALLOWED_HOSTS:-nanobot-browser:${MCP_PORT},nanobot-browser,localhost:${MCP_PORT},127.0.0.1:${MCP_PORT},localhost,127.0.0.1}" \
    --shared-browser-context \
    --output-dir "$output_dir" \
    "$@" &
mcp_pid=$!

set +e
wait "$mcp_pid"
mcp_status=$?
set -e

cleanup
trap - INT TERM
exit "$mcp_status"
