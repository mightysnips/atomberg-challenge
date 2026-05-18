"use client"
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";

type GoalForm = {
  id?: string;
  title: string;
  area: string;
  uom: string;
  weight: number;
  target_val: number;
  actual_val: number;
  status: string;
  isShared: boolean;
};

const areaOptions = ["Innovation", "Sales", "Engineering", "Strategy", "Customer", "Operations"];
const uomOptions = ["Numeric", "Percentage", "Timeline", "Zero-based", "Max"];
const statusOptions = ["Not Started", "On Track", "At Risk", "Completed"];

export default function GoalModal({ goal, onClose, onSave }: { goal?: GoalForm; onClose: () => void; onSave: (goal: GoalForm) => void }) {
  const defaultValue: GoalForm = {
    title: "New Strategic Objective",
    area: "Innovation",
    uom: "Percentage",
    weight: 10,
    target_val: 100,
    actual_val: 0,
    status: "Not Started",
    isShared: false,
    ...goal,
  };

  const [form, setForm] = useState({ ...defaultValue });

  const handleChange = (field: string, value: string | number | boolean) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const progressText = useMemo(() => {
    if (form.uom === "Zero-based") {
      return form.actual_val === 0 ? "Perfect" : "Needs Correction";
    }
    if (form.uom === "Max") {
      return form.actual_val <= form.target_val ? "On Track" : "Over Budget";
    }
    return form.actual_val >= form.target_val ? "On Pace" : "Behind";
  }, [form.actual_val, form.target_val, form.uom]);

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }}
        className="bg-slate-900/90 border border-white/10 p-8 rounded-[3rem] w-full max-w-lg shadow-2xl"
      >
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-black uppercase tracking-tight text-white">{goal?.id ? "Edit" : "Create"} <span className="text-orange-500">Objective</span></h2>
            <p className="text-sm text-slate-500 mt-1">Define performance, weight, and tracking details.</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/5 transition"><X className="text-slate-300" /></button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Goal Title</label>
            <input
              value={form.title}
              onChange={(e) => handleChange("title", e.target.value)}
              className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:border-orange-500 outline-none transition-all mt-2"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Thrust Area</label>
              <select
                value={form.area}
                onChange={(e) => handleChange("area", e.target.value)}
                className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:border-orange-500 outline-none mt-2"
              >
                {areaOptions.map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">UoM Type</label>
              <select
                value={form.uom}
                onChange={(e) => handleChange("uom", e.target.value)}
                className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:border-orange-500 outline-none mt-2"
              >
                {uomOptions.map((option) => <option key={option}>{option}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Target Value</label>
              <input
                type="number"
                min={0}
                value={form.target_val}
                onChange={(e) => handleChange("target_val", Number(e.target.value))}
                className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:border-orange-500 outline-none mt-2"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Actual Value</label>
              <input
                type="number"
                min={0}
                value={form.actual_val}
                onChange={(e) => handleChange("actual_val", Number(e.target.value))}
                className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:border-orange-500 outline-none mt-2"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Weightage</label>
              <span className="text-orange-500 font-bold">{form.weight}%</span>
            </div>
            <input
              type="range"
              min="5"
              max="100"
              step={5}
              value={form.weight}
              onChange={(e) => handleChange("weight", Number(e.target.value))}
              className="w-full accent-orange-500 h-1"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Status</label>
              <select
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl focus:border-orange-500 outline-none mt-2"
              >
                {statusOptions.map((status) => <option key={status}>{status}</option>)}
              </select>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-2xl bg-white/5 border border-white/10 p-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Shared</span>
              <button
                onClick={() => handleChange("isShared", !form.isShared)}
                className={`px-4 py-2 rounded-2xl font-bold uppercase text-xs transition ${form.isShared ? 'bg-orange-500 text-white' : 'bg-white/10 text-slate-300'}`}
                type="button"
              >
                {form.isShared ? 'Yes' : 'No'}
              </button>
            </div>
          </div>

          <div className="rounded-3xl bg-white/5 border border-white/10 p-4">
            <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500 mb-2">Performance Hint</p>
            <p className="text-sm text-slate-300">{progressText}. Adjust target or actual values to improve outcome.</p>
          </div>
        </div>

        <button
          onClick={() => onSave(form)}
          className="w-full mt-8 py-4 bg-orange-500 hover:bg-orange-600 rounded-2xl font-black uppercase tracking-widest transition-all"
        >
          {goal?.id ? 'Save Changes' : 'Create Goal'}
        </button>
      </motion.div>
    </motion.div>
  );
}