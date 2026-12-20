"use client";
import { useCallback, useEffect, useState } from "react";

// Requests go to /backend on this site; next.config.ts forwards them to NEXT_PUBLIC_API_URL
// (Render by default, or http://localhost:5000/api for local work).
export const API_URL = "/backend";
const BACKEND_IS_LOCAL = (process.env.NEXT_PUBLIC_API_URL ?? "").includes("localhost");
const TOKEN_KEY = "hrms_token";
export const getToken = () => (typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY));
export const setToken = (t: string | null) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export async function api<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response | undefined;
  // Render's free server sleeps when idle; retry a few times while it wakes up
  for (let attempt = 0; attempt < 4 && !res; attempt++) {
    try {
      res = await fetch(API_URL + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
    } catch {
      if (attempt < 3) await new Promise(r => setTimeout(r, 4000));
    }
  }
  if (!res) throw new Error(BACKEND_IS_LOCAL
    ? "Backend is not running. Start it with: cd D:\\hrms_backend && npm run dev"
    : "Can't reach the server right now. It may be waking up, please try again in a moment.");
  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith("/auth/login")) {
    setToken(null);
    if (location.pathname !== "/login") location.href = "/login";
  }
  if (!res.ok) throw new Error(json.error ?? res.statusText);
  return json as T;
}

/** Loads `path` and gives back data, error and reload(). Pass null to skip loading. */
export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!path) return;
    let live = true;
    api<T>(path)
      .then(d => { if (live) { setData(d); setError(""); } })
      .catch(e => { if (live) setError(e.message); });
    return () => { live = false; };
  }, [path, tick]);
  const reload = useCallback(() => setTick(t => t + 1), []);
  return { data, error, reload };
}

/** Runs a change on the server, then calls `after`; shows an alert on failure. */
export async function act(p: Promise<unknown>, after?: () => void) {
  try { await p; after?.(); } catch (e) { alert((e as Error).message); }
}

/** Shrinks an image file to a square-ish JPEG data URL (keeps uploads small). */
export function resizeImage(file: File, max = 320): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
