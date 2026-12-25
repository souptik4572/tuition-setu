#!/usr/bin/env bash
# Starts TuitionSetu on this laptop (SPEC §3 Stage A). --lan also serves phones on the same Wi-Fi.
set -euo pipefail
cd "$(dirname "$0")"

LAN=0
for arg in "$@"; do
  case "$arg" in
    --lan) LAN=1 ;;
    -h | --help) echo "Usage: ./start.sh [--lan]" && exit 0 ;;
    *) echo "Unknown option: $arg. Usage: ./start.sh [--lan]" && exit 2 ;;
  esac
done

env_value() {
  local line
  line=$(grep -E "^$1=" .env.local 2>/dev/null | tail -n 1) || true
  printf '%s' "${line#*=}" | sed -e 's/[[:space:]]#.*$//' -e 's/^[[:space:]]*//' -e 's/[[:space:]]*$//'
}

if [ ! -f .next/BUILD_ID ]; then
  echo "TuitionSetu isn't set up yet. Run ./setup.sh first."
  exit 1
fi
[ "$(env_value LISTEN_ON_LAN)" = "true" ] && LAN=1
PORT=${PORT:-3000}

# Packages: reinstalled when package-lock.json changed after the last install (a `git pull`). Checked
# this way round because npm writes both files in the same second and macOS bash compares whole seconds.
if [ ! -f node_modules/.package-lock.json ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  echo "Installing packages…"
  npm ci --no-audit --no-fund --loglevel=error
fi

# Rebuilt when the code or the packages changed after the last build: an old build points at packages
# a reinstall removed ("Failed to load external module better-sqlite3-…"). The database migrates itself.
if [ -n "$(find app components lib proxy.ts instrumentation.ts instrumentation-node.ts next.config.ts tsconfig.json package.json node_modules/.package-lock.json -newer .next/BUILD_ID -print -quit 2>/dev/null)" ]; then
  echo "Building the latest version. This can take a minute…"
  log=$(mktemp)
  if ! npm run --silent build >"$log" 2>&1; then
    cat "$log"
    echo "The build failed (above), so TuitionSetu wasn't started."
    exit 1
  fi
  rm -f "$log"
fi

# The AI engine: started here if it's installed but not running, so "open TuitionSetu" is all it takes (§4.3).
AI_PROVIDER=$(env_value AI_PROVIDER)
if [ "$AI_PROVIDER" != openai ] && [ "$AI_PROVIDER" != anthropic ]; then
  OLLAMA_URL=$(env_value OLLAMA_HOST)
  OLLAMA_URL=${OLLAMA_URL:-http://127.0.0.1:11434}
  ollama_up() { curl -sf "$OLLAMA_URL/api/version" >/dev/null 2>&1; }
  if ! ollama_up && command -v ollama >/dev/null 2>&1; then
    echo "Starting the AI engine…"
    (ollama serve >/dev/null 2>&1 &)
    for _ in $(seq 1 20); do ollama_up && break; sleep 0.5; done
  fi
  ollama_up || echo "The AI engine isn't running. Notes are still saved and are read once you open the Ollama app."
fi

if [ "$LAN" = 1 ]; then
  HOST=0.0.0.0
  echo "TuitionSetu: http://localhost:$PORT on this laptop"
  if ip=$(node scripts/lan-ip.mjs); then echo "On your phone (same Wi-Fi), open http://$ip:$PORT"; fi
else
  HOST=127.0.0.1
  echo "TuitionSetu: open http://localhost:$PORT"
fi
exec npx next start -H "$HOST" -p "$PORT"
