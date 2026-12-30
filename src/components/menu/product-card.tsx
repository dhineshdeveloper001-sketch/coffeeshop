"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Plus } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { SIZE_OPTIONS } from "@/features/billing/config";
import { computeUnitPricePaise } from "@/features/billing/calculate";
import { formatINR } from "@/lib/money";
import type { CoffeeSize, ProductDTO } from "@/types";

interface ProductCardProps {
  product: ProductDTO;
  /** Optional override for horizontal showcase cards on shorter laptop viewports */
  imageClassName?: string;
  compact?: boolean;
}

export function ProductCard({
  product,
  imageClassName = "aspect-[3/4]",
  compact = false,
}: ProductCardProps) {
  const { addItem, openDrawer } = useCart();
  const [size, setSize] = useState<CoffeeSize>("SMALL");
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const unitPrice = computeUnitPricePaise(product.basePrice, size);

  const handleAdd = () => {
    addItem(product, size, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="group flex h-full flex-col border border-[#F2E9D8]/10 bg-[#241812] transition-colors duration-300 hover:border-[#C18A52]/50">
      {/* Image */}
      <div
        className={`relative w-full overflow-hidden bg-[#1A130F] ${imageClassName}`}
      >
        {!imgError ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            onError={() => setImgError(true)}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#332017] text-[#B8A795]">
            <span className="font-serif text-lg tracking-wider">
              {product.name}
            </span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#241812] to-transparent"
        />
      </div>

      {/* Content */}
      <div className={`flex flex-1 flex-col ${compact ? "p-4" : "p-5 sm:p-6"}`}>
        <div className="flex items-baseline justify-between gap-3">
          <h3
            className={`font-serif font-medium text-[#F2E9D8] ${
              compact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
            }`}
          >
            {product.name}
          </h3>
          <span className="shrink-0 text-base sm:text-lg font-medium tabular-nums text-[#C18A52]">
            {formatINR(unitPrice)}
          </span>
        </div>

        <p
          className={`flex-1 leading-relaxed text-[#B8A795] ${
            compact ? "mt-1.5 text-xs line-clamp-2" : "mt-2.5 text-sm"
          }`}
        >
          {product.description}
        </p>

        {/* Size Selector */}
        <div
          className={`border-t border-[#F2E9D8]/10 ${
            compact ? "mt-3 pt-2.5" : "mt-5 pt-4"
          }`}
        >
          <div className="mb-2 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#B8A795]">
            <span>Cup Size</span>
            <span className="tabular-nums text-[#F2E9D8]/75">
              Base {formatINR(product.basePrice)}
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label={`Select size for ${product.name}`}
            className="grid grid-cols-3 gap-2"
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
                  className={`flex flex-col items-center justify-center border text-center transition-colors cursor-pointer ${
                    compact ? "h-9" : "h-11"
                  } ${
                    selected
                      ? "border-[#C18A52] bg-[#332017] text-[#F2E9D8]"
                      : "border-[#F2E9D8]/12 bg-[#1A130F] text-[#B8A795] hover:border-[#F2E9D8]/30 hover:text-[#F2E9D8]"
                  }`}
                >
                  <span className="text-[11px] font-medium uppercase tracking-[0.12em]">
                    {option.label}
                  </span>
                  <span className="text-[10px] tabular-nums opacity-80">
                    {option.deltaPaise === 0
                      ? "Base"
                      : `+${formatINR(option.deltaPaise)}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Add to Cart */}
        <div className={`flex gap-2 ${compact ? "mt-2.5" : "mt-4"}`}>
          <button
            type="button"
            onClick={handleAdd}
            className={`flex flex-1 items-center justify-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] transition-colors cursor-pointer ${
              compact ? "h-9" : "h-11"
            } ${
              added
                ? "bg-[#3E5C45] text-[#F2E9D8]"
                : "bg-[#C18A52] text-[#17110E] hover:bg-[#D6A46E]"
            }`}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2.2} />
                Added
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" strokeWidth={2} />
                Add to Cart
              </>
            )}
          </button>
          {added && (
            <button
              type="button"
              onClick={openDrawer}
              className="h-11 border border-[#F2E9D8]/25 px-3 text-[11px] uppercase tracking-[0.14em] text-[#F2E9D8] transition-colors hover:border-[#C18A52] hover:text-[#C18A52] cursor-pointer"
            >
              View
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
