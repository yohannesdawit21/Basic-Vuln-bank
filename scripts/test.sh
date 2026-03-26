#!/bin/bash
# test.sh - Run the automated security regression tests
set -euo pipefail

cd "$(dirname "$0")/../app"
npm test
