"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Sparkles, X } from "lucide-react";
import type { CartLine, Product } from "@/lib/types";
import { money } from "@/lib/commerce";

export function MiniCartDrawer({
  open,
  onClose,
  products,
  cart,
  lastAddedId,
}: {
  open: boolean;
  onClose: () => void;
  products: Product[];
  cart: CartLine[];
  lastAddedId: string | null;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  const reduceMotion = useReducedMotion();
  const sortedCart = [...cart].sort((a, b) =>
    a.productId === lastAddedId ? -1 : b.productId === lastAddedId ? 1 : 0,
  );
  const lines = sortedCart.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId);
    return product ? [{ ...line, product }] : [];
  });
  const total = lines.reduce(
    (sum, line) => sum + (line.product.price_minor || 0) * line.quantity,
    0,
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function beginClose() {
    if (!closing) setClosing(true);
  }

  return (
    <dialog
      ref={dialogRef}
      className="mini-cart-dialog"
      aria-labelledby="mini-cart-title"
      onCancel={(event) => {
        event.preventDefault();
        beginClose();
      }}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) beginClose();
      }}
    >
      {open && (
          <motion.aside
            className="mini-cart-panel"
            initial={reduceMotion ? false : { x: 36, opacity: 0 }}
            animate={
              closing
                ? { x: reduceMotion ? 0 : 36, opacity: 0 }
                : { x: 0, opacity: 1 }
            }
            transition={{ duration: reduceMotion ? 0.12 : 0.28, ease: "easeOut" }}
            onAnimationComplete={() => {
              if (closing) {
                setClosing(false);
                onClose();
              }
            }}
          >
            <header className="mini-cart-header">
              <div>
                <span className="eyebrow">A LITTLE GOODNESS, JUST FOR YOU</span>
                <h2 id="mini-cart-title">Your beauty bag</h2>
              </div>
              <button
                className="icon-button"
                type="button"
                onClick={beginClose}
                aria-label="Close beauty bag preview"
              >
                <X size={21} />
              </button>
            </header>

            <div className="mini-cart-added" role="status">
              <Check size={16} aria-hidden="true" /> Added to your beauty bag
            </div>

            {lines.length ? (
              <>
                <ul className="mini-cart-lines">
                  {lines.map(({ product, quantity }) => (
                    <li key={product.id} className="mini-cart-line">
                      <Link
                        className="mini-cart-art"
                        href={`/products/${product.slug}`}
                        onClick={onClose}
                        aria-label={`View ${product.name}`}
                      >
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt=""
                            width={76}
                            height={84}
                            loading="lazy"
                          />
                        ) : (
                          <Sparkles size={26} aria-hidden="true" />
                        )}
                      </Link>
                      <div className="mini-cart-line-copy">
                        <span className="eyebrow">{product.brand}</span>
                        <Link
                          href={`/products/${product.slug}`}
                          onClick={onClose}
                        >
                          {product.name}
                        </Link>
                        <small>Qty {quantity}</small>
                      </div>
                      <strong>
                        {product.price_minor
                          ? money(product.price_minor * quantity)
                          : "Price coming soon"}
                      </strong>
                    </li>
                  ))}
                </ul>
                <div className="mini-cart-subtotal">
                  <span>Items subtotal</span>
                  <strong>{money(total)}</strong>
                </div>
                <p className="mini-cart-note">
                  We’ll confirm availability, delivery and payment with you on
                  WhatsApp.
                </p>
                <div className="mini-cart-actions">
                  <Link className="button" href="/cart" onClick={onClose}>
                    Review beauty bag <ArrowRight size={17} />
                  </Link>
                  <button className="text-link" type="button" onClick={beginClose}>
                    Continue shopping
                  </button>
                </div>
              </>
            ) : (
              <p className="mini-cart-empty">Your beauty bag is empty.</p>
            )}
          </motion.aside>
      )}
    </dialog>
  );
}
