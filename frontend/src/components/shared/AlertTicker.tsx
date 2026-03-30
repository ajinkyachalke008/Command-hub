'use client';
import { useEffect, useState } from 'react';

interface ThreatAlert {
  id: string;
  source_domain: string;
  threat_type: string;
  severity: number;
  timestamp: string;
  message: string;
}

export default function AlertTicker() {
  const [alerts, setAlerts] = useState<ThreatAlert[]>([
    { id: '1', source_domain: 'system', threat_type: 'INFO', severity: 0.1, timestamp: new Date().toISOString(), message: 'INTELOPS UNIFIED DOMAIN ACTIVE. AWAITING THREAT SIGNATURES...' }
  ]);

  useEffect(() => {
    // In production, sync with WebSocket.
    // Here we'll just listen to custom events or store updates
    const handleNewAlert = (e: CustomEvent<ThreatAlert>) => {
      setAlerts(prev => [e.detail, ...prev].slice(0, 10)); // Keep last 10
    };

    window.addEventListener('intel-alert', handleNewAlert as EventListener);
    return () => window.removeEventListener('intel-alert', handleNewAlert as EventListener);
  }, []);

  return (
    <div style={{
      width: '100%',
      background: '#050505',
      borderTop: '1px solid #27272a',
      borderBottom: '1px solid #18181b',
      padding: '4px 0',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      height: '32px'
    }}>
      <div style={{
        background: '#ef4444',
        color: '#000',
        fontWeight: 900,
        fontSize: '11px',
        padding: '0 12px',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        zIndex: 10,
        boxShadow: '0 0 10px rgba(239,68,68,0.5)'
      }}>
        LIVE THREAT FEED
      </div>
      
      {/* Marquee Animation Container */}
      <div className="flex-1 overflow-hidden relative">
        <div className="whitespace-nowrap flex animate-marquee" style={{
            animation: 'marquee 30s linear infinite',
            // Tailwind doesn't have marquee by default, we'll inline a minimal animation
        }}>
          <style>{`
            @keyframes marquee { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }
            .animate-marquee { animation: marquee 25s linear infinite; }
          `}</style>
          
          {alerts.map((alert, i) => (
            <span key={alert.id + i} style={{
              display: 'inline-flex',
              alignItems: 'center',
              color: alert.severity > 0.8 ? '#ef4444' : alert.severity > 0.5 ? '#eab308' : '#22c55e',
              fontSize: '12px',
              fontFamily: 'monospace',
              marginRight: '60px',
              textShadow: alert.severity > 0.8 ? '0 0 5px rgba(239,68,68,0.5)' : 'none'
            }}>
              <span style={{ 
                marginRight: '8px', opacity: 0.5 
              }}>[{new Date(alert.timestamp).toLocaleTimeString()}]</span>
              <span style={{ 
                border: alert.severity > 0.8 ? '1px solid #ef4444' : '1px solid #22c55e',
                padding: '0 4px', marginRight: '8px', fontSize: '10px'
              }}>{alert.source_domain.toUpperCase()}</span>
              {alert.message}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
