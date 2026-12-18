
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../src/lib/aiIntake", () => ({
  generateIntake: vi.fn(),
}));

import { POST } from "../src/app/api/intake/ai/route";
import { generateIntake } from "../src/lib/aiIntake";
import { modelCatalog } from "../src/data/modelCatalog";

const mockedGenerateIntake = vi.mocked(generateIntake);

const validData = {
  lines: [
    {
      model: modelCatalog[0].id,
      task: "chat" as const,
      quality: "good_enough" as const,
      requestsPerMonth: 10000,
      inputTokens: 1200,
      outputTokens: 300,
      repeatedPrefixShare: 0.1,
      batchableShare: 0.5,
      inferred: ["model", "repeatedPrefixShare", "batchableShare"],
    },
  ],
};

function makeRequest(body: string, ip: string) {
  return new Request("http://localhost:3000/api/intake/ai", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body,
  });
}

describe("AI intake API route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects invalid JSON", async () => {
    const response = await POST(
      makeRequest("not valid JSON", "10.0.0.1")
    );

    expect(response.status).toBe(400);
    expect(mockedGenerateIntake).not.toHaveBeenCalled();
  });

  it("rejects a missing description", async () => {
    const response = await POST(
      makeRequest(JSON.stringify({}), "10.0.0.2")
    );

    expect(response.status).toBe(400);
    expect(mockedGenerateIntake).not.toHaveBeenCalled();
  });

  it("rejects an empty description", async () => {
    const response = await POST(
      makeRequest(JSON.stringify({ description: "   " }), "10.0.0.3")
    );

    expect(response.status).toBe(400);
    expect(mockedGenerateIntake).not.toHaveBeenCalled();
  });

  it("returns validated workload data for a valid description", async () => {
    mockedGenerateIntake.mockResolvedValue(validData);

    const response = await POST(
      makeRequest(
        JSON.stringify({ description: "Customer support chatbot" }),
        "10.0.0.4"
      )
    );

    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.data).toEqual(validData);
    expect(mockedGenerateIntake).toHaveBeenCalledWith(
      "Customer support chatbot"
    );
  });

  it("returns 502 when the AI service fails", async () => {
    mockedGenerateIntake.mockRejectedValue(
      new Error("Provider unavailable")
    );

    const response = await POST(
      makeRequest(
        JSON.stringify({ description: "Customer support chatbot" }),
        "10.0.0.5"
      )
    );

    expect(response.status).toBe(502);
  });

  it("rejects requests larger than 10 KB", async () => {
    const largeDescription = "a".repeat(11 * 1024);

    const response = await POST(
      makeRequest(
        JSON.stringify({ description: largeDescription }),
        "10.0.0.6"
      )
    );

    expect(response.status).toBe(413);
    expect(mockedGenerateIntake).not.toHaveBeenCalled();
  });

  it("rejects a declared oversized content length", async () => {
    const request = new Request(
      "http://localhost:3000/api/intake/ai",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": String(11 * 1024),
          "x-forwarded-for": "10.0.0.7",
        },
        body: JSON.stringify({ description: "Test" }),
      }
    );

    const response = await POST(request);

    expect(response.status).toBe(413);
    expect(mockedGenerateIntake).not.toHaveBeenCalled();
  });

  it("rejects unknown model IDs", async () => {
    mockedGenerateIntake.mockResolvedValue({
      ...validData,
      lines: [
        {
          ...validData.lines[0],
          model: "unknown-model-id",
        },
      ],
    });

    const response = await POST(
      makeRequest(
        JSON.stringify({ description: "Test workload" }),
        "10.0.0.8"
      )
    );

    expect(response.status).toBe(422);
  });

  it("blocks the 11th request within one minute", async () => {
    mockedGenerateIntake.mockResolvedValue(validData);

    const ip = "10.0.0.9";

    for (let i = 0; i < 10; i++) {
      const response = await POST(
        makeRequest(
          JSON.stringify({ description: "Test workload" }),
          ip
        )
      );

      expect(response.status).toBe(200);
    }

    const blockedResponse = await POST(
      makeRequest(
        JSON.stringify({ description: "Test workload" }),
        ip
      )
    );

    expect(blockedResponse.status).toBe(429);
    expect(blockedResponse.headers.get("Retry-After")).toBeTruthy();
  });
});
