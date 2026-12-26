FROM node:24.11-bookworm AS node_dist

FROM golang:1.26.10-bookworm

COPY --from=node_dist /usr/local/bin/node /usr/local/bin/node
COPY --from=node_dist /usr/local/lib/node_modules /usr/local/lib/node_modules

RUN ln -sf /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && ln -sf /usr/local/lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx \
    && apt-get update \
    && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
        autoconf \
        automake \
        build-essential \
        ca-certificates \
        curl \
        git \
        gnupg \
        jq \
        libpng-dev \
        libtool \
        make \
        nasm \
        pkg-config \
        pngquant \
        zip \
        zlib1g-dev \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /workspace
