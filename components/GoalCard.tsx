"use client"
import { motion } from "framer-motion";
import { Trash2, TrendingUp } from "lucide-react";

type Goal = {
  id: string;
  title: string;
  area: string;
  uom: string;
  weight: number;
  target_val: number;
  actual_val: number;
  status: string;
  isShared: boolean;
};

export default function GoalCard({ goal, onDelete, onEdit, mode }: { goal: Goal; onDelete: (id: string) => void; onEdit: (goal: Goal) => void; mode: string }) {
  
  // PHASE 2 MATH LOGIC:
  // This calculates how much of the goal we have actually achieved.
  const calculateScore = () => {
    const target = goal.target_val || 100;
    const actual = goal.actual_val || 0;
    
    if (goal.uom === "Zero-based") {
      return actual === 0 ? 100 : 0;
    }
    if (goal.uom === "Max") {
      // Lower is better (e.g. Cost reduction)
      return (target / actual) * 100;
    }
    // Standard: Higher is better
    return (actual / target) * 100;
  };

  const progressScore = Math.min(Math.round(calculateScore()), 100);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -8 }}
      onClick={() => onEdit(goal)}
      className="p-8 rounded-[2.5rem] bg-white/[0.03] border border-white/10 backdrop-blur-2xl relative overflow-hidden group cursor-pointer"
    >
      {/* Creative Background Glow */}
      <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-rose-500 rounded-[2.6rem] blur opacity-0 group-hover:opacity-15 transition duration-500"></div>

      <div className="relative z-10">
        {/* Header Section */}
        <div className="flex justify-between items-start mb-6">
          <div className="w-2/3">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500 mb-1 block">
              {goal.area} <span className="opacity-70">{'//'}</span> {goal.uom}
            </span>
            {goal.isShared && (
              <motion.span
                initial={{ y: -10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="inline-flex items-center rounded-full bg-orange-500 px-3 py-1 text-[8px] font-black uppercase tracking-[0.2em] text-white mb-3"
              >
                Global Priority
              </motion.span>
            )}
            <h3 className="text-xl font-bold tracking-tight text-white leading-tight">{goal.title}</h3>
          </div>
          {mode === 'setting' ? (
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(goal.id); }}
              className="p-2 text-slate-500 hover:text-rose-500 transition-colors"
            >
              <Trash2 size={18} />
            </button>
          ) : (
            <div className="p-2 bg-white/5 rounded-xl border border-white/10 text-orange-500">
              <TrendingUp size={18} />
            </div>
          )}
        </div>

        {/* TRACKING CONTENT (Target vs Actual) */}
        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter mb-1">Target</p>
            <p className="text-lg font-black text-white">{goal.target_val || 0}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter mb-1">Actual</p>
            <p className="text-lg font-black text-orange-500">{goal.actual_val || 0}</p>
          </div>
        </div>

        {/* PROGRESS BAR SECTION */}
        <div className="space-y-3 pt-4 border-t border-white/5">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-1">Progress Score</p>
              <span className={`text-xl font-black ${progressScore >= 100 ? 'text-green-500' : 'text-white'}`}>
                {progressScore}%
              </span>
            </div>
            <div className="text-right">
              <p className="text-[9px] font-bold uppercase tracking-widest text-slate-500 mb-1">Weight</p>
              <span className="text-xs font-bold text-slate-300">{goal.weight}%</span>
            </div>
          </div>
          
          <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${progressScore}%` }}
              className={`h-full ${progressScore >= 100 ? 'bg-green-500' : 'bg-orange-500'} shadow-[0_0_15px_rgba(249,115,22,0.4)]`}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}