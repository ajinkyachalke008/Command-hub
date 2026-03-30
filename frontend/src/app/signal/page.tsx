"use client";

import { useState, useEffect, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere } from "@react-three/drei";
import * as THREE from "three";

// ── Deterministic Mock Satellite Data ──────────────────────────────────────
const MOCK_SATELLITES = [
  { norad_cat_id: 25544, name: "ISS (ZARYA)", lat: 51.6, lon: -122.4, alt: 408, category: "STATION",   signal_db: -89.2, status: "NOMINAL",  freq_mhz: 437.8 },
  { norad_cat_id: 45112, name: "PRN-24 GPS",  lat: 15.1, lon: 115.0, alt: 20200, category: "NAVIGATION", signal_db: -115.0, status: "JAMMED",   freq_mhz: 1575.4 },
  { norad_cat_id: 39444, name: "NOAA-19",     lat: -34.2, lon: 78.3,  alt: 870,  category: "WEATHER",    signal_db: -95.4, status: "NOMINAL",  freq_mhz: 137.1 },
  { norad_cat_id: 43226, name: "SENTINEL-1A", lat: 62.1, lon: 10.5,  alt: 693,  category: "SAR",        signal_db: -101.7, status: "NOMINAL", freq_mhz: 5405.0 },
  { norad_cat_id: 41847, name: "STARLINK-2",  lat: -12.4, lon: 45.2,  alt: 550,  category: "COMMS",      signal_db: -88.6, status: "NOMINAL",  freq_mhz: 11700.0 },
  { norad_cat_id: 27607, name: "AQUA",        lat: 23.5, lon: -80.1, alt: 705,  category: "SCIENCE",    signal_db: -99.1, status: "NOMINAL",  freq_mhz: 8160.0 },
  { norad_cat_id: 28654, name: "TERRA",       lat: 40.4, lon: 33.1,  alt: 705,  category: "SCIENCE",    signal_db: -100.2, status: "NOMINAL", freq_mhz: 8025.0 },
  { norad_cat_id: 37849, name: "METOP-B",     lat: -55.3, lon: 160.2,alt: 817,  category: "WEATHER",    signal_db: -97.4, status: "ANOMALY",  freq_mhz: 1544.5 },
  { norad_cat_id: 43641, name: "TDRS-13",     lat: 10.2, lon: -41.0, alt: 35786, category: "RELAY",     signal_db: -86.0, status: "NOMINAL",  freq_mhz: 2025.0 },
  { norad_cat_id: 44413, name: "COSMOS-2542", lat: 58.0, lon: 90.5,  alt: 390,  category: "MILITARY",   signal_db: -103.0, status: "UNKNOWN", freq_mhz: 0.0 },
];

const IQ_SESSIONS = [
  { id: "REC-001", satellite: "NOAA-19", freq: "137.100 MHz", duration: "8m 12s", snr: "24.3 dB", timestamp: "20:47:02", size: "1.2 GB" },
  { id: "REC-002", satellite: "METOP-B", freq: "1544.5 MHz", duration: "6m 44s", snr: "18.7 dB", timestamp: "19:31:18", size: "0.9 GB" },
  { id: "REC-003", satellite: "ISS",     freq: "437.800 MHz", duration: "9m 01s", snr: "31.2 dB", timestamp: "18:55:40", size: "1.5 GB" },
  { id: "REC-004", satellite: "AQUA",    freq: "8160.0 MHz", duration: "10m 30s", snr: "22.1 dB", timestamp: "17:20:15", size: "2.1 GB" },
];

const STATUS_COLOR: Record<string, string> = {
  NOMINAL: "#22c55e",
  JAMMED:  "#ef4444",
  ANOMALY: "#eab308",
  UNKNOWN: "#8b5cf6",
};

