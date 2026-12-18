
import { generateIntake } from "../../../../lib/aiIntake";
import { modelCatalog } from "../../../../data/modelCatalog";
import { checkRateLimit } from "../../../../lib/rateLimit";

const MAX_BODY_SIZE = 10 * 1024;

export async function POST(request: Request) {
  try {
    // 1. Rate limit: maximum 10 requests per minute.
    const forwardedFor = request.headers.get("x-forwarded-for");
    const clientId =
      forwardedFor?.split(",")[0]?.trim() || "local-client";

    const rateLimit = checkRateLimit(clientId);

    if (!rateLimit.allowed) {
      return Response.json(
        { error: "Too many requests. Please try again later." },
        {
          status: 429,
          headers: {
            "Retry-After": String(rateLimit.retryAfter),
          },
        }
      );
    }

    // 2. Check declared request size.
    const contentLength = Number(
      request.headers.get("content-length") ?? 0
    );

    if (contentLength > MAX_BODY_SIZE) {
      return Response.json(
        { error: "Request body is too large." },
        { status: 413 }
      );
    }

    // 3. Read and check actual request size.
    const rawBody = await request.text();

    if (new TextEncoder().encode(rawBody).length > MAX_BODY_SIZE) {
      return Response.json(
        { error: "Request body is too large." },
        { status: 413 }
      );
    }

    // 4. Parse request JSON.
    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return Response.json(
        { error: "Invalid request JSON." },
        { status: 400 }
      );
    }

    // 5. Validate description.
    if (
      typeof body !== "object" ||
      body === null ||
      !("description" in body) ||
      typeof body.description !== "string"
    ) {
      return Response.json(
        { error: 'Request must contain a "description" string.' },
        { status: 400 }
      );
    }

    const description = body.description.trim();

    if (!description || description.length > 8000) {
      return Response.json(
        { error: "Description must contain 1–8000 characters." },
        { status: 400 }
      );
    }

    // 6. Ask Groq to convert the description into workload JSON.
    const data = await generateIntake(description);

    // 7. Verify model IDs against our catalog.
    const knownModelIds = new Set(
      modelCatalog.map((model) => model.id)
    );

    const unknownModels = data.lines
      .filter((line) => !knownModelIds.has(line.model))
      .map((line) => line.model);

    if (unknownModels.length > 0) {
      return Response.json(
        {
          error: "AI returned unknown model IDs.",
          unknownModels,
        },
        { status: 422 }
      );
    }

    // 8. Return validated workload data.
    return Response.json({
      success: true,
      message: "AI workload analysis completed.",
      data,
    });
  } catch {
    return Response.json(
      { error: "AI service temporarily unavailable. Please try again." },
      { status: 502 }
    );
  }
}
