"use client";
import { useCallback, useEffect, useState } from "react";
import { Printer, MessageCircle, X, RefreshCw } from "lucide-react";
import type { Order, Settings, Status } from "@/lib/types";
import { adminFetch } from "@/lib/supabase-browser";
import { money } from "@/lib/commerce";
import { Receipt } from "./receipt";
export function AdminOrders({
  settings,
  refresh,
  notify,
}: {
  settings: Settings;
  refresh: () => Promise<void>;
  notify: (s: string) => void;
}) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState("all");
  const [channel, setChannel] = useState("all");
  const [page, setPage] = useState(0);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<Order | null>(null);
  const [payment, setPayment] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminFetch<{ orders: Order[]; count: number }>(
        `/api/admin/orders?page=${page}&status=${status}&channel=${channel}`,
      );
      setOrders(data.orders);
      setCount(data.count);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [page, status, channel]);
  useEffect(() => {
    void load();
  }, [load]);
  async function transition(next: Status) {
    if (!selected) return;
    setBusy(true);
    setError("");
    try {
      const updated = await adminFetch<Order>("/api/admin/orders", {
        method: "POST",
        body: JSON.stringify({
          id: selected.id,
          status: next,
          paymentMethod: payment || null,
        }),
      });
      setSelected(updated);
      notify("Order updated to " + next + ".");
      await Promise.all([load(), refresh()]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update order.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="admin-section-heading">
        <div>
          <h2>Orders</h2>
          <p>Confirm stock, record received payments and fulfil orders.</p>
        </div>
        <button
          className="button button-outline button-small"
          disabled={loading}
          onClick={() => void load()}
        >
          <RefreshCw size={16} /> Refresh orders
        </button>
      </div>
      <div className="notice">
        A pending order is saved before WhatsApp opens. Check that the customer
        sent the message before confirming it. Confirming deducts stock;
        cancelling a confirmed order restores it. Paid sales cannot be cancelled
        here.
      </div>
      <div className="admin-toolbar">
        <select
          aria-label="Filter order status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(0);
          }}
        >
          <option value="all">Every status</option>
          {["pending", "confirmed", "paid", "fulfilled", "cancelled"].map(
            (s) => (
              <option key={s}>{s}</option>
            ),
          )}
        </select>
        <select
          aria-label="Filter order channel"
          value={channel}
          onChange={(e) => {
            setChannel(e.target.value);
            setPage(0);
          }}
        >
          <option value="all">All channels</option>
          <option value="whatsapp">WhatsApp</option>
          <option value="pos">Point of sale</option>
        </select>
        <span>{count} orders</span>
      </div>
      {error && !selected && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <div className="admin-card table-scroll">
        <table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Channel</th>
              <th>Items total</th>
              <th>Status</th>
              <th>View</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>
                  <strong>{o.order_number}</strong>
                  <small>
                    {new Date(o.created_at).toLocaleString("en-KE", {
                      timeZone: "Africa/Nairobi",
                    })}
                  </small>
                </td>
                <td>
                  {o.customer_name}
                  <small>{o.phone && "+" + o.phone}</small>
                </td>
                <td>{o.channel === "pos" ? "POS" : "WhatsApp"}</td>
                <td>{money(o.total_minor)}</td>
                <td>
                  <span className={"badge badge-" + o.status}>{o.status}</span>
                </td>
                <td>
                  <button
                    className="button button-small button-outline"
                    onClick={() => {
                      setError("");
                      setSelected(o);
                      setPayment("");
                    }}
                  >
                    Open
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading ? (
          <p className="empty-state">Loading orders…</p>
        ) : (
          !orders.length && <p className="empty-state">No orders here yet.</p>
        )}
      </div>
      <div className="pagination">
        <button
          className="button button-outline button-small"
          disabled={page === 0 || loading}
          onClick={() => setPage((p) => p - 1)}
        >
          Previous
        </button>
        <span>
          Page {page + 1} of {Math.max(1, Math.ceil(count / 20))}
        </span>
        <button
          className="button button-outline button-small"
          disabled={(page + 1) * 20 >= count || loading}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </button>
      </div>
      {selected && (
        <div className="modal-backdrop">
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-title"
          >
            <div className="modal-heading">
              <h2 id="order-title">{selected.order_number}</h2>
              <button
                className="icon-button"
                aria-label="Close order"
                disabled={busy}
                onClick={() => setSelected(null)}
              >
                <X />
              </button>
            </div>
            <span className={"badge badge-" + selected.status}>
              {selected.status}
            </span>
            <h3>{selected.customer_name}</h3>
            <p>
              {selected.phone && "+" + selected.phone}
              <br />
              {selected.delivery_method === "delivery"
                ? selected.address
                : "Collection in person"}
            </p>
            {selected.notes && <p className="notice">{selected.notes}</p>}
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.items.map((i, n) => (
                    <tr key={n}>
                      <td>
                        {i.name}
                        <small>{i.sku}</small>
                      </td>
                      <td>{i.quantity}</td>
                      <td>{money(i.quantity * i.unit_price_minor)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="subtotal">
              <strong>Items total</strong>
              <strong>{money(selected.total_minor)}</strong>
            </div>
            <p className="muted">
              Delivery is arranged separately on WhatsApp. This total covers the
              items only.
            </p>
            {selected.status === "confirmed" && (
              <label>
                Payment received by
                <select
                  value={payment}
                  onChange={(e) => setPayment(e.target.value)}
                >
                  <option value="">Choose after receiving payment</option>
                  <option value="mpesa">M-PESA (manually verified)</option>
                  <option value="cash">Cash</option>
                  <option value="card">Card (external terminal)</option>
                  <option value="other">Other</option>
                </select>
              </label>
            )}
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
            <div className="button-group">
              {selected.status === "pending" && (
                <button
                  disabled={busy}
                  className="button"
                  onClick={() => void transition("confirmed")}
                >
                  Confirm & deduct stock
                </button>
              )}
              {selected.status === "confirmed" && (
                <button
                  disabled={busy || !payment}
                  className="button"
                  onClick={() => void transition("paid")}
                >
                  Mark payment received
                </button>
              )}
              {selected.status === "paid" && (
                <button
                  disabled={busy}
                  className="button"
                  onClick={() => void transition("fulfilled")}
                >
                  Mark as fulfilled
                </button>
              )}
              {["pending", "confirmed"].includes(selected.status) && (
                <button
                  disabled={busy}
                  className="button button-outline"
                  onClick={() => void transition("cancelled")}
                >
                  Cancel order
                  {selected.status === "confirmed" ? " & restore stock" : ""}
                </button>
              )}
            </div>
            <div className="button-group order-secondary">
              {selected.phone && (
                <a
                  className="button button-outline button-small"
                  target="_blank"
                  rel="noreferrer"
                  href={`https://wa.me/${selected.phone}?text=${encodeURIComponent("Hello " + selected.customer_name + ", about your Uniglow Beauty Spot order " + selected.order_number + ": ")}`}
                >
                  <MessageCircle size={16} /> Message customer
                </a>
              )}
              <button
                className="button button-outline button-small"
                onClick={() => window.print()}
              >
                <Printer size={16} /> Print receipt
              </button>
            </div>
            <div className="print-only">
              <Receipt order={selected} settings={settings} />
            </div>
          </section>
        </div>
      )}
    </>
  );
}
