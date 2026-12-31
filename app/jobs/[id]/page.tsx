"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { CalendarDays, Lock, MapPin, Repeat, ShieldCheck, Star } from "lucide-react";
import { AppShell, useS } from "@/components/shell";
import { OfferForm } from "@/components/offer-form";
import { DisputeCard } from "@/components/dispute-card";
import { Avatar, Badge, Bill, Btn, BtnLink, Card, Chip, Empty, Field, Photo, Rating, Sheet, StatusBadge, Stepper, Vetted, cx, day, field, usd } from "@/components/ui";
import { act, toast } from "@/lib/store";
import * as d from "@/lib/domain";

export default function Page() { return <AppShell><JobPage /></AppShell>; }

function JobPage() {
  const s = useS(), { id } = useParams<{ id: string }>();
  const job = s.jobs.find((j) => j.id === id);
  if (!job) return <Empty title="This job isn't here anymore"><BtnLink href="/app" kind="line">Back to my jobs</BtnLink></Empty>;
  const seen = d.publicJob(job, { role: s.role, workerId: s.workerId });
  const pay = s.payments.find((p) => p.jobId === id);
  const w = s.workers.find((x) => x.id === job.workerId);
  const mineAsWorker = s.role === "worker" && job.workerId === s.workerId;
  const owner = (s.role === "customer" && job.mine) || (s.role === "partner" && !!job.funder);
  const inside = owner || mineAsWorker || s.role === "admin";
  const view = s.role === "worker" ? "worker" : s.role === "admin" ? "admin" : "customer";
  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="grid min-w-0 content-start gap-6">
        <div className="relative h-44 overflow-hidden rounded-3xl sm:h-56"><Photo name={d.service(job.service).photo} eager /></div>
        <div>
          <div className="flex flex-wrap items-center gap-2"><StatusBadge s={job.status} />{job.funder && <Badge tone="warn">Community Job</Badge>}{job.weekly && <Badge><Repeat className="size-3.5" aria-hidden />Weekly</Badge>}{job.minor && <Badge>Adult will be nearby</Badge>}</div>
          <h1 className="mt-3 text-2xl font-bold sm:text-3xl">{job.title}</h1>
          {job.description && <p className="mt-2 max-w-prose text-mute">{job.description}</p>}
        </div>
        <Stepper s={job.status} />
        {s.role === "customer" && job.mine && <Customer job={job} />}
        {s.role === "worker" && <WorkerPanel job={job} />}
        {s.role === "admin" && <AdminPanel job={job} />}
        {s.role === "partner" && job.funder && job.status === "completed" && <Confirm job={job} />}
        {s.role === "customer" && !job.mine && <p className="rounded-2xl bg-panel p-5 text-mute">This job belongs to another customer. Switch to Worker or Admin to act on it.</p>}
        {inside && w && <Chat job={job} me={s.role === "worker" ? w.name : s.role === "admin" ? "Support" : job.customer} />}
      </div>
      <aside className="grid h-fit gap-4 lg:sticky lg:top-8">
        <Card>
          <h2 className="font-bold">{view === "worker" ? "Your pay" : pay ? "Payment" : "Price estimate"}</h2>
          <Bill q={pay ?? d.quote(job.price, job.cat, !!job.funder)} view={view} community={!!job.funder} />
          {pay && inside && <p className={cx("mt-4 flex gap-2 rounded-xl p-3 text-sm font-medium", pay.status === "released" ? "bg-ok-soft text-ok" : "bg-panel text-mute")}><ShieldCheck className="size-4 shrink-0" aria-hidden />{{ held: "Payment protection is on. Money is released 24 hours after completion unless a problem is reported.", released: "Payment released to the worker.", refunded: "Refunded in full." }[pay.status]}</p>}
        </Card>
        <Card className="grid gap-3 text-sm">
          <p className="flex gap-3"><CalendarDays className="size-5 shrink-0 text-mute" aria-hidden />{day(job.date)}, about {job.hours} {job.hours === 1 ? "hour" : "hours"}</p>
          <p className="flex gap-3">{seen.address ? <MapPin className="size-5 shrink-0 text-mute" aria-hidden /> : <Lock className="size-5 shrink-0 text-mute" aria-hidden />}<span>{seen.address ? <><b>{seen.address}</b><br />{job.area}</> : <>{job.area}<br /><span className="text-mute">Exact address hidden until hired</span></>}</span></p>
          {w && inside && <Link href={`/workers/${w.id}`} className="flex items-center gap-3 border-t border-line pt-3"><Avatar w={w} size={40} /><span><b className="block">{w.name}</b><Rating w={w} /></span></Link>}
        </Card>
      </aside>
    </div>
  );
}

