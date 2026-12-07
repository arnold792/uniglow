"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  MessageCircle,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  CheckCircle2,
} from "lucide-react";
import { useStore } from "./store-provider";
import { ProductArt } from "./product-art";
import { money } from "@/lib/commerce";
import type { Order } from "@/lib/types";
import { LoadState } from "./storefront";
export function CartPage() {
  const reduceMotion = useReducedMotion();
  const {
    cart,
    products,
    settings,
    demo,
    loading,
    error: loadError,
    setQty,
    clear,
    refresh,
  } = useStore();
  const [delivery, setDelivery] = useState("delivery");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{
    order: Order;
    whatsappUrl: string;
  } | null>(null);
  const lines = cart.map((line) => ({
    ...line,
    product: products.find((p) => p.id === line.productId),
  }));
  const total = lines.reduce(
    (s, l) => s + (l.product?.price_minor || 0) * l.quantity,
    0,
  );
  const invalid = lines.some(
    (l) => !l.product || !l.product.price_minor || l.product.stock < l.quantity,
  );
  async function checkout(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy || invalid || demo) return;
    setBusy(true);
    setError("");
    const f = new FormData(e.currentTarget);
    try {
      const payload = {
        customerName: String(f.get("name")),
        phone: String(f.get("phone")),
        deliveryMethod: delivery,
        address: String(f.get("address") || ""),
        notes: String(f.get("notes") || ""),
        items: cart.map((l) => ({
          ...l,
          expectedPriceMinor: products.find((p) => p.id === l.productId)!
            .price_minor,
        })),
      };
      const digest = Array.from(
        new Uint8Array(
          await crypto.subtle.digest(
            "SHA-256",
            new TextEncoder().encode(JSON.stringify(payload)),
          ),
        ),
      )
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      let saved: { fingerprint: string; requestId: string } | null = null;
      try {
        saved = JSON.parse(
          sessionStorage.getItem("uniglow-checkout-request") || "null",
        );
      } catch {}
      const requestId =
        saved?.fingerprint === digest ? saved.requestId : crypto.randomUUID();
      sessionStorage.setItem(
        "uniglow-checkout-request",
        JSON.stringify({ fingerprint: digest, requestId }),
      );
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, requestId }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setResult(d);
      clear();
      window.location.assign(d.whatsappUrl);
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not prepare your order.",
      );
      void refresh();
    } finally {
      setBusy(false);
    }
  }
  if (loading || loadError)
    return (
      <main className="container">
        <LoadState />
      </main>
    );
  if (result)
    return (
      <main className="container confirmation">
        <CheckCircle2 size={54} />
        <span className="eyebrow">ONE MORE LITTLE STEP</span>
        <h1>
          Your order is ready
          <br />
          for WhatsApp.
        </h1>
        <p>
          Order <strong>{result.order.order_number}</strong> ·{" "}
          {money(result.order.total_minor)}
        </p>
        <p>
          Tap <strong>Send</strong> in WhatsApp so the owner receives your
          message. Your order is awaiting confirmation, and no payment has been
          taken.
        </p>
        <a className="button button-whatsapp" href={result.whatsappUrl}>
          <MessageCircle size={20} /> Open WhatsApp again
        </a>
        <p className="muted">
          The owner will confirm availability, delivery charges and the payment
          method.
        </p>
        <Link href="/shop" className="text-link">
          Continue shopping
        </Link>
      </main>
    );
  if (!cart.length)
    return (
      <main className="container empty-state cart-empty">
        <ShoppingBag size={56} />
        <h1>Your beauty bag is waiting.</h1>
        <p>
          A little skincare? A new signature scent? Find something that feels
          like you.
        </p>
        <Link className="button" href="/shop">
          Find your next favourite
        </Link>
      </main>
    );
  return (
    <motion.main
      className="container cart-page"
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="breadcrumb">
        <Link href="/">Home</Link> / Your beauty bag
      </div>
      <span className="eyebrow">A LITTLE GOODNESS, JUST FOR YOU</span>
      <h1>Your beauty bag.</h1>
      <div className="cart-layout">
        <div>
          <div className="cart-items">
            {lines.map((l, i) => (
              <motion.div
                key={l.productId}
                className="cart-line"
                initial={reduceMotion ? false : { opacity: 0, x: -12 }}
                animate={reduceMotion ? undefined : { opacity: 1, x: 0 }}
                transition={{ duration: 0.32, delay: reduceMotion ? 0 : i * 0.05 }}
              >
                <div className="cart-art">
                  {l.product && <ProductArt product={l.product} />}
                </div>
                <div className="cart-line-copy">
                  <span className="eyebrow">
                    {l.product?.brand || "Unavailable"}
                  </span>
                  <Link
                    href={l.product ? "/products/" + l.product.slug : "/shop"}
                  >
                    <h3>
                      {l.product?.name || "This product is no longer available"}
                    </h3>
                  </Link>
                  <small>{l.product?.size}</small>
                  <strong>
                    {l.product?.price_minor
                      ? money(l.product.price_minor)
                      : "Price not available"}
                  </strong>
                  {(!l.product || l.product.stock < l.quantity) && (
                    <p className="field-error">
                      {l.product
                        ? `Only ${l.product.stock} available. Adjust the quantity.`
                        : "Remove this item to continue."}
                    </p>
                  )}
                  <div className="quantity">
                    <button
                      aria-label="Reduce quantity"
                      onClick={() => setQty(l.productId, l.quantity - 1)}
                    >
                      <Minus size={14} />
                    </button>
                    <span>{l.quantity}</span>
                    <button
                      aria-label="Increase quantity"
                      disabled={!l.product || l.quantity >= l.product.stock}
                      onClick={() => setQty(l.productId, l.quantity + 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
                <div className="cart-line-end">
                  <strong>
                    {money((l.product?.price_minor || 0) * l.quantity)}
                  </strong>
                  <button
                    className="icon-button"
                    onClick={() => setQty(l.productId, 0)}
                    aria-label={"Remove " + l.product?.name}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
          <Link href="/shop" className="text-link">
            Keep exploring the collection
          </Link>
          <div className="order-steps">
            <h3>How your order works</h3>
            <p>
              <b>1.</b> Review your bag and add your details.
            </p>
            <p>
              <b>2.</b> Open WhatsApp and tap Send.
            </p>
            <p>
              <b>3.</b> The owner confirms your order and shares how to pay.
            </p>
          </div>
        </div>
        <motion.form
          className="checkout-panel"
          onSubmit={checkout}
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.08 }}
        >
          <h2>A little closer to your glow.</h2>
          <div className="subtotal">
            <span>Items subtotal</span>
            <strong>{money(total)}</strong>
          </div>
          <p className="muted">
            Delivery charges, if any, are confirmed by the owner on WhatsApp.
          </p>
          <label>
            Full name
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={120}
              placeholder="Your name"
            />
          </label>
          <label>
            Phone / WhatsApp number
            <input
              name="phone"
              autoComplete="tel"
              type="tel"
              required
              minLength={8}
              maxLength={30}
              placeholder="07XX XXX XXX"
            />
          </label>
          <label>
            How would you like your order?
            <select
              value={delivery}
              onChange={(e) => setDelivery(e.target.value)}
            >
              <option value="delivery">Delivery</option>
              <option value="pickup">Collect in person</option>
            </select>
          </label>
          {delivery === "delivery" ? (
            <label>
              Delivery location
              <textarea
                name="address"
                autoComplete="street-address"
                required
                minLength={5}
                maxLength={500}
                placeholder="Town, estate, building and a useful landmark"
              />
            </label>
          ) : (
            <p className="notice">{settings.pickup_note}</p>
          )}
          <label>
            Anything we should know? <span className="muted">(optional)</span>
            <textarea
              name="notes"
              maxLength={500}
              placeholder="A shade question, preferred delivery time…"
            />
          </label>
          <label className="check-label">
            <input type="checkbox" required /> I agree to share these details
            with the owner on WhatsApp to arrange my order.
          </label>
          {demo && (
            <p className="notice">
              This is a preview. The owner must connect Supabase and set real
              prices and stock before orders can be placed.
            </p>
          )}
          {error && (
            <p role="alert" className="field-error">
              {error}
            </p>
          )}
          {invalid && (
            <p role="alert" className="field-error">
              Please remove unavailable items or adjust quantities before
              continuing.
            </p>
          )}
          <button
            disabled={busy || invalid || demo}
            className="button button-whatsapp"
            type="submit"
          >
            <MessageCircle size={20} />
            {busy ? "Preparing your order…" : "Continue to WhatsApp"}
          </button>
          <small className="payment-note">
            No payment is taken here. Your details are saved for the owner to
            manage this order.
          </small>
        </motion.form>
      </div>
    </motion.main>
  );
}
