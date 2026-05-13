import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, ArrowRight, ArrowLeft, Trophy, RotateCcw, Home, Check, X } from "lucide-react";
import { getQuizById, addXp, xpForScore } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/app/quiz/$id")({
  head: () => ({ meta: [{ title: "Quiz — QuizNova" }] }),
  component: PlayQuiz,
});

function PlayQuiz() {
  const { id } = Route.useParams();
  const nav = useNavigate();
  const { refresh } = useAuth();
  const quiz = useMemo(() => getQuizById(id), [id]);

  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() =>
    quiz ? Array(quiz.questions.length).fill(null) : []
  );
  const [time, setTime] = useState(quiz?.timer ?? 30);
  const [done, setDone] = useState(false);

  // countdown per question
  useEffect(() => {
    if (!quiz || done) return;
    if (time <= 0) {
      goNext();
      return;
    }
    const t = setTimeout(() => setTime((s) => s - 1), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time, done, quiz]);

  if (!quiz) {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <p className="text-muted-foreground">Quiz not found.</p>
        <Link to="/app/discover" className="mt-4 inline-block rounded-xl btn-neon px-4 py-2 text-sm font-semibold">
          Discover quizzes
        </Link>
      </div>
    );
  }

  const q = quiz.questions[idx];
  const progress = ((idx + (answers[idx] != null ? 1 : 0)) / quiz.questions.length) * 100;
  const score: number = answers.reduce<number>(
    (s, a, i) => s + (a === quiz.questions[i].correct ? 1 : 0),
    0
  );

  function choose(i: number) {
    if (done) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[idx] = i;
      return next;
    });
  }

  function goNext() {
    if (idx + 1 >= quiz!.questions.length) {
      finish();
      return;
    }
    setIdx((i) => i + 1);
    setTime(quiz!.timer);
  }

  function goPrev() {
    if (idx === 0) return;
    setIdx((i) => i - 1);
    setTime(quiz!.timer);
  }

  function finish() {
    const finalScore: number = answers.reduce<number>(
      (s, a, i) => s + (a === quiz!.questions[i].correct ? 1 : 0),
      0
    );
    const xp = xpForScore(finalScore, quiz!.questions.length);
    addXp(xp, quiz!.id, finalScore, quiz!.questions.length);
    refresh();
    setDone(true);
  }

  function restart() {
    setAnswers(Array(quiz!.questions.length).fill(null));
    setIdx(0);
    setTime(quiz!.timer);
    setDone(false);
  }

  if (done) {
    const total = quiz.questions.length;
    const pct = Math.round((score / total) * 100);
    const xp = xpForScore(score, total);
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-2xl items-center">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-strong neon-border w-full rounded-3xl p-10 text-center"
        >
          <Trophy className="mx-auto h-16 w-16 text-[var(--neon)]" />
          <h1 className="mt-4 text-3xl font-bold">Quiz Complete!</h1>
          <p className="mt-1 text-sm text-muted-foreground">{quiz.title}</p>
          <p className="mt-6 text-7xl font-bold gradient-text">{pct}%</p>
          <p className="mt-2 text-muted-foreground">
            {score} / {total} correct
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-sm">
            <span className="text-[var(--neon)] font-bold">+{xp} XP</span> earned
          </div>

          <div className="mt-8 grid gap-2 text-left">
            {quiz.questions.map((qq, i) => {
              const ok = answers[i] === qq.correct;
              return (
                <div
                  key={qq.id}
                  className={`flex items-start gap-3 rounded-xl border p-3 text-sm ${
                    ok ? "border-green-400/40 bg-green-400/5" : "border-destructive/40 bg-destructive/5"
                  }`}
                >
                  {ok ? (
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-400" />
                  ) : (
                    <X className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                  )}
                  <div>
                    <div className="font-medium">{qq.text}</div>
                    <div className="text-xs text-muted-foreground">
                      Correct: {qq.options[qq.correct]}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              onClick={restart}
              className="inline-flex items-center gap-2 rounded-xl glass px-5 py-2.5 text-sm font-semibold hover:neon-border"
            >
              <RotateCcw className="h-4 w-4" /> Play Again
            </button>
            <button
              onClick={() => nav({ to: "/app/dashboard" })}
              className="inline-flex items-center gap-2 rounded-xl btn-neon px-5 py-2.5 text-sm font-semibold"
            >
              <Home className="h-4 w-4" /> Back to Dashboard
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const selected = answers[idx];

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-[var(--neon)]">{quiz.category}</p>
          <h1 className="text-xl font-bold md:text-2xl">{quiz.title}</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full glass px-3 py-1 text-xs">
            Q {idx + 1}/{quiz.questions.length}
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              time <= 5 ? "bg-destructive/20 text-destructive" : "glass"
            }`}
          >
            <Clock className="h-3.5 w-3.5" /> {time}s
          </span>
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/5">
        <motion.div
          animate={{ width: `${progress}%` }}
          className="h-full bg-gradient-to-r from-cyan-400 to-blue-500"
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={q.id}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          className="glass-strong rounded-3xl p-6 md:p-8"
        >
          <h2 className="text-lg font-semibold md:text-2xl">{q.text}</h2>
          <div className="mt-6 grid gap-3">
            {q.options.map((opt, i) => {
              const isSelected = selected === i;
              return (
                <motion.button
                  key={i}
                  whileHover={{ x: 4 }}
                  onClick={() => choose(i)}
                  className={`group flex items-center justify-between rounded-2xl border p-4 text-left transition ${
                    isSelected
                      ? "border-[var(--neon)] bg-cyan-500/10"
                      : "border-white/10 bg-white/5 hover:border-[var(--neon)]/60"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold ${
                        isSelected ? "btn-neon" : "glass"
                      }`}
                    >
                      {String.fromCharCode(65 + i)}
                    </span>
                    <span className="text-sm font-medium">{opt}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              onClick={goPrev}
              disabled={idx === 0}
              className="inline-flex items-center gap-1.5 rounded-xl glass px-4 py-2 text-xs font-semibold disabled:opacity-30 hover:neon-border"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Previous
            </button>
            <span className="text-xs text-muted-foreground">
              Score: <span className="font-bold text-foreground">{score}</span>
            </span>
            {idx + 1 < quiz.questions.length ? (
              <button
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-xl btn-neon px-4 py-2 text-xs font-semibold"
              >
                Next <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <button
                onClick={finish}
                className="inline-flex items-center gap-1.5 rounded-xl btn-neon px-4 py-2 text-xs font-semibold"
              >
                Finish <Trophy className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
