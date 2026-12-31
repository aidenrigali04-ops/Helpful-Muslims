import { ChevronDown } from "lucide-react";
const QA = [
  ["Is this only for Muslims?", "No. Anyone can post a job, and anyone who passes the checks can work. We never ask about religion. The Muslim community built this as a way to serve its neighbors, all of them."],
  ["What if something goes wrong?", "Report it within 24 hours of the job being marked complete. The payment stays on hold while we decide, normally within 2 business days. The job can be paid, refunded or done again. Safety reports are reviewed within 1 hour."],
  ["How are workers checked?", "Everyone passes an ID, bank and background check before their first offer. Their first three jobs are limited to $150 each."],
  ["What does Community vouched mean?", "A local organization or past employer confirmed they know the person. It can be a masjid, church, school, nonprofit or employer. It isn't a promise about the quality of the work."],
  ["What can't I book?", "Childcare, personal care and passenger rides."],
  ["Who does plumbing, electrical, heating and roofing work?", "Only workers whose trade license we have verified can send offers on those jobs. Any repair or painting job of $500 or more also needs a verified contractor number."],
];
export const Faq = () => (
  <div className="divide-y divide-line border-y border-line">{QA.map(([q, a]) => <details key={q} className="group"><summary className="flex min-h-16 list-none items-center justify-between gap-4 py-4 text-lg font-semibold">{q}<ChevronDown className="size-5 shrink-0 transition group-open:rotate-180" aria-hidden /></summary><p className="max-w-2xl pb-5 text-mute">{a}</p></details>)}</div>
);
