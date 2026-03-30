.PHONY: install deploy demo train test clean stop logs

# ─── IntelOps Master Orchestration ───────────────────────────
# Usage:
#   make install   → Install all dependencies
#   make deploy    → Launch the full platform via Docker
#   make demo      → Trigger the Golden Path scenario
#   make train     → Start PPO RL training
#   make test      → Run adapter integration tests
#   make stop      → Gracefully shut down all containers
#   make logs      → Tail all container output

install:
	@echo "══════════════════════════════════════════════════"
	@echo "  INTELOPS — Installing Dependencies"
	@echo "══════════════════════════════════════════════════"
	cd frontend && npm install
	pip install -r requirements.txt 2>/dev/null || echo "No root requirements.txt found, skipping."
	pip install stable-baselines3[extra] pytest httpx aiokafka torch fastapi uvicorn
	@echo "✓ All dependencies installed."

deploy:
	@echo "══════════════════════════════════════════════════"
	@echo "  INTELOPS — Deploying Full Platform"
	@echo "══════════════════════════════════════════════════"
	docker compose up --build -d
	@echo ""
	@echo "✓ Platform deployed. Access points:"
	@echo "  Dashboard:    http://localhost:3000"
	@echo "  Gateway API:  http://localhost:8000"
	@echo "  Grafana:      http://localhost:3001"
	@echo "  TensorBoard:  http://localhost:6006"
	@echo "  WorldMonitor: http://localhost:8003"
	@echo "  MiroFish:     http://localhost:8006"

demo:
	@echo "══════════════════════════════════════════════════"
	@echo "  INTELOPS — Injecting Golden Path Scenario"
	@echo "══════════════════════════════════════════════════"
	python scripts/trigger_scenario.py

train:
	@echo "══════════════════════════════════════════════════"
	@echo "  INTELOPS — Starting PPO RL Training"
	@echo "══════════════════════════════════════════════════"
	python scripts/train_agent.py --timesteps 50000 --name ppo_intelops_v1
	@echo "✓ Training complete. View results at http://localhost:6006"

test:
	@echo "══════════════════════════════════════════════════"
	@echo "  INTELOPS — Running Integration Tests"
	@echo "══════════════════════════════════════════════════"
	pytest tests/ -v --tb=short

stop:
	docker compose down
	@echo "✓ All services stopped."

logs:
	docker compose logs -f --tail=50

clean:
	docker compose down -v --remove-orphans
	rm -rf models/checkpoints/rl_agents/*
	rm -rf runs/tensorboard/*
	@echo "✓ Cleaned all volumes and training artifacts."
