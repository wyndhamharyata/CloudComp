#!/usr/bin/env bash
set -e

# Copy env template if not present
if [ ! -f client/.env ]; then
  cp client/.env.example client/.env
  echo "Created client/.env from template — fill in your Firebase credentials."
else
  echo "client/.env already exists, skipping."
fi

# Install dependencies
npm install
cd client && npm install && cd ..

# Install pre-commit hook
cp scripts/pre-commit .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
echo "Pre-commit hook installed."
