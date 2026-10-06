#!/bin/zsh -l
# Double-click in Finder to play: starts the local server and opens the game.
# (Browsers refuse to run the game's ES modules from a file:// page.)
cd "${0:A:h}"
PORT=4180
URL="http://localhost:$PORT/play/"

if ! command -v node >/dev/null 2>&1; then
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  [ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh"
fi
for dir in /opt/homebrew/bin /usr/local/bin; do
  command -v node >/dev/null 2>&1 || PATH="$dir:$PATH"
done
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is needed to play. Install it from https://nodejs.org and try again."
  read -k1 "?Press any key to close."
  exit 1
fi

# Already running (from an earlier launch)? Just open the browser.
if curl -sf -o /dev/null "$URL"; then
  open "$URL"
  exit 0
fi

node tools/serve.mjs $PORT &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT INT TERM
for i in {1..50}; do
  curl -sf -o /dev/null "$URL" && break
  sleep 0.1
done
open "$URL"
echo
echo "Salvēte! The game is open in your browser at $URL"
echo "Close this window (or press Ctrl-C) to stop the server."
wait $SERVER
