// Marketplace rules. Pure functions only: every change takes a State and returns a new one.
// Money is always whole cents.

export type Cat = "home" | "trades" | "moving" | "tutoring";
export type Role = "customer" | "worker" | "partner" | "admin";
export type JobStatus =
  | "open" | "hired" | "in_progress" | "completed" | "paid"
  | "canceled" | "disputed" | "refunded" | "redo";
export type Check = "todo" | "pending" | "passed" | "failed";

export interface Worker {
  id: string; name: string; headline: string; about: string; cats: Cat[]; skills: string[];
  area: string; rate: number; idCheck: Check; bankCheck: Check; background: Check;
  approved: boolean; suspended: boolean; contractorNo: string | null; licenses: { service: string; no: string }[];
  vouches: { org: string; kind: string }[]; rating: number; reviews: number; completed: number;
  proof: string; hue: number;
}
export interface Org { id: string; name: string; type: string; coordinator: string; budget: number }
export interface Request {
  id: string; orgId: string; recipient: string; privateNote: string; service: string;
  title: string; description: string; price: number; hours: number; area: string; address: string;
  date: number; status: "pending" | "approved" | "declined"; jobId?: string;
}
export interface Job {
  id: string; title: string; description: string; cat: Cat; service: string; area: string;
  address: string; price: number; date: number; hours: number; status: JobStatus;
  customer: string; funder: string | null; workerId: string | null; invited: string | null;
  weekly: boolean; minor: boolean; createdAt: number; completedAt: number | null;
  mine: boolean; postSeconds?: number;
}
export interface Offer {
  id: string; jobId: string; workerId: string; price: number; message: string; when: string;
  status: "sent" | "accepted" | "passed"; at: number;
}
export interface Quote {
  price: number; customerFee: number; workerFee: number; tax: number;
  total: number; takeHome: number; platform: number;
}
export interface Payment extends Quote { jobId: string; status: "held" | "released" | "refunded"; at: number }
export interface Dispute {
  id: string; jobId: string; reason: string; detail: string; photo: boolean;
  decision: null | "paid" | "refunded" | "redo"; refunded: number; at: number;
}
export interface Review { id: string; jobId: string; workerId: string; author: string; rating: number; comment: string; at: number }
export interface Message { id: string; jobId: string; from: string; text: string; at: number }
export interface Draft { text: string; service: string | null; price: number | null; day: string; area: string; address: string }
export interface State {
  v: number; role: Role; workerId: string; skew: number; seq: number;
  workers: Worker[]; orgs: Org[]; requests: Request[]; jobs: Job[]; offers: Offer[];
  payments: Payment[]; disputes: Dispute[]; reviews: Review[]; messages: Message[]; draft: Draft | null;
}

export class RuleError extends Error {}
const fail = (m: string): never => { throw new RuleError(m); };

export const HOUR = 3_600_000;
export const DAY = 24 * HOUR;
export const MIN_PRICE = 3000;
export const CUSTOMER_FEE = 0.05;
export const WORKER_FEE = 0.1;
export const SAMPLE_TAX = 0.103; // Sample rate. A real tax service sets this per address and category.
export const CONTRACTOR_LIMIT = 50000;
export const NEW_WORKER_CAP = 15000;
export const NEW_WORKER_JOBS = 3;

