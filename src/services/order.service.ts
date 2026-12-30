import crypto from "node:crypto";
import {
  prisma,
  isDatabaseAvailable,
  markDatabaseAvailable,
  markDatabaseUnavailable,
  withDatabaseTimeout,
} from "@/lib/prisma";
import { getBillingConfig } from "@/features/billing/config";
import {
  calculateBillingSummary,
  computeLineTotalPaise,
  computeUnitPricePaise,
} from "@/features/billing/calculate";
import { getProductsByIds } from "@/services/product.service";
import { maskPhone } from "@/lib/money";
import type { CreateOrderInput } from "@/lib/validation";
import type { CoffeeSize, OrderDTO, OrderStatus, OrderType } from "@/types";

export interface OwnerOrderDTO extends OrderDTO {
  phoneFull: string;
  persisted: boolean;
}

export interface CustomerSummaryDTO {
  customerName: string;
  phone: string;
  orderCount: number;
  totalSpentPaise: number;
  lastOrderAt: string;
}

export interface OwnerStatsDTO {
  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
  totalRevenuePaise: number;
  uniqueCustomers: number;
}

// Local preview fallback store so /order -> /owner works seamlessly before Neon DB is connected
const globalForOrders = globalThis as unknown as {
  __brewhausLocalOrders?: OwnerOrderDTO[];
};

function getLocalStore(): OwnerOrderDTO[] {
  if (!globalForOrders.__brewhausLocalOrders) {
    globalForOrders.__brewhausLocalOrders = [];
  }
  return globalForOrders.__brewhausLocalOrders;
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `BH-${y}${m}${d}-${rand}`;
}

export class OrderServiceError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export async function createDemoOrder(input: CreateOrderInput): Promise<{
  order: OrderDTO;
  duplicate: boolean;
  persisted: boolean;
}> {
  const dbReady = isDatabaseAvailable();

  if (dbReady && input.idempotencyKey) {
    try {
      const existing = await withDatabaseTimeout(
        prisma.order.findUnique({
          where: { idempotencyKey: input.idempotencyKey },
          include: { items: true },
        }),
        1800,
      );
      markDatabaseAvailable();
      if (existing) {
        return {
          order: mapOrderToDTO(existing),
          duplicate: true,
          persisted: true,
        };
      }
    } catch {
      markDatabaseUnavailable();
    }
  }

  const mergedMap = new Map<
    string,
    { productId: string; size: CoffeeSize; quantity: number }
  >();
  for (const item of input.items) {
    const key = `${item.productId}:${item.size}`;
    const prev = mergedMap.get(key);
    if (prev) {
      prev.quantity = Math.min(20, prev.quantity + item.quantity);
    } else {
      mergedMap.set(key, {
        productId: item.productId,
        size: item.size,
        quantity: item.quantity,
      });
    }
  }

  const mergedItems = Array.from(mergedMap.values());
  const productMap = await getProductsByIds(mergedItems.map((i) => i.productId));

  const computedItems: Array<{
    productId: string;
    productNameSnapshot: string;
    selectedSize: CoffeeSize;
    unitPrice: number;
    quantity: number;
    totalPrice: number;
  }> = [];

  for (const item of mergedItems) {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new OrderServiceError(
        "One or more items in your cart are no longer available. Please refresh the menu.",
        400,
      );
    }

    const unitPrice = computeUnitPricePaise(product.basePrice, item.size);
    const totalPrice = computeLineTotalPaise(unitPrice, item.quantity);

    computedItems.push({
      productId: product.id,
      productNameSnapshot: product.name,
      selectedSize: item.size,
      unitPrice,
      quantity: item.quantity,
      totalPrice,
    });
  }

  const billingConfig = getBillingConfig();
  const billing = calculateBillingSummary(
    computedItems.map((i) => i.totalPrice),
    billingConfig,
  );

  const orderNumber = generateOrderNumber();

  const saveLocalOrder = () => {
    const now = new Date().toISOString();
    const localOrder: OwnerOrderDTO = {
      id: `local_${crypto.randomBytes(6).toString("hex")}`,
      orderNumber,
      customerName: input.customerName,
      phoneMasked: maskPhone(input.phone),
      phoneFull: input.phone,
      orderType: input.orderType,
      subtotal: billing.subtotal,
      tax: billing.tax,
      discount: billing.discount,
      total: billing.total,
      status: "PLACED",
      createdAt: now,
      items: computedItems.map((item, idx) => ({
        id: `local_item_${idx + 1}`,
        ...item,
      })),
      isDemoOrder: true,
      persisted: false,
    };

    const store = getLocalStore();
    store.unshift(localOrder);
    if (store.length > 200) store.pop();

    const { phoneFull: _omit, persisted: _p, ...publicDTO } = localOrder;
    void _omit;
    void _p;
    return {
      order: publicDTO,
      duplicate: false,
      persisted: false,
    };
  };

  // Local preview mode (Neon DB not configured or currently unreachable)
  if (!isDatabaseAvailable()) {
    return saveLocalOrder();
  }

  try {
    const created = await withDatabaseTimeout(
      prisma.order.create({
        data: {
          orderNumber,
          customerName: input.customerName,
          phone: input.phone,
          orderType: input.orderType,
          subtotal: billing.subtotal,
          tax: billing.tax,
          discount: billing.discount,
          total: billing.total,
          status: "PLACED",
          idempotencyKey: input.idempotencyKey ?? null,
          items: {
            create: computedItems,
          },
        },
        include: {
          items: true,
        },
      }),
      2200,
    );

    markDatabaseAvailable();
    return {
      order: mapOrderToDTO(created),
      duplicate: false,
      persisted: true,
    };
  } catch (error) {
    if (
      input.idempotencyKey &&
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      try {
        const existing = await withDatabaseTimeout(
          prisma.order.findUnique({
            where: { idempotencyKey: input.idempotencyKey },
            include: { items: true },
          }),
          1800,
        );
        if (existing) {
          return {
            order: mapOrderToDTO(existing),
            duplicate: true,
            persisted: true,
          };
        }
      } catch {
        // Fall through to local preview save
      }
    }

    markDatabaseUnavailable();
    return saveLocalOrder();
  }
}

