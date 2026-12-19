"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, setToken, getToken } from "@/lib/api";
import type { Role } from "@/lib/roles";
import type { Ref } from "@/lib/types";

// ---------------- Theme: dark | light | system ----------------
export type ThemeChoice = "dark" | "light" | "system";
const ThemeCtx = createContext<{ choice: ThemeChoice; resolved: "dark" | "light"; setChoice: (c: ThemeChoice) => void }>({
  choice: "system", resolved: "dark", setChoice: () => {},
});
export const useTheme = () => useContext(ThemeCtx);

/** Runs before paint (inline in <head>) so the page never flashes the wrong theme. */
export const themeScript = `(function(){try{var c=localStorage.getItem('hrms_theme')||'system';var d=c==='dark'||(c==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);var e=document.documentElement;e.classList.remove('dark','light');e.classList.add(d?'dark':'light');}catch(_){}})()`;

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [choice, setChoiceState] = useState<ThemeChoice>("system");
  const [resolved, setResolved] = useState<"dark" | "light">("dark");

  useEffect(() => { setChoiceState((localStorage.getItem("hrms_theme") as ThemeChoice) || "system"); }, []);
  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const r = choice === "system" ? (mq.matches ? "dark" : "light") : choice;
      document.documentElement.classList.remove("dark", "light");
      document.documentElement.classList.add(r);
      setResolved(r);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [choice]);

  const setChoice = (c: ThemeChoice) => { localStorage.setItem("hrms_theme", c); setChoiceState(c); };
  return <ThemeCtx.Provider value={{ choice, resolved, setChoice }}>{children}</ThemeCtx.Provider>;
}

// ---------------- Auth ----------------
const USER_KEY = "hrms_user";
export type User = { _id: string; name: string; email: string; role: Role; company?: string; phone?: string; photo?: string; employee?: (Ref & { photo?: string; dept?: string }) | null };
type AuthState = { user: User | null; ready: boolean; login: (email: string, password: string) => Promise<void>; logout: () => void; refresh: () => void };
const AuthCtx = createContext<AuthState>({ user: null, ready: false, login: async () => {}, logout: () => {}, refresh: () => {} });
export const useAuth = () => useContext(AuthCtx);

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  // Keep a copy of the user so the app shows instantly on reload; verified with the server in the background.
  const setUser = useCallback((u: User | null) => {
    setUserState(u);
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u)); else localStorage.removeItem(USER_KEY);
  }, []);

  const refresh = useCallback(() => {
    if (!getToken()) { setUser(null); setReady(true); return; }
    try {
      const cached = localStorage.getItem(USER_KEY);
      if (cached) { setUserState(JSON.parse(cached)); setReady(true); }
    } catch { /* ignore bad cache */ }
    api<User>("/auth/me").then(setUser).catch(() => setUser(null)).finally(() => setReady(true));
  }, [setUser]);
  useEffect(refresh, [refresh]);

  const login = async (email: string, password: string) => {
    const r = await api<{ token: string; user: User }>("/auth/login", "POST", { email, password });
    setToken(r.token);
    setUser(r.user);
  };
  const logout = () => { setToken(null); setUser(null); location.href = "/login"; };
  return <AuthCtx.Provider value={{ user, ready, login, logout, refresh }}>{children}</AuthCtx.Provider>;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  return <ThemeProvider><AuthProvider>{children}</AuthProvider></ThemeProvider>;
}
