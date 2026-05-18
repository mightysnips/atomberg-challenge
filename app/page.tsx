"use client"
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import GoalCard from "../components/GoalCard";
import AnalyticsDashboard from "../components/AnalyticsDashboard";
import GoalModal from "../components/GoalModal";
import { getGoals, deleteGoalAction, saveGoalToDB, updateGoalAction } from "./actions";
import confetti from "canvas-confetti";
import { Plus, Activity } from "lucide-react";
import NotificationsPanel from "../components/NotificationsPanel";
import ExportPdfButton from "../components/ExportPdfButton";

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
  userId: string;
  createdAt: Date;
};

type GoalForm = Partial<Goal> & {
  title: string;
  area: string;
  uom: string;
  weight: number;
  target_val: number;
  actual_val: number;
  status: string;
  isShared: boolean;
  userId?: string;
};

export default function Home() {
  const roles = ["Employee", "Manager", "Admin"] as const;
  const modes = ["setting", "tracking"] as const;
  const { data: session, status } = useSession();
  const router = useRouter();
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mode, setMode] = useState<(typeof modes)[number]>("setting");
  const [selectedGoal, setSelectedGoal] = useState<GoalForm | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const role = (session?.user?.role as (typeof roles)[number]) ?? "Employee";
  const userId = session?.user?.id;

  const loadData = async () => {
    if (!session) return;
    setLoading(true);
    const data = await getGoals(role === "Admin" ? undefined : userId, role);
    setGoals(data);
    setLoading(false);
  };

  useEffect(() => {
    if (status === "authenticated") loadData();
  }, [status, role, userId]);

  const totalWeight = useMemo(() => goals.reduce((sum, g) => sum + g.weight, 0), [goals]);
  const isValid = totalWeight === 100 && goals.length <= 8;

  const now = new Date();
  const quarter = Math.floor(now.getMonth() / 3) + 1;
  const quarterLabel = `Q${quarter} ${now.getFullYear()}`;

  const handleAddGoal = async () => {
    setLoading(true);
    setError("");
    if (!session) {
      setError("Please sign in before creating goals.");
      setLoading(false);
      return;
    }

    try {
      const newGoalData: GoalForm = {
        title: "New Strategic Objective",
        area: "Innovation",
        weight: 10,
        uom: "Percentage",
        target_val: 100,
        actual_val: 0,
        status: "Not Started",
        isShared: false,
        userId: userId,
      };
      await saveGoalToDB(newGoalData);
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors: ["#FF5722"] });
      setMessage("A demo goal was added. You can edit it by clicking the card.");
      await loadData();
    } catch (err) {
      console.error(err);
      setError("Unable to add the goal.");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateGoal = () => {
    setSelectedGoal(null);
    setIsModalOpen(true);
    setError("");
    setMessage("");
  };

  const handleOpenEditGoal = (goal: Goal) => {
    setSelectedGoal(goal);
    setIsModalOpen(true);
    setError("");
    setMessage("");
  };

  const handleSaveGoal = async (goalData: GoalForm) => {
    setLoading(true);
    setError("");
    if (!goalData.title.trim()) {
      setError("Goal title is required.");
      setLoading(false);
      return;
    }

    try {
      if (goalData.id) {
        await updateGoalAction(goalData.id, goalData);
        setMessage("Goal updated successfully.");
      } else {
        await saveGoalToDB({ ...goalData, userId });
        setMessage("Goal created successfully.");
      }

      setIsModalOpen(false);
      setSelectedGoal(null);
      await loadData();
    } catch (err) {
      console.error(err);
      setError("Unable to save the goal.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    setLoading(true);
    setError("");
    try {
      await deleteGoalAction(id);
      setMessage("Goal deleted successfully.");
      await loadData();
    } catch (err) {
      console.error(err);
      setError("Unable to delete the goal.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut({ redirect: false });
    router.push('/login');
  };

  if (status === "loading") {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <p className="text-slate-300">Verifying your session...</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="max-w-md w-full p-12 rounded-[3rem] bg-white/[0.03] border border-white/10 backdrop-blur-3xl text-center shadow-2xl">
          <h1 className="text-5xl font-black italic tracking-tighter text-white mb-2 leading-none">ATOM<span className="text-orange-500">QUEST</span></h1>
          <p className="text-slate-500 text-sm font-bold uppercase tracking-[0.4em] mb-10">Authorized access only</p>
          <p className="text-slate-400 mb-8">This prototype now requires an Atomberg email and password to enter.</p>
          <button onClick={() => router.push('/login')} className="w-full py-5 rounded-2xl bg-orange-500 text-white font-black uppercase tracking-widest text-xs hover:bg-orange-600 transition-all">
            Go to Login
          </button>
        </motion.div>
      </main>
    );
  }

  return (
    <main id="aq-root" className="p-8 md:p-16 max-w-7xl mx-auto min-h-screen relative">
      <button onClick={handleSignOut} className="fixed bottom-8 right-8 p-4 bg-white/5 hover:bg-rose-500/20 border border-white/10 rounded-full text-slate-500 transition-all z-50 backdrop-blur-md">
        Sign out
      </button>

      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-16">
        <div className="bg-white/5 p-6 rounded-[2.5rem] border border-white/10 backdrop-blur-md">
          <h2 className="text-sm uppercase tracking-[0.4em] text-slate-500 mb-3">Signed in as</h2>
          <p className="text-xl font-black text-white">{session.user?.name || session.user?.email}</p>
          <p className="text-xs uppercase tracking-[0.4em] font-bold text-orange-500 mt-2">{role}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-white/5 p-1 rounded-2xl border border-white/10 flex backdrop-blur-md">
          {modes.map((m) => (
            <button key={m} onClick={() => setMode(m)} className={`px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === m ? 'bg-orange-500 text-white' : 'text-slate-500'}`}>
              {m === 'setting' ? 'Goal Setting' : 'Quarterly Tracking'}
            </button>
          ))}
          </div>

          <div className="flex items-center gap-3">
            <ExportPdfButton goals={goals} userName={session?.user?.name ?? session?.user?.email ?? ''} quarterLabel={quarterLabel} />
            <NotificationsPanel goals={goals} totalWeight={totalWeight} />
          </div>
        </div>
      </div>

      {mode === 'tracking' ? (
        <div className="space-y-12">
          <div className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 backdrop-blur-3xl">
            <h1 className="text-4xl font-black uppercase tracking-tight text-white mb-4">Quarterly Tracking</h1>
            <p className="text-slate-400 leading-relaxed">
              This view lets you review how your goals are performing during the current quarter. It helps
              you compare actual progress to target values, identify goals that may need attention, and
              see team momentum over time.
            </p>
          </div>

          <AnalyticsDashboard goals={goals} isTeamView={role !== 'Employee'} />

          <div className="space-y-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.35em] text-slate-400 mb-2">Tracking View</p>
                <h2 className="text-3xl font-black text-white">Current quarter goal progress</h2>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5 text-slate-300">
                <p className="text-xs uppercase tracking-[0.35em] text-slate-500">Goals tracked</p>
                <p className="text-3xl font-black text-white">{goals.length}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <AnimatePresence mode="popLayout">
                {goals.map((goal) => (
                  <GoalCard
                    key={goal.id}
                    goal={goal}
                    mode="tracking"
                    onDelete={handleDeleteGoal}
                    onEdit={() => handleOpenEditGoal(goal)}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      ) : role === 'Admin' ? (
        <div className="space-y-12">
          <h1 className="text-7xl font-black italic tracking-tighter uppercase text-white leading-none">Control<span className="text-orange-500">.</span></h1>
          <AnalyticsDashboard goals={goals} />
        </div>
      ) : (
        <div className="space-y-12">
          <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 mb-20">
            <div>
              <h1 className="text-7xl font-black italic tracking-tighter uppercase text-white leading-none">
                Define<span className="text-orange-500">.</span>
              </h1>
              <p className="text-slate-500 font-medium uppercase tracking-[0.4em] text-[10px] mt-4 tracking-widest">Logged in as {role}</p>
            </div>

            <div className="bg-white/5 border border-white/10 p-6 rounded-[2.5rem] backdrop-blur-3xl min-w-[300px]">
              <div className="flex justify-between items-center mb-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Weightage Status</span>
                <span className={`text-2xl font-black ${totalWeight === 100 ? 'text-green-500' : 'text-orange-500'}`}>{totalWeight}%</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className={`h-full transition-all duration-700 ${totalWeight === 100 ? 'bg-green-500' : 'bg-orange-500'}`} style={{ width: `${Math.min(totalWeight, 100)}%` }} />
              </div>
              <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-slate-500">
                {isValid ? 'Balanced and ready' : 'Weightage needs refinement'}
              </p>
            </div>
          </header>

          <div className="mb-10 flex flex-col sm:flex-row gap-4 items-start">
            <button
              onClick={handleAddGoal}
              className="flex items-center gap-3 px-8 py-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl hover:bg-orange-500/20 transition-all group"
            >
              <Plus className="text-orange-500 group-hover:rotate-90 transition-transform" />
              <span className="text-xs font-black uppercase tracking-widest text-orange-500">Add New Goal to DB</span>
            </button>
            <button
              onClick={handleOpenCreateGoal}
              className="flex items-center gap-3 px-8 py-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all"
            >
              <Activity size={18} className="text-white" />
              <span className="text-xs font-black uppercase tracking-widest text-white">Create Custom Goal</span>
            </button>
          </div>

          {(message || error) && (
            <div className={`rounded-[2rem] p-5 ${error ? 'bg-rose-500/10 border-rose-500/20 text-rose-200' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-200'}`}>
              <p className="text-sm font-semibold">{error || message}</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence mode="popLayout">
              {goals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  mode={"setting"}
                  onDelete={handleDeleteGoal}
                  onEdit={() => handleOpenEditGoal(goal)}
                />
              ))}
            </AnimatePresence>

            {goals.length === 0 && !loading && (
              <div className="col-span-full py-20 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
                <p className="text-slate-600 font-bold uppercase tracking-[0.3em] text-xs">Database Empty // Add your first objective</p>
              </div>
            )}

            {loading && (
              <div className="col-span-full py-20 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
                <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-xs">Loading goals... please wait</p>
              </div>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>{isModalOpen && (
        <GoalModal
          key={selectedGoal?.id ?? 'create-goal'}
          goal={selectedGoal ?? undefined}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveGoal}
        />
      )}</AnimatePresence>
    </main>
  );
}
