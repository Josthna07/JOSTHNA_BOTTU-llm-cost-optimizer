import { describe, it, expect } from "vitest";
import { analyzeLine, analyzeWorkload, baseCost } from "../src/lib/engine";
import { catalog, line } from "./fixtures";

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    const l = line({ requestsPerMonth: 1000, inputTokens: 1_000_000, outputTokens: 0 });
    expect(baseCost(catalog[0], l)).toBeCloseTo(10_000);
  });
  it("lever savings sum exactly to total savings (no double counting)", () => {
    const a = analyzeLine(line(), catalog);
    expect(a.levers.reduce((s, x) => s + x.savings, 0)).toBeCloseTo(a.totalSavings, 6);
    expect(a.optimisedMonthly + a.totalSavings).toBeCloseTo(a.currentMonthly, 6);
  });
  it("caching is priced on the recommended model, not the old one", () => {
    const a = analyzeLine(line({ quality: "cheapest" }), catalog);
    expect(a.recommendedModel).toBe("small");
    const cacheSaving = a.levers.find(x => x.lever === "caching")!.savings;
    const onOld = baseCost(catalog[0], line({ quality: "cheapest" })) - baseCost(catalog[0], line({ quality: "cheapest" }), { cache: true });
    expect(cacheSaving).toBeLessThan(onOld / 5);
  });
  it("never downgrades below the required tier", () => {
    expect(analyzeLine(line({ quality: "frontier" }), catalog).recommendedModel).toBe("big");
    expect(analyzeLine(line({ task: "agentic" }), catalog).recommendedModel).toBe("mid");
  });
  it("skips routing after a downgrade and for frontier-required lines", () => {
    const d = analyzeLine(line({ quality: "cheapest" }), catalog);
    expect(d.levers.find(x => x.lever === "routing")!.savings).toBe(0);
    const f = analyzeLine(line({ quality: "frontier" }), catalog);
    expect(f.levers.find(x => x.lever === "routing")!.savings).toBe(0);
  });
  it("flags already-efficient setups instead of inventing savings", () => {
    const w = analyzeWorkload([line({ model: "small", quality: "cheapest", requestsPerMonth: 100 })], catalog);
    expect(w.honestlyEfficient).toBe(true);
  });
});
