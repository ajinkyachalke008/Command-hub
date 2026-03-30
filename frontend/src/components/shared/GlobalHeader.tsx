"use client";

import useIntelLiveStream from "@/hooks/useIntelLiveStream";
import { Activity, Globe2 } from "lucide-react";

export default function GlobalHeader() {
  const { isConnected } = useIntelLiveStream();

  return (
    <header className="h-16 border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-xl flex items-center justify-between px-6 fixed top-0 w-full z-50">
      <div className="flex items-center space-x-3 text-zinc-100">
        <Globe2 className="w-6 h-6 text-amber-500" />
        <h1 className="text-xl font-bold tracking-widest font-mono">INTELOPS_</h1>
      </div>
      
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2 bg-zinc-900 px-3 py-1.5 rounded-full border border-zinc-800">
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-xs font-mono text-zinc-400">
            {isConnected ? 'STREAM_ACTIVE' : 'STREAM_OFFLINE'}
          </span>
        </div>
        <Activity className="w-4 h-4 text-zinc-500" />
      </div>
    </header>
  );
}
