#!/bin/bash
# ORBITA+ - local preview (macOS / Linux)
# Double-click this file (macOS: right-click -> Open first).

cd "$(dirname "$0")/site" || exit 1

echo ""
echo "  =============================================="
echo "    ORBITA+  -  local preview"
echo "  =============================================="
echo ""

# --- find a free port starting from 8899 ---
PORT=8899
for try in 8899 8900 8901 8902 8903; do
  if ! (echo > /dev/tcp/127.0.0.1/$try) >/dev/null 2>&1; then PORT=$try; break; fi
done

PY=""
command -v python3 >/dev/null 2>&1 && PY="python3"
[ -z "$PY" ] && command -v python >/dev/null 2>&1 && PY="python"

if [ -n "$PY" ]; then
  echo "  Site address: http://127.0.0.1:$PORT/"
  echo "  On your LAN:  http://$(hostname -I 2>/dev/null | awk '{print $1}'):$PORT/"
  echo "  Close this window when you are done."
  echo ""
  ( sleep 2
    if command -v open >/dev/null 2>&1; then open "http://127.0.0.1:$PORT/index.html"
    elif command -v xdg-open >/dev/null 2>&1; then xdg-open "http://127.0.0.1:$PORT/index.html"
    fi ) &
  $PY -m http.server "$PORT"
else
  echo "  Python not found - opening the site directly in your browser."
  echo "  (Fonts and images are local, everything works)"
  echo ""
  if command -v open >/dev/null 2>&1; then open "index.html"
  elif command -v xdg-open >/dev/null 2>&1; then xdg-open "index.html"
  else echo "  Please open index.html in your browser manually."
  fi
  sleep 8
fi
