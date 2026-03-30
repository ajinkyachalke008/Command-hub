"use client";

import ThreatScoreBadge from "@/components/shared/ThreatScoreBadge";
import IntelGlobe from "@/components/globe/IntelGlobe";
import AlertTicker from "@/components/shared/AlertTicker";
import useCorrelationStore from "@/store/correlationStore";
import { useEffect, useState } from "react";
import Link from 'next/link';

export default function FusedOverviewPage() {
  const { activeCorrelations } = useCorrelationStore();
  const [globalThreatScore, setGlobalThreatScore] = useState(12);
  const [mode, setMode] = useState<'monitoring' | 'critical'>('monitoring');

  // Listen for orchestrated mock events
  useEffect(() => {
    const handleTrigger = () => {
      setMode('critical');
      setGlobalThreatScore(94);
    };
    window.addEventListener('intel-critical', handleTrigger);
    return () => window.removeEventListener('intel-critical', handleTrigger);
  }, []);

  return (
    <div className="h-screen w-full flex flex-col relative overflow-hidden bg-[#000] text-zinc-300 font-mono">
      
      {/* Top Ticker Navigation Bar */}
      <AlertTicker />
      
      {/* Header Panel */}
      <div className="flex justify-between items-center px-6 py-4 border-b border-[#27272a] bg-[#050505]/95 backdrop-blur-md z-20 relative shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
        {/* Neon Decorator */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#0ea5e9] to-transparent opacity-50" />
        
        <div>
          <h1 className="text-2xl font-black tracking-[0.25em] text-[#0ea5e9] drop-shadow-[0_0_12px_rgba(14,165,233,0.6)]">
            INTELOPS <span className="text-zinc-600 font-light mx-2">|</span> COMMAND
          </h1>
          <p className="text-[10px] text-zinc-400 mt-1 uppercase tracking-[0.3em] font-semibold flex items-center gap-2">
            Multi-Domain OSINT Fusion
            <span className="flex items-center gap-1 text-[#22c55e]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse"></span> ONLINE
            </span>
          </p>
        </div>
        
        {/* Navigation Quick Links */}
        <div className="flex gap-3">
          {['Signal', 'Infrastructure', 'Events', 'Human'].map((domain) => (
            <Link key={domain} href={`/${domain.toLowerCase()}`} className="px-4 py-1.5 border border-[#27272a] hover:border-[#0ea5e9] rounded bg-[#0a0a0a] text-[11px] font-bold uppercase tracking-wider transition-all duration-300 shadow-[0_0_10px_rgba(14,165,233,0)] hover:shadow-[0_0_15px_rgba(14,165,233,0.3)] hover:text-[#0ea5e9]">
              {domain}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex-1 flex relative">
        
        {/* Left Side Panel (Domain Status Matrix) */}
        <div className="w-[320px] border-r border-[#27272a] bg-[#050505]/95 flex flex-col p-5 gap-5 z-20 overflow-y-auto shadow-[10px_0_20px_rgba(0,0,0,0.5)]">
          <div className="flex justify-between items-end border-b border-[#27272a] pb-2 mb-2">
            <span className="uppercase tracking-[0.2em] text-[#71717a] text-[11px] font-black">SYSTEM MATRIX</span>
            <span className="text-[9px] text-zinc-500 tracking-widest">{new Date().toISOString().split('T')[0]}</span>
          </div>
          
          {[
            { id: '1', name: 'SIGNAL DEMOD', status: mode === 'critical' ? 'ANOMALY DETECTED' : 'OPERATIONAL', color: mode === 'critical' ? '#eab308' : '#22c55e', val: mode === 'critical' ? '78% JAM' : '99.9% LOCK', details: 'SatNOGS Array / 1204 Nodes' },
            { id: '2', name: 'SUBSEA INFRA', status: mode === 'critical' ? 'CONNECTION LOST' : 'OPERATIONAL', color: mode === 'critical' ? '#ef4444' : '#22c55e', val: mode === 'critical' ? '12 NODES D/C' : 'ALL CLEAR', details: 'Trans-Pacific Cable Shield' },
            { id: '3', name: 'EVENT RADAR', status: 'INGESTING 435 FEEDS', color: '#0ea5e9', val: 'LIVE', details: 'WorldMonitor Deep Scan' },
            { id: '4', name: 'MIROFISH SWARM', status: '1000 AGENTS RUNNING', color: '#8b5cf6', val: mode === 'critical' ? 'PANIC: 89%' : 'STABLE', details: 'NVIDIA NIM GraphRAG Ops' },
          ].map((sys) => (
            <div key={sys.id} className="relative group border border-[#27272a] bg-[#09090b] p-3 rounded hover:bg-[#18181b] transition-colors overflow-hidden" style={{ borderColor: sys.color === '#ef4444' ? 'rgba(239,68,68,0.5)' : '#27272a' }}>
              {/* Highlight bar */}
              <div className="absolute left-0 top-0 bottom-0 w-1 opacity-50" style={{ backgroundColor: sys.color }} />
              
              <div className="flex justify-between items-center mb-1 pl-2">
                <span className="text-[11px] font-black tracking-wider" style={{ color: sys.color }}>{sys.name}</span>
                <span className="text-[10px] font-bold bg-[#000] px-1.5 py-0.5 border" style={{ color: sys.color, borderColor: `${sys.color}40` }}>{sys.val}</span>
              </div>
              <div className="text-[10px] text-zinc-400 mt-2 pl-2">[{sys.status}]</div>
              <div className="text-[9px] text-zinc-600 mt-1 pl-2 font-light">{sys.details}</div>
            </div>
          ))}
          
          <button 
            onClick={() => {
              window.dispatchEvent(new CustomEvent('intel-critical'));
              window.dispatchEvent(new CustomEvent('intel-alert', { detail: { id: Date.now().toString(), source_domain: 'cyber', threat_type: 'CRITICAL', severity: 0.95, timestamp: new Date().toISOString(), message: 'PACIFIC CABLE SHIELD BREACHED. SATELLITE TELEMETRY LOST. MIROFISH PREDICTS CRITICAL OPINION DRIFT.' }}));
            }}
            className="mt-auto relative overflow-hidden group px-4 py-3 border border-[#ef4444]/60 text-[#ef4444] text-[11px] uppercase tracking-[0.15em] font-black bg-[#ef4444]/10 hover:bg-[#ef4444]/20 hover:border-[#ef4444] transition-all"
          >
            <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-[#ef4444]/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
            [DEMO] INJECT COGNITIVE-KINETIC ATTACK
          </button>
        </div>
      
        {/* Main 3D Globe Section */}
        <div className="flex-1 relative bg-[#050505]">
          <div className="absolute top-6 right-6 z-10 pointer-events-none">
            <ThreatScoreBadge score={globalThreatScore} />
          </div>
          
          {/* Detailed React Three Fiber Globe */}
          <IntelGlobe isCritical={mode === 'critical'} />
          
          {/* Overlay Status */}
          <div className="absolute bottom-6 left-6 z-10 pointer-events-none drop-shadow-2xl bg-black/40 p-4 border-l-4 border-[#0ea5e9] backdrop-blur-sm" style={{ borderColor: mode === 'critical' ? '#ef4444' : '#0ea5e9' }}>
            <h2 className="text-3xl font-black tracking-[0.25em] uppercase" style={{ color: mode === 'critical' ? '#ef4444' : '#0ea5e9', textShadow: `0 0 15px ${mode === 'critical' ? 'rgba(239,68,68,0.8)' : 'rgba(14,165,233,0.8)'}` }}>
              {mode === 'critical' ? 'CRITICAL THREAT VECTOR' : 'GLOBAL TACTICAL VIEW'}
            </h2>
            <div className="inline-flex mt-3 px-3 py-1.5 bg-[#000]/90 border border-[#27272a] text-[11px] font-bold text-[#a1a1aa] tracking-[0.2em] shadow-inner items-center gap-2">
              PYTORCH CORRELATION ENGINE: 
              <span className={`px-2 py-0.5 rounded-sm bg-opacity-20 ${mode === 'critical' ? 'bg-red-500 text-[#ef4444] animate-pulse' : 'bg-green-500 text-[#22c55e]'}`}>
                {mode === 'critical' ? 'ENGAGED / FUSION ACTIVE !' : 'MONITORING'}
              </span>
            </div>
          </div>
        </div>
        
        {/* Right Side Panel (Alert Stream / Output Matrix) */}
        {mode === 'critical' && (
          <div className="absolute right-0 top-0 h-full w-[400px] bg-gradient-to-l from-[#000]/90 to-transparent pointer-events-none z-20 flex flex-col justify-center p-8">
            <div className="pointer-events-auto border-l-2 border-r-2 border-[#ef4444] bg-[#050505]/95 backdrop-blur-xl p-5 shadow-[0_0_30px_rgba(239,68,68,0.3)] animate-[slideIn_0.5s_ease-out]">
               <h3 className="text-[#ef4444] font-black text-sm tracking-[0.2em] mb-4 flex items-center gap-2">
                 <span className="w-2 h-2 bg-[#ef4444] rounded-full animate-ping" />
                 FUSED CORRELATION ALERT
               </h3>
               
               <div className="bg-red-950/30 p-3 border border-red-900/50 mb-4 text-xs text-red-200 leading-relaxed font-semibold">
                 Cross-domain signature matches known advanced persistent threat pattern: Coordinated Cyber-Kinetic Disruption.
               </div>
               
               <ul className="text-[11px] text-zinc-300 space-y-3 font-medium">
                 <li className="flex gap-2 items-start"><span className="text-[#eab308] mt-0.5">►</span> <span><strong className="text-white">SIGNAL:</strong> SatNOGS reports orbit anomaly PRN-24. Telemetry jammed.</span></li>
                 <li className="flex gap-2 items-start"><span className="text-[#ef4444] mt-0.5">►</span> <span><strong className="text-white">INFRA:</strong> Asia-PC-1 Submarine Cable abruptly offlined.</span></li>
                 <li className="flex gap-2 items-start"><span className="text-[#0ea5e9] mt-0.5">►</span> <span><strong className="text-white">EVENTS:</strong> WorldMonitor NLP tags 5M+ live articles 'Cyber Escalation'.</span></li>
                 <li className="flex gap-2 items-start"><span className="text-[#8b5cf6] mt-0.5">►</span> <span><strong className="text-white">HUMAN:</strong> MiroFish Swarm Volatility Index: 0.94. Cognitive panic cascade predicted in 2 hrs.</span></li>
               </ul>

               <div className="mt-6 pt-4 border-t border-[#ef4444]/30 flex justify-between items-center text-[10px]">
                 <span className="text-zinc-500">ID: X-99.A4-FUSION</span>
                 <span className="text-[#ef4444] font-bold">CONFIDENCE: 99.4%</span>
               </div>
            </div>
          </div>
        )}
      </div>
      
      {/* Global overrides for animations */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}} />
    </div>
  );
}
