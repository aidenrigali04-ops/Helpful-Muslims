"use client";
import { useState } from "react";
import { useS } from "./shell";
import { Bill, Btn, Field, PriceInput, field } from "./ui";
import { act } from "@/lib/store";
import { acceptCommunityJob, find, offerProblem, quote, sendOffer, type Job } from "@/lib/domain";

/** Send an offer, or accept a set-price Community Job. Take-home pay updates as the price changes. */
export function OfferForm({ job, onDone }: { job: Job; onDone?: () => void }) {
  const s = useS(), w = find(s.workers, s.workerId);
  const [price, setPrice] = useState<number | null>(job.price);
  const [msg, setMsg] = useState("I live nearby and can take care of this for you.");
  const [when, setWhen] = useState("At the time you asked for");
  const community = !!job.funder;
  const p = community ? job.price : price ?? 0;
  const why = offerProblem(w, job, p);
  const sent = s.offers.find((o) => o.jobId === job.id && o.workerId === w.id);
  if (sent) return <div className="rounded-2xl bg-soft p-5 text-on-soft"><p className="font-bold">Offer sent</p><p className="mt-1">You&apos;ll take home <b>${(quote(sent.price, job.cat).takeHome / 100).toFixed(2)}</b> if you&apos;re hired.</p></div>;
  return (
    <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); if (act((x) => (community ? acceptCommunityJob(x, job.id, w.id) : sendOffer(x, { jobId: job.id, workerId: w.id, price: p, message: msg, when })), community ? "Job accepted. The address is now visible." : "Offer sent.")) onDone?.(); }}>
      {!community && <>
        <div><span className="mb-1.5 block text-sm font-semibold">Your price</span><PriceInput label="Your price" value={price} onChange={setPrice} /></div>
        <Field label="When you can come"><input className={field} value={when} onChange={(e) => setWhen(e.target.value)} /></Field>
        <Field label="Message"><textarea className={field + " py-3"} rows={2} value={msg} onChange={(e) => setMsg(e.target.value)} /></Field>
      </>}
      <div className="rounded-2xl bg-panel px-5 py-3"><Bill q={quote(p, job.cat, community)} view="worker" community={community} /></div>
      {why && <p role="alert" className="rounded-xl bg-warn-soft p-4 text-sm font-medium text-warn">{why}</p>}
      <Btn type="submit" disabled={!!why}>{community ? "Accept this job" : "Send offer"}</Btn>
    </form>
  );
}
