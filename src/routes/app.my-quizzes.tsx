import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2, Play, PlusCircle } from "lucide-react";
import { getCustomQuizzes, deleteQuiz } from "@/lib/store";

export const Route = createFileRoute("/app/my-quizzes")({
  head: () => ({ meta: [{ title: "My Quizzes — QuizNova" }] }),
  component: MyQuizzes,
});

function MyQuizzes() {
  const [quizzes, setQuizzes] = useState(() => getCustomQuizzes());
  const remove = (id: string) => { deleteQuiz(id); setQuizzes(getCustomQuizzes()); };
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-bold md:text-4xl">My <span className="gradient-text">quizzes</span></h1>
          <p className="mt-1 text-sm text-muted-foreground">Quizzes you've crafted. Total: {quizzes.length}</p>
        </div>
        <Link to="/app/create" className="inline-flex items-center gap-2 rounded-xl btn-neon px-4 py-2.5 text-sm font-semibold">
          <PlusCircle className="h-4 w-4" /> New
        </Link>
      </div>
      {quizzes.length === 0 ? (
        <div className="glass rounded-3xl p-16 text-center">
          <p className="text-muted-foreground">You haven't created any quiz yet.</p>
          <Link to="/app/create" className="mt-4 inline-flex items-center gap-2 rounded-xl btn-neon px-5 py-2.5 text-sm font-semibold">
            Create your first quiz
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {quizzes.map(q => (
            <div key={q.id} className="glass rounded-3xl p-6 hover:neon-border transition">
              <span className="text-[10px] uppercase tracking-wider text-[var(--neon)]">{q.category}</span>
              <h3 className="mt-2 text-lg font-semibold">{q.title}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{q.description}</p>
              <p className="mt-4 text-xs text-muted-foreground">{q.questions.length} questions · {q.duration}</p>
              <div className="mt-4 flex gap-2">
                <Link to="/app/quiz/$id" params={{ id: q.id }} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl btn-neon py-2 text-xs font-semibold">
                  <Play className="h-3.5 w-3.5" /> Play
                </Link>
                <button onClick={() => remove(q.id)} className="rounded-xl border border-white/10 p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
