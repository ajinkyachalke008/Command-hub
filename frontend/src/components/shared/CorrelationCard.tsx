"use client";

import { CorrelationEvent } from "@/store/correlationStore";
import { AlertCircle } from "lucide-react";

export default function CorrelationCard({ event }: { event: CorrelationEvent }) {
  return (
    <div className="bg-zinc-900/80 border border-zinc-800 p-4 rounded-xl backdrop-blur-md">
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-red-500" />
          <h3 className="font-semibold text-zinc-100 uppercase tracking-wide">
            {event.correlation_type.replace(/_/g, " ")}
          </h3>
        </div>
        <span className="text-xs text-zinc-500">
          {new Date(event.timestamp_utc).toLocaleTimeString()}
        </span>
      </div>
      
      <div className="mt-4 flex justify-between items-end">
        <div>
          <p className="text-xs text-zinc-400 mb-1">Domains Involved</p>
          <div className="flex gap-2">
            {event.domains_involved.map(d => (
              <span key={d} className="px-2 py-1 bg-zinc-800 text-xs rounded text-zinc-300">
                {d}
              </span>
            ))}
          </div>
        </div>
        
        <div className="text-right">
          <p className="text-xs text-zinc-400">Confidence</p>
          <p className="text-lg text-amber-500 font-mono">
            {Math.round(event.confidence * 100)}%
          </p>
        </div>
      </div>
    </div>
  );
}
