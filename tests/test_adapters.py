"""
tests/test_adapters.py

Continuous Integration testing suite for verifying the proxy API adapters.
Validates WorldMonitor / MiroFish hooks run asynchronously without errors.
Run with: `pytest tests/test_adapters.py`
"""

import os
import sys
import json
import pytest
from httpx import AsyncClient

# Inject Path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from gateway.main import app
from services.human.adapter.sentiment_model import predict_opinion_drift
from services.events.adapter.intelops_adapter import transformToKafkaSchema

@pytest.fixture
def anyio_backend():
    return 'asyncio'

@pytest.mark.anyio
async def test_gateway_health():
    """Verify Unified Gateway Boots & Registers Services."""
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.get("/health")
        
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ok"
        assert "events" in data["services"]
        assert "human" in data["services"]
        assert "signal" in data["services"]

def test_events_schema_transformation():
    """Verify WorldMonitor API JSON -> Kafka unified Event Pipeline parsing."""
    mock_worldmonitor_article = {
        "id": "12345",
        "title": "Massive Cyber Attack hits APAC Grid",
        "description": "Hackers target infrastructure leading to rolling blackouts.",
        "category": "Technology",
        "sentiment": -0.85,
        "source": "Al Jazeera"
    }
    
    transformed = transformToKafkaSchema(mock_worldmonitor_article)
    
    assert transformed["article_id"] == "12345"
    assert "cyber" in transformed["signals"]
    assert "infrastructure" in transformed["signals"]
    assert transformed["sentiment"] == -0.85
    assert transformed["source"] == "Al Jazeera"


def test_pytorch_sentiment_model_forward_pass():
    """Verify the OpinionDriftPredictor tensor shape matches IntelOps Env Outputs without NaNs."""
    checkpoint = {
        "avg_sentiment": -0.5,
        "opinion_clusters": 3,
        "volatility_index": 0.88,
        "step": 25,
        "total_steps": 40
    }
    
    result = predict_opinion_drift(checkpoint)
    
    # Verify bounds and logic
    assert "drift_direction" in result
    assert "confidence" in result
    assert "estimated_final_sentiment" in result
    
    assert 0.0 <= result["confidence"] <= 1.0
    assert -1.0 <= result["drift_direction"] <= 1.0
