"use client";
import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { AppShell, useS } from "@/components/shell";
import { BtnLink, Chip, Photo, StatusBadge, day, usd } from "@/components/ui";
import { service, type Job, type State } from "@/lib/domain";

export default function Page() {
  return <AppShell role="customer" title="My jobs" action={<BtnLink href="/post"><Plus className="size-5" />Post a job</BtnLink>}><Jobs /></AppShell>;
}
const line = (s: State, j: Job) => {
  const n = s.offers.filter((o) => o.jobId === j.id).length;
  const w = s.workers.find((x) => x.id === j.workerId)?.name;
  if (j.status === "open") return n ? `${n} ${n === 1 ? "offer" : "offers"} to compare` : "Waiting for offers";
  if (j.status === "completed") return `${w} finished. Check the work.`;
  if (j.status === "paid" && !s.reviews.some((r) => r.jobId === j.id)) return `Leave ${w} a review`;
  return w ? `With ${w}` : "";
};
function Jobs() {
  const s = useS();
  const [f, setF] = useState("active");
  const mine = s.jobs.filter((j) => j.mine);
  const done = (j: Job) => ["paid", "refunded", "canceled"].includes(j.status);
  const list = mine.filter((j) => (f === "active" ? !done(j) : done(j)));
  return (
    <>
      <div className="mb-6 flex gap-2"><Chip on={f === "active"} onClick={() => setF("active")}>Active</Chip><Chip on={f === "done"} onClick={() => setF("done")}>Finished</Chip></div>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {f === "active" && s.draft && (
          <Link href="/post" className="group"><div className="grid aspect-[8/5] place-items-center rounded-2xl border border-dashed border-line bg-panel p-6 text-center font-semibold group-hover:border-ink/40">{s.draft.text}</div><p className="mt-3 font-semibold">Unfinished draft</p><p className="text-sm text-mute">Saved automatically. Finish posting it.</p></Link>
        )}
        {list.map((j) => (
          <Link key={j.id} href={`/jobs/${j.id}`} className="group">
            <div className="relative aspect-[8/5] overflow-hidden rounded-2xl border border-line bg-panel"><Photo name={service(j.service).photo} className="transition duration-500 group-hover:scale-[1.03]" /><span className="absolute start-3 top-3"><StatusBadge s={j.status} /></span></div>
            <div className="mt-3 flex items-baseline justify-between gap-3"><p className="truncate font-semibold">{j.title}</p><p className="font-semibold">{usd(j.price)}</p></div>
            <p className="text-sm text-mute">{line(s, j)} · {day(j.date)}{j.weekly && " · weekly"}</p>
          </Link>
        ))}
        {f === "active" && <Link href="/post" className="grid aspect-[8/5] place-items-center rounded-2xl border border-dashed border-line text-mute transition hover:border-brand hover:text-ink"><span className="flex items-center gap-2 font-semibold"><Plus className="size-5" />New job</span></Link>}
      </div>
      {f === "done" && !list.length && <p className="text-mute">Finished jobs will show here, ready to book again.</p>}
    </>
  );
}
