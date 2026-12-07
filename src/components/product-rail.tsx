"use client";

import { useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./product-card";

export function ProductRail({ products }: { products: Product[] }) {
  const railRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  function scroll(direction: -1 | 1) {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({
      left: direction * Math.max(280, rail.clientWidth * 0.78),
      behavior: reduceMotion ? "auto" : "smooth",
    });
  }

  return (
    <div className="product-rail-shell">
      {products.length > 1 && (
        <div className="product-rail-controls" role="group" aria-label="Featured products controls">
          <button
            className="rail-arrow"
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Scroll to previous products"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            className="rail-arrow"
            type="button"
            onClick={() => scroll(1)}
            aria-label="Scroll to more products"
          >
            <ArrowRight size={18} />
          </button>
        </div>
      )}
      <div className="product-rail" ref={railRef} role="region" aria-label="The Uniglow edit" tabIndex={0}>
        {products.map((product, index) => (
          <div className="product-rail-item" key={product.id}>
            <ProductCard product={product} index={index} />
          </div>
        ))}
      </div>
    </div>
  );
}
