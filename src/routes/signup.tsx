import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Lock, User, ArrowRight, AlertCircle, KeyRound } from "lucide-react";
import { Particles } from "@/components/Particles";
import { Logo } from "@/components/Logo";
import { signup } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — QuizNova" }, { name: "description", content: "Create your free QuizNova account." }] }),
  component: SignupPage,
});

function SignupPage() {
  const nav = useNavigate();
  const { refresh } = useAuth();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [err, setErr] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (password !== confirm) { setErr("Passwords don't match"); return; }
    const r = signup(username.trim(), email.trim(), password);
    if (!r.ok) { setErr(r.error); return; }
    refresh();
    nav({ to: "/app/dashboard" });
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="absolute inset-0"><Particles density={50} /></div>
      <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-cyan-500/30 blur-3xl blob" />
      <div className="absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl blob" style={{ animationDelay: "-3s" }} />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative w-full max-w-md">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <div className="glass-strong neon-border rounded-3xl p-8">
          <h1 className="text-2xl font-bold">Create your nova</h1>
          <p className="mt-1 text-sm text-muted-foreground">Join the platform. Earn XP. Conquer quizzes.</p>
          {err && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><span>{err}</span>
            </div>
          )}
          <form onSubmit={submit} className="mt-6 space-y-4">
            <Field icon={User} type="text" placeholder="Username" value={username} onChange={setUsername} />
            <Field icon={Mail} type="email" placeholder="Email" value={email} onChange={setEmail} />
            <Field icon={Lock} type="password" placeholder="Password (6+ chars)" value={password} onChange={setPassword} />
            <Field icon={KeyRound} type="password" placeholder="Confirm password" value={confirm} onChange={setConfirm} />
            <button type="submit" className="group flex w-full items-center justify-center gap-2 rounded-xl btn-neon py-3 text-sm font-semibold">
              Launch account <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Have an account? <Link to="/login" className="font-semibold text-[var(--neon)] hover:underline">Log in</Link>
          </p>
        </div>
        <p className="mt-4 text-center text-xs text-muted-foreground"><Link to="/" className="hover:text-foreground">← Back to home</Link></p>
      </motion.div>
    </div>
  );
}

function Field({ icon: Icon, ...p }: { icon: React.ComponentType<{className?:string}>; type: string; placeholder: string; value: string; onChange: (v:string)=>void; }) {
  return (
    <label className="group relative block">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition group-focus-within:text-[var(--neon)]" />
      <input type={p.type} required value={p.value} placeholder={p.placeholder} onChange={e => p.onChange(e.target.value)}
        className="w-full rounded-xl bg-white/5 border border-white/10 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[var(--neon)] focus:bg-white/10" />
    </label>
  );
}
