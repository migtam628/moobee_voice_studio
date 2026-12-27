#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
source ./links.sh
[[ $(uname -s) == Darwin && $(uname -m) == arm64 ]] || { echo "Use Apple Silicon Terminal without Rosetta."; exit 1; }
target="${MOOBEE_BUNDLE:-$HOME/Applications}"
mkdir -p "$target"
work=$(mktemp -d "$target/.moobee.XXXXXXXX")
trap 'rm -rf "$work"' EXIT
log="$HOME/Library/Logs/MooBee-Voice-$(date +%Y%m%d-%H%M%S).log"
mkdir -p "$HOME/Library/Logs"
echo "Log: $log"
exec > >(tee "$log") 2>&1
trap 'echo "Stopped at line $LINENO. Your previous app is unchanged."' ERR
app="$work/MooBee Voice Studio.app"
version=45.8.2
dist="${MOOBEE_RUNTIME:-$HOME/Downloads/MooBee-Voice-0.2.1/node_modules/electron/dist}"
if [[ -f "$dist/Electron.app/Contents/Frameworks/Electron Framework.framework/Versions/A/Electron Framework" && "$(cat "$dist/version" 2>/dev/null || true)" == "$version" ]]; then
 echo "Using local Electron $version"
 ditto "$dist/Electron.app" "$app"
else
 echo "Downloading official Electron $version ARM64"
 curl --fail --location --retry 2 --proto '=https' --proto-redir '=https' "https://github.com/electron/electron/releases/download/v$version/electron-v$version-darwin-arm64.zip" -o "$work/electron.zip"
 [[ "$(shasum -a 256 "$work/electron.zip" | awk '{print $1}')" == 4b70082b29acbb746d1a0d4f20290ca7f988f2c07a29a2082b2b3b88bac79b1e ]] || { echo 'Checksum mismatch'; exit 1; }
 dist="$work/runtime"
 ditto -x -k "$work/electron.zip" "$dist"
 mv "$dist/Electron.app" "$app"
fi
repair_links "$app"
c="$app/Contents"
r="$c/Resources"
for f in "$c/MacOS/Electron" "$c/Frameworks/Electron Framework.framework/Electron Framework"; do
 file -L "$f" | grep arm64
done
echo FRAMEWORK_PATHS_OK
rm -f "$r/default_app.asar"
ditto app "$r/app"
cp assets/Info.plist "$c/"
cp assets/electron.icns "$r/"
for f in LICENSE LICENSES.chromium.html; do
 if [[ -f "$dist/$f" ]]; then cp "$dist/$f" "$r/"; fi
done
for helper in "$c"/Frameworks/*.app; do
 cp "assets/$(basename "$helper").plist" "$helper/Contents/Info.plist"
 codesign --force --sign - "$helper"
done
codesign --force --deep --sign - "$app"
codesign --verify --deep --strict --verbose=2 "$app"
echo SIGNATURE_OK
dest="$target/MooBee Voice Studio 0.4.0.app"
if [[ -e "$dest" ]]; then dest="$target/MooBee Voice Studio 0.4.0-$(date +%s).app"; fi
[[ ! -e "$dest" ]]
mv "$app" "$dest"
echo "Installed: $dest"
if [[ -n "${MOOBEE_BUNDLE:-}" ]]; then exit 0; fi
[[ -f "$dest/Contents/Frameworks/Electron Framework.framework/Electron Framework" ]]
run="$log.launch"
MOOBEE_CHECK=1 "$dest/Contents/MacOS/Electron" </dev/null >"$run" 2>&1 &
pid=$!
for ((i=0;i<40;i++)); do
 sleep .5
 if ! kill -0 "$pid" 2>/dev/null; then break; fi
 if grep -q MOOBEE_WINDOW_LOADED "$run"; then
  echo 'WINDOW_LOADED'
  disown "$pid" 2>/dev/null || true
  exit 0
 fi
done
echo "Window not verified. Quit other MooBee copies and open the highlighted app. Launch log: $run"
tail -20 "$run"
open -R "$dest"
exit 1
