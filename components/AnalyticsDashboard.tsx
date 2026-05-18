"use client"
import { motion } from "framer-motion";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  LineChart, Line, XAxis, Tooltip, PieChart, Pie, Cell
} from 'recharts';

type AnalyticsGoal = {
  status: string;
  area: string;
  target_val: number;
  actual_val: number;
  createdAt: Date;
};

const colorMap: Record<string, string> = {
  'Completed': '#4ade80',
  'On Track': '#FF5722',
  'At Risk': '#fbbf24',
  'Not Started': '#64748b',
};

export default function AnalyticsDashboard({ goals, isTeamView = false }: { goals: AnalyticsGoal[]; isTeamView?: boolean }) {
  const statusCounts = goals.reduce<Record<string, number>>((acc: Record<string, number>, goal: AnalyticsGoal) => {
    acc[goal.status] = (acc[goal.status] || 0) + 1;
    return acc;
  }, {});

  const areaData = Object.entries(goals.reduce<Record<string, number>>((acc: Record<string, number>, goal: AnalyticsGoal) => {
    acc[goal.area] = (acc[goal.area] || 0) + 1;
    return acc;
  }, {})).map(([subject, value]) => ({ subject, A: value * 20 }));

  const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value, color: colorMap[name] || '#60a5fa' }));

  const sectionLabel = isTeamView ? 'Team Coverage' : 'Personal Coverage';

  const lineData = goals
    .slice()
    .sort((a: AnalyticsGoal, b: AnalyticsGoal) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
    .map((goal: AnalyticsGoal, index: number) => ({
      name: `Goal ${index + 1}`,
      score: Math.min(Math.round((goal.actual_val / (goal.target_val || 1)) * 100), 150),
    }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
      <motion.div whileHover={{ scale: 1.02 }} className="p-8 rounded-[3rem] bg-white/[0.03] border border-white/10 backdrop-blur-3xl h-[400px]">
        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500 mb-8">{sectionLabel}</h3>
        <ResponsiveContainer width="100%" height="80%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={areaData.length ? areaData : [{ subject: 'No data', A: 1 }]}>
            <PolarGrid stroke="#ffffff10" />
            <PolarAngleAxis dataKey="subject" stroke="#64748b" fontSize={10} />
            <Radar name="Goals" dataKey="A" stroke="#FF5722" fill="#FF5722" fillOpacity={0.5} />
          </RadarChart>
        </ResponsiveContainer>
      </motion.div>

      <motion.div whileHover={{ scale: 1.02 }} className="p-8 rounded-[3rem] bg-white/[0.03] border border-white/10 backdrop-blur-3xl h-[400px]">
        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8">Overall Health</h3>
        <ResponsiveContainer width="100%" height="80%">
          <PieChart>
            <Pie data={pieData.length ? pieData : [{ name: 'No data', value: 1, color: '#64748b' }]} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
              {(pieData.length ? pieData : [{ name: 'No data', value: 1, color: '#64748b' }]).map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '12px' }} />
          </PieChart>
        </ResponsiveContainer>
      </motion.div>

      <motion.div whileHover={{ scale: 1.02 }} className="p-8 rounded-[3rem] bg-white/[0.03] border border-white/10 backdrop-blur-3xl h-[400px] lg:col-span-1">
        <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-8">Success Velocity</h3>
        <ResponsiveContainer width="100%" height="80%">
          <LineChart data={lineData.length ? lineData : [{ name: 'No data', score: 0 }]}>
            <XAxis dataKey="name" stroke="#475569" fontSize={10} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '12px' }} />
            <Line type="monotone" dataKey="score" stroke="#FF5722" strokeWidth={4} dot={{ fill: '#FF5722', r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
