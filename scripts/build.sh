#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
MATTERMOST_TAG="${MATTERMOST_TAG:-v11.7.18}"

if [[ ! "${MATTERMOST_TAG}" =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "ERROR: MATTERMOST_TAG='${MATTERMOST_TAG}' must match vX.Y.Z (for example v11.7.18)" >&2
  exit 1
fi

VERSION="${MATTERMOST_TAG#v}"
WORK_DIR="${WORK_DIR:-/tmp/fr8chat-work}"
CACHE_ROOT="${CACHE_ROOT:-/cache}"
SRC_DIR="${WORK_DIR}/mattermost"
ARTIFACTS_DIR="${REPO_ROOT}/artifacts"

export HOME="${WORK_DIR}/home"
export GNUPGHOME="${WORK_DIR}/gnupg"
export GOPATH="${CACHE_ROOT}/gopath"
export GOMODCACHE="${CACHE_ROOT}/gomod"
export GOCACHE="${CACHE_ROOT}/gobuild"
export npm_config_cache="${CACHE_ROOT}/npm"

rm -rf "${WORK_DIR}" "${ARTIFACTS_DIR}"
mkdir -p "${HOME}" "${GNUPGHOME}" "${GOPATH}" "${GOMODCACHE}" "${GOCACHE}" "${npm_config_cache}" "${ARTIFACTS_DIR}"
chmod 700 "${GNUPGHOME}"

git config --global --add safe.directory '*'

echo "=== [1/6] Cloning upstream Mattermost ${MATTERMOST_TAG} ==="
git clone --depth 1 --branch "${MATTERMOST_TAG}" https://github.com/mattermost/mattermost.git "${SRC_DIR}"
UPSTREAM_COMMIT="$(git -C "${SRC_DIR}" rev-parse HEAD)"
echo "Upstream tag: ${MATTERMOST_TAG} (${UPSTREAM_COMMIT})"

echo "=== [2/6] Verifying and applying patches/limits.patch ==="
git -C "${SRC_DIR}" apply --check "${REPO_ROOT}/patches/limits.patch"
git -C "${SRC_DIR}" apply "${REPO_ROOT}/patches/limits.patch"

echo "=== [3/6] Applying Fr8Chat favicon assets ==="
cp -f "${REPO_ROOT}/branding/favicons/"*.png "${SRC_DIR}/webapp/channels/src/images/favicon/"

echo "=== [4/6] Building webapp static assets (Node $(node -v), npm $(npm -v)) ==="
pushd "${SRC_DIR}/webapp" >/dev/null
CI=true NODE_OPTIONS="--max-old-space-size=8192" make dist
# Bundle decoupled, hostname-safe Fr8Labs & Multi-Tenant White-Label Theme Studio assets into compiled client/ dist
cp -f "${REPO_ROOT}/branding/fr8labs_logo.png" "${SRC_DIR}/webapp/channels/dist/fr8labs_logo.png"
cp -f "${REPO_ROOT}/branding/fr8labs_watermark_light.png" "${SRC_DIR}/webapp/channels/dist/fr8labs_watermark_light.png"
cp -f "${REPO_ROOT}/branding/fr8labs_watermark_dark.png" "${SRC_DIR}/webapp/channels/dist/fr8labs_watermark_dark.png"
mkdir -p "${SRC_DIR}/webapp/channels/dist/tenants"
cp -f "${REPO_ROOT}/branding/tenants/"*.png "${SRC_DIR}/webapp/channels/dist/tenants/"
cp -f "${REPO_ROOT}/branding/tenants/tenants_manifest.json" "${SRC_DIR}/webapp/channels/dist/tenants/tenants_manifest.json"
cp -f "${REPO_ROOT}/branding/fr8labs-theme-studio.css" "${SRC_DIR}/webapp/channels/dist/fr8labs-theme-studio.css"
cp -f "${REPO_ROOT}/branding/fr8labs-theme-studio.js" "${SRC_DIR}/webapp/channels/dist/fr8labs-theme-studio.js"
python3 - "${SRC_DIR}/webapp/channels/dist/root.html" << 'PY'
import sys
p = sys.argv[1]
h = open(p).read()
if "fr8labs-theme-studio.js" not in h:
    tags = '<link rel="stylesheet" href="/static/fr8labs-theme-studio.css?v=15"><script src="/static/fr8labs-theme-studio.js?v=15"></script>'
    if '<script src="/static/main.' in h:
        h = h.replace('<script src="/static/main.', tags + '<script src="/static/main.', 1)
    else:
        h = h.replace("</head>", tags + "</head>", 1)
    open(p, "w").write(h)
PY
popd >/dev/null

echo "=== [5/6] Compiling Team Edition Linux amd64 server + mmctl (Go $(go version)) ==="
pushd "${SRC_DIR}/server" >/dev/null
export BUILD_ENTERPRISE=false
export BUILD_ENTERPRISE_READY=false
export BUILD_TYPE_NAME=team
export BUILD_NUMBER="${VERSION}"
export FIPS_ENABLED=false
export GOFLAGS="-buildvcs=false"

make setup-go-work BUILD_ENTERPRISE=false BUILD_NUMBER="${VERSION}"
make config-reset BUILD_ENTERPRISE=false BUILD_NUMBER="${VERSION}"

BUILD_DATE_UTC="$(date -u +'%Y-%m-%dT%H:%M:%SZ')"
MMCTL_PKG="github.com/mattermost/mattermost/server/v8/cmd/mmctl/commands"
MMCTL_LDFLAGS="-X ${MMCTL_PKG}.buildDate=${BUILD_DATE_UTC} -X ${MMCTL_PKG}.gitCommit=${UPSTREAM_COMMIT} -X ${MMCTL_PKG}.gitTreeState=patched-agplv3"

SERVER_LDFLAGS="-X github.com/mattermost/mattermost/server/public/model.BuildNumber=${VERSION} -X github.com/mattermost/mattermost/server/public/model.BuildDate=${BUILD_DATE_UTC} -X github.com/mattermost/mattermost/server/public/model.BuildHash=${UPSTREAM_COMMIT} -X github.com/mattermost/mattermost/server/public/model.BuildHashEnterprise=none -X github.com/mattermost/mattermost/server/public/model.BuildEnterpriseReady=false"

mkdir -p bin
GOOS=linux GOARCH=amd64 go build ${GOFLAGS} -trimpath -ldflags "${MMCTL_LDFLAGS}" -o bin/mmctl ./cmd/mmctl
GOOS=linux GOARCH=amd64 go build ${GOFLAGS} -trimpath -tags "production" -ldflags "${SERVER_LDFLAGS}" -o bin/mattermost ./cmd/mattermost

echo "Packaging Linux amd64 release tarball..."
# Exclude Enterprise-only Playbooks v2.x prepackaged bundle so Team Edition upgrades stay error-free
sed -i '/mattermost-plugin-playbooks-v2/d' Makefile
make package-linux-amd64 BUILD_ENTERPRISE=false BUILD_NUMBER="${VERSION}"
rm -rf tmpprepackaged dist/mattermost
popd >/dev/null

echo "=== [6/6] Verifying packaged tarball & generating SHA-256 checksums ==="
RAW_TARBALL="${SRC_DIR}/server/dist/mattermost-team-linux-amd64.tar.gz"
OUT_TARBALL_NAME="fr8chat-mattermost-team-${MATTERMOST_TAG}-linux-amd64.tar.gz"
OUT_TARBALL="${ARTIFACTS_DIR}/${OUT_TARBALL_NAME}"

if [[ ! -s "${RAW_TARBALL}" ]]; then
  echo "ERROR: Expected tarball ${RAW_TARBALL} was not produced!" >&2
  exit 1
fi

# Verify required files exist and Mattermost Boards (focalboard) is excluded
TAR_LIST="${WORK_DIR}/tar-contents.txt"
tar -tzf "${RAW_TARBALL}" > "${TAR_LIST}"

for req in "mattermost/bin/mattermost" "mattermost/bin/mmctl" "mattermost/client/root.html" "mattermost/config/config.json"; do
  if ! grep -qx "${req}" "${TAR_LIST}"; then
    echo "ERROR: Missing required path '${req}' in tarball!" >&2
    exit 1
  fi
done

if grep -qiE "plugin-boards|focalboard|plugin-playbooks-v2" "${TAR_LIST}"; then
  echo "ERROR: Mattermost Boards / focalboard or licensed Playbooks v2 was found in prepackaged_plugins!" >&2
  exit 1
fi

# Verify binary metadata: Linux amd64, production tag, zero enterprise tag/symbols, and embedded BuildHash
go version -m "${SRC_DIR}/server/bin/mattermost" | grep -E "^\s*(path|mod|build)\s"
go version -m "${SRC_DIR}/server/bin/mmctl" | grep -E "^\s*(path|mod|build)\s"
if go version -m "${SRC_DIR}/server/bin/mattermost" | grep -E "build[[:space:]]+-tags=" | grep -q "enterprise"; then
  echo "ERROR: Binary unexpectedly compiled with 'enterprise' build tag!" >&2
  exit 1
fi
if ! grep -aq "${UPSTREAM_COMMIT}" "${SRC_DIR}/server/bin/mattermost"; then
  echo "ERROR: server binary missing embedded upstream BuildHash (${UPSTREAM_COMMIT})!" >&2
  exit 1
fi
if ! grep -aq "${UPSTREAM_COMMIT}" "${SRC_DIR}/server/bin/mmctl"; then
  echo "ERROR: mmctl binary missing embedded upstream gitCommit (${UPSTREAM_COMMIT})!" >&2
  exit 1
fi

cp "${RAW_TARBALL}" "${OUT_TARBALL}"
cp "${REPO_ROOT}/patches/limits.patch" "${ARTIFACTS_DIR}/limits.patch"
cp "${REPO_ROOT}/branding/fr8labs_logo.png" "${ARTIFACTS_DIR}/fr8labs_logo.png"

PATCH_SHA256="$(sha256sum "${REPO_ROOT}/patches/limits.patch" | awk '{print $1}')"
TARBALL_SHA256="$(sha256sum "${OUT_TARBALL}" | awk '{print $1}')"

cat > "${ARTIFACTS_DIR}/BUILD_MANIFEST.json" <<EOF
{
  "product": "Fr8Chat (Open-Source AGPLv3 Build)",
  "upstream_repo": "https://github.com/mattermost/mattermost",
  "upstream_tag": "${MATTERMOST_TAG}",
  "upstream_commit": "${UPSTREAM_COMMIT}",
  "version": "${VERSION}",
  "build_enterprise_ready": false,
  "boards_included": false,
  "limits_removed": {
    "max_users_limit": 0,
    "max_users_hard_limit": 0,
    "post_history_limit": 0
  },
  "artifact": "${OUT_TARBALL_NAME}",
  "artifact_sha256": "${TARBALL_SHA256}",
  "patch_sha256": "${PATCH_SHA256}",
  "built_at_utc": "${BUILD_DATE_UTC}",
  "license": "GNU AGPL v3.0"
}
EOF

pushd "${ARTIFACTS_DIR}" >/dev/null
sha256sum "${OUT_TARBALL_NAME}" limits.patch fr8labs_logo.png BUILD_MANIFEST.json > SHA256SUMS.txt
sha256sum -c SHA256SUMS.txt
popd >/dev/null

rm -rf "${WORK_DIR}"
echo "=== BUILD SUCCEEDED: ${OUT_TARBALL_NAME} (SHA-256: ${TARBALL_SHA256}) ==="
