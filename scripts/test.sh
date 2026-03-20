#!/bin/bash
# test.sh - Check if app is running (no attacks)
URL="http://localhost:3000"
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$URL")
if [ "$STATUS" = "200" ]; then
  echo "App is running at $URL"
else
  echo "App is NOT running."
  exit 1
fi
