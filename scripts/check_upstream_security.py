#!/usr/bin/env python3
"""
Daily upstream Mattermost ESR & CVE security watcher for Fr8Chat.
- Compares live production version on https://mattermost.fr8labs.co against:
  1. Upstream GitHub GA tags on the active ESR track (e.g. v11.7.x)
  2. Upstream GitHub Releases announcing a newer Extended Support Release (ESR) line
  3. GitHub Global Security Advisories (GHSA / CVE) affecting github.com/mattermost/mattermost
- Clones the target upstream tag and runs `git apply --check patches/limits.patch` to verify
  whether the Fr8Chat build patch merges cleanly with zero conflicts.
- Posts to the `Server security alerts` Mattermost channel ONLY when an update/CVE is found
  (or when `--heartbeat` is passed via manual `workflow_dispatch`).
"""
import argparse
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
PATCH_FILE = REPO_ROOT / "patches" / "limits.patch"
DEFAULT_PROD_URL = "https://mattermost.fr8labs.co"
JENKINS_BUILD_URL = "https://gcp-jenkins.fr8labs.co/job/fr8chat-mattermost-esr-build/"
UA = "Fr8Labs-Fr8Chat-Security-Watcher/1.0 (+https://github.com/fr8labs/fr8chat-mattermost-esr)"

GA_TAG_RE = re.compile(r"^v?(\d+)\.(\d+)\.(\d+)$")
BOUND_VER_RE = re.compile(r"^(>=|<=|>|<|=)\s*v?(\d+)\.(\d+)\.(\d+)(?:-[0-9A-Za-z.-]+)?$")


def http_json(url: str, github_token: str = ""):
    headers = {"Accept": "application/json", "User-Agent": UA}
    if github_token and "api.github.com" in url:
        headers["Authorization"] = f"Bearer {github_token}"
        headers["X-GitHub-Api-Version"] = "2022-11-28"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=25) as resp:
        return json.loads(resp.read().decode("utf-8"))


def parse_ga_semver(ver_str: str):
    m = GA_TAG_RE.match((ver_str or "").strip())
    if not m:
        return None
    return (int(m.group(1)), int(m.group(2)), int(m.group(3)))


def version_in_range(ver_tuple, range_expr: str) -> bool:
    if not range_expr:
        return False
    parts = [p.strip() for p in range_expr.split(",") if p.strip()]
    if not parts:
        return False
    for part in parts:
        m = BOUND_VER_RE.match(part)
        if not m:
            return False
        op = m.group(1)
        bound = (int(m.group(2)), int(m.group(3)), int(m.group(4)))
        # Ignore Go v8 module pseudo-version ranges like "< 8.0.0-2025..."
        if bound[0] < 9:
            return False
        if op == ">=" and not (ver_tuple >= bound):
            return False
        elif op == ">" and not (ver_tuple > bound):
            return False
        elif op == "<=" and not (ver_tuple <= bound):
            return False
        elif op == "<" and not (ver_tuple < bound):
            return False
        elif op == "=" and not (ver_tuple == bound):
            return False
    return True


