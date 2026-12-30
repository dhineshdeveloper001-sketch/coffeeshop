export type CoffeeSize = "SMALL" | "MEDIUM" | "LARGE";
export type OrderType = "PICKUP" | "DEMO_DELIVERY";
export type OrderStatus =
  | "PLACED"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export interface ProductDTO {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** Integer paise (e.g., 10000 = ₹100) */
  basePrice: number;
  image: string;
  category: string;
  isAvailable: boolean;
}

export interface CartItem {
  /** Composite key: `${productId}:${size}` */
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  basePrice: number;
  size: CoffeeSize;
  /** Base price + size delta in integer paise */
  unitPrice: number;
  quantity: number;
}

export interface BillingSummary {
  subtotal: number;
  gstRateBps: number;
  tax: number;
  discountRateBps: number;
  discountFlatPaise: number;
  discount: number;
  total: number;
}

export interface OrderItemDTO {
  id: string;
  productId: string;
  productNameSnapshot: string;
  selectedSize: CoffeeSize;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  customerName: string;
  phoneMasked: string;
  orderType: OrderType;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: OrderItemDTO[];
  isDemoOrder: boolean;
}

export interface FeedbackDTO {
  id: string;
  customerName: string;
  rating: number;
  message: string;
  createdAt: string;
}
