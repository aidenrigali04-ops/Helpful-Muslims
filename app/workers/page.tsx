"use client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Footer, Gate, PublicHeader, useS } from "@/components/shell";
import { BtnLink, Chip, Empty, field } from "@/components/ui";
import { WorkerCard } from "@/components/worker-card";
import { AREAS, CATS, isVetted, understand, type Cat } from "@/lib/domain";
import { SERVICES } from "@/lib/domain";

export default function Page() {
  return <><PublicHeader /><main className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><Gate><Suspense><Browse /></Suspense></Gate></main><Footer /></>;
}
function Browse() {
  const s = useS(), p = useSearchParams();
  return <Results key={p.toString()} s={s} cat0={(p.get("cat") as Cat) || null} q0={p.get("q") ?? ""} />;
}
function Results({ s, cat0, q0 }: { s: ReturnType<typeof useS>; cat0: Cat | null; q0: string }) {
  const [q, setQ] = useState(q0);
  const [cat, setCat] = useState<Cat | null>(cat0);
  const [area, setArea] = useState("");
  const [sort, setSort] = useState("rating");
  const sv = SERVICES.find((x) => x.id === understand(q).service);
  const list = s.workers.filter(isVetted)
    .filter((w) => (!cat || w.cats.includes(cat)) && (!area || w.area === area))
    .filter((w) => !q.trim() || `${w.name} ${w.headline} ${w.skills.join(" ")} ${w.about}`.toLowerCase().includes(q.trim().toLowerCase()) || (sv && w.skills.includes(sv.name)))
    .sort((a, b) => (sort === "price" ? a.rate - b.rate : b.rating - a.rating || b.reviews - a.reviews));
  return (
    <>
      <h1 className="text-3xl font-bold sm:text-4xl">{cat ? CATS[cat].name : "Find local help"}</h1>
      <p className="mt-2 text-mute">Every worker shown has passed an ID, bank and background check.</p>
      <div className="mt-6 grid gap-3 md:grid-cols-[1fr_200px_200px]">
        <label className="relative"><span className="sr-only">Search workers</span><Search className="absolute start-4 top-1/2 size-5 -translate-y-1/2 text-mute" aria-hidden /><input type="search" className={field + " ps-12"} placeholder="Try lawn, algebra or moving" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <select aria-label="Area" className={field} value={area} onChange={(e) => setArea(e.target.value)}><option value="">All areas</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
        <select aria-label="Sort" className={field} value={sort} onChange={(e) => setSort(e.target.value)}><option value="rating">Highest rated</option><option value="price">Lowest price</option></select>
      </div>
      <div className="mt-4 flex flex-wrap gap-2"><Chip on={!cat} onClick={() => setCat(null)}>All</Chip>{(Object.keys(CATS) as Cat[]).map((c) => <Chip key={c} on={cat === c} onClick={() => setCat(c)}>{CATS[c].name}</Chip>)}</div>
      <p className="mt-8 mb-4 text-sm text-mute" role="status">{list.length} {list.length === 1 ? "worker" : "workers"}</p>
      {list.length ? <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{list.map((w) => <WorkerCard key={w.id} w={w} />)}</div>
        : <Empty title="No one matches that yet"><p className="mb-4">Post the job and vetted workers will come to you.</p><BtnLink href={`/post?q=${encodeURIComponent(q)}`}>Post this job</BtnLink></Empty>}
    </>
  );
}
