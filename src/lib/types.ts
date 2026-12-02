export const categories = [
  "Skincare",
  "Makeup",
  "Haircare",
  "Fragrance",
  "Body care",
  "Accessories",
] as const;
export type Category = (typeof categories)[number];
export interface Product {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand: string;
  category: Category;
  description: string;
  size: string;
  image_url: string | null;
  source_url: string | null;
  price_minor: number | null;
  stock: number;
  low_stock_threshold: number;
  active: boolean;
  featured: boolean;
  updated_at?: string;
}
export interface CartLine {
  productId: string;
  quantity: number;
}
export interface Settings {
  id: number;
  store_name: string;
  whatsapp_number: string;
  pickup_note: string;
}
export interface OrderItem {
  product_id: string;
  name: string;
  sku: string;
  quantity: number;
  unit_price_minor: number;
}
export type Status =
  "pending" | "confirmed" | "paid" | "fulfilled" | "cancelled";
export interface Order {
  id: string;
  order_number: string;
  created_at: string;
  customer_name: string;
  phone: string;
  delivery_method: "delivery" | "pickup";
  address: string;
  notes: string;
  channel: "whatsapp" | "pos";
  status: Status;
  payment_method: string | null;
  total_minor: number;
  items: OrderItem[];
}
export const defaultSettings: Settings = {
  id: 1,
  store_name: "Uniglow Beauty Spot",
  whatsapp_number: "254797270017",
  pickup_note:
    "The owner will confirm the collection location and time on WhatsApp.",
};
