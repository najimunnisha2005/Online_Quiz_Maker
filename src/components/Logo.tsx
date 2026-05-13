import { Link } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2 font-display ${className}`}>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 neon-glow">
        <Sparkles className="h-5 w-5 text-[oklch(0.15_0.04_260)]" strokeWidth={2.5} />
      </span>
      <span className="text-xl font-bold tracking-tight">
        Quiz<span className="gradient-text">Nova</span>
      </span>
    </Link>
  );
}
