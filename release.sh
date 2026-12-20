#!/bin/bash
# Publishes a new version: bumps package.json, builds ftc-deck-controller.zip (the layout Decky
# installs), commits, tags and creates the GitHub release. The Deck's "Check for updates"
# button then offers it.
#     ./release.sh 1.0.1 "What changed"
set -euo pipefail
cd "$(dirname "$0")"

VERSION="${1:?usage: ./release.sh <version> \"notes\"}"
NOTES="${2:-}"
[ -z "$(git status --porcelain)" ] || { echo "Commit or stash your changes first."; exit 1; }

python3 - "$VERSION" <<'EOF'
import json, sys
p = "package.json"
d = json.load(open(p))
d["version"] = sys.argv[1]
open(p, "w").write(json.dumps(d, indent=4) + "\n")
EOF

rm -rf build && mkdir -p build
python3 - <<'EOF'
import os, zipfile
ITEMS = ["main.py", "package.json", "plugin.json", "LICENSE", "README.md", "dist", "py_modules"]
with zipfile.ZipFile("build/ftc-deck-controller.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for item in ITEMS:
        if os.path.isfile(item):
            z.write(item, f"ftc-deck-controller/{item}")
            continue
        for root, dirs, files in os.walk(item):
            dirs[:] = [d for d in dirs if d != "__pycache__"]
            for f in files:
                if f.endswith(".pyc") or f == ".DS_Store":
                    continue
                path = os.path.join(root, f)
                z.write(path, f"ftc-deck-controller/{path}")
print("built build/ftc-deck-controller.zip")
EOF

git add package.json
git commit -m "Release $VERSION"
git tag "v$VERSION"
git push origin HEAD "v$VERSION"
gh release create "v$VERSION" build/ftc-deck-controller.zip --title "v$VERSION" --notes "${NOTES:-Version $VERSION}"
echo "Released v$VERSION"
