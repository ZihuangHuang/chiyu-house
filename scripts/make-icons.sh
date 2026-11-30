#!/bin/sh
# Renders public/icons/*.png from scripts/icon.svg with headless Chrome (macOS path).
# Usage: sh scripts/make-icons.sh
set -e
CH="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
render () { # size output padding
  cat > "$TMP/p.html" <<EOF
<!doctype html><html><head><style>html,body{margin:0;width:$1px;height:$1px;overflow:hidden}
.w{width:$1px;height:$1px;display:grid;place-items:center;background:radial-gradient(circle at 50% 38%,#332c25,#17140f 75%)}
img{width:calc($1px*(1 - 2*$3));height:calc($1px*(1 - 2*$3));display:block}</style></head>
<body><div class="w"><img src="file://$(pwd)/scripts/icon.svg"></div></body></html>
EOF
  "$CH" --headless=new --user-data-dir="$TMP/prof" --hide-scrollbars --force-device-scale-factor=1 \
    --window-size=$1,$1 --screenshot="$2" "file://$TMP/p.html" >/dev/null 2>&1
}
mkdir -p public/icons
render 180 public/icons/apple-touch-icon.png 0
render 192 public/icons/icon-192.png 0
render 512 public/icons/icon-512.png 0
render 512 public/icons/maskable-512.png 0.1
cp scripts/icon.svg public/icons/icon.svg
rm -rf "$TMP"
echo "icons written to public/icons"
