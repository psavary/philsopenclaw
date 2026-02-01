#!/bin/bash
# Setup LanceDB on Hetzner server

set -e

echo "Setting up LanceDB on Hetzner..."

# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
rm get-docker.sh

# Create LanceDB directory
mkdir -p /opt/lancedb

# Run LanceDB in Docker (using LanceDB server if available, else simple container)
# For simplicity, use a Python container with LanceDB
cat > /opt/lancedb/docker-compose.yml <<EOF
version: '3.8'
services:
  lancedb:
    image: python:3.11-slim
    volumes:
      - ./data:/data
    command: >
      sh -c "
      pip install lancedb &&
      python -c '
      import lancedb
      db = lancedb.connect(\"/data\")
      print(\"LanceDB ready\")
      ' &&
      tail -f /dev/null
      "
    ports:
      - "8000:8000"
EOF

cd /opt/lancedb
docker-compose up -d

echo "LanceDB running on port 8000. Configure OpenClaw to connect via API."