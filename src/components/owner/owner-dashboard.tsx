"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Minus,
  Plus,
  Printer,
  ReceiptText,
  RefreshCw,
  Users,
  X,
} from "lucide-react";
import {
  calculateBillingSummary,
  computeLineTotalPaise,
  computeUnitPricePaise,
  formatBpsPercent,
} from "@/features/billing/calculate";
import { SIZE_OPTIONS, type BillingConfig } from "@/features/billing/config";
import { formatINR } from "@/lib/money";
import { ReceiptView } from "@/components/cart/receipt-view";
import type {
  CustomerSummaryDTO,
  OwnerOrderDTO,
  OwnerStatsDTO,
} from "@/services/order.service";
import type { CoffeeSize, OrderDTO, OrderStatus, ProductDTO } from "@/types";

interface OwnerDashboardProps {
  initialOrders: OwnerOrderDTO[];
  initialCustomers: CustomerSummaryDTO[];
  initialStats: OwnerStatsDTO;
  initialDbConnected: boolean;
  products: ProductDTO[];
  billingConfig: BillingConfig;
}

type Tab = "orders" | "customers" | "pos";

const STATUS_BADGE: Record<OrderStatus, string> = {
  PLACED: "border-amber-400/50 bg-amber-500/15 text-amber-300",
  PREPARING: "border-sky-400/50 bg-sky-500/15 text-sky-300",
  READY: "border-emerald-400/50 bg-emerald-500/15 text-emerald-300",
  COMPLETED: "border-[#F2E9D8]/25 bg-[#F2E9D8]/10 text-[#F2E9D8]",
  CANCELLED: "border-red-400/40 bg-red-500/15 text-red-300",
};

interface PosLine {
  key: string;
  product: ProductDTO;
  size: CoffeeSize;
  quantity: number;
}

