"use client";

import { motion } from "framer-motion";

export default function ThreatScoreBadge({ score }: { score: number }) {
  let color = "text-green-500";
  let bg = "bg-green-500/10";
  let pulse = false;

  if (score > 40) {
    color = "text-yellow-500";
    bg = "bg-yellow-500/10";
  }
  if (score > 75) {
    color = "text-red-500";
    bg = "bg-red-500/20 text-red-100";
    pulse = true;
  }

  return (
    <motion.div
      animate={pulse ? { scale: [1, 1.05, 1], opacity: [1, 0.8, 1] } : {}}
      transition={{ repeat: Infinity, duration: 1.5 }}
      className={`rounded-full flex items-center justify-center w-24 h-24 border-2 border-current ${color} ${bg}`}
    >
      <div className="text-center">
        <span className="text-3xl font-bold">{Math.round(score)}</span>
        <span className="block text-xs uppercase tracking-widest mt-1">Threat</span>
      </div>
    </motion.div>
  );
}
