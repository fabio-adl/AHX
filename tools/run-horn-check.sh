#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
python3 -m pip install --disable-pip-version-check --no-cache-dir --no-deps \
  --only-binary=:all: --require-hashes --target private/horn-libs -r tools/linux-requirements.txt
node tests/check.cjs
python3 -B tests/test_horn_sync.py
python3 -B tests/test_horn_cloud.py
python3 -B tests/test_horn_panel.py
python3 -B tools/horn_cloud.py
