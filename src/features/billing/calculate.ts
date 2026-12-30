import type { BillingSummary, CoffeeSize } from "@/types";
import {
  DEFAULT_CLIENT_BILLING_CONFIG,
  SIZE_DELTA_PAISE,
  type BillingConfig,
} from "./config";

/**
 * Computes unit price in integer paise from basePrice (paise) + size surcharge.
 * Uses strictly integer math to avoid floating-point rounding drift.
 */
export function computeUnitPricePaise(basePricePaise: number, size: CoffeeSize): number {
  const safeBase = Math.max(0, Math.round(basePricePaise));
  const delta = SIZE_DELTA_PAISE[size] ?? 0;
  return safeBase + delta;
}

/**
 * Computes line total in integer paise.
 */
export function computeLineTotalPaise(unitPricePaise: number, quantity: number): number {
  const safeUnit = Math.max(0, Math.round(unitPricePaise));
  const safeQty = Math.max(0, Math.round(quantity));
  return safeUnit * safeQty;
}

/**
 * Applies basis-point rate using half-up integer rounding.
 * e.g., amount=10000, bps=500 -> 500 (5%)
 */
function applyBpsHalfUp(amountPaise: number, bps: number): number {
  if (amountPaise <= 0 || bps <= 0) return 0;
  return Math.floor((amountPaise * bps + 5000) / 10000);
}

/**
 * Calculates full billing summary in integer paise:
 * - discount is capped at subtotal
 * - GST is applied on taxable value (subtotal - discount)
 * - final total = taxable value + tax
 */
export function calculateBillingSummary(
  lineTotalsPaise: number[],
  config: BillingConfig = DEFAULT_CLIENT_BILLING_CONFIG,
): BillingSummary {
  const subtotal = lineTotalsPaise.reduce(
    (sum, line) => sum + Math.max(0, Math.round(line)),
    0,
  );

  const percentDiscount = applyBpsHalfUp(subtotal, config.discountRateBps);
  const rawDiscount = percentDiscount + Math.max(0, Math.round(config.discountFlatPaise));
  const discount = Math.min(subtotal, rawDiscount);

  const taxableValue = Math.max(0, subtotal - discount);
  const tax = applyBpsHalfUp(taxableValue, config.gstRateBps);
  const total = taxableValue + tax;

  return {
    subtotal,
    gstRateBps: config.gstRateBps,
    tax,
    discountRateBps: config.discountRateBps,
    discountFlatPaise: config.discountFlatPaise,
    discount,
    total,
  };
}

export function formatBpsPercent(bps: number): string {
  const whole = Math.floor(bps / 100);
  const frac = Math.abs(bps % 100);
  return frac === 0 ? `${whole}%` : `${whole}.${frac.toString().padStart(2, "0")}%`;
}
