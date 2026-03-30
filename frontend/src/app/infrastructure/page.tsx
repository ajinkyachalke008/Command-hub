"use client";

import { useState, useEffect } from "react";

// ── Deterministic Mock Infrastructure Data ─────────────────────────────────
const SUBSEA_CABLES = [
  { id: "ASIA-PC-1",   name: "Asia-Pacific Cable 1",  segment: "Trans-Pacific",  length_km: 17680, capacity_tbps: 56,  status: "OFFLINE",  risk: 0.95, lat: 14.5, lon: 120.0 },
  { id: "FLAG-E",      name: "FLAG Europe-Asia",       segment: "Europe-Asia",    length_km: 28000, capacity_tbps: 10,  status: "NOMINAL",  risk: 0.12, lat: 25.0, lon: 55.0 },
  { id: "SEA-ME-WE5",  name: "SEA-ME-WE 5",           segment: "Europe-IndOcn",  length_km: 20000, capacity_tbps: 24,  status: "DEGRADED", risk: 0.58, lat: 5.0,  lon: 80.0 },
  { id: "TAT-14",      name: "TAT-14 Trans-Atlantic",  segment: "Trans-Atlantic", length_km: 15428, capacity_tbps: 3.2, status: "NOMINAL",  risk: 0.08, lat: 42.0, lon: -30.0 },
  { id: "FASTER",      name: "FASTER Cable System",    segment: "Trans-Pacific",  length_km: 9000,  capacity_tbps: 60,  status: "NOMINAL",  risk: 0.14, lat: 37.0, lon: 150.0 },
  { id: "APC-2",       name: "Asia-Pacific Cable 2",   segment: "Trans-Pacific",  length_km: 19600, capacity_tbps: 40,  status: "NOMINAL",  risk: 0.21, lat: -10.0, lon: 160.0 },
];

const POWER_NODES = [
  { id: "EU-GRID-01",   name: "European Interconnected Grid", region: "Europe",        load_pct: 82,  status: "NOMINAL",  risk: 0.19 },
  { id: "EAST-US-01",   name: "PJM Interconnection",          region: "North America", load_pct: 74,  status: "NOMINAL",  risk: 0.11 },
  { id: "APAC-GRID-01", name: "China Southern Power Grid",     region: "APAC",          load_pct: 91,  status: "STRESSED", risk: 0.67 },
  { id: "INDIA-01",     name: "India National Grid",           region: "South Asia",    load_pct: 88,  status: "NOMINAL",  risk: 0.34 },
  { id: "LATAM-01",     name: "CAMMESA Argentina–Chile",       region: "Latin America", load_pct: 61,  status: "NOMINAL",  risk: 0.08 },
];

const CRITICAL_SITES = [
  { id: "PIPE-001", name: "Nord Stream II Bypass",     type: "PIPELINE",    country: "Germany",    risk: 0.78, status: "MONITORING" },
  { id: "DAM-001",  name: "Ataturk Dam Control SCADA", type: "WATER",       country: "Turkey",     risk: 0.43, status: "NOMINAL" },
  { id: "NUKE-001", name: "Zaporizhzhia NPP",          type: "NUCLEAR",     country: "Ukraine",    risk: 0.89, status: "CRITICAL" },
  { id: "PORT-001", name: "Port of Rotterdam Terminus", type: "PORT",        country: "Netherlands",risk: 0.21, status: "NOMINAL" },
  { id: "COMM-001", name: "FS-2 Frankfurt Internet IX", type: "INTERNET_EX", country: "Germany",    risk: 0.15, status: "NOMINAL" },
];

const STATUS_COLOR: Record<string, string> = {
  NOMINAL:    "#22c55e",
  DEGRADED:   "#eab308",
  OFFLINE:    "#ef4444",
  STRESSED:   "#f97316",
  MONITORING: "#8b5cf6",
  CRITICAL:   "#dc2626",
};

function RiskMeter({ risk }: { risk: number }) {
  const color = risk > 0.75 ? "#ef4444" : risk > 0.45 ? "#eab308" : "#22c55e";
  return (
    <div className="flex items-center gap-2 w-full">
      <div className="flex-1 bg-[#27272a] rounded-full h-1.5 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${risk * 100}%`, backgroundColor: color }} />
      </div>
      <span className="text-[10px] font-bold w-8 text-right" style={{ color }}>{Math.round(risk * 100)}%</span>
    </div>
  );
}