function Customer({ job }: { job: d.Job }) {
  const s = useS();
  const [paying, setPaying] = useState<string | null>(null);
  const offers = s.offers.filter((o) => o.jobId === job.id).sort((a, b) => a.price - b.price);
  const chosen = offers.find((o) => o.id === paying);
  if (job.status === "open") return (
    <section>
      <h2 className="mb-3 text-xl font-bold">{offers.length ? `Compare ${offers.length} ${offers.length === 1 ? "offer" : "offers"}` : "Finding workers near you"}</h2>
      {!offers.length && <Card className="flex items-center gap-4"><span className="size-3 animate-ping rounded-full bg-brand" /><p>Vetted workers can see your job now. Offers appear here as they arrive.</p></Card>}
      <div className="grid gap-3">
        {offers.map((o) => {
          const w = d.find(s.workers, o.workerId);
          return (
            <details key={o.id} className="group rise rounded-2xl border border-line bg-raise open:border-brand">
              <summary className="flex list-none flex-wrap items-center gap-x-4 gap-y-3 p-4 sm:p-5">
                <Avatar w={w} /><span className="min-w-36 flex-1"><b className="block">{w.name}</b><span className="flex flex-wrap items-center gap-x-3"><Rating w={w} /><span className="text-sm text-mute">{w.completed} jobs</span></span></span>
                <b className="text-xl">{usd(o.price)}</b>
                <Btn small onClick={(e) => { e.preventDefault(); setPaying(o.id); }}>Hire {w.name.split(" ")[0]}</Btn>
              </summary>
              <div className="grid gap-3 border-t border-line p-5">
                <p className="text-lg">&ldquo;{o.message}&rdquo;</p><p className="text-sm text-mute">Available: {o.when}</p>
                <div className="flex flex-wrap gap-2"><Vetted w={w} />{w.vouches.map((v) => <Badge key={v.org}>Vouched for by {v.org}</Badge>)}{w.skills.map((k) => <Badge key={k}>{k}</Badge>)}</div>
                <p>{w.about}</p><Link className="w-fit font-semibold text-brand underline-offset-4 hover:underline" href={`/workers/${w.id}`}>See full profile</Link>
              </div>
            </details>
          );
        })}
      </div>
      <Btn kind="ghost" small className="mt-4 text-mute" onClick={() => act((x) => d.cancelJob(x, job.id), "Job canceled.")}>Cancel this job</Btn>
      <Sheet open={!!chosen} onClose={() => setPaying(null)} title="Review and pay">
        {chosen && <div className="grid gap-5">
          <div className="flex items-center gap-4"><Avatar w={d.find(s.workers, chosen.workerId)} size={52} /><div><p className="text-lg font-bold">{d.find(s.workers, chosen.workerId).name}</p><p className="text-mute">{job.title}</p></div></div>
          <Card><Bill q={d.quote(chosen.price, job.cat)} view="customer" /></Card>
          <Card className="flex items-center justify-between"><span><b className="block">Test card</b><span className="text-sm text-mute">Ends in 4242. No real money moves.</span></span><Badge tone="ok">Demo</Badge></Card>
          <Btn onClick={() => { if (act((x) => d.hire(x, chosen.id), "Hired. Your address is now shared with them.")) setPaying(null); }}>Pay {usd(d.quote(chosen.price, job.cat).total)} and hire</Btn>
          <p className="text-sm text-mute">Payment protection: the worker is paid 24 hours after the job is completed, unless you report a problem. If you cancel before work starts, you get everything back.</p>
        </div>}
      </Sheet>
    </section>
  );
  if (job.status === "hired") return <Card><p className="font-bold">You&apos;re all set for {day(job.date)}</p><p className="mt-1 text-mute">We&apos;ll update this page when work starts.</p><Btn kind="line" small className="mt-4" onClick={() => act((x) => d.cancelJob(x, job.id), "Canceled. You got a full refund.")}>Cancel for a full refund</Btn></Card>;
  if (job.status === "in_progress" || job.status === "redo") return <Card><p className="font-bold">{job.status === "redo" ? "The worker is coming back to put this right" : "Work is under way"}</p><p className="mt-1 text-mute">Your payment stays protected until it&apos;s done.</p></Card>;
  if (job.status === "completed") return <Confirm job={job} />;
  if (job.status === "disputed") return <Card><p className="font-bold">We&apos;re looking into it</p><p className="mt-1 text-mute">Your payment is on hold. Expect a decision within 2 business days.</p></Card>;
  if (job.status === "paid") return <Again job={job} />;
  return null;
}

