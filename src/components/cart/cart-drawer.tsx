"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import {
  calculateBillingSummary,
  computeLineTotalPaise,
  formatBpsPercent,
} from "@/features/billing/calculate";
import { DEFAULT_CLIENT_BILLING_CONFIG } from "@/features/billing/config";
import { formatINR } from "@/lib/money";

export function CartDrawer() {
  const {
    items,
    itemCount,
    isDrawerOpen,
    closeDrawer,
    increment,
    decrement,
    removeItem,
    clearCart,
  } = useCart();

  const summary = calculateBillingSummary(
    items.map((item) => computeLineTotalPaise(item.unitPrice, item.quantity)),
    DEFAULT_CLIENT_BILLING_CONFIG,
  );

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="no-print fixed inset-0 z-50 flex justify-end bg-[#0F0A08]/80 backdrop-blur-sm"
          onClick={closeDrawer}
          role="dialog"
          aria-modal="true"
          aria-label="Shopping cart"
        >
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-dvh w-full max-w-md flex-col border-l border-[#F2E9D8]/12 bg-[#1A130F] text-[#F2E9D8]"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#F2E9D8]/10 px-4 sm:px-6 py-4 sm:py-5">
              <div className="min-w-0">
                <h2 className="font-serif text-xl tracking-wide text-[#F2E9D8]">
                  Your Order
                </h2>
                <p className="mt-0.5 text-xs uppercase tracking-[0.18em] text-[#B8A795]">
                  {itemCount} {itemCount === 1 ? "cup" : "cups"} selected
                </p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart"
                className="inline-flex h-11 w-11 sm:h-10 sm:w-10 shrink-0 items-center justify-center border border-[#F2E9D8]/15 text-[#B8A795] transition-colors hover:border-[#C18A52] hover:text-[#F2E9D8] cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.6} />
              </button>
            </div>

            {/* Body */}
            <div className="min-h-0 flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center py-12">
                  <div className="flex h-14 w-14 items-center justify-center border border-[#F2E9D8]/15 text-[#C18A52]">
                    <ShoppingBag className="h-6 w-6" strokeWidth={1.4} />
                  </div>
                  <p className="mt-5 font-serif text-xl text-[#F2E9D8]">
                    Your tray is empty
                  </p>
                  <p className="mt-2 max-w-[240px] text-sm text-[#B8A795]">
                    Explore our signature roasts and choose your preferred cup
                    size.
                  </p>
                  <Link
                    href="/menu"
                    onClick={closeDrawer}
                    className="mt-7 inline-flex h-11 items-center justify-center bg-[#C18A52] px-6 text-xs font-medium uppercase tracking-[0.18em] text-[#17110E] transition-colors hover:bg-[#D6A46E]"
                  >
                    Explore Menu
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-[#F2E9D8]/10">
                  {items.map((item) => {
                    const lineTotal = computeLineTotalPaise(
                      item.unitPrice,
                      item.quantity,
                    );
                    return (
                      <li key={item.key} className="flex gap-3 sm:gap-4 py-4 first:pt-0">
                        <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-[#241812]">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="truncate font-serif text-base text-[#F2E9D8]">
                                {item.name}
                              </p>
                              <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-[#B8A795]">
                                {item.size} · {formatINR(item.unitPrice)} each
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.key)}
                              aria-label={`Remove ${item.name} (${item.size})`}
                              className="inline-flex h-10 w-10 -mr-2 -mt-2 shrink-0 items-center justify-center text-[#B8A795]/75 transition-colors hover:text-[#F2E9D8] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.6} />
                            </button>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                            <div className="inline-flex items-center border border-[#F2E9D8]/15 bg-[#241812]">
                              <button
                                type="button"
                                onClick={() => decrement(item.key)}
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="inline-flex h-10 w-10 items-center justify-center text-[#F2E9D8] transition-colors hover:bg-[#332017] cursor-pointer"
                              >
                                <Minus className="h-3.5 w-3.5" strokeWidth={1.8} />
                              </button>
                              <span className="min-w-[28px] text-center text-xs font-medium tabular-nums text-[#F2E9D8]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => increment(item.key)}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="inline-flex h-10 w-10 items-center justify-center text-[#F2E9D8] transition-colors hover:bg-[#332017] cursor-pointer"
                              >
                                <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                              </button>
                            </div>

                            <span className="shrink-0 whitespace-nowrap text-sm font-medium tabular-nums text-[#F2E9D8]">
                              {formatINR(lineTotal)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Footer Summary */}
            {items.length > 0 && (
              <div className="shrink-0 border-t border-[#F2E9D8]/10 bg-[#17110E] px-4 sm:px-6 py-4 sm:py-5 pb-[max(1rem,env(safe-area-inset-bottom))] space-y-3 sm:space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#B8A795]">
                    <span>Subtotal</span>
                    <span className="tabular-nums text-[#F2E9D8]">
                      {formatINR(summary.subtotal, { showZeroDecimals: true })}
                    </span>
                  </div>
                  {summary.discount > 0 && (
                    <div className="flex justify-between text-[#C18A52]">
                      <span>Discount</span>
                      <span className="tabular-nums">
                        −{formatINR(summary.discount, { showZeroDecimals: true })}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#B8A795]">
                    <span>Est. GST ({formatBpsPercent(summary.gstRateBps)})</span>
                    <span className="tabular-nums text-[#F2E9D8]">
                      {formatINR(summary.tax, { showZeroDecimals: true })}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-[#F2E9D8]/10 pt-2.5 text-base font-medium text-[#F2E9D8]">
                    <span>Estimated Total</span>
                    <span className="tabular-nums text-[#C18A52]">
                      {formatINR(summary.total, { showZeroDecimals: true })}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Link
                    href="/order"
                    onClick={closeDrawer}
                    className="flex h-12 w-full items-center justify-center bg-[#C18A52] text-xs font-semibold uppercase tracking-[0.2em] text-[#17110E] transition-colors hover:bg-[#D6A46E]"
                  >
                    Proceed to Demo Checkout
                  </Link>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="flex h-11 w-full items-center justify-center text-[11px] uppercase tracking-[0.18em] text-[#B8A795] transition-colors hover:text-[#F2E9D8] cursor-pointer"
                  >
                    Clear Tray
                  </button>
                </div>

                <p className="text-center text-[11px] text-[#B8A795]/75">
                  Demo only · Final total is recalculated on the server
                </p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
