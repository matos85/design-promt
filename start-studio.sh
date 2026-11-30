#!/usr/bin/env bash
# Design Method Studio — one-click start for Linux / macOS
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
STUDIO="$ROOT/studio"
PORT="${PORT:-5173}"

echo "=== Design Method Studio ==="
echo "Папка: $STUDIO"
echo

need_node() {
  echo "Не найден Node.js."
  echo "Установите LTS с https://nodejs.org/ (кнопка LTS) и снова запустите этот скрипт."
  echo "Linux (пример): curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt-get install -y nodejs"
  exit 1
}

command -v node >/dev/null 2>&1 || need_node
command -v npm >/dev/null 2>&1 || need_node

NODE_MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [ "$NODE_MAJOR" -lt 18 ]; then
  echo "Нужен Node.js 18+. Сейчас: $(node -v)"
  exit 1
fi

cd "$STUDIO"
if [ ! -d node_modules ]; then
  echo "Первый запуск: устанавливаю зависимости (1–3 минуты)…"
  npm install
else
  echo "Зависимости уже установлены."
fi

echo
echo "Запускаю студию: http://127.0.0.1:${PORT}/"
echo "Остановить: Ctrl+C в этом окне."
echo

# Open browser shortly after vite starts (best-effort)
(
  sleep 2
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "http://127.0.0.1:${PORT}/" >/dev/null 2>&1 || true
  elif command -v open >/dev/null 2>&1; then
    open "http://127.0.0.1:${PORT}/" >/dev/null 2>&1 || true
  fi
) &

npm run dev -- --host 127.0.0.1 --port "$PORT"
