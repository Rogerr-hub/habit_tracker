#!/bin/bash
# Prepend local Node.js bin to PATH and run npx vercel
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PATH="$SCRIPT_DIR/.node_bin/bin:$PATH"
npx vercel
