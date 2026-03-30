# gateway/main.py — IntelOps Unified API Gateway
"""
Routes requests to all 4 intelligence domain services.
Deep integration with WorldMonitor (events) and MiroFish (human).
"""

import os
import json
import asyncio
from contextlib import asynccontextmanager
import httpx
import redis.asyncio as aioredis
from aiokafka import AIOKafkaConsumer
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

# ── Service URLs (mapped to real container ports) ──
SERVICES = {
    "signal": os.getenv("SIGNAL_SERVICE_URL", "http://intelops-signal:8001"),
    "infrastructure": os.getenv("INFRA_SERVICE_URL", "http://intelops-infra:8002"),
    # WorldMonitor runs nginx + node on port 8080 inside container
    "events": os.getenv("EVENTS_SERVICE_URL", "http://intelops-events:8080"),
    # MiroFish Flask backend runs on port 5001
    "human": os.getenv("HUMAN_SERVICE_URL", "http://intelops-human:5001"),
}

REDIS_URL = os.getenv("REDIS_URL", "redis://redis:6379/0")
KAFKA_SERVERS = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "kafka:29092")


class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for conn in list(self.active_connections):
            try:
                await conn.send_json(message)
            except Exception:
                self.disconnect(conn)


ws_manager = ConnectionManager()
kafka_task = None


