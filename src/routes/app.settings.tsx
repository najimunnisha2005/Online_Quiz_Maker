import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Save, Bell, Palette } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { updateUser, getSettings, saveSettings } from "@/lib/store";

export const Route = createFileRoute("/app/settings")({
  head: () => ({ meta: [{ title: "Settings — QuizNova" }] }),
  component: SettingsPage,
});

const AVATARS = ["🚀","🤖","👾","🛸","🧠","⚡","🌌","🪐","💫","🔮","🎮","🛰"];

function SettingsPage() {
  const { user, refresh } = useAuth();
  const [username, setUsername] = useState(user?.username ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [avatar, setAvatar] = useState(user?.avatar ?? "🚀");
  const initial = getSettings();
  const [notif, setNotif] = useState(initial.notifications);
  const [theme, setTheme] = useState<"dark"|"light">(initial.theme);
  const [toast, setToast] = useState("");

  if (!user) return null;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({ username, email, avatar });
    saveSettings({ notifications: notif, theme });
    refresh();
    setToast("Settings saved");
    setTimeout(() => setToast(""), 1500);
  };

  return (
    <form onSubmit={save} className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold md:text-4xl"><span className="gradient-text">Settings</span></h1>
        <p className="mt-1 text-sm text-muted-foreground">Tune your account, avatar, and preferences.</p>
      </div>

      <section className="glass-strong rounded-3xl p-6 space-y-5">
        <h2 className="text-lg font-semibold">Profile</h2>
        <div>
          <p className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Avatar</p>
          <div className="flex flex-wrap gap-2">
            {AVATARS.map(a => (
              <button type="button" key={a} onClick={() => setAvatar(a)}
                className={`flex h-12 w-12 items-center justify-center rounded-xl text-2xl transition ${avatar === a ? "btn-neon neon-glow" : "glass hover:neon-border"}`}>
                {a}
              </button>
            ))}
          </div>
        </div>
        <Field label="Username" value={username} onChange={setUsername} />
        <Field label="Email" type="email" value={email} onChange={setEmail} />
        <div className="grid gap-3 sm:grid-cols-3 text-sm">
          <Stat label="Level" value={`Lv ${user.level}`} />
          <Stat label="Total XP" value={user.xp.toLocaleString()} />
          <Stat label="Joined" value={new Date(user.createdAt).toLocaleDateString()} />
        </div>
      </section>

      <section className="glass-strong rounded-3xl p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><Bell className="h-5 w-5 text-[var(--neon)]" /> Notifications</h2>
        <Toggle label="Enable in-app notifications" value={notif} onChange={setNotif} />
      </section>

      <section className="glass-strong rounded-3xl p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-semibold"><Palette className="h-5 w-5 text-[var(--neon)]" /> Theme</h2>
        <div className="flex gap-2">
          {(["dark","light"] as const).map(t => (
            <button type="button" key={t} onClick={() => setTheme(t)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold capitalize transition ${theme === t ? "btn-neon" : "glass hover:neon-border"}`}>
              {t}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">QuizNova is optimized for dark cosmic mode. Light mode coming soon.</p>
      </section>

      {toast && <div className="rounded-xl glass p-3 text-center text-sm">{toast}</div>}
      <button type="submit" className="flex w-full items-center justify-center gap-2 rounded-2xl btn-neon py-3.5 text-sm font-semibold">
        <Save className="h-4 w-4" /> Save settings
      </button>
    </form>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v:string)=>void; type?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</span>
      <input type={type} value={value} onChange={e => onChange(e.target.value)}
        className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm outline-none focus:border-[var(--neon)]" />
    </label>
  );
}
function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-white/5 p-4"><p className="font-bold">{value}</p><p className="text-xs text-muted-foreground">{label}</p></div>;
}
function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v:boolean)=>void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl bg-white/5 p-4">
      <span className="text-sm">{label}</span>
      <button type="button" onClick={() => onChange(!value)}
        className={`relative h-6 w-11 rounded-full transition ${value ? "bg-gradient-to-r from-cyan-400 to-blue-500 neon-glow" : "bg-white/15"}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${value ? "left-5" : "left-0.5"}`} />
      </button>
    </label>
  );
}
