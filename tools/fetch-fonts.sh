#!/bin/sh
# Re-download self-hosted brand fonts from Google Fonts and regenerate fonts.css.
# Run from the repository root:  sh tools/fetch-fonts.sh
#
# Families / weights (must match <link> usage in style.css variables):
#   Inter           400 500 600 700   subsets: latin + cyrillic
#   League Spartan  600 700 800       subset:  latin only
#   Montserrat      600 700 800       subsets: latin + cyrillic
#
# Requires: curl, python3 (stdlib only). No npm / build tools.
set -e
cd "$(dirname "$0")/.."

UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"
CSS_URL="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=League+Spartan:wght@600;700;800&family=Montserrat:wght@600;700;800&display=swap"

mkdir -p fonts

curl -s -A "$UA" "$CSS_URL" | python3 -c '
import re, sys, os, subprocess

UA = sys.argv[1]
css = sys.stdin.read()
blocks = re.findall(r"/\* ([\w-]+) \*/\s*(@font-face \{[^}]+\})", css)
out = []
for subset, block in blocks:
    if subset not in ("latin", "cyrillic"):
        continue
    fam = re.search(r"font-family: .([^\x27]+).;", block).group(1)
    w = re.search(r"font-weight: (\d+);", block).group(1)
    url = re.search(r"url\((https://[^)]+\.woff2)\)", block).group(1)
    if fam == "League Spartan" and subset != "latin":
        continue
    fname = "%s-%s-%s.woff2" % (fam.replace(" ", ""), w, subset)
    data = subprocess.check_output(["curl", "-s", "-A", UA, url])
    if len(data) < 100:
        sys.exit("failed to download " + url)
    open(os.path.join("fonts", fname), "wb").write(data)
    out.append("/* %s */\n%s" % (subset, block.replace(url, "fonts/" + fname)))
    sys.stderr.write("fetched %s\n" % fname)

header = ("/* Self-hosted brand fonts (privacy: no requests to Google).\n"
          "   Generated from Google Fonts css2 API, subsets latin + cyrillic,\n"
          "   font-display: swap. See tools/fetch-fonts.sh to regenerate. */\n\n")
open("fonts.css", "w").write(header + "\n".join(out) + "\n")
' "$UA"

echo "Done: fonts/ + fonts.css regenerated."
