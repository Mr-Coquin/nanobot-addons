ARG BASE_IMAGE=nanobot:latest
FROM ${BASE_IMAGE}

USER root

# The -nogui variants keep X11/GTK out of the image; no Java is installed.
# Carlito/Caladea are metric-compatible with Calibri/Cambria.
RUN set -eu; \
    apt-get update; \
    apt-get install -y --no-install-recommends \
        libreoffice-writer-nogui \
        libreoffice-calc-nogui \
        libreoffice-impress-nogui \
        fonts-dejavu-core \
        fonts-liberation2 \
        fonts-crosextra-carlito \
        fonts-crosextra-caladea; \
    rm -rf /var/lib/apt/lists/*
