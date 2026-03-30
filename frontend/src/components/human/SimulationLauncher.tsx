'use client';
import { useState } from 'react';

interface SimulationConfig {
  seedContent: string;
  agentCount: number;
  maxSteps: number;
}

interface SimulationStatus {
  id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  avgSentiment: number;
  opinionClusters: number;
  volatilityIndex: number;
  dominantNarrative: string;
}

export default function SimulationLauncher() {
  const [config, setConfig] = useState<SimulationConfig>({
    seedContent: '',
    agentCount: 500,
    maxSteps: 40,
  });
  const [status, setStatus] = useState<SimulationStatus | null>(null);
  const [isLaunching, setIsLaunching] = useState(false);

  const presetSeeds = [
    { label: '🌍 South China Sea Tensions', seed: 'Breaking: Philippines reports Chinese maritime militia vessels entering disputed waters near Second Thomas Shoal. US deploys additional naval assets to region.' },
    { label: '💰 Global Recession Signal', seed: 'IMF downgrades global growth forecast to 2.1%. Major central banks signal coordinated rate cuts. US Treasury yields invert across multiple durations.' },
    { label: '⚡ Cyber Infrastructure Attack', seed: 'Major ransomware attack targets European energy grid operators. Multiple power plants report control system compromises across Germany and France.' },
    { label: '🌡️ Climate Emergency', seed: 'Arctic ice sheet collapse accelerates beyond worst-case models. Sea level rise projections updated to 2 meters by 2100. Multiple Pacific island nations declare emergency.' },
  ];

  const launchSimulation = async () => {
    if (!config.seedContent.trim()) return;
    setIsLaunching(true);

    // Simulate the launch (in production, POSTs to /api/v1/human/simulate)
    setTimeout(() => {
      setStatus({
        id: `sim-${Date.now()}`,
        status: 'running',
        progress: 0,
        avgSentiment: 0.0,
        opinionClusters: 1,
        volatilityIndex: 0.0,
        dominantNarrative: 'Simulation initializing...',
      });
      setIsLaunching(false);

      // Simulate progress updates
      let step = 0;
      const interval = setInterval(() => {
        step += 5;
        if (step >= 100) {
          clearInterval(interval);
          setStatus(prev => prev ? { ...prev, status: 'completed', progress: 100, dominantNarrative: 'Prediction report generated. Multi-agent swarm consensus reached.' } : null);
        } else {
          setStatus(prev => prev ? {
            ...prev,
            progress: step,
            avgSentiment: -0.2 + Math.random() * 0.4,
            opinionClusters: Math.floor(2 + Math.random() * 8),
            volatilityIndex: Math.random() * 0.8,
            dominantNarrative: step < 30 ? 'Agents forming initial opinion clusters...' : step < 60 ? 'Opinion convergence detected...' : 'Finalizing collective prediction...',
          } : null);
        }
      }, 800);
    }, 1500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Preset Seeds */}
      <div>
        <h3 style={{ margin: '0 0 8px', fontSize: '12px', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '1px' }}>Quick Seed Scenarios</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
          {presetSeeds.map((preset) => (
            <button key={preset.label} onClick={() => setConfig(c => ({ ...c, seedContent: preset.seed }))} style={{
              padding: '10px', borderRadius: '8px', cursor: 'pointer', textAlign: 'left',
              background: config.seedContent === preset.seed ? '#1e1b4b' : '#18181b',
              border: config.seedContent === preset.seed ? '1px solid #6366f1' : '1px solid #27272a',
              color: '#f4f4f5', fontSize: '12px', fontWeight: 500, transition: 'all 0.2s',
            }}>
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Seed Input */}
      <div>
        <textarea
          value={config.seedContent}
          onChange={(e) => setConfig(c => ({ ...c, seedContent: e.target.value }))}
          placeholder="Paste breaking news, policy document, or any scenario seed..."
          style={{
            width: '100%', minHeight: '80px', padding: '12px', borderRadius: '8px',
            background: '#09090b', border: '1px solid #27272a', color: '#f4f4f5',
            fontSize: '13px', resize: 'vertical', fontFamily: 'inherit',
          }}
        />
      </div>

      {/* Config Row */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
        <label style={{ fontSize: '12px', color: '#a1a1aa' }}>
          Agents: <input type="number" value={config.agentCount} onChange={(e) => setConfig(c => ({ ...c, agentCount: +e.target.value }))} style={{
            width: '70px', padding: '4px 8px', borderRadius: '6px', background: '#18181b', border: '1px solid #27272a', color: '#f4f4f5', fontSize: '12px',
          }} />
        </label>
        <label style={{ fontSize: '12px', color: '#a1a1aa' }}>
          Steps: <input type="number" value={config.maxSteps} onChange={(e) => setConfig(c => ({ ...c, maxSteps: +e.target.value }))} style={{
            width: '70px', padding: '4px 8px', borderRadius: '6px', background: '#18181b', border: '1px solid #27272a', color: '#f4f4f5', fontSize: '12px',
          }} />
        </label>
        <button onClick={launchSimulation} disabled={isLaunching || !config.seedContent.trim()} style={{
          marginLeft: 'auto', padding: '8px 20px', borderRadius: '8px', border: 'none', cursor: 'pointer',
          background: isLaunching ? '#27272a' : '#6366f1', color: '#fff', fontWeight: 600, fontSize: '13px',
          opacity: !config.seedContent.trim() ? 0.4 : 1,
        }}>
          {isLaunching ? '⏳ Launching...' : '🚀 Launch Simulation'}
        </button>
      </div>

      {/* Live Status */}
      {status && (
        <div style={{ background: '#09090b', border: '1px solid #27272a', borderRadius: '8px', padding: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: status.status === 'completed' ? '#22c55e' : '#eab308', textTransform: 'uppercase' }}>
              {status.status === 'completed' ? '✅ Complete' : `⚡ ${status.status}`}
            </span>
            <span style={{ fontSize: '12px', color: '#a1a1aa' }}>{status.progress}%</span>
          </div>
          {/* Progress Bar */}
          <div style={{ height: '4px', background: '#27272a', borderRadius: '2px', overflow: 'hidden', marginBottom: '12px' }}>
            <div style={{
              height: '100%', borderRadius: '2px', transition: 'width 0.5s ease',
              width: `${status.progress}%`,
              background: status.status === 'completed' ? '#22c55e' : 'linear-gradient(90deg, #6366f1, #a855f7)',
            }} />
          </div>
          {/* Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 700, color: status.avgSentiment > 0 ? '#22c55e' : '#ef4444' }}>
                {status.avgSentiment > 0 ? '+' : ''}{status.avgSentiment.toFixed(2)}
              </div>
              <div style={{ fontSize: '10px', color: '#71717a' }}>Avg Sentiment</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 700, color: '#818cf8' }}>{status.opinionClusters}</div>
              <div style={{ fontSize: '10px', color: '#71717a' }}>Opinion Clusters</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '18px', fontWeight: 700, color: '#f59e0b' }}>{status.volatilityIndex.toFixed(2)}</div>
              <div style={{ fontSize: '10px', color: '#71717a' }}>Volatility</div>
            </div>
          </div>
          <p style={{ fontSize: '12px', color: '#a1a1aa', marginTop: '12px', fontStyle: 'italic' }}>{status.dominantNarrative}</p>
        </div>
      )}
    </div>
  );
}
