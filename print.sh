#!/bin/sh
# Prints two things from the finished pages in dist/: the CV as a PDF, and the picture for shared links.
# Run it after `npm run build`. It needs Python 3 and Chrome. Set CHROME if it does not find yours.
cd "$(dirname "$0")/dist" || exit 1
log=$(mktemp)
chrome=${CHROME:-$(command -v google-chrome chromium chromium-browser | head -1)}
# the one that Playwright downloads, on a computer that has no other
[ -n "$chrome" ] || chrome=$(ls -d ~/.cache/ms-playwright/chromium-*/chrome-linux*/chrome 2> /dev/null | tail -1)
[ -n "$chrome" ] || { echo "Chrome is not here. Install it, or set CHROME to where it is."; exit 1; }

server_answers() { python3 -c "import socket; socket.create_connection(('localhost', 8123), 1)" 2> /dev/null; }
if server_answers; then echo "Another program is using port 8123. Stop it first."; exit 1; fi
python3 -m http.server 8123 > "$log" 2>&1 & server=$!
trap 'kill $server; rm -f "$log"' EXIT
until server_answers; do kill -0 $server || { cat "$log"; exit 1; }; sleep 0.2; done

# print <file it makes> <Chrome's options and the page>
print() {
  file=$1; shift
  "$chrome" --headless=new --disable-gpu --hide-scrollbars --virtual-time-budget=5000 "$@" > "$log" 2>&1
  [ -s "$file" ] || { cat "$log"; echo "Chrome did not make $file"; exit 1; }
  echo "made dist/$file"
}
print cv/garrette-encomienda-cv.pdf --no-pdf-header-footer --print-to-pdf="$PWD/cv/garrette-encomienda-cv.pdf" http://localhost:8123/
print social.png --window-size=1200,630 --screenshot="$PWD/social.png" http://localhost:8123/social.html