async def consume_kafka_alerts():
    """Background task: consume correlation alerts from Kafka and broadcast to WebSockets."""
    try:
        consumer = AIOKafkaConsumer(
            "correlation.cross_domain",
            bootstrap_servers=KAFKA_SERVERS,
            group_id="gateway-websockets",
            value_deserializer=lambda m: json.loads(m.decode("utf-8"))
        )
        await consumer.start()
        async for msg in consumer:
            await ws_manager.broadcast(msg.value)
    except Exception as e:
        print(f"Kafka consumer error (non-fatal): {e}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle."""
    app.state.http_client = httpx.AsyncClient(timeout=30.0)
    try:
        app.state.redis = aioredis.from_url(REDIS_URL, decode_responses=True)
    except Exception:
        app.state.redis = None

    global kafka_task
    kafka_task = asyncio.create_task(consume_kafka_alerts())
    yield
    if kafka_task:
        kafka_task.cancel()
    await app.state.http_client.aclose()
    if app.state.redis:
        await app.state.redis.close()


app = FastAPI(
    title="IntelOps API Gateway",
    version="2.0.0",
    description="Geopolitical Intelligence Operations — Unified API Gateway with WorldMonitor + MiroFish",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Health ──
@app.get("/health")
async def health():
    return {"status": "ok", "version": "2.0.0", "services": list(SERVICES.keys())}


# ── Unified Intel Summary (Redis-cached) ──
@app.get("/api/v1/intel/summary")
async def get_intel_summary(request: Request):
    redis = request.app.state.redis
    if redis:
        try:
            cached = await redis.get("intelops:intel:summary")
            if cached:
                return JSONResponse(content=json.loads(cached))
        except Exception:
            pass

    client = request.app.state.http_client
    results = {}
    for domain, url in SERVICES.items():
        try:
            resp = await client.get(f"{url}/api/health", timeout=5.0)
            results[domain] = {"status": "online", "code": resp.status_code}
        except Exception:
            results[domain] = {"status": "offline", "code": 0}

    summary = {"platform": "IntelOps", "version": "2.0.0", "domains": results}
    if redis:
        try:
            await redis.set("intelops:intel:summary", json.dumps(summary), ex=30)
        except Exception:
            pass
    return summary


# ── WebSocket: Unified Live Intelligence Stream ──
@app.websocket("/ws/intel/live")
async def intel_live_stream(websocket: WebSocket):
    await ws_manager.connect(websocket)
    try:
        while True:
            await asyncio.sleep(5)
            await websocket.send_json({"type": "heartbeat"})
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)


# ══════════════════════════════════════════════════════════
# EVENT INTELLIGENCE ROUTES (WorldMonitor)
# WorldMonitor API categories: news, military, cyber, climate, market, etc.
# ══════════════════════════════════════════════════════════

@app.get("/api/v1/events/health")
async def events_health(request: Request):
    """WorldMonitor health check."""
    client = request.app.state.http_client
    try:
        resp = await client.get(f"{SERVICES['events']}/api/health", timeout=10.0)
        return JSONResponse(content=resp.json(), status_code=resp.status_code)
    except Exception as e:
        return {"domain": "events", "status": "degraded", "error": str(e)}


@app.api_route("/api/v1/events/news/{path:path}", methods=["GET"])
async def proxy_events_news(path: str, request: Request):
    """Proxy to WorldMonitor news API."""
    return await _proxy(request, SERVICES["events"], f"api/news/{path}")


@app.api_route("/api/v1/events/military/{path:path}", methods=["GET"])
async def proxy_events_military(path: str, request: Request):
    """Proxy to WorldMonitor military intelligence API."""
    return await _proxy(request, SERVICES["events"], f"api/military/{path}")


@app.api_route("/api/v1/events/cyber/{path:path}", methods=["GET"])
async def proxy_events_cyber(path: str, request: Request):
    """Proxy to WorldMonitor cyber threat API."""
    return await _proxy(request, SERVICES["events"], f"api/cyber/{path}")


@app.api_route("/api/v1/events/climate/{path:path}", methods=["GET"])
async def proxy_events_climate(path: str, request: Request):
    """Proxy to WorldMonitor climate data API."""
    return await _proxy(request, SERVICES["events"], f"api/climate/{path}")


@app.api_route("/api/v1/events/market/{path:path}", methods=["GET"])
async def proxy_events_market(path: str, request: Request):
    """Proxy to WorldMonitor market/finance API."""
    return await _proxy(request, SERVICES["events"], f"api/market/{path}")


@app.api_route("/api/v1/events/infrastructure/{path:path}", methods=["GET"])
async def proxy_events_infra(path: str, request: Request):
    """Proxy to WorldMonitor infrastructure monitoring API."""
    return await _proxy(request, SERVICES["events"], f"api/infrastructure/{path}")


@app.api_route("/api/v1/events/intelligence/{path:path}", methods=["GET"])
async def proxy_events_intelligence(path: str, request: Request):
    """Proxy to WorldMonitor intelligence analysis API."""
    return await _proxy(request, SERVICES["events"], f"api/intelligence/{path}")


# ══════════════════════════════════════════════════════════
# HUMAN INTELLIGENCE ROUTES (MiroFish)
# MiroFish Flask Blueprints: simulation, report, graph
# ══════════════════════════════════════════════════════════

@app.get("/api/v1/human/health")
async def human_health(request: Request):
    """MiroFish health check."""
    client = request.app.state.http_client
    try:
        resp = await client.get(f"{SERVICES['human']}/api/health", timeout=10.0)
        return {"domain": "human", "status": "online", "backend": "MiroFish"}
    except Exception as e:
        return {"domain": "human", "status": "degraded", "error": str(e)}


@app.api_route("/api/v1/human/simulate/{path:path}", methods=["GET", "POST"])
async def proxy_human_simulate(path: str, request: Request):
    """Proxy to MiroFish simulation blueprint."""
    return await _proxy(request, SERVICES["human"], f"api/simulation/{path}")


@app.api_route("/api/v1/human/report/{path:path}", methods=["GET", "POST"])
async def proxy_human_report(path: str, request: Request):
    """Proxy to MiroFish report blueprint."""
    return await _proxy(request, SERVICES["human"], f"api/report/{path}")


@app.api_route("/api/v1/human/graph/{path:path}", methods=["GET", "POST"])
async def proxy_human_graph(path: str, request: Request):
    """Proxy to MiroFish graph/GraphRAG blueprint."""
    return await _proxy(request, SERVICES["human"], f"api/graph/{path}")


# ══════════════════════════════════════════════════════════
# SIGNAL + INFRASTRUCTURE ROUTES (existing)
# ══════════════════════════════════════════════════════════

@app.api_route("/api/v1/signal/{path:path}", methods=["GET", "POST", "PUT", "DELETE"])
async def proxy_signal(path: str, request: Request):
    return await _proxy(request, SERVICES["signal"], path)


@app.api_route("/api/v1/infra/{path:path}", methods=["GET", "POST", "PUT", "DELETE"])
async def proxy_infra(path: str, request: Request):
    return await _proxy(request, SERVICES["infrastructure"], path)


# ── State endpoints for OpenEnv ──
@app.get("/api/v1/signal/state")
async def signal_state(request: Request):
    return await _get_domain_state(request, "signal")


@app.get("/api/v1/infra/state")
async def infra_state(request: Request):
    return await _get_domain_state(request, "infrastructure")


@app.get("/api/v1/events/state")
async def events_state(request: Request):
    return await _get_domain_state(request, "events")


@app.get("/api/v1/human/state")
async def human_state(request: Request):
    return await _get_domain_state(request, "human")


async def _get_domain_state(request: Request, domain: str) -> dict:
    client = request.app.state.http_client
    try:
        resp = await client.get(f"{SERVICES[domain]}/api/health", timeout=5.0)
        return {"domain": domain, "status": "live", "data": resp.json()}
    except Exception as e:
        return {"domain": domain, "status": "degraded", "error": str(e)}


# ── Generic Proxy Helper ──
async def _proxy(request: Request, base_url: str, path: str):
    """Forward request to upstream service."""
    client = request.app.state.http_client
    url = f"{base_url}/{path}"
    try:
        body = await request.body()
        resp = await client.request(
            method=request.method,
            url=url,
            content=body,
            headers={k: v for k, v in request.headers.items() if k.lower() not in ("host",)},
            params=dict(request.query_params),
        )
        return JSONResponse(content=resp.json(), status_code=resp.status_code)
    except httpx.ConnectError:
        raise HTTPException(status_code=503, detail=f"Service unavailable: {base_url}")
    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
