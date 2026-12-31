"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { AppShell, useS } from "@/components/shell";
import { DisputeCard } from "@/components/dispute-card";
import { Avatar, Badge, Bill, Btn, BtnLink, Card, Empty, Rating, StatusBadge, Vetted, day, usd } from "@/components/ui";
import { act } from "@/lib/store";
import * as d from "@/lib/domain";

export default function Page() {
  const tab = useParams<{ tab?: string[] }>().tab?.[0] ?? "jobs";
  const T = { jobs: ["Live jobs", Jobs], vetting: ["Vetting", Vetting], disputes: ["Disputes", Disputes], payouts: ["Payouts", Payouts] } as const;
  const [title, View] = T[tab as keyof typeof T] ?? T.jobs;
  return <AppShell role="admin" title={title}><View /></AppShell>;
}
function Jobs() {
  const s = useS(), now = d.nowOf(s);
  const live = s.jobs.filter((j) => !["paid", "refunded", "canceled"].includes(j.status));
  const count = (j: d.Job) => s.offers.filter((o) => o.jobId === j.id).length;
  const stuck = (j: d.Job) => j.status === "open" && !count(j) && now - j.createdAt > 4 * d.HOUR;
  const held = s.payments.filter((p) => p.status === "held").reduce((a, p) => a + p.total, 0), fees = s.payments.filter((p) => p.status === "released").reduce((a, p) => a + p.platform, 0);
  const filled = s.jobs.filter((j) => j.workerId).length / s.jobs.length;
  return (
    <>
      <dl className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">{[["Live jobs", live.length], ["Jobs filled", `${Math.round(filled * 100)}%`], ["Payments on hold", usd(held)], ["Fees collected", usd(fees)]].map(([l, v]) => <div key={l} className="bg-raise p-5"><dt className="text-sm text-mute">{l}</dt><dd className="mt-1 text-2xl font-bold">{v}</dd></div>)}</dl>
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-raise">
        {live.map((j) => { const w = s.workers.find((x) => x.id === j.workerId); return (
          <details key={j.id} className="group"><summary className="flex list-none items-center gap-4 p-4 hover:bg-panel"><span className="min-w-0 flex-1"><b className="block truncate">{j.title}</b><span className="text-sm text-mute">{j.customer} · {j.area}{w && ` · ${w.name}`}</span></span>{stuck(j) && <Badge tone="warn">No offers in 4h</Badge>}<StatusBadge s={j.status} /><b className="hidden sm:block">{usd(j.price)}</b><ChevronDown className="size-4 shrink-0 transition group-open:rotate-180" aria-hidden /></summary>
            <div className="grid gap-6 border-t border-line bg-panel p-5 md:grid-cols-2"><div className="grid content-start gap-2"><p>{j.description || "No extra details."}</p><p className="text-sm text-mute">{j.address}, {j.area} · {day(j.date)} · {count(j)} offers</p><BtnLink small kind="line" className="mt-2 w-fit" href={`/jobs/${j.id}`}>Open job</BtnLink></div><Bill view="admin" q={s.payments.find((p) => p.jobId === j.id) ?? d.quote(j.price, j.cat, !!j.funder)} /></div></details>); })}
      </div>
    </>
  );
}
function Vetting() {
  const s = useS(), queue = s.workers.filter((w) => !w.approved), active = s.workers.filter((w) => w.approved);
  const C = ({ l, c }: { l: string; c: d.Check }) => <Badge tone={c === "passed" ? "ok" : c === "failed" ? "bad" : "warn"}>{l}: {{ passed: "passed", failed: "failed", pending: "waiting", todo: "not started" }[c]}</Badge>;
  return (
    <>
      <div className="grid gap-4">{queue.map((w) => { const ready = [w.idCheck, w.bankCheck, w.background].every((c) => c === "passed"); return <Card key={w.id} className="flex flex-wrap items-center gap-4"><Avatar w={w} size={52} /><div className="min-w-56 flex-1"><p className="text-lg font-bold">{w.name}</p><p className="text-mute">{w.headline} · {w.area} · {w.proof}</p><div className="mt-2 flex flex-wrap gap-2"><C l="ID" c={w.idCheck} /><C l="Bank" c={w.bankCheck} /><C l="Background" c={w.background} /></div></div><Btn disabled={!ready} onClick={() => act((x) => d.approveWorker(x, w.id), `${w.name} can now send offers.`)}>{ready ? "Approve" : "Waiting on checks"}</Btn></Card>; })}{!queue.length && <Empty title="Nobody is waiting">New sign-ups will appear here.</Empty>}</div>
      <h2 className="mt-10 mb-3 text-xl font-bold">Active workers</h2>
      <div className="divide-y divide-line rounded-2xl border border-line bg-raise">{active.map((w) => <div key={w.id} className="flex flex-wrap items-center gap-4 p-4"><Avatar w={w} size={40} /><div className="min-w-40 flex-1"><b className="block">{w.name}</b><Rating w={w} /></div>{w.suspended ? <Badge tone="bad">Suspended</Badge> : <Vetted w={w} />}<Btn small kind={w.suspended ? "line" : "bad"} onClick={() => act((x) => d.setSuspended(x, w.id, !w.suspended), w.suspended ? `${w.name} is active again.` : `${w.name} is suspended while you investigate.`)}>{w.suspended ? "Restore" : "Suspend"}</Btn></div>)}</div>
    </>
  );
}
function Disputes() {
  const s = useS(), open = s.disputes.filter((x) => !x.decision), done = s.disputes.filter((x) => x.decision);
  return <div className="grid gap-4">{open.map((x) => <DisputeCard key={x.id} dis={x} />)}{!open.length && <Empty title="No open disputes">Reported problems appear here with the payment already on hold.</Empty>}{done.length > 0 && <h2 className="mt-6 text-xl font-bold">Settled</h2>}{done.map((x) => <DisputeCard key={x.id} dis={x} />)}</div>;
}
function Payouts() {
  const s = useS(), now = d.nowOf(s), due = s.jobs.filter((j) => j.status === "completed"), done = s.payments.filter((p) => p.status === "released");
  return (
    <>
      <div className="grid gap-4">{due.map((j) => { const p = s.payments.find((x) => x.jobId === j.id)!, h = Math.max(0, Math.ceil(((j.completedAt ?? now) + d.DAY - now) / d.HOUR)); return <Card key={j.id} className="flex flex-wrap items-center gap-4"><div className="min-w-56 flex-1"><Link href={`/jobs/${j.id}`} className="font-bold hover:underline">{j.title}</Link><p className="text-mute">{d.find(s.workers, j.workerId).name} · releases on its own in {h}h</p></div><b className="text-xl">{usd(p.takeHome)}</b><Btn onClick={() => act((x) => d.releasePayment(x, j.id), `${usd(p.takeHome)} released.`)}>Release now</Btn></Card>; })}{!due.length && <Empty title="No payouts waiting">Completed jobs wait here for 24 hours.</Empty>}</div>
      <h2 className="mt-10 mb-3 text-xl font-bold">Released</h2>
      <div className="divide-y divide-line rounded-2xl border border-line bg-raise">{done.map((p) => { const j = d.find(s.jobs, p.jobId); return <div key={p.jobId} className="flex items-center gap-4 p-4"><span className="flex-1">{j.title}<span className="block text-sm text-mute">{d.find(s.workers, j.workerId).name}</span></span><b>{usd(p.takeHome)}</b></div>; })}</div>
    </>
  );
}
