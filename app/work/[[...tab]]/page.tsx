"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { AppShell, useS } from "@/components/shell";
import { OfferForm } from "@/components/offer-form";
import { Avatar, Badge, Bill, Btn, BtnLink, Card, Chip, Empty, Field, Photo, PriceInput, Sheet, StatusBadge, Vetted, cx, day, field, usd } from "@/components/ui";
import { act } from "@/lib/store";
import * as d from "@/lib/domain";

export default function Page() {
  const tab = useParams<{ tab?: string[] }>().tab?.[0] ?? "feed";
  const T = { feed: ["Jobs near you", Feed], jobs: ["My work", Mine], earnings: ["Earnings", Earnings], profile: ["Profile and checks", Profile] } as const;
  const [title, View] = T[tab as keyof typeof T] ?? T.feed;
  return <AppShell role="worker" title={title}><View /></AppShell>;
}

function Feed() {
  const s = useS(), w = d.find(s.workers, s.workerId);
  const [cat, setCat] = useState<d.Cat | null>(null), [area, setArea] = useState(""), [open, setOpen] = useState<string | null>(null);
  const jobs = s.jobs.filter((j) => j.status === "open" && (!j.invited || j.invited === w.id) && (!cat || j.cat === cat) && (!area || j.area === area)).sort((a, b) => b.createdAt - a.createdAt);
  const job = s.jobs.find((j) => j.id === open);
  return (
    <>
      {!d.isVetted(w) && <Link href="/work/profile" className="mb-5 flex items-center gap-3 rounded-2xl bg-warn-soft p-4 font-medium text-warn"><Lock className="size-5" aria-hidden />You can look around now. Offers unlock when your checks are approved.</Link>}
      <div className="mb-5 flex flex-wrap items-center gap-2"><Chip on={!cat} onClick={() => setCat(null)}>All</Chip>{(Object.keys(d.CATS) as d.Cat[]).map((c) => <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{d.CATS[c].name}</Chip>)}
        <select aria-label="Area" className={field + " !w-auto text-sm"} value={area} onChange={(e) => setArea(e.target.value)}><option value="">All areas</option>{d.AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-raise">
        {jobs.map((j) => {
          const q = d.quote(j.price, j.cat, !!j.funder), sent = s.offers.some((o) => o.jobId === j.id && o.workerId === w.id);
          return (
            <button key={j.id} onClick={() => setOpen(j.id)} className="flex w-full items-center gap-4 p-4 text-start transition hover:bg-panel sm:p-5">
              <span className="hidden h-20 w-28 shrink-0 overflow-hidden rounded-xl sm:block"><Photo name={d.service(j.service).photo} /></span>
              <span className="min-w-0 flex-1"><span className="mb-1 flex flex-wrap gap-2">{j.funder && <Badge tone="warn">Community Job, full pay</Badge>}{j.invited && <Badge tone="brand">Asked for you</Badge>}{sent && <Badge tone="ok">Offer sent</Badge>}</span><b className="block sm:text-lg">{j.title}</b><span className="text-sm text-mute">{j.area} · {day(j.date)} · about {j.hours}h</span></span>
              <span className="text-end"><b className="block text-lg sm:text-xl">{usd(q.takeHome)}</b><span className="text-xs text-mute">you take home</span></span>
            </button>
          );
        })}
      </div>
      {!jobs.length && <Empty title="Nothing here right now"><Btn kind="line" onClick={() => { setCat(null); setArea(""); }}>Show all jobs</Btn></Empty>}
      <Sheet open={!!job} onClose={() => setOpen(null)} title="Job details">
        {job && <div className="grid gap-5"><div className="h-40 overflow-hidden rounded-2xl"><Photo name={d.service(job.service).photo} /></div>
          <div><h3 className="text-2xl font-bold">{job.title}</h3><p className="mt-1 text-mute">{job.area} · {day(job.date)} · exact address shown once hired</p>{job.description && <p className="mt-3">{job.description}</p>}</div>
          {job.status === "open" ? <OfferForm key={job.id} job={job} /> : <div className="rounded-2xl bg-ok-soft p-5 text-ok"><p className="text-lg font-bold">This job is yours</p><p className="mt-1">{d.publicJob(job, { role: "worker", workerId: w.id }).address}</p></div>}
          <BtnLink kind="line" href={`/jobs/${job.id}`}>Open full page</BtnLink></div>}
      </Sheet>
    </>
  );
}

function Mine() {
  const s = useS();
  const jobs = s.jobs.filter((j) => j.workerId === s.workerId);
  const offers = s.offers.filter((o) => o.workerId === s.workerId && o.status === "sent");
  const Row = ({ j, pay, tag }: { j: d.Job; pay: number; tag: React.ReactNode }) => <Link href={`/jobs/${j.id}`} className="flex items-center gap-4 p-4 hover:bg-panel"><span className="min-w-0 flex-1"><b className="block truncate">{j.title}</b><span className="text-sm text-mute">{j.area} · {day(j.date)}</span></span>{tag}<b>{usd(pay)}</b></Link>;
  if (!jobs.length && !offers.length) return <Empty title="No jobs yet"><BtnLink href="/work">Find your first job</BtnLink></Empty>;
  return <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-raise">
    {offers.map((o) => { const j = d.find(s.jobs, o.jobId); return <Row key={o.id} j={j} pay={d.quote(o.price, j.cat).takeHome} tag={<Badge tone="brand">Offer sent</Badge>} />; })}
    {jobs.map((j) => <Row key={j.id} j={j} pay={(s.payments.find((p) => p.jobId === j.id) ?? d.quote(j.price, j.cat, !!j.funder)).takeHome} tag={<StatusBadge s={j.status} />} />)}
  </div>;
}

function Earnings() {
  const s = useS();
  const rows = s.jobs.filter((j) => j.workerId === s.workerId).map((j) => ({ j, p: s.payments.find((p) => p.jobId === j.id) })).filter((r) => r.p && r.p.status !== "refunded") as { j: d.Job; p: d.Payment }[];
  const sum = (st: string) => rows.filter((r) => r.p.status === st).reduce((a, r) => a + r.p.takeHome, 0);
  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2"><Card className="bg-soft text-on-soft"><p>Paid to you</p><p className="mt-1 text-4xl font-bold">{usd(sum("released"))}</p></Card><Card><p className="text-mute">On the way</p><p className="mt-1 text-4xl font-bold">{usd(sum("held"))}</p></Card></div>
      {rows.length ? <div className="divide-y divide-line rounded-2xl border border-line bg-raise">{rows.map(({ j, p }) => <details key={j.id}><summary className="flex list-none items-center gap-4 p-4"><span className="flex-1 font-semibold">{j.title}</span><StatusBadge s={j.status} /><b>{usd(p.takeHome)}</b></summary><div className="max-w-md px-4 pb-4"><Bill q={p} view="worker" community={!!j.funder} /></div></details>)}</div>
        : <Empty title="Your first payout will show here"><BtnLink href="/work">Find a job</BtnLink></Empty>}
    </div>
  );
}

