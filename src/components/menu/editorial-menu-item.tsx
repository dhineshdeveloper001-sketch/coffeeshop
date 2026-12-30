"use client";

import { memo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { SIZE_OPTIONS } from "@/features/billing/config";
import { computeUnitPricePaise } from "@/features/billing/calculate";
import { formatINR } from "@/lib/money";
import { EditorialTilt3D } from "@/components/ui/editorial-tilt-3d";
import type { CoffeeSize, ProductDTO } from "@/types";

interface EditorialMenuItemProps {
  product: ProductDTO;
  index: number;
}

/**
 * Swiggy / Zomato inspired menu item card with smooth GPU 3D tilt:
 * - Left: Veg indicator, title, live price, description, S/M/L chips, Buy Coffee CTA
 * - Right: Rounded photo with overlapping ADD / live - qty + stepper
 * - No backdrop-blur on cards so scrolling over the 3D WebGL canvas stays 60–120fps.
 */
export const EditorialMenuItem = memo(function EditorialMenuItem({
  product,
}: EditorialMenuItemProps) {
  const router = useRouter();
  const { items, addItem, increment, decrement } = useCart();
  const [size, setSize] = useState<CoffeeSize>("SMALL");

  const unitPrice = computeUnitPricePaise(product.basePrice, size);
  const cartKey = `${product.id}:${size}`;
  const cartEntry = items.find((i) => i.key === cartKey);
  const qty = cartEntry?.quantity ?? 0;

  const handleBuyCoffee = () => {
    if (qty === 0) {
      addItem(product, size, 1);
    }
    router.push("/order");
  };

  return (
    <EditorialTilt3D maxTilt={5} className="rounded-xl overflow-hidden">
      <article
        data-editorial-row
        className="flex items-start justify-between gap-3 sm:gap-6 rounded-xl border border-[#F2E9D8]/12 bg-[#1F1612]/92 p-3.5 sm:p-5 transition-colors hover:border-[#C18A52]/45"
      >
        {/* Left: Details & Size Selector */}
        <div className="min-w-0 flex-1 flex flex-col">
          <div className="flex items-center gap-2">
            <span
              title="Vegetarian"
              aria-label="Vegetarian"
              className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border border-emerald-500"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#C18A52]">
              Bestseller
            </span>
          </div>

          <h3 className="mt-1.5 font-serif text-lg sm:text-xl font-medium text-[#F2E9D8] leading-snug">
            {product.name}
          </h3>

          <p className="mt-0.5 text-sm sm:text-base font-semibold tabular-nums text-[#F2E9D8]">
            {formatINR(unitPrice)}
          </p>

          <p className="mt-2 line-clamp-2 text-xs sm:text-sm leading-relaxed text-[#B8A795]">
            {product.description}
          </p>

          {/* Compact S / M / L Pills */}
          <div
            role="radiogroup"
            aria-label={`Select size for ${product.name}`}
            className="mt-3 flex flex-wrap gap-1.5"
          >
            {SIZE_OPTIONS.map((option) => {
              const selected = size === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setSize(option.value)}
                  className={`inline-flex h-7 items-center rounded-md border px-2.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    selected
                      ? "border-[#C18A52] bg-[#C18A52]/18 text-[#C18A52]"
                      : "border-[#F2E9D8]/12 bg-[#140E0B] text-[#B8A795] hover:border-[#F2E9D8]/30 hover:text-[#F2E9D8]"
                  }`}
                >
                  {option.label}
                  {option.deltaPaise > 0 && (
                    <span className="ml-1 text-[10px] opacity-80 tabular-nums">
                      +{formatINR(option.deltaPaise)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Direct Swiggy/Zomato style Buy Coffee redirect */}
          <div className="mt-3">
            <button
              type="button"
              onClick={handleBuyCoffee}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#C18A52]/15 border border-[#C18A52]/40 px-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#D6A46E] transition-colors hover:bg-[#C18A52] hover:text-[#17110E] cursor-pointer"
            >
              Buy Coffee
              <ArrowRight className="h-3 w-3" strokeWidth={2.2} />
            </button>
          </div>
        </div>

        {/* Right: Rounded Square Photo + Overlapping ADD / Stepper Pill */}
        <div className="relative shrink-0 w-[104px] sm:w-[138px] pb-4">
          <div className="relative h-[100px] w-[104px] sm:h-[132px] sm:w-[138px] overflow-hidden rounded-xl bg-[#140E0B]">
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="138px"
              className="object-cover"
            />
          </div>

          {/* Floating Swiggy/Zomato Style ADD Button / Live Qty Stepper */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[92px] sm:w-[104px]">
            {qty === 0 ? (
              <button
                type="button"
                onClick={() => addItem(product, size, 1)}
                className="flex h-9 w-full items-center justify-center rounded-lg border border-[#C18A52] bg-[#17110E] text-xs font-bold uppercase tracking-[0.1em] text-[#C18A52] shadow-md transition-colors hover:bg-[#C18A52] hover:text-[#17110E] cursor-pointer"
              >
                ADD
              </button>
            ) : (
              <div className="flex h-9 w-full items-center justify-between rounded-lg bg-[#C18A52] px-1 text-[#17110E] shadow-md">
                <button
                  type="button"
                  onClick={() => decrement(cartKey)}
                  aria-label={`Decrease quantity of ${product.name}`}
                  className="flex h-7 w-7 items-center justify-center rounded hover:bg-[#17110E]/15 cursor-pointer"
                >
                  <Minus className="h-3.5 w-3.5" strokeWidth={2.4} />
                </button>
                <span className="text-xs font-bold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => increment(cartKey)}
                  aria-label={`Increase quantity of ${product.name}`}
                  className="flex h-7 w-7 items-center justify-center rounded hover:bg-[#17110E]/15 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={2.4} />
                </button>
              </div>
            )}
          </div>
        </div>
      </article>
    </EditorialTilt3D>
  );
});
