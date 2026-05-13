import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { LayoutDashboard, Compass, PlusSquare, Library, Trophy, Settings, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Logo } from "./Logo";
import { logout } from "@/lib/store";
import { useAuth } from "@/lib/auth-context";

const items = [
  { to: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/app/discover", label: "Discover", icon: Compass },
  { to: "/app/create", label: "Create Quiz", icon: PlusSquare },
  { to: "/app/my-quizzes", label: "My Quizzes", icon: Library },
  { to: "/app/leaderboard", label: "Leaderboard", icon: Trophy },
  { to: "/app/settings", label: "Settings", icon: Settings },
] as const;

export function AppSidebar() {
  const path = useRouterState({ select: s => s.location.pathname });
  const nav = useNavigate();
  const { user, refresh } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); refresh(); nav({ to: "/" }); };

  const SidebarBody = (
    <div className="flex h-full flex-col gap-6 p-5">
      <Logo />
      {user && (
        <div className="glass rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/30 to-blue-500/30 text-2xl neon-border">{user.avatar}</div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.username}</p>
              <p className="text-xs text-muted-foreground">Lv {user.level} · {user.xp} XP</p>
            </div>
          </div>
        </div>
      )}
      <nav className="flex flex-1 flex-col gap-1">
        {items.map(it => {
          const active = path === it.to;
          return (
            <Link key={it.to} to={it.to} onClick={() => setMobileOpen(false)}
              className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all
                ${active ? "glass-strong neon-border text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-white/5"}`}>
              <it.icon className={`h-4.5 w-4.5 ${active ? "text-[var(--neon)]" : ""}`} size={18} />
              <span>{it.label}</span>
              {active && <motion.span layoutId="dot" className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--neon)] neon-glow" />}
            </Link>
          );
        })}
      </nav>
      <button onClick={handleLogout}
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition hover:text-destructive hover:bg-destructive/10">
        <LogOut size={18} /> Logout
      </button>
    </div>
  );

  return (
    <>
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-background/70 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Logo />
        <button onClick={() => setMobileOpen(true)} className="rounded-lg p-2 hover:bg-white/10"><Menu size={22} /></button>
      </div>

      {/* Desktop */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-white/10 bg-[oklch(0.18_0.04_260/0.6)] backdrop-blur-xl lg:block">
        {SidebarBody}
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden" />
            <motion.aside initial={{ x: -300 }} animate={{ x: 0 }} exit={{ x: -300 }} transition={{ type: "spring", damping: 24 }}
              className="fixed left-0 top-0 z-50 h-full w-72 border-r border-white/10 bg-[oklch(0.18_0.04_260/0.95)] backdrop-blur-xl lg:hidden">
              <button onClick={() => setMobileOpen(false)} className="absolute right-3 top-3 rounded-lg p-2 hover:bg-white/10"><X size={20} /></button>
              {SidebarBody}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
