#!/bin/bash
# setup.sh - Install dependencies and initialize DB
set -e

# Install Node.js dependencies
cd "$(dirname "$0")/../app"
echo "Installing Node.js dependencies..."
npm install express sqlite3

# Initialize SQLite database
node init-db.js

echo "Setup complete."
