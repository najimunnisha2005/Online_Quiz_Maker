import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getCurrentUser, type User } from "./store";

type Ctx = { user: User | null; refresh: () => void; };
const AuthCtx = createContext<Ctx>({ user: null, refresh: () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const refresh = () => setUser(getCurrentUser());
  useEffect(() => {
    refresh();
    setReady(true);
    const onStorage = () => refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("qn:userchange", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("qn:userchange", onStorage);
    };
  }, []);
  if (!ready) return null;
  return <AuthCtx.Provider value={{ user, refresh }}>{children}</AuthCtx.Provider>;
}

export const useAuth = () => useContext(AuthCtx);
