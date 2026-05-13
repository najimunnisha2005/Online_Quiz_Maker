import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, Clock, Award, Play } from "lucide-react";
import { getQuizzes } from "@/lib/store";

export const Route = createFileRoute("/app/discover")({
  head: () => ({ meta: [{ title: "Discover — QuizNova" }] }),
  component: Discover,
});

function Discover() {
  const all = useMemo(() => getQuizzes(), []);
  const cats = useMemo(() => ["All", ...Array.from(new Set(all.map(q => q.category)))], [all]);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");

  const filtered = all.filter(x =>
    (cat === "All" || x.category === cat) &&
    (q === "" || x.title.toLowerCase().includes(q.toLowerCase()) || x.description.toLowerCase().includes(q.toLowerCase()))
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold md:text-4xl">Discover <span className="gradient-text">quests</span></h1>
        <p className="mt-1 text-sm text-muted-foreground">Curated quizzes across the new digital frontier.</p>
      </div>

      {/* Search + tabs */}
      <div className="space-y-4">
        <label className="group relative block max-w-xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground group-focus-within:text-[var(--neon)]" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search quizzes, topics, categories..."
            className="w-full rounded-2xl bg-white/5 border border-white/10 py-3.5 pl-11 pr-4 text-sm outline-none focus:border-[var(--neon)] focus:bg-white/10" />
        </label>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {cats.map(c => (
            <button key={c} onClick={() => setCat(c)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition ${cat === c ? "btn-neon" : "glass hover:neon-border"}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((quiz, i) => (
          <motion.div key={quiz.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            whileHover={{ y: -4 }} className="group glass relative overflow-hidden rounded-3xl p-6 transition hover:neon-border">
            <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full bg-cyan-500/20 blur-3xl opacity-0 transition group-hover:opacity-100" />
            <div className="relative">
              <span className="inline-block rounded-full glass px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--neon)]">
                {quiz.category}
              </span>
              <h3 className="mt-3 text-xl font-semibold">{quiz.title}</h3>
              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{quiz.description}</p>
              <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" /> {quiz.duration}</span>
                <span className="inline-flex items-center gap-1.5"><Award className="h-3.5 w-3.5 text-[var(--neon)]" /> {quiz.points} Points</span>
              </div>
              <Link to="/app/quiz/$id" params={{ id: quiz.id }}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl btn-neon py-2.5 text-sm font-semibold">
                <Play className="h-4 w-4" /> Start Quiz
              </Link>
            </div>
          </motion.div>
        ))}
      </div>
      {filtered.length === 0 && <p className="py-20 text-center text-muted-foreground">No quizzes match your search.</p>}
    </div>
  );
}
