
import type { ModelPrice } from "../lib/types";

/**
 * Model pricing catalog.
 * All prices are USD per 1 million tokens.
 * Values are based on PRICING_SOURCES.md.
 *
 * Important:
 * - Tier 3 = Frontier
 * - Tier 2 = Mid-range
 * - Tier 1 = Economical
 * - Batch multiplier 1 means no verified batch discount.
 */

export const modelCatalog: ModelPrice[] = [
  // OpenAI
  {
    id: "openai-gpt-6-3-astra",
    provider: "OpenAI",
    tier: 3,
    inPer1M: 8,
    outPer1M: 40,
    cacheReadPer1M: 0.4,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },
  {
    id: "openai-gpt-6-2-sol",
    provider: "OpenAI",
    tier: 2,
    inPer1M: 2,
    outPer1M: 10,
    cacheReadPer1M: 0.1,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },
  {
    id: "openai-gpt-6-luna",
    provider: "OpenAI",
    tier: 1,
    inPer1M: 0.1,
    outPer1M: 0.5,
    cacheReadPer1M: 0.01,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },

  // Anthropic
  {
    id: "anthropic-claude-fable-5-2",
    provider: "Anthropic",
    tier: 3,
    inPer1M: 8,
    outPer1M: 40,
    cacheReadPer1M: 0.2,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },
  {
    id: "anthropic-claude-sonnet-5-5",
    provider: "Anthropic",
    tier: 2,
    inPer1M: 2,
    outPer1M: 10,
    cacheReadPer1M: 0.1,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },
  {
    id: "anthropic-claude-haiku-5-5",
    provider: "Anthropic",
    tier: 1,
    inPer1M: 0.1,
    outPer1M: 0.5,
    cacheReadPer1M: 0.01,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },

  // Google Gemini
  {
    id: "gemini-4-carbon",
    provider: "Google",
    tier: 3,
    inPer1M: 4,
    outPer1M: 20,
    cacheReadPer1M: 0.2,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },
  {
    id: "gemini-3-1-pro-preview",
    provider: "Google",
    tier: 2,
    inPer1M: 2,
    outPer1M: 12,
    cacheReadPer1M: 0.2,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },
  {
    id: "gemini-3-1-flash-lite",
    provider: "Google",
    tier: 1,
    inPer1M: 0.25,
    outPer1M: 1.5,
    cacheReadPer1M: 0.025,
    cacheSupported: true,
    batchSupported: true,
    batchMultiplier: 0.5,
  },

  // Mistral
  
  // Mistral
  {
    id: "mistral-large-4",
    provider: "Mistral",
    tier: 3,
    inPer1M: 0.7,
    outPer1M: 2.1,
    cacheReadPer1M: 0.07,
    cacheSupported: true,
    batchSupported: false,
    batchMultiplier: 1,
  },
  {
    id: "mistral-small-4",
    provider: "Mistral",
    tier: 2,
    inPer1M: 0.15,
    outPer1M: 0.6,
    cacheReadPer1M: 0.015,
    cacheSupported: true,
    batchSupported: false,
    batchMultiplier: 1,
  },
  {
    id: "mistral-ministral-3-3b",
    provider: "Mistral",
    tier: 1,
    inPer1M: 0.1,
    outPer1M: 0.1,
    cacheReadPer1M: 0.01,
    cacheSupported: true,
    batchSupported: false,
    batchMultiplier: 1,
  },


  // DeepSeek
  {
    id: "deepseek-v4-pro",
    provider: "DeepSeek",
    tier: 3,
    inPer1M: 1.32,
    outPer1M: 3.96,
    cacheReadPer1M: 0.044,
    cacheSupported: true,
    batchSupported: false,
    batchMultiplier: 1,
  },
  {
    id: "deepseek-v4-1-flash",
    provider: "DeepSeek",
    tier: 1,
    inPer1M: 0.3,
    outPer1M: 1.2,
    cacheReadPer1M: 0.006,
    cacheSupported: true,
    batchSupported: false,
    batchMultiplier: 1,
  },

  // Groq-hosted Llama models.
  // Public token prices were not available in the research table,
  // so these are intentionally excluded from numerical calculations.
];
