"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EditorialMenuItem } from "@/components/menu/editorial-menu-item";
import { useCart } from "@/hooks/use-cart";
import { formatINR } from "@/lib/money";
import type { ProductDTO } from "@/types";

interface MenuSectionProps {
  products: ProductDTO[];
  compact?: boolean;
}

export function MenuSection({ products, compact = false }: MenuSectionProps) {
  const { itemCount, subtotalPaise, isHydrated } = useCart();

  return (
    <section
      id="menu"
      aria-labelledby="menu-heading"
      className="scroll-mt-20 bg-[#140E0B]/80 py-14 sm:py-20 border-t border-[#F2E9D8]/10"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-10">
        {/* Clean compact header (shown on homepage only so /menu does not duplicate H1) */}
        {compact ? (
          <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C18A52]">
                Recommended · {products.length} items
              </p>
              <h2
                id="menu-heading"
                className="mt-1 font-serif text-3xl sm:text-4xl font-medium text-[#F2E9D8]"
              >
                Signature Menu
              </h2>
            </div>

            <p className="text-xs text-[#B8A795]">
              Small: Base · Medium: +₹20 · Large: +₹40
            </p>
          </div>
        ) : (
          <div className="mb-6 flex items-center justify-between text-xs text-[#B8A795]">
            <h2 id="menu-heading" className="uppercase tracking-[0.18em] text-[#C18A52]">
              Recommended · {products.length} items
            </h2>
            <span>Small: Base · Medium: +₹20 · Large: +₹40</span>
          </div>
        )}

        {/* Swiggy / Zomato 2-col desktop, 1-col mobile card grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {products.map((product, index) => (
            <EditorialMenuItem key={product.id} product={product} index={index} />
          ))}
        </div>

        {/* Inline View Cart bar when tray has items */}
        {isHydrated && itemCount > 0 && (
          <div className="mt-6 flex items-center justify-between gap-4 rounded-xl bg-[#C18A52] px-4 py-3 text-[#17110E] shadow-lg">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.08em]">
                {itemCount} {itemCount === 1 ? "item" : "items"} added
              </p>
              <p className="text-sm font-semibold tabular-nums">
                {formatINR(subtotalPaise)} + GST
              </p>
            </div>
            <Link
              href="/order"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#17110E] px-4 text-xs font-semibold uppercase tracking-[0.1em] text-[#F2E9D8] hover:bg-[#241812]"
            >
              View Cart
              <ArrowRight className="h-3.5 w-3.5" strokeWidth={2.2} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
