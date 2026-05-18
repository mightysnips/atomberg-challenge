"use client"
import { motion } from "framer-motion";

type AchievementTrackerProps = {
  uom: string;
  target: number;
  actual: number;
};

export default function AchievementTracker({ uom, target, actual }: AchievementTrackerProps) {
  // Logic from the Problem Statement Section 2.2
  let score = 0;
  if (uom === "Numeric" || uom === "Percentage") {
    // "Min" logic: Higher is better
    score = (actual / target) * 100;
  } else if (uom === "Max") {
    // "Max" logic: Lower is better (e.g. Cost)
    score = (target / actual) * 100;
  } else if (uom === "Zero-based") {
    // "Zero" logic: 0 = 100% success
    score = actual === 0 ? 100 : 0;
  } else {
    // Timeline logic
    score = actual <= target ? 100 : 0;
  }

  const finalScore = Math.min(Math.round(score), 150); // Cap visual at 150%

  return (
    <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/5">
      <div className="flex justify-between items-end mb-2">
        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Progress Score</span>
        <span className={`text-xl font-black ${finalScore >= 100 ? 'text-green-400' : 'text-orange-500'}`}>
          {finalScore}%
        </span>
      </div>
      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(finalScore, 100)}%` }}
          className={`h-full ${finalScore >= 100 ? 'bg-green-500' : 'bg-orange-500'}`}
        />
      </div>
    </div>
  );
}