export async function getOrderByNumber(orderNumber: string): Promise<OrderDTO | null> {
  const normalized = orderNumber.toUpperCase();
  if (!/^BH-\d{6}-[A-F0-9]{6}$/.test(normalized)) {
    return null;
  }

  if (!isDatabaseAvailable()) {
    const found = getLocalStore().find((o) => o.orderNumber === normalized);
    if (!found) return null;
    const { phoneFull: _omit, persisted: _p, ...publicDTO } = found;
    void _omit;
    void _p;
    return publicDTO;
  }

  try {
    const order = await withDatabaseTimeout(
      prisma.order.findUnique({
        where: { orderNumber: normalized },
        include: { items: true },
      }),
      1800,
    );
    markDatabaseAvailable();
    return order ? mapOrderToDTO(order) : null;
  } catch {
    markDatabaseUnavailable();
    const found = getLocalStore().find((o) => o.orderNumber === normalized);
    if (!found) return null;
    const { phoneFull: _omit, persisted: _p, ...publicDTO } = found;
    void _omit;
    void _p;
    return publicDTO;
  }
}

export async function getOwnerDashboardData(): Promise<{
  orders: OwnerOrderDTO[];
  customers: CustomerSummaryDTO[];
  stats: OwnerStatsDTO;
  dbConnected: boolean;
}> {
  let dbConnected = isDatabaseAvailable();
  let orders: OwnerOrderDTO[] = [];

  if (!dbConnected) {
    orders = [...getLocalStore()];
  } else {
    try {
      const rows = await withDatabaseTimeout(
        prisma.order.findMany({
          orderBy: { createdAt: "desc" },
          take: 150,
          include: { items: true },
        }),
        2000,
      );
      markDatabaseAvailable();
      orders = rows.map((row) => ({
        ...mapOrderToDTO(row),
        phoneFull: row.phone,
        persisted: true,
      }));
    } catch {
      markDatabaseUnavailable();
      dbConnected = false;
      orders = [...getLocalStore()];
    }
  }

  // Aggregate unique customers by phone number
  const customerMap = new Map<string, CustomerSummaryDTO>();
  let totalRevenuePaise = 0;
  let activeOrders = 0;
  let completedOrders = 0;

  for (const order of orders) {
    if (order.status !== "CANCELLED") {
      totalRevenuePaise += order.total;
    }
    if (
      order.status === "PLACED" ||
      order.status === "PREPARING" ||
      order.status === "READY"
    ) {
      activeOrders += 1;
    }
    if (order.status === "COMPLETED") {
      completedOrders += 1;
    }

    const existing = customerMap.get(order.phoneFull);
    if (existing) {
      existing.orderCount += 1;
      if (order.status !== "CANCELLED") {
        existing.totalSpentPaise += order.total;
      }
      if (order.createdAt > existing.lastOrderAt) {
        existing.lastOrderAt = order.createdAt;
        existing.customerName = order.customerName;
      }
    } else {
      customerMap.set(order.phoneFull, {
        customerName: order.customerName,
        phone: order.phoneFull,
        orderCount: 1,
        totalSpentPaise: order.status === "CANCELLED" ? 0 : order.total,
        lastOrderAt: order.createdAt,
      });
    }
  }

  const customers = Array.from(customerMap.values()).sort(
    (a, b) => b.totalSpentPaise - a.totalSpentPaise,
  );

  return {
    orders,
    customers,
    stats: {
      totalOrders: orders.length,
      activeOrders,
      completedOrders,
      totalRevenuePaise,
      uniqueCustomers: customers.length,
    },
    dbConnected,
  };
}

export async function updateOrderStatus(
  orderNumber: string,
  status: OrderStatus,
): Promise<OwnerOrderDTO | null> {
  const normalized = orderNumber.toUpperCase();
  if (!/^BH-\d{6}-[A-F0-9]{6}$/.test(normalized)) {
    return null;
  }

  if (!isDatabaseAvailable()) {
    const store = getLocalStore();
    const target = store.find((o) => o.orderNumber === normalized);
    if (!target) return null;
    target.status = status;
    return { ...target };
  }

  try {
    const updated = await prisma.order.update({
      where: { orderNumber: normalized },
      data: { status },
      include: { items: true },
    });
    return {
      ...mapOrderToDTO(updated),
      phoneFull: updated.phone,
      persisted: true,
    };
  } catch (error) {
    console.error("[orders] Failed to update status:", error);
    return null;
  }
}

function mapOrderToDTO(order: {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  orderType: OrderType;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: Date;
  items: Array<{
    id: string;
    productId: string;
    productNameSnapshot: string;
    selectedSize: CoffeeSize;
    unitPrice: number;
    quantity: number;
    totalPrice: number;
  }>;
}): OrderDTO {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    phoneMasked: maskPhone(order.phone),
    orderType: order.orderType,
    subtotal: order.subtotal,
    tax: order.tax,
    discount: order.discount,
    total: order.total,
    status: order.status,
    createdAt: order.createdAt.toISOString(),
    items: order.items,
    isDemoOrder: true,
  };
}
