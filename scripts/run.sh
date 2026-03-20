#!/bin/bash
# run.sh - Start the vulnerable web app
set -euo pipefail

cd "$(dirname "$0")/../app"

if command -v lsof >/dev/null 2>&1; then
	PIDS=$(lsof -t -nP -iTCP:3000 -sTCP:LISTEN || true)
	if [ -n "${PIDS}" ]; then
		echo "Port 3000 is in use. Stopping existing process(es): ${PIDS}"
		kill ${PIDS} || true
		sleep 1
	fi
fi

echo "Starting server..."
node server.js
