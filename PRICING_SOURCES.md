# Pricing sources

Research date: 2026-12-16
Currency: USD
Unit: USD per 1 million tokens unless otherwise stated.
Source policy: Official provider pricing documentation only.

> Pricing can change. Recheck before each release. A dash means the provider does not publish a separate price for that feature/model in the cited source; it does not mean free.

## OpenAI

Official pricing: https://developers.openai.com/api/docs/pricing

- **Flagship — GPT-6.3 Astra:** Standard input $8.00 / output $40.00; cached input $0.40. Batch input $4.00 / output $20.00; Batch cached input $0.20.
- **Mid — GPT-6.2 Sol:** Standard input $2.00 / output $10.00; cached input $0.10. Batch input $1.00 / output $5.00; Batch cached input $0.05.
- **Smallest — GPT-6 Luna:** Standard input $0.10 / output $0.50; cached input $0.01. Batch input $0.05 / output $0.25; Batch cached input $0.005.
- Prompt caching: 30-minute and 12-hour cache-write prices are separately listed. For example, GPT-6.3 Astra cache writes cost $10.00 and $20.00 respectively per 1M tokens.
- Batch: Batch prices are model-specific. The pricing page states that GPT-6.3 Astra, GPT-6.2 Sol and GPT-6.1 Terra use Batch API rates and do not support Flex processing. Do not label these prices as Flex.
- Source: https://developers.openai.com/api/docs/pricing

## Anthropic

Official pricing: https://platform.claude.com/docs/en/about-claude/pricing

- **Flagship — Claude Fable 5.2:** Standard input $8.00 / output $40.00; cache read $0.20; 5-minute cache write $10.00; 1-hour cache write $16.00. Batch input $4.00 / output $20.00.
- **Mid — Claude Sonnet 5.5:** Standard input $2.00 / output $10.00; cache read $0.10; 5-minute cache write $2.50; 1-hour cache write $4.00. Batch input $1.00 / output $5.00.
- **Smallest — Claude Haiku 5.5:** For prompts up to 100K tokens, standard input $0.10 / output $0.50; cache read $0.01; 5-minute cache write $0.125; 1-hour cache write $0.20. For prompts over 100K tokens, standard input is $0.50 / output $2.50; cache read $0.05; 5-minute cache write $0.625; 1-hour cache write $1.00.
- Prompt caching: Cache reads and writes are model-specific. Haiku 5.5 pricing changes when the prompt exceeds 100K tokens.
- Batch: Anthropic offers a 50% discount on input and output tokens for eligible Batch API requests. Haiku 5.5 Batch input/output is $0.05/$0.25 for prompts up to 100K tokens and $0.25/$1.25 above 100K.
- Source: https://platform.claude.com/docs/en/about-claude/pricing

## Google Gemini Developer API

Official pricing: https://ai.google.dev/gemini-api/docs/pricing

- **Flagship — Gemini 4 Carbon:** Standard input $4.00 / output $20.00; context caching $0.20. The model is not available on the Free tier.
- **Mid — Gemini 3.1 Pro Preview:** For prompts up to 200K tokens, standard input $2.00 / output $12.00; cached input $0.20. For prompts over 200K tokens, standard input $4.00 / output $18.00; cached input $0.40.
- **Smallest — Gemini 3.1 Flash-Lite:** Standard input $0.25 for text/image/video and $0.50 for audio; output $1.50. Cached input $0.025 for text/image/video and $0.05 for audio.
- Prompt caching: Google lists context caching rates and separate storage charges. Gemini 3.1 Pro Preview storage is $4.50 per 1M tokens per hour; Flash-Lite storage is $1.00 per 1M tokens per hour. Gemini 4 Carbon currently lists implicit caching only at $0.20.
- Batch: Google advertises a 50% cost reduction for Batch API processing. For Gemini 4 Carbon, Batch input/output is $2.00/$10.00. For Gemini 3.1 Pro Preview, check the prompt-length tier in the Batch table before applying the discount. Flash-Lite Batch input/output is $0.125/$0.75 for text/image/video input; audio input is $0.25.
- Source: https://ai.google.dev/gemini-api/docs/pricing

## Mistral

Official pricing: https://docs.mistral.ai/inference/pricing/

- **Flagship — Mistral Large 4:** input $0.70 / cached input $0.07 / output $2.10.
- **Mid — Mistral Small 4:** input $0.15 / cached input not separately listed / output $0.60.
- **Smallest — Ministral 3 (3B):** input $0.10 / cached input not separately listed / output $0.10.
- Prompt caching: Use a cached-input price only where the official pricing table publishes one. Do not assume that a dash means caching is free or that every model has the same cache rate.
- Batch: The official pricing page provides a Batch pricing option, but the displayed model table does not provide a numeric Batch rate in the captured pricing data. Verify the selected model's Batch rate before applying a discount.
- Note: EU regional inference may add 10% for supported models.
- Source: https://docs.mistral.ai/inference/pricing/

## DeepSeek

Official pricing: https://api-docs.deepseek.com/quick_start/pricing/

- **Flagship — DeepSeek V4 Pro:** input $0.66 off-peak / $1.32 peak; output $1.98 off-peak / $3.96 peak; cached input $0.022 off-peak / $0.044 peak.
- **Smallest listed — DeepSeek V4.1 Flash:** API model ID `deepseek-flash`; input $0.15 off-peak / $0.30 peak; output $0.60 off-peak / $1.20 peak; cached input $0.003 off-peak / $0.006 peak.
- Mid tier: no separate third model tier is listed in the cited official pricing table. Do not invent one.
- Prompt caching: Cache-hit rates are listed above. Cache-miss input rates are the standard input prices.
- Batch: No separate Batch API discount is listed in the cited pricing table.
- Note: Off-peak rates are half the peak rates. Peak periods are 01:00–04:00 and 06:00–10:00 UTC, Monday to Friday, excluding Chinese public holidays.
- Source: https://api-docs.deepseek.com/quick_start/pricing/

## Llama hosted through Groq

Official model documentation: https://console.groq.com/docs/models
Batch documentation: https://console.groq.com/docs/batch
Prompt caching: https://console.groq.com/docs/prompt-caching

- **Flagship listed — Llama 3.3 70B Versatile:** input/output prices are listed as Contact Sales.
- **Smaller listed — Llama 3.1 8B Instant:** input/output prices are listed as Contact Sales.
- Mid tier: no third publicly priced Llama tier was verified in the cited model list.
- Prompt caching: Groq documents no additional charge for caching and a 50% discount for cached input tokens on supported models. The currently documented supported models are GPT-OSS models, not these Llama models. Do not apply the cache benefit to Llama without confirmation.
- Batch: Groq documents a 50% cost discount for supported Batch API models, including Llama 3.3 70B and Llama 3.1 8B. The Batch discount does not stack with prompt-caching discounts.
- Source: https://console.groq.com/docs/models

## Research notes

- Prices above are provider API prices, not ChatGPT, Claude, or Gemini consumer subscription prices.
- Do not compare model prices without considering input tokens, output tokens, cache hits, batch eligibility, context length, modality, and service tier.
- Record unavailable prices as "Contact Sales" or "Not published", never as $0.
- Do not assume a Batch discount or caching feature applies to every model from a provider.
- Recheck official pages before using the catalog in production.
