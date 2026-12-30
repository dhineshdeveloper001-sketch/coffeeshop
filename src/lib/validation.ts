import { z } from "zod";

export const coffeeSizeSchema = z.enum(["SMALL", "MEDIUM", "LARGE"]);
export const orderTypeSchema = z.enum(["PICKUP", "DEMO_DELIVERY"]);

export const orderItemInputSchema = z.object({
  productId: z.string().min(1).max(120),
  size: coffeeSizeSchema,
  quantity: z.number().int().min(1).max(20),
});

export const createOrderSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(80, "Name is too long."),
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/[\s\-()]/g, ""))
    .refine(
      (v) => /^(\+91)?[6-9]\d{9}$/.test(v) || /^\+?[0-9]{10,14}$/.test(v),
      "Please enter a valid 10-digit mobile number.",
    ),
  orderType: orderTypeSchema,
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
  items: z
    .array(orderItemInputSchema)
    .min(1, "Your cart is empty.")
    .max(25, "Maximum 25 line items per order."),
});

export const createFeedbackSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(60, "Name must be 60 characters or fewer."),
  rating: z.number().int().min(1).max(5),
  message: z
    .string()
    .trim()
    .min(8, "Please share a few words (at least 8 characters).")
    .max(600, "Feedback message must be 600 characters or fewer."),
  /** Honeypot field — must remain empty for real users */
  website: z.string().max(0).optional().default(""),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
