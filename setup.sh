#!/bin/bash
# =====================================================
# INTELOPS MONOREPO SETUP SCRIPT
# Run: bash setup.sh
# =====================================================

set -euo pipefail

echo "╔══════════════════════════════════════════════════════╗"
echo "║  IntelOps — Geopolitical Intelligence Ops Platform   ║"
echo "║  Monorepo Setup                                      ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

# 1. Initialize git repo
echo "[1/6] Initializing git repository..."
git init

# 2. Clone intelligence submodules
echo "[2/6] Adding Signal Intelligence (ground-station)..."
git submodule add https://github.com/sgoudelis/ground-station services/signal

echo "[3/6] Adding Infrastructure Intelligence (sightline)..."
git submodule add https://github.com/ni5arga/sightline services/infrastructure

echo "[4/6] Adding Event Intelligence (worldmonitor)..."
git submodule add https://github.com/koala73/worldmonitor services/events

echo "[5/6] Adding Human Intelligence (MiroFish)..."
git submodule add https://github.com/666ghj/MiroFish services/human

# 3. Initialize all submodules recursively
echo "[6/6] Initializing all submodule dependencies..."
git submodule update --init --recursive

# 4. Verify
echo ""
echo "═══ Submodule Status ═══"
git submodule status
echo ""
echo "✅ IntelOps monorepo initialized successfully!"
echo ""
echo "Next steps:"
echo "  1. cp .env.template .env"
echo "  2. Fill in API keys in .env"
echo "  3. docker compose up -d"
echo "  4. Open http://localhost:3000 (Dashboard)"
echo "  5. Open http://localhost:8000/docs (Gateway API)"
