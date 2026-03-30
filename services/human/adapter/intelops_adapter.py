"""
Human Intelligence Adapter — bridges MiroFish APIs into IntelOps.
"""
import httpx
from fastapi import FastAPI, HTTPException

MIROFISH_BACKEND = "http://localhost:5001"
app = FastAPI(title="IntelOps Human Intelligence Adapter")

@app.get("/api/simulation/status")
async def simulation_status():
    async with httpx.AsyncClient(timeout=10) as c:
        try:
            r = await c.get(f"{MIROFISH_BACKEND}/api/simulation/status")
            return r.json()
        except Exception as e:
            return {"status": "offline", "error": str(e)}

@app.post("/api/simulation/start")
async def start_simulation(payload: dict):
    async with httpx.AsyncClient(timeout=30) as c:
        try:
            r = await c.post(f"{MIROFISH_BACKEND}/api/simulation/start", json=payload)
            return r.json()
        except Exception as e:
            raise HTTPException(500, detail=str(e))

@app.get("/api/graph/knowledge")
async def knowledge_graph():
    async with httpx.AsyncClient(timeout=10) as c:
        try:
            r = await c.get(f"{MIROFISH_BACKEND}/api/graph/overview")
            return r.json()
        except Exception:
            return {"nodes": 0, "edges": 0}

@app.get("/api/report/latest")
async def latest_report():
    async with httpx.AsyncClient(timeout=10) as c:
        try:
            r = await c.get(f"{MIROFISH_BACKEND}/api/report/latest")
            return r.json()
        except Exception:
            return {"reports": []}

def transform_to_kafka_schema(checkpoint: dict) -> dict:
    return {
        "domain": "human",
        "source": "mirofish",
        "event_type": "simulation_checkpoint",
        "avg_sentiment": checkpoint.get("avg_sentiment", 0),
        "opinion_clusters": checkpoint.get("opinion_clusters", 0),
        "volatility_index": checkpoint.get("volatility_index", 0),
        "step": checkpoint.get("step", 0),
        "total_steps": checkpoint.get("total_steps", 0),
    }
