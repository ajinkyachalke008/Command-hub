'use client';
import SimulationLauncher from '@/components/human/SimulationLauncher';

export default function HumanPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: '#f4f4f5' }}>
            🧠 Human Intelligence — MiroFish Swarm Engine
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#71717a' }}>
            Multi-agent swarm simulation for public opinion prediction &amp; analysis
          </p>
        </div>
        <div style={{
          padding: '6px 14px', borderRadius: '20px',
          background: '#1e1b4b', color: '#a5b4fc',
          fontSize: '11px', fontWeight: 700,
        }}>
          ● NVIDIA NIM + ZEP CLOUD
        </div>
      </div>

      {/* Architecture Info */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
        {[
          { label: 'Swarm Agents', value: '1000+', icon: '🤖', color: '#818cf8' },
          { label: 'Flask Blueprints', value: '3', icon: '🔧', color: '#22c55e' },
          { label: 'GraphRAG', value: 'Neo4j', icon: '🕸️', color: '#f59e0b' },
          { label: 'LLM Backend', value: 'NVIDIA', icon: '⚡', color: '#a855f7' },
        ].map((stat) => (
          <div key={stat.label} style={{
            background: '#18181b', border: '1px solid #27272a', borderRadius: '8px',
            padding: '14px', textAlign: 'center',
          }}>
            <div style={{ fontSize: '20px' }}>{stat.icon}</div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '11px', color: '#71717a', marginTop: '2px' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Main Content: Simulation Launcher + MiroFish Embed */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', minHeight: '500px' }}>
        {/* Left: Simulation Launcher */}
        <div style={{
          background: '#09090b', border: '1px solid #27272a', borderRadius: '10px',
          padding: '16px', overflow: 'auto',
        }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 700, color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Launch Prediction Simulation
          </h2>
          <SimulationLauncher />
        </div>

        {/* Right: MiroFish Vue UI Embed */}
        <div style={{
          background: '#09090b', border: '1px solid #27272a', borderRadius: '10px',
          overflow: 'hidden', position: 'relative',
        }}>
          <div style={{
            position: 'absolute', top: '12px', left: '12px', zIndex: 10,
            background: 'rgba(0,0,0,0.7)', padding: '6px 12px', borderRadius: '6px',
            fontSize: '11px', color: '#a1a1aa', backdropFilter: 'blur(8px)',
          }}>
            MiroFish Vue Console — localhost:8006
          </div>
          <iframe
            src="http://localhost:8006"
            style={{ width: '100%', height: '100%', border: 'none', minHeight: '500px' }}
            title="MiroFish Swarm Intelligence Console"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
          />
        </div>
      </div>
    </div>
  );
}
