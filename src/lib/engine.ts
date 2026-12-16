import type { LineAnalysis, LeverResult, ModelPrice, Quality, Task, WorkloadLine } from "./types";

export const ROUTE_SHARE = 0.6;        // assumed share of "easy" requests sent to the small model
export const COMMITTED_DISCOUNT = 0.2; // Meterline flat 20% off list (per brief)

export function minTier(q: Quality, task: Task): 1|2|3 {
  if (q === "frontier") return 3;
  if (q === "cheapest") return 1;
  return task === "agentic" || task === "code" ? 2 : 1 + (task === "classification" ? 0 : 0) as 1|2;
}

interface Opts { cache?: boolean; batch?: boolean }

export function baseCost(p: ModelPrice, l: WorkloadLine, o: Opts = {}): number {
  const pf = l.repeatedPrefixShare;

  const useCache = o.cache && p.cacheSupported;
  const inRate = useCache
    ? (1 - pf) * p.inPer1M + pf * p.cacheReadPer1M
    : p.inPer1M;

  const perReq =
    (l.inputTokens * inRate + l.outputTokens * p.outPer1M) / 1e6;

  const useBatch = o.batch && p.batchSupported;
  const batchFactor = useBatch
    ? 1 - l.batchableShare * (1 - p.batchMultiplier)
    : 1;

  return perReq * l.requestsPerMonth * batchFactor;
}


/**
 * Lever order (each lever measured on the state left by the previous one, so savings never overlap):
 * 1 downgrade -> 2 caching (on the *recommended* model) -> 3 batch -> 4 routing (only if not downgraded,
 * otherwise the line is already on the cheapest eligible model) -> 5 committed discount on what remains.
 */
export function analyzeLine(l: WorkloadLine, catalog: ModelPrice[]): LineAnalysis {
  const cur = catalog.find(m => m.id === l.model);
  if (!cur) throw new Error(`Unknown model: ${l.model}`);
  const need = minTier(l.quality, l.task);
  const current = baseCost(cur, l);
  const eligible = catalog.filter(m => m.tier >= need).sort((a, b) => baseCost(a, l) - baseCost(b, l));
  const best = eligible[0];
  const target = best && baseCost(best, l) < current ? best : cur;

  const levers: LeverResult[] = [];
  let state = current;
  const step = (lever: LeverResult["lever"], next: number) => { levers.push({ lever, savings: Math.max(0, state - next) }); state = Math.min(state, next); };

  step("downgrade", baseCost(target, l));
  step("caching", baseCost(target, l, { cache: true }));
  const afterBatch = baseCost(target, l, { cache: true, batch: true });
  step("batch", afterBatch);

  const small = catalog.filter(m => m.tier === 1).sort((a, b) => baseCost(a, l) - baseCost(b, l))[0];
  const canRoute = target.id === cur.id && l.quality !== "frontier" && small && small.id !== cur.id;
  step("routing", canRoute ? ROUTE_SHARE * baseCost(small, l, { cache: true, batch: true }) + (1 - ROUTE_SHARE) * afterBatch : state);
  step("committed", state * (1 - COMMITTED_DISCOUNT));

  const totalSavings = current - state;
  return { currentMonthly: current, optimisedMonthly: state, recommendedModel: target.id, levers, totalSavings,
    efficient: totalSavings < 50 };
}

export function analyzeWorkload(lines: WorkloadLine[], catalog: ModelPrice[]) {
  const per = lines.map(l => analyzeLine(l, catalog));
  const current = per.reduce((s, a) => s + a.currentMonthly, 0);
  const optimised = per.reduce((s, a) => s + a.optimisedMonthly, 0);
  return { lines: per, currentMonthly: current, optimisedMonthly: optimised,
    monthlySavings: current - optimised, annualSavings: (current - optimised) * 12,
    pitchMeterline: current - optimised > 1000, honestlyEfficient: current - optimised < 50 };
}
