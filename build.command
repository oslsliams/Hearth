#!/bin/bash
set -eu
cd "$(dirname "$0")"
A=Hearth.app/Contents
mkdir -p "$A"/{MacOS,Resources}
python3 pack.py
cp Hearth.html "$A/Resources/index.html"
cat > "$A/Info.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>Hearth</string>
<key>CFBundleIdentifier</key><string>org.unseeninteractive.hearth</string>
<key>CFBundleName</key><string>Hearth</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleVersion</key><string>2</string>
<key>NSHighResolutionCapable</key><true/>
</dict></plist>
PLIST
swiftc -module-cache-path /tmp/hearth-cache -O main.swift -o "$A/MacOS/Hearth"
codesign --force --sign - Hearth.app
