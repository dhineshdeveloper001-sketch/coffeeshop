import { NextResponse } from "next/server";
import { getOrderByNumber } from "@/services/order.service";
import { getBillingConfig } from "@/features/billing/config";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await context.params;
  if (!orderNumber) {
    return NextResponse.json({ error: "Order number is required." }, { status: 400 });
  }

  const order = await getOrderByNumber(orderNumber);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json(
    { order, billingConfig: getBillingConfig() },
    { status: 200 },
  );
}
