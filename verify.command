#!/bin/bash
set -eu
cd "$(dirname "$0")"
swiftc -module-cache-path /tmp/hearth-cache runner.swift -o runner
for f in tests.js living.test.js journey.js foundations.test.js industries.test.js neighbors.test.js islands.test.js endurance.test.js;do ./runner web/world.js "$f";done
fixtures=$(mktemp)
trap 'rm -f "$fixtures"' EXIT
python3 -c "print('window.tours=['+open('Orchard.json').read()+','+open('Highgarden.json').read()+'];void 0')" > "$fixtures"
for f in draw.js interface.test.js projection.test.js;do ./runner mock.js web/world.js web/art.js web/ui.js "$fixtures" "$f";done