// ── Mini 3D Globe (signal-specific) ────────────────────────────────────────
function SignalGlobe({ isCritical }: { isCritical: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (groupRef.current) groupRef.current.rotation.y = clock.getElapsedTime() * 0.15;
  });

  return (
    <group ref={groupRef}>
      <Sphere args={[1.5, 48, 48]}>
        <meshStandardMaterial color="#020617" roughness={0.8} />
      </Sphere>
      <Sphere args={[1.51, 24, 24]}>
        <meshBasicMaterial color="#0ea5e9" wireframe transparent opacity={0.12} blending={THREE.AdditiveBlending} />
      </Sphere>
      {MOCK_SATELLITES.map((sat, i) => {
        const phi = (90 - sat.lat) * (Math.PI / 180);
        const theta = (sat.lon + 180) * (Math.PI / 180);
        const r = 1.55 + Math.min(sat.alt / 20000, 0.7);
        const x = -(r * Math.sin(phi) * Math.cos(theta));
        const z =  (r * Math.sin(phi) * Math.sin(theta));
        const y =  (r * Math.cos(phi));
        const color = STATUS_COLOR[sat.status] ?? "#8b5cf6";
        return (
          <mesh key={sat.norad_cat_id} position={[x, y, z]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshBasicMaterial color={color} />
            {sat.status !== "NOMINAL" && <pointLight color={color} intensity={0.6} distance={0.6} />}
          </mesh>
        );
      })}
    </group>
  );
}

// ── Animated Signal Waveform ───────────────────────────────────────────────
function SignalWave({ db, color }: { db: number; color: string }) {
  const [bars, setBars] = useState(() => Array.from({ length: 48 }, () => Math.random()));
  useEffect(() => {
    const t = setInterval(() => {
      setBars(prev => prev.map(() => 0.1 + Math.random() * 0.9));
    }, 250);
    return () => clearInterval(t);
  }, []);
  const norm = Math.abs(db) >= 115 ? 0.05 : 1 - (Math.abs(db) - 80) / 40; // Normalize -80 to -120
  return (
    <div className="flex items-end gap-0.5 h-12">
      {bars.map((h, i) => (
        <div
          key={i}
          className="flex-1 rounded-sm transition-all duration-200"
          style={{ height: `${h * norm * 100}%`, backgroundColor: color, opacity: 0.6 + h * 0.4 }}
        />
      ))}
    </div>
  );
}

