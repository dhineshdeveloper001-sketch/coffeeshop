import { NextResponse } from "next/server";
import { createOrderSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import {
  createDemoOrder,
  getOwnerDashboardData,
  OrderServiceError,
} from "@/services/order.service";
import { getBillingConfig } from "@/features/billing/config";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get("view") === "owner") {
    const data = await getOwnerDashboardData();
    return NextResponse.json(
      { ...data, billingConfig: getBillingConfig() },
      { status: 200 },
    );
  }
  // Expose only non-sensitive billing configuration (rates/discounts)
  const billingConfig = getBillingConfig();
  return NextResponse.json({ billingConfig }, { status: 200 });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(`orders:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many order requests. Please wait a moment and try again." },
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

  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return NextResponse.json(
      {
        error: firstIssue?.message ?? "Invalid order details.",
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join("."),
          message: i.message,
        })),
      },
      { status: 400 },
    );
  }

  try {
    const result = await createDemoOrder(parsed.data);
    return NextResponse.json(
      {
        order: result.order,
        duplicate: result.duplicate,
        persisted: result.persisted,
        billingConfig: getBillingConfig(),
      },
      { status: result.duplicate ? 200 : 201 },
    );
  } catch (error) {
    if (error instanceof OrderServiceError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    console.error("[POST /api/orders]", error);
    return NextResponse.json(
      { error: "Unexpected error placing demo order." },
      { status: 500 },
    );
  }
}
