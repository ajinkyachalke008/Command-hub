'use client';
import NewsFeed from '@/components/events/NewsFeed';

export default function EventsPage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 700, color: '#f4f4f5' }}>
            📰 Event Intelligence
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#71717a' }}>
            Powered by WorldMonitor — 435+ feeds, 92 exchanges, 15 signal categories
          </p>
        </div>
        <div style={{
          padding: '6px 14px', borderRadius: '20px',
          background: '#14532d', color: '#86efac',
          fontSize: '11px', fontWeight: 700,
        }}>
          ● LIVE — FREE TIER
        </div>
      </div>

      {/* Stats Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
        {[
          { label: 'Active Feeds', value: '435+', color: '#6366f1' },
          { label: 'Signal Categories', value: '15', color: '#a855f7' },
          { label: 'Stock Exchanges', value: '92', color: '#22c55e' },
          { label: 'Country Risk Index', value: '12 dims', color: '#f59e0b' },
        ].map((stat) => (
          <div key={stat.label} style={{
            background: '#18181b', border: '1px solid #27272a', borderRadius: '8px',
            padding: '14px', textAlign: 'center',
          }}>
            <div style={{ fontSize: '22px', fontWeight: 800, color: stat.color }}>{stat.value}</div>
            <div style={{ fontSize: '11px', color: '#71717a', marginTop: '2px' }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Main Content: News Feed + WorldMonitor Embed */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', minHeight: '500px' }}>
        {/* Left: IntelOps News Feed */}
        <div style={{
          background: '#09090b', border: '1px solid #27272a', borderRadius: '10px',
          padding: '16px', overflow: 'auto', maxHeight: '600px',
        }}>
          <h2 style={{ margin: '0 0 12px', fontSize: '14px', fontWeight: 700, color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Intelligence Feed
          </h2>
          <NewsFeed />
        </div>

        {/* Right: WorldMonitor 3D Globe Embed */}
        <div style={{
          background: '#09090b', border: '1px solid #27272a', borderRadius: '10px',
          overflow: 'hidden', position: 'relative',
        }}>
          <div style={{
            position: 'absolute', top: '12px', left: '12px', zIndex: 10,
            background: 'rgba(0,0,0,0.7)', padding: '6px 12px', borderRadius: '6px',
            fontSize: '11px', color: '#a1a1aa', backdropFilter: 'blur(8px)',
          }}>
            WorldMonitor 3D Globe — localhost:8003
          </div>
          <iframe
            src="http://localhost:8003"
            style={{ width: '100%', height: '100%', border: 'none', minHeight: '500px' }}
            title="WorldMonitor Intelligence Dashboard"
            sandbox="allow-scripts allow-same-origin allow-popups"
          />
        </div>
      </div>
    </div>
  );
}
