'use client';
import { useState, useEffect } from 'react';

interface NewsArticle {
  id: string;
  title: string;
  source: string;
  category: string;
  signals: string[];
  sentiment: number;
  publishedAt: string;
}

const SIGNAL_COLORS: Record<string, string> = {
  military: '#ef4444',
  escalation: '#dc2626',
  cyber: '#a855f7',
  disaster: '#f97316',
  economic: '#eab308',
  climate: '#22c55e',
  infrastructure: '#3b82f6',
  general: '#6b7280',
};

// Simulated live news for hackathon demo (worldmonitor feeds)
const DEMO_NEWS: NewsArticle[] = [
  { id: '1', title: 'NATO Increases Black Sea Naval Presence Amid Rising Tensions', source: 'Reuters', category: 'military', signals: ['military', 'escalation'], sentiment: -0.6, publishedAt: new Date().toISOString() },
  { id: '2', title: 'Global Semiconductor Supply Chain Faces New Disruption', source: 'Bloomberg', category: 'economic', signals: ['economic', 'infrastructure'], sentiment: -0.3, publishedAt: new Date().toISOString() },
  { id: '3', title: 'Earthquake M6.2 Detected Near Turkey-Syria Border Region', source: 'USGS', category: 'disaster', signals: ['disaster'], sentiment: -0.8, publishedAt: new Date().toISOString() },
  { id: '4', title: 'Major Ransomware Attack Targets European Energy Grid', source: 'CyberScoop', category: 'cyber', signals: ['cyber', 'infrastructure'], sentiment: -0.9, publishedAt: new Date().toISOString() },
  { id: '5', title: 'UN Climate Summit Reaches Historic Carbon Reduction Agreement', source: 'AP News', category: 'climate', signals: ['climate'], sentiment: 0.7, publishedAt: new Date().toISOString() },
  { id: '6', title: 'India-Pakistan Border Tensions Ease After Diplomatic Talks', source: 'Al Jazeera', category: 'political', signals: ['escalation'], sentiment: 0.4, publishedAt: new Date().toISOString() },
  { id: '7', title: 'South China Sea: Philippines Reports New Maritime Incursion', source: 'Nikkei Asia', category: 'military', signals: ['military', 'escalation'], sentiment: -0.5, publishedAt: new Date().toISOString() },
  { id: '8', title: 'Oil Prices Surge 4% on Middle East Supply Disruption Fears', source: 'CNBC', category: 'economic', signals: ['economic', 'infrastructure'], sentiment: -0.4, publishedAt: new Date().toISOString() },
];

export default function NewsFeed() {
  const [articles, setArticles] = useState<NewsArticle[]>(DEMO_NEWS);
  const [filter, setFilter] = useState<string>('all');

  const filtered = filter === 'all' ? articles : articles.filter(a => a.signals.includes(filter));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {/* Signal Filter Bar */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
        <button
          onClick={() => setFilter('all')}
          style={{
            padding: '4px 10px', borderRadius: '12px', border: 'none', cursor: 'pointer',
            fontSize: '11px', fontWeight: 600,
            background: filter === 'all' ? '#6366f1' : '#27272a', color: '#fff',
          }}
        >ALL ({articles.length})</button>
        {Object.entries(SIGNAL_COLORS).map(([signal, color]) => {
          const count = articles.filter(a => a.signals.includes(signal)).length;
          if (count === 0) return null;
          return (
            <button key={signal} onClick={() => setFilter(signal)} style={{
              padding: '4px 10px', borderRadius: '12px', border: 'none', cursor: 'pointer',
              fontSize: '11px', fontWeight: 600,
              background: filter === signal ? color : '#27272a',
              color: '#fff', opacity: filter === signal ? 1 : 0.7,
            }}>
              {signal.toUpperCase()} ({count})
            </button>
          );
        })}
      </div>

      {/* News Cards */}
      {filtered.map((article) => (
        <div key={article.id} style={{
          background: '#18181b', border: '1px solid #27272a', borderRadius: '8px',
          padding: '12px', transition: 'border-color 0.2s',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
            <h4 style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: '#f4f4f5', lineHeight: 1.4, flex: 1 }}>
              {article.title}
            </h4>
            <span style={{
              fontSize: '10px', fontWeight: 700, padding: '2px 6px', borderRadius: '4px',
              background: article.sentiment < -0.5 ? '#7f1d1d' : article.sentiment > 0.3 ? '#14532d' : '#422006',
              color: article.sentiment < -0.5 ? '#fca5a5' : article.sentiment > 0.3 ? '#86efac' : '#fde68a',
              whiteSpace: 'nowrap',
            }}>
              {article.sentiment > 0 ? '+' : ''}{(article.sentiment * 100).toFixed(0)}%
            </span>
          </div>
          <div style={{ display: 'flex', gap: '6px', marginTop: '8px', alignItems: 'center' }}>
            <span style={{ fontSize: '10px', color: '#a1a1aa' }}>{article.source}</span>
            <span style={{ fontSize: '10px', color: '#52525b' }}>•</span>
            {article.signals.map(s => (
              <span key={s} style={{
                fontSize: '9px', fontWeight: 700, padding: '1px 5px', borderRadius: '3px',
                background: `${SIGNAL_COLORS[s] || '#6b7280'}22`, color: SIGNAL_COLORS[s] || '#6b7280',
                textTransform: 'uppercase', letterSpacing: '0.5px',
              }}>{s}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
