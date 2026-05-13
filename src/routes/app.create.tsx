import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Save, CheckCircle2 } from "lucide-react";
import { saveQuiz, type Quiz, type QuizQuestion } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/app/create")({
  head: () => ({ meta: [{ title: "Create Quiz — QuizNova" }] }),
  component: CreateQuiz,
});

const CATS = ["Technology", "Artificial Intelligence", "Business", "Programming", "Development", "Cybersecurity", "Science", "Design", "General"];

function CreateQuiz() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState(CATS[0]);
  const [timer, setTimer] = useState(30);
  const [questions, setQuestions] = useState<QuizQuestion[]>([
    { id: crypto.randomUUID(), text: "", options: ["", "", "", ""], correct: 0 },
  ]);
  const [toast, setToast] = useState("");

  const addQuestion = () => setQuestions(q => [...q, { id: crypto.randomUUID(), text: "", options: ["","","",""], correct: 0 }]);
  const removeQuestion = (id: string) => setQuestions(q => q.length > 1 ? q.filter(x => x.id !== id) : q);
  const updateQ = (id: string, patch: Partial<QuizQuestion>) =>
    setQuestions(q => q.map(x => x.id === id ? { ...x, ...patch } : x));
  const updateOpt = (id: string, idx: number, val: string) =>
    setQuestions(q => q.map(x => x.id === id ? { ...x, options: x.options.map((o,i) => i===idx ? val : o) } : x));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!title.trim() || !desc.trim()) { setToast("Title and description required"); return; }
    if (questions.some(q => !q.text.trim() || q.options.some(o => !o.trim()))) { setToast("Fill all questions and options"); return; }
    const quiz: Quiz = {
      id: crypto.randomUUID(),
      title: title.trim(), description: desc.trim(), category, timer,
      points: questions.length * 2, duration: `${Math.max(1, Math.round(questions.length * timer / 60))} Minutes`,
      questions, authorId: user.id, authorName: user.username, createdAt: Date.now(),
    };
    saveQuiz(quiz);
    setToast("Quiz launched!");
    setTimeout(() => nav({ to: "/app/my-quizzes" }), 700);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold md:text-4xl">Create a <span className="gradient-text">quiz</span></h1>
        <p className="mt-1 text-sm text-muted-foreground">Compose questions, set the timer, ship it to your audience.</p>
      </div>

      <form onSubmit={submit} className="space-y-6">
        <div className="glass-strong rounded-3xl p-6 space-y-4">
          <Input label="Quiz title" value={title} onChange={setTitle} placeholder="e.g. Quantum Web Mastery" />
          <Textarea label="Description" value={desc} onChange={setDesc} placeholder="What will players learn?" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Category" value={category} onChange={setCategory} options={CATS} />
            <Select label="Timer (seconds per question)" value={String(timer)} onChange={v => setTimer(Number(v))} options={["15","20","30","45","60"]} />
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Questions ({questions.length})</h2>
            <button type="button" onClick={addQuestion} className="inline-flex items-center gap-2 rounded-xl glass px-4 py-2 text-xs font-semibold hover:neon-border">
              <Plus className="h-4 w-4" /> Add question
            </button>
          </div>

          <AnimatePresence>
            {questions.map((q, qi) => (
              <motion.div key={q.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                className="glass rounded-3xl p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <span className="rounded-lg btn-neon px-2.5 py-1 text-xs font-bold">Q{qi+1}</span>
                  <input value={q.text} onChange={e => updateQ(q.id, { text: e.target.value })} placeholder="Question text"
                    className="flex-1 rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm outline-none focus:border-[var(--neon)]" />
                  <button type="button" onClick={() => removeQuestion(q.id)} className="rounded-lg p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, i) => (
                    <label key={i} className={`flex items-center gap-3 rounded-xl border bg-white/5 px-3 py-2.5 text-sm transition cursor-pointer ${q.correct === i ? "border-[var(--neon)] bg-cyan-500/10" : "border-white/10 hover:border-white/20"}`}>
                      <input type="radio" name={`c-${q.id}`} checked={q.correct === i} onChange={() => updateQ(q.id, { correct: i })} className="sr-only" />
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${q.correct === i ? "border-[var(--neon)] bg-[var(--neon)] text-[oklch(0.15_0.04_260)]" : "border-white/30"}`}>
                        {q.correct === i && <CheckCircle2 className="h-3 w-3" />}
                      </span>
                      <input value={opt} onChange={e => updateOpt(q.id, i, e.target.value)} placeholder={`Option ${String.fromCharCode(65+i)}`}
                        className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground/60" />
                    </label>
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {toast && <div className="rounded-xl glass p-3 text-center text-sm">{toast}</div>}
        <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-2xl btn-neon py-3.5 text-sm font-semibold">
          <Save className="h-4 w-4" /> Save Quiz
        </button>
      </form>
    </div>
  );
}

function Input({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v:string)=>void; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm outline-none focus:border-[var(--neon)]" />
    </label>
  );
}
function Textarea({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v:string)=>void; placeholder?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      <textarea rows={3} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        className="w-full resize-none rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm outline-none focus:border-[var(--neon)]" />
    </label>
  );
}
function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v:string)=>void; options: string[] }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full rounded-xl bg-[oklch(0.22_0.05_260)] border border-white/10 px-4 py-2.5 text-sm outline-none focus:border-[var(--neon)]">
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
