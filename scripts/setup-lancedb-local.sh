#!/bin/bash
# Local LanceDB Deployment Script
# Run on Mac for private knowledge base

set -e

echo "Setting up local LanceDB for OpenClaw knowledge base..."

# Install LanceDB if not present
if ! command -v lancedb &> /dev/null; then
    echo "Installing LanceDB..."
    pip install lancedb
fi

# Create directory
KB_DIR="$HOME/.openclaw/lancedb"
mkdir -p "$KB_DIR"

# Initialize database
python3 -c "
import lancedb
db = lancedb.connect('$KB_DIR')
print('LanceDB initialized at $KB_DIR')
"

echo "Local setup complete. Configure in openclaw.json:"
echo '"extensions": { "memory-lancedb": { "enabled": true, "path": "'$KB_DIR'" } }'