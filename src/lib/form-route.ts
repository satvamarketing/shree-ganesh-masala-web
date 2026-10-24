import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { validate, type FieldSpec } from "@/lib/validate";

/**
 * Builds a POST handler for one of the site's JSON forms (contact and
 * newsletter). They differ only in their fields and what happens to a valid
 * submission, so the validation, rate limiting and error shape live here once.
 *
 * Responses are always JSON: `{ ok: true }`, or `{ error }` with a 4xx/5xx.
 */
export function makeFormRoute({
  name,
  spec,
  deliver,
  failureMessage,
}: {
  /** Used for the rate-limit key and server logs. */
  name: string;
  spec: FieldSpec[];
  /** What happens to a valid submission: saved, and emailed where that applies. */
  deliver: (values: Record<string, string>) => Promise<void>;
  failureMessage: string;
}) {
  return async function POST(request: Request) {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

    if (!rateLimit(`${name}:${ip}`)) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again shortly." },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    const result = validate(body, spec);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    try {
      await deliver(result.values);
    } catch (err) {
      console.error(`[${name}] delivery failed`, err);
      return NextResponse.json({ error: failureMessage }, { status: 502 });
    }

    return NextResponse.json({ ok: true });
  };
}
