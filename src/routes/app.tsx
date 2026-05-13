import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { AppSidebar } from "@/components/AppSidebar";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/app")({
  component: AppLayout,
});

function AppLayout() {
  const { user } = useAuth();
  const nav = useNavigate();
  useEffect(() => { if (!user) nav({ to: "/login" }); }, [user, nav]);
  if (!user) return null;
  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed inset-0 grid-bg opacity-30" />
      <div className="pointer-events-none fixed -left-40 top-20 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl blob" />
      <div className="pointer-events-none fixed -right-40 bottom-20 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl blob" style={{ animationDelay: "-5s" }} />
      <div className="relative flex min-h-screen w-full">
        <AppSidebar />
        <main className="flex-1 px-5 py-8 lg:px-10"><Outlet /></main>
      </div>
    </div>
  );
}
