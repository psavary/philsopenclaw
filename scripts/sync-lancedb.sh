#!/bin/bash
# Sync LanceDB between local and cloud
# Usage: ./sync-lancedb.sh <direction> (local-to-cloud or cloud-to-local)

DIRECTION=$1
SERVER_IP=$2
SSH_KEY=$3

if [ -z "$DIRECTION" ] || [ -z "$SERVER_IP" ] || [ -z "$SSH_KEY" ]; then
    echo "Usage: $0 <local-to-cloud|cloud-to-local> <server_ip> <ssh_key_path>"
    exit 1
fi

LOCAL_DIR="$HOME/.openclaw/lancedb"
REMOTE_DIR="/opt/lancedb/data"

if [ "$DIRECTION" = "local-to-cloud" ]; then
    echo "Syncing local to cloud..."
    rsync -avz -e "ssh -i $SSH_KEY" "$LOCAL_DIR/" "root@$SERVER_IP:$REMOTE_DIR/"
elif [ "$DIRECTION" = "cloud-to-local" ]; then
    echo "Syncing cloud to local..."
    rsync -avz -e "ssh -i $SSH_KEY" "root@$SERVER_IP:$REMOTE_DIR/" "$LOCAL_DIR/"
else
    echo "Invalid direction. Use local-to-cloud or cloud-to-local."
    exit 1
fi

echo "Sync complete."