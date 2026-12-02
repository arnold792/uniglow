"use client";
import { useState, useRef } from "react";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  CheckCircle2,
} from "lucide-react";
import type { CartLine, Order, Product, Settings } from "@/lib/types";
import { money } from "@/lib/commerce";
import { adminFetch } from "@/lib/supabase-browser";
import { Receipt } from "./receipt";
export function AdminPOS({
  products,
  settings,
  refresh,
  notify,
}: {
  products: Product[];
  settings: Settings;
  refresh: () => Promise<void>;
  notify: (s: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [bag, setBag] = useState<CartLine[]>([]);
  const [payment, setPayment] = useState("cash");
  const [customer, setCustomer] = useState("");
  const [tendered, setTendered] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Order | null>(null);
  const attempt = useRef({ key: "", id: "" });
  const shown = products.filter(
    (p) =>
      p.active &&
      `${p.name} ${p.sku} ${p.brand}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const lines = bag.map((l) => ({
    ...l,
    product: products.find((p) => p.id === l.productId)!,
  }));
  const total = lines.reduce(
    (s, l) => s + (l.product?.price_minor || 0) * l.quantity,
    0,
  );
  const cashMinor = Math.round(Number(tendered) * 100);
  const invalid = lines.some(
    (l) =>
      !l.product ||
      !l.product.active ||
      !l.product.price_minor ||
      l.product.stock < l.quantity,
  );
  function add(p: Product) {
    if (!p.price_minor || p.stock < 1) return;
    setBag((prev) => {
      const existing = prev.find((l) => l.productId === p.id);
      if (existing) {
        if (existing.quantity >= Math.min(p.stock, 999)) return prev;
        return prev.map((l) =>
          l.productId === p.id ? { ...l, quantity: l.quantity + 1 } : l,
        );
      }
      return [...prev, { productId: p.id, quantity: 1 }];
    });
  }
  function qty(id: string, delta: number) {
    setBag((prev) =>
      prev
        .map((l) =>
          l.productId === id ? { ...l, quantity: l.quantity + delta } : l,
        )
        .filter((l) => l.quantity > 0),
    );
  }
  async function complete() {
    if (busy || invalid || !bag.length) return;
    setBusy(true);
    setError("");
    try {
      const payload = {
        customerName: customer || "Walk-in customer",
        paymentMethod: payment,
        items: bag.map((l) => ({
          ...l,
          expectedPriceMinor: products.find((p) => p.id === l.productId)!
            .price_minor,
        })),
      };
      const key = JSON.stringify(payload);
      if (attempt.current.key !== key)
        attempt.current = { key, id: crypto.randomUUID() };
      const sale = await adminFetch<Order>("/api/admin/pos", {
        method: "POST",
        body: JSON.stringify({ ...payload, requestId: attempt.current.id }),
      });
      setReceipt(sale);
      setBag([]);
      setTendered("");
      notify("Sale recorded and stock updated.");
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not complete the sale.");
      await refresh();
    } finally {
      setBusy(false);
    }
  }
  if (receipt)
    return (
      <div className="pos-success">
        <CheckCircle2 size={40} />
        <h2>Sale recorded.</h2>
        <p>The inventory has been updated.</p>
        <Receipt order={receipt} settings={settings} />
        <div className="button-group">
          <button className="button" onClick={() => window.print()}>
            <Printer size={18} /> Print receipt
          </button>
          <button
            className="button button-outline"
            onClick={() => {
              setReceipt(null);
              setCustomer("");
              attempt.current = { key: "", id: "" };
            }}
          >
            Start next sale
          </button>
        </div>
      </div>
    );
  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h2>Point of sale</h2>
          <p>Sell in store using the same stock as your online shop.</p>
        </div>
      </div>
      <div className="pos-layout">
        <div>
          <label className="admin-search">
            <Search size={18} />
            <input
              autoFocus
              aria-label="Search or scan a SKU"
              placeholder="Search products or scan a configured SKU…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const exact = products.find(
                    (p) =>
                      p.active &&
                      p.sku.toLowerCase() === query.trim().toLowerCase(),
                  );
                  if (exact) {
                    add(exact);
                    setQuery("");
                  }
                }
              }}
            />
          </label>
          <div className="pos-products">
            {shown.map((p) => (
              <button
                key={p.id}
                className="pos-product"
                disabled={!p.price_minor || p.stock < 1}
                onClick={() => add(p)}
              >
                <span className="eyebrow">{p.brand}</span>
                <strong>{p.name}</strong>
                <small>
                  {p.size} · {p.sku}
                </small>
                <div>
                  <b>
                    {p.price_minor ? money(p.price_minor) : "Set price first"}
                  </b>
                  <span>{p.stock} in stock</span>
                </div>
              </button>
            ))}
            {!shown.length && (
              <div className="empty-state">No matching products.</div>
            )}
          </div>
        </div>
        <div className="admin-card pos-bag">
          <h3>Current sale</h3>
          {!bag.length && (
            <p className="muted">Select a product to start a sale.</p>
          )}
          {lines.map((l) => (
            <div className="pos-line" key={l.productId}>
              <strong>{l.product?.name || "Unavailable product"}</strong>
              <div>
                <span>{money((l.product?.price_minor || 0) * l.quantity)}</span>
                <div className="quantity">
                  <button
                    aria-label="Reduce quantity"
                    onClick={() => qty(l.productId, -1)}
                  >
                    <Minus size={13} />
                  </button>
                  <span>{l.quantity}</span>
                  <button
                    aria-label="Increase quantity"
                    disabled={
                      l.quantity >= Math.min(l.product?.stock || 0, 999)
                    }
                    onClick={() => qty(l.productId, 1)}
                  >
                    <Plus size={13} />
                  </button>
                </div>
                <button
                  className="icon-button"
                  aria-label="Remove from sale"
                  onClick={() =>
                    setBag(bag.filter((x) => x.productId !== l.productId))
                  }
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
          <div className="subtotal">
            <strong>Total</strong>
            <strong>{money(total)}</strong>
          </div>
          <label>
            Customer name <span className="muted">(optional)</span>
            <input
              maxLength={120}
              value={customer}
              onChange={(e) => setCustomer(e.target.value)}
              placeholder="Walk-in customer"
            />
          </label>
          <label>
            Payment received by
            <select
              value={payment}
              onChange={(e) => setPayment(e.target.value)}
            >
              <option value="cash">Cash</option>
              <option value="mpesa">M-PESA (manually verified)</option>
              <option value="card">Card (external terminal)</option>
              <option value="other">Other</option>
            </select>
          </label>
          {payment === "cash" && (
            <>
              <label>
                Cash received (KES)
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={tendered}
                  onChange={(e) => setTendered(e.target.value)}
                  placeholder="0.00"
                />
              </label>
              <div className="subtotal">
                <span>Change</span>
                <strong>{money(Math.max(0, cashMinor - total))}</strong>
              </div>
            </>
          )}
          <p className="muted">
            Verify the payment before recording the sale. This screen records
            payments received outside the website.
          </p>
          {invalid && (
            <p className="field-error">
              Stock or pricing has changed. Adjust the sale before continuing.
            </p>
          )}
          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}
          <button
            className="button"
            disabled={
              busy ||
              !bag.length ||
              invalid ||
              (payment === "cash" && (!tendered || cashMinor < total))
            }
            onClick={() => void complete()}
          >
            {busy ? "Recording sale…" : "Complete sale"}
          </button>
        </div>
      </div>
    </>
  );
}
