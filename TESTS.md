# Tests
Run: `npm install && npm test`
| File | Covers |
|---|---|
| tests/engine.test.ts | 6 cost-engine tests: base cost, lever sums (no double count), caching on recommended model, tier floor, routing rules, honest "already efficient" |
| tests/intake.test.ts | 3 LLM-output validation tests: valid/fenced JSON, non-JSON fallback, out-of-range rejection |
