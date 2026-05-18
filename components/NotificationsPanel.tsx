"use client"
import React, { useMemo, useState } from 'react';
import { Bell, X } from 'lucide-react';

export default function NotificationsPanel({ goals, totalWeight }: { goals: any[]; totalWeight: number }) {
  const [open, setOpen] = useState(false);
  const [readMap, setReadMap] = useState<Record<string, boolean>>({});

  const alerts = useMemo(() => {
    const items: { id: string; text: string; level: 'info'|'warning'|'danger' }[] = [];

    if (totalWeight !== 100) {
      items.push({ id: 'weight', text: `Weightage is ${totalWeight}%. Recommended total 100%.`, level: 'warning' });
    }

    goals.forEach((g: any) => {
      const progress = Math.min(Math.round(((g.actual_val || 0) / (g.target_val || 1)) * 100), 100);
      if (progress < 50 && g.status !== 'Completed') {
        items.push({ id: `low-${g.id}`, text: `"${g.title}" is at ${progress}% progress — needs attention.`, level: 'danger' });
      }
      if (g.status === 'At Risk') {
        items.push({ id: `risk-${g.id}`, text: `"${g.title}" marked At Risk.`, level: 'warning' });
      }
    });

    return items;
  }, [goals, totalWeight]);

  const unread = alerts.filter(a => !readMap[a.id]).length;

  const markAllRead = () => {
    const m: Record<string, boolean> = {};
    alerts.forEach(a => (m[a.id] = true));
    setReadMap(m);
  };

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="relative p-2 rounded-lg hover:bg-white/5">
        <Bell className="text-slate-200" />
        {unread > 0 && <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-0.5 rounded-full bg-rose-500 text-[10px] font-black">{unread}</span>}
      </button>

      {open && (
        <div className="absolute right-0 mt-3 w-[360px] bg-white/[0.03] border border-white/10 rounded-2xl p-4 z-40 backdrop-blur-2xl">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-black uppercase tracking-widest text-slate-300">Notifications</h4>
            <div className="flex items-center gap-2">
              <button onClick={markAllRead} className="text-xs text-slate-400 hover:text-white">Mark all read</button>
              <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-white/5"><X className="text-slate-400" size={14} /></button>
            </div>
          </div>

          <div className="max-h-64 overflow-auto space-y-3">
            {alerts.length === 0 && <p className="text-sm text-slate-400">No notifications</p>}
            {alerts.map(a => (
              <div key={a.id} className={`p-3 rounded-lg border ${readMap[a.id] ? 'border-white/5 bg-white/5' : 'border-white/10 bg-white/3'}`}>
                <p className="text-sm text-white">{a.text}</p>
                <p className="text-xs text-slate-400 mt-1">{a.level}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
