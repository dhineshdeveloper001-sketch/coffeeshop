import { NextResponse } from "next/server";
import { z } from "zod";
import { updateOrderStatus } from "@/services/order.service";

export const dynamic = "force-dynamic";

const statusSchema = z.object({
  status: z.enum(["PLACED", "PREPARING", "READY", "COMPLETED", "CANCELLED"]),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await context.params;
  if (!orderNumber) {
    return NextResponse.json(
      { error: "Order number is required." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status." }, { status: 400 });
  }

  const updated = await updateOrderStatus(orderNumber, parsed.data.status);
  if (!updated) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  return NextResponse.json({ order: updated }, { status: 200 });
}
