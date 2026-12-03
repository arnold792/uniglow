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
  const date = new Date(order.created_at).toLocaleString("en-KE", {
    timeZone: "Africa/Nairobi",
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <article className="receipt" id="receipt" aria-label="Store receipt">
      <header className="receipt-header">
        <span className="receipt-kicker">A LITTLE SOMETHING FOR YOU</span>
        <h2>{settings.store_name}</h2>
        <p className="receipt-contact">+{settings.whatsapp_number}</p>
        <div className="receipt-stamp">BEAUTY · CARE · CONFIDENCE</div>
      </header>

      <section className="receipt-details" aria-label="Order details">
        <div>
          <span className="receipt-label">RECEIPT</span>
          <strong>{order.order_number}</strong>
        </div>
        <div>
          <span className="receipt-label">DATE</span>
          <strong>{date}</strong>
        </div>
        <div>
          <span className="receipt-label">CUSTOMER</span>
          <strong>{order.customer_name}</strong>
        </div>
        <div>
          <span className="receipt-label">STATUS</span>
          <strong className="receipt-status">{order.status}</strong>
        </div>
      </section>

      <section className="receipt-items" aria-label="Purchased items">
        <div className="receipt-items-heading">
          <span>ITEM</span>
          <span>AMOUNT</span>
        </div>
        {order.items.map((item, index) => (
          <div className="receipt-line" key={`${item.product_id}-${index}`}>
            <div className="receipt-item-description">
              <strong>{item.name}</strong>
              <span>
                {item.quantity} × {money(item.unit_price_minor)}
              </span>
            </div>
            <strong className="receipt-item-total">
              {money(item.quantity * item.unit_price_minor)}
            </strong>
          </div>
        ))}
      </section>

      <section className="receipt-total" aria-label="Order total">
        <span>ITEMS TOTAL</span>
        <strong>{money(order.total_minor)}</strong>
      </section>

      <footer className="receipt-footer">
        <p>
          <span>Payment method</span>
          <strong>{order.payment_method || "Awaiting payment"}</strong>
        </p>
        <div className="receipt-thanks">
          <span aria-hidden="true">✦</span>
          <strong>Thank you for choosing Uniglow</strong>
          <span>We hope your new favourite makes you glow.</span>
        </div>
        <small>Store receipt · Not a KRA eTIMS tax invoice</small>
      </footer>
    </article>
  );
}
