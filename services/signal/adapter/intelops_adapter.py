"""
Signal Intelligence Adapter — bridges ground-station APIs into IntelOps Kafka schema.
"""
import json
import asyncio
import httpx

GROUND_STATION_URL = "http://localhost:7000"

async def fetch_satellites():
    """Pull satellite tracking data from ground-station backend."""
    async with httpx.AsyncClient(timeout=10) as c:
        try:
            r = await c.get(f"{GROUND_STATION_URL}/api/satellites")
            return r.json() if r.status_code == 200 else []
        except Exception:
            return []

async def fetch_iq_recordings():
    """Pull IQ recording sessions from ground-station."""
    async with httpx.AsyncClient(timeout=10) as c:
        try:
            r = await c.get(f"{GROUND_STATION_URL}/api/recordings")
            return r.json() if r.status_code == 200 else []
        except Exception:
            return []

def transform_to_kafka_schema(satellite_data: dict) -> dict:
    """Transform ground-station satellite JSON into IntelOps unified event schema."""
    return {
        "domain": "signal",
        "source": "ground-station",
        "event_type": "satellite_telemetry",
        "norad_id": satellite_data.get("norad_cat_id"),
        "name": satellite_data.get("name", "UNKNOWN"),
        "lat": satellite_data.get("lat", 0),
        "lon": satellite_data.get("lon", 0),
        "alt_km": satellite_data.get("alt", 0),
        "signal_db": satellite_data.get("signal_db", -100),
        "status": satellite_data.get("status", "UNKNOWN"),
        "frequency_mhz": satellite_data.get("freq_mhz", 0),
    }
