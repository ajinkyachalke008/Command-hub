// src/hooks/useIntelLiveStream.ts
import { useEffect, useRef, useState } from 'react';
import useSignalStore from '@/store/signalStore';
import useInfraStore from '@/store/infraStore';
import useEventsStore from '@/store/eventsStore';
import useHumanStore from '@/store/humanStore';
import useCorrelationStore from '@/store/correlationStore';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000/ws/intel/live';

export default function useIntelLiveStream() {
  const [isConnected, setIsConnected] = useState(false);
  const [latency, setLatency] = useState(0);
  const reconnectAttempt = useRef(0);
  const ws = useRef<WebSocket | null>(null);

  useEffect(() => {
    let reconnectTimeout: NodeJS.Timeout;
    const MAX_RETRIES = 10; // Stop after 10 attempts (~4 min of backoff)

    const connect = () => {
      if (reconnectAttempt.current >= MAX_RETRIES) {
        console.info('[IntelOps] Gateway offline — WebSocket reconnection paused. Run docker compose up to activate live streams.');
        return;
      }

      ws.current = new WebSocket(WS_URL);

      ws.current.onopen = () => {
        setIsConnected(true);
        reconnectAttempt.current = 0;
      };

      ws.current.onclose = () => {
        setIsConnected(false);
        // Exponential backoff: 1s, 2s, 4s, 8s ... up to 30s
        const timeout = Math.min(1000 * Math.pow(2, reconnectAttempt.current), 30000);
        reconnectTimeout = setTimeout(() => {
          reconnectAttempt.current += 1;
          connect();
        }, timeout);
      };

      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const now = Date.now();
          
          if (data.type === 'heartbeat') {
             // Placeholder for latency logic if we include client timestamp
          } else if (data.correlation_id) {
            // Treat as correlation event
            useCorrelationStore.getState().addCorrelation(data);
          } else if (data.domain === 'signal') {
            useSignalStore.getState().updateSatellites(data.satellites || []);
          } else if (data.domain === 'infrastructure') {
            useInfraStore.getState().updateAssets(data.assets || []);
          } else if (data.domain === 'events') {
            useEventsStore.getState().addArticles(data.articles || []);
          } else if (data.domain === 'human') {
            useHumanStore.getState().updateSimulation(data.simulation || null);
          }
        } catch (e) {
          console.error("WebSocket payload error:", e);
        }
      };
    };

    connect();

    return () => {
      clearTimeout(reconnectTimeout);
      ws.current?.close();
    };
  }, []);

  return { isConnected, latency };
}