export function OwnerDashboard({
  initialOrders,
  initialCustomers,
  initialStats,
  initialDbConnected,
  products,
  billingConfig,
}: OwnerDashboardProps) {
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<OwnerOrderDTO[]>(initialOrders);
  const [customers, setCustomers] =
    useState<CustomerSummaryDTO[]>(initialCustomers);
  const [stats, setStats] = useState<OwnerStatsDTO>(initialStats);
  const [dbConnected, setDbConnected] = useState(initialDbConnected);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingNo, setUpdatingNo] = useState<string | null>(null);
  const [printingOrder, setPrintingOrder] = useState<OrderDTO | null>(null);

  // Quick Counter POS state
  const [posLines, setPosLines] = useState<PosLine[]>([]);
  const [posName, setPosName] = useState("");
  const [posPhone, setPosPhone] = useState("");
  const [posSize, setPosSize] = useState<CoffeeSize>("SMALL");
  const [posSubmitting, setPosSubmitting] = useState(false);
  const [posError, setPosError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/orders?view=owner", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        orders: OwnerOrderDTO[];
        customers: CustomerSummaryDTO[];
        stats: OwnerStatsDTO;
        dbConnected: boolean;
      };
      setOrders(data.orders);
      setCustomers(data.customers);
      setStats(data.stats);
      setDbConnected(data.dbConnected);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const handleStatusChange = useCallback(
    async (orderNumber: string, status: OrderStatus) => {
      setUpdatingNo(orderNumber);
      try {
        const res = await fetch(`/api/orders/${orderNumber}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        if (res.ok) {
          await refreshData();
        }
      } finally {
        setUpdatingNo(null);
      }
    },
    [refreshData],
  );

  const exportCustomersCsv = () => {
    const header = ["Customer Name", "Mobile Number", "Orders", "Total Spent (INR)", "Last Order"];
    const rows = customers.map((c) => [
      `"${c.customerName.replace(/"/g, '""')}"`,
      `"${c.phone}"`,
      String(c.orderCount),
      (c.totalSpentPaise / 100).toFixed(2),
      `"${new Date(c.lastOrderAt).toLocaleString("en-IN")}"`,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `relax-point-customers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Quick Counter POS handlers
  const addPosProduct = (product: ProductDTO) => {
    const key = `${product.id}:${posSize}`;
    setPosLines((prev) => {
      const idx = prev.findIndex((l) => l.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: Math.min(20, next[idx].quantity + 1) };
        return next;
      }
      return [...prev, { key, product, size: posSize, quantity: 1 }];
    });
  };

  const adjustPosQty = (key: string, delta: number) => {
    setPosLines((prev) =>
      prev
        .map((l) => (l.key === key ? { ...l, quantity: l.quantity + delta } : l))
        .filter((l) => l.quantity > 0),
    );
  };

  const posSummary = useMemo(
    () =>
      calculateBillingSummary(
        posLines.map((l) =>
          computeLineTotalPaise(
            computeUnitPricePaise(l.product.basePrice, l.size),
            l.quantity,
          ),
        ),
        billingConfig,
      ),
    [posLines, billingConfig],
  );

  const submitPosBill = async (e: FormEvent) => {
    e.preventDefault();
    setPosError(null);
    if (posLines.length === 0) {
      setPosError("Add at least one item to generate a bill.");
      return;
    }
    const name = posName.trim() || "Walk-in Guest";
    const phone = posPhone.trim() || "9999999999";

    setPosSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          phone,
          orderType: "PICKUP",
          items: posLines.map((l) => ({
            productId: l.product.id,
            size: l.size,
            quantity: l.quantity,
          })),
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        order?: OrderDTO;
      };
      if (!res.ok || !data.order) {
        setPosError(data.error ?? "Failed to generate bill.");
        return;
      }
      setPosLines([]);
      setPosName("");
      setPosPhone("");
      setPrintingOrder(data.order);
      await refreshData();
    } catch {
      setPosError("Network error while creating bill.");
    } finally {
      setPosSubmitting(false);
    }
  };

  // Printable receipt view modal
  if (printingOrder) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setPrintingOrder(null)}
          className="no-print inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-[#C18A52] hover:text-[#F2E9D8] cursor-pointer"
        >
          <X className="h-4 w-4" />
          Back to Owner Counter
        </button>
        <ReceiptView
          order={printingOrder}
          gstRateBps={billingConfig.gstRateBps}
          persisted={dbConnected}
          onStartNewOrder={() => setPrintingOrder(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Storage mode notice */}
      {!dbConnected && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          Preview Mode: Orders are stored in server memory until Neon{" "}
          <code className="font-mono">DATABASE_URL</code> is connected.
        </div>
      )}

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#B8A795]">
            Revenue
          </p>
          <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-[#C18A52]">
            {formatINR(stats.totalRevenuePaise)}
          </p>
        </div>
        <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#B8A795]">
            Total Orders
          </p>
          <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-[#F2E9D8]">
            {stats.totalOrders}
          </p>
        </div>
        <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#B8A795]">
            Active Now
          </p>
          <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-emerald-400">
            {stats.activeOrders}
          </p>
        </div>
        <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-4">
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#B8A795]">
            Customers
          </p>
          <p className="mt-1 font-serif text-2xl font-medium tabular-nums text-[#F2E9D8]">
            {stats.uniqueCustomers}
          </p>
        </div>
      </div>

      {/* Tabs + Refresh */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[#F2E9D8]/10 bg-[#1F1612] p-1">
          {(
            [
              { id: "orders", label: "Orders", icon: ClipboardList },
              { id: "pos", label: "Quick Bill", icon: ReceiptText },
              { id: "customers", label: "Customers", icon: Users },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#C18A52] text-[#17110E]"
                    : "text-[#B8A795] hover:text-[#F2E9D8]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
                {label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={refreshData}
          disabled={refreshing}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#F2E9D8]/15 bg-[#1F1612] px-3 text-xs text-[#F2E9D8] hover:border-[#C18A52] cursor-pointer"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            strokeWidth={1.8}
          />
          Refresh
        </button>
      </div>

      {/* TAB 1: LIVE ORDERS */}
      {tab === "orders" && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#F2E9D8]/15 bg-[#1F1612]/60 p-10 text-center">
              <ClipboardList className="mx-auto h-7 w-7 text-[#C18A52]/70" strokeWidth={1.4} />
              <p className="mt-3 font-serif text-lg text-[#F2E9D8]">No orders yet</p>
              <p className="mt-1 text-xs text-[#B8A795]">
                Orders placed from /order or Quick Bill appear here instantly.
              </p>
            </div>
          ) : (
            orders.map((order) => {
              const busy = updatingNo === order.orderNumber;
              return (
                <article
                  key={order.id}
                  className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#F2E9D8]/8 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-semibold text-[#F2E9D8]">
                          {order.orderNumber}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${STATUS_BADGE[order.status]}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#B8A795]">
                        {order.customerName} · {order.phoneFull} ·{" "}
                        {order.orderType === "PICKUP" ? "Pickup" : "Delivery"}
                      </p>
                    </div>
                    <p className="text-base font-bold tabular-nums text-[#C18A52]">
                      {formatINR(order.total, { showZeroDecimals: true })}
                    </p>
                  </div>

                  <ul className="space-y-1 text-xs text-[#D8CBB8]">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex justify-between gap-2">
                        <span>
                          {item.quantity}× {item.productNameSnapshot}{" "}
                          <span className="text-[#B8A795]">({item.selectedSize})</span>
                        </span>
                        <span className="tabular-nums">
                          {formatINR(item.totalPrice, { showZeroDecimals: true })}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {order.status === "PLACED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusChange(order.orderNumber, "PREPARING")}
                        className="h-8 rounded-md bg-sky-500/20 border border-sky-400/40 px-3 text-[11px] font-medium text-sky-200 hover:bg-sky-500/30 cursor-pointer"
                      >
                        Start Preparing
                      </button>
                    )}
                    {order.status === "PREPARING" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusChange(order.orderNumber, "READY")}
                        className="h-8 rounded-md bg-emerald-500/20 border border-emerald-400/40 px-3 text-[11px] font-medium text-emerald-200 hover:bg-emerald-500/30 cursor-pointer"
                      >
                        Mark Ready
                      </button>
                    )}
                    {(order.status === "READY" || order.status === "PREPARING") && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusChange(order.orderNumber, "COMPLETED")}
                        className="inline-flex h-8 items-center gap-1 rounded-md bg-[#C18A52] px-3 text-[11px] font-semibold text-[#17110E] hover:bg-[#D6A46E] cursor-pointer"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Complete
                      </button>
                    )}
                    {order.status !== "COMPLETED" && order.status !== "CANCELLED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleStatusChange(order.orderNumber, "CANCELLED")}
                        className="h-8 rounded-md border border-red-400/30 px-3 text-[11px] text-red-300 hover:bg-red-500/15 cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setPrintingOrder(order)}
                      className="ml-auto inline-flex h-8 items-center gap-1 rounded-md border border-[#F2E9D8]/20 px-3 text-[11px] text-[#F2E9D8] hover:border-[#C18A52] hover:text-[#C18A52] cursor-pointer"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      Print Bill
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: QUICK COUNTER BILL (POS) */}
      {tab === "pos" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F2E9D8]">
                Tap to Add
              </p>
              <div className="inline-flex rounded-md border border-[#F2E9D8]/10 bg-[#140E0B] p-0.5">
                {SIZE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPosSize(opt.value)}
                    className={`rounded px-2.5 py-1 text-[10px] font-medium uppercase cursor-pointer ${
                      posSize === opt.value
                        ? "bg-[#C18A52] text-[#17110E]"
                        : "text-[#B8A795]"
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {products.map((p) => {
                const price = computeUnitPricePaise(p.basePrice, posSize);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addPosProduct(p)}
                    className="flex flex-col items-start justify-between rounded-lg border border-[#F2E9D8]/10 bg-[#140E0B] p-3 text-left hover:border-[#C18A52] cursor-pointer"
                  >
                    <p className="text-xs font-medium text-[#F2E9D8]">{p.name}</p>
                    <p className="mt-1 text-xs font-semibold tabular-nums text-[#C18A52]">
                      {formatINR(price)}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={submitPosBill}
            className="lg:col-span-5 rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] p-4 space-y-3"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F2E9D8]">
              Counter Bill
            </p>

            {posLines.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#B8A795]">
                Tap items on the left to build a bill.
              </p>
            ) : (
              <ul className="divide-y divide-[#F2E9D8]/8 text-xs">
                {posLines.map((l) => (
                  <li key={l.key} className="flex items-center justify-between py-2 gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[#F2E9D8]">{l.product.name}</p>
                      <p className="text-[10px] text-[#B8A795]">{l.size}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => adjustPosQty(l.key, -1)}
                        className="h-6 w-6 inline-flex items-center justify-center rounded border border-[#F2E9D8]/15 text-[#F2E9D8] cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-4 text-center tabular-nums">{l.quantity}</span>
                      <button
                        type="button"
                        onClick={() => adjustPosQty(l.key, 1)}
                        className="h-6 w-6 inline-flex items-center justify-center rounded border border-[#F2E9D8]/15 text-[#F2E9D8] cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="grid grid-cols-1 gap-2 pt-1">
              <input
                type="text"
                placeholder="Customer name (optional)"
                value={posName}
                onChange={(e) => setPosName(e.target.value)}
                className="h-9 rounded-lg border border-[#F2E9D8]/15 bg-[#140E0B] px-3 text-xs text-[#F2E9D8] placeholder:text-[#B8A795]/50 focus:border-[#C18A52] focus:outline-none"
              />
              <input
                type="tel"
                placeholder="Customer phone (optional)"
                value={posPhone}
                onChange={(e) => setPosPhone(e.target.value)}
                className="h-9 rounded-lg border border-[#F2E9D8]/15 bg-[#140E0B] px-3 text-xs text-[#F2E9D8] placeholder:text-[#B8A795]/50 focus:border-[#C18A52] focus:outline-none"
              />
            </div>

            <div className="space-y-1 border-t border-dashed border-[#F2E9D8]/15 pt-2.5 text-xs">
              <div className="flex justify-between text-[#B8A795]">
                <span>Subtotal</span>
                <span className="tabular-nums text-[#F2E9D8]">
                  {formatINR(posSummary.subtotal, { showZeroDecimals: true })}
                </span>
              </div>
              <div className="flex justify-between text-[#B8A795]">
                <span>GST ({formatBpsPercent(posSummary.gstRateBps)})</span>
                <span className="tabular-nums text-[#F2E9D8]">
                  {formatINR(posSummary.tax, { showZeroDecimals: true })}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#C18A52] pt-1">
                <span>Total Bill</span>
                <span className="tabular-nums">
                  {formatINR(posSummary.total, { showZeroDecimals: true })}
                </span>
              </div>
            </div>

            {posError && <p className="text-xs text-red-300">{posError}</p>}

            <button
              type="submit"
              disabled={posSubmitting}
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[#C18A52] text-xs font-bold uppercase tracking-wider text-[#17110E] hover:bg-[#D6A46E] disabled:opacity-60 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              {posSubmitting ? "Generating..." : "Generate & Print Bill"}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: CUSTOMERS & CSV EXPORT */}
      {tab === "customers" && (
        <div className="rounded-xl border border-[#F2E9D8]/10 bg-[#1F1612] overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-[#F2E9D8]/10 px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F2E9D8]">
              Customer Directory ({customers.length})
            </p>
            {customers.length > 0 && (
              <button
                type="button"
                onClick={exportCustomersCsv}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#C18A52]/50 bg-[#C18A52]/10 px-3 text-[11px] font-medium text-[#C18A52] hover:bg-[#C18A52] hover:text-[#17110E] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Export CSV
              </button>
            )}
          </div>

          {customers.length === 0 ? (
            <p className="p-8 text-center text-xs text-[#B8A795]">
              Customer names and phone numbers are collected automatically with
              every order.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[460px]">
                <thead>
                  <tr className="border-b border-[#F2E9D8]/10 text-[10px] uppercase tracking-[0.14em] text-[#B8A795]">
                    <th className="px-4 py-2.5 font-medium">Customer</th>
                    <th className="px-4 py-2.5 font-medium">Mobile</th>
                    <th className="px-4 py-2.5 text-center font-medium">Orders</th>
                    <th className="px-4 py-2.5 text-right font-medium">Spent</th>
                    <th className="px-4 py-2.5 text-right font-medium">Last Visit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F2E9D8]/8">
                  {customers.map((c) => (
                    <tr key={c.phone}>
                      <td className="px-4 py-3 font-medium text-[#F2E9D8]">
                        {c.customerName}
                      </td>
                      <td className="px-4 py-3 tabular-nums text-[#B8A795]">
                        {c.phone}
                      </td>
                      <td className="px-4 py-3 text-center tabular-nums text-[#F2E9D8]">
                        {c.orderCount}
                      </td>
                      <td className="px-4 py-3 text-right font-medium tabular-nums text-[#C18A52]">
                        {formatINR(c.totalSpentPaise, { showZeroDecimals: true })}
                      </td>
                      <td className="px-4 py-3 text-right text-[#B8A795]">
                        {new Date(c.lastOrderAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
