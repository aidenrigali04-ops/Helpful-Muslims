import { test } from "node:test";
import assert from "node:assert/strict";
import * as d from "../lib/domain.ts";
import { seed } from "../lib/seed.ts";

const T = Date.now();
const lawn = { title: "Mow the lawn", description: "", service: "lawn", price: 4000, date: T + d.DAY, area: "Hilltop", address: "1 Secret St" };
const offer = (jobId: string, workerId = "w1", price = 4000) => ({ jobId, workerId, price, message: "hi", when: "Sat" });
const job = (s: d.State, id: string) => s.jobs.find((j) => j.id === id)!;
const pay = (s: d.State, id: string) => s.payments.find((p) => p.jobId === id)!;
function toCompleted(): [d.State, string] {
  let [s, id] = d.postJob(seed(T), lawn);
  s = d.sendOffer(s, offer(id));
  s = d.hire(s, s.offers.at(-1)!.id);
  return [d.completeJob(d.startJob(s, id), id), id];
}

test("$40 lawn job: $42 before tax, worker $36, platform $6, post to paid", () => {
  const [s, id] = toCompleted();
  const p = pay(s, id);
  assert.equal(p.total - p.tax, 4200); assert.equal(p.takeHome, 3600); assert.equal(p.platform, 600); assert.equal(p.status, "held");
  const done = d.releasePayment(s, id);
  assert.equal(job(done, id).status, "paid"); assert.equal(pay(done, id).status, "released");
});
test("plan examples: $50 and $90", () => {
  assert.deepEqual([d.quote(5000, "moving").total, d.quote(5000, "moving").takeHome], [5250, 4500]);
  assert.deepEqual([d.quote(9000, "moving").total, d.quote(9000, "moving").takeHome], [9450, 8100]);
});
test("minimum price is $30", () => {
  assert.throws(() => d.postJob(seed(T), { ...lawn, price: 2999 }), d.RuleError);
  assert.ok(d.postJob(seed(T), { ...lawn, price: 3000 }));
  const [s, id] = d.postJob(seed(T), lawn);
  assert.throws(() => d.sendOffer(s, offer(id, "w1", 2000)), /minimum/);
});
test("repairs of $500+ need a contractor number, including when the offer raises the price", () => {
  const [s, id] = d.postJob(seed(T), { ...lawn, service: "repair", price: 49900 });
  assert.throws(() => d.sendOffer(s, offer(id, "w1", 50000)), /contractor/);
  assert.ok(d.sendOffer(s, offer(id, "w5", 50000)));
});
test("licensed trades need that trade's own license, at any price", () => {
  const [s, id] = d.postJob(seed(T), { ...lawn, service: "plumbing", price: 9000 });
  assert.throws(() => d.sendOffer(s, offer(id, "w5", 9000)), /trade license/);
  assert.throws(() => d.sendOffer(s, offer(id, "w12", 9000)), /trade license/);
  assert.ok(d.sendOffer(s, offer(id, "w11", 9000)));
  const l = d.addLicense(s, "w1", "plumbing", "X");
  assert.ok(d.sendOffer(l, offer(id, "w1", 9000)));
  assert.throws(() => d.addLicense(l, "w1", "plumbing", "X"), /already/);
  assert.throws(() => d.addLicense(s, "w1", "lawn", "X"), /doesn't need/);
});
test("address hidden until hired, then only for the hired worker", () => {
  let [s, id] = d.postJob(seed(T), lawn);
  const see = (w: string) => d.publicJob(job(s, id), { role: "worker", workerId: w }).address;
  assert.equal(see("w1"), null);
  s = d.sendOffer(s, offer(id)); assert.equal(see("w1"), null);
  s = d.hire(s, s.offers.at(-1)!.id);
  assert.equal(see("w1"), "1 Secret St"); assert.equal(see("w2"), null);
});
test("payment releases at 24 hours, not before, and not when disputed", () => {
  const [s, id] = toCompleted();
  const at = job(s, id).completedAt!;
  assert.equal(job(d.tick(s, at + d.DAY - 1000), id).status, "completed");
  assert.equal(job(d.tick(s, at + d.DAY), id).status, "paid");
  const x = d.openDispute(s, id, "Not finished", "", false);
  assert.equal(job(d.tick(x, at + 9 * d.DAY), id).status, "disputed");
});
test("only vetted, unsuspended workers can offer; approval needs every check", () => {
  const [s, id] = d.postJob(seed(T), lawn);
  assert.throws(() => d.sendOffer(s, offer(id, "w9")), /vetted/);
  assert.ok(d.sendOffer(d.approveWorker(s, "w9"), offer(id, "w9")));
  assert.throws(() => d.approveWorker(s, "w10"), /checks/);
  assert.throws(() => d.sendOffer(d.setSuspended(s, "w1", true), offer(id)), /suspended/);
});
test("first three jobs capped at $150", () => {
  const [s, id] = d.postJob(seed(T), { ...lawn, price: 15100 });
  assert.throws(() => d.sendOffer(s, offer(id, "w7", 15100)), /first three/i);
  assert.ok(d.sendOffer(s, offer(id, "w7", 15000)));
});
test("no record has a religion field", () => {
  const keys = new Set<string>();
  JSON.stringify(seed(T), (k, v) => (keys.add(k.toLowerCase()), v));
  assert.ok(![...keys].some((k) => /relig|faith|muslim|creed/.test(k)));
});
test("Community Job: budget falls, worker keeps all, recipient never public", () => {
  let s = seed(T);
  const before = d.budgetOf(s, "org1").remaining;
  s = d.approveRequest(s, "q1");
  assert.equal(before - d.budgetOf(s, "org1").remaining, 15750);
  const j = s.jobs[0];
  assert.ok(!/samira|yousef/i.test(JSON.stringify(j)));
  s = d.acceptCommunityJob(s, j.id, "w1");
  assert.equal(pay(s, j.id).takeHome, 15000); assert.equal(pay(s, j.id).workerFee, 0);
  assert.throws(() => d.approveRequest(s, "q1"), /already/);
});
test("recipient name in public text is refused; budget cannot be overspent; canceling frees it", () => {
  const s = seed(T); const r = s.requests[0];
  assert.throws(() => d.addRequest(s, { ...r, title: "Help Samira move" }), /name/);
  assert.throws(() => d.approveRequest({ ...s, orgs: [{ ...s.orgs[0], budget: 6000 }] }, "q1"), /budget/);
  const a = d.approveRequest(s, "q1");
  assert.equal(d.budgetOf(d.cancelJob(a, a.jobs[0].id), "org1").remaining, d.budgetOf(s, "org1").remaining);
});
test("dispute ends as paid, refunded or redo", () => {
  const [s0, id] = toCompleted();
  const s = d.openDispute(s0, id, "Not finished", "", false); const did = s.disputes[0].id;
  const part = d.settleDispute(s, did, "paid", 1000);
  assert.equal(job(part, id).status, "paid"); assert.equal(pay(part, id).takeHome, 2700);
  assert.equal(part.disputes[0].refunded, pay(s, id).total - pay(part, id).total);
  assert.throws(() => d.settleDispute(s, did, "paid", 4000), /less/);
  const back = d.settleDispute(s, did, "refunded");
  assert.equal(job(back, id).status, "refunded"); assert.equal(back.disputes[0].refunded, pay(s, id).total);
  const redo = d.settleDispute(s, did, "redo");
  assert.equal(job(d.releasePayment(d.completeJob(redo, id), id), id).status, "paid");
  assert.throws(() => d.settleDispute(back, did, "paid"), /already/);
});
test("steps cannot be skipped or repeated", () => {
  const [s, id] = toCompleted();
  assert.throws(() => d.startJob(s, id)); assert.throws(() => d.cancelJob(s, id)); assert.throws(() => d.addReview(s, id, 5, ""));
  const p = d.releasePayment(s, id);
  assert.throws(() => d.releasePayment(p, id));
  assert.throws(() => d.addReview(d.addReview(p, id, 5, ""), id, 5, ""), /already/);
});
test("minor tutoring needs an adult nearby", () => {
  assert.throws(() => d.postJob(seed(T), { ...lawn, service: "school", minor: true }), /guardian/);
});
test("rebooking invites the same worker, who answers; new posts get two sample offers", () => {
  const [s, id] = toCompleted();
  const [r, rid] = d.rebook(d.releasePayment(s, id), id, true);
  const c = job(r, rid).createdAt;
  const t = d.tick(d.tick(r, c + 5000), c + 20000);
  assert.deepEqual(t.offers.filter((o) => o.jobId === rid).map((o) => o.workerId), ["w1"]);
  assert.ok(job(r, rid).weekly && job(r, rid).date > T);
  const [n, nid] = d.postJob(seed(T), lawn); const c2 = job(n, nid).createdAt;
  let u = n; for (let k = 1; k < 9; k++) u = d.tick(u, c2 + k * 3000);
  assert.equal(u.offers.filter((o) => o.jobId === nid).length, 2);
});
test("plain-language posting", () => {
  assert.deepEqual(d.understand("Mow my front lawn Saturday, $40"), { service: "lawn", price: 4000, day: "saturday" });
  assert.equal(d.understand("arabic tutor for my son").service, "arabic");
  assert.equal(d.understand("need help moving a couch").service, "moving");
  for (const [t, want] of [["fix a leaking kitchen faucet", "plumbing"], ["fix my leaking roof", "roofing"], ["replace two outlets", "electrical"], ["furnace won't start", "heating"], ["paint the bedroom", "painting"], ["fix a broken door", "repair"], ["clean the kitchen sink", "clean"], ["plumber for clogged toilet", "plumbing"]])
    assert.equal(d.understand(t).service, want, t);
  assert.equal(d.understand("hello").service, null);
});
