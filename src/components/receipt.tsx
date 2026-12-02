"use client";
import type { Order, Settings } from "@/lib/types";
import { money } from "@/lib/commerce";
export function Receipt({
  order,
  settings,
}: {
  order: Order;
  settings: Settings;
}) {
  return (
    <div className="receipt" id="receipt">
      <h2>{settings.store_name}</h2>
      <p>+{settings.whatsapp_number}</p>
      <h3>{order.order_number}</h3>
      <p>
        {new Date(order.created_at).toLocaleString("en-KE", {
          timeZone: "Africa/Nairobi",
        })}
        <br />
        {order.customer_name}
        <br />
        Status: {order.status.toUpperCase()}
      </p>
      {order.items.map((i, n) => (
        <div className="receipt-line" key={n}>
          <span>
            {i.quantity} × {i.name}
          </span>
          <strong>{money(i.quantity * i.unit_price_minor)}</strong>
        </div>
      ))}
      <div className="subtotal">
        <strong>Items total</strong>
        <strong>{money(order.total_minor)}</strong>
      </div>
      <p>
        Payment method: {order.payment_method || "Awaiting payment"}
        <br />
        Thank you for shopping with Uniglow.
      </p>
      <p className="muted">
        Store receipt. This is not a KRA eTIMS tax invoice.
      </p>
    </div>
  );
}
