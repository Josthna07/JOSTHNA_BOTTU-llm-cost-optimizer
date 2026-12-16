export type Task = "chat"|"classification"|"summarisation"|"code"|"rag"|"agentic";
export type Quality = "frontier"|"good_enough"|"cheapest";
/** tier 3 = frontier, 2 = mid, 1 = small. Prices are USD per 1M tokens. */
export interface ModelPrice {
  id: string;
  provider: string;
  tier: 1 | 2 | 3;

  // USD per 1 million tokens
  inPer1M: number;
  outPer1M: number;
  cacheReadPer1M: number;

  // Whether the provider supports these features for this model
  cacheSupported: boolean;
  batchSupported: boolean;

  // 0.5 = 50% of list price for batch
  // 1 = no verified batch discount
  batchMultiplier: number;
}

export interface WorkloadLine {
  model: string; task: Task; quality: Quality;
  requestsPerMonth: number; inputTokens: number; outputTokens: number;
  repeatedPrefixShare: number; // 0..1
  batchableShare: number;      // 0..1
}
export interface LeverResult { lever: "downgrade"|"caching"|"batch"|"routing"|"committed"; savings: number }
export interface LineAnalysis {
  currentMonthly: number; optimisedMonthly: number; recommendedModel: string;
  levers: LeverResult[]; totalSavings: number; efficient: boolean;
}