const PROBLEMS = ["Not finished", "Poor quality", "Something was damaged", "Worker didn't show up", "I felt unsafe"];
function Confirm({ job }: { job: d.Job }) {
  const s = useS();
  const [open, setOpen] = useState(false), [why, setWhy] = useState(""), [more, setMore] = useState(""), [photo, setPhoto] = useState(false);
  const left = Math.max(0, Math.ceil(((job.completedAt ?? 0) + d.DAY - d.nowOf(s)) / d.HOUR));
  return (
    <Card className="border-brand">
      <h2 className="text-xl font-bold">How does it look?</h2><p className="mt-1 text-mute">Payment releases on its own in about {left} {left === 1 ? "hour" : "hours"}.</p>
      <div className="mt-4 flex flex-wrap gap-3"><Btn onClick={() => act((x) => d.releasePayment(x, job.id), "Thank you. Payment released.")}>Looks good, release payment</Btn><Btn kind="line" onClick={() => setOpen(true)}>Report a problem</Btn></div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Report a problem">
        <div className="grid gap-5"><fieldset><legend className="mb-2.5 text-sm font-semibold">What went wrong?</legend><div className="flex flex-wrap gap-2">{PROBLEMS.map((p) => <Chip key={p} on={why === p} onClick={() => setWhy(p)}>{p}</Chip>)}</div></fieldset>
          {why === "I felt unsafe" && <p className="rounded-xl bg-bad-soft p-4 text-sm font-medium text-bad">If you&apos;re in danger, call 911 first. We review safety reports within 1 hour.</p>}
          <Field label="Anything we should know? (optional)"><textarea rows={3} className={field + " py-3"} value={more} onChange={(e) => setMore(e.target.value)} /></Field>
          <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={photo} onChange={(e) => setPhoto(e.target.checked)} />Attach a sample photo</label>
          <Btn disabled={!why} onClick={() => { if (act((x) => d.openDispute(x, job.id, why, more, photo), "Reported. The payment is on hold.")) setOpen(false); }}>Send report</Btn></div>
      </Sheet>
    </Card>
  );
}

function Again({ job }: { job: d.Job }) {
  const s = useS(), router = useRouter(), w = d.find(s.workers, job.workerId);
  const [stars, setStars] = useState(0), [text, setText] = useState("");
  const review = s.reviews.find((r) => r.jobId === job.id);
  const again = (weekly: boolean) => { let id = ""; if (act((x) => { const [n, i] = d.rebook(x, job.id, weekly); id = i; return n; })) { toast(`We asked ${w.name.split(" ")[0]} to come back.`); router.push(`/jobs/${id}`); } };
  return (
    <div className="grid gap-4">
      <Card className="bg-soft text-on-soft"><h2 className="text-xl font-bold">Have {w.name.split(" ")[0]} back?</h2><p className="mt-1">Same person, same price of {usd(job.price)}, next {new Date(job.date).toLocaleDateString("en-US", { weekday: "long" })}. Nothing to fill in.</p><div className="mt-4 flex flex-wrap gap-3"><Btn onClick={() => again(false)}>Book again</Btn><Btn kind="line" onClick={() => again(true)}><Repeat className="size-4" />Make it weekly</Btn></div></Card>
      <Card>{review ? <><p className="font-bold">Your review: {review.rating} of 5</p>{review.comment && <p className="mt-1">{review.comment}</p>}</> : <>
        <h2 className="font-bold">Rate {w.name}</h2>
        <div className="mt-2 flex" role="group" aria-label="Star rating">{[1, 2, 3, 4, 5].map((n) => <button key={n} aria-label={`${n} ${n === 1 ? "star" : "stars"}`} aria-pressed={stars === n} onClick={() => setStars(n)} className="grid size-12 place-items-center"><Star className={cx("size-8 transition", n <= stars ? "fill-sun text-sun" : "text-mute")} /></button>)}</div>
        {stars > 0 && <div className="mt-3 grid gap-3"><textarea aria-label="Review comment" rows={2} placeholder="What went well? (optional)" className={field + " py-3"} value={text} onChange={(e) => setText(e.target.value)} /><Btn className="w-fit" onClick={() => act((x) => d.addReview(x, job.id, stars, text), "Review posted.")}>Post review</Btn></div>}
      </>}</Card>
    </div>
  );
}