function LoadBar({ pct, status }: { pct: number; status: string }) {
  const color = status === "STRESSED" ? "#f97316" : pct > 85 ? "#eab308" : "#22c55e";
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 bg-[#27272a] rounded-full h-1.5 overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <span style={{ color }} className="text-[11px] font-bold">{pct}%</span>
    </div>
  );
}

export default function InfraPage() {
  const [activeTab, setActiveTab] = useState<"cables" | "power" | "sites">("cables");
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setPulse(p => (p + 1) % 3), 1200);
    return () => clearInterval(t);
  }, []);

  const cableOffline  = SUBSEA_CABLES.filter(c => c.status === "OFFLINE").length;
  const siteCritical  = CRITICAL_SITES.filter(s => s.risk > 0.75).length;
  const avgCableRisk  = (SUBSEA_CABLES.reduce((a, c) => a + c.risk, 0) / SUBSEA_CABLES.length);

  return (
    <div className="h-full w-full bg-[#030305] text-zinc-300 font-mono overflow-y-auto" style={{ backgroundImage: 'linear-gradient(#0a0a0f 1px, transparent 1px), linear-gradient(90deg, #0a0a0f 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
      
      {/* ── Header ── */}
      <div className="border-b border-[#27272a] px-8 py-5 bg-[#050505]/90 backdrop-blur sticky top-0 z-20 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-[0.25em] text-[#f97316] drop-shadow-[0_0_10px_rgba(249,115,22,0.5)]">
            INFRASTRUCTURE INTELLIGENCE
          </h1>
          <p className="text-[10px] text-zinc-500 mt-1 tracking-wider uppercase">
            Sightline · OpenStreetMap PostGIS · SubCableMap · SCADA Monitor
          </p>
        </div>
        <div className="flex gap-3">
          {cableOffline > 0 && (
            <span className="flex items-center gap-1.5 px-3 py-1.5 border border-[#ef4444]/50 bg-[#ef4444]/10 text-[#ef4444] text-[11px] font-bold animate-pulse">
              ⚠ {cableOffline} CABLE{cableOffline > 1 ? "S" : ""} OFFLINE
            </span>
          )}
          <span className="px-3 py-1.5 border border-[#27272a] bg-[#0a0a0a] text-zinc-400 text-[11px]">
            LAST SCAN: <span suppressHydrationWarning>{new Date().toLocaleTimeString()}</span>
          </span>
        </div>
      </div>

      <div className="p-8 space-y-6">
        
        {/* ── Stats ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "SUBSEA CABLES",       value: SUBSEA_CABLES.length,        color: "#0ea5e9", suffix: "TRACKED" },
            { label: "CABLES OFFLINE",      value: cableOffline,                color: "#ef4444", suffix: "⚡ ALERT" },
            { label: "CRITICAL SITES",      value: siteCritical,                color: "#f97316", suffix: "HIGH RISK" },
            { label: "AVG CABLE RISK IDX",  value: `${Math.round(avgCableRisk * 100)}%`, color: avgCableRisk > 0.4 ? "#eab308" : "#22c55e", suffix: "" },
          ].map(card => (
            <div key={card.label} className="relative overflow-hidden border border-[#27272a] bg-[#09090b] p-4 rounded" style={{ borderColor: `${card.color}30` }}>
              <div className="absolute left-0 top-0 bottom-0 w-[3px]" style={{ backgroundColor: card.color }} />
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest pl-3">{card.label}</p>
              <p className="text-4xl font-black pl-3 mt-1" style={{ color: card.color, textShadow: `0 0 15px ${card.color}80` }}>
                {card.value}
                <span className="text-sm font-normal text-zinc-500 ml-2">{card.suffix}</span>
              </p>
            </div>
          ))}
        </div>

        {/* ── Tab Navigation ── */}
        <div className="flex gap-0 border border-[#27272a] w-fit rounded overflow-hidden">
          {(["cables", "power", "sites"] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 text-[11px] font-bold uppercase tracking-widest transition-colors ${
                activeTab === tab
                  ? "bg-[#f97316] text-black"
                  : "bg-[#09090b] text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {tab === "cables" ? "🔌 Subsea Cables" : tab === "power" ? "⚡ Power Grid" : "🏭 Critical Sites"}
            </button>
          ))}
        </div>

        {/* ── Cables Tab ── */}
        {activeTab === "cables" && (
          <div className="border border-[#27272a] bg-[#050505] rounded overflow-hidden">
            <div className="border-b border-[#27272a] px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500 bg-[#09090b]">
              🌊 GLOBAL SUBSEA FIBER CABLE STATUS
            </div>
            <div className="overflow-auto">
              <table className="w-full text-[11px]">
                <thead className="bg-[#09090b] border-b border-[#27272a] sticky top-0">
                  <tr>
                    {["ID", "NAME", "SEGMENT", "LENGTH", "CAPACITY", "RISK INDEX", "STATUS"].map(h => (
                      <th key={h} className="text-left px-4 py-2 text-zinc-600 font-bold tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {SUBSEA_CABLES.map(cable => {
                    const col = STATUS_COLOR[cable.status] ?? "#fff";
                    return (
                      <tr key={cable.id} className="border-b border-[#27272a]/60 hover:bg-[#18181b] transition-colors">
                        <td className="px-4 py-3 font-mono text-[#0ea5e9] text-[10px]">{cable.id}</td>
                        <td className="px-4 py-3 font-bold text-zinc-100">{cable.name}</td>
                        <td className="px-4 py-3"><span className="px-2 py-0.5 border border-[#27272a] text-zinc-400 text-[9px]">{cable.segment}</span></td>
                        <td className="px-4 py-3 text-zinc-400">{cable.length_km.toLocaleString()} km</td>
                        <td className="px-4 py-3 text-zinc-300">{cable.capacity_tbps} Tbps</td>
                        <td className="px-4 py-3 w-40"><RiskMeter risk={cable.risk} /></td>
                        <td className="px-4 py-3">
                          <span className="flex items-center gap-1.5 text-[10px] font-bold" style={{ color: col }}>
                            {cable.status !== "NOMINAL" && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: col }} />}
                            {cable.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Power Tab ── */}
        {activeTab === "power" && (
          <div className="border border-[#27272a] bg-[#050505] rounded overflow-hidden">
            <div className="border-b border-[#27272a] px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500 bg-[#09090b]">
              ⚡ REGIONAL POWER GRID STATUS
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
              {POWER_NODES.map(node => {
                const col = STATUS_COLOR[node.status] ?? "#fff";
                return (
                  <div key={node.id} className="border border-[#27272a] bg-[#09090b] p-4 rounded hover:border-[#f97316]/30 transition-colors" style={{ borderColor: node.risk > 0.5 ? `${col}40` : "#27272a" }}>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <p className="text-[10px] text-zinc-600 uppercase tracking-wider">{node.region}</p>
                        <p className="text-sm font-bold text-zinc-100 mt-0.5">{node.name}</p>
                      </div>
                      <span className="text-[10px] font-black px-2 py-1 border" style={{ color: col, borderColor: `${col}50` }}>{node.status}</span>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-[9px] text-zinc-600 uppercase tracking-wider mb-1">GRID LOAD</p>
                        <LoadBar pct={node.load_pct} status={node.status} />
                      </div>
                      <div>
                        <p className="text-[9px] text-zinc-600 uppercase tracking-wider mb-1">VULNERABILITY INDEX</p>
                        <RiskMeter risk={node.risk} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Critical Sites Tab ── */}
        {activeTab === "sites" && (
          <div className="border border-[#27272a] bg-[#050505] rounded overflow-hidden">
            <div className="border-b border-[#27272a] px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500 bg-[#09090b]">
              🏭 CRITICAL INFRASTRUCTURE SITES
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
              {CRITICAL_SITES.map(site => {
                const col = STATUS_COLOR[site.status] ?? "#fff";
                const isCrit = site.risk > 0.75;
                return (
                  <div
                    key={site.id}
                    className="border bg-[#09090b] p-4 rounded relative overflow-hidden transition-all"
                    style={{ borderColor: isCrit ? `${col}50` : "#27272a", boxShadow: isCrit ? `0 0 15px ${col}15` : "none" }}
                  >
                    {isCrit && <div className="absolute top-0 left-0 right-0 h-[2px] animate-pulse" style={{ backgroundColor: col }} />}
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <span className="text-[9px] px-1.5 py-0.5 border text-zinc-500 border-zinc-700">{site.type}</span>
                        <p className="text-sm font-bold text-zinc-100 mt-1">{site.name}</p>
                        <p className="text-[10px] text-zinc-500 mt-0.5">📍 {site.country}</p>
                      </div>
                      {isCrit && <span className="text-[10px] font-black animate-pulse" style={{ color: col }}>⚠ {site.status}</span>}
                    </div>
                    <div>
                      <p className="text-[9px] text-zinc-600 uppercase tracking-wider mb-1">THREAT EXPOSURE</p>
                      <RiskMeter risk={site.risk} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
