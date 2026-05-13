import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Flame, Trophy, Zap, Brain, Target, ArrowRight, Activity, Award, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { getQuizzes, getUsers, levelBounds } from "@/lib/store";
import { useEffect, useMemo, useState } from "react";

export const Route = createFileRoute("/app/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — QuizNova" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  const quizzes = useMemo(() => getQuizzes(), []);
  if (!user) return null;
  const { level, current, next } = levelBounds(user.xp);
  const xpIntoLevel = user.xp - current;
  const xpRange = next - current;
  const xpProgress = Math.min(100, (xpIntoLevel / xpRange) * 100);
  const recent = [...user.history].reverse().slice(0, 6);
  const accuracy = user.history.length
    ? Math.round((user.history.reduce((s, h) => s + h.score / h.total, 0) / user.history.length) * 100) : 0;
  const bestScore = user.history.length
    ? Math.max(...user.history.map(h => Math.round((h.score / h.total) * 100))) : 0;
  const rank = useMemo(() => {
    const sorted = [...getUsers()].sort((a, b) => b.xp - a.xp);
    return sorted.findIndex(u => u.id === user.id) + 1;
  }, [user.id, user.xp]);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {/* Welcome */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <p className="text-sm text-muted-foreground">Welcome back,</p>
        <h1 className="text-3xl font-bold md:text-4xl">Hey <span className="gradient-text neon-text">{user.username}</span> 👋</h1>
        <p className="mt-1 text-sm text-muted-foreground">Your nova is glowing brighter today.</p>
      </motion.div>

      {/* Stat tiles */}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        {[
          { i: Zap, l: "Total XP", v: <Counter value={user.xp} /> },
          { i: Trophy, l: "Level", v: `Lv ${level}` },
          { i: CheckCircle2, l: "Completed", v: <Counter value={user.completed.length} /> },
          { i: Activity, l: "Attempts", v: <Counter value={user.history.length} /> },
          { i: Target, l: "Avg Accuracy", v: `${accuracy}%` },
          { i: Award, l: "Best Score", v: `${bestScore}%` },
        ].map((s, i) => (
          <motion.div key={s.l} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            className="glass rounded-2xl p-5 hover:neon-border transition">
            <div className="flex items-center justify-between">
              <s.i className="h-5 w-5 text-[var(--neon)]" />
            </div>
            <p className="mt-3 text-2xl font-bold">{s.v}</p>
            <p className="text-xs text-muted-foreground">{s.l}</p>
          </motion.div>
        ))}
      </div>

      {/* Level progression */}
      <div className="grid gap-5 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Progression</p>
              <h2 className="mt-1 text-xl font-semibold">Level {level} → Level {level + 1}</h2>
            </div>
            <span className="rounded-full glass px-3 py-1 text-xs">{xpIntoLevel} / {xpRange} XP</span>
          </div>
          <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-white/5">
            <motion.div initial={{ width: 0 }} animate={{ width: `${xpProgress}%` }} transition={{ duration: 1, ease: "easeOut" }}
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 neon-glow" />
          </div>
          <p className="mt-3 text-xs text-muted-foreground">Earn {xpRange - xpIntoLevel} more XP to reach Lv {level + 1} — keep playing.</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <MiniStat label="Quizzes done" value={user.completed.length} />
            <MiniStat label="Total attempts" value={user.history.length} />
            <MiniStat label="Global rank" value={rank ? `#${rank}` : "—"} />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-3xl p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400/30 to-red-500/30 neon-border">
              <Flame className="h-6 w-6 text-orange-300" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Daily streak</p>
              <p className="text-2xl font-bold">{user.streak} days</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1.5">
            {Array.from({ length: 14 }).map((_, i) => (
              <div key={i} className={`h-7 rounded-md ${i < user.streak ? "bg-gradient-to-br from-cyan-400 to-blue-500 neon-glow" : "bg-white/5"}`} />
            ))}
          </div>
          <Link to="/app/discover" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl btn-neon py-2.5 text-sm font-semibold">
            Continue streak <ArrowRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </div>

      {/* Recent activity & recommended */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <div className="mb-4 flex items-center gap-2"><Activity className="h-5 w-5 text-[var(--neon)]" /><h3 className="text-lg font-semibold">Recent activity</h3></div>
          {recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">No quizzes played yet. <Link to="/app/discover" className="text-[var(--neon)]">Start one</Link>.</p>
          ) : (
            <ul className="space-y-2">
              {recent.map((h, i) => {
                const q = quizzes.find(x => x.id === h.quizId);
                const pct = Math.round((h.score / h.total) * 100);
                return (
                  <motion.li key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                    className="rounded-xl bg-white/5 px-4 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">Completed {q?.title ?? "Unknown quiz"}</p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          {q?.category && <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium">{q.category}</span>}
                          <span>{new Date(h.date).toLocaleString()}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className={`block rounded-full px-3 py-1 text-xs font-semibold ${pct === 100 ? "bg-green-400/20 text-green-300" : pct >= 60 ? "bg-cyan-400/15 text-cyan-200" : "bg-orange-400/15 text-orange-200"}`}>
                          {pct}%
                        </span>
                        <span className="mt-1 inline-block text-[11px] font-bold text-[var(--neon)]">+{h.xpEarned ?? 0} XP</span>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="glass rounded-3xl p-6">
          <div className="mb-4 flex items-center gap-2"><Brain className="h-5 w-5 text-[var(--neon)]" /><h3 className="text-lg font-semibold">Recommended quizzes</h3></div>
          <ul className="space-y-2">
            {quizzes.slice(0, 4).map(q => (
              <li key={q.id}>
                <Link to="/app/quiz/$id" params={{ id: q.id }} className="flex items-center justify-between rounded-xl bg-white/5 px-4 py-3 transition hover:bg-white/10">
                  <div>
                    <p className="text-sm font-medium">{q.title}</p>
                    <p className="text-xs text-muted-foreground">{q.category} · {q.duration}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[var(--neon)]" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-white/5 p-4">
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function Counter({ value, duration = 800 }: { value: number; duration?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const start = performance.now();
    const from = 0;
    const to = value;
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      setN(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  return <>{n.toLocaleString()}</>;
}
