"use client";

import React, { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

const authorizedAccounts = [
  { label: "Admin (Kaira Sharma)", email: "admin@atomberg.com", password: "atom2025" },
  { label: "Manager (Vikram Shah)", email: "manager@atomberg.com", password: "manager2025" },
  { label: "Employee (Aisha Khan)", email: "employee@atomberg.com", password: "employee2025" },
  { label: "Dev (Rajesh Patel)", email: "dev@atomberg.com", password: "dev2025" },
  { label: "Sales (Priya Singh)", email: "sales@atomberg.com", password: "sales2025" },
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const errorMessage = params.get("error");
    if (errorMessage) {
      setError(errorMessage.replace(/_/g, " "));
    }
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    setLoading(true);
    const result = await signIn("credentials", {
      redirect: false,
      email,
      password,
    });
    setLoading(false);

    if (result?.error) {
      setError(result.error);
      return;
    }
    router.push("/");
  };

  const handleQuickFill = async (acc: { label: string; email: string; password: string }, autoSign = true) => {
    setError("");
    setMessage(`Filling ${acc.label}...`);
    setEmail(acc.email);
    setPassword(acc.password);

    if (!autoSign) return;
    setLoading(true);
    const result = await signIn("credentials", { redirect: false, email: acc.email, password: acc.password });
    setLoading(false);
    if (result?.error) {
      setError(result.error);
      return;
    }
    router.push("/");
  };

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[#030712] text-white">
      <div className="w-full max-w-2xl rounded-[2.5rem] border border-white/10 bg-white/5 p-10 backdrop-blur-3xl shadow-2xl grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h1 className="text-5xl font-black tracking-tighter mb-2">ATOM<span className="text-orange-500">QUEST</span></h1>
          <p className="text-slate-400 mb-6">Enter your Atomberg credentials to continue.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="text-xs uppercase tracking-[0.3em] text-slate-400">Email</label>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-4 text-white outline-none focus:border-orange-500"
                placeholder="you@atomberg.com"
                required
                suppressHydrationWarning
              />
            </div>

            <div>
              <label className="text-xs uppercase tracking-[0.3em] text-slate-400">Password</label>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-white/10 bg-slate-950/70 px-4 py-4 text-white outline-none focus:border-orange-500"
                placeholder="Enter password"
                required
                suppressHydrationWarning
              />
            </div>

            {error && <p className="text-sm text-rose-400">{error}</p>}
            {message && <p className="text-sm text-slate-300">{message}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-3xl bg-orange-500 px-6 py-4 text-sm font-black uppercase tracking-widest text-white transition hover:bg-orange-600 disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>

        <div>
          <h2 className="text-sm uppercase tracking-[0.3em] text-slate-400 mb-4">Quick Sign-in</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {authorizedAccounts.map((acc) => (
              <button
                key={acc.email}
                onClick={() => handleQuickFill(acc, true)}
                className="text-left p-4 rounded-xl border border-white/6 bg-white/3 hover:bg-white/5 transition"
              >
                <div className="font-bold text-white">{acc.label}</div>
                <div className="text-xs text-slate-400">{acc.email}</div>
              </button>
            ))}
          </div>

          <div className="mt-6 text-xs text-slate-400">
            <p className="mb-2">Or fill credentials without auto-signing:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {authorizedAccounts.map((acc) => (
                <button key={acc.email} onClick={() => handleQuickFill(acc, false)} className="p-3 rounded-lg border border-white/6 bg-transparent hover:bg-white/3 transition text-slate-300 text-center">
                  Fill {acc.label.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
