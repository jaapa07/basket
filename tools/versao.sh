#!/bin/sh
# Marks the css and js links with a new number, so phones never mix old and new files. Run before each commit that changes the game.
cd "$(dirname "$0")/.." && V=$(cat css/style.css js/*.js | cksum | cut -d' ' -f1) && sed -i -E "s#(css/[a-z]+\.css|js/[a-z]+\.js)(\?v=[0-9]+)?\"#\1?v=$V\"#" index.html && echo "$V"
