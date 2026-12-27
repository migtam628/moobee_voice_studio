#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ "$(uname -s)" == Linux ]]; then
  npm ci --include=dev --no-audit --no-fund
  exec npm start
fi
[[ "$(uname -s)" == Darwin ]] || exit 1
if [[ "$(uname -m)" != arm64 ]]; then exec /usr/bin/arch -arm64 /bin/bash ./run.sh; fi
if [[ ! -x "$HOME/Library/Application Support/MooBeeAI/v3/env-arm64/bin/python" || ! -f "$HOME/Library/Application Support/MooBeeAI/v3/ready-arm64" ]]; then /bin/bash setup-ai.sh; else echo "Reusing the existing AI installation"; fi
/bin/bash install.sh
