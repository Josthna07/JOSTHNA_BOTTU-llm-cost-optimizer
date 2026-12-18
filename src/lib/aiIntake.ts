
import "server-only";

import { groq } from "./groq";
import { modelCatalog } from "../data/modelCatalog";
import { parseIntake } from "./intakeSchema";

const GROQ_MODEL = "openai/gpt-oss-20b";

const availableModelIds = modelCatalog.map((model) => model.id);

const intakeJsonSchema = {
  type: "object",
  properties: {
    lines: {
      type: "array",
      minItems: 1,
      maxItems: 8,
      items: {
        type: "object",
        properties: {
          model: {
            type: "string",
            enum: availableModelIds,
          },
          task: {
            type: "string",
            enum: ["chat", "classification", "summarisation", "code", "rag", "agentic"],
          },
          quality: {
            type: "string",
            enum: ["frontier", "good_enough", "cheapest"],
          },
          requestsPerMonth: { type: "integer" },
          inputTokens: { type: "integer" },
          outputTokens: { type: "integer" },
          repeatedPrefixShare: { type: "number" },
          batchableShare: { type: "number" },
          inferred: {
            type: "array",
            items: { type: "string" },
          },
        },
        required: [
          "model",
          "task",
          "quality",
          "requestsPerMonth",
          "inputTokens",
          "outputTokens",
          "repeatedPrefixShare",
          "batchableShare",
          "inferred",
        ],
        additionalProperties: false,
      },
    },
  },
  required: ["lines"],
  additionalProperties: false,
};

export async function generateIntake(description: string) {
  if (!description.trim() || description.length > 8000) {
    throw new Error("Description must contain 1–8000 characters.");
  }

  const response = await groq.chat.completions.create({
    model: GROQ_MODEL,
    temperature: 0,
    max_completion_tokens: 1200,
    messages: [
      {
        role: "system",
        content: `
You are an AI workload analyst.
Convert the user's description into structured workload JSON.

Rules:
1. Follow the supplied JSON schema exactly.
2. Use only model IDs supplied in the schema.
3. Never present assumptions as user-provided facts.
4. Estimate missing numerical values conservatively.
5. Add a field name to "inferred" ONLY when its value is estimated or assumed.
6. Never mark explicitly stated or clearly implied information as inferred.
7. Map "good quality at a reasonable cost" to "good_enough".
8. A customer support chatbot is a "chat" task.
9. If the model is unspecified, select an appropriate catalog model
   and mark "model" as inferred.
10. If task is unclear, use "chat" and mark "task" as inferred.
11. Use fractions between 0 and 1.
12. requestsPerMonth and inputTokens must be positive integers.
13. outputTokens must be a non-negative integer.
14. Add repeatedPrefixShare and batchableShare to inferred
    when the user has not provided them.
        `,
      },
      {
        role: "user",
        content: description,
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "workload_intake",
        strict: true,
        schema: intakeJsonSchema,
      },
    },
  });

  const raw = response.choices[0]?.message?.content;

  if (!raw) {
    throw new Error("Groq returned an empty response.");
  }

  const result = parseIntake(raw);

  if (!result.ok) {
    throw new Error(`Invalid AI workload response: ${result.error}`);
  }

  return result.data;
}
