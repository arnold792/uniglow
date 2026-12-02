import type { CartLine, OrderItem } from "./types";
export function money(minor: number) {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(minor / 100);
}
export function normalizePhone(value: string) {
  let phone = value.replace(/[\s()+-]/g, "");
  if (/^0[17]\d{8}$/.test(phone)) phone = "254" + phone.slice(1);
  if (/^[17]\d{8}$/.test(phone)) phone = "254" + phone;
  if (!/^[1-9]\d{7,14}$/.test(phone))
    throw new Error("Enter a valid phone number, including the country code.");
  return phone;
}
export function compactCart(lines: CartLine[]) {
  const map = new Map<string, number>();
  for (const line of lines) {
    if (
      !Number.isInteger(line.quantity) ||
      line.quantity < 1 ||
      line.quantity > 999
    )
      throw new Error("Invalid item quantity.");
    map.set(line.productId, (map.get(line.productId) || 0) + line.quantity);
  }
  const result = Array.from(map, ([productId, quantity]) => ({
    productId,
    quantity,
  }));
  if (result.some((x) => x.quantity > 999) || result.length > 50)
    throw new Error("Cart exceeds the order limit.");
  return result;
}
export function whatsappLink(
  number: string,
  order: {
    order_number: string;
    customer_name: string;
    phone: string;
    delivery_method: string;
    address: string;
    notes: string;
    total_minor: number;
    items: OrderItem[];
  },
) {
  const message = [
    "Hello Uniglow Beauty Spot! I would like to place this order:",
    "Order: " + order.order_number,
    "Name: " + order.customer_name,
    "Phone: +" + order.phone,
    "",
    ...order.items.map(
      (i) =>
        `${i.quantity} × ${i.name} (${i.sku}) — ${money(i.unit_price_minor * i.quantity)}`,
    ),
    "",
    "Items subtotal: " + money(order.total_minor),
    "Receive by: " + order.delivery_method,
    order.delivery_method === "delivery"
      ? "Delivery address: " + order.address
      : "Collection: please confirm the pickup location.",
    order.notes ? "Notes: " + order.notes : "",
    "",
    "Please confirm availability, delivery charges (if any), and the payment method. I have not paid yet.",
  ]
    .filter(Boolean)
    .join("\n");
  return `https://wa.me/${normalizePhone(number)}?text=${encodeURIComponent(message)}`;
}
