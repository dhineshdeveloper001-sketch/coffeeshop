import { NextResponse } from "next/server";
import { getAvailableProducts } from "@/services/product.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await getAvailableProducts();
    return NextResponse.json({ products }, { status: 200 });
  } catch (error) {
    console.error("[GET /api/products]", error);
    return NextResponse.json(
      { error: "Unable to load products." },
      { status: 500 },
    );
  }
}