const CHECKS = [["idCheck", "ID check", "Confirms you are who you say you are"], ["bankCheck", "Bank account", "Where we send your pay"], ["background", "Background check", "The same written criteria for everyone, and you can dispute errors"]] as const;
function Profile() {
  const s = useS(), w = d.find(s.workers, s.workerId);
  const [join, setJoin] = useState(false);
  const [name, setName] = useState(""), [cats, setCats] = useState<d.Cat[]>([]), [area, setArea] = useState("Hilltop"), [rate, setRate] = useState<number | null>(4000);
  const left = CHECKS.filter(([k]) => w[k] !== "passed").length;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="grid content-start gap-5">
        <Card className="flex flex-wrap items-center gap-4"><Avatar w={w} size={64} /><div className="flex-1"><p className="text-xl font-bold">{w.name}</p><p className="text-mute">{w.headline} · {w.area} · from {usd(w.rate)}</p></div><Vetted w={w} /></Card>
        <Card><h2 className="text-lg font-bold">{d.isVetted(w) ? "All checks passed" : left ? `${left} ${left === 1 ? "check" : "checks"} to go` : "Checks done. Waiting for approval."}</h2>
          {!left && !w.approved && <p className="mt-1 text-mute">Our team decides within 3 business days. In the demo, switch to Admin and approve this worker.</p>}
          <ul className="mt-3 divide-y divide-line">{CHECKS.map(([k, l, h]) => <li key={k} className="flex items-center gap-4 py-3.5"><span className={cx("grid size-8 shrink-0 place-items-center rounded-full", w[k] === "passed" ? "bg-ok-soft text-ok" : "bg-panel text-mute")}><Check className="size-4" aria-hidden /></span><span className="flex-1"><b className="block">{l}</b><span className="text-sm text-mute">{h}</span></span>{w[k] === "passed" ? <span className="text-sm font-semibold text-ok">Passed</span> : <Btn small kind="line" onClick={() => act((x) => d.runCheck(x, w.id, k), `${l} passed (simulated).`)}>Run sample check</Btn>}</li>)}</ul></Card>
        <Card><h2 className="text-lg font-bold">Trade licenses</h2><p className="mt-1 text-mute">Needed only for these four trades. Each one unlocks its own jobs.</p>
          <ul className="mt-3 divide-y divide-line">{d.SERVICES.filter((x) => x.licensed).map((x) => { const l = w.licenses.find((y) => y.service === x.id); return <li key={x.id} className="flex min-h-16 items-center gap-4 py-2.5"><b className="flex-1">{x.name}</b>{l ? <span className="text-sm font-semibold text-ok">{l.no} verified</span> : <Btn small kind="line" aria-label={`Add sample ${x.name} license`} onClick={() => act((s2) => d.addLicense(s2, w.id, x.id, "SAMPLE-LICENSE"), `${x.name} license verified (simulated).`)}>Add sample license</Btn>}</li>; })}</ul></Card>
      </div>
      <Card className="h-fit bg-soft text-on-soft"><h2 className="text-lg font-bold">Try it as a new worker</h2><p className="mt-1 mb-4">Sign up, run the checks, then approve yourself as Admin.</p><Btn onClick={() => setJoin(true)}>Start earning</Btn>
        {s.workerId !== "w1" && <Btn kind="ghost" small className="mt-2" onClick={() => act((x) => ({ ...x, workerId: "w1" }), "You are Yusuf again.")}>Go back to Yusuf</Btn>}</Card>
      <Sheet open={join} onClose={() => setJoin(false)} title="Earn by helping your neighbors">
        <form className="grid gap-6" onSubmit={(e) => { e.preventDefault(); if (act((x) => d.signUp(x, { name, cats, area, rate: rate ?? 0 }), "Welcome. Three quick checks and you're ready.")) setJoin(false); }}>
          <Field label="Your name"><input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Use a made-up name" /></Field>
          <fieldset><legend className="mb-2.5 text-sm font-semibold">What can you help with?</legend><div className="flex flex-wrap gap-2">{(Object.keys(d.CATS) as d.Cat[]).map((c) => <Chip key={c} on={cats.includes(c)} onClick={() => setCats(cats.includes(c) ? cats.filter((x) => x !== c) : [...cats, c])}>{d.CATS[c].name}</Chip>)}</div></fieldset>
          <div className="grid gap-5 sm:grid-cols-2"><Field label="Area"><select className={field} value={area} onChange={(e) => setArea(e.target.value)}>{d.AREAS.map((a) => <option key={a}>{a}</option>)}</select></Field><div><span className="mb-1.5 block text-sm font-semibold">Jobs from</span><PriceInput label="Jobs from" value={rate} onChange={setRate} /></div></div>
          {!!rate && <p className="rounded-xl bg-panel p-4">On a {usd(rate)} job you take home <b>{usd(d.quote(rate, "home").takeHome)}</b>. You choose your prices and your jobs.</p>}
          <Btn type="submit" disabled={!name.trim() || !cats.length}>Create profile</Btn><p className="text-sm text-mute">Anyone who passes the checks can work here. We never ask about religion.</p>
        </form>
      </Sheet>
    </div>
  );
}
