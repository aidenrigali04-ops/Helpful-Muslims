"use client";
import { useState } from "react";
import { useS } from "./shell";
import { Badge, Btn, Card, Photo, PriceInput, usd } from "./ui";
import { act } from "@/lib/store";
import { find, service, settleDispute, type Dispute } from "@/lib/domain";

export function DisputeCard({ dis }: { dis: Dispute }) {
  const s = useS(), job = find(s.jobs, dis.jobId), pay = s.payments.find((p) => p.jobId === job.id)!;
  const [part, setPart] = useState<number | null>(null);
  const settle = (d: "paid" | "refunded" | "redo", r = 0) => act((x) => settleDispute(x, dis.id, d, r), { paid: r ? "Settled with a partial refund." : "Settled. Worker paid in full.", refunded: "Settled. Customer refunded in full.", redo: "Settled. Worker will redo the job." }[d]);
  return (
    <Card>
      <div className="flex flex-wrap items-start gap-5">
        {dis.photo && <div className="size-28 overflow-hidden rounded-xl"><Photo name={service(job.service).photo} /></div>}
        <div className="min-w-56 flex-1"><Badge tone="bad">{dis.reason}</Badge><p className="mt-2 text-lg font-bold">{job.title}</p><p className="text-mute">{job.customer} and {find(s.workers, job.workerId).name} · {usd(pay.total)} on hold</p>{dis.detail && <p className="mt-2">&ldquo;{dis.detail}&rdquo;</p>}</div>
      </div>
      {dis.decision ? <p className="mt-4 font-semibold">{{ paid: dis.refunded ? `Settled: ${usd(dis.refunded)} returned to the customer, worker paid the rest` : "Settled: worker paid in full", refunded: `Settled: ${usd(dis.refunded)} refunded`, redo: "Settled: redo agreed" }[dis.decision]}</p> : <>
        <div className="mt-5 flex flex-wrap gap-2"><Btn small onClick={() => settle("paid")}>Pay worker</Btn><Btn small kind="line" onClick={() => settle("refunded")}>Refund {usd(pay.total)}</Btn><Btn small kind="line" onClick={() => settle("redo")}>Ask for a redo</Btn></div>
        <details className="mt-3"><summary className="flex min-h-11 w-fit items-center text-sm font-semibold underline underline-offset-4">Refund part of it</summary><div className="flex max-w-sm gap-2"><PriceInput label="Amount of the job price to refund" value={part} onChange={setPart} /><Btn kind="line" disabled={!part} onClick={() => settle("paid", part ?? 0)}>Refund part</Btn></div><p className="mt-2 text-sm text-mute">Taken off the {usd(pay.price)} job price. Fees and tax adjust to match.</p></details>
      </>}
    </Card>
  );
}
