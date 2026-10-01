#!/usr/bin/env bash
# Restart Expo web (:8082) + Cloudflare quick tunnel for Praani-from-wellness preview.
# Never points at live praani.app. Safe to re-run.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT=8082
LOG=/tmp/praani-8082-tunnel.log
PIDFILE=/tmp/praani-8082-tunnel.pid

cd "$ROOT"

if ! curl -sf -o /dev/null "http://127.0.0.1:${PORT}/"; then
  echo "Expo not on :${PORT} — starting…"
  npx expo start --web --port "${PORT}" >/tmp/praani-expo-8082.log 2>&1 &
  for i in $(seq 1 60); do
    curl -sf -o /dev/null "http://127.0.0.1:${PORT}/" && break
    sleep 2
  done
fi

if [[ -f "$PIDFILE" ]] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
  kill "$(cat "$PIDFILE")" 2>/dev/null || true
  sleep 1
fi
# Also clear stray cloudflared aimed at 8082
pkill -f "cloudflared tunnel --url http://127.0.0.1:${PORT}" 2>/dev/null || true
sleep 1

: > "$LOG"
if [[ -x /tmp/cloudflared ]]; then
  CF=/tmp/cloudflared
elif command -v cloudflared >/dev/null; then
  CF=$(command -v cloudflared)
else
  echo "cloudflared not found" >&2
  exit 1
fi

"$CF" tunnel --url "http://127.0.0.1:${PORT}" --no-autoupdate >"$LOG" 2>&1 &
echo $! >"$PIDFILE"

for i in $(seq 1 30); do
  URL=$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' "$LOG" | head -1 || true)
  if [[ -n "${URL:-}" ]]; then
    echo "Local:  http://127.0.0.1:${PORT}"
    echo "Tunnel: $URL"
    echo "$URL" > /tmp/praani-8082-tunnel.url
    exit 0
  fi
  sleep 1
done
echo "Tunnel started but URL not yet in log — check $LOG" >&2
exit 0
