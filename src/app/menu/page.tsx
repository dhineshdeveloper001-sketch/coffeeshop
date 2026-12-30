import type { Metadata } from "next";
import { MenuSection } from "@/components/menu/menu-section";
import { ClosingWordmark } from "@/components/footer/closing-wordmark";
import { getAvailableProducts } from "@/services/product.service";

export const metadata: Metadata = {
  title: "Signature Menu — Relax Point",
  description:
    "Explore our signature espresso, cappuccino, caramel latte, Spanish latte, cold brew, and mocha. Customise your cup size and add to tray.",
};

export const revalidate = 60;

export default async function MenuPage() {
  const products = await getAvailableProducts();

  return (
    <div className="pt-20">
      <div className="border-b border-[#F2E9D8]/10 bg-[#17110E]/75 px-4 sm:px-6 lg:px-10 py-14 sm:py-20">
        <div className="mx-auto max-w-[1440px] flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C18A52]">
              The Art of Coffee · Chennai
            </p>
            <h1 className="mt-3 font-serif text-4xl sm:text-6xl font-medium leading-[0.95] tracking-[-0.02em] text-[#F2E9D8]">
              Signature <span className="italic font-normal text-[#C18A52]">Menu</span>
            </h1>
          </div>
          <p className="max-w-xs text-xs sm:text-sm text-[#B8A795]">
            Six small-batch house pours, crafted to order. Hover any photo for
            3D perspective depth.
          </p>
        </div>
      </div>

      <MenuSection products={products} />
      <ClosingWordmark />
    </div>
  );
}
