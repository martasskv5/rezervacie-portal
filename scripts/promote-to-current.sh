#!/bin/bash

# Promote latest version to current
# This script updates the 'current' symlink to point to the same target as 'latest'

set -e

REMOTE_USER="${1:-martinko}"
SSH_HOST="${2:-ubuntu-server-24}"
APP_NAME="${3:-portal}"

SYMLINKS_PATH="/www/rezervacie-$APP_NAME/symlinks"

echo "Connecting to $SSH_HOST as $REMOTE_USER..."
echo "Promoting latest to current for: $APP_NAME"

# Get the target of 'latest' symlink
LATEST_TARGET=$(ssh "$REMOTE_USER@$SSH_HOST" "readlink $SYMLINKS_PATH/latest")

if [ -z "$LATEST_TARGET" ]; then
    echo "ERROR: Could not read 'latest' symlink target"
    exit 1
fi

echo "Latest points to: $LATEST_TARGET"

# Update 'current' to point to the same target
ssh "$REMOTE_USER@$SSH_HOST" "cd $SYMLINKS_PATH && rm -f current && ln -s $LATEST_TARGET current"

# Verify
CURRENT_TARGET=$(ssh "$REMOTE_USER@$SSH_HOST" "readlink $SYMLINKS_PATH/current")
echo "✓ Current now points to: $CURRENT_TARGET"

if [ "$LATEST_TARGET" == "$CURRENT_TARGET" ]; then
    echo "✓ Promotion successful!"
else
    echo "ERROR: Current and latest do not match"
    exit 1
fi
