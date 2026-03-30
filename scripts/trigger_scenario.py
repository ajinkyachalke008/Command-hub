#!/usr/bin/env python3
"""
scripts/trigger_scenario.py

National Hackathon Golden Path Demo Trigger.
Injects a deterministic, cascading "Coordinated Cyber-Kinetic Attack" 
sequence across all 4 intelligence submodules into Kafka, designed to
trigger the frontend's critical threat mode.
"""

import json
import time
import uuid
from datetime import datetime
import asyncio
import logging
from aiokafka import AIOKafkaProducer

logging.basicConfig(level=logging.INFO, format='%(asctime)s [%(levelname)s] %(message)s')

KAFKA_SERVERS = "localhost:29092"

async def produce_event(producer, topic, payload):
    logging.info(f"Injecting to {topic} -> {payload['title'] if 'title' in payload else payload.get('type', 'event')}")
    await producer.send_and_wait(topic, json.dumps(payload).encode("utf-8"))

async def run_scenario():
    producer = AIOKafkaProducer(bootstrap_servers=KAFKA_SERVERS)
    await producer.start()
    
    correlation_id = str(uuid.uuid4())

    try:
        print("==================================================")
        print("  INTELOPS DEMO SCENARIO ORCHESTRATION INITIATED  ")
        print("==================================================")
        print("Target: Demonstrate Cross-Domain PyTorch Correlation")
        print("Scenario: Coordinated South China Sea Jamming & Cable Cut")
        print("--------------------------------------------------")

        # [T+0s] Signal Domain: Satellite signal drop
        await produce_event(producer, "signal.telemetry.anomalies", {
            "satellite_id": "NORAD-45112",
            "type": "SIGNAL_JAMMING",
            "severity": 0.85,
            "lat": 15.1, "lon": 115.0,
            "timestamp": datetime.utcnow().isoformat()
        })
        time.sleep(2)

        # [T+2s] Infrastructure Domain: Cable cut detected
        await produce_event(producer, "infra.status.updates", {
            "asset_id": "CABLE-APC-1",
            "type": "CABLE_FAULT",
            "severity": 0.95,
            "location_name": "Luzon Strait",
            "timestamp": datetime.utcnow().isoformat()
        })
        time.sleep(3)

        # [T+5s] Events Domain (WorldMonitor adapter): News spike
        await produce_event(producer, "events.news.ingested", {
            "title": "Unidentified Vessels Spotted Near Disputed Waters Ahead of Comm Blackout",
            "source": "WorldMonitor Live Feed",
            "signals": ["military", "cyber", "escalation"],
            "severity": 0.8,
            "timestamp": datetime.utcnow().isoformat()
        })
        time.sleep(2)

        # [T+7s] Human Domain (MiroFish adapter): Swarm panic
        await produce_event(producer, "human.simulation.checkpoint", {
            "simulation_id": "SIM-HACKATHON-DEMO",
            "collective_metrics": {
                "avg_sentiment": -0.88,
                "opinion_clusters": 2,
                "dominant_narrative": "Imminent regional conflict and infrastructure collapse.",
                "volatility_index": 0.94
            },
            "timestamp": datetime.utcnow().isoformat()
        })
        time.sleep(3)

        # [T+10s] Correlation Engine: Fused Alert (Simulated output of PyTorch)
        await produce_event(producer, "correlation.cross_domain", {
            "alert_id": f"CRIT-{correlation_id[:8]}",
            "threat_class": "CYBER_KINETIC_ATTACK",
            "confidence": 0.99,
            "trigger_domains": ["signal", "infrastructure", "events", "human"],
            "summary": "High-confidence multi-domain correlation: Simultaneous satellite jamming, subsea infrastructure destruction, and massive social panic vector detected in the APAC region.",
            "timestamp": datetime.utcnow().isoformat()
        })

        print("--------------------------------------------------")
        print("SCENARIO COMPLETE. Check the NextJS Core Dashboard!")

    finally:
        await producer.stop()

if __name__ == "__main__":
    asyncio.run(run_scenario())
