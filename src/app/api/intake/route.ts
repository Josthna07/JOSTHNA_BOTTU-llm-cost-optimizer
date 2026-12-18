
import { parseIntake } from "../../../lib/intakeSchema";
import { modelCatalog } from "../../../data/modelCatalog";
import { checkRateLimit } from "../../../lib/rateLimit";

const MAX_BODY_SIZE = 10 * 1024; // 10 KB

export async function POST(request: Request) {
  try {
    // 1. Rate limit: maximum 10 requests per minute per client.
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

    // 2. Check the declared request size.
    const contentLength = Number(
      request.headers.get("content-length") ?? 0
    );

    if (contentLength > MAX_BODY_SIZE) {
      return Response.json(
        { error: "Request body is too large. Maximum size is 10 KB." },
        { status: 413 }
      );
    }

    // 3. Read the request body.
    const rawBody = await request.text();

    // 4. Check the actual body size.
    if (new TextEncoder().encode(rawBody).length > MAX_BODY_SIZE) {
      return Response.json(
        { error: "Request body is too large. Maximum size is 10 KB." },
        { status: 413 }
      );
    }

    // 5. Parse the outer JSON request.
    let body: unknown;

    try {
      body = JSON.parse(rawBody);
    } catch {
      return Response.json(
        { error: "Invalid request JSON." },
        { status: 400 }
      );
    }

    // 6. Ensure the request contains a raw string.
    if (
      typeof body !== "object" ||
      body === null ||
      !("raw" in body) ||
      typeof body.raw !== "string"
    ) {
      return Response.json(
        { error: 'Request must contain a "raw" string.' },
        { status: 400 }
      );
    }

    // 7. Validate the workload using the existing schema.
    const result = parseIntake(body.raw);

    if (!result.ok) {
      return Response.json(
        { error: result.error },
        { status: 422 }
      );
    }

    // 8. Check that every model exists in our catalog.
    const knownModelIds = new Set(
      modelCatalog.map((model) => model.id)
    );

    const unknownModels = result.data.lines
      .filter((line) => !knownModelIds.has(line.model))
      .map((line) => line.model);

    if (unknownModels.length > 0) {
      return Response.json(
        {
          error: "One or more model IDs are not in the catalog.",
          unknownModels,
        },
        { status: 422 }
      );
    }

    // 9. Return validated workload data.
    return Response.json({
      success: true,
      message: "Workload validated successfully.",
      data: result.data,
    });
  } catch {
    return Response.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
