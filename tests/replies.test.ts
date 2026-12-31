import { test } from "node:test";
import assert from "node:assert/strict";
import * as d from "../lib/domain.ts";
import { seed } from "../lib/seed.ts";
test("every service gets at least one sample offer, from someone with that skill", () => {
  for (const v of d.SERVICES) {
    const [s, id] = d.postJob(seed(), { title: "x", description: "", service: v.id, price: v.suggest, date: Date.now(), area: "Hilltop", address: "x" });
    const got = d.tick(s, Date.now() + 5000).offers.filter((o) => o.jobId === id);
    assert.equal(got.length, 1, v.id);
    assert.ok(d.find(s.workers, got[0].workerId).skills.includes(v.name));
  }
});
