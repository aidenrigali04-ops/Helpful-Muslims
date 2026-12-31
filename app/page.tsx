import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer, PublicHeader } from "@/components/shell";
import { HeroSearch, PriceDemo, Steps } from "@/components/landing";
import { Faq } from "@/components/faq";
import { WorkerCard } from "@/components/worker-card";
import { BtnLink, Photo, Tiles } from "@/components/ui";
import { usd } from "@/lib/format";
import { CATS, SERVICES, type Cat } from "@/lib/domain";
import { SAMPLE_WORKERS } from "@/lib/seed";

const wrap = "mx-auto max-w-7xl px-4 sm:px-6";
const TINT = ["bg-[#143a2b]", "bg-[#123a63]", "bg-[#5a2a18]", "bg-[#3d2558]", "bg-[#5b1d3a]", "bg-[#134247]", "bg-[#4a3a0e]", "bg-[#143a2b]", "bg-[#123a63]"];

export default function Home() {
  const popular = ["lawn", "clean", "plumbing", "moving", "electrical", "school", "painting", "assembly", "grocery"].map((id) => SERVICES.find((s) => s.id === id)!);
  return (
    <>
      <PublicHeader />
      <main>
        <section className={`${wrap} pt-4 sm:pt-6`}>
          <div className="relative isolate overflow-hidden rounded-3xl bg-night text-white">
            <div className="relative -z-10 h-52 md:absolute md:inset-y-0 md:end-0 md:h-auto md:w-[62%]"><Photo name="tutor" eager className="object-[48%_12%] md:object-[48%_30%]" /><div className="absolute inset-0 bg-linear-to-t from-[#0c1022] via-transparent to-transparent md:bg-linear-to-r md:via-[#0c1022]/35 md:via-40% md:rtl:bg-linear-to-l" /></div>
            <div className="flex flex-col justify-center gap-6 px-5 pt-3 pb-10 sm:px-14 md:min-h-[560px] md:gap-7 md:py-16">
              <h1 className="rise max-w-2xl text-[2.6rem] leading-[1.04] font-bold tracking-[-0.04em] sm:text-6xl">Trusted local help, rooted in the Muslim community.</h1>
              <p className="rise max-w-lg text-lg text-white/85 [animation-delay:80ms]">Open to everyone in Tacoma. Say what you need, compare offers from vetted neighbors, and pay when it&apos;s done.</p>
              <div className="rise [animation-delay:160ms]"><HeroSearch /></div>
              <div className="rise flex flex-wrap gap-2 [animation-delay:240ms]">{popular.slice(0, 4).map((s) => <Link key={s.id} href={`/post?service=${s.id}`} className="inline-flex min-h-11 items-center rounded-full border border-white/40 px-4 text-sm font-medium transition hover:bg-white hover:text-[#101218]">{s.name}</Link>)}</div>
            </div>
          </div>
        </section>

        <section className="pt-20">
          <h2 className={`${wrap} text-3xl font-bold sm:text-4xl`}>Popular right now</h2>
          <div className="no-bar mt-7 flex snap-x rail gap-4 overflow-x-auto">
            {popular.map((s, i) => <Link key={s.id} href={`/post?service=${s.id}`} className={`${TINT[i]} group flex w-52 shrink-0 snap-start flex-col rounded-2xl p-2 text-white`}><span className="px-3 pt-3 text-xl leading-tight font-semibold">{s.name}</span><span className="px-3 pt-1 pb-4 text-sm text-white/85">from {usd(s.low)}</span><span className="mt-auto block aspect-square overflow-hidden rounded-xl"><Photo name={s.photo} className="transition duration-500 group-hover:scale-105" /></span></Link>)}
          </div>
        </section>

        <section className={`${wrap} grid gap-12 pt-28 lg:grid-cols-[2fr_3fr]`}>
          <div><h2 className="text-4xl font-bold sm:text-5xl">From &ldquo;I need a hand&rdquo; to done.</h2><BtnLink href="/post" className="mt-7">Post a job for free</BtnLink></div>
          <Steps />
        </section>

        <section className={`${wrap} pt-28`}>
          <div className="mb-8 grid items-end gap-4 md:grid-cols-2"><h2 className="text-4xl font-bold sm:text-5xl">Everyone sees the same numbers.</h2><p className="text-lg text-mute md:justify-self-end md:max-w-md">Customers see the full price before they pay. Workers see their take-home pay before they say yes.</p></div>
          <PriceDemo />
        </section>

        <section className={`${wrap} pt-28`}>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><h2 className="text-3xl font-bold sm:text-4xl">Neighbors ready to help</h2><p className="mt-2 text-mute">Sample profiles for this demo</p></div><Link href="/workers" className="inline-flex min-h-11 items-center gap-2 font-semibold hover:underline">See everyone<ArrowRight className="size-4 rtl:rotate-180" aria-hidden /></Link></div>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">{SAMPLE_WORKERS.slice(0, 4).map((w) => <WorkerCard key={w.id} w={w} />)}</div>
        </section>

        <section className={`${wrap} pt-28`}>
          <div className="relative isolate overflow-hidden rounded-3xl bg-[#1c3fc4] text-white">
            <Tiles className="absolute inset-y-0 end-0 -z-10 hidden !w-2/5 text-[#3c5fe6] md:block" />
            <div className="max-w-2xl px-6 py-16 sm:px-14 sm:py-24"><h2 className="text-4xl font-bold sm:text-5xl">Community Jobs: help for one neighbor, paid work for another.</h2><p className="mt-5 text-lg text-white/90">A masjid, nonprofit or business sets a budget and approves a request, like moving a new family into their apartment. A local worker does the job and keeps 100% of the pay. The person helped is never named.</p>
              <div className="mt-8 flex flex-wrap gap-3"><Link href="/partner" className="inline-flex min-h-12 items-center rounded-xl bg-white px-5 font-semibold text-[#15319c] transition hover:bg-white/90">Fund a job</Link><Link href="/how-it-works#community" className="inline-flex min-h-12 items-center rounded-xl px-5 font-semibold ring-1 ring-white/60 transition hover:bg-white/10">See how it works</Link></div></div>
          </div>
        </section>

        <section className={`${wrap} pt-28`}>
          <h2 className="mb-8 text-3xl font-bold sm:text-4xl">Four things we do well</h2>
          <div className="grid gap-4 md:grid-cols-4 md:grid-rows-2">{(Object.keys(CATS) as Cat[]).map((c, i) => <Link key={c} href={`/workers?cat=${c}`} className={`group relative isolate flex min-h-60 items-end overflow-hidden rounded-3xl text-white ${["md:col-span-2 md:row-span-2", "md:col-span-2", "", ""][i]}`}><span className="absolute inset-0 -z-10"><Photo name={i === 0 ? "kitchen" : CATS[c].photo} className="transition duration-700 group-hover:scale-[1.03]" /><span className="absolute inset-0 bg-linear-to-t from-black/80 via-black/25 to-transparent" /></span><span className="p-6"><b className="block text-2xl">{CATS[c].name}</b><span className="text-white/90">{CATS[c].blurb}</span></span></Link>)}</div>
        </section>

        <section className={`${wrap} grid gap-10 pt-28 lg:grid-cols-[2fr_3fr]`}><h2 className="text-4xl font-bold sm:text-5xl">Good questions</h2><Faq /></section>

        <section className={`${wrap} pt-28`}><div className="flex flex-wrap items-center justify-between gap-8 border-t border-line pt-12"><div><h2 className="text-4xl font-bold sm:text-5xl">Earn by helping your neighbors.</h2><p className="mt-3 text-lg text-mute">Your prices, your hours, your choice of jobs.</p></div><BtnLink href="/work/profile" kind="dark">Start earning</BtnLink></div></section>
      </main>
      <Footer />
    </>
  );
}
