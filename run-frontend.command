#!/bin/bash
# Double-click in Finder to start the Vite dev server.
cd "$(dirname "$0")/frontend" || exit 1

[ -d node_modules ] || npm install

echo "Starting frontend (npm run dev) in $(pwd)"
npm run dev
