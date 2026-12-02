import { z } from "zod";
import { categories } from "./types";
import { normalizePhone } from "./commerce";
const phoneSchema = z
  .string()
  .min(8)
  .max(30)
  .refine((v) => {
    try {
      normalizePhone(v);
      return true;
    } catch {
      return false;
    }
  }, "Enter a valid phone number, including the country code.");
const safeImage = z
  .string()
  .max(2000)
  .refine(
    (v) =>
      !v ||
      /^https:\/\/[^\s]+$/.test(v) ||
      /^\/images\/[a-zA-Z0-9._/-]+$/.test(v),
    "Use an HTTPS image URL.",
  )
  .nullable();
const safeUrl = z
  .string()
  .max(2000)
  .refine((v) => !v || /^https:\/\/[^\s]+$/.test(v), "Use an HTTPS source URL.")
  .nullable();
export const productSchema = z.object({
  id: z.uuid().optional(),
  sku: z.string().trim().min(2).max(64),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .max(180),
  name: z.string().trim().min(2).max(160),
  brand: z.string().trim().min(1).max(80),
  category: z.enum(categories),
  description: z.string().trim().min(1).max(2000),
  size: z.string().trim().max(80),
  image_url: safeImage,
  source_url: safeUrl,
  price_minor: z.number().int().min(1).max(100000000).nullable(),
  stock: z.number().int().min(0).max(1000000),
  low_stock_threshold: z.number().int().min(0).max(1000000),
  active: z.boolean(),
  featured: z.boolean(),
  expected_updated_at: z.string().optional(),
});
export const itemSchema = z.object({
  productId: z.uuid(),
  quantity: z.number().int().min(1).max(999),
  expectedPriceMinor: z.number().int().min(1).max(100000000),
});
export const checkoutSchema = z
  .object({
    requestId: z.uuid(),
    customerName: z.string().trim().min(2).max(120),
    phone: phoneSchema,
    deliveryMethod: z.enum(["delivery", "pickup"]),
    address: z.string().trim().max(500),
    notes: z.string().trim().max(500),
    items: z.array(itemSchema).min(1).max(50),
  })
  .refine((x) => x.deliveryMethod === "pickup" || x.address.length >= 5, {
    message: "Enter your delivery location.",
    path: ["address"],
  });
export const settingsSchema = z.object({
  store_name: z.string().trim().min(2).max(100),
  whatsapp_number: phoneSchema,
  pickup_note: z.string().trim().max(500),
});
export const posSchema = z.object({
  requestId: z.uuid(),
  customerName: z.string().trim().max(120).default("Walk-in customer"),
  paymentMethod: z.enum(["cash", "mpesa", "card", "other"]),
  items: z.array(itemSchema).min(1).max(50),
});
