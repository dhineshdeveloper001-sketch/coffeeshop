import type { Metadata } from "next";
import { MenuSection } from "@/components/menu/menu-section";
import { OrderCheckout } from "@/components/cart/order-checkout";
import { getBillingConfig } from "@/features/billing/config";
import { getAvailableProducts } from "@/services/product.service";

export const metadata: Metadata = {
  title: "Buy Coffee & Billing — Relax Point",
  description:
    "Browse the full Relax Point coffee menu, customize cup size, review your tray with GST billing, place a demo order, and print your receipt.",
};

export const revalidate = 60;

export default async function OrderPage() {
  const [billingConfig, products] = await Promise.all([
    Promise.resolve(getBillingConfig()),
    getAvailableProducts(),
  ]);

  return (
    <div className="bg-[#140E0B]/82 pt-16 sm:pt-20 min-h-screen pb-24 lg:pb-12">
      <div className="border-b border-[#F2E9D8]/10 bg-[#17110E]/92 px-4 sm:px-6 lg:px-10 py-4 sm:py-5">
        <div className="no-print mx-auto max-w-5xl flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-serif text-xl sm:text-2xl font-medium text-[#F2E9D8] truncate">
              Buy Coffee · Relax Point
            </h1>
            <p className="text-[11px] text-[#B8A795] truncate">
              Nungambakkam, Chennai · Ready in 15–20 mins
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-[#C18A52]/40 bg-[#C18A52]/10 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-[#C18A52]">
            Demo
          </span>
        </div>
      </div>

      {/* Full Coffee Menu inside Buy Coffee */}
      <MenuSection products={products} compact />

      {/* Swiggy / Zomato style Checkout & Billing */}
      <section className="border-t border-[#F2E9D8]/10 px-4 sm:px-6 lg:px-10 py-8 sm:py-10">
        <div className="mx-auto max-w-3xl">
          <OrderCheckout
            initialBillingConfig={billingConfig}
            quickProducts={products}
          />
        </div>
      </section>
    </div>
  );
}
