#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
PY_BIN=$(command -v python3 || command -v python || true)
if [ -z "$PY_BIN" ]; then
  echo "Error: Python 3 is required on Linux."
  exit 1
fi
echo "Starting SAFE CLOUD on Linux ($(uname -s)) -> http://127.0.0.1:8080"
echo "Default Manager Login: admin@safecloud.local / SafeCloud#2026"
"$PY_BIN" server.py
