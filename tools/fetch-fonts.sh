#!/usr/bin/env bash
# Fetch self-hosted font subsets (spec 14 §9).
#
# The product self-hosts rather than hot-linking: the VPS is the only origin, and a
# blocked font CDN must never degrade Arabic typography. UI faces load eagerly; the
# Naskh reading face is lazy-loaded on first Reader use.
set -euo pipefail

OUT="$(cd "$(dirname "$0")/.." && pwd)/app/public/fonts"
mkdir -p "$OUT"

# A modern-browser UA is required for Google Fonts to serve woff2 rather than ttf.
UA='Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36'

fetch_family() {
  local label="$1" query="$2"
  echo "→ $label"
  local css
  css=$(curl -sf -A "$UA" "https://fonts.googleapis.com/css2?family=${query}&display=swap")
  # Each @font-face block carries its unicode-range; keep the mapping so we can
  # regenerate fonts.css deterministically.
  echo "$css" > "$OUT/${label}.css.src"
  echo "$css" | grep -oE 'https://[^)]+\.woff2' | sort -u | while read -r url; do
    local name="${label}-$(echo "$url" | md5sum | cut -c1-8).woff2"
    if [ ! -f "$OUT/$name" ]; then
      curl -sf -A "$UA" "$url" -o "$OUT/$name"
    fi
    echo "$url $name" >> "$OUT/${label}.map"
  done
}

rm -f "$OUT"/*.map
fetch_family "plex-sans-arabic" "IBM+Plex+Sans+Arabic:wght@400;500;600"
fetch_family "plex-mono" "IBM+Plex+Mono:wght@400;500"
fetch_family "noto-naskh-arabic" "Noto+Naskh+Arabic:wght@400;700"

echo
echo "Downloaded $(ls -1 "$OUT"/*.woff2 2>/dev/null | wc -l) woff2 files ($(du -sh "$OUT" | cut -f1))"
echo "Now run: node tools/build-fonts-css.mjs"
