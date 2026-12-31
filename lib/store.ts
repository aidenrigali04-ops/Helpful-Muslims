"use client";
import { useSyncExternalStore } from "react";
import { RuleError, tick, type State } from "./domain.ts";
import { seed } from "./seed.ts";

const KEY = "helpful-demo-v1";
type Toast = { id: number; text: string; bad?: boolean };
let state: State | null = null;
let toasts: Toast[] = [];
let toastId = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function save(next: State) {
  state = next;
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode: keep going in memory */ }
  emit();
}
function read(): State | null {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return s && s.v === 1 ? s : null;
  } catch { return null; }
}
function load(): State {
  if (!state) state = read() ?? seed();
  return state;
}
let timer: ReturnType<typeof setInterval> | undefined;
function subscribe(f: () => void) {
  subs.add(f);
  if (subs.size === 1) {
    timer = setInterval(() => { const s = load(); const n = tick(s); if (n !== s) save(n); }, 1000);
    window.addEventListener("storage", sync);
  }
  return () => { subs.delete(f); if (!subs.size) { clearInterval(timer); window.removeEventListener("storage", sync); } };
}
const sync = (e: StorageEvent) => { if (e.key === KEY) { state = read() ?? seed(); emit(); } };

/** null during server render and first paint; the saved demo after that. */
export const useApp = () => useSyncExternalStore<State | null>(subscribe, load, () => null);
const NONE: Toast[] = [];
export const useToasts = () => useSyncExternalStore(subscribe, () => toasts, () => NONE);

export function toast(text: string, bad = false) {
  const t = { id: ++toastId, text, bad };
  toasts = [...toasts.slice(-2), t];
  emit();
  setTimeout(() => { toasts = toasts.filter((x) => x !== t); emit(); }, bad ? 6000 : 3800);
}
/** Apply a change. A broken rule becomes a message on screen and changes nothing. */
export function act(fn: (s: State) => State, ok?: string): boolean {
  try {
    save(fn(load()));
    if (ok) toast(ok);
    return true;
  } catch (e) {
    if (!(e instanceof RuleError)) throw e;
    toast(e.message, true);
    return false;
  }
}
export function reset() { save(seed()); toast("Demo reset to clean sample data."); }