export const AREAS = ["Hilltop", "North End", "South End", "Eastside", "West End", "University Place", "Lakewood"];
export const CATS: Record<Cat, { name: string; blurb: string; photo: string; taxable: boolean }> = {
  home: { name: "Home and yard", blurb: "Mowing, cleaning, assembly", photo: "clean", taxable: true },
  trades: { name: "Repairs and trades", blurb: "Plumbing, electrical, painting", photo: "plumbing", taxable: true },
  moving: { name: "Moving and errands", blurb: "Loading help, pickups, groceries", photo: "moving", taxable: false },
  tutoring: { name: "Tutoring", blurb: "School subjects, English, Arabic", photo: "study", taxable: false },
};
export interface Service { id: string; cat: Cat; name: string; photo: string; low: number; high: number; suggest: number; hours: number; repair?: boolean; licensed?: boolean; words: RegExp }
export const SERVICES: Service[] = [
  { id: "lawn", cat: "home", name: "Lawn mowing", photo: "lawn", low: 4000, high: 7000, suggest: 4000, hours: 1, words: /\b(lawn|mow\w*|grass)\b/i },
  { id: "clean", cat: "home", name: "House cleaning", photo: "clean", low: 7000, high: 12000, suggest: 9000, hours: 3, words: /\b(clean\w*|tidy|vacuum\w*|dust\w*|windows?)\b/i },
  { id: "assembly", cat: "home", name: "Furniture assembly", photo: "furniture", low: 4500, high: 9000, suggest: 6000, hours: 2, words: /\b(assembl\w*|furniture|ikea|bed ?frame|shel(f|ves)|bookcase|dresser|desk)\b/i },
  { id: "yard", cat: "home", name: "Yard cleanup", photo: "garden", low: 5000, high: 12000, suggest: 8000, hours: 3, words: /\b(yard|garden\w*|weed\w*|lea(f|ves)|hedges?|rak(e|ing))\b/i },
  { id: "repair", cat: "trades", name: "Small repairs", photo: "repair", low: 5000, high: 20000, suggest: 9000, hours: 2, repair: true, words: /\b(repair\w*|fix\w*|broken|drywall|patch\w*|fence|handyman)\b/i },
  { id: "plumbing", cat: "trades", name: "Plumbing", photo: "plumbing", low: 9000, high: 30000, suggest: 15000, hours: 2, repair: true, licensed: true, words: /\b(plumb\w*|leak\w*\b(?!\s+roof)|drip\w*|faucet|toilet|drains?|clog\w*|pipes?|sink|water heater)\b/i },
  { id: "electrical", cat: "trades", name: "Electrical", photo: "electrical", low: 10000, high: 35000, suggest: 16000, hours: 2, repair: true, licensed: true, words: /\b(electric\w*|outlets?|wiring|breaker|light (fixtures?|switch(es)?)|ceiling fan)\b/i },
  { id: "heating", cat: "trades", name: "Heating and cooling", photo: "heating", low: 10000, high: 40000, suggest: 18000, hours: 2, repair: true, licensed: true, words: /\b(hvac|furnace|heat pump|heating|heater|air ?condition\w*|ac|thermostat)\b/i },
  { id: "roofing", cat: "trades", name: "Roofing", photo: "roofing", low: 20000, high: 90000, suggest: 40000, hours: 5, repair: true, licensed: true, words: /\b(roof\w*|shingles?)\b/i },
  { id: "painting", cat: "trades", name: "Painting", photo: "painting", low: 12000, high: 45000, suggest: 20000, hours: 5, repair: true, words: /\b(paint\w*)\b/i },
  { id: "moving", cat: "moving", name: "Moving help", photo: "moving", low: 8000, high: 20000, suggest: 12000, hours: 3, words: /\b(mov(e|ing)|load\w*|unload\w*|truck|box(es)?|couch|sofa)\b/i },
  { id: "errand", cat: "moving", name: "Pickup and delivery", photo: "moving", low: 4000, high: 8000, suggest: 5000, hours: 1, words: /\b(pick ?up|deliver\w*|drop ?off|errands?)\b/i },
  { id: "grocery", cat: "moving", name: "Grocery run", photo: "grocery", low: 4000, high: 6000, suggest: 4000, hours: 1, words: /\b(grocer\w*|shopping|food run)\b/i },
  { id: "school", cat: "tutoring", name: "School subjects", photo: "school", low: 3000, high: 6000, suggest: 4500, hours: 1, words: /\b(tutor\w*|math|algebra|geometry|science|homework|reading|chemistry|physics)\b/i },
  { id: "english", cat: "tutoring", name: "English practice", photo: "study", low: 3000, high: 5000, suggest: 4000, hours: 1, words: /\b(english|esl|conversation)\b/i },
  { id: "arabic", cat: "tutoring", name: "Arabic and Quran", photo: "books", low: 3000, high: 6000, suggest: 4500, hours: 1, words: /\b(arabic|quran|qur'?an|tajweed)\b/i },
];
export const service = (id: string) => SERVICES.find((s) => s.id === id) ?? fail("Pick a service first.");

export function quote(price: number, cat: Cat, community = false): Quote {
  const customerFee = Math.round(price * CUSTOMER_FEE);
  const workerFee = community ? 0 : Math.round(price * WORKER_FEE);
  const tax = CATS[cat].taxable ? Math.round(price * SAMPLE_TAX) : 0;
  return { price, customerFee, workerFee, tax, total: price + customerFee + tax, takeHome: price - workerFee, platform: customerFee + workerFee };
}

const generic = (id: string) => id === "school" || id === "repair";
/** Plain-language job understanding: "Mow my lawn Saturday $40" fills the form. */
export function understand(text: string): { service: string | null; price: number | null; day: string | null } {
  // Specific words win over generic ones like "tutor" or "fix"; otherwise the earliest match wins.
  const hits = SERVICES.map((s) => ({ s, at: text.search(s.words) })).filter((h) => h.at >= 0)
    .sort((a, b) => Number(generic(a.s.id)) - Number(generic(b.s.id)) || a.at - b.at);
  const money = text.match(/\$\s?(\d{1,4}(?:\.\d{1,2})?)|\b(\d{2,4})\s?(?:dollars|bucks)\b/i);
  const day = text.match(/\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i);
  return {
    service: hits[0]?.s.id ?? null,
    price: money ? Math.round(Number(money[1] ?? money[2]) * 100) : null,
    day: day ? day[1].toLowerCase() : null,
  };
}

export const nowOf = (s: State, real = Date.now()) => real + s.skew;
export const isVetted = (w: Worker) =>
  w.approved && !w.suspended && w.idCheck === "passed" && w.bankCheck === "passed" && w.background === "passed";

export function priceProblem(price: number): string | null {
  if (!Number.isFinite(price) || price <= 0) return "Enter a price.";
  return price < MIN_PRICE ? "The minimum price is $30, so the job stays worth a worker's trip." : null;
}

/** Why this worker cannot take this job at this price, or null when they can. */
export function offerProblem(w: Worker, job: Pick<Job, "service" | "status">, price: number): string | null {
  if (w.suspended) return "This account is suspended while a safety report is reviewed.";
  if (!isVetted(w)) return "Only vetted workers can send offers. Your checks are still being reviewed.";
  if (job.status !== "open") return "This job is no longer open.";
  const p = priceProblem(price);
  if (p) return p;
  const svc = service(job.service);
  if (svc.licensed && !w.licenses.some((l) => l.service === svc.id))
    return `${svc.name} jobs need a worker with a verified trade license.`;
  if (svc.repair && price >= CONTRACTOR_LIMIT && !w.contractorNo)
    return "Repair jobs of $500 or more need a verified contractor number.";
  if (w.completed < NEW_WORKER_JOBS && price > NEW_WORKER_CAP)
    return "Your first three jobs are limited to $150 each.";
  return null;
}

export type Viewer = { role: Role; workerId?: string };
/** The only version of a job other people may see. The address is removed unless they need it. */
export function publicJob(job: Job, viewer: Viewer): Omit<Job, "address"> & { address: string | null } {
  const hired = viewer.role === "worker" && !!viewer.workerId && job.workerId === viewer.workerId;
  const owner = (viewer.role === "customer" && job.mine && !job.funder) || (viewer.role === "partner" && !!job.funder);
  return { ...job, address: hired || owner || viewer.role === "admin" ? job.address : null };
}

export const find = <T extends { id: string }>(xs: T[], id: string | null | undefined, what = "record"): T =>
  xs.find((x) => x.id === id) ?? fail(`That ${what} no longer exists.`);
const patch = <T extends { id: string }>(xs: T[], id: string, p: Partial<T>) => xs.map((x) => (x.id === id ? { ...x, ...p } : x));
const newId = (s: State, k: string): [string, State] => [`${k}${s.seq}`, { ...s, seq: s.seq + 1 }];
const setJob = (s: State, id: string, p: Partial<Job>): State => ({ ...s, jobs: patch(s.jobs, id, p) });
const need = (job: Job, ...ok: JobStatus[]) => { if (!ok.includes(job.status)) fail("That step isn't available for this job right now."); };

export interface NewJob {
  title: string; description: string; service: string; price: number; date: number; area: string; address: string;
  invited?: string | null; weekly?: boolean; minor?: boolean; adultNearby?: boolean; postSeconds?: number;
}
export function postJob(s: State, n: NewJob, at = nowOf(s)): [State, string] {
  const svc = service(n.service);
  const p = priceProblem(n.price);
  if (p) fail(p);
  if (!n.title.trim()) fail("Say what you need done.");
  if (!n.address.trim()) fail("Add the address. It stays hidden until you hire someone.");
  if (svc.cat === "tutoring" && n.minor && !n.adultNearby) fail("A parent or guardian must be nearby when a minor is tutored.");
  const [id, s2] = newId(s, "j");
  const job: Job = {
    id, title: n.title.trim(), description: n.description.trim(), cat: svc.cat, service: svc.id, area: n.area,
    address: n.address.trim(), price: n.price, date: n.date, hours: svc.hours, status: "open", customer: "Dana W.",
    funder: null, workerId: null, invited: n.invited ?? null, weekly: !!n.weekly, minor: !!n.minor,
    createdAt: at, completedAt: null, mine: true, postSeconds: n.postSeconds,
  };
  return [{ ...s2, jobs: [job, ...s2.jobs], draft: null }, id];
}

export function sendOffer(s: State, o: { jobId: string; workerId: string; price: number; message: string; when: string }): State {
  const job = find(s.jobs, o.jobId, "job");
  if (job.funder) fail("Community Jobs have a set price. Accept the job instead.");
  const why = offerProblem(find(s.workers, o.workerId, "worker"), job, o.price);
  if (why) fail(why);
  if (s.offers.some((x) => x.jobId === o.jobId && x.workerId === o.workerId)) fail("You already sent an offer on this job.");
  const [id, s2] = newId(s, "o");
  return { ...s2, offers: [...s2.offers, { ...o, id, status: "sent", at: nowOf(s) }] };
}

const book = (s: State, job: Job, workerId: string, price: number): State => ({
  ...setJob(s, job.id, { status: "hired", workerId, price }),
  payments: [...s.payments.filter((p) => p.jobId !== job.id), { ...quote(price, job.cat, !!job.funder), jobId: job.id, status: "held", at: nowOf(s) }],
});

/** Customer pays; the money is held until the job is done. */
export function hire(s: State, offerId: string): State {
  const offer = find(s.offers, offerId, "offer");
  const job = find(s.jobs, offer.jobId, "job");
  need(job, "open");
  const why = offerProblem(find(s.workers, offer.workerId, "worker"), job, offer.price);
  if (why) fail(why);
  const s2 = book(s, job, offer.workerId, offer.price);
  return { ...s2, offers: s2.offers.map((o) => (o.jobId === job.id ? { ...o, status: o.id === offerId ? "accepted" : "passed" } : o)) };
}

export function acceptCommunityJob(s: State, jobId: string, workerId: string): State {
  const job = find(s.jobs, jobId, "job");
  if (!job.funder) fail("This job takes offers.");
  const why = offerProblem(find(s.workers, workerId, "worker"), job, job.price);
  if (why) fail(why);
  return book(s, job, workerId, job.price);
}

export function startJob(s: State, jobId: string): State {
  need(find(s.jobs, jobId, "job"), "hired");
  return setJob(s, jobId, { status: "in_progress" });
}
export function completeJob(s: State, jobId: string): State {
  need(find(s.jobs, jobId, "job"), "in_progress", "redo");
  return setJob(s, jobId, { status: "completed", completedAt: nowOf(s) });
}

const payOut = (s: State, job: Job): State => ({
  ...setJob(s, job.id, { status: "paid" }),
  payments: s.payments.map((p) => (p.jobId === job.id ? { ...p, status: "released", at: nowOf(s) } : p)),
  workers: s.workers.map((w) => (w.id === job.workerId ? { ...w, completed: w.completed + 1 } : w)),
});
/** Early release: the customer confirms, or an admin releases it. */
export function releasePayment(s: State, jobId: string): State {
  const job = find(s.jobs, jobId, "job");
  need(job, "completed");
  return payOut(s, job);
}

export function openDispute(s: State, jobId: string, reason: string, detail: string, photo: boolean): State {
  const job = find(s.jobs, jobId, "job");
  need(job, "completed");
  if (!reason) fail("Choose what went wrong.");
  const [id, s2] = newId(s, "d");
  return { ...setJob(s2, jobId, { status: "disputed" }), disputes: [{ id, jobId, reason, detail, photo, decision: null, refunded: 0, at: nowOf(s) }, ...s2.disputes] };
}

/** `refund` (cents of job price) only applies to "paid": a partial refund, with fees and tax recalculated on the rest. */
export function settleDispute(s: State, disputeId: string, decision: "paid" | "refunded" | "redo", refund = 0): State {
  const d = find(s.disputes, disputeId, "dispute");
  if (d.decision) fail("This dispute is already settled.");
  const job = find(s.jobs, d.jobId, "job");
  need(job, "disputed");
  const pay = s.payments.find((p) => p.jobId === job.id) ?? fail("No payment found for this job.");
  if (decision === "redo")
    return { ...setJob(s, job.id, { status: "redo", completedAt: null }), disputes: patch(s.disputes, d.id, { decision }) };
  if (decision === "refunded")
    return {
      ...setJob(s, job.id, { status: "refunded" }),
      disputes: patch(s.disputes, d.id, { decision, refunded: pay.total }),
      payments: s.payments.map((p) => (p.jobId === job.id ? { ...p, status: "refunded", at: nowOf(s) } : p)),
    };
  if (!Number.isFinite(refund) || refund < 0 || refund >= pay.price) fail("A partial refund must be less than the job price.");
  const q = quote(pay.price - refund, job.cat, !!job.funder);
  const s2 = { ...s, payments: s.payments.map((p) => (p.jobId === job.id ? { ...p, ...q } : p)) };
  return { ...payOut(s2, job), disputes: patch(s.disputes, d.id, { decision, refunded: pay.total - q.total }) };
}

export function cancelJob(s: State, jobId: string): State {
  const job = find(s.jobs, jobId, "job");
  need(job, "open", "hired");
  return { ...setJob(s, jobId, { status: "canceled" }), payments: s.payments.map((p) => (p.jobId === jobId ? { ...p, status: "refunded", at: nowOf(s) } : p)) };
}

export function addReview(s: State, jobId: string, rating: number, comment: string): State {
  const job = find(s.jobs, jobId, "job");
  need(job, "paid");
  if (rating < 1 || rating > 5) fail("Pick a star rating.");
  if (s.reviews.some((r) => r.jobId === jobId)) fail("You already reviewed this job.");
  const w = find(s.workers, job.workerId, "worker");
  const [id, s2] = newId(s, "r");
  return {
    ...s2,
    reviews: [{ id, jobId, workerId: w.id, author: job.customer, rating, comment: comment.trim(), at: nowOf(s) }, ...s2.reviews],
    workers: patch(s2.workers, w.id, { rating: (w.rating * w.reviews + rating) / (w.reviews + 1), reviews: w.reviews + 1 }),
  };
}

export function rebook(s: State, jobId: string, weekly: boolean): [State, string] {
  const j = find(s.jobs, jobId, "job");
  need(j, "paid");
  const at = nowOf(s);
  let date = j.date;
  while (date <= at) date += 7 * DAY;
  if (date === j.date) date += 7 * DAY;
  return postJob(s, { title: j.title, description: j.description, service: j.service, price: j.price, date, area: j.area, address: j.address, invited: j.workerId, weekly, minor: j.minor, adultNearby: true });
}

export function sendMessage(s: State, jobId: string, from: string, text: string): State {
  if (!text.trim()) return s;
  if (!find(s.jobs, jobId, "job").workerId) fail("Messages open once someone is hired.");
  const [id, s2] = newId(s, "m");
  return { ...s2, messages: [...s2.messages, { id, jobId, from, text: text.trim(), at: nowOf(s) }] };
}

// --- Workers and vetting
export function signUp(s: State, n: { name: string; cats: Cat[]; area: string; rate: number }): State {
  if (!n.name.trim()) fail("Add your name.");
  if (!n.cats.length) fail("Pick at least one kind of work.");
  const p = priceProblem(n.rate);
  if (p) fail(p);
  const [id, s2] = newId(s, "w");
  const w: Worker = {
    id, name: n.name.trim(), headline: n.cats.map((c) => CATS[c].name).join(", "), about: "New to Helpful Muslims.",
    cats: n.cats, skills: SERVICES.filter((x) => n.cats.includes(x.cat) && !x.licensed).map((x) => x.name).slice(0, 4), area: n.area, rate: n.rate,
    idCheck: "todo", bankCheck: "todo", background: "todo", approved: false, suspended: false, contractorNo: null, licenses: [],
    vouches: [], rating: 0, reviews: 0, completed: 0, proof: "Reference to be added", hue: 210,
  };
  return { ...s2, workers: [...s2.workers, w], workerId: id };
}
export function runCheck(s: State, id: string, k: "idCheck" | "bankCheck" | "background"): State {
  return { ...s, workers: patch(s.workers, id, { [k]: "passed" } as Partial<Worker>) };
}
/** Records a verified trade license, which unlocks offers for that one trade. */
export function addLicense(s: State, id: string, serviceId: string, no: string): State {
  const w = find(s.workers, id, "worker"), svc = service(serviceId);
  if (!svc.licensed) fail("This service doesn't need a trade license.");
  if (w.licenses.some((l) => l.service === serviceId)) fail("That license is already verified.");
  return { ...s, workers: patch(s.workers, id, {
    licenses: [...w.licenses, { service: serviceId, no }], contractorNo: w.contractorNo ?? no,
    skills: [svc.name, ...w.skills], cats: w.cats.includes(svc.cat) ? w.cats : [...w.cats, svc.cat],
  }) };
}
export function approveWorker(s: State, id: string): State {
  const w = find(s.workers, id, "worker");
  if ([w.idCheck, w.bankCheck, w.background].some((c) => c !== "passed")) fail("All three checks must pass before approval.");
  return { ...s, workers: patch(s.workers, id, { approved: true }) };
}
export const setSuspended = (s: State, id: string, suspended: boolean): State => ({ ...s, workers: patch(s.workers, id, { suspended }) });

// --- Community Jobs
const FINISHED: JobStatus[] = ["canceled", "refunded"];
export function budgetOf(s: State, orgId: string) {
  const org = find(s.orgs, orgId, "organization");
  const jobs = s.jobs.filter((j) => j.funder === orgId && !FINISHED.includes(j.status));
  const cost = (j: Job) => (s.payments.find((p) => p.jobId === j.id) ?? quote(j.price, j.cat, true)).total;
  const paid = jobs.filter((j) => j.status === "paid");
  const spent = paid.reduce((a, j) => a + cost(j), 0);
  const reserved = jobs.filter((j) => j.status !== "paid").reduce((a, j) => a + cost(j), 0);
  return { budget: org.budget, spent, reserved, remaining: org.budget - spent - reserved, done: paid.length, hours: paid.reduce((a, j) => a + j.hours, 0),
    earned: paid.reduce((a, j) => a + (s.payments.find((p) => p.jobId === j.id)?.takeHome ?? 0), 0) };
}
export function addBudget(s: State, orgId: string, amount: number): State {
  if (!(amount > 0)) fail("Enter an amount to add.");
  return { ...s, orgs: patch(s.orgs, orgId, { budget: find(s.orgs, orgId).budget + amount }) };
}
export function namesRecipient(recipient: string, ...text: string[]) {
  const all = text.join(" ").toLowerCase();
  return recipient.toLowerCase().split(/\s+/).some((part) => part.length > 2 && new RegExp(`(^|[^\\p{L}])${part.replace(/[^\p{L}'-]/gu, "")}($|[^\\p{L}])`, "u").test(all));
}
export function addRequest(s: State, r: Omit<Request, "id" | "status" | "jobId">): State {
  const p = priceProblem(r.price);
  if (p) fail(p);
  if (!r.recipient.trim() || !r.title.trim() || !r.address.trim()) fail("Fill in the task, who it is for, and the address.");
  if (namesRecipient(r.recipient, r.title, r.description)) fail("Take the person's name out of the public description.");
  const [id, s2] = newId(s, "q");
  return { ...s2, requests: [{ ...r, id, status: "pending" }, ...s2.requests] };
}
export function approveRequest(s: State, id: string): State {
  const r = find(s.requests, id, "request");
  if (r.status !== "pending") fail("This request was already handled.");
  if (namesRecipient(r.recipient, r.title, r.description)) fail("Take the person's name out of the public description.");
  const svc = service(r.service);
  if (quote(r.price, svc.cat, true).total > budgetOf(s, r.orgId).remaining) fail("There isn't enough budget left. Add funds first.");
  const [jobId, s2] = newId(s, "j");
  const job: Job = {
    id: jobId, title: r.title, description: r.description, cat: svc.cat, service: r.service, area: r.area, address: r.address,
    price: r.price, date: r.date, hours: r.hours, status: "open", customer: "Community Job", funder: r.orgId, workerId: null,
    invited: null, weekly: false, minor: false, createdAt: nowOf(s), completedAt: null, mine: false,
  };
  return { ...s2, jobs: [job, ...s2.jobs], requests: patch(s2.requests, id, { status: "approved", jobId }) };
}
export const declineRequest = (s: State, id: string): State => ({ ...s, requests: patch(s.requests, id, { status: "declined" }) });

/** Runs on a timer: releases payments after 24 hours, and lets sample workers answer new jobs. */
export function tick(s: State, real = Date.now()): State {
  const now = nowOf(s, real);
  let next = s;
  for (const j of s.jobs) {
    if (j.status === "completed" && j.completedAt !== null && now - j.completedAt >= DAY) next = payOut(next, j);
    if (j.status === "open" && j.mine && !j.funder && j.postSeconds !== -1 && now - j.createdAt > 4000) {
      const have = next.offers.filter((o) => o.jobId === j.id);
      const pool = j.invited
        ? next.workers.filter((w) => w.id === j.invited)
        : next.workers.filter((w) => w.id !== "w1" && w.id !== next.workerId && w.skills.includes(service(j.service).name));
      const due = j.invited ? 1 : now - j.createdAt > 9000 ? 2 : 1;
      const w = pool.find((x) => !have.some((o) => o.workerId === x.id) && !offerProblem(x, j, j.price));
      if (w && have.filter((o) => pool.some((x) => x.id === o.workerId)).length < due)
        next = sendOffer(next, {
          jobId: j.id, workerId: w.id, price: j.invited || have.length ? j.price : j.price + 500,
          message: j.invited ? "Happy to come back. Same price as last time." : have.length ? "Your price works for me. I live close by." : "I can do this and I'll bring everything I need.",
          when: "At the time you asked for",
        });
    }
  }
  return next;
}
