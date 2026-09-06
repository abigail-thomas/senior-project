#!/bin/bash
# short cut to run the frontend (AI did this)
cd "$(dirname "$0")/frontend" || exit 1

[ -d node_modules ] || npm install

echo "Starting frontend (npm run dev) in $(pwd)"
npm run dev
