"use client";
import { useParams } from "next/navigation";
import { Check, HeartHandshake } from "lucide-react";
import { Footer, Gate, PublicHeader, useS } from "@/components/shell";
import { Avatar, Badge, BtnLink, Card, Empty, Photo, Rating, Vetted, day, usd } from "@/components/ui";
import { coverOf } from "@/components/worker-card";

export default function Page() {
  return <><PublicHeader /><main className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><Gate><Profile /></Gate></main><Footer /></>;
}
function Profile() {
  const s = useS(), { id } = useParams<{ id: string }>();
  const w = s.workers.find((x) => x.id === id && x.approved && !x.suspended);
  if (!w) return <Empty title="This profile isn't available"><BtnLink href="/workers" kind="line">Browse workers</BtnLink></Empty>;
  const reviews = s.reviews.filter((r) => r.workerId === w.id);
  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
      <div className="grid content-start gap-8">
        <div className="flex items-center gap-5"><Avatar w={w} size={80} /><div><h1 className="text-3xl font-bold">{w.name}</h1><p className="mt-1 text-lg">{w.headline}</p><div className="mt-2 flex flex-wrap items-center gap-3"><Rating w={w} /><Vetted w={w} /><span className="text-sm text-mute">{w.area}</span></div></div></div>
        <div className="aspect-[2/1] overflow-hidden rounded-3xl"><Photo name={coverOf(w)} eager /></div>
        <section><h2 className="text-xl font-bold">About</h2><p className="mt-2 max-w-prose text-lg">{w.about}</p><div className="mt-4 flex flex-wrap gap-2">{w.skills.map((k) => <Badge key={k}>{k}</Badge>)}</div></section>
        <section><h2 className="text-xl font-bold">Reviews</h2>
          <div className="mt-3 divide-y divide-line">{reviews.length ? reviews.map((r) => <article key={r.id} className="py-4"><p className="font-semibold">{r.author} <span className="font-normal text-mute">gave {r.rating} of 5 · {day(r.at)}</span></p><p className="mt-1">{r.comment || "No comment left."}</p></article>) : <p className="py-3 text-mute">No written reviews yet.</p>}</div>
        </section>
      </div>
      <Card className="h-fit lg:sticky lg:top-36">
        <p className="text-sm text-mute">Jobs from</p><p className="text-3xl font-bold">{usd(w.rate)}</p>
        <BtnLink href={`/post?worker=${w.id}`} className="mt-4 w-full">Ask {w.name.split(" ")[0]} for help</BtnLink>
        <ul className="mt-6 grid gap-3 text-sm">
          {["ID and bank account checked", "Background check passed", `${w.completed} jobs completed`, w.proof, ...w.licenses.map((l) => `Trade license ${l.no} verified`), ...(w.contractorNo ? [`Contractor number ${w.contractorNo}`] : [])].map((x) => <li key={x} className="flex gap-2.5"><Check className="size-4 shrink-0 text-ok" aria-hidden />{x}</li>)}
        </ul>
        {w.vouches.length > 0 && <div className="mt-6 rounded-xl bg-panel p-4 text-sm"><p className="flex items-center gap-2 font-semibold"><HeartHandshake className="size-4" aria-hidden />Community vouched</p><p className="mt-1">{w.vouches.map((v) => `${v.org} (${v.kind.toLowerCase()})`).join(", ")}</p><p className="mt-2 text-mute">A vouch means they know this person. It isn&apos;t a promise about the quality of the work.</p></div>}
      </Card>
    </div>
  );
}
