"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { EyeOff, Plus } from "lucide-react";
import { AppShell, useS } from "@/components/shell";
import { Badge, Btn, Card, Empty, Field, PriceInput, Sheet, StatusBadge, day, field, usd } from "@/components/ui";
import { act } from "@/lib/store";
import * as d from "@/lib/domain";

export default function Page() {
  const report = useParams<{ tab?: string[] }>().tab?.[0] === "report";
  return <AppShell role="partner" title={report ? "Impact report" : "Community Jobs"}>{report ? <Report /> : <Requests />}</AppShell>;
}
function Budget() {
  const s = useS(), org = s.orgs[0], b = d.budgetOf(s, org.id);
  const pct = (n: number) => `${Math.max(0, Math.min(100, (n / b.budget) * 100))}%`;
  return (
    <Card className="mb-8">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-mute">Left to give this month</p><p className="text-4xl font-bold" data-testid="remaining">{usd(b.remaining)}</p></div><Btn kind="line" small onClick={() => act((x) => d.addBudget(x, org.id, 25000), "Added $250 to the budget.")}><Plus className="size-4" />Add $250</Btn></div>
      <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-panel" role="img" aria-label={`${usd(b.spent)} spent, ${usd(b.reserved)} reserved, ${usd(b.remaining)} left`}><span className="bg-brand transition-all duration-700" style={{ width: pct(b.spent) }} /><span className="bg-sun transition-all duration-700" style={{ width: pct(b.reserved) }} /></div>
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm"><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-brand" />{usd(b.spent)} spent</span><span className="flex items-center gap-2"><i className="size-2.5 rounded-full bg-sun" />{usd(b.reserved)} reserved for approved jobs</span><span className="text-mute">of {usd(b.budget)}</span></div>
    </Card>
  );
}
function Requests() {
  const s = useS(), org = s.orgs[0], [add, setAdd] = useState(false);
  const pending = s.requests.filter((r) => r.status === "pending"), jobs = s.jobs.filter((j) => j.funder === org.id);
  return (
    <>
      <Budget />
      <div className="mb-3 flex items-center justify-between"><h2 className="text-xl font-bold">Waiting for you</h2><Btn small onClick={() => setAdd(true)}><Plus className="size-4" />New request</Btn></div>
      <div className="grid gap-4">{pending.map((r) => { const q = d.quote(r.price, d.service(r.service).cat, true); return (
        <Card key={r.id}><div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-60 flex-1"><p className="text-lg font-bold">{r.title}</p><p className="text-mute">{r.description}</p><p className="mt-1 text-sm text-mute">{r.area} · {day(r.date)}</p></div><div className="text-end"><p className="text-xl font-bold">{usd(q.total)}</p><p className="text-sm text-mute">{usd(q.takeHome)} to the worker</p></div></div>
          <p className="mt-4 flex gap-2.5 rounded-xl bg-panel p-3.5 text-sm"><EyeOff className="size-4 shrink-0" aria-hidden /><span><b>Only you see this:</b> {r.recipient}. {r.privateNote}</span></p>
          <div className="mt-4 flex gap-2"><Btn onClick={() => act((x) => d.approveRequest(x, r.id), "Approved and posted without their name.")}>Approve and post</Btn><Btn kind="line" onClick={() => act((x) => d.declineRequest(x, r.id), "Request declined.")}>Decline</Btn></div></Card>); })}
        {!pending.length && <Empty title="You're all caught up">New requests will wait here for your approval.</Empty>}</div>
      <h2 className="mt-10 mb-3 text-xl font-bold">Funded jobs</h2>
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-raise">{jobs.map((j) => <Link key={j.id} href={`/jobs/${j.id}`} className="flex items-center gap-4 p-4 hover:bg-panel"><span className="min-w-0 flex-1"><b className="block truncate">{j.title}</b><span className="text-sm text-mute">{j.workerId ? d.find(s.workers, j.workerId).name : "Looking for a worker"}</span></span><StatusBadge s={j.status} /></Link>)}</div>
      <Sheet open={add} onClose={() => setAdd(false)} title="New request"><NewRequest done={() => setAdd(false)} /></Sheet>
    </>
  );
}
function NewRequest({ done }: { done: () => void }) {
  const s = useS();
  const [f, set] = useState({ title: "", description: "", recipient: "", privateNote: "", address: "", area: "Hilltop", service: "grocery" });
  const [price, setPrice] = useState<number | null>(4000);
  const up = (k: keyof typeof f) => (e: { target: { value: string } }) => set({ ...f, [k]: e.target.value });
  const leak = f.recipient.trim() && d.namesRecipient(f.recipient, f.title, f.description), sv = d.service(f.service);
  return (
    <form className="grid gap-5" onSubmit={(e) => { e.preventDefault(); if (act((x) => d.addRequest(x, { ...f, orgId: s.orgs[0].id, price: price ?? 0, hours: sv.hours, date: d.nowOf(x) + 2 * d.DAY }), "Request added.")) done(); }}>
      <Field label="What needs doing?" hint="Workers will see this."><input className={field} value={f.title} onChange={up("title")} placeholder="Weekly groceries for a neighbor" /></Field>
      <Field label="Details"><textarea rows={2} className={field + " py-3"} value={f.description} onChange={up("description")} /></Field>
      <div className="grid gap-5 sm:grid-cols-2"><Field label="Service"><select className={field} value={f.service} onChange={(e) => { set({ ...f, service: e.target.value }); setPrice(d.service(e.target.value).suggest); }}>{d.SERVICES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field><div><span className="mb-1.5 block text-sm font-semibold">Worker&apos;s pay</span><PriceInput label="Worker's pay" value={price} onChange={setPrice} /></div></div>
      <div className="grid gap-5 rounded-2xl bg-panel p-4"><p className="flex items-center gap-2 text-sm font-semibold"><EyeOff className="size-4" aria-hidden />Private to your organization</p>
        <Field label="Who is it for?"><input className={field} value={f.recipient} onChange={up("recipient")} /></Field><Field label="Address"><input className={field} value={f.address} onChange={up("address")} /></Field><Field label="Area"><select className={field} value={f.area} onChange={up("area")}>{d.AREAS.map((a) => <option key={a}>{a}</option>)}</select></Field><Field label="Notes (optional)"><input className={field} value={f.privateNote} onChange={up("privateNote")} /></Field></div>
      {leak && <p role="alert" className="rounded-xl bg-warn-soft p-4 text-sm font-medium text-warn">Take their name out of the public description before adding this.</p>}
      <Btn type="submit" disabled={!!leak || !f.title.trim() || !f.recipient.trim() || !f.address.trim()}>Add request</Btn>
    </form>
  );
}
function Report() {
  const s = useS(), org = s.orgs[0], b = d.budgetOf(s, org.id);
  const jobs = s.jobs.filter((j) => j.funder === org.id && j.status === "paid");
  return (
    <>
      <Card className="mb-6 p-6 sm:p-10"><p className="text-mute">{org.name}, this month</p><p className="mt-3 max-w-3xl text-2xl leading-snug font-bold sm:text-4xl">{b.done} {b.done === 1 ? "job" : "jobs"} done, {b.hours} {b.hours === 1 ? "hour" : "hours"} of help, and {usd(b.earned)} paid to local workers.</p><p className="mt-4 text-mute">{usd(b.spent)} spent in total. Workers kept 100% of their pay.</p></Card>
      <Budget />
      <div className="divide-y divide-line rounded-2xl border border-line bg-raise">{jobs.map((j) => <div key={j.id} className="flex flex-wrap items-center gap-4 p-4"><span className="flex-1 font-semibold">{j.title}</span><span className="text-sm text-mute">{j.hours}h</span><b>{usd(s.payments.find((p) => p.jobId === j.id)?.total ?? 0)}</b><Badge tone="ok">Paid</Badge></div>)}</div>
      <p className="mt-4 text-sm text-mute">No names, photos or stories of recipients appear in this report.</p>
    </>
  );
}