// ── Main Page ──────────────────────────────────────────────────────────────
export default function SignalPage() {
  const [selected, setSelected] = useState<typeof MOCK_SATELLITES[0] | null>(null);
  const nominal  = MOCK_SATELLITES.filter(s => s.status === "NOMINAL").length;
  const jammed   = MOCK_SATELLITES.filter(s => s.status === "JAMMED").length;
  const anomaly  = MOCK_SATELLITES.filter(s => s.status === "ANOMALY" || s.status === "UNKNOWN").length;

  return (
    <div className="h-full w-full bg-[#030305] text-zinc-300 font-mono overflow-y-auto" style={{ backgroundImage: 'linear-gradient(#0a0a0f 1px, transparent 1px), linear-gradient(90deg, #0a0a0f 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
      
      {/* ── Header ── */}
      <div className="border-b border-[#27272a] px-8 py-5 bg-[#050505]/90 backdrop-blur sticky top-0 z-20 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-[0.25em] text-[#0ea5e9] drop-shadow-[0_0_10px_rgba(14,165,233,0.5)]">
            SIGNAL INTELLIGENCE
          </h1>
          <p className="text-[10px] text-zinc-500 mt-1 tracking-wider uppercase">
            SatNOGS Network · {MOCK_SATELLITES.length} Tracked Objects · IQ Receiver Array
          </p>
        </div>
        <div className="flex gap-3">
          <span className="flex items-center gap-1.5 px-3 py-1.5 border border-[#22c55e]/40 bg-[#22c55e]/10 text-[#22c55e] text-[11px] font-bold">
            <span className="w-1.5 h-1.5 bg-[#22c55e] rounded-full animate-pulse" />
            RECEIVER ONLINE
          </span>
          <span className="px-3 py-1.5 border border-[#27272a] bg-[#0a0a0a] text-zinc-400 text-[11px]">
            <span suppressHydrationWarning>{new Date().toLocaleTimeString()}</span> UTC
          </span>
        </div>
      </div>

      <div className="p-8 space-y-6">
        
        {/* ── Stat Cards ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "TRACKED OBJECTS",  value: MOCK_SATELLITES.length, color: "#0ea5e9", suffix: "" },
            { label: "NOMINAL LOCK",     value: nominal,                 color: "#22c55e", suffix: `/ ${MOCK_SATELLITES.length}` },
            { label: "JAM / ANOMALIES",  value: jammed + anomaly,        color: "#ef4444", suffix: "ACTIVE" },
            { label: "IQ RECORDINGS",    value: 142,                     color: "#8b5cf6", suffix: "SESSIONS" },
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* ── Left: Orbit Globe ── */}
          <div className="col-span-1 border border-[#27272a] bg-[#050505] rounded overflow-hidden" style={{ height: 420 }}>
            <div className="border-b border-[#27272a] px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500 bg-[#09090b] flex justify-between items-center">
              <span>🛰️ LIVE ORBIT TRACKER</span>
              <div className="flex gap-2">
                {Object.entries(STATUS_COLOR).map(([k, v]) => (
                  <span key={k} className="flex items-center gap-1 text-[9px]" style={{ color: v }}>
                    <span style={{ background: v }} className="w-1.5 h-1.5 rounded-full" />{k}
                  </span>
                ))}
              </div>
            </div>
            <Canvas camera={{ position: [0, 0, 4], fov: 45 }}>
              <color attach="background" args={["#030305"]} />
              <ambientLight intensity={0.2} />
              <pointLight position={[5, 5, 5]} intensity={1} color="#0ea5e9" />
              <SignalGlobe isCritical={false} />
              <OrbitControls enablePan={false} enableZoom={true} autoRotate={false} />
            </Canvas>
          </div>

          {/* ── Right: Satellite Table ── */}
          <div className="col-span-2 border border-[#27272a] bg-[#050505] rounded overflow-hidden">
            <div className="border-b border-[#27272a] px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500 bg-[#09090b]">
              📡 SATELLITE TELEMETRY MATRIX
            </div>
            <div className="overflow-auto max-h-96">
              <table className="w-full text-[11px]">
                <thead className="bg-[#09090b] border-b border-[#27272a] sticky top-0">
                  <tr>
                    {["NORAD", "NAME", "CATEGORY", "ALT (km)", "FREQ (MHz)", "SIGNAL (dBm)", "STATUS"].map(h => (
                      <th key={h} className="text-left px-3 py-2 text-zinc-600 font-bold tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {MOCK_SATELLITES.map((sat, i) => {
                    const col = STATUS_COLOR[sat.status] ?? "#fff";
                    return (
                      <tr
                        key={sat.norad_cat_id}
                        onClick={() => setSelected(sat)}
                        className={`border-b border-[#27272a]/60 cursor-pointer transition-colors ${selected?.norad_cat_id === sat.norad_cat_id ? 'bg-[#0ea5e9]/10' : 'hover:bg-[#18181b]'}`}
                      >
                        <td className="px-3 py-2 text-zinc-500">{sat.norad_cat_id}</td>
                        <td className="px-3 py-2 font-bold text-zinc-100">{sat.name}</td>
                        <td className="px-3 py-2"><span className="px-2 py-0.5 border text-[9px]" style={{ borderColor: col, color: col }}>{sat.category}</span></td>
                        <td className="px-3 py-2 text-zinc-300">{sat.alt.toLocaleString()}</td>
                        <td className="px-3 py-2 text-zinc-400">{sat.freq_mhz > 0 ? sat.freq_mhz : "—"}</td>
                        <td className="px-3 py-2" style={{ color: sat.signal_db > -100 ? "#22c55e" : "#eab308" }}>{sat.signal_db} dBm</td>
                        <td className="px-3 py-2">
                          <span className="flex items-center gap-1.5 font-bold text-[10px]" style={{ color: col }}>
                            {sat.status !== "NOMINAL" && <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: col }} />}
                            {sat.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* ── Signal Detail Panel (on row click) ── */}
        {selected && (
          <div className="border border-[#0ea5e9]/40 bg-[#050505] rounded p-5 relative" style={{ boxShadow: '0 0 20px rgba(14,165,233,0.1)' }}>
            <button onClick={() => setSelected(null)} className="absolute top-3 right-4 text-zinc-600 hover:text-zinc-300 text-lg">×</button>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-[#0ea5e9] text-lg">📡</span>
              <h2 className="text-lg font-black tracking-wider text-zinc-100">{selected.name}</h2>
              <span className="px-2 py-0.5 text-[10px] font-bold border" style={{ color: STATUS_COLOR[selected.status], borderColor: `${STATUS_COLOR[selected.status]}50` }}>{selected.status}</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              {[
                ["NORAD CAT ID", selected.norad_cat_id],
                ["CATEGORY",    selected.category],
                ["LATITUDE",    `${selected.lat}°`],
                ["LONGITUDE",   `${selected.lon}°`],
                ["ALTITUDE",    `${selected.alt.toLocaleString()} km`],
                ["FREQUENCY",   selected.freq_mhz > 0 ? `${selected.freq_mhz} MHz` : "CLASSIFIED"],
                ["SIGNAL",      `${selected.signal_db} dBm`],
              ].map(([k, v]) => (
                <div key={String(k)} className="bg-[#09090b] border border-[#27272a] p-3 rounded">
                  <p className="text-[9px] text-zinc-600 uppercase tracking-wider">{k}</p>
                  <p className="text-sm font-bold text-zinc-100 mt-1">{String(v)}</p>
                </div>
              ))}
            </div>
            <div className="bg-[#09090b] border border-[#27272a] p-3 rounded">
              <p className="text-[9px] text-zinc-600 uppercase tracking-wider mb-2">RECEIVED SIGNAL SPECTRUM</p>
              <SignalWave db={selected.signal_db} color={STATUS_COLOR[selected.status]} />
            </div>
          </div>
        )}

        {/* ── IQ Sessions Table ── */}
        <div className="border border-[#27272a] bg-[#050505] rounded overflow-hidden">
          <div className="border-b border-[#27272a] px-4 py-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500 bg-[#09090b] flex justify-between items-center">
            <span>🗄️ IQ RECORDING SESSIONS ({IQ_SESSIONS.length} Recent)</span>
            <span className="text-[9px] text-zinc-600">Auto-saved to /recordings</span>
          </div>
          <table className="w-full text-[11px]">
            <thead className="bg-[#09090b] border-b border-[#27272a]">
              <tr>
                {["SESSION ID", "SATELLITE", "FREQUENCY", "DURATION", "SNR", "TIMESTAMP", "SIZE"].map(h => (
                  <th key={h} className="text-left px-4 py-2 text-zinc-600 font-bold tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {IQ_SESSIONS.map(sess => (
                <tr key={sess.id} className="border-b border-[#27272a]/50 hover:bg-[#18181b] transition-colors">
                  <td className="px-4 py-3 font-mono text-[#0ea5e9]">{sess.id}</td>
                  <td className="px-4 py-3 font-bold text-zinc-100">{sess.satellite}</td>
                  <td className="px-4 py-3 text-zinc-400">{sess.freq}</td>
                  <td className="px-4 py-3 text-zinc-300">{sess.duration}</td>
                  <td className="px-4 py-3 text-[#22c55e] font-bold">{sess.snr}</td>
                  <td className="px-4 py-3 text-zinc-500">{sess.timestamp}</td>
                  <td className="px-4 py-3 text-[#8b5cf6]">{sess.size}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
