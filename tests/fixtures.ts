
import type { ModelPrice, WorkloadLine } from "../src/lib/types";

// Test-only catalog. Real provider prices live in src/data.
export const catalog: ModelPrice[] = [
  {
    id: "big",
    provider: "x",
    tier: 3,
    inPer1M: 10,
    outPer1M: 30,
    cacheReadPer1M: 1,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },
  {
    id: "mid",
    provider: "x",
    tier: 2,
    inPer1M: 3,
    outPer1M: 9,
    cacheReadPer1M: 0.3,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },
  {
    id: "small",
    provider: "x",
    tier: 1,
    inPer1M: 0.5,
    outPer1M: 1.5,
    cacheReadPer1M: 0.05,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },
];

export const line = (o: Partial<WorkloadLine> = {}): WorkloadLine => ({
  model: "big",
  task: "chat",
  quality: "good_enough",
  requestsPerMonth: 40000,
  inputTokens: 3000,
  outputTokens: 400,
  repeatedPrefixShare: 0.8,
  batchableShare: 0.3,
  ...o,
});