def test_patch_clean(tag: str) -> tuple[bool, str]:
    tmp = tempfile.mkdtemp(prefix="fr8chat-patch-check-")
    try:
        src = os.path.join(tmp, "mattermost")
        subprocess.run(
            ["git", "clone", "--depth", "1", "--branch", tag, "https://github.com/mattermost/mattermost.git", src],
            check=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=180,
        )
        chk = subprocess.run(
            ["git", "-C", src, "apply", "--check", str(PATCH_FILE)],
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            timeout=30,
        )
        if chk.returncode == 0:
            return True, f"Clean (`git apply --check` passed on `{tag}` with 0 conflicts)"
        err_line = (chk.stderr or chk.stdout or "conflict").strip().splitlines()[0]
        return False, f"Needs patch review (`{err_line}`)"
    except Exception as exc:
        return False, f"Check error: {exc}"
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def post_mattermost(webhook_url: str, text: str):
    payload = {
        "username": "Fr8Chat Security Watcher",
        "icon_url": "https://mattermost.fr8labs.co/static/fr8labs_logo.png",
        "text": text,
    }
    req = urllib.request.Request(
        webhook_url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json", "User-Agent": UA},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        body = resp.read().decode("utf-8", "replace")
        if resp.status >= 300:
            raise RuntimeError(f"Webhook HTTP {resp.status}: {body}")
        return resp.status, body


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--prod-url", default=os.environ.get("PROD_MATTERMOST_URL", DEFAULT_PROD_URL))
    ap.add_argument("--heartbeat", action="store_true", help="Post verification summary even when up to date")
    ap.add_argument("--dry-run", action="store_true", help="Print Markdown message instead of POSTing webhook")
    args = ap.parse_args()

    gh_token = os.environ.get("GITHUB_TOKEN", "")
    webhook_url = os.environ.get("MATTERMOST_SECURITY_WEBHOOK_URL", "")

    # 1. Fetch live running version on mattermost.fr8labs.co
    cfg = http_json(f"{args.prod_url.rstrip('/')}/api/v4/config/client?format=old")
    live_ver_str = cfg.get("Version", "")
    live_ver = parse_ga_semver(live_ver_str)
    if not live_ver:
        raise RuntimeError(f"Could not parse GA semver from live Version='{live_ver_str}'")

    esr_prefix = f"v{live_ver[0]}.{live_ver[1]}."

    # 2. Fetch all GA tags on the active ESR track (e.g. v11.7.x)
    refs = http_json(f"https://api.github.com/repos/mattermost/mattermost/git/matching-refs/tags/{esr_prefix}", gh_token)
    esr_tags = []
    for item in refs:
        tag_name = item.get("ref", "").replace("refs/tags/", "")
        sv = parse_ga_semver(tag_name)
        if sv and sv[0] == live_ver[0] and sv[1] == live_ver[1]:
            esr_tags.append((sv, f"v{sv[0]}.{sv[1]}.{sv[2]}"))
    esr_tags.sort(key=lambda x: x[0])
    latest_esr_ver, latest_esr_tag = esr_tags[-1] if esr_tags else (live_ver, f"v{live_ver_str}")
    newer_esr_available = latest_esr_ver > live_ver

    # Inspect release notes if newer ESR tag exists
    rel_flags = []
    if newer_esr_available:
        try:
            rel = http_json(f"https://api.github.com/repos/mattermost/mattermost/releases/tags/{latest_esr_tag}", gh_token)
            notes = ((rel.get("name") or "") + "\n" + (rel.get("body") or "")).lower()
            if any(w in notes for w in ("security", "cve-", "vulnerability", "xss", "injection", "bypass")):
                rel_flags.append("SECURITY FIX")
            if "breaking" in notes:
                rel_flags.append("BREAKING CHANGE NOTE")
        except urllib.error.HTTPError:
            pass

    # 3. Check if upstream announced a newer Extended Support Release (ESR) line
    newer_esr_tracks = []
    try:
        releases = http_json("https://api.github.com/repos/mattermost/mattermost/releases?per_page=20", gh_token)
        for rel in releases:
            if rel.get("prerelease") or rel.get("draft"):
                continue
            r_sv = parse_ga_semver(rel.get("tag_name", ""))
            if not r_sv:
                continue
            if (r_sv[0], r_sv[1]) > (live_ver[0], live_ver[1]):
                blob = ((rel.get("name") or "") + " " + (rel.get("body") or "")).lower()
                if "extended support release" in blob or " esr" in blob:
                    track = f"v{r_sv[0]}.{r_sv[1]}"
                    if track not in newer_esr_tracks:
                        newer_esr_tracks.append(track)
    except Exception:
        pass

    # 4. Check GitHub Global Advisory Database for CVEs affecting live_ver
    affecting_cves = []
    advisories = http_json("https://api.github.com/advisories?affects=github.com/mattermost/mattermost&per_page=30", gh_token)
    for adv in advisories:
        for vuln in adv.get("vulnerabilities") or []:
            pkg = (vuln.get("package") or {}).get("name", "")
            if pkg != "github.com/mattermost/mattermost":
                continue
            vrange = vuln.get("vulnerable_version_range", "")
            if version_in_range(live_ver, vrange):
                cve = adv.get("cve_id") or adv.get("ghsa_id")
                sev = (adv.get("severity") or "unknown").upper()
                patched = vuln.get("first_patched_version") or "pending"
                summary = adv.get("summary") or ""
                affecting_cves.append(f"- **{cve}** (`{sev}`, fixed in `{patched}`): {summary}")
                break

    action_needed = newer_esr_available or bool(affecting_cves)

    if not action_needed and not args.heartbeat:
        print(f"OK: Live {args.prod_url} is on latest ESR v{live_ver_str} with 0 affecting CVEs. Silent exit.")
        return 0

    target_tag = latest_esr_tag if newer_esr_available else f"v{live_ver_str}"
    patch_ok, patch_msg = test_patch_clean(target_tag)

    if action_needed:
        flag_badge = f" ({', '.join(rel_flags)})" if rel_flags else ""
        header = f"### :rotating_light: Mattermost ESR Security / Patch Update Available: `{latest_esr_tag}`{flag_badge}"
    else:
        header = f"### :white_check_mark: Fr8Chat ESR Security Watcher Live (`v{live_ver_str}` Up to Date)"

    lines = [
        header,
        "",
        "| Check | Status |",
        "| :--- | :--- |",
        f"| **Live Production (`mattermost.fr8labs.co`)** | `v{live_ver_str}` (ESR `{esr_prefix}x` track) |",
        f"| **Latest Upstream ESR Tag** | [`{latest_esr_tag}`](https://github.com/mattermost/mattermost/releases/tag/{latest_esr_tag}) |",
        f"| **Open CVEs Affecting `v{live_ver_str}`** | `{len(affecting_cves)}` ([Security Advisories](https://mattermost.com/security-updates/)) |",
        f"| **Fr8Chat Patch Merge Check (`limits.patch`)** | {'✅' if patch_ok else '⚠️'} {patch_msg} |",
    ]
    if newer_esr_tracks:
        lines.append(f"| **Newer Upstream ESR Track Detected** | `{', '.join(newer_esr_tracks)}` |")

    if affecting_cves:
        lines.append("")
        lines.append("**Affecting Security Advisories:**")
        lines.extend(affecting_cves[:8])

    if action_needed:
        lines.extend([
            "",
            f"**Next Step:** Open [Jenkins `fr8chat-mattermost-esr-build`]({JENKINS_BUILD_URL}) -> **Build with Parameters** -> set `MATTERMOST_TAG={latest_esr_tag}` (~7 min build), then swap the tarball on `gcp-mattermost`.",
        ])
    else:
        lines.extend([
            "",
            "_Daily automated watch runs at **09:15 SGT** via [`fr8labs/fr8chat-mattermost-esr`](https://github.com/fr8labs/fr8chat-mattermost-esr/actions) and stays silent unless a new ESR patch tag or CVE drops._",
        ])

    msg = "\n".join(lines)
    if args.dry_run:
        print(msg)
        return 0

    if not webhook_url:
        print("ERROR: MATTERMOST_SECURITY_WEBHOOK_URL is not set!", file=sys.stderr)
        return 1

    st, body = post_mattermost(webhook_url, msg)
    print(f"Posted security status to Mattermost webhook: HTTP {st} ({body})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
