"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Clock3, ListChecks, RotateCcw, SlidersHorizontal, Languages } from "lucide-react";
import { act, reset, toast, useApp, useToasts } from "@/lib/store";
import { DAY, find, offerProblem, tick, type Role, type State } from "@/lib/domain";
import { cx } from "./ui";

export const HOME: Record<Role, string> = { customer: "/app", worker: "/work", partner: "/partner", admin: "/admin" };
const ROLES: [Role, string][] = [["customer", "Customer"], ["worker", "Worker"], ["partner", "Partner"], ["admin", "Admin"]];

/** What the presenter should do next for the job on screen. */
function hint(s: State, path: string): string | null {
  const j = path.startsWith("/jobs/") ? s.jobs.find((x) => x.id === path.split("/")[2]) : null;
  if (!j) return null;
  const c = s.role === "customer", w = s.role === "worker";
  switch (j.status) {
    case "open": return j.funder ? (w ? "Accept this Community Job" : "Switch to Worker to accept it")
      : s.offers.some((o) => o.jobId === j.id && o.workerId === s.workerId) ? (c ? "Pick an offer and hire" : "Switch to Customer to hire") : w ? (offerProblem(find(s.workers, s.workerId), j, j.price) ? "Switch to Customer to see offers" : "Send an offer") : "Switch to Worker to send an offer";
    case "hired": return w ? "Start the job" : "Switch to Worker to start";
    case "in_progress": case "redo": return w ? "Mark it complete" : "Switch to Worker to finish";
    case "completed": return c ? "Release payment, or skip 24 hours" : "Skip 24 hours to release the payment";
    case "disputed": return s.role === "admin" ? "Settle the dispute" : "Switch to Admin to settle it";
    default: return null;
  }
}

export function DemoBar() {
  const s = useApp(), path = usePathname(), router = useRouter();
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [path]);
  if (!s) return null;
  const inApp = /^\/(app|work|partner|admin|jobs|post)(\/|$)/.test(path);
  const go = (role: Role) => {
    act((x) => ({ ...x, role }));
    if (!(path.startsWith("/jobs/") && role !== "partner")) router.push(HOME[role]);
  };
  const h = hint(s, path);
  const item = "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-start text-sm hover:bg-white/10";
  return (
    <aside aria-label="Demo controls" className="fixed inset-x-0 bottom-3 z-40 mx-auto flex w-fit max-w-[calc(100vw-1rem)] flex-col items-center gap-2 text-white">
      {h && <p className="rounded-full bg-sun px-3.5 py-1.5 text-xs font-semibold text-[#2b1d00] shadow-lg">Next: {h}</p>}
      {more && (
        <div className="w-72 rounded-2xl border border-white/10 bg-[#14161d] p-2 shadow-2xl">
          <button className={item} onClick={() => { act((x) => { const y = { ...x, skew: x.skew + DAY }; return tick(y); }); setMore(false); toast("Moved the demo clock forward 24 hours."); }}><Clock3 className="size-4" />Skip 24 hours</button>
          <button className={item} onClick={() => router.push("/rules")}><ListChecks className="size-4" />See every rule working</button>
          <button className={item} onClick={() => { const d = document.documentElement; d.dir = d.dir === "rtl" ? "ltr" : "rtl"; }}><Languages className="size-4" />Preview right-to-left layout</button>
          <button className={item} onClick={() => { reset(); setMore(false); router.push("/app"); }}><RotateCcw className="size-4" />Reset sample data</button>
          <p className="px-3 py-2 text-xs text-white/65">Demo with fictional people. No real money or ID is used. Sample workers answer new jobs automatically.</p>
        </div>
      )}
      <div className="flex items-center gap-0.5 rounded-2xl border border-white/10 bg-[#14161d] p-1.5 shadow-2xl">
        {ROLES.map(([r, label]) => {
          const on = inApp && s.role === r;
          return <button key={r} aria-pressed={on} onClick={() => go(r)} className={cx("min-h-11 rounded-xl px-2.5 text-sm font-semibold transition sm:px-4", on ? "bg-white text-[#14161d]" : "text-white/80 hover:bg-white/10")}>{label}</button>;
        })}
        <button aria-label="Demo options" aria-expanded={more} onClick={() => setMore(!more)} className="grid size-11 place-items-center rounded-xl text-white/80 hover:bg-white/10"><SlidersHorizontal className="size-4" /></button>
      </div>
    </aside>
  );
}

export function Toasts() {
  const ts = useToasts();
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-50 flex flex-col items-center gap-2 px-4">
      {ts.map((t) => <p key={t.id} className={cx("rise max-w-md rounded-xl px-4 py-3 text-sm font-semibold shadow-xl", t.bad ? "bg-[#8f1b22] text-white" : "bg-[#14161d] text-white")}>{t.text}</p>)}
    </div>
  );
}
