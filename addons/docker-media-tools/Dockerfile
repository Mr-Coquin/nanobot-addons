ARG BASE_IMAGE=nanobot:latest
FROM ${BASE_IMAGE}

ARG NODE_MAJOR=24
ARG YT_DLP_VERSION=2026.12.06

USER root

RUN set -eu; \
    apt-get update; \
    apt-get install -y --no-install-recommends ca-certificates curl ffmpeg xz-utils; \
    if ! command -v node >/dev/null 2>&1; then \
        case "$(dpkg --print-architecture)" in \
            amd64) arch=x64 ;; \
            arm64) arch=arm64 ;; \
            *) echo "Node.js: unsupported architecture $(dpkg --print-architecture)" >&2; exit 1 ;; \
        esac; \
        base="https://nodejs.org/dist/latest-v${NODE_MAJOR}.x"; \
        tmp=$(mktemp -d); \
        curl -fsSL "$base/SHASUMS256.txt" -o "$tmp/SHASUMS256.txt"; \
        file=$(awk -v suffix="-linux-$arch.tar.xz" 'substr($2, length($2) - length(suffix) + 1) == suffix { print $2 }' "$tmp/SHASUMS256.txt"); \
        [ -n "$file" ] || { echo "Node.js: no linux-$arch archive in $base" >&2; exit 1; }; \
        grep " $file\$" "$tmp/SHASUMS256.txt" > "$tmp/node.sha256"; \
        [ -s "$tmp/node.sha256" ] || { echo "Node.js: missing checksum for $file" >&2; exit 1; }; \
        curl -fsSL "$base/$file" -o "$tmp/$file"; \
        (cd "$tmp" && sha256sum -c node.sha256); \
        tar -xJf "$tmp/$file" -C /usr/local --strip-components=1 --no-same-owner --exclude='*/CHANGELOG.md' --exclude='*/README.md' --exclude='*/LICENSE'; \
        rm -rf "$tmp"; \
    fi; \
    if ! command -v yt-dlp >/dev/null 2>&1; then \
        case "$(dpkg --print-architecture)" in \
            amd64) asset=yt-dlp_linux ;; \
            arm64) asset=yt-dlp_linux_aarch64 ;; \
            *) echo "yt-dlp: unsupported architecture $(dpkg --print-architecture)" >&2; exit 1 ;; \
        esac; \
        base="https://github.com/yt-dlp/yt-dlp/releases/download/$YT_DLP_VERSION"; \
        tmp=$(mktemp -d); \
        curl -fsSL "$base/SHA2-256SUMS" -o "$tmp/SHA2-256SUMS"; \
        grep " $asset\$" "$tmp/SHA2-256SUMS" > "$tmp/ytdlp.sha256"; \
        [ -s "$tmp/ytdlp.sha256" ] || { echo "yt-dlp: missing checksum for $asset" >&2; exit 1; }; \
        curl -fsSL "$base/$asset" -o "$tmp/$asset"; \
        (cd "$tmp" && sha256sum -c ytdlp.sha256); \
        install -m 0755 "$tmp/$asset" /usr/local/bin/yt-dlp; \
        rm -rf "$tmp"; \
    fi; \
    rm -rf /var/lib/apt/lists/* /root/.npm
