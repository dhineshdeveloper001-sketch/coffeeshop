import { NextResponse } from "next/server";
import { createFeedbackSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  FeedbackServiceError,
  getApprovedFeedback,
  submitFeedback,
} from "@/services/feedback.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const feedback = await getApprovedFeedback(24);
    return NextResponse.json({ feedback }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/feedback]", error);
    return NextResponse.json(
      { error: "Unable to load feedback." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`feedback:${ip}`, 5, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute before trying again." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createFeedbackSchema.safeParse(body);
  if (!parsed.success) {
    // If honeypot was tripped, return generic 202 so bots don't learn
    const honeypotTripped = parsed.error.issues.some((i) => i.path[0] === "website");
    if (honeypotTripped) {
      return NextResponse.json(
        { message: "Thank you for your feedback." },
        { status: 202 },
      );
    }

    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? "Invalid feedback details.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  try {
    const result = await submitFeedback(parsed.data);
    return NextResponse.json(
      {
        feedback: result.feedback,
        isApproved: result.isApproved,
        message: result.isApproved
          ? "Thank you — your review is now live."
          : "Thank you — your feedback has been received and awaits approval.",
      },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof FeedbackServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    console.error("[POST /api/feedback]", error);
    return NextResponse.json(
      { error: "Unexpected error submitting feedback." },
      { status: 500 },
    );
  }
}
