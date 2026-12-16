import { describe, it, expect } from "vitest";
import { parseIntake } from "../src/lib/intakeSchema";
const good = { lines: [{ model: "gpt", task: "chat", quality: "good_enough", requestsPerMonth: 40000, inputTokens: 3000,
  outputTokens: 400, repeatedPrefixShare: 0.8, batchableShare: 0, inferred: ["inputTokens"] }] };
describe("intake validation", () => {
  it("accepts valid JSON, including fenced output", () => {
    expect(parseIntake(JSON.stringify(good)).ok).toBe(true);
    expect(parseIntake("```json\n" + JSON.stringify(good) + "\n```").ok).toBe(true);
  });
  it("rejects non-JSON so the UI can fall back to the manual form", () => {
    expect(parseIntake("Sure! Here is your workload").ok).toBe(false);
  });
  it("rejects out-of-range values (share > 1, negative requests)", () => {
    const bad = { lines: [{ ...good.lines[0], repeatedPrefixShare: 1.7 }] };
    expect(parseIntake(JSON.stringify(bad)).ok).toBe(false);
    expect(parseIntake(JSON.stringify({ lines: [{ ...good.lines[0], requestsPerMonth: -5 }] })).ok).toBe(false);
  });
});
