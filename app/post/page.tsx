"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, Sparkles } from "lucide-react";
import { AppShell, useS } from "@/components/shell";
import { Avatar, Bill, Btn, Card, Chip, Field, Photo, PriceInput, field, usd } from "@/components/ui";
import { act } from "@/lib/store";
import { AREAS, CATS, DAY, SERVICES, nowOf, postJob, priceProblem, quote, service, understand } from "@/lib/domain";

export default function Page() {
  return <AppShell role="customer"><Suspense><Composer /></Suspense></AppShell>;
}

const WEEK = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
function Composer() {
  const s = useS(), router = useRouter(), q = useSearchParams();
  const now = nowOf(s);
  const invited = s.workers.find((w) => w.id === q.get("worker")) ?? null;
  const first = q.get("q") ?? s.draft?.text ?? "";
  const g0 = understand(first);
  const [text, setText] = useState(first);
  const [svc, setSvc] = useState<string | null>(q.get("service") ?? (q.get("q") ? null : s.draft?.service ?? null));
  const [price, setPrice] = useState<number | null>(q.get("q") ? null : s.draft?.price ?? null);
  const [dayName, setDay] = useState<string | null>(q.get("q") ? null : s.draft?.day || null);
  const [area, setArea] = useState(s.draft?.area || "North End");
  const [address, setAddress] = useState(s.draft?.address || "118 Sample St");
  const [minor, setMinor] = useState(false);
  const [adult, setAdult] = useState(false);
  const [weekly, setWeekly] = useState(false);
  const started = useRef(0);
  useEffect(() => { started.current = Date.now(); }, []);

  // What the person picked wins; otherwise use what their sentence says.
  const g = text === first ? g0 : understand(text);
  const pool = invited ? SERVICES.filter((x) => invited.cats.includes(x.cat)) : SERVICES;
  const guess = pool.some((x) => x.id === g.service) ? g.service : null;
  const sid = svc ?? guess ?? (invited ? pool.find((x) => x.name === invited.skills[0])?.id ?? pool[0].id : null);
  const sv = sid ? service(sid) : null;
  const amount = price ?? g.price ?? sv?.suggest ?? null;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now + i * DAY); d.setHours(10, 0, 0, 0);
    if (i === 0) d.setTime(Math.max(d.getTime(), now + 2 * 3_600_000));
    return { key: WEEK[d.getDay()], at: d.getTime(), label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : `${d.toLocaleDateString("en-US", { weekday: "short" })} ${d.getDate()}` };
  });
  const said = dayName ?? g.day;
  const pick = days.find((d, i) => d.key === said || (said === "today" && i === 0) || (said === "tomorrow" && i === 1)) ?? days[2];

  useEffect(() => {
    const t = setTimeout(() => { if (text.trim()) act((x) => ({ ...x, draft: { text, service: svc, price, day: dayName ?? "", area, address } })); }, 700);
    return () => clearTimeout(t);
  }, [text, svc, price, dayName, area, address]);

  const problem = amount === null ? null : priceProblem(amount);
  const post = () => {
    let id = "";
    const clean = text.trim().replace(/[,;]?\s*(for\s+)?\$\s?\d+(\.\d+)?/i, "").trim();
    const title = clean ? clean[0].toUpperCase() + clean.slice(1) : sv?.name ?? "";
    const secs = Math.max(1, Math.round((Date.now() - started.current) / 1000));
    if (act((x) => {
      const [n, jid] = postJob(x, { title: title.slice(0, 90), description: title.length > 90 ? clean : "", service: sid ?? "", price: amount ?? 0, date: pick.at, area, address, invited: invited?.id, weekly, minor: sv?.cat === "tutoring" && minor, adultNearby: adult, postSeconds: secs });
      id = jid; return n;
    }, `Posted in ${secs} seconds. Offers are on the way.`)) router.push(`/jobs/${id}`);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <form onSubmit={(e) => { e.preventDefault(); post(); }} className="grid content-start gap-7">
        <div>
          <h1 className="mb-5 text-3xl font-bold sm:text-4xl">What do you need done?</h1>
          {invited && <p className="mb-4 flex items-center gap-3"><Avatar w={invited} size={36} /><span>Only <b>{invited.name}</b> will see this job.</span></p>}
          <textarea aria-label="What do you need done?" autoFocus rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Mow my front lawn Saturday, $40" className="w-full resize-none rounded-2xl border-2 border-line bg-raise p-5 text-xl placeholder:text-mute focus:border-brand focus:outline-none" />
          <p className="mt-2 flex items-center gap-2 text-sm text-mute"><Sparkles className="size-4" aria-hidden />{g.service ? "We filled in the rest from your words. Change anything." : "Write it the way you'd text a neighbor."}</p>
        </div>
        <fieldset><legend className="mb-2.5 text-sm font-semibold">Service</legend>
          <div className="flex flex-wrap gap-2">{pool.map((x) => <Chip key={x.id} on={sid === x.id} onClick={() => { setSvc(x.id); if (g.price === null) setPrice(null); }}>{x.name}</Chip>)}</div>
        </fieldset>
        {sv?.licensed && <p className="-mt-3 text-sm text-mute">Only workers with a verified {sv.name.toLowerCase()} license can send you offers.</p>}
        <fieldset><legend className="mb-2.5 text-sm font-semibold">Day</legend>
          <div className="flex flex-wrap gap-2">{days.map((d) => <Chip key={d.at} on={pick.at === d.at} onClick={() => setDay(d.key)}>{d.label}</Chip>)}</div>
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><span className="mb-1.5 block text-sm font-semibold">Your price</span><PriceInput value={amount} onChange={(c) => setPrice(c ?? 0)} />
            <p className={problem ? "mt-1.5 text-sm font-medium text-bad" : "mt-1.5 text-sm text-mute"}>{problem ?? (sv ? `Most people pay ${usd(sv.low)} to ${usd(sv.high)}` : "Pick a service to see typical prices")}</p></div>
          <Field label="Area"><select className={field} value={area} onChange={(e) => setArea(e.target.value)}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></Field>
        </div>
        <Field label="Address" hint="Hidden until you hire someone."><span className="relative block"><Lock className="absolute start-4 top-1/2 size-4 -translate-y-1/2 text-mute" aria-hidden /><input className={field + " ps-11"} value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" /></span></Field>
        {sv?.cat === "tutoring" && (
          <div className="grid gap-1 rounded-2xl bg-panel p-4">
            <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={minor} onChange={(e) => setMinor(e.target.checked)} />The student is under 18</label>
            {minor && <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={adult} onChange={(e) => setAdult(e.target.checked)} />A parent or guardian will be nearby the whole time</label>}
            <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5" checked={weekly} onChange={(e) => setWeekly(e.target.checked)} />I want this every week</label>
          </div>
        )}
        <Btn type="submit" disabled={!sid || !!problem || !amount || (minor && sv?.cat === "tutoring" && !adult)} className="w-full text-lg lg:hidden">Post job</Btn>
      </form>
      <Card className="h-fit overflow-hidden !p-0 lg:sticky lg:top-8">
        <div className="h-36 bg-panel">{sv && <Photo name={sv.photo} eager />}</div>
        <div className="p-5">
          <p className="font-bold">{sv?.name ?? "Your job"}</p><p className="mb-3 text-sm text-mute">{sv ? `${CATS[sv.cat].name} · ` : ""}{area} · {pick.label}</p>
          {sv && amount ? <Bill q={quote(amount, sv.cat)} view="customer" /> : <p className="text-sm text-mute">The full price shows here before you post.</p>}
          <Btn onClick={post} disabled={!sid || !!problem || !amount || (minor && sv?.cat === "tutoring" && !adult)} className="mt-5 hidden w-full lg:flex">Post job</Btn>
          <p className="mt-3 text-center text-sm text-mute">Posting is free. You pay when you hire.</p>
        </div>
      </Card>
    </div>
  );
}
