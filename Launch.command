#!/bin/bash
cd "$(dirname "$0")" || exit 1
PORT=8781
if ! command -v python3 >/dev/null 2>&1; then
  echo 'Python 3 is required for the local server. Install from python.org or use Homebrew.'
  read -r -p 'Press Return to close.'
  exit 1
fi
python3 server.py "$PORT" &
PID=$!
trap 'kill "$PID" 2>/dev/null' EXIT INT TERM
sleep 1
if ! kill -0 "$PID" 2>/dev/null; then echo 'Port 8781 is in use. Close the other server or launch manually on a different port.'; read -r; exit 1; fi
URL="http://localhost:$PORT/?v=0.99.2"
if ! open -a 'Google Chrome' "$URL" 2>/dev/null; then
  if ! open -a 'Microsoft Edge' "$URL" 2>/dev/null; then echo "Open $URL in Chrome or Edge (Safari does not support Web MIDI)."; fi
fi
echo "Techno Trainwreck 0.99.2 is running at $URL. Leave this Terminal window open. Control-C stops the server."
wait "$PID"
