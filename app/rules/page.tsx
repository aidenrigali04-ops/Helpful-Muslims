"use client";
import { useState, type ReactNode } from "react";
import { Footer, Gate, PublicHeader } from "@/components/shell";
import { Badge, PriceInput, usd } from "@/components/ui";
import * as d from "@/lib/domain";
import { seed } from "@/lib/seed";

export default function Page() {
  return <><PublicHeader /><main className="mx-auto max-w-4xl px-4 py-12 sm:px-6"><h1 className="text-4xl font-bold sm:text-5xl">Every rule, running live</h1><p className="mt-3 text-lg text-mute">These results come from the same code that runs the marketplace. Change a price to see them move.</p><Gate><Rules /></Gate></main><Footer /></>;
}
const Rule = ({ n, t, children }: { n: number; t: string; children: ReactNode }) => <section className="grid gap-4 border-t border-line py-7 sm:grid-cols-[2rem_1fr_1.2fr]"><span className="text-mute">{n}</span><h2 className="text-lg font-bold">{t}</h2><div className="grid content-start gap-2.5">{children}</div></section>;
const R = ({ who, why }: { who: string; why: string | null }) => <div className="flex flex-wrap items-start gap-2"><Badge tone={why ? "bad" : "ok"}>{why ? "Blocked" : "Allowed"}</Badge><span className="flex-1 text-sm"><b>{who}</b>{why && <span className="block text-mute">{why}</span>}</span></div>;

function Rules() {
  const [s] = useState(() => seed());
  const [p, setP] = useState<number | null>(4000), [r, setR] = useState<number | null>(50000);
  const w = (id: string) => d.find(s.workers, id), price = p ?? 0, q = d.quote(price, "home"), c = d.quote(price, "home", true);
  const repair = { service: "repair", status: "open" as const }, lawn = { service: "lawn", status: "open" as const };
  const plumb = { service: "plumbing", status: "open" as const };
  const open = d.find(s.jobs, "j5"), hired = { ...open, status: "hired" as const, workerId: "w1" };
  const done = d.find(s.jobs, "j8"), at = (h: number) => d.find(d.tick(s, done.completedAt! + h * d.HOUR).jobs, "j8").status;
  const posted = d.approveRequest(s, "q1").jobs[0];
  return (
    <div className="mt-10">
      <Rule n={1} t="The minimum price is $30"><PriceInput label="Try a price" value={p} onChange={setP} /><R who={`A job at ${usd(price)}`} why={d.priceProblem(price)} /></Rule>
      <Rule n={2} t="Customers pay 5%, workers pay 10%. Community Jobs charge workers nothing."><p>At {usd(price)}: customer pays <b>{usd(q.price + q.customerFee)}</b> before tax, worker gets <b>{usd(q.takeHome)}</b>, we collect <b>{usd(q.platform)}</b>.</p><p>As a Community Job, the worker gets <b>{usd(c.takeHome)}</b>.</p></Rule>
      <Rule n={3} t="Repairs of $500 or more need a verified contractor number"><PriceInput label="Try a repair price" value={r} onChange={setR} /><R who="Yusuf, no contractor number" why={d.offerProblem(w("w1"), repair, r ?? 0)} /><R who="Daniel, verified number" why={d.offerProblem(w("w5"), repair, r ?? 0)} /></Rule>
      <Rule n={4} t="The address stays hidden until the worker is hired"><p>Before hiring, Yusuf sees: <b>{d.publicJob(open, { role: "worker", workerId: "w1" }).address ?? `${open.area} only`}</b></p><p>After hiring, Yusuf sees: <b>{d.publicJob(hired, { role: "worker", workerId: "w1" }).address}</b></p><p>Other workers still see: <b>{d.publicJob(hired, { role: "worker", workerId: "w2" }).address ?? `${open.area} only`}</b></p></Rule>
      <Rule n={5} t="Payment releases 24 hours after completion unless a problem is reported"><p>After 23 hours: <b>{at(23)}</b></p><p>After 24 hours: <b>{at(24)}</b></p><p>Problem reported, 5 days later: <b>{d.find(d.tick(s, Date.now() + 5 * d.DAY).jobs, "j7").status}</b></p></Rule>
      <Rule n={6} t="Only vetted workers can send offers"><R who="Yusuf, vetted" why={d.offerProblem(w("w1"), lawn, 4000)} /><R who="Omar, waiting for approval" why={d.offerProblem(w("w9"), lawn, 4000)} /></Rule>
      <Rule n={7} t="We never ask for, store or filter by religion"><p className="text-sm">Everything a worker record holds: <span className="text-mute">{Object.keys(w("w1")).join(", ")}</span></p></Rule>
      <Rule n={8} t="People helped by Community Jobs are never named in public"><p>The partner sees: <b>{s.requests[0].recipient}</b></p><p>Workers see: <b>{posted.customer}, {posted.area}</b></p></Rule>
      <Rule n={9} t="Plumbing, electrical, heating and roofing need a verified trade license"><R who="Carlos, licensed plumber, plumbing job" why={d.offerProblem(w("w11"), plumb, 15000)} /><R who="Carlos, electrical job" why={d.offerProblem(w("w11"), { service: "electrical", status: "open" }, 15000)} /><R who="Daniel, handyman, plumbing job" why={d.offerProblem(w("w5"), plumb, 15000)} /></Rule>
      <Rule n={10} t="A new worker's first three jobs are limited to $150 each"><R who="Tom, 2 jobs done, offering $160" why={d.offerProblem(w("w7"), lawn, 16000)} /></Rule>
    </div>
  );
}