function WorkerPanel({ job }: { job: d.Job }) {
  const s = useS();
  if (job.status === "open") return <Card><h2 className="mb-4 text-xl font-bold">{job.funder ? "Accept this job" : "Send an offer"}</h2>{job.invited && job.invited !== s.workerId ? <p className="text-mute">The customer asked for a specific worker.</p> : <OfferForm key={s.workerId} job={job} />}</Card>;
  if (job.workerId !== s.workerId) return <p className="rounded-2xl bg-panel p-5 text-mute">Someone else was hired for this job.</p>;
  if (job.status === "hired") return <Card><p className="mb-4 text-lg">You&apos;re hired. The address is on this page.</p><Btn onClick={() => act((x) => d.startJob(x, job.id), "Job started.")}>Start job</Btn></Card>;
  if (job.status === "in_progress" || job.status === "redo") return <Card><p className="mb-4 text-lg">{job.status === "redo" ? "Support asked for a redo. Mark it complete when it's fixed." : "All done? The customer will be asked to check the work."}</p><Btn onClick={() => act((x) => d.completeJob(x, job.id), "Marked complete.")}>Mark complete</Btn></Card>;
  if (job.status === "completed") return <Card><p className="text-lg">Nice work. You&apos;ll be paid within 24 hours unless the customer reports a problem.</p></Card>;
  if (job.status === "paid") { const p = s.payments.find((x) => x.jobId === job.id); return <Card className="bg-ok-soft text-ok"><p className="text-3xl font-bold">{usd(p?.takeHome ?? 0)} earned</p><p className="mt-1">On its way to your bank account.</p><BtnLink href="/work" kind="line" small className="mt-4">Find the next job</BtnLink></Card>; }
  if (job.status === "disputed") return <Card><p>The customer reported a problem, so payment is on hold. We&apos;ll decide within 2 business days.</p></Card>;
  return null;
}
function AdminPanel({ job }: { job: d.Job }) {
  const s = useS(), dis = s.disputes.find((x) => x.jobId === job.id && !x.decision);
  if (dis) return <DisputeCard dis={dis} />;
  if (job.status === "completed") return <Card><p className="mb-4">Waiting for the 24-hour window. Release early only if the customer has agreed.</p><Btn onClick={() => act((x) => d.releasePayment(x, job.id), "Payout released.")}>Release payout now</Btn></Card>;
  return <Card><p className="text-mute">{job.status === "open" ? `${s.offers.filter((o) => o.jobId === job.id).length} offers so far. No action needed.` : "No action needed."}</p></Card>;
}
function Chat({ job, me }: { job: d.Job; me: string }) {
  const s = useS(), [t, setT] = useState("");
  const all = s.messages.filter((m) => m.jobId === job.id);
  return (
    <section><h2 className="mb-3 font-bold">Messages</h2>
      <div className="grid gap-2">{all.map((m) => <p key={m.id} className={cx("w-fit max-w-[85%] rounded-2xl px-4 py-2.5", m.from === me ? "ms-auto bg-brand text-on-brand" : "bg-panel")}><span className="block text-xs opacity-80">{m.from}</span>{m.text}</p>)}{!all.length && <p className="text-sm text-mute">Keep messages here so support can help if anything goes wrong.</p>}</div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (act((x) => d.sendMessage(x, job.id, me, t))) setT(""); }}><input aria-label="Message" className={field} placeholder="Write a message" value={t} onChange={(e) => setT(e.target.value)} /><Btn type="submit" kind="line" disabled={!t.trim()}>Send</Btn></form>
    </section>
  );
}
