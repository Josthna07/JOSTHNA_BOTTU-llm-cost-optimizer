import { z } from "zod";
export const LineSchema = z.object({
  model: z.string().min(1),
  task: z.enum(["chat","classification","summarisation","code","rag","agentic"]),
  quality: z.enum(["frontier","good_enough","cheapest"]),
  requestsPerMonth: z.number().int().positive().max(1e10),
  inputTokens: z.number().int().positive().max(2_000_000),
  outputTokens: z.number().int().nonnegative().max(200_000),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferred: z.array(z.string()).default([]), // field names the LLM guessed -> shown as "inferred" in UI
});
export const IntakeSchema = z.object({ lines: z.array(LineSchema).min(1).max(8) });
export type IntakeResult = z.infer<typeof IntakeSchema>;

export function parseIntake(raw: string): { ok: true; data: IntakeResult } | { ok: false; error: string } {
  try {
    const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "");
    const r = IntakeSchema.safeParse(JSON.parse(cleaned));
    return r.success ? { ok: true, data: r.data } : { ok: false, error: r.error.issues[0]?.message ?? "invalid" };
  } catch { return { ok: false, error: "Model did not return valid JSON" }; }
}
