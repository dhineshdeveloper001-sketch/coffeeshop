"use client";

import Link from "next/link";
import { CheckCircle2, Printer, RotateCcw } from "lucide-react";
import { formatBpsPercent } from "@/features/billing/calculate";
import { formatINR } from "@/lib/money";
import type { OrderDTO } from "@/types";

interface ReceiptViewProps {
  order: OrderDTO;
  gstRateBps: number;
  persisted?: boolean;
  onStartNewOrder?: () => void;
}

export function ReceiptView({
  order,
  gstRateBps,
  persisted = false,
  onStartNewOrder,
}: ReceiptViewProps) {
  const placedAt = new Date(order.createdAt).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="mx-auto max-w-lg">
      {/* Confirmation Banner */}
      <div className="no-print mb-4 flex items-start gap-2.5 border border-[#C18A52]/40 bg-[#C18A52]/10 p-3.5">
        <CheckCircle2
          className="mt-0.5 h-5 w-5 shrink-0 text-[#C18A52]"
          strokeWidth={1.8}
        />
        <div className="min-w-0">
          <p className="font-serif text-lg text-[#F2E9D8]">
            Demo order confirmed
          </p>
          <p className="mt-1 text-xs sm:text-sm text-[#D8CBB8]">
            Reference{" "}
            <strong className="break-all font-mono text-[#C18A52]">
              {order.orderNumber}
            </strong>{" "}
            {persisted
              ? "has been saved to PostgreSQL. No real payment was collected."
              : "generated in server-verified demo preview mode (connect Neon DATABASE_URL to persist orders). No payment was collected."}
          </p>
        </div>
      </div>

      {/* Printable Receipt */}
      <div className="print-receipt border border-[#F2E9D8]/15 bg-[#1E1612] p-4 sm:p-6 text-[#F2E9D8]">
        <div className="flex flex-col gap-4 border-b border-[#F2E9D8]/12 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="font-serif text-xl sm:text-2xl tracking-[0.18em] sm:tracking-[0.22em]">
              Relax Point
            </p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-[#C18A52]">
              Every Cup Tells a Story
            </p>
            <p className="mt-2 text-xs text-[#B8A795]">
              Khader Nawaz Khan Road, Nungambakkam, Chennai 600006
            </p>
          </div>
          <div className="min-w-0 sm:text-right">
            <span className="inline-block border border-[#C18A52]/60 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] sm:tracking-[0.18em] text-[#C18A52]">
              DEMO RECEIPT · UNPAID
            </span>
            <p className="mt-2 break-all font-mono text-sm font-semibold">
              {order.orderNumber}
            </p>
            <p className="text-xs text-[#B8A795]">{placedAt}</p>
          </div>
        </div>

        {/* Customer & Status */}
        <div className="grid grid-cols-1 gap-4 border-b border-[#F2E9D8]/12 py-5 text-xs sm:grid-cols-3">
          <div>
            <p className="uppercase tracking-[0.16em] text-[#B8A795]">
              Customer
            </p>
            <p className="mt-1 text-sm font-medium text-[#F2E9D8]">
              {order.customerName}
            </p>
            <p className="text-[#B8A795] tabular-nums">{order.phoneMasked}</p>
          </div>
          <div>
            <p className="uppercase tracking-[0.16em] text-[#B8A795]">
              Order Type
            </p>
            <p className="mt-1 text-sm font-medium text-[#F2E9D8]">
              {order.orderType === "PICKUP" ? "Cafe Pickup" : "Demo Delivery"}
            </p>
          </div>
          <div>
            <p className="uppercase tracking-[0.16em] text-[#B8A795]">Status</p>
            <p className="mt-1 inline-block border border-[#F2E9D8]/25 px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F2E9D8]">
              {order.status}
            </p>
          </div>
        </div>

        {/* Itemized List (Mobile) */}
        <ul className="divide-y divide-[#F2E9D8]/8 border-b border-[#F2E9D8]/12 py-3 sm:hidden">
          {order.items.map((item) => (
            <li key={item.id} className="py-3 first:pt-1 last:pb-1">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 break-words text-sm font-medium text-[#F2E9D8]">
                  {item.productNameSnapshot}
                </p>
                <span className="shrink-0 whitespace-nowrap text-sm font-medium tabular-nums text-[#F2E9D8]">
                  {formatINR(item.totalPrice, { showZeroDecimals: true })}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#B8A795] tabular-nums">
                <span className="uppercase tracking-[0.1em]">
                  {item.selectedSize}
                </span>{" "}
                · {item.quantity} ×{" "}
                {formatINR(item.unitPrice, { showZeroDecimals: true })}
              </p>
            </li>
          ))}
        </ul>

        {/* Itemized Table (Tablet/Desktop & Print) */}
        <div className="hidden overflow-x-auto border-b border-[#F2E9D8]/12 py-5 sm:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#F2E9D8]/10 text-[10px] uppercase tracking-[0.18em] text-[#B8A795]">
                <th className="pb-2.5 font-medium">Item</th>
                <th className="pb-2.5 font-medium">Size</th>
                <th className="pb-2.5 text-center font-medium">Qty</th>
                <th className="pb-2.5 text-right font-medium">Unit</th>
                <th className="pb-2.5 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F2E9D8]/8">
              {order.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 font-medium text-[#F2E9D8]">
                    {item.productNameSnapshot}
                  </td>
                  <td className="py-3 text-xs uppercase tracking-[0.12em] text-[#B8A795]">
                    {item.selectedSize}
                  </td>
                  <td className="py-3 text-center tabular-nums text-[#F2E9D8]">
                    {item.quantity}
                  </td>
                  <td className="py-3 text-right tabular-nums text-[#B8A795]">
                    {formatINR(item.unitPrice, { showZeroDecimals: true })}
                  </td>
                  <td className="py-3 text-right tabular-nums font-medium text-[#F2E9D8]">
                    {formatINR(item.totalPrice, { showZeroDecimals: true })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals */}
        <div className="space-y-2 pt-5 text-sm">
          <div className="flex justify-between text-[#B8A795]">
            <span>Subtotal</span>
            <span className="tabular-nums text-[#F2E9D8]">
              {formatINR(order.subtotal, { showZeroDecimals: true })}
            </span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-[#C18A52]">
              <span>Discount</span>
              <span className="tabular-nums">
                −{formatINR(order.discount, { showZeroDecimals: true })}
              </span>
            </div>
          )}
          <div className="flex justify-between text-[#B8A795]">
            <span>GST ({formatBpsPercent(gstRateBps)})</span>
            <span className="tabular-nums text-[#F2E9D8]">
              {formatINR(order.tax, { showZeroDecimals: true })}
            </span>
          </div>
          <div className="flex justify-between border-t border-[#F2E9D8]/15 pt-3 text-lg font-medium">
            <span>Final Total</span>
            <span className="tabular-nums text-[#C18A52]">
              {formatINR(order.total, { showZeroDecimals: true })}
            </span>
          </div>
        </div>

        <p className="mt-6 border-t border-dashed border-[#F2E9D8]/15 pt-4 text-center text-[11px] leading-relaxed text-[#B8A795]">
          This is a demonstration order receipt for a fictional coffee brand.
          No online payment was processed and no payment has been received.
        </p>
      </div>

      {/* Actions */}
      <div className="no-print mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-12 min-h-[48px] w-full items-center justify-center gap-2 bg-[#C18A52] px-6 text-xs font-semibold uppercase tracking-[0.2em] text-[#17110E] transition-colors hover:bg-[#D6A46E] sm:w-auto sm:flex-1 cursor-pointer"
        >
          <Printer className="h-4 w-4 shrink-0" strokeWidth={1.8} />
          Print Receipt
        </button>
        {onStartNewOrder ? (
          <button
            type="button"
            onClick={onStartNewOrder}
            className="inline-flex h-12 min-h-[48px] w-full items-center justify-center gap-2 border border-[#F2E9D8]/25 px-6 text-xs font-medium uppercase tracking-[0.2em] text-[#F2E9D8] transition-colors hover:border-[#C18A52] hover:text-[#C18A52] sm:w-auto sm:flex-1 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4 shrink-0" strokeWidth={1.8} />
            New Order
          </button>
        ) : (
          <Link
            href="/menu"
            className="inline-flex h-12 min-h-[48px] w-full items-center justify-center border border-[#F2E9D8]/25 px-6 text-xs font-medium uppercase tracking-[0.2em] text-[#F2E9D8] transition-colors hover:border-[#C18A52] hover:text-[#C18A52] sm:w-auto sm:flex-1"
          >
            Back to Menu
          </Link>
        )}
      </div>
    </div>
  );
}
