#!/bin/sh
# Cloudflare Pages: sh pages.sh, output directory dist. Start in a clean checkout.
set -eu
mkdir dist
cp -R _headers index.html manifest.webmanifest css icons js data vendor dist/
printf '%s\n' 'Not found' > dist/404.html
# Use the non-redirected root response for offline navigation.
sed "s/cache.match('index.html')/cache.match('.\/')/g" sw.js > dist/sw.js
