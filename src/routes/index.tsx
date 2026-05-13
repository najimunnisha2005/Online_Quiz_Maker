import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Brain, Rocket, Trophy, Sparkles, Shield, Zap, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Particles } from "@/components/Particles";
import { Logo } from "@/components/Logo";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "QuizNova — Learn at the Speed of Light" },
      { name: "description", content: "QuizNova is a futuristic AI-powered learning and quiz platform with neon dashboards, XP rewards, and infinite knowledge." },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { user } = useAuth();
  const ctaTo = user ? "/app/dashboard" : "/signup";
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Header */}
      <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a href="#features" className="hover:text-foreground transition">Features</a>
          <a href="#stats" className="hover:text-foreground transition">Impact</a>
          <a href="#testimonials" className="hover:text-foreground transition">Voices</a>
          <a href="#faq" className="hover:text-foreground transition">FAQ</a>
        </nav>
        <div className="flex items-center gap-2">
          {user ? (
            <Link to="/app/dashboard" className="rounded-xl btn-neon px-4 py-2 text-sm font-semibold">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="hidden rounded-xl px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground sm:inline-flex">Log in</Link>
              <Link to="/signup" className="rounded-xl btn-neon px-4 py-2 text-sm font-semibold">Sign up</Link>
            </>
          )}
        </div>
      </header>

      {/* HERO */}
      <section className="relative">
        <div className="absolute inset-0 grid-bg opacity-40" />
        <div className="absolute inset-0"><Particles density={70} /></div>
        <div className="absolute -left-40 top-20 h-96 w-96 rounded-full bg-cyan-500/30 blur-3xl blob" />
        <div className="absolute -right-40 top-40 h-96 w-96 rounded-full bg-blue-600/30 blur-3xl blob" style={{ animationDelay: "-4s" }} />

        <div className="relative mx-auto max-w-7xl px-6 pb-32 pt-20 text-center">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs">
            <Sparkles className="h-3.5 w-3.5 text-[var(--neon)]" />
            <span className="text-muted-foreground">The next-generation quiz universe</span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}
            className="mx-auto max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
            Learn at the <span className="gradient-text neon-text">speed of light</span>
          </motion.h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Build, share and conquer quizzes inside a neon-lit dashboard. Earn XP, climb the leaderboard, and turn knowledge into a superpower.
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link to={ctaTo} className="group inline-flex items-center gap-2 rounded-2xl btn-neon px-7 py-3.5 text-sm font-semibold">
              Start Learning <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link to={user ? "/app/create" : "/signup"} className="inline-flex items-center gap-2 rounded-2xl glass px-7 py-3.5 text-sm font-semibold hover:neon-border transition">
              <Rocket className="h-4 w-4" /> Create Quiz
            </Link>
          </motion.div>

          {/* Floating preview card */}
          <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8 }}
            className="relative mx-auto mt-20 max-w-4xl">
            <div className="glass-strong neon-border rounded-3xl p-2 shadow-2xl">
              <div className="rounded-2xl bg-gradient-to-br from-[oklch(0.22_0.05_260)] to-[oklch(0.18_0.04_260)] p-6 text-left">
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-red-400/60" />
                    <div className="h-2 w-2 rounded-full bg-yellow-400/60" />
                    <div className="h-2 w-2 rounded-full bg-green-400/60" />
                  </div>
                  <div className="text-xs text-muted-foreground">quiznova.app/dashboard</div>
                </div>
                <div className="grid gap-4 md:grid-cols-3">
                  {[
                    { label: "Total XP", value: "12,480", icon: Zap },
                    { label: "Quizzes", value: "47", icon: Brain },
                    { label: "Rank", value: "#3", icon: Trophy },
                  ].map(s => (
                    <div key={s.label} className="glass rounded-2xl p-4">
                      <s.icon className="mb-2 h-5 w-5 text-[var(--neon)]" />
                      <p className="text-2xl font-bold">{s.value}</p>
                      <p className="text-xs text-muted-foreground">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative mx-auto max-w-7xl px-6 py-24">
        <div className="mb-14 text-center">
          <p className="text-sm font-medium text-[var(--neon)]">FEATURES</p>
          <h2 className="mt-2 text-4xl font-bold md:text-5xl">A platform forged in neon</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            { icon: Brain, t: "Adaptive Quizzes", d: "Six handcrafted quiz tracks plus your own custom creations, all in one place." },
            { icon: Zap, t: "XP & Levels", d: "Every correct answer fuels your XP meter and unlocks higher dashboard tiers." },
            { icon: Trophy, t: "Live Leaderboard", d: "Climb the global ranking and watch your name glow above the rest." },
            { icon: Rocket, t: "Quiz Studio", d: "Compose questions, set timers, choose categories. Ship a quiz in 60 seconds." },
            { icon: Shield, t: "Local-First", d: "Your data lives on your device. Zero servers, zero tracking, infinite control." },
            { icon: Sparkles, t: "Cinematic UI", d: "Glassmorphism, particles and neon glow at 60fps on every screen size." },
          ].map((f, i) => (
            <motion.div key={f.t} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
              className="group glass relative overflow-hidden rounded-3xl p-6 transition hover:neon-border">
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-cyan-500/20 blur-3xl opacity-0 group-hover:opacity-100 transition" />
              <div className="relative">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/20 to-blue-500/20 neon-border">
                  <f.icon className="h-5 w-5 text-[var(--neon)]" />
                </div>
                <h3 className="text-lg font-semibold">{f.t}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.d}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* STATS */}
      <section id="stats" className="relative mx-auto max-w-7xl px-6 py-20">
        <div className="glass-strong neon-border grid gap-8 rounded-3xl p-10 md:grid-cols-4">
          {[
            { v: "120K+", l: "Quizzes played" },
            { v: "48K", l: "Active learners" },
            { v: "98%", l: "Completion rate" },
            { v: "4.9★", l: "User rating" },
          ].map(s => (
            <div key={s.l} className="text-center">
              <p className="text-4xl font-bold gradient-text neon-text md:text-5xl">{s.v}</p>
              <p className="mt-2 text-sm text-muted-foreground">{s.l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="relative mx-auto max-w-7xl px-6 py-24">
        <div className="mb-14 text-center">
          <p className="text-sm font-medium text-[var(--neon)]">VOICES</p>
          <h2 className="mt-2 text-4xl font-bold md:text-5xl">Loved by curious minds</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { n: "Aria Chen", r: "Product Designer", q: "QuizNova feels like stepping inside a sci-fi movie. The XP loop keeps me sharp every morning." },
            { n: "Marcus Vale", r: "ML Engineer", q: "Built an entire onboarding quiz for my team in 4 minutes. The studio is ridiculously smooth." },
            { n: "Lena Park", r: "Founder", q: "Finally a learning tool that respects design. The neon dashboard is genuinely beautiful." },
          ].map((t, i) => (
            <motion.div key={t.n} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="glass rounded-3xl p-6">
              <p className="text-sm leading-relaxed">"{t.q}"</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-400/30 to-blue-500/30 font-semibold">{t.n[0]}</div>
                <div>
                  <p className="text-sm font-semibold">{t.n}</p>
                  <p className="text-xs text-muted-foreground">{t.r}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="relative mx-auto max-w-3xl px-6 py-24">
        <div className="mb-12 text-center">
          <p className="text-sm font-medium text-[var(--neon)]">FAQ</p>
          <h2 className="mt-2 text-4xl font-bold">Questions, answered</h2>
        </div>
        <div className="space-y-3">
          {[
            { q: "Do I need an account?", a: "Yes — sign up with an email and password to save your XP, quizzes and progress locally on your device." },
            { q: "Where is my data stored?", a: "Everything stays in your browser via secure localStorage. No servers, no tracking." },
            { q: "Can I create my own quizzes?", a: "Absolutely. The Quiz Studio lets you add titles, categories, timers and unlimited questions." },
            { q: "Is QuizNova free?", a: "Yes — every feature is free in this preview release." },
          ].map(f => <FAQItem key={f.q} q={f.q} a={f.a} />)}
        </div>
      </section>

      {/* CTA */}
      <section className="relative mx-auto max-w-7xl px-6 pb-24">
        <div className="glass-strong neon-border relative overflow-hidden rounded-3xl p-12 text-center">
          <div className="absolute inset-0 grid-bg opacity-30" />
          <div className="relative">
            <h2 className="text-4xl font-bold md:text-5xl">Step into the <span className="gradient-text">quiz universe</span></h2>
            <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Free to use. No credit card. Start earning XP in 30 seconds.</p>
            <Link to={ctaTo} className="mt-8 inline-flex items-center gap-2 rounded-2xl btn-neon px-7 py-3.5 text-sm font-semibold">
              Launch QuizNova <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/5 py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} QuizNova. Crafted in the neon.
      </footer>
    </div>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="glass rounded-2xl">
      <button onClick={() => setOpen(o => !o)} className="flex w-full items-center justify-between px-5 py-4 text-left">
        <span className="font-medium">{q}</span>
        <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180 text-[var(--neon)]" : ""}`} />
      </button>
      {open && <div className="px-5 pb-4 text-sm text-muted-foreground">{a}</div>}
    </div>
  );
}
