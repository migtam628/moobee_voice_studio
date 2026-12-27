#!/usr/bin/env bash
# Build without root. Install through apt so the runtime lives in a root-owned tree.
set -euo pipefail
cd "$(dirname "$0")"
version=$(node -p "require('./package.json').version")
arch=$(dpkg --print-architecture)
case "$arch" in amd64) cpu=x64;; arm64) cpu=arm64;; *) exit 2;; esac
src="dist/MooBee-$version-linux-$cpu"
test -x "$src/MooBee Voice Studio"
stage=$(mktemp -d)
trap 'rm -rf "$stage"' EXIT
mkdir -p "$stage"/{DEBIAN,opt,usr/share/applications,usr/bin}
cp -a "$src" "$stage/opt/moobee-voice-studio"
cd "$stage/opt/moobee-voice-studio"
mv 'MooBee Voice Studio' moobee-voice-studio
chmod -R go-w .
chmod 4755 chrome-sandbox
ln -s /opt/moobee-voice-studio/moobee-voice-studio "$stage/usr/bin/moobee-voice-studio"
ln -s /opt/moobee-voice-studio/linux-audio.sh "$stage/usr/bin/moobee-audio"
cd - >/dev/null
cat > "$stage/DEBIAN/control" <<META
Package: moobee-voice-studio
Version: $version
Architecture: $arch
Maintainer: MooBee Voice Studio <migtam628@users.noreply.github.com>
Depends: libgtk-3-0, libnss3, libasound2, libgbm1, libnotify4, libxss1, libxtst6, libatspi2.0-0, libx11-xcb1, libdrm2, pulseaudio-utils
Description: MooBee desktop voice effects and soundboard
META
cat > "$stage/usr/share/applications/moobee-voice-studio.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Application
Name=MooBee Voice Studio
Exec=/opt/moobee-voice-studio/moobee-voice-studio
Icon=audio-input-microphone
Categories=AudioVideo;Audio;
Terminal=false
DESKTOP
dpkg-deb --root-owner-group -Zxz -z2 --build "$stage" "dist/moobee-voice-studio_${version}_${arch}.deb"
