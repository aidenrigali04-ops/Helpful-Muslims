import Link from "next/link";
import type { Worker } from "@/lib/domain";
import { usd } from "@/lib/format";
import { Avatar, Photo, Rating } from "./ui";

const COVER: Record<string, string> = { w1: "lawn", w2: "clean", w3: "moving", w4: "school", w5: "painting", w6: "books", w7: "grocery", w8: "study", w11: "plumbing", w12: "electrical", w13: "heating", w14: "roofing" };
export const coverOf = (w: Worker) => COVER[w.id] ?? { home: "garden", trades: "repair", moving: "moving", tutoring: "study" }[w.cats[0]];
/** Fiverr-style card: work first, person second, price last. */
export function WorkerCard({ w }: { w: Worker }) {
  return (
    <Link href={`/workers/${w.id}`} className="group block">
      <div className="aspect-[5/3] overflow-hidden rounded-2xl bg-panel"><Photo name={coverOf(w)} className="transition duration-500 group-hover:scale-[1.04]" /></div>
      <div className="mt-3 flex items-center gap-2.5"><Avatar w={w} size={32} /><span className="font-semibold">{w.name}</span><span className="ms-auto"><Rating w={w} /></span></div>
      <p className="mt-2 group-hover:underline">{w.headline}</p>
      <p className="mt-1 text-sm text-mute">{w.area}</p>
      <p className="mt-2 font-bold">From {usd(w.rate)}</p>
    </Link>
  );
}
