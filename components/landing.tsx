"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus } from "lucide-react";
import { quote } from "@/lib/domain";
import { cx, usd } from "./ui";

export function HeroSearch() {
  const [q, setQ] = useState(""), router = useRouter();
  return (
    <form onSubmit={(e) => { e.preventDefault(); router.push(q.trim() ? `/post?q=${encodeURIComponent(q.trim())}` : "/post"); }} className="flex max-w-2xl flex-col gap-2 rounded-2xl bg-white p-2 sm:flex-row">
      <input aria-label="What do you need help with?" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Mow my lawn Saturday, $40" className="min-h-13 min-w-0 flex-1 rounded-xl px-4 text-lg text-[#101218] placeholder:text-[#666a76] focus:outline-none" />
      <button className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[#1c3fc4] px-6 text-lg font-semibold text-white transition hover:bg-[#15319c]">Get offers<ArrowRight className="size-5 rtl:rotate-180" aria-hidden /></button>
    </form>
  );
}

export function PriceDemo() {
  const [p, setP] = useState(4000);
  const q = quote(p, "moving");
  return (
    <div className="rounded-3xl bg-panel p-6 sm:p-10">
      <label className="flex items-baseline justify-between gap-4"><span className="font-semibold">Job price</span><output className="text-4xl font-bold">{usd(p)}</output></label>
      <input type="range" aria-label="Job price" min={3000} max={20000} step={500} value={p} onChange={(e) => setP(Number(e.target.value))} className="mt-4 h-11 w-full" />
      <div className="mt-6 flex h-16 overflow-hidden rounded-xl text-sm font-semibold"><div className="flex items-center bg-brand px-4 text-on-brand" style={{ width: `${(q.takeHome / q.total) * 100}%` }}>Worker</div><div className="flex-1 bg-sun" /></div>
      <dl className="mt-6 grid gap-5 sm:grid-cols-3">{[["You pay", q.total, "Job plus 5%, before tax"], ["Worker takes home", q.takeHome, "Job minus 10%"], ["We collect", q.platform, "Covers checks, support and payment protection"]].map(([l, v, h]) => <div key={l}><dt className="text-sm text-mute">{l}</dt><dd className="text-2xl font-bold">{usd(v as number)}</dd><dd className="mt-1 text-sm text-mute">{h}</dd></div>)}</dl>
    </div>
  );
}

const SIDES = {
  "I need help": [["Say it in one sentence", "Type what you need the way you'd text a neighbor. We fill in the service, day and a fair price."], ["Compare real offers", "Open any offer to see reviews, checks and what the worker says. Your address stays hidden."], ["Pay with protection", "Your payment is held until the job is done, and released 24 hours later if all is well."], ["Book them again in one tap", "Found someone good? Same person, same price, next week or every week."]],
  "I want to earn": [["Tell us what you can do", "Name, area and the kind of work you like. It takes about a minute."], ["Pass three checks", "ID, bank account and background. The same written standard for everyone."], ["See your pay before you say yes", "Every job shows what you take home after fees. You set your price and choose your jobs."], ["Get paid after 24 hours", "Mark the job complete, and the payment is on its way the next day."]],
};
/** Upwork-style: pick a side, expand only the step you care about. */
export function Steps() {
  const [side, setSide] = useState<keyof typeof SIDES>("I need help");
  return (
    <div>
      <div className="inline-flex rounded-xl bg-panel p-1" role="group" aria-label="Choose your side">{(Object.keys(SIDES) as (keyof typeof SIDES)[]).map((k) => <button key={k} aria-pressed={side === k} onClick={() => setSide(k)} className={cx("min-h-11 rounded-lg px-5 font-semibold transition", side === k ? "bg-raise shadow-sm" : "text-mute")}>{k}</button>)}</div>
      <div className="mt-6 divide-y divide-line border-y border-line" key={side}>{SIDES[side].map(([t, x], i) => <details key={t} name="steps" open={i === 0} className="group"><summary className="flex min-h-18 list-none items-center gap-5 py-4 text-xl font-semibold sm:text-2xl"><span className="w-6 text-base text-mute">{i + 1}</span><span className="flex-1">{t}</span><Plus className="size-5 shrink-0 transition group-open:rotate-45" aria-hidden /></summary><p className="max-w-xl ps-11 pb-6 text-lg text-mute">{x}</p></details>)}</div>
    </div>
  );
}
