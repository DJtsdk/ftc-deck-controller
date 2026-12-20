"""Self-update from this plugin's GitHub releases, so it can be updated in Game Mode.

    python3 -m sdcd.update check   --plugin-dir DIR   -> {"current", "latest", "available", "notes"}
    python3 -m sdcd.update install --plugin-dir DIR   -> {"installed": version} or {"error": ...}

Only downloads REPO's latest release asset ASSET. The zip must hold one folder with this
plugin's files (the same zip Decky's "Install plugin from URL" takes).
"""
import argparse
import io
import json
import os
import shutil
import sys
import tempfile
import urllib.request
import zipfile

REPO = "DJtsdk/ftc-deck-controller"
ASSET = "ftc-deck-controller.zip"
PLUGIN_NAME = "FTC Deck Controller"
LATEST = f"https://api.github.com/repos/{REPO}/releases/latest"
# What a release replaces in the plugin folder.
ITEMS = ("main.py", "package.json", "plugin.json", "dist", "py_modules", "LICENSE", "README.md")
MAX_ZIP = 20 * 1024 * 1024


def _get(url: str, accept: str) -> bytes:
    req = urllib.request.Request(url, headers={"Accept": accept, "User-Agent": "ftc-deck-controller"})
    with urllib.request.urlopen(req, timeout=20) as r:
        data = r.read(MAX_ZIP + 1)
    if len(data) > MAX_ZIP:
        raise RuntimeError("download is too big")
    return data


def _version_tuple(v: str):
    out = []
    for part in v.lstrip("v").split("."):
        digits = "".join(c for c in part if c.isdigit())
        out.append(int(digits) if digits else 0)
    return tuple(out)


def current_version(plugin_dir: str) -> str:
    try:
        with open(os.path.join(plugin_dir, "package.json")) as f:
            return json.load(f).get("version", "0")
    except (OSError, ValueError):
        return "0"


def latest_release() -> dict:
    return json.loads(_get(LATEST, "application/vnd.github+json"))


def check(plugin_dir: str) -> dict:
    current = current_version(plugin_dir)
    rel = latest_release()
    latest = str(rel.get("tag_name", "")).lstrip("v")
    has_asset = any(a.get("name") == ASSET for a in rel.get("assets", []))
    return {"current": current, "latest": latest, "notes": (rel.get("body") or "")[:500],
            "available": has_asset and _version_tuple(latest) > _version_tuple(current)}


def install(plugin_dir: str) -> dict:
    rel = latest_release()
    asset = next((a for a in rel.get("assets", []) if a.get("name") == ASSET), None)
    if not asset:
        raise RuntimeError(f"the latest release has no {ASSET}")
    data = _get(asset["browser_download_url"], "application/octet-stream")

    with zipfile.ZipFile(io.BytesIO(data)) as z:
        names = z.namelist()
        roots = {n.split("/", 1)[0] for n in names}
        if len(roots) != 1 or any(n.startswith("/") or ".." in n.split("/") for n in names):
            raise RuntimeError("the release zip isn't laid out as expected")
        root = roots.pop()
        meta = json.loads(z.read(f"{root}/plugin.json"))
        if meta.get("name") != PLUGIN_NAME:
            raise RuntimeError("the release zip is a different plugin")
        version = json.loads(z.read(f"{root}/package.json")).get("version", "?")
        with tempfile.TemporaryDirectory() as tmp:
            z.extractall(tmp)
            src = os.path.join(tmp, root)
            for item in ITEMS:
                new = os.path.join(src, item)
                if not os.path.exists(new):
                    continue
                old = os.path.join(plugin_dir, item)
                if os.path.isdir(old):
                    shutil.rmtree(old)
                elif os.path.exists(old):
                    os.remove(old)
                if os.path.isdir(new):
                    shutil.copytree(new, old)
                else:
                    shutil.copy2(new, old)
    return {"installed": version}


if __name__ == "__main__":
    p = argparse.ArgumentParser(prog="sdcd.update")
    p.add_argument("action", choices=("check", "install"))
    p.add_argument("--plugin-dir", required=True)
    a = p.parse_args()
    try:
        result = check(a.plugin_dir) if a.action == "check" else install(a.plugin_dir)
    except Exception as e:  # reported to the plugin UI
        result = {"error": str(e) or type(e).__name__}
    print(json.dumps(result))
    sys.exit(0)
