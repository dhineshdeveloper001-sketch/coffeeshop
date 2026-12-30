import type { CoffeeSize } from "@/types";

export const SIZE_OPTIONS: ReadonlyArray<{
  value: CoffeeSize;
  label: string;
  shortLabel: string;
  volume: string;
  deltaPaise: number;
}> = [
  { value: "SMALL", label: "Small", shortLabel: "S", volume: "180 ml", deltaPaise: 0 },
  { value: "MEDIUM", label: "Medium", shortLabel: "M", volume: "240 ml", deltaPaise: 2000 },
  { value: "LARGE", label: "Large", shortLabel: "L", volume: "320 ml", deltaPaise: 4000 },
];

export const SIZE_DELTA_PAISE: Record<CoffeeSize, number> = {
  SMALL: 0,
  MEDIUM: 2000,
  LARGE: 4000,
};

export interface BillingConfig {
  /** Basis points (500 = 5.00% GST) */
  gstRateBps: number;
  /** Basis points (1000 = 10.00% discount) */
  discountRateBps: number;
  /** Flat discount in integer paise */
  discountFlatPaise: number;
}

function parseNonNegativeInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback;
  return parsed;
}

export function getBillingConfig(): BillingConfig {
  return {
    gstRateBps: Math.min(parseNonNegativeInt(process.env.GST_RATE_BPS, 500), 2800),
    discountRateBps: Math.min(parseNonNegativeInt(process.env.DISCOUNT_RATE_BPS, 0), 5000),
    discountFlatPaise: parseNonNegativeInt(process.env.DISCOUNT_FLAT_PAISE, 0),
  };
}

/** Public-safe defaults for client preview calculations; server always recomputes. */
export const DEFAULT_CLIENT_BILLING_CONFIG: BillingConfig = {
  gstRateBps: 500,
  discountRateBps: 0,
  discountFlatPaise: 0,
};
