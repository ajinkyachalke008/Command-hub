#!/bin/bash
# scripts/wait-for-healthy.sh
# Wait for Docker services to report healthy status
# Usage: ./scripts/wait-for-healthy.sh postgresql redis clickhouse neo4j elasticsearch kafka

set -euo pipefail

MAX_WAIT=120  # seconds
POLL_INTERVAL=3

for SERVICE in "$@"; do
    echo "⏳ Waiting for $SERVICE to be healthy..."
    elapsed=0
    while true; do
        STATUS=$(docker inspect --format='{{.State.Health.Status}}' "intelops-$SERVICE" 2>/dev/null || echo "not_found")
        if [ "$STATUS" = "healthy" ]; then
            echo "✅ $SERVICE is healthy"
            break
        elif [ $elapsed -ge $MAX_WAIT ]; then
            echo "❌ $SERVICE did not become healthy within ${MAX_WAIT}s (status: $STATUS)"
            exit 1
        fi
        sleep $POLL_INTERVAL
        elapsed=$((elapsed + POLL_INTERVAL))
    done
done

echo ""
echo "🎯 All services are healthy!"
