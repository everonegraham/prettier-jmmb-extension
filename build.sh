#!/bin/sh
# Builds the folder Chrome loads: dist/ holds only what the extension ships
# (the manifest, the icons, the stylesheets, the background worker and the
# settings popup). Page snapshots and editor config stay out.
set -eu

cd "$(dirname "$0")"

rm -rf dist
mkdir -p dist/styles dist/settings dist/icons
cp manifest.json background.js dist/
cp styles/*.css dist/styles/
cp icons/icon-16.png icons/icon-32.png icons/icon-48.png icons/icon-128.png dist/icons/
cp settings/settings.html settings/settings.css settings/settings.js dist/settings/

echo "Built dist/ (version $(sed -n 's/.*"version": *"\([^"]*\)".*/\1/p' manifest.json))"
