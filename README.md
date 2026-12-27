# Fr8Chat - Self-Compiled Open-Source ESR Build (`BUILD_ENTERPRISE_READY=false`)

Reproducible Dockerized build pipeline for **Fr8Chat**, Fr8Labs's self-compiled open-source chat server derived from upstream [Mattermost Extended Support Release (ESR)](https://github.com/mattermost/mattermost) under **GNU AGPL v3.0**.

## What This Build Does

1. **Upstream ESR Pin:** Clones the exact upstream release tag (default `v11.7.18` ESR) inside a hermetic Go `1.26.10` + Node `24.11` Docker container (`Dockerfile.builder`).
2. **Minimal Patch (`patches/limits.patch`):**
   - `server/channels/app/limits.go`: Sets `maxUsersLimit = 0` and `maxUsersHardLimit = 0` (disabling the artificial 200/250 user cap in unlicensed builds; `PostHistoryLimit` is already `0` in Team Edition).
   - `server/Makefile` & `scripts/build.sh`: Removes `mattermost-plugin-boards` (`focalboard`) and licensed `mattermost-plugin-playbooks-v2` from `PLUGIN_PACKAGES` so neither is bundled in the Team Edition tarball.
   - `server/public/model/config.go`, `webapp/channels/src/root.html`, `product_branding_free_edition.tsx`, and `about_build_modal.tsx`: Applies `Fr8Chat` fork naming and GNU AGPL v3.0 source disclosure in accordance with Mattermost's Trademark Guidelines and AGPLv3 Section 13.
3. **Custom Favicon & Brand Assets (`branding/`):** Bundles Fr8Labs favicons into the compiled `client/` bundle and archives `fr8labs_logo.png` alongside the release tarball.
4. **Clean Team Edition Binary (`BUILD_ENTERPRISE_READY=false`):** Compiles Linux `amd64` `mattermost` + `mmctl` and packages `fr8chat-mattermost-team-<TAG>-linux-amd64.tar.gz` plus `BUILD_MANIFEST.json` and `SHA256SUMS.txt`.

## Repository Layout

- `Dockerfile.builder`: Hermetic Debian Bookworm build container (`golang:1.26.10-bookworm` + `node:24.11-bookworm`).
- `Jenkinsfile`: Parameterized Jenkins pipeline accepting `MATTERMOST_TAG` (default `v11.7.18`).
- `patches/limits.patch`: Minimal unified diff against upstream `v11.7.18`.
- `scripts/build.sh`: End-to-end clone, patch check, webapp build, Go server build, tarball verification, and SHA-256 checksum generator.
- `branding/`: Fr8Labs login brand image and generated browser favicons.
- `LICENSE` & `NOTICE`: GNU AGPL v3.0 license text and trademark/attribution disclosures.

## Rebuilding for a Future ESR Security Patch

1. Open the Jenkins job `fr8chat-mattermost-esr-build` and click **Build with Parameters**.
2. Set `MATTERMOST_TAG` to the new ESR patch tag (for example `v11.7.19`) and click **Build**.
3. Verify `git apply --check` and `SHA256SUMS.txt` pass in the Jenkins log, then deploy the archived `fr8chat-mattermost-team-<TAG>-linux-amd64.tar.gz` tarball.

## License & Trademark Disclosure

This modified build and patch set are licensed under the **GNU Affero General Public License v3.0** (`LICENSE`). Fr8Chat is a self-compiled open-source fork and is not an official release of Mattermost, Inc. See `NOTICE` for full attribution details.
