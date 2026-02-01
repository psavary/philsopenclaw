#!/bin/bash
# Cloud LanceDB Deployment on Hetzner
# Assumes Hetzner server is set up with Docker

set -e

SERVER_IP=$1
SSH_KEY=$2

if [ -z "$SERVER_IP" ] || [ -z "$SSH_KEY" ]; then
    echo "Usage: $0 <server_ip> <ssh_key_path>"
    exit 1
fi

echo "Deploying LanceDB to Hetzner server $SERVER_IP..."

# Copy setup script to server
scp -i "$SSH_KEY" scripts/setup-lancedb-cloud.sh "root@$SERVER_IP:~/"

# Run on server
ssh -i "$SSH_KEY" "root@$SERVER_IP" "bash setup-lancedb-cloud.sh"

echo "Cloud deployment complete. Access via SSH tunnel or API."