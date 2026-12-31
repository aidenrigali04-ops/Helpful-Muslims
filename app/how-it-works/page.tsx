import type { Metadata } from "next";
import { Footer, PublicHeader } from "@/components/shell";
import { PriceDemo, Steps } from "@/components/landing";
import { Faq } from "@/components/faq";
import { BtnLink } from "@/components/ui";

export const metadata: Metadata = { title: "How it works" };
const FLOW = [["A partner sets a budget", "Any masjid, nonprofit or business can start, for example with $500 a month."], ["Their coordinator approves a request", "The organization decides who qualifies. We never see donations, only completed work."], ["The job goes live without a name", "Workers see the task, the area and the pay. The person's name and story stay private."], ["A vetted worker keeps 100%", "There's no worker fee. The funder pays 5% on top."], ["The partner gets a clear report", "Jobs done, hours worked and money spent."]];
export default function Page() {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <h1 className="max-w-3xl text-5xl font-bold tracking-[-0.04em] sm:text-6xl">Simple for you. Fair for them.</h1>
        <p className="mt-4 text-lg text-mute">Trusted local help, rooted in the Muslim community and open to everyone in Tacoma.</p>
        <div className="mt-12"><Steps /></div>
        <h2 className="mt-24 mb-6 text-3xl font-bold sm:text-4xl">What it costs</h2><PriceDemo />
        <section id="community" className="scroll-mt-36 pt-24"><h2 className="text-3xl font-bold sm:text-4xl">Community Jobs</h2>
          <ol className="mt-6 divide-y divide-line border-y border-line">{FLOW.map(([t, x], i) => <li key={t} className="grid gap-1 py-5 sm:grid-cols-[2rem_1fr_1fr] sm:gap-6"><span className="text-mute">{i + 1}</span><b className="text-lg">{t}</b><span className="text-mute">{x}</span></li>)}</ol><BtnLink href="/partner" className="mt-8">See the partner view</BtnLink></section>
        <h2 className="mt-24 mb-6 text-3xl font-bold sm:text-4xl">Good questions</h2><Faq />
      </main>
      <Footer />
    </>
  );
}
