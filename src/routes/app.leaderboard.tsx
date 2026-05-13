import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Trophy, Crown, Medal } from "lucide-react";
import { getUsers } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";
import { useMemo } from "react";

export const Route = createFileRoute("/app/leaderboard")({
  head: () => ({ meta: [{ title: "Leaderboard — QuizNova" }] }),
  component: Leaderboard,
});

function Leaderboard() {
  const { user } = useAuth();
  const ranked = useMemo(() => [...getUsers()].sort((a,b) => b.xp - a.xp), [user?.xp]);
  const top3 = ranked.slice(0, 3);
  const rest = ranked.slice(3);
  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <div>
        <h1 className="text-3xl font-bold md:text-4xl">Global <span className="gradient-text neon-text">Leaderboard</span></h1>
        <p className="mt-1 text-sm text-muted-foreground">XP rules. Climb to the top of the nova.</p>
      </div>

      {/* Podium */}
      <div className="grid gap-4 md:grid-cols-3">
        {[1, 0, 2].map(idx => {
          const u = top3[idx]; if (!u) return <div key={idx} />;
          const rank = idx + 1;
          const colors = ["from-amber-300/30 to-yellow-500/30", "from-slate-200/30 to-slate-400/30", "from-orange-400/30 to-red-500/30"];
          const heights = ["md:translate-y-0", "md:-translate-y-6", "md:translate-y-4"];
          return (
            <motion.div key={u.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
              className={`glass-strong neon-border rounded-3xl p-6 text-center ${heights[idx]}`}>
              <div className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${colors[idx]} text-3xl`}>
                {u.avatar}
              </div>
              <div className="inline-flex items-center gap-1 rounded-full glass px-3 py-1 text-xs font-bold">
                {rank === 1 ? <><Crown className="h-3 w-3 text-amber-300" /> Champion</> : <><Medal className="h-3 w-3" /> Rank #{rank}</>}
              </div>
              <p className="mt-3 text-lg font-semibold">{u.username}</p>
              <p className="text-xs text-muted-foreground">Lv {u.level}</p>
              <p className="mt-2 text-2xl font-bold gradient-text neon-text">{u.xp.toLocaleString()} XP</p>
            </motion.div>
          );
        })}
      </div>

      {/* Rest */}
      <div className="glass rounded-3xl">
        {rest.length === 0 && top3.length < 4 && <p className="p-10 text-center text-sm text-muted-foreground">More learners coming online...</p>}
        <ul className="divide-y divide-white/5">
          {rest.map((u, i) => (
            <li key={u.id} className={`flex items-center gap-4 p-4 ${u.id === user?.id ? "bg-cyan-500/5" : ""}`}>
              <span className="w-8 text-center text-sm font-bold text-muted-foreground">#{i + 4}</span>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-xl">{u.avatar}</div>
              <div className="flex-1 min-w-0">
                <p className="truncate text-sm font-semibold">{u.username} {u.id === user?.id && <span className="ml-2 text-[10px] uppercase text-[var(--neon)]">you</span>}</p>
                <p className="text-xs text-muted-foreground">Lv {u.level} · {u.completed.length} quizzes</p>
              </div>
              <span className="rounded-full glass px-3 py-1 text-xs font-bold"><Trophy className="mr-1 inline h-3 w-3 text-[var(--neon)]" />{u.xp} XP</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
