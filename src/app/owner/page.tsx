import type { Metadata } from "next";
import { OwnerDashboard } from "@/components/owner/owner-dashboard";
import { getOwnerDashboardData } from "@/services/order.service";
import { getAvailableProducts } from "@/services/product.service";
import { getBillingConfig } from "@/features/billing/config";

export const metadata: Metadata = {
  title: "Owner Counter — Relax Point",
  description:
    "Manage live shop orders, generate instant counter bills, and export customer data.",
};

export const dynamic = "force-dynamic";

export default async function OwnerPage() {
  const [dashboard, products] = await Promise.all([
    getOwnerDashboardData(),
    getAvailableProducts(),
  ]);

  return (
    <div className="bg-[#140E0B] pt-16 sm:pt-20 min-h-screen pb-14">
      <div className="no-print border-b border-[#F2E9D8]/10 bg-[#17110E] px-4 sm:px-6 lg:px-10 py-5">
        <div className="mx-auto max-w-5xl flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C18A52]">
              Shop Management
            </p>
            <h1 className="mt-0.5 font-serif text-2xl sm:text-3xl font-medium text-[#F2E9D8]">
              Owner Counter
            </h1>
          </div>
          <span
            className={`rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider ${
              dashboard.dbConnected
                ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-300"
                : "border-amber-400/40 bg-amber-500/10 text-amber-300"
            }`}
          >
            {dashboard.dbConnected ? "DB Live" : "Preview"}
          </span>
        </div>
      </div>

      <section className="px-4 sm:px-6 lg:px-10 py-5 sm:py-7">
        <div className="mx-auto max-w-5xl">
          <OwnerDashboard
            initialOrders={dashboard.orders}
            initialCustomers={dashboard.customers}
            initialStats={dashboard.stats}
            initialDbConnected={dashboard.dbConnected}
            products={products}
            billingConfig={getBillingConfig()}
          />
        </div>
      </section>
    </div>
  );
}
