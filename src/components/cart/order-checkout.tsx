"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Clock,
  MapPin,
  Minus,
  Plus,
  ReceiptText,
  ShoppingBag,
  Trash2,
  User,
  Phone,
} from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import {
  calculateBillingSummary,
  computeLineTotalPaise,
  formatBpsPercent,
} from "@/features/billing/calculate";
import {
  DEFAULT_CLIENT_BILLING_CONFIG,
  type BillingConfig,
} from "@/features/billing/config";
import { formatINR } from "@/lib/money";
import { ReceiptView } from "@/components/cart/receipt-view";
import type { OrderDTO, OrderType, ProductDTO } from "@/types";

interface OrderCheckoutProps {
  initialBillingConfig: BillingConfig;
  quickProducts?: ProductDTO[];
}

function makeIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `bh-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function OrderCheckout({
  initialBillingConfig,
  quickProducts = [],
}: OrderCheckoutProps) {
  const {
    items,
    itemCount,
    isHydrated,
    addItem,
    increment,
    decrement,
    removeItem,
    clearCart,
  } = useCart();

  const [billingConfig, setBillingConfig] = useState<BillingConfig>(
    initialBillingConfig ?? DEFAULT_CLIENT_BILLING_CONFIG,
  );
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("PICKUP");
  const [idempotencyKey, setIdempotencyKey] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderDTO | null>(null);
  const [orderPersisted, setOrderPersisted] = useState(false);

  useEffect(() => {
    setIdempotencyKey(makeIdempotencyKey());
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/orders")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { billingConfig?: BillingConfig } | null) => {
        if (active && data?.billingConfig) {
          setBillingConfig(data.billingConfig);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const summary = useMemo(
    () =>
      calculateBillingSummary(
        items.map((item) => computeLineTotalPaise(item.unitPrice, item.quantity)),
        billingConfig,
      ),
    [items, billingConfig],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("Your cart is empty. Please add at least one coffee.");
      return;
    }

    if (customerName.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }

    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          orderType,
          idempotencyKey: idempotencyKey || makeIdempotencyKey(),
          items: items.map((item) => ({
            productId: item.productId,
            size: item.size,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await response.json()) as {
        error?: string;
        order?: OrderDTO;
        persisted?: boolean;
        billingConfig?: BillingConfig;
      };

      if (!response.ok || !data.order) {
        setError(data.error ?? "Could not place your demo order.");
        return;
      }

      if (data.billingConfig) {
        setBillingConfig(data.billingConfig);
      }
      setOrderPersisted(Boolean(data.persisted));
      setConfirmedOrder(data.order);
      clearCart();
      setIdempotencyKey(makeIdempotencyKey());
    } catch {
      setError("Network error while placing demo order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedOrder) {
    return (
      <ReceiptView
        order={confirmedOrder}
        gstRateBps={billingConfig.gstRateBps}
        persisted={orderPersisted}
        onStartNewOrder={() => {
          setConfirmedOrder(null);
          setOrderPersisted(false);
          setCustomerName("");
          setPhone("");
          setOrderType("PICKUP");
          setIdempotencyKey(makeIdempotencyKey());
        }}
      />
    );
  }

  if (!isHydrated) {
    return (
      <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-8 text-center text-xs text-[#B8A795]">
        Loading cart...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md space-y-4">
        <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] px-6 py-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#332017] text-[#C18A52]">
            <ShoppingBag className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <h2 className="mt-4 font-serif text-xl text-[#F2E9D8]">
            Your cart is empty
          </h2>
          <p className="mt-1 text-xs text-[#B8A795]">
            Tap a brew below to start your order.
          </p>
          <Link
            href="/menu"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-lg bg-[#C18A52] px-6 text-xs font-semibold text-[#17110E] hover:bg-[#D6A46E]"
          >
            Browse Full Menu
          </Link>
        </div>

        {quickProducts.length > 0 && (
          <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-4">
            <p className="mb-3 text-xs font-medium text-[#F2E9D8]">
              Quick Add
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {quickProducts.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addItem(p, "SMALL", 1)}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[#F2E9D8]/10 bg-[#17110E] p-2.5 text-left hover:border-[#C18A52]/60 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-[#241812]">
                      <Image
                        src={p.image}
                        alt={p.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#F2E9D8]">
                        {p.name}
                      </p>
                      <p className="text-[11px] tabular-nums text-[#B8A795]">
                        {formatINR(p.basePrice)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md border border-[#C18A52] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#C18A52]">
                    Add
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <form
      id="swiggy-order-form"
      onSubmit={handleSubmit}
      noValidate
      className="space-y-4"
    >
      {/* 1. Swiggy/Zomato Mode Switcher & Store Info */}
      <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-3 sm:p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#332017] text-[#C18A52]">
            <Clock className="h-4 w-4" strokeWidth={1.8} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#F2E9D8]">
              {orderType === "PICKUP"
                ? "Pickup in 15–20 mins"
                : "Demo Delivery · 25–30 mins"}
            </p>
            <p className="flex items-center gap-1 text-[11px] text-[#B8A795] truncate">
              <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.6} />
              Khader Nawaz Khan Rd, Chennai
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 rounded-lg bg-[#140E0B] p-1 shrink-0">
          {(
            [
              { value: "PICKUP", label: "Pickup" },
              { value: "DEMO_DELIVERY", label: "Delivery" },
            ] as const
          ).map((opt) => {
            const active = orderType === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setOrderType(opt.value)}
                className={`h-8 rounded-md px-4 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#C18A52] text-[#17110E]"
                    : "text-[#B8A795] hover:text-[#F2E9D8]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Main Itemized Order Card (Swiggy/Zomato row style) */}
      <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#F2E9D8]/10 px-4 py-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F2E9D8]">
            {itemCount} {itemCount === 1 ? "Item" : "Items"} in Cart
          </p>
          <Link
            href="/menu"
            className="text-xs font-medium text-[#C18A52] hover:text-[#D6A46E]"
          >
            + Add more
          </Link>
        </div>

        <ul className="divide-y divide-[#F2E9D8]/8">
          {items.map((item) => {
            const lineTotal = computeLineTotalPaise(
              item.unitPrice,
              item.quantity,
            );
            return (
              <li
                key={item.key}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                {/* Left: Veg badge + Thumbnail + Name */}
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <span
                    title="Vegetarian"
                    aria-label="Vegetarian"
                    className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border border-emerald-500"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </span>
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#140E0B] hidden sm:block">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#F2E9D8]">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#B8A795]">
                      {item.size} · {formatINR(item.unitPrice)}
                    </p>
                  </div>
                </div>

                {/* Right: Swiggy-style green/brass pill stepper + Price */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="inline-flex h-8 items-center rounded-lg border border-[#C18A52]/50 bg-[#17110E]">
                    <button
                      type="button"
                      onClick={() => decrement(item.key)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center text-[#C18A52] hover:bg-[#332017] rounded-l-lg cursor-pointer"
                    >
                      <Minus className="h-3 w-3" strokeWidth={2.2} />
                    </button>
                    <span className="min-w-[22px] text-center text-xs font-semibold tabular-nums text-[#F2E9D8]">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => increment(item.key)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center text-[#C18A52] hover:bg-[#332017] rounded-r-lg cursor-pointer"
                    >
                      <Plus className="h-3 w-3" strokeWidth={2.2} />
                    </button>
                  </div>

                  <span className="min-w-[54px] text-right text-sm font-medium tabular-nums text-[#F2E9D8]">
                    {formatINR(lineTotal)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    aria-label={`Remove ${item.name}`}
                    className="hidden sm:inline-flex h-7 w-7 items-center justify-center rounded-md text-[#B8A795]/60 hover:text-[#F2E9D8] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* 3. Horizontal Quick-Add Strip (Complete Your Order) */}
      {quickProducts.length > 0 && (
        <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-3.5">
          <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B8A795]">
            Complete your order
          </p>
          <div className="flex gap-2.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {quickProducts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => addItem(p, "SMALL", 1)}
                className="flex shrink-0 items-center gap-2.5 rounded-lg border border-[#F2E9D8]/10 bg-[#17110E] px-2.5 py-2 hover:border-[#C18A52]/60 cursor-pointer"
              >
                <div className="relative h-9 w-9 overflow-hidden rounded-md bg-[#241812]">
                  <Image
                    src={p.image}
                    alt={p.name}
                    fill
                    sizes="36px"
                    className="object-cover"
                  />
                </div>
                <div className="text-left">
                  <p className="text-xs font-medium text-[#F2E9D8] whitespace-nowrap">
                    {p.name}
                  </p>
                  <p className="text-[10px] tabular-nums text-[#C18A52]">
                    {formatINR(p.basePrice)} +
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. Compact Two-Column Customer Details + Bill Details */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Customer Details */}
        <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-4 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F2E9D8]">
            Your Details
          </p>

          <div className="relative">
            <User
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B8A795]"
              strokeWidth={1.6}
            />
            <input
              id="order-name"
              type="text"
              required
              maxLength={80}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Full name"
              className="h-10 w-full rounded-lg border border-[#F2E9D8]/15 bg-[#140E0B] pl-9 pr-3 text-base sm:text-sm text-[#F2E9D8] placeholder:text-[#B8A795]/50 focus:border-[#C18A52] focus:outline-none"
            />
          </div>

          <div className="relative">
            <Phone
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B8A795]"
              strokeWidth={1.6}
            />
            <input
              id="order-phone"
              type="tel"
              required
              inputMode="tel"
              maxLength={16}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="h-10 w-full rounded-lg border border-[#F2E9D8]/15 bg-[#140E0B] pl-9 pr-3 text-base sm:text-sm text-[#F2E9D8] placeholder:text-[#B8A795]/50 focus:border-[#C18A52] focus:outline-none"
            />
          </div>
        </div>

        {/* Bill Details */}
        <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-4">
          <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F2E9D8]">
            <ReceiptText className="h-3.5 w-3.5 text-[#C18A52]" strokeWidth={1.8} />
            Bill Details
          </p>
          <dl className="space-y-1.5 text-xs">
            <div className="flex justify-between text-[#B8A795]">
              <dt>Item Total</dt>
              <dd className="tabular-nums text-[#F2E9D8]">
                {formatINR(summary.subtotal, { showZeroDecimals: true })}
              </dd>
            </div>
            {summary.discount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <dt>Discount</dt>
                <dd className="tabular-nums">
                  −{formatINR(summary.discount, { showZeroDecimals: true })}
                </dd>
              </div>
            )}
            <div className="flex justify-between text-[#B8A795]">
              <dt>GST &amp; Charges ({formatBpsPercent(summary.gstRateBps)})</dt>
              <dd className="tabular-nums text-[#F2E9D8]">
                {formatINR(summary.tax, { showZeroDecimals: true })}
              </dd>
            </div>
            <div className="flex justify-between border-t border-dashed border-[#F2E9D8]/15 pt-2.5 text-sm font-semibold text-[#F2E9D8]">
              <dt>To Pay</dt>
              <dd className="tabular-nums text-[#C18A52]">
                {formatINR(summary.total, { showZeroDecimals: true })}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-400/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200"
        >
          {error}
        </p>
      )}

      {/* 5. Sticky Swiggy/Zomato Bottom Place Order Bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#F2E9D8]/12 bg-[#1A130F] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:rounded-xl lg:border lg:bg-[#1F1612] lg:px-4 lg:py-3.5">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-base font-bold tabular-nums text-[#F2E9D8] leading-tight">
              {formatINR(summary.total, { showZeroDecimals: true })}
            </p>
            <p className="text-[10px] uppercase tracking-[0.12em] text-[#B8A795]">
              Demo · No real payment
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#C18A52] px-5 sm:px-7 text-xs font-bold uppercase tracking-[0.12em] text-[#17110E] transition-colors hover:bg-[#D6A46E] disabled:opacity-60 cursor-pointer"
          >
            {submitting ? "Placing..." : "Place Order"}
            {!submitting && <ArrowRight className="h-4 w-4" strokeWidth={2.2} />}
          </button>
        </div>
      </div>
    </form>
  );
}
