"""
Events Correlation Engine — Kafka sidecar consuming WorldMonitor events.
"""
import json
import asyncio
from typing import Optional

class CorrelationEngine:
    """Consumes events from WorldMonitor and correlates across domains."""
    
    def __init__(self, kafka_bootstrap: str = "kafka:29092"):
        self.bootstrap = kafka_bootstrap
        self.buffer = []
    
    async def consume(self):
        """Consume from events.worldmonitor Kafka topic."""
        try:
            from aiokafka import AIOKafkaConsumer
            consumer = AIOKafkaConsumer(
                "events.worldmonitor",
                bootstrap_servers=self.bootstrap,
                group_id="intelops-correlation",
                value_deserializer=lambda m: json.loads(m.decode("utf-8")),
            )
            await consumer.start()
            async for msg in consumer:
                event = msg.value
                self.buffer.append(event)
                if len(self.buffer) >= 10:
                    await self.correlate_batch(self.buffer)
                    self.buffer = []
        except ImportError:
            pass
    
    async def correlate_batch(self, events: list):
        """Cross-reference event signals with other domains."""
        cyber_count = sum(1 for e in events if "cyber" in e.get("signals", []))
        military_count = sum(1 for e in events if "military" in e.get("signals", []))
        
        if cyber_count >= 3 and military_count >= 1:
            return {
                "correlation_type": "COORDINATED_ATTACK",
                "confidence": 0.92,
                "contributing_events": len(events),
                "domains": ["events", "signal"],
            }
        return None
