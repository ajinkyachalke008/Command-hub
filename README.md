<p align="center">
  <br />
  <strong style="font-size: 48px;">🌐 INTELOPS</strong>
  <br />
  <em>Geopolitical Intelligence Operations Environment</em>
  <br />
  <br />
  <a href="#quick-start"><img src="https://img.shields.io/badge/Quick_Start-Deploy_Now-22c55e?style=for-the-badge" /></a>
  <a href="#architecture"><img src="https://img.shields.io/badge/Architecture-Microservices-0ea5e9?style=for-the-badge" /></a>
  <a href="#pytorch-openenv"><img src="https://img.shields.io/badge/PyTorch-OpenEnv_RL-ef4444?style=for-the-badge" /></a>
  <a href="./ETHICS_AND_COMPLIANCE.md"><img src="https://img.shields.io/badge/Responsible_AI-Compliant-8b5cf6?style=for-the-badge" /></a>
</p>

---

> **Build Philosophy**: Four elite open-source intelligence repositories, cloned as-is and orchestrated into a unified, production-grade platform. No mock data. No toy demos. Real satellite feeds, real OSM infrastructure data, real global news streams, real multi-agent social simulation. Every byte of data is live. Every model runs on PyTorch.

---

## 📋 Table of Contents

- [The Problem](#the-problem)
- [The Solution](#the-solution)
- [Architecture](#architecture)
- [Intelligence Domains](#intelligence-domains)
- [PyTorch OpenEnv Integration](#pytorch-openenv)
- [Quick Start](#quick-start)
- [Vercel Deployment](#vercel-deployment)
- [Demo Scenario](#demo-scenario)
- [Tech Stack](#tech-stack)
- [Ethics & Compliance](#ethics--compliance)

---

## The Problem

Modern geopolitical threats are **multi-domain**. A cyber-intrusion into a power grid precedes a military maneuver, which triggers orchestrated public sentiment manipulation. Intelligence agencies watch these domains on fragmented, disconnected systems. By the time a human analyst correlates the signals, the damage is done.

## The Solution

**IntelOps** fuses four independent intelligence domains into a single, real-time operational command center powered by a PyTorch Reinforcement Learning engine:

```
┌─────────────────────────────────────────────────────────┐
│                    INTELOPS PLATFORM                    │
│                                                         │
│  ┌──────────┐  ┌──────────────┐  ┌────────────────────┐│
│  │  SIGNAL   │  │INFRASTRUCTURE│  │      EVENTS        ││
│  │ Satellite │  │ Subsea Cable │  │ Global News Radar  ││
│  │ Telemetry │  │  & Power Grid│  │ (WorldMonitor)     ││
│  └─────┬─────┘  └──────┬───────┘  └────────┬───────────┘│
│        │               │                   │            │
│        └───────────────┼───────────────────┘            │
│                        ▼                                │
│           ┌────────────────────────┐                    │
│           │   KAFKA EVENT BUS      │                    │
│           │   (Cross-Domain Fusion)│                    │
│           └───────────┬────────────┘                    │
│                       ▼                                 │
│          ┌─────────────────────────┐                    │
│          │  PyTorch Correlation    │                    │
│          │  Engine + PPO RL Agent  │                    │
│          └─────────────────────────┘                    │
│                                                         │
│  ┌────────────────────────────────────────────────────┐ │
│  │              HUMAN INTELLIGENCE                    │ │
│  │     MiroFish Swarm Engine (1000 AI Agents)         │ │
│  │     NVIDIA NIM + GraphRAG Opinion Prediction       │ │
│  └────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

---

<a id="architecture"></a>
## 🏗️ Architecture

IntelOps is a **microservices monorepo**. Each intelligence domain is a Git submodule running as an independent Docker service. Original codebases are **never modified** — only thin adapter layers bridge their native APIs into the unified Kafka event bus.

```
intelops/
├── .github/workflows/         ← CI/CD (GitHub Actions)
├── frontend/                  ← Next.js 16 + React Three Fiber (3D Globe)
│   └── vercel.json            ← One-click Vercel deployment config
├── gateway/                   ← FastAPI Unified API Gateway (Port 8000)
├── services/
│   ├── signal/                ← Git submodule: ground-station (SatNOGS)
│   │   └── adapter/           ← PyTorch Signal Classifier
│   ├── infrastructure/        ← Git submodule: sightline (OSM/Cables)
│   │   └── adapter/           ← PyTorch Risk Scorer
│   ├── events/                ← Git submodule: worldmonitor (News/Geo)
│   │   └── adapter/           ← Kafka Correlation Bridge
│   └── human/                 ← Git submodule: MiroFish (Swarm AI)
│       └── adapter/           ← FastAPI Proxy + Sentiment Predictor
├── openenv/                   ← PyTorch Gymnasium Environment (320-dim)
├── scripts/
│   ├── train_agent.py         ← PPO RL Training Loop
│   └── trigger_scenario.py    ← Golden Path Demo Orchestrator
├── monitoring/                ← Grafana + Prometheus + TensorBoard
├── tests/                     ← Pytest E2E Adapter Validation
├── docker-compose.yml         ← 15+ service orchestration
├── Makefile                   ← One-click commands
├── start.bat                  ← Windows quick-start
└── ETHICS_AND_COMPLIANCE.md   ← Responsible AI Statement
```

---

## 🌍 Intelligence Domains

### 🛰️ Signal Intelligence (SIGINT)
**Source**: [`ground-station`](https://github.com/sgoudelis/ground-station) (SatNOGS Network)
- Ingests real-time satellite Two-Line Element (TLE) data from 1200+ ground stations.
- PyTorch signal classifier detects anomalous orbital patterns and potential jamming events.
- Renders live satellite positions on the 3D tactical globe.

### 🔌 Infrastructure Intelligence (INFINT)
**Source**: [`sightline`](https://github.com/ni5arga/sightline) (OpenStreetMap)
- Maps every subsea fiber-optic cable, power grid, and critical infrastructure node globally.
- PyTorch risk scorer calculates real-time vulnerability assessments based on geographic proximity to threat zones.
- PostGIS-powered geospatial queries for infrastructure dependency analysis.

### 📡 Event Intelligence (EVENTINT)
**Source**: [`worldmonitor`](https://github.com/koala73/worldmonitor) (Live News Aggregation)
- Aggregates 435+ live RSS/Atom news feeds across 36 intelligence categories.
- NLP-powered classification tags articles by threat type (cyber, military, escalation, disaster).
- Real-time Country Risk Index generation pumped into the correlation engine.

### 🧠 Human Intelligence (HUMINT)
**Source**: [`MiroFish`](https://github.com/666ghj/MiroFish) (Multi-Agent Swarm AI)
- Deploys 1000+ synthetic AI agents powered by NVIDIA NIM (Llama 3.1-8B-Instruct).
- GraphRAG-enhanced memory via Zep Cloud for persistent agent knowledge graphs.
- PyTorch Opinion Drift Predictor forecasts mass sentiment cascades with confidence intervals.

---

<a id="pytorch-openenv"></a>
## 🧬 PyTorch OpenEnv Integration

IntelOps implements a fully compliant **Gymnasium environment** (`openenv/intelops_env.py`) that flattens all four intelligence domains into a single 320-dimensional observation vector:

```python
# Observation Space (320 dimensions)
observation = np.concatenate([
    signal_state,         # 80 dims: satellite health, signal strength, orbit deltas
    infra_state,          # 80 dims: cable status, power grid load, vulnerability scores
    event_state,          # 80 dims: news volume, threat classifications, regional risk
    human_state,          # 80 dims: sentiment distribution, volatility, agent consensus
])

# Action Space (Discrete, 10 actions)
# 0: No action  1: Increase monitoring  2: Deploy cyber defense
# 3: Issue diplomatic alert  4: Activate SIGINT sweep  ...

# Reward Function
reward = (
    0.3 * signal_stability +      # Satellite coverage maintained
    0.3 * infra_health +           # No infrastructure degradation
    0.2 * event_stability +        # Threat level decrease
    0.2 * sentiment_recovery       # Public panic subsiding
)
```

**Training**: `python scripts/train_agent.py --timesteps 50000`

The PPO agent learns to recommend counter-measures that maximize global stability across all four domains simultaneously.

---

<a id="quick-start"></a>
## 🚀 Quick Start

### Prerequisites
- Docker Desktop (running)
- Node.js 20+
- Python 3.11+

### Option 1: One-Click (Windows)
```batch
start.bat
```

### Option 2: Makefile (Linux/Mac)
```bash
make install    # Install all dependencies
make deploy     # Launch 15+ Docker services
make demo       # Trigger the Golden Path scenario
make train      # Start PPO RL training
```

### Option 3: Manual
```bash
# Clone with submodules
git clone --recurse-submodules https://github.com/YOUR_USERNAME/intelops.git
cd intelops

# Launch platform
docker compose up --build -d

# Access points
# Dashboard:    http://localhost:3000
# Gateway API:  http://localhost:8000
# Grafana:      http://localhost:3001
# TensorBoard:  http://localhost:6006
```

---

<a id="vercel-deployment"></a>
## ▲ Vercel Deployment

The Next.js frontend is configured for instant Vercel deployment:

1. Push the repository to GitHub.
2. Import the project in [Vercel Dashboard](https://vercel.com/new).
3. Set the **Root Directory** to `frontend`.
4. Add environment variables:
   - `NEXT_PUBLIC_GATEWAY_URL` → Your backend API URL
   - `NEXT_PUBLIC_WS_URL` → Your WebSocket endpoint
5. Deploy. The `vercel.json` configuration handles the rest automatically.

---

<a id="demo-scenario"></a>
## 🎯 Demo Scenario: "Coordinated Cyber-Kinetic Attack"

For the hackathon pitch, IntelOps includes a deterministic, time-sequenced demo:

| Time | Domain | Event |
|------|--------|-------|
| T+0s | 🛰️ Signal | Satellite PRN-24 telemetry drops — potential jamming |
| T+2s | 🔌 Infra | Asia-PC-1 submarine cable goes offline |
| T+5s | 📡 Events | 300% spike in "Cyber Attack" news articles |
| T+7s | 🧠 Human | MiroFish predicts 94% mass panic volatility |
| T+10s | 🔴 **FUSION** | PyTorch correlator confirms 99.4% threat confidence |

**Trigger**: Click the red `[DEMO] INJECT COGNITIVE-KINETIC ATTACK` button on the dashboard, or run:
```bash
python scripts/trigger_scenario.py
```

The entire dashboard transforms from tactical green (safe) to critical red in real-time.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16, React Three Fiber, Framer Motion, Tailwind CSS |
| API Gateway | FastAPI, httpx, WebSocket |
| Event Bus | Apache Kafka (KRaft mode) |
| Databases | PostgreSQL + PostGIS, Redis, ClickHouse, Neo4j, Elasticsearch |
| AI/ML | PyTorch, Stable-Baselines3 (PPO), NVIDIA NIM, Zep Cloud |
| Monitoring | Prometheus, Grafana, TensorBoard |
| CI/CD | GitHub Actions, Docker Compose, Vercel |
| Language | TypeScript, Python 3.11 |

---

## 🔒 Ethics & Compliance

IntelOps is built with Responsible AI principles at its core. See [`ETHICS_AND_COMPLIANCE.md`](./ETHICS_AND_COMPLIANCE.md) for our full statement covering:
- ✅ Zero PII collection guarantee
- ✅ OSINT legal compliance (NATO OSINT Handbook standards)
- ✅ Meta PyTorch Responsible AI alignment
- ✅ Human-in-the-loop design (advisory only, no autonomous actions)
- ✅ All source repositories properly licensed (MIT, Apache-2.0, AGPL-3.0)

---

## 📄 License

This project is submitted for the **Meta PyTorch OpenEnv National Hackathon** (Deadline: April 8, 2026).

---

<p align="center">
  <strong>Built with 🔥 PyTorch · ⚡ Kafka · 🌐 Next.js · 🐳 Docker</strong>
  <br />
  <em>Four repositories. One unified intelligence command center.</em>
</p>
