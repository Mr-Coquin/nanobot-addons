FROM debian:bookworm-slim

ARG NODE_MAJOR=24

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        ca-certificates \
        curl \
        xz-utils \
        procps \
    && rm -rf /var/lib/apt/lists/*

# Install Node.js from the official binaries, verifying the archive against
# SHASUMS256.txt before unpacking it into /usr/local.
RUN set -eux; \
    dpkg_arch="$(dpkg --print-architecture)"; \
    case "$dpkg_arch" in \
        amd64) node_arch="x64" ;; \
        arm64) node_arch="arm64" ;; \
        *) echo "unsupported architecture: $dpkg_arch" >&2; exit 1 ;; \
    esac; \
    base="https://nodejs.org/dist/latest-v${NODE_MAJOR}.x"; \
    archive="$(curl -fsSL "$base/" | grep -oE "node-v[0-9]+\.[0-9]+\.[0-9]+-linux-${node_arch}\.tar\.xz" | head -n 1)"; \
    [ -n "$archive" ] || { echo "no Node.js ${NODE_MAJOR}.x archive found for linux-${node_arch}" >&2; exit 1; }; \
    tmp="$(mktemp -d)"; \
    curl -fsSLo "$tmp/$archive" "$base/$archive"; \
    curl -fsSLo "$tmp/SHASUMS256.txt" "$base/SHASUMS256.txt"; \
    awk -v f="$archive" '$2 == f { print }' "$tmp/SHASUMS256.txt" > "$tmp/node.sha256"; \
    [ -s "$tmp/node.sha256" ] || { echo "no checksum for $archive in SHASUMS256.txt" >&2; exit 1; }; \
    (cd "$tmp" && sha256sum -c node.sha256); \
    tar -xJf "$tmp/$archive" --no-same-owner --strip-components=1 -C /usr/local; \
    rm -rf "$tmp"; \
    node --version; \
    npm --version

# Install Playwright MCP, then Chromium and its dependencies into /opt/ms-playwright.
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1
RUN set -eux; \
    npm install -g @playwright/mcp@0.0.87; \
    playwright_cli="$(find /usr/local/lib/node_modules -type f -path '*/playwright-core/cli.js' -print -quit)"; \
    [ -n "$playwright_cli" ] || playwright_cli="$(find /usr/local/lib/node_modules -type f -path '*/playwright/cli.js' -print -quit)"; \
    [ -n "$playwright_cli" ] || { echo "playwright cli.js not found" >&2; exit 1; }; \
    PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright node "$playwright_cli" install --with-deps chromium; \
    chmod -R a+rX /opt/ms-playwright; \
    rm -rf /var/lib/apt/lists/* /root/.npm

# Install lightweight CDP Live View server dependencies and static UI.
RUN mkdir -p /opt/cdp-viewer \
    && npm --prefix /opt/cdp-viewer install --no-save --omit=dev ws \
    && rm -rf /root/.npm

COPY viewer/server.mjs /opt/cdp-viewer/server.mjs
COPY viewer/index.html /opt/cdp-viewer/index.html
COPY viewer/welcome.html /opt/cdp-viewer/welcome.html

# Run as an unprivileged user; persistent profile and outputs live in /data.
RUN useradd -m -u 1000 -s /bin/bash browser \
    && mkdir -p /data/profile /data/output \
    && chown -R browser:browser /data /opt/cdp-viewer

COPY entrypoint.sh /usr/local/bin/entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh \
    && chmod +x /usr/local/bin/entrypoint.sh

USER browser
ENV HOME=/home/browser \
    PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright \
    MCP_PORT=8931 \
    VIEWER_PORT=6080 \
    CDP_PORT=9222

EXPOSE 6080 8931

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD node -e "Promise.all([fetch('http://127.0.0.1:' + (process.env.VIEWER_PORT || 6080) + '/health').then(r => r.ok), fetch('http://127.0.0.1:' + (process.env.CDP_PORT || 9222) + '/json/version').then(r => r.ok), fetch('http://127.0.0.1:' + (process.env.MCP_PORT || 8931) + '/mcp').then(r => r.status < 500)]).then(ok => process.exit(ok.every(Boolean) ? 0 : 1)).catch(() => process.exit(1))"

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
