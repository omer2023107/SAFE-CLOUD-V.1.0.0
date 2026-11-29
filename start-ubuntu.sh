#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null 2>&1; then
  echo "Error: python3 is required on Ubuntu (sudo apt update && sudo apt install -y python3)"
  exit 1
fi
echo "Starting SAFE CLOUD on Ubuntu -> http://127.0.0.1:8080"
echo "Default Manager Login: admin@safecloud.local / SafeCloud#2026"
python3 server.py